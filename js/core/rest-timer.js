// Rest countdown for the active workout. State lives on the workout so it survives an app restart.
import { MILLISECONDS_PER_SECOND } from '../constants.js';
import { playRestFinishedAlert } from './device.js';
import { getState, persist } from './store.js';

const listeners = new Set();

function getRest() {
  return getState().activeWorkout?.rest || null;
}

function notifyRestChanged() {
  persist();
  listeners.forEach((listener) => listener());
}

export function subscribeRest(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getRestInfo() {
  const rest = getRest();
  if (!rest) return null;
  const remainingSeconds = Math.max(0, Math.ceil((rest.endsAt - Date.now()) / MILLISECONDS_PER_SECOND));
  return { ...rest, remainingSeconds };
}

export function startRest(seconds, setId = null) {
  const workout = getState().activeWorkout;
  if (!workout || seconds <= 0) return;
  workout.rest = { endsAt: Date.now() + seconds * MILLISECONDS_PER_SECOND, totalSeconds: seconds, setId };
  notifyRestChanged();
}

export function adjustRest(deltaSeconds) {
  const rest = getRest();
  if (!rest) return;
  rest.endsAt += deltaSeconds * MILLISECONDS_PER_SECOND;
  rest.totalSeconds = Math.max(1, rest.totalSeconds + deltaSeconds);
  if (rest.endsAt <= Date.now()) return skipRest();
  notifyRestChanged();
}

export function skipRest() {
  const workout = getState().activeWorkout;
  if (!workout) return;
  workout.rest = null;
  notifyRestChanged();
}

// Called every second from the shared ticker.
export function checkRestExpiry() {
  const info = getRestInfo();
  if (!info || info.remainingSeconds > 0) return;
  getState().activeWorkout.rest = null;
  if (getState().settings.soundEnabled) playRestFinishedAlert();
  notifyRestChanged();
}
