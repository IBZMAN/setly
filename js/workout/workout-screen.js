// The workout screen. One component serves three modes:
//   active   - live workout stored in state.activeWorkout
//   history  - editing a saved workout
//   template - editing a template
import { h, icon } from '../core/dom.js';
import { formatClock, formatLongDate } from '../core/format.js';
import { findPreviousEntry } from '../core/stats.js';
import { getExercise, getState, persist } from '../core/store.js';
import { createEntry, prefillFromPrevious } from '../core/workout-factory.js';
import { onTick } from '../core/ticker.js';
import { requestWakeLock } from '../core/device.js';
import { subscribeRest } from '../core/rest-timer.js';
import { pushScreen } from '../ui/navigation.js';
import { openMenu } from '../ui/menu.js';
import { openExercisePicker } from '../exercises/exercise-picker.js';
import { buildEntryBlock } from './entry-view.js';
import { buildRestBanner, openRestTimerSheet, refreshRestIndicators } from './rest-ui.js';
import { buildWorkoutTitleMenu } from './workout-menu.js';
import { attachMinimizeGesture } from './minimize.js';
import {
  cancelActiveWorkout,
  requestFinishActiveWorkout,
  saveEditedTemplate,
  saveEditedWorkout,
} from './workout-actions.js';

const SCROLLED_TITLE_OFFSET_PX = 90;

function elapsedSeconds(workout) {
  return Math.max(0, Math.floor((Date.now() - workout.startedAt) / 1000));
}

function buildMeta(context) {
  const { workout, mode } = context;
  if (mode === 'template') return null;
  const durationText = mode === 'active' ? formatClock(elapsedSeconds(workout)) : formatClock((workout.endedAt - workout.startedAt) / 1000);
  return h('div.meta', {},
    h('div.meta-row', {}, icon('calendar', 22), formatLongDate(workout.startedAt)),
    h('div.meta-row', {}, icon('clock', 22), h('span', { 'data-live': mode === 'active' ? 'elapsed' : null }, durationText)));
}

function buildTitle(context) {
  const menuButton = h('button.pill-button', {
    onclick: (event) => openMenu({ anchor: event.currentTarget, items: buildWorkoutTitleMenu(context) }),
  }, icon('dots', 22));
  return h('div.workout-title-row', {}, h('h1.workout-title', {}, context.workout.name), menuButton);
}

async function addExercises(context) {
  const picked = await openExercisePicker({ title: 'Add Exercises', multiple: true });
  if (!picked || picked.length === 0) return;
  const entries = picked.map((exerciseId) => createEntry(exerciseId));
  context.workout.exercises.push(...entries);
  if (context.mode !== 'template') prefillFromPrevious(context.workout, getState().workouts, entries);
  context.save();
  context.rerender();
}

function buildBody(context, handle) {
  const { workout, mode } = context;
  const note = workout.note ? h('div.workout-note', {}, icon('note', 16), workout.note) : null;
  const blocks = workout.exercises.map((entry) => buildEntryBlock(context, entry, getExercise(entry.exerciseId)));
  const footer = [h('button.wide-button.accent', { onclick: () => addExercises(context) }, 'Add Exercises')];
  if (mode === 'active') footer.push(h('button.wide-button.danger', { onclick: () => cancelActiveWorkout(handle) }, 'Cancel Workout'));
  return [buildTitle(context), buildMeta(context), note, blocks, h('div.workout-footer', {}, footer)];
}

function buildHeader(context, handle) {
  const { mode } = context;
  const finishLabel = mode === 'active' ? 'Finish' : 'Save';
  const onFinish = {
    active: () => requestFinishActiveWorkout(context, handle),
    history: () => saveEditedWorkout(context, handle),
    template: () => saveEditedTemplate(context, handle),
  }[mode];
  const left = mode === 'active'
    ? h('button.square-button', { onclick: openRestTimerSheet }, icon('timer', 24))
    : h('button.text-button', { onclick: handle.close }, 'Cancel');
  return h('header.workout-header', {}, left,
    h('div.header-elapsed', { 'data-live': mode === 'active' ? 'elapsed' : null }, mode === 'active' ? formatClock(elapsedSeconds(context.workout)) : ''),
    h('button.finish-button', { onclick: onFinish }, finishLabel));
}

function updateLiveText(screen, workout) {
  const text = formatClock(elapsedSeconds(workout));
  screen.querySelectorAll('[data-live="elapsed"]').forEach((node) => {
    node.textContent = text;
  });
}

function buildContext(session, handle) {
  const previousCache = new Map();
  const context = {
    mode: session.mode,
    workout: session.workout,
    templateId: session.templateId,
    save: session.mode === 'active' ? persist : () => {},
    rerender: () => {},
    getPreviousEntry: (entry) => {
      if (!previousCache.has(entry.id)) {
        previousCache.set(entry.id, findPreviousEntry(getState().workouts, entry.exerciseId, session.workout.startedAt, session.workout.id));
      }
      return previousCache.get(entry.id);
    },
    clearCache: () => previousCache.clear(),
    handle,
  };
  return context;
}

function mountWorkout(session, handle) {
  const context = buildContext(session, handle);
  const header = buildHeader(context, handle);
  const scroller = h('div.workout-scroll', {
    onscroll: () => header.classList.toggle('scrolled', scroller.scrollTop > SCROLLED_TITLE_OFFSET_PX),
  });
  const grip = session.mode === 'active' ? h('div.grip') : null;
  const banner = session.mode === 'active' ? buildRestBanner() : null;
  const root = h('div.workout-root', {}, grip, header, scroller, banner);
  const fill = () => {
    const top = scroller.scrollTop;
    context.clearCache();
    scroller.replaceChildren(...[buildBody(context, handle)].flat(Infinity).filter(Boolean));
    scroller.scrollTop = top;
    refreshRestIndicators(root);
  };
  context.rerender = fill;
  fill();
  if (session.mode === 'active') wireLiveUpdates(root, context, grip);
  return root;
}

function wireLiveUpdates(root, context, grip) {
  const stopTick = onTick(() => {
    updateLiveText(root, context.workout);
    refreshRestIndicators(root);
  });
  const stopRest = subscribeRest(() => refreshRestIndicators(root));
  context.handle.cleanups.push(stopTick, stopRest);
  attachMinimizeGesture(grip, context.handle);
  requestWakeLock();
}

export function openWorkoutScreen(session) {
  return pushScreen((handle) => mountWorkout(session, handle), {
    className: session.mode === 'active' ? 'workout-sheet' : 'workout-page',
  });
}
