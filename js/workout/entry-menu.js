// "..." menu for one exercise in a workout.
import { askText, confirmAction } from '../ui/dialog.js';
import { askRestSeconds } from '../ui/rest-picker.js';
import { commit } from '../core/store.js';
import { openExercisePicker } from '../exercises/exercise-picker.js';
import { openSupersetPicker } from './superset-picker.js';
import { addWarmupSets, canAddWarmups } from './warmup.js';

async function addNote(context, entry) {
  const note = await askText({ title: 'Exercise Note', value: entry.note, placeholder: 'Note for this workout', multiline: true });
  if (note === null) return;
  entry.note = note;
  context.save();
  context.rerender();
}

async function addStickyNote(context, exercise) {
  const note = await askText({
    title: 'Sticky Note',
    value: exercise.stickyNote,
    placeholder: 'Shown every time you do this exercise',
    multiline: true,
  });
  if (note === null) return;
  commit(() => {
    exercise.stickyNote = note;
  });
  context.rerender();
}

async function updateRestTimers(context, entry) {
  const seconds = await askRestSeconds({ title: 'Update Rest Timers', currentSeconds: entry.restSeconds });
  if (seconds === null) return;
  entry.restSeconds = seconds;
  entry.sets.forEach((set) => {
    set.restSeconds = seconds;
  });
  context.save();
  context.rerender();
}

async function replaceExercise(context, entry) {
  const picked = await openExercisePicker({ title: 'Replace Exercise', multiple: false });
  if (!picked || picked.length === 0) return;
  entry.exerciseId = picked[0];
  context.save();
  context.rerender();
}

async function removeEntry(context, entry, exercise) {
  const confirmed = await confirmAction({
    title: 'Remove Exercise?',
    message: `${exercise.name} and its sets will be removed from this workout.`,
    confirmLabel: 'Remove Exercise',
    danger: true,
  });
  if (!confirmed) return;
  context.workout.exercises = context.workout.exercises.filter((candidate) => candidate !== entry);
  context.save();
  context.rerender();
}

function removeFromSuperset(context, entry) {
  const groupId = entry.supersetId;
  entry.supersetId = null;
  const remaining = context.workout.exercises.filter((candidate) => candidate.supersetId === groupId);
  if (remaining.length === 1) remaining[0].supersetId = null;
  context.save();
  context.rerender();
}

function buildPreferenceItems(context, entry) {
  const toggle = (property) => () => {
    entry[property] = !entry[property];
    context.save();
    context.rerender();
  };
  return [
    { label: 'Auto-Start Rest Timer', icon: 'timer', checked: entry.autoRest, onSelect: toggle('autoRest') },
    { label: 'Hide Rest Timers', icon: 'eye', checked: entry.hideRest, onSelect: toggle('hideRest') },
  ];
}

export function buildEntryMenuItems(context, entry, exercise) {
  const items = [
    { label: 'Add Note', icon: 'note', onSelect: () => addNote(context, entry) },
    { label: 'Add Sticky Note', icon: 'pin', onSelect: () => addStickyNote(context, exercise) },
  ];
  if (canAddWarmups(exercise.category)) {
    items.push({
      label: 'Add Warm-up Sets',
      icon: 'warmup',
      onSelect: () => {
        addWarmupSets(entry);
        context.save();
        context.rerender();
      },
    });
  }
  items.push(
    { label: 'Update Rest Timers', icon: 'timer', onSelect: () => updateRestTimers(context, entry) },
    { label: 'Replace Exercise', icon: 'replace', onSelect: () => replaceExercise(context, entry) },
    entry.supersetId
      ? { label: 'Remove from Superset', icon: 'superset', onSelect: () => removeFromSuperset(context, entry) }
      : { label: 'Create Superset', icon: 'superset', onSelect: () => openSupersetPicker(context, entry) },
    { label: 'Preferences', icon: 'sliders', submenu: buildPreferenceItems(context, entry) },
    { label: 'Remove Exercise', icon: 'close', danger: true, onSelect: () => removeEntry(context, entry, exercise) },
  );
  return items;
}
