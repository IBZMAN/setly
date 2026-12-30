// History tab: saved workouts grouped by month.
import { h, icon } from '../core/dom.js';
import { formatMinutes, formatMonthHeading, formatWeekdayDate, getMonthKey, pluralize } from '../core/format.js';
import { formatSetSummary } from '../core/set-fields.js';
import { computeWorkoutDuration, computeWorkoutVolume, sortNewestFirst } from '../core/stats.js';
import { commit, generateId, getExercise, getState } from '../core/store.js';
import { createTemplateFromWorkout } from '../core/workout-factory.js';
import { pickBestSet } from '../core/set-fields.js';
import { confirmAction } from '../ui/dialog.js';
import { openMenu } from '../ui/menu.js';
import { showToast } from '../ui/modal.js';
import { openWorkoutScreen } from '../workout/workout-screen.js';
import { openCalendar } from './calendar.js';
import { buildWorkoutShareText, shareText } from './share.js';

function buildStats(workout) {
  return h('div.card-stats', {},
    h('span.stat', {}, icon('clockSolid', 18), formatMinutes(computeWorkoutDuration(workout))),
    h('span.stat', {}, icon('weight', 18), `${Math.round(computeWorkoutVolume(workout))} kg`),
    h('span.stat', {}, icon('trophy', 18), pluralize(workout.prCount || 0, 'PR')));
}

function buildExerciseTable(workout) {
  const rows = workout.exercises.map((entry) => {
    const exercise = getExercise(entry.exerciseId);
    const best = pickBestSet(exercise.category, entry.sets);
    return h('div.table-row', {}, h('span.table-name', {}, `${entry.sets.length} \u00d7 ${exercise.name}`), h('span.table-best', {}, best ? formatSetSummary(exercise.category, best) : ''));
  });
  return h('div.exercise-table', {}, h('div.table-row.table-head', {}, h('span', {}, 'Exercise'), h('span', {}, 'Best Set')), rows);
}

export function openWorkoutEditor(workout) {
  const copy = JSON.parse(JSON.stringify(workout));
  openWorkoutScreen({ mode: 'history', workout: copy });
}

async function deleteWorkout(workout) {
  const confirmed = await confirmAction({ title: 'Delete Workout?', message: 'This cannot be undone.', confirmLabel: 'Delete', danger: true });
  if (!confirmed) return;
  commit((state) => {
    state.workouts = state.workouts.filter((candidate) => candidate.id !== workout.id);
  });
}

function saveAsTemplate(workout) {
  const template = createTemplateFromWorkout(workout, workout.name);
  template.id = generateId('template');
  commit((state) => state.templates.push(template));
  showToast('Saved as template');
}

function openCardMenu(anchor, workout) {
  openMenu({
    anchor,
    items: [
      { label: 'Edit Workout', icon: 'pencil', onSelect: () => openWorkoutEditor(workout) },
      { label: 'Save as Template', icon: 'duplicate', onSelect: () => saveAsTemplate(workout) },
      { label: 'Share', icon: 'share', onSelect: () => shareText(workout.name, buildWorkoutShareText(workout)) },
      { label: 'Delete', icon: 'close', danger: true, onSelect: () => deleteWorkout(workout) },
    ],
  });
}

function buildCard(workout) {
  const menu = h('button.pill-button', { onclick: (event) => { event.stopPropagation(); openCardMenu(event.currentTarget, workout); } }, icon('dots', 22));
  return h('article.history-card', { onclick: () => openWorkoutEditor(workout) },
    h('div.card-head', {}, h('div.card-title', {}, workout.name), menu),
    h('div.card-date', {}, formatWeekdayDate(workout.startedAt)),
    buildStats(workout),
    buildExerciseTable(workout));
}

function groupByMonth(workouts) {
  const groups = new Map();
  for (const workout of workouts) {
    const key = getMonthKey(workout.startedAt);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(workout);
  }
  return groups;
}

export function renderHistoryTab(container) {
  const workouts = sortNewestFirst(getState().workouts);
  const calendarButton = h('button.text-button', { onclick: openCalendar }, 'Calendar');
  const sections = [...groupByMonth(workouts)].map(([, group]) =>
    h('section', {}, h('div.month-heading', {}, formatMonthHeading(group[0].startedAt)), group.map(buildCard)));
  const empty = workouts.length === 0 ? h('div.empty-hint', {}, 'Finished workouts will show up here') : null;
  container.replaceChildren(h('div.top-bar.right-only', {}, calendarButton), h('div.tab-scroll', {}, h('h1.large-title', {}, 'History'), sections, empty));
}
