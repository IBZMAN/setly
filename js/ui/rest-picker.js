// Rest time chooser: stepper plus quick presets. Resolves with seconds, or null if dismissed.
import { MAX_REST_SECONDS, REST_PRESETS, REST_STEP_SECONDS } from '../constants.js';
import { h } from '../core/dom.js';
import { formatClock } from '../core/format.js';

export function askRestSeconds({ title = 'Rest Timer', currentSeconds }) {
  return new Promise((resolve) => {
    let seconds = currentSeconds;
    const display = h('div.rest-picker-value', {}, formatClock(seconds));
    const setSeconds = (next) => {
      seconds = Math.min(MAX_REST_SECONDS, Math.max(0, next));
      display.textContent = formatClock(seconds);
    };
    const finish = (result) => {
      backdrop.remove();
      resolve(result);
    };
    const stepButton = (label, delta) =>
      h('button.round-button', { onclick: () => setSeconds(seconds + delta) }, label);
    const presets = REST_PRESETS.map((preset) =>
      h('button.chip', { onclick: () => setSeconds(preset) }, formatClock(preset)));
    const dialog = h(
      'div.dialog',
      {},
      h('div.dialog-title', {}, title),
      h('div.rest-picker-row', {}, stepButton('-', -REST_STEP_SECONDS), display, stepButton('+', REST_STEP_SECONDS)),
      h('div.chip-row', {}, presets),
      h('div.dialog-actions', {},
        h('button.dialog-button.primary', { onclick: () => finish(seconds) }, 'Save'),
        h('button.dialog-button.plain', { onclick: () => finish(null) }, 'Cancel')),
    );
    const backdrop = h('div.dialog-backdrop', {}, dialog);
    document.getElementById('overlay-layer').append(backdrop);
  });
}
