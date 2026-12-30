// One set row (set badge, previous, input fields, done button) and the rest row below it.
import { SET_KINDS, SET_KIND_BADGES } from '../constants.js';
import { h, icon } from '../core/dom.js';
import { formatClock, formatNumber, parseClock } from '../core/format.js';
import { formatSetSummary, getFieldsForCategory, isSetValid } from '../core/set-fields.js';
import { getPreviousSetFor } from '../core/stats.js';
import { playSound, unlockAudio } from '../core/device.js';
import { skipRest, startRest, getRestInfo } from '../core/rest-timer.js';
import { openMenu } from '../ui/menu.js';
import { askRestSeconds } from '../ui/rest-picker.js';

const SHAKE_DURATION_MS = 400;
const INPUT_MODES = { weight: 'decimal', reps: 'numeric', distance: 'decimal', time: 'text' };

function getSetLabel(entry, set) {
  if (SET_KIND_BADGES[set.kind]) return SET_KIND_BADGES[set.kind];
  const normalSets = entry.sets.filter((candidate) => candidate.kind === SET_KINDS.normal);
  return String(normalSets.indexOf(set) + 1);
}

function parseFieldValue(field, text) {
  if (field === 'time') return parseClock(text);
  if (text.trim() === '') return '';
  const parsed = Number(text.replace(',', '.'));
  return Number.isNaN(parsed) ? '' : parsed;
}

function displayFieldValue(field, value) {
  if (value === '' || value === undefined) return '';
  return field === 'time' ? formatClock(value) : formatNumber(value);
}

function buildFieldInput(context, set, field, previousSet) {
  const input = h('input.set-input', {
    type: 'text',
    inputmode: INPUT_MODES[field],
    'data-field': field,
    placeholder: previousSet ? displayFieldValue(field, previousSet[field]) : '',
    value: displayFieldValue(field, set[field]),
    onfocus: (event) => event.target.select(),
    oninput: (event) => {
      if (field === 'time') return;
      set[field] = parseFieldValue(field, event.target.value);
      context.save();
    },
    onchange: (event) => {
      set[field] = parseFieldValue(field, event.target.value);
      if (field === 'time') event.target.value = displayFieldValue(field, set[field]);
      context.save();
    },
  });
  return input;
}

function fillBlanksFromPrevious(fields, set, previousSet) {
  if (!previousSet) return;
  for (const field of fields) {
    if (set[field] === '' && previousSet[field] !== '') set[field] = previousSet[field];
  }
}

function toggleDone(context, entry, set, category, previousSet, button) {
  unlockAudio();
  if (set.done) {
    set.done = false;
    playSound('setUndone');
    if (getRestInfo()?.setId === set.id) skipRest();
  } else {
    fillBlanksFromPrevious(getFieldsForCategory(category), set, previousSet);
    if (!isSetValid(category, set)) {
      button.classList.add('shake');
      setTimeout(() => button.classList.remove('shake'), SHAKE_DURATION_MS);
      return;
    }
    set.done = true;
    playSound('setComplete');
    if (context.mode === 'active' && entry.autoRest && set.restSeconds > 0) startRest(set.restSeconds, set.id);
  }
  context.save();
  context.rerender();
}

function openSetMenu(context, entry, set, anchor) {
  const setKind = (kind) => () => {
    set.kind = kind;
    context.save();
    context.rerender();
  };
  openMenu({
    anchor,
    align: 'left',
    items: [
      { label: 'Normal Set', checked: set.kind === SET_KINDS.normal, onSelect: setKind(SET_KINDS.normal) },
      { label: 'Warm-up Set', checked: set.kind === SET_KINDS.warmup, onSelect: setKind(SET_KINDS.warmup) },
      { label: 'Drop Set', checked: set.kind === SET_KINDS.drop, onSelect: setKind(SET_KINDS.drop) },
      { label: 'Failure Set', checked: set.kind === SET_KINDS.failure, onSelect: setKind(SET_KINDS.failure) },
      { divider: true },
      {
        label: 'Delete Set',
        icon: 'close',
        danger: true,
        onSelect: () => {
          entry.sets = entry.sets.filter((candidate) => candidate !== set);
          context.save();
          context.rerender();
        },
      },
    ],
  });
}

export function buildSetRow(context, entry, set, exercise) {
  const fields = getFieldsForCategory(exercise.category);
  const previousSet = getPreviousSetFor(context.getPreviousEntry(entry), entry, set);
  const badge = h(`button.set-badge${set.kind === SET_KINDS.normal ? '' : '.special'}`, {
    onclick: (event) => openSetMenu(context, entry, set, event.currentTarget),
  }, getSetLabel(entry, set));
  const previous = h('div.set-previous', {}, previousSet ? formatSetSummary(exercise.category, previousSet) : '-');
  const inputs = fields.map((field) => buildFieldInput(context, set, field, previousSet));
  const doneButton = h(`button.set-done${set.done ? '.is-done' : ''}`, {
    onclick: (event) => toggleDone(context, entry, set, exercise.category, previousSet, event.currentTarget),
  }, icon('check', 22));
  const row = h(`div.set-row${set.done ? '.is-done' : ''}`, { style: { '--field-count': fields.length } },
    badge, context.mode === 'template' ? h('div.set-previous') : previous, ...inputs, context.mode === 'template' ? h('div') : doneButton);
  return row;
}

export function buildRestRow(context, entry, set) {
  const label = h('button.rest-time', {
    onclick: async () => {
      const seconds = await askRestSeconds({ currentSeconds: set.restSeconds });
      if (seconds === null) return;
      set.restSeconds = seconds;
      context.save();
      context.rerender();
    },
  }, formatClock(set.restSeconds));
  return h('div.rest-row', { 'data-set-id': set.id, 'data-rest-text': formatClock(set.restSeconds) },
    h('div.rest-line', {}, h('div.rest-fill')), label, h('div.rest-line', {}, h('div.rest-fill')));
}
