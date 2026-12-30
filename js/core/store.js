// Single source of truth. Every mutation goes through commit() so it is persisted and views refresh.
import { STORAGE_KEY } from '../constants.js';
import { buildSeedState } from '../data/seed-data.js';
import { migrateState } from '../data/migrations.js';

let state = null;
const listeners = new Set();

function readSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    console.error('Could not read saved data', error);
    return null;
  }
}

export function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error('Could not save data', error);
  }
}

export function loadState() {
  const saved = readSavedState();
  state = saved ? migrateState(saved) : buildSeedState();
  persist();
  return state;
}

export function getState() {
  return state;
}

export function notifyChanged() {
  listeners.forEach((listener) => listener());
}

export function commit(mutate) {
  mutate(state);
  persist();
  notifyChanged();
}

export function replaceState(nextState) {
  state = nextState;
  persist();
  notifyChanged();
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function generateId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function getExercisesById() {
  return new Map(state.exercises.map((exercise) => [exercise.id, exercise]));
}

export function getExercise(exerciseId) {
  return state.exercises.find((exercise) => exercise.id === exerciseId);
}
