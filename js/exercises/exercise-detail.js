// Exercise detail screen: About, History, Chart and Records tabs.
import { MAX_RECORD_CHART_POINTS } from '../constants.js';
import { buildExerciseArt } from '../data/exercise-art.js';
import { h } from '../core/dom.js';
import { formatLongDate, formatNumber } from '../core/format.js';
import { formatSetSummary, getFieldsForCategory } from '../core/set-fields.js';
import {
  buildProgressSeries,
  buildRecordMetrics,
  collectExerciseEntries,
  getDoneWorkingSets,
} from '../core/stats.js';
import { commit, getExercise, getState } from '../core/store.js';
import { confirmAction } from '../ui/dialog.js';
import { buildScreenHeader, pushScreen } from '../ui/navigation.js';
import { openMenu } from '../ui/menu.js';
import { openExerciseForm } from './exercise-form.js';

const TABS = ['About', 'History', 'Charts', 'Records'];
const CHART_WIDTH = 320;
const CHART_HEIGHT = 160;
const CHART_PADDING = 16;

function buildAbout(exercise) {
  const muscles = (exercise.muscles || []).filter((muscle) => muscle !== 'full' && muscle !== 'heart');
  return h('div.detail-about', {},
    h('div.detail-art', {}, buildExerciseArt(exercise, 200)),
    h('div.detail-facts', {},
      h('div.fact', {}, h('span', {}, 'Body part'), h('strong', {}, exercise.bodyPart)),
      h('div.fact', {}, h('span', {}, 'Category'), h('strong', {}, exercise.category)),
      muscles.length ? h('div.fact', {}, h('span', {}, 'Muscles'), h('strong', {}, muscles.join(', '))) : null,
      exercise.stickyNote ? h('div.fact', {}, h('span', {}, 'Sticky note'), h('strong', {}, exercise.stickyNote)) : null));
}

function buildHistory(exercise) {
  const rows = collectExerciseEntries(getState().workouts, exercise.id);
  if (rows.length === 0) return h('div.empty-hint', {}, 'No history yet');
  return h('div.detail-history', {}, rows.map(({ workout, entry }) =>
    h('div.history-block', {},
      h('div.history-block-title', {}, workout.name),
      h('div.history-block-date', {}, formatLongDate(workout.startedAt)),
      getDoneWorkingSets(entry).map((set, index) =>
        h('div.history-set', {}, h('span', {}, `${index + 1}`), h('span', {}, formatSetSummary(exercise.category, set)))))));
}

function buildChartSvg(points) {
  const values = points.map((point) => point.value);
  const maxValue = Math.max(...values, 1);
  const minValue = Math.min(...values, 0);
  const span = maxValue - minValue || 1;
  const stepX = points.length > 1 ? (CHART_WIDTH - 2 * CHART_PADDING) / (points.length - 1) : 0;
  const coordinates = points.map((point, index) => [
    CHART_PADDING + index * stepX,
    CHART_HEIGHT - CHART_PADDING - ((point.value - minValue) / span) * (CHART_HEIGHT - 2 * CHART_PADDING),
  ]);
  const line = coordinates.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const dots = coordinates.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.5" class="chart-dot"/>`).join('');
  return `<svg viewBox="0 0 ${CHART_WIDTH} ${CHART_HEIGHT}" class="chart"><polyline points="${line}" class="chart-line"/>${dots}</svg>`;
}

function buildChart(exercise) {
  const points = buildProgressSeries(getState().workouts, exercise).slice(-MAX_RECORD_CHART_POINTS);
  if (points.length === 0) return h('div.empty-hint', {}, 'Complete a workout to see progress');
  const fields = getFieldsForCategory(exercise.category);
  const label = fields.includes('weight') ? 'Estimated one-rep max (kg)' : fields.includes('reps') ? 'Best reps' : 'Longest time (s)';
  const latest = points[points.length - 1];
  return h('div.detail-chart', {}, h('div.chart-label', {}, label), h('div.chart-value', {}, formatNumber(latest.value)), h('div', { html: buildChartSvg(points) }));
}

function buildRecords(exercise) {
  const sets = collectExerciseEntries(getState().workouts, exercise.id).flatMap(({ entry }) => getDoneWorkingSets(entry));
  if (sets.length === 0) return h('div.empty-hint', {}, 'No records yet');
  const metrics = buildRecordMetrics(sets);
  const fields = getFieldsForCategory(exercise.category);
  const rows = fields.includes('weight')
    ? [['Heaviest weight', `${formatNumber(metrics.heaviestWeight)} kg`], ['Best one-rep max', `${formatNumber(metrics.bestOneRepMax)} kg`], ['Best set volume', `${formatNumber(metrics.bestSetVolume)} kg`]]
    : [['Most reps', formatNumber(metrics.mostReps)], ['Longest time', `${formatNumber(metrics.longestTime)} s`]];
  return h('div.detail-records', {}, rows.map(([label, value]) => h('div.fact', {}, h('span', {}, label), h('strong', {}, value))));
}

function buildTabContent(tab, exercise) {
  if (tab === 'History') return buildHistory(exercise);
  if (tab === 'Charts') return buildChart(exercise);
  if (tab === 'Records') return buildRecords(exercise);
  return buildAbout(exercise);
}

async function archiveExercise(exercise, handle) {
  const confirmed = await confirmAction({ title: exercise.archived ? 'Restore Exercise?' : 'Archive Exercise?', confirmLabel: exercise.archived ? 'Restore' : 'Archive' });
  if (!confirmed) return;
  commit(() => {
    exercise.archived = !exercise.archived;
  });
  handle.close();
}

function buildActions(exercise, handle) {
  const items = [];
  if (exercise.custom) items.push({ label: 'Edit', icon: 'pencil', onSelect: () => openExerciseForm({ exercise, onSaved: handle.close }) });
  items.push({ label: exercise.archived ? 'Restore' : 'Archive', icon: 'archive', onSelect: () => archiveExercise(exercise, handle) });
  return items;
}

export function openExerciseDetail(exerciseId, initialTab = 'About') {
  const exercise = getExercise(exerciseId);
  if (!exercise) return;
  pushScreen((handle) => {
    const body = h('div.detail-body');
    const tabBar = h('div.segmented');
    const show = (tab) => {
      tabBar.replaceChildren(...TABS.map((name) => h(`button.segment${name === tab ? '.active' : ''}`, { onclick: () => show(name) }, name)));
      body.replaceChildren(buildTabContent(tab, exercise));
    };
    show(initialTab);
    const menuButton = h('button.text-button', { onclick: (event) => openMenu({ anchor: event.currentTarget, items: buildActions(exercise, handle) }) }, 'More');
    return h('div.detail-root', {}, buildScreenHeader({ title: exercise.name, onBack: handle.close, rightAction: menuButton }), tabBar, body);
  });
}
