// Read-only analytics over finished workouts. Nothing here mutates state.
import { SECONDS_PER_MINUTE } from '../constants.js';
import {
  computeSetVolume,
  estimateOneRepMax,
  getFieldsForCategory,
  isWorkingSet,
  pickBestSet,
} from './set-fields.js';

export function getDoneWorkingSets(entry) {
  return entry.sets.filter((set) => set.done && isWorkingSet(set));
}

export function computeWorkoutVolume(workout) {
  return workout.exercises
    .flatMap(getDoneWorkingSets)
    .reduce((total, set) => total + computeSetVolume(set), 0);
}

export function computeWorkoutDuration(workout) {
  return Math.max(0, Math.round((workout.endedAt - workout.startedAt) / 1000));
}

export function computeWorkoutMinutes(workout) {
  return Math.floor(computeWorkoutDuration(workout) / SECONDS_PER_MINUTE);
}

export function sortNewestFirst(workouts) {
  return [...workouts].sort((first, second) => second.startedAt - first.startedAt);
}

// The most recent earlier performance of an exercise (used for the "Previous" column).
export function findPreviousEntry(workouts, exerciseId, beforeTimestamp, excludedWorkoutId) {
  for (const workout of sortNewestFirst(workouts)) {
    if (workout.id === excludedWorkoutId || workout.startedAt >= beforeTimestamp) continue;
    const entry = workout.exercises.find(
      (candidate) => candidate.exerciseId === exerciseId && candidate.sets.some((set) => set.done),
    );
    if (entry) return entry;
  }
  return null;
}

export function getPreviousSetFor(previousEntry, entry, set) {
  if (!previousEntry) return null;
  const isWorking = isWorkingSet(set);
  const sameKind = (candidate) => candidate.done && isWorkingSet(candidate) === isWorking;
  const previousSets = previousEntry.sets.filter(sameKind);
  const position = entry.sets.filter((candidate) => isWorkingSet(candidate) === isWorking).indexOf(set);
  return previousSets[position] || null;
}

export function collectExerciseEntries(workouts, exerciseId) {
  return sortNewestFirst(workouts).flatMap((workout) =>
    workout.exercises
      .filter((entry) => entry.exerciseId === exerciseId)
      .map((entry) => ({ workout, entry })),
  );
}

export function findBestSetForExercise(workouts, exercise) {
  const sets = collectExerciseEntries(workouts, exercise.id).flatMap(({ entry }) => getDoneWorkingSets(entry));
  return pickBestSet(exercise.category, sets);
}

export function countExerciseUses(workouts, exerciseId) {
  return collectExerciseEntries(workouts, exerciseId).length;
}

export function findLastUsedTimestamp(workouts, exerciseId) {
  const latest = collectExerciseEntries(workouts, exerciseId)[0];
  return latest ? latest.workout.startedAt : 0;
}

function maxOf(values) {
  return values.length === 0 ? 0 : Math.max(...values);
}

export function buildRecordMetrics(sets) {
  return {
    heaviestWeight: maxOf(sets.map((set) => Number(set.weight) || 0)),
    bestOneRepMax: maxOf(sets.map((set) => estimateOneRepMax(Number(set.weight) || 0, Number(set.reps) || 0))),
    bestSetVolume: maxOf(sets.map(computeSetVolume)),
    mostReps: maxOf(sets.map((set) => Number(set.reps) || 0)),
    longestTime: maxOf(sets.map((set) => Number(set.time) || 0)),
    longestDistance: maxOf(sets.map((set) => Number(set.distance) || 0)),
  };
}

function metricsForCategory(category) {
  const fields = getFieldsForCategory(category);
  if (fields.includes('weight')) return ['heaviestWeight', 'bestOneRepMax', 'bestSetVolume'];
  if (fields.includes('distance')) return ['longestDistance', 'longestTime'];
  if (fields.includes('time')) return ['longestTime'];
  return ['mostReps'];
}

// Counts records broken by this workout versus everything performed before it.
export function countPersonalRecords(workout, workouts, exercisesById) {
  const earlier = workouts.filter((other) => other.id !== workout.id && other.startedAt < workout.startedAt);
  let recordCount = 0;
  for (const entry of workout.exercises) {
    const category = exercisesById.get(entry.exerciseId)?.category;
    const current = buildRecordMetrics(getDoneWorkingSets(entry));
    const previousSets = collectExerciseEntries(earlier, entry.exerciseId).flatMap(({ entry: past }) => getDoneWorkingSets(past));
    const previous = buildRecordMetrics(previousSets);
    recordCount += metricsForCategory(category).filter((metric) => current[metric] > previous[metric]).length;
  }
  return recordCount;
}

export function buildProgressSeries(workouts, exercise) {
  const fields = getFieldsForCategory(exercise.category);
  const points = collectExerciseEntries(workouts, exercise.id).map(({ workout, entry }) => {
    const metrics = buildRecordMetrics(getDoneWorkingSets(entry));
    const value = fields.includes('weight') ? metrics.bestOneRepMax : fields.includes('reps') ? metrics.mostReps : metrics.longestTime;
    return { timestamp: workout.startedAt, value };
  });
  return points.reverse();
}
