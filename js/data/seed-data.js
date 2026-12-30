import { DEFAULT_REST_SECONDS, SET_KINDS } from '../constants.js';
import { buildExerciseId, buildExerciseLibrary } from './exercise-library.js';
import { HOME_PROGRAM_FOLDER, buildHomeProgramTemplates } from './home-program.js';
import { CURRENT_STATE_VERSION } from './migrations.js';

const ADD_SET_REST_SECONDS = 120;
const SET_REST_SECONDS = 45;
const MINUTE_MS = 60000;

function seedSet(weight, reps, isDone, restSeconds = SET_REST_SECONDS) {
  return {
    id: `seed-set-${Math.random().toString(36).slice(2, 10)}`,
    kind: SET_KINDS.normal,
    weight,
    reps,
    time: '',
    distance: '',
    done: isDone,
    restSeconds,
  };
}

function seedEntry(name, setSpecs, isDone, entryRestSeconds = SET_REST_SECONDS) {
  return {
    id: `seed-entry-${Math.random().toString(36).slice(2, 10)}`,
    exerciseId: buildExerciseId(name),
    note: '',
    restSeconds: entryRestSeconds,
    supersetId: null,
    autoRest: true,
    hideRest: false,
    sets: setSpecs.map(([weight, reps]) => seedSet(weight, reps, isDone)),
  };
}

function repeatSet(count, weight, reps) {
  return Array.from({ length: count }, () => [weight, reps]);
}

const PULL_PLAN = [
  ['Seated Row (Machine)', repeatSet(4, 5, 10), ADD_SET_REST_SECONDS],
  ['Lat Pulldown (Cable)', repeatSet(4, 20, 10)],
  ['Seated Row (Cable)', repeatSet(4, 10, 10)],
  ['Preacher Curl (Dumbbell)', repeatSet(4, 5, 13)],
  ['Incline Curl (Dumbbell)', repeatSet(4, 5, 13)],
  ['Lateral Raise (Dumbbell)', repeatSet(4, 2, 10)],
];

const SEPTEMBER_PULL_PLAN = [
  ['Seated Row (Machine)', [[10, 2], [5, 10], [5, 10], [5, 10]], ADD_SET_REST_SECONDS],
  ['Lat Pulldown (Cable)', repeatSet(4, 20, 10)],
  ['Seated Row (Cable)', repeatSet(4, 10, 10)],
  ['Preacher Curl (Dumbbell)', repeatSet(4, 5, 13)],
  ['Incline Curl (Dumbbell)', repeatSet(4, 5, 10)],
  ['Lateral Raise (Dumbbell)', [[2, 10], [2, 10], [2, 10], [2, 15]]],
];

const PUSH_PLAN = [
  ['Chest Press (Machine)', repeatSet(3, '', 10)],
  ['Chest Fly', repeatSet(3, 5, 12)],
  ['Incline Chest Press (Machine)', repeatSet(3, '', 10)],
];

const LEGS_PLAN = [
  ['Leg Press', repeatSet(3, '', 10)],
  ['Seated Leg Curl (Machine)', repeatSet(3, '', 10)],
  ['Seated Leg Curl (Machine)', repeatSet(3, '', 10)],
  ['Calf Press on Leg Press', repeatSet(3, 15, 10)],
];

function buildTemplate(id, name, plan, createdAt) {
  const built = plan.map(([exerciseName, setSpecs, entryRest]) => seedEntry(exerciseName, setSpecs, false, entryRest));
  return {
    id,
    name,
    folderId: null,
    archived: false,
    createdAt,
    lastPerformedAt: null,
    exercises: built.map((entry) => ({ ...entry, sets: entry.sets.map(({ id: _id, done: _done, ...rest }) => rest) })),
  };
}

function buildWorkout(id, name, templateId, startedAt, minutes, plan) {
  return {
    id,
    name,
    startedAt,
    endedAt: startedAt + minutes * MINUTE_MS,
    note: '',
    templateId,
    prCount: 0,
    exercises: plan.map(([exerciseName, setSpecs, entryRest]) => seedEntry(exerciseName, setSpecs, true, entryRest)),
  };
}

function buildSeedWorkouts() {
  const calfOnlyLegs = [LEGS_PLAN[3], ['Calf Press on Seated Leg Press', repeatSet(3, 80, 10)]];
  return [
    buildWorkout('seed-workout-1', 'Pull (Back/ Biceps)', 'template-pull', new Date(2026, 11, 26, 10, 0).getTime(), 36, PULL_PLAN),
    buildWorkout('seed-workout-2', 'Pull (Back/ Biceps)', 'template-pull', new Date(2026, 8, 28, 18, 0).getTime(), 54, SEPTEMBER_PULL_PLAN),
    buildWorkout('seed-workout-3', 'Push (Chest/ Tri)', 'template-push', new Date(2025, 2, 13, 17, 30).getTime(), 45, [PUSH_PLAN[1]]),
    buildWorkout('seed-workout-4', 'Legs', 'template-legs', new Date(2025, 2, 5, 17, 30).getTime(), 45, calfOnlyLegs),
  ];
}

export function buildSeedState() {
  const firstCreated = new Date(2025, 0, 1).getTime();
  return {
    version: CURRENT_STATE_VERSION,
    exercises: buildExerciseLibrary(),
    folders: [{ ...HOME_PROGRAM_FOLDER }],
    templates: [
      buildTemplate('template-pull', 'Pull (Back/ Biceps)', PULL_PLAN, firstCreated),
      buildTemplate('template-push', 'Push (Chest/ Tri)', PUSH_PLAN, firstCreated + 1),
      buildTemplate('template-legs', 'Legs', LEGS_PLAN, firstCreated + 2),
      ...buildHomeProgramTemplates(),
    ],
    workouts: buildSeedWorkouts(),
    activeWorkout: null,
    settings: {
      defaultRestSeconds: DEFAULT_REST_SECONDS,
      soundEnabled: true,
      templateSort: 'created',
      collapsed: {},
    },
  };
}
