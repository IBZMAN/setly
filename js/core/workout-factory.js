// Builders for the workout/template data shapes. Used by every screen that creates or copies them.
import { DEFAULT_REST_SECONDS, SET_KINDS } from '../constants.js';
import { generateId, getExercise, getState } from './store.js';
import { getDaypartWorkoutName } from './format.js';
import { findPreviousEntry, getPreviousSetFor } from './stats.js';

export function createSet(kind, restSeconds, values = {}) {
  return {
    id: generateId('set'),
    kind,
    weight: '',
    reps: '',
    time: '',
    distance: '',
    done: false,
    restSeconds,
    ...values,
  };
}

export function createEntry(exerciseId, sets = null) {
  const restSeconds = getState().settings.defaultRestSeconds ?? DEFAULT_REST_SECONDS;
  return {
    id: generateId('entry'),
    exerciseId,
    note: '',
    restSeconds,
    supersetId: null,
    autoRest: true,
    hideRest: false,
    sets: sets || [createSet(SET_KINDS.normal, restSeconds)],
  };
}

export function createEmptyWorkout(now) {
  return {
    id: generateId('workout'),
    name: getDaypartWorkoutName(now),
    startedAt: now,
    endedAt: null,
    note: '',
    templateId: null,
    exercises: [],
    rest: null,
    minimized: false,
  };
}

function copyTemplateSet(templateSet, restSeconds) {
  return createSet(templateSet.kind || SET_KINDS.normal, templateSet.restSeconds ?? restSeconds, {
    weight: templateSet.weight ?? '',
    reps: templateSet.reps ?? '',
    time: templateSet.time ?? '',
    distance: templateSet.distance ?? '',
  });
}

function copyTemplateEntry(templateEntry) {
  const entry = createEntry(templateEntry.exerciseId, []);
  entry.restSeconds = templateEntry.restSeconds ?? entry.restSeconds;
  entry.supersetId = templateEntry.supersetId ?? null;
  entry.note = templateEntry.note || '';
  entry.sets = templateEntry.sets.map((templateSet) => copyTemplateSet(templateSet, entry.restSeconds));
  return entry;
}

export function createWorkoutFromTemplate(template, now) {
  const workout = createEmptyWorkout(now);
  workout.name = template.name;
  workout.templateId = template.id;
  workout.exercises = template.exercises.map(copyTemplateEntry);
  return workout;
}

export function createTemplateFromWorkout(workout, name) {
  return {
    id: generateId('template'),
    name,
    folderId: null,
    archived: false,
    createdAt: Date.now(),
    lastPerformedAt: null,
    exercises: workout.exercises.map((entry) => ({
      exerciseId: entry.exerciseId,
      restSeconds: entry.restSeconds,
      supersetId: entry.supersetId,
      note: '',
      sets: entry.sets.map((set) => ({
        kind: set.kind,
        weight: set.weight,
        reps: set.reps,
        time: set.time,
        distance: set.distance,
        restSeconds: set.restSeconds,
      })),
    })),
  };
}

export function copyTemplate(template, name) {
  const copy = JSON.parse(JSON.stringify(template));
  copy.id = generateId('template');
  copy.name = name;
  copy.archived = false;
  copy.example = false;
  copy.createdAt = Date.now();
  copy.lastPerformedAt = null;
  return copy;
}

// Fills blank weight/reps from the previous performance so the inputs start sensible.
export function prefillFromPrevious(workout, workouts, entries = workout.exercises) {
  for (const entry of entries) {
    const previousEntry = findPreviousEntry(workouts, entry.exerciseId, workout.startedAt, workout.id);
    for (const set of entry.sets) {
      const previousSet = getPreviousSetFor(previousEntry, entry, set);
      if (!previousSet) continue;
      for (const field of ['weight', 'reps', 'time', 'distance']) {
        if (set[field] === '') set[field] = previousSet[field];
      }
    }
  }
}

export function describeEntryNames(template) {
  return template.exercises.map((entry) => getExercise(entry.exerciseId)?.name || 'Unknown exercise');
}
