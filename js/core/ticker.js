// One shared 1-second clock. Views register callbacks to refresh live text (elapsed time, rest countdown).
const TICK_INTERVAL_MS = 1000;
const callbacks = new Set();
let intervalId = null;

export function onTick(callback) {
  callbacks.add(callback);
  return () => callbacks.delete(callback);
}

export function startTicker() {
  if (intervalId !== null) return;
  intervalId = setInterval(() => callbacks.forEach((callback) => callback()), TICK_INTERVAL_MS);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) callbacks.forEach((callback) => callback());
  });
}
