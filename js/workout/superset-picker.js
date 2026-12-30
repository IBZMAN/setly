// Choose which other exercises to group with this one as a superset.
import { generateId, getExercise } from '../core/store.js';
import { h } from '../core/dom.js';
import { openModalCard } from '../ui/modal.js';

export function openSupersetPicker(context, entry) {
  const candidates = context.workout.exercises.filter((other) => other !== entry && !other.supersetId);
  const chosen = new Set();
  openModalCard((handle) => {
    const rows = candidates.map((other) => {
      const checkbox = h('input', { type: 'checkbox', onchange: (event) => (event.target.checked ? chosen.add(other) : chosen.delete(other)) });
      return h('label.picker-row', {}, checkbox, h('span', {}, getExercise(other.exerciseId).name));
    });
    const confirm = () => {
      if (chosen.size === 0) return handle.close();
      const groupId = entry.supersetId || generateId('superset');
      entry.supersetId = groupId;
      chosen.forEach((other) => {
        other.supersetId = groupId;
      });
      context.save();
      handle.close();
      context.rerender();
    };
    return h('div.sheet-body', {},
      h('div.sheet-title', {}, 'Create Superset'),
      rows.length > 0 ? rows : h('div.empty-hint', {}, 'Add another exercise to the workout first.'),
      h('button.primary-button', { onclick: confirm }, 'Create Superset'),
      h('button.plain-button', { onclick: handle.close }, 'Cancel'));
  });
}
