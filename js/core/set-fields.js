// Each set stores only the fields its exercise category tracks (see CATEGORY_FIELDS).
import { EPLEY_DIVISOR, SET_KINDS } from '../constants.js';
import { formatClock, formatNumber } from './format.js';

export const FIELD_LABELS = { weight: 'kg', reps: 'Reps', time: 'Time', distance: 'km' };

export const CATEGORY_FIELDS = {
  Barbell: ['weight', 'reps'],
  Dumbbell: ['weight', 'reps'],
  'Machine/Other': ['weight', 'reps'],
  'Weighted Bodyweight': ['weight', 'reps'],
  'Assisted Bodyweight': ['weight', 'reps'],
  'Reps Only': ['reps'],
  Cardio: ['distance', 'time'],
  Duration: ['time'],
};

const OPTIONAL_WEIGHT_CATEGORIES = new Set(['Weighted Bodyweight']);

export function getFieldsForCategory(category) {
  return CATEGORY_FIELDS[category] || CATEGORY_FIELDS['Machine/Other'];
}

function toNumber(value) {
  return value === '' || value === null || value === undefined ? 0 : Number(value);
}

export function isSetValid(category, set) {
  const fields = getFieldsForCategory(category);
  if (fields.includes('reps') && !(toNumber(set.reps) > 0)) return false;
  if (fields.includes('time') && fields.length === 1) return toNumber(set.time) > 0;
  if (fields.includes('time') && fields.includes('distance')) return toNumber(set.time) > 0 || toNumber(set.distance) > 0;
  if (fields.includes('weight') && set.weight === '' && !OPTIONAL_WEIGHT_CATEGORIES.has(category)) return false;
  return true;
}

export function isWorkingSet(set) {
  return set.kind !== SET_KINDS.warmup;
}

export function estimateOneRepMax(weight, reps) {
  if (reps <= 1) return weight;
  return weight * (1 + reps / EPLEY_DIVISOR);
}

export function computeSetVolume(set) {
  return toNumber(set.weight) * toNumber(set.reps);
}

export function formatSetSummary(category, set) {
  const fields = getFieldsForCategory(category);
  if (fields.includes('weight')) return `${formatNumber(toNumber(set.weight))} kg \u00d7 ${formatNumber(set.reps)}`;
  if (fields.includes('distance')) return `${formatNumber(toNumber(set.distance))} km, ${formatClock(toNumber(set.time))}`;
  if (fields.includes('time')) return formatClock(toNumber(set.time));
  return `${formatNumber(set.reps)} reps`;
}

function scoreSet(category, set) {
  const fields = getFieldsForCategory(category);
  if (fields.includes('weight')) return estimateOneRepMax(toNumber(set.weight), toNumber(set.reps));
  if (fields.includes('distance')) return toNumber(set.distance) * 1e6 + toNumber(set.time);
  if (fields.includes('time')) return toNumber(set.time);
  return toNumber(set.reps);
}

export function pickBestSet(category, sets) {
  const candidates = sets.filter((set) => set.done && isWorkingSet(set));
  if (candidates.length === 0) return null;
  return candidates.reduce((best, set) => (scoreSet(category, set) > scoreSet(category, best) ? set : best));
}
