// Rest countdown for the active workout. State lives on the workout so it survives an app restart.
import { MILLISECONDS_PER_SECOND } from '../constants.js';
import { playRestFinishedAlert, playSound } from './device.js';
import { getState, persist } from './store.js';

const REST_WARNING_SECONDS = 10;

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
  workout.rest = { endsAt: Date.now() + seconds * MILLISECONDS_PER_SECOND, totalSeconds: seconds, setId, warned: seconds <= REST_WARNING_SECONDS };
  notifyRestChanged();
}

export function adjustRest(deltaSeconds) {
  const rest = getRest();
  if (!rest) return;
  rest.endsAt += deltaSeconds * MILLISECONDS_PER_SECOND;
  rest.totalSeconds = Math.max(1, rest.totalSeconds + deltaSeconds);
  if (rest.endsAt <= Date.now()) return skipRest();
  // Re-arm the warning when the timer is pushed back above the threshold.
  rest.warned = getRestInfo().remainingSeconds <= REST_WARNING_SECONDS;
  notifyRestChanged();
}

export function skipRest() {
  const workout = getState().activeWorkout;
  if (!workout) return;
  workout.rest = null;
  notifyRestChanged();
}

// Plays the warning once per countdown, when 10 seconds or fewer remain.
function warnIfRestEnding(info) {
  if (info.warned || info.remainingSeconds > REST_WARNING_SECONDS) return;
  getRest().warned = true;
  playSound('restWarning');
  persist();
}

// Called every second from the shared ticker.
export function checkRestExpiry() {
  const info = getRestInfo();
  if (!info) return;
  if (info.remainingSeconds > 0) return warnIfRestEnding(info);
  getState().activeWorkout.rest = null;
  playRestFinishedAlert();
  notifyRestChanged();
}
