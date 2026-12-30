// The 5-day home dumbbell program, built as a folder of templates.
import { DEFAULT_REST_SECONDS, SET_KINDS } from '../constants.js';
import { buildExerciseId } from './exercise-library.js';

export const HOME_PROGRAM_FOLDER = { id: 'folder-home-program', name: '5-Day Home Workout' };

const HOME_CREATED_AT = new Date(2026, 11, 30).getTime();

function buildSets(setCount, repsList) {
  return Array.from({ length: setCount }, (_, index) => ({
    kind: SET_KINDS.normal,
    weight: '',
    reps: repsList[index] ?? '',
    time: '',
    distance: '',
    restSeconds: DEFAULT_REST_SECONDS,
  }));
}

function homeEntry({ name, setCount, target, lastTime = [] }) {
  const lastTimeNote = lastTime.length > 0 ? ` Last time: ${lastTime.join(', ')}.` : '';
  return {
    exerciseId: buildExerciseId(name),
    note: `Target: ${target}.${lastTimeNote}`,
    restSeconds: DEFAULT_REST_SECONDS,
    supersetId: null,
    sets: buildSets(setCount, lastTime),
  };
}

const HOME_PROGRAM = [
  ['Monday - Push', [
    { name: 'Wall Push Up', setCount: 3, target: '12-20 reps' },
    { name: 'Lateral Raise (Dumbbell)', setCount: 3, target: '15-25 reps' },
    { name: 'Front Raise (Dumbbell)', setCount: 2, target: '12-15 reps' },
    { name: 'Overhead Triceps Extension (Dumbbell)', setCount: 2, target: '12-15 reps, two-handed' },
  ]],
  ['Tuesday - Pull', [
    { name: 'Pull Up', setCount: 3, target: '5-10 reps' },
    { name: 'Shrug (Dumbbell)', setCount: 3, target: '12-20 reps' },
    { name: 'Alternating Curl (Dumbbell)', setCount: 3, target: '10-15 reps' },
    { name: 'Hammer Curl (Dumbbell)', setCount: 2, target: '12-20 reps' },
  ]],
  ['Wednesday - Legs', [
    { name: 'Goblet Squat (Dumbbell)', setCount: 3, target: '12-20 reps' },
    { name: 'Split Squat (Dumbbell)', setCount: 2, target: '10-12 reps per leg' },
    { name: 'Wall Sit', setCount: 3, target: '30-60 seconds' },
    { name: 'Standing Calf Raise (Dumbbell)', setCount: 3, target: '15-25 reps' },
  ]],
  ['Thursday - Arms & Shoulders', [
    { name: 'Single Arm Bicep Curl (Dumbbell)', setCount: 4, target: '10-20 reps', lastTime: [20, 18, 18, 15] },
    { name: 'Hammer Curl (Dumbbell)', setCount: 4, target: '12-20 reps', lastTime: [20, 20, 20, 20] },
    { name: 'Overhead Triceps Extension (Dumbbell)', setCount: 3, target: '10-15 reps, two-handed' },
    { name: 'Lateral Raise (Dumbbell)', setCount: 3, target: '15-25 reps' },
    { name: 'Reverse Curl (Dumbbell)', setCount: 2, target: '12-20 reps', lastTime: [20, 20] },
  ]],
  ['Friday - Upper Body', [
    { name: 'Counter Push Up', setCount: 3, target: '10-20 reps' },
    { name: 'Chin Up', setCount: 3, target: '5-10 reps' },
    { name: 'Lateral Raise (Dumbbell)', setCount: 2, target: '15-25 reps' },
    { name: 'Bicep Curl (Dumbbell)', setCount: 2, target: '12-20 reps' },
  ]],
];

export function buildHomeProgramTemplates() {
  return HOME_PROGRAM.map(([name, entries], index) => ({
    id: `template-home-${index + 1}`,
    name,
    folderId: HOME_PROGRAM_FOLDER.id,
    archived: false,
    createdAt: HOME_CREATED_AT + index,
    lastPerformedAt: null,
    exercises: entries.map(homeEntry),
  }));
}
