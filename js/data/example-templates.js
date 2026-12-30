// Built-in example templates. They live in code; "Duplicate" copies one into My Templates.
import { SET_KINDS } from '../constants.js';
import { buildExerciseId } from './exercise-library.js';

const EXAMPLE_REST_SECONDS = 120;

function exampleEntry(name, setCount, reps) {
  return {
    exerciseId: buildExerciseId(name),
    note: '',
    restSeconds: EXAMPLE_REST_SECONDS,
    supersetId: null,
    sets: Array.from({ length: setCount }, () => ({
      kind: SET_KINDS.normal,
      weight: '',
      reps,
      time: '',
      distance: '',
      restSeconds: EXAMPLE_REST_SECONDS,
    })),
  };
}

function exampleTemplate(id, name, plan) {
  return {
    id,
    name,
    example: true,
    folderId: null,
    archived: false,
    createdAt: 0,
    lastPerformedAt: null,
    exercises: plan.map(([exerciseName, setCount, reps]) => exampleEntry(exerciseName, setCount, reps)),
  };
}

export const EXAMPLE_TEMPLATES = [
  exampleTemplate('example-5x5-a', '5x5 Workout A', [
    ['Squat (Barbell)', 5, 5],
    ['Bench Press (Barbell)', 5, 5],
    ['Bent Over Row (Barbell)', 5, 5],
  ]),
  exampleTemplate('example-5x5-b', '5x5 Workout B', [
    ['Squat (Barbell)', 5, 5],
    ['Overhead Press (Barbell)', 5, 5],
    ['Deadlift (Barbell)', 1, 5],
  ]),
  exampleTemplate('example-legs', 'Legs', [
    ['Squat (Barbell)', 4, 8],
    ['Leg Press', 3, 10],
    ['Romanian Deadlift (Barbell)', 3, 10],
    ['Lying Leg Curl (Machine)', 3, 12],
    ['Standing Calf Raise (Machine)', 4, 15],
  ]),
  exampleTemplate('example-upper', 'Upper Body', [
    ['Bench Press (Dumbbell)', 4, 8],
    ['Lat Pulldown (Cable)', 4, 10],
    ['Shoulder Press (Dumbbell)', 3, 10],
    ['Bicep Curl (Dumbbell)', 3, 12],
    ['Triceps Pushdown (Cable - Rope)', 3, 12],
  ]),
  exampleTemplate('example-full-body', 'Full Body', [
    ['Squat (Barbell)', 3, 8],
    ['Bench Press (Barbell)', 3, 8],
    ['Seated Row (Cable)', 3, 10],
    ['Overhead Press (Dumbbell)', 3, 10],
    ['Plank', 3, 60],
  ]),
];
