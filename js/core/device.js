// Sound effects via WebAudio (no audio files, works offline) and the screen wake lock during workouts.
import { getState } from './store.js';

const VIBRATION_PATTERN_MS = [200, 100, 200, 100, 200];
const TONE_VOLUME = 0.25;
const BEEP_HZ = 880;
const BEEP_LENGTH_SECONDS = 0.18;
const BEEP_GAP_SECONDS = 0.28;
const REST_WARNING_HZ = 740;
const REST_WARNING_LENGTH_SECONDS = 0.08;
const REST_WARNING_GAP_SECONDS = 0.14;

// Each sound is a list of tones: frequency in Hz, start offset and length in seconds.
const SOUNDS = {
  restFinished: [0, 1, 2].map((index) => ({ hz: BEEP_HZ, start: index * BEEP_GAP_SECONDS, length: BEEP_LENGTH_SECONDS })),
  restWarning: [0, 1].map((index) => ({ hz: REST_WARNING_HZ, start: index * REST_WARNING_GAP_SECONDS, length: REST_WARNING_LENGTH_SECONDS })),
  setComplete: [{ hz: 660, start: 0, length: 0.09 }, { hz: 990, start: 0.09, length: 0.16 }],
  setUndone: [{ hz: 440, start: 0, length: 0.09 }],
  workoutStart: [
    { hz: 523, start: 0, length: 0.11 },
    { hz: 659, start: 0.11, length: 0.11 },
    { hz: 784, start: 0.22, length: 0.2 },
  ],
};

let audioContext = null;
let wakeLock = null;

// Must be called from a tap so iOS allows audio later.
export function unlockAudio() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;
  audioContext = audioContext || new AudioContextClass();
  if (audioContext.state === 'suspended') audioContext.resume();
}

function scheduleTone({ hz, start, length }) {
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.frequency.value = hz;
  gain.gain.value = TONE_VOLUME;
  oscillator.connect(gain).connect(audioContext.destination);
  const startTime = audioContext.currentTime + start;
  oscillator.start(startTime);
  oscillator.stop(startTime + length);
}

export function playSound(name) {
  if (!getState().settings.soundEnabled || !audioContext) return;
  SOUNDS[name].forEach(scheduleTone);
}

export function playRestFinishedAlert() {
  if (navigator.vibrate) navigator.vibrate(VIBRATION_PATTERN_MS);
  playSound('restFinished');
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
