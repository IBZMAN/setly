// Upgrades data saved by an older version of the app, without touching the user's own data.
import { buildExerciseLibrary } from './exercise-library.js';
import { HOME_PROGRAM_FOLDER, buildHomeProgramTemplates } from './home-program.js';

export const CURRENT_STATE_VERSION = 2;

function addMissingExercises(state) {
  const knownIds = new Set(state.exercises.map((exercise) => exercise.id));
  state.exercises.push(...buildExerciseLibrary().filter((exercise) => !knownIds.has(exercise.id)));
}

function addHomeProgram(state) {
  if (!state.folders.some((folder) => folder.id === HOME_PROGRAM_FOLDER.id)) state.folders.push({ ...HOME_PROGRAM_FOLDER });
  const knownIds = new Set(state.templates.map((template) => template.id));
  state.templates.push(...buildHomeProgramTemplates().filter((template) => !knownIds.has(template.id)));
}

export function migrateState(state) {
  if ((state.version || 1) >= CURRENT_STATE_VERSION) return state;
  addMissingExercises(state);
  addHomeProgram(state);
  state.version = CURRENT_STATE_VERSION;
  return state;
}
