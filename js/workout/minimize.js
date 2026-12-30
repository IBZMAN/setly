// Swipe the grip down (or tap it) to minimise the active workout into the bar above the tab bar.
const MINIMIZE_DRAG_PX = 80;
const TAP_MOVEMENT_PX = 6;

export function minimizeWorkout(handle) {
  handle.element.classList.add('minimized');
  document.body.classList.add('workout-minimized');
}

export function restoreWorkout(handle) {
  handle.element.classList.remove('minimized');
  document.body.classList.remove('workout-minimized');
}

export function attachMinimizeGesture(grip, handle) {
  let startY = null;
  grip.addEventListener('pointerdown', (event) => {
    startY = event.clientY;
    grip.setPointerCapture(event.pointerId);
  });
  grip.addEventListener('pointerup', (event) => {
    if (startY === null) return;
    const moved = event.clientY - startY;
    startY = null;
    if (moved > MINIMIZE_DRAG_PX || Math.abs(moved) < TAP_MOVEMENT_PX) minimizeWorkout(handle);
  });
  grip.addEventListener('pointercancel', () => {
    startY = null;
  });
}
