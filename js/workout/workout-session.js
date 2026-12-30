// Starting, resuming and minimising the single active workout.
import { playSound, unlockAudio } from '../core/device.js';
import { commit, getState } from '../core/store.js';
import { createEmptyWorkout, createWorkoutFromTemplate, prefillFromPrevious } from '../core/workout-factory.js';
import { showDialog } from '../ui/dialog.js';
import { minimizeWorkout, restoreWorkout } from './minimize.js';
import { openWorkoutScreen } from './workout-screen.js';

let activeHandle = null;

export function resumeActiveWorkout() {
  const { activeWorkout } = getState();
  if (!activeWorkout) return;
  if (activeHandle) {
    restoreWorkout(activeHandle);
    return;
  }
  activeHandle = openWorkoutScreen({ mode: 'active', workout: activeWorkout });
  activeHandle.cleanups.push(() => {
    activeHandle = null;
    document.body.classList.remove('workout-minimized');
  });
}

// Used at app start: reopen an unfinished workout but keep it minimised.
export function restoreActiveWorkoutMinimized() {
  resumeActiveWorkout();
  if (activeHandle) minimizeWorkout(activeHandle);
}

function warnWorkoutInProgress() {
  showDialog({
    title: 'Workout in Progress',
    message: 'Finish or cancel your current workout before starting another.',
    actions: [
      { label: 'Resume Workout', kind: 'primary', onSelect: resumeActiveWorkout },
      { label: 'OK', kind: 'plain' },
    ],
  });
}

function startWorkout(workout) {
  if (getState().activeWorkout) return warnWorkoutInProgress();
  unlockAudio();
  prefillFromPrevious(workout, getState().workouts);
  playSound('workoutStart');
  commit((state) => {
    state.activeWorkout = workout;
  });
  resumeActiveWorkout();
}

export function startEmptyWorkout() {
  startWorkout(createEmptyWorkout(Date.now()));
}

export function startWorkoutFromTemplate(template) {
  startWorkout(createWorkoutFromTemplate(template, Date.now()));
}
