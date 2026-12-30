// Month calendar showing which days had workouts; tap a day to list them.
import { h, icon } from '../core/dom.js';
import { formatMinutes, getDayKey } from '../core/format.js';
import { computeWorkoutDuration, sortNewestFirst } from '../core/stats.js';
import { getState } from '../core/store.js';
import { buildScreenHeader, pushScreen } from '../ui/navigation.js';
import { openWorkoutEditor } from './history-tab.js';

const WEEKDAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const DAYS_IN_WEEK = 7;

function collectWorkoutsByDay() {
  const byDay = new Map();
  for (const workout of getState().workouts) {
    const key = getDayKey(workout.startedAt);
    byDay.set(key, [...(byDay.get(key) || []), workout]);
  }
  return byDay;
}

function buildDayCells(year, month, byDay, onSelect, selectedKey) {
  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % DAYS_IN_WEEK;
  const dayCount = new Date(year, month + 1, 0).getDate();
  const cells = Array.from({ length: firstWeekday }, () => h('div.day-cell.empty'));
  for (let day = 1; day <= dayCount; day += 1) {
    const key = getDayKey(new Date(year, month, day).getTime());
    const has = byDay.has(key);
    const classes = `${has ? '.has-workout' : ''}${key === selectedKey ? '.selected' : ''}`;
    cells.push(h(`button.day-cell${classes}`, { onclick: () => onSelect(key) }, String(day)));
  }
  return cells;
}

function buildDayList(workouts) {
  if (!workouts || workouts.length === 0) return h('div.empty-hint', {}, 'No workouts on this day');
  return sortNewestFirst(workouts).map((workout) =>
    h('button.day-workout', { onclick: () => openWorkoutEditor(workout) },
      h('span', {}, workout.name), h('span.muted', {}, formatMinutes(computeWorkoutDuration(workout)))));
}

export function openCalendar() {
  pushScreen((handle) => {
    const today = new Date();
    let year = today.getFullYear();
    let month = today.getMonth();
    let selectedKey = getDayKey(today.getTime());
    const body = h('div.calendar-body');
    const draw = () => {
      const byDay = collectWorkoutsByDay();
      const title = new Date(year, month, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      const shift = (delta) => () => {
        const moved = new Date(year, month + delta, 1);
        year = moved.getFullYear();
        month = moved.getMonth();
        draw();
      };
      body.replaceChildren(
        h('div.calendar-nav', {}, h('button.pill-button', { onclick: shift(-1) }, icon('chevronLeft', 22)), h('div.calendar-title', {}, title), h('button.pill-button', { onclick: shift(1) }, icon('chevronRight', 22))),
        h('div.calendar-grid', {}, WEEKDAY_LABELS.map((label) => h('div.weekday', {}, label)), buildDayCells(year, month, byDay, (key) => { selectedKey = key; draw(); }, selectedKey)),
        h('div.day-list', {}, buildDayList(byDay.get(selectedKey))));
    };
    draw();
    return h('div.calendar-root', {}, buildScreenHeader({ title: 'Calendar', onBack: handle.close }), body);
  });
}
