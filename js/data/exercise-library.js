import { CHEST_ROWS, SHOULDER_ROWS } from './library-chest-shoulders.js';
import { ARM_ROWS, BACK_ROWS } from './library-back-arms.js';
import { CORE_ROWS, FULL_BODY_ROWS, LEG_ROWS, OLYMPIC_ROWS } from './library-legs-core-body.js';
import { CARDIO_ROWS, OTHER_ROWS } from './library-cardio-other.js';
import { EXTRA_LIFTING_ROWS } from './library-extra-lifting.js';

const CATEGORY_BY_CODE = {
  B: 'Barbell',
  D: 'Dumbbell',
  M: 'Machine/Other',
  W: 'Weighted Bodyweight',
  A: 'Assisted Bodyweight',
  R: 'Reps Only',
  C: 'Cardio',
  T: 'Duration',
};

const ALL_ROWS = [
  ...CHEST_ROWS,
  ...SHOULDER_ROWS,
  ...BACK_ROWS,
  ...ARM_ROWS,
  ...LEG_ROWS,
  ...CORE_ROWS,
  ...OLYMPIC_ROWS,
  ...FULL_BODY_ROWS,
  ...CARDIO_ROWS,
  ...OTHER_ROWS,
  ...EXTRA_LIFTING_ROWS,
];

export function buildExerciseId(name) {
  return `ex-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;
}

function parseRow(row) {
  const [name, bodyPart, categoryCode, muscles] = row.split('|');
  return {
    id: buildExerciseId(name),
    name,
    bodyPart,
    category: CATEGORY_BY_CODE[categoryCode],
    muscles: muscles.split(' '),
    custom: false,
    archived: false,
    stickyNote: '',
  };
}

export function buildExerciseLibrary() {
  const seenIds = new Set();
  return ALL_ROWS.map(parseRow).filter((exercise) => {
    if (seenIds.has(exercise.id)) return false;
    seenIds.add(exercise.id);
    return true;
  });
}
