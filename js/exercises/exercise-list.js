// Alphabetical exercise list with sticky letter headers and a draggable A-Z index rail.
import { buildExerciseArt } from '../data/exercise-art.js';
import { h, icon } from '../core/dom.js';
import { formatNumber } from '../core/format.js';
import { getFieldsForCategory } from '../core/set-fields.js';
import { findBestSetForExercise } from '../core/stats.js';
import { getState } from '../core/store.js';

function formatBestSetShort(category, set) {
  const fields = getFieldsForCategory(category);
  if (fields.includes('weight')) return `${formatNumber(set.weight)} kg (\u00d7${formatNumber(set.reps)})`;
  if (fields.includes('reps')) return `\u00d7${formatNumber(set.reps)}`;
  return '';
}

function buildRow(exercise, { onTap, selection }) {
  const best = findBestSetForExercise(getState().workouts, exercise);
  const isSelected = selection?.has(exercise.id);
  return h(`button.exercise-row${isSelected ? '.selected' : ''}`, { onclick: () => onTap(exercise) },
    buildExerciseArt(exercise, 52),
    h('div.exercise-row-text', {},
      h('div.exercise-row-name', {}, exercise.name),
      h('div.exercise-row-part', {}, exercise.bodyPart + (exercise.archived ? ' (archived)' : ''))),
    best ? h('div.exercise-row-best', {}, formatBestSetShort(exercise.category, best)) : null,
    selection ? h('div.select-mark', {}, isSelected ? icon('check', 18) : null) : null);
}

function groupByLetter(exercises) {
  const groups = new Map();
  for (const exercise of exercises) {
    const first = exercise.name[0].toUpperCase();
    const letter = /[A-Z]/.test(first) ? first : '#';
    if (!groups.has(letter)) groups.set(letter, []);
    groups.get(letter).push(exercise);
  }
  return groups;
}

function buildRail(letters, scroller, sections) {
  const rail = h('div.index-rail', {}, letters.map((letter) => h('span', { 'data-letter': letter }, letter)));
  const scrollToLetter = (clientY) => {
    const rect = rail.getBoundingClientRect();
    const ratio = Math.min(0.999, Math.max(0, (clientY - rect.top) / rect.height));
    const letter = letters[Math.floor(ratio * letters.length)];
    const section = sections.get(letter);
    if (section) scroller.scrollTop = section.offsetTop - scroller.offsetTop;
  };
  rail.addEventListener('pointerdown', (event) => {
    rail.setPointerCapture(event.pointerId);
    scrollToLetter(event.clientY);
  });
  rail.addEventListener('pointermove', (event) => {
    if (rail.hasPointerCapture(event.pointerId)) scrollToLetter(event.clientY);
  });
  return rail;
}

// Returns { list, rail }. The caller owns the scroll container that `list` lives in.
export function buildExerciseList(exercises, { sort, onTap, selection, scroller }) {
  if (exercises.length === 0) return { list: h('div.empty-hint', {}, 'No exercises found'), rail: null };
  if (sort !== 'name') return { list: h('div.exercise-list', {}, exercises.map((exercise) => buildRow(exercise, { onTap, selection }))), rail: null };
  const sections = new Map();
  const list = h('div.exercise-list');
  for (const [letter, group] of groupByLetter(exercises)) {
    const section = h('section.letter-section', {}, h('div.letter-header', {}, letter), group.map((exercise) => buildRow(exercise, { onTap, selection })));
    sections.set(letter, section);
    list.append(section);
  }
  return { list, rail: buildRail([...sections.keys()], scroller, sections) };
}
