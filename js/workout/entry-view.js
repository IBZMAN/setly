// The block for one exercise inside a workout: header, notes, set table and "Add Set".
import { SET_KINDS } from '../constants.js';
import { buildExerciseArt } from '../data/exercise-art.js';
import { h, icon } from '../core/dom.js';
import { formatClock } from '../core/format.js';
import { FIELD_LABELS, getFieldsForCategory, isWorkingSet } from '../core/set-fields.js';
import { createSet } from '../core/workout-factory.js';
import { openMenu } from '../ui/menu.js';
import { openExerciseDetail } from '../exercises/exercise-detail.js';
import { buildEntryMenuItems } from './entry-menu.js';
import { buildRestRow, buildSetRow } from './set-row.js';

const SUPERSET_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

function addSet(context, entry, exercise) {
  const lastSet = [...entry.sets].reverse().find(isWorkingSet);
  const values = {};
  for (const field of getFieldsForCategory(exercise.category)) values[field] = lastSet ? lastSet[field] : '';
  entry.sets.push(createSet(SET_KINDS.normal, entry.restSeconds, values));
  context.save();
  context.rerender();
}

function buildSupersetTag(context, entry) {
  if (!entry.supersetId) return null;
  const ids = [...new Set(context.workout.exercises.map((candidate) => candidate.supersetId).filter(Boolean))];
  return h('span.superset-tag', {}, `Superset ${SUPERSET_LETTERS[ids.indexOf(entry.supersetId)] || ''}`);
}

function buildHeader(context, entry, exercise) {
  const menuButton = h('button.pill-button', {
    onclick: (event) => openMenu({ anchor: event.currentTarget, items: buildEntryMenuItems(context, entry, exercise) }),
  }, icon('dots', 22));
  return h('div.entry-header', {},
    buildExerciseArt(exercise, 40),
    h('button.entry-name', { onclick: () => openExerciseDetail(exercise.id) }, exercise.name),
    h('button.pill-button', { onclick: () => openExerciseDetail(exercise.id, 'history') }, icon('chart', 22)),
    menuButton);
}

function buildNotes(context, entry, exercise) {
  const notes = [];
  if (exercise.stickyNote) notes.push(h('div.entry-note.sticky', {}, icon('pin', 16), exercise.stickyNote));
  if (entry.note) notes.push(h('div.entry-note', {}, icon('note', 16), entry.note));
  return notes;
}

function buildTableHeader(context, exercise) {
  const fields = getFieldsForCategory(exercise.category);
  const showTemplateMode = context.mode === 'template';
  return h('div.set-row.table-head', { style: { '--field-count': fields.length } },
    h('div', {}, 'Set'),
    h('div', {}, showTemplateMode ? '' : 'Previous'),
    fields.map((field) => h('div', {}, FIELD_LABELS[field])),
    showTemplateMode ? h('div') : icon('check', 20));
}

function buildSetRows(context, entry, exercise) {
  return entry.sets.flatMap((set) => [
    buildSetRow(context, entry, set, exercise),
    entry.hideRest ? null : buildRestRow(context, entry, set),
  ]);
}

export function buildEntryBlock(context, entry, exercise) {
  const addButton = h('button.add-set', { onclick: () => addSet(context, entry, exercise) },
    `+ Add Set (${formatClock(entry.restSeconds)})`);
  return h(`section.entry${entry.supersetId ? '.in-superset' : ''}`, {},
    buildSupersetTag(context, entry),
    buildHeader(context, entry, exercise),
    buildNotes(context, entry, exercise),
    buildTableHeader(context, exercise),
    buildSetRows(context, entry, exercise),
    addButton);
}
