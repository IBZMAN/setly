// Rest-timer beep via WebAudio (works offline, no audio files) and screen wake lock during workouts.
const BEEP_FREQUENCY_HZ = 880;
const BEEP_DURATION_SECONDS = 0.18;
const BEEP_GAP_SECONDS = 0.28;
const BEEP_COUNT = 3;
const BEEP_VOLUME = 0.25;
const VIBRATION_PATTERN_MS = [200, 100, 200, 100, 200];

let audioContext = null;
let wakeLock = null;

// Must be called from a tap so iOS allows audio later.
export function unlockAudio() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;
  audioContext = audioContext || new AudioContextClass();
  if (audioContext.state === 'suspended') audioContext.resume();
}

function scheduleBeep(startOffsetSeconds) {
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.frequency.value = BEEP_FREQUENCY_HZ;
  gain.gain.value = BEEP_VOLUME;
  oscillator.connect(gain).connect(audioContext.destination);
  const start = audioContext.currentTime + startOffsetSeconds;
  oscillator.start(start);
  oscillator.stop(start + BEEP_DURATION_SECONDS);
}

export function playRestFinishedAlert() {
  if (navigator.vibrate) navigator.vibrate(VIBRATION_PATTERN_MS);
  if (!audioContext) return;
  for (let index = 0; index < BEEP_COUNT; index += 1) scheduleBeep(index * BEEP_GAP_SECONDS);
}

export async function requestWakeLock() {
  if (!('wakeLock' in navigator) || wakeLock) return;
  try {
    wakeLock = await navigator.wakeLock.request('screen');
    wakeLock.addEventListener('release', () => {
      wakeLock = null;
    });
  } catch (error) {
    wakeLock = null;
  }
}

export function releaseWakeLock() {
  if (wakeLock) wakeLock.release();
  wakeLock = null;
}
