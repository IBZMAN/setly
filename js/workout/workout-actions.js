// Finishing, saving and cancelling workouts (and template/history edits).
import { formatMinutes } from '../core/format.js';
import { isSetValid } from '../core/set-fields.js';
import { computeWorkoutDuration, computeWorkoutVolume, countPersonalRecords } from '../core/stats.js';
import { commit, getExercise, getExercisesById, getState } from '../core/store.js';
import { createTemplateFromWorkout } from '../core/workout-factory.js';
import { releaseWakeLock } from '../core/device.js';
import { confirmAction, showDialog } from '../ui/dialog.js';

function findUnfinishedValidSets(workout) {
  return workout.exercises.flatMap((entry) => {
    const category = getExercise(entry.exerciseId).category;
    return entry.sets.filter((set) => !set.done && isSetValid(category, set));
  });
}

function hasCompletedSet(workout) {
  return workout.exercises.some((entry) => entry.sets.some((set) => set.done));
}

// Removes sets that were never completed and exercises left without sets.
function keepOnlyCompletedWork(workout) {
  workout.exercises = workout.exercises
    .map((entry) => ({ ...entry, sets: entry.sets.filter((set) => set.done) }))
    .filter((entry) => entry.sets.length > 0);
}

function buildFinishedWorkout(workout, endedAt) {
  const finished = { ...workout, endedAt };
  delete finished.rest;
  delete finished.minimized;
  keepOnlyCompletedWork(finished);
  const others = getState().workouts;
  finished.prCount = countPersonalRecords(finished, others, getExercisesById());
  return finished;
}

function showCompletionSummary(finished) {
  const duration = formatMinutes(computeWorkoutDuration(finished));
  const volume = Math.round(computeWorkoutVolume(finished));
  const records = finished.prCount;
  showDialog({
    emoji: '\u{1F389}',
    title: 'Workout Complete',
    message: `${finished.name}\n${duration}  |  ${volume} kg  |  ${records} ${records === 1 ? 'PR' : 'PRs'}`,
    actions: [{ label: 'Done', kind: 'success' }],
  });
}

function storeFinishedWorkout(workout) {
  const finished = buildFinishedWorkout(workout, Date.now());
  commit((state) => {
    state.workouts.push(finished);
    state.activeWorkout = null;
    const template = state.templates.find((candidate) => candidate.id === finished.templateId);
    if (template) template.lastPerformedAt = finished.startedAt;
  });
  releaseWakeLock();
  return finished;
}

export function discardActiveWorkout(handle) {
  commit((state) => {
    state.activeWorkout = null;
  });
  releaseWakeLock();
  handle.close();
}

export async function cancelActiveWorkout(handle) {
  const confirmed = await confirmAction({
    title: 'Cancel Workout?',
    message: 'All progress in this workout will be lost.',
    confirmLabel: 'Cancel Workout',
    danger: true,
  });
  if (confirmed) discardActiveWorkout(handle);
}

function completeUnfinishedSets(workout, handle) {
  findUnfinishedValidSets(workout).forEach((set) => {
    set.done = true;
  });
  const finished = storeFinishedWorkout(workout);
  handle.close();
  showCompletionSummary(finished);
}

function showUnfinishedSetsDialog(workout, handle) {
  showDialog({
    emoji: '\u{1F389}',
    title: 'Finish Workout?',
    message: 'There are valid sets in this workout that have not been marked as complete.',
    actions: [
      { label: 'Complete Unfinished Sets', kind: 'success', onSelect: () => completeUnfinishedSets(workout, handle) },
      { label: 'Cancel Workout', kind: 'danger', onSelect: () => cancelActiveWorkout(handle) },
      { label: 'Cancel', kind: 'plain' },
    ],
  });
}

function showNoSetsDialog(handle) {
  showDialog({
    emoji: '\u{1F914}',
    title: 'No Sets Completed',
    message: 'Mark at least one set as complete to save this workout.',
    actions: [
      { label: 'Cancel Workout', kind: 'danger', onSelect: () => cancelActiveWorkout(handle) },
      { label: 'Keep Training', kind: 'plain' },
    ],
  });
}

export function requestFinishActiveWorkout(context, handle) {
  const { workout } = context;
  if (findUnfinishedValidSets(workout).length > 0) return showUnfinishedSetsDialog(workout, handle);
  if (!hasCompletedSet(workout)) return showNoSetsDialog(handle);
  const finished = storeFinishedWorkout(workout);
  handle.close();
  showCompletionSummary(finished);
}

export function saveEditedWorkout(context, handle) {
  const edited = { ...context.workout };
  keepOnlyCompletedWork(edited);
  commit((state) => {
    const index = state.workouts.findIndex((candidate) => candidate.id === edited.id);
    edited.prCount = countPersonalRecords(edited, state.workouts, getExercisesById());
    state.workouts[index] = edited;
  });
  handle.close();
}

export function saveEditedTemplate(context, handle) {
  const { workout, templateId } = context;
  const rebuilt = createTemplateFromWorkout(workout, workout.name);
  commit((state) => {
    const index = state.templates.findIndex((candidate) => candidate.id === templateId);
    const base = index >= 0 ? state.templates[index] : { ...rebuilt, id: templateId };
    const saved = { ...base, name: rebuilt.name, exercises: rebuilt.exercises, folderId: workout.folderId ?? base.folderId };
    if (index >= 0) state.templates[index] = saved;
    else state.templates.push(saved);
  });
  handle.close();
}
