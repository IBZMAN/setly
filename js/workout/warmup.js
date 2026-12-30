// Warm-up ramp: a few lighter sets built from the first working weight.
import {
  HEAVY_WEIGHT_THRESHOLD_KG,
  SET_KINDS,
  WARMUP_PLAN,
  WARMUP_REST_SECONDS,
  WARMUP_ROUNDING_STEP_HEAVY_KG,
  WARMUP_ROUNDING_STEP_KG,
} from '../constants.js';
import { createSet } from '../core/workout-factory.js';
import { getFieldsForCategory, isWorkingSet } from '../core/set-fields.js';

function roundWeight(weight) {
  const step = weight >= HEAVY_WEIGHT_THRESHOLD_KG ? WARMUP_ROUNDING_STEP_HEAVY_KG : WARMUP_ROUNDING_STEP_KG;
  return Math.max(step, Math.round(weight / step) * step);
}

export function canAddWarmups(category) {
  return getFieldsForCategory(category).includes('weight');
}

export function addWarmupSets(entry) {
  const firstWorking = entry.sets.find(isWorkingSet);
  const topWeight = Number(firstWorking?.weight) || 0;
  const warmups = WARMUP_PLAN.map(({ fraction, reps }) =>
    createSet(SET_KINDS.warmup, WARMUP_REST_SECONDS, {
      weight: topWeight > 0 ? roundWeight(topWeight * fraction) : '',
      reps,
    }));
  entry.sets = [...warmups, ...entry.sets];
}
