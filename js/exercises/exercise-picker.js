// Full-screen exercise chooser used by Add Exercises and Replace Exercise. Resolves with exercise ids or null.
import { h } from '../core/dom.js';
import { getState } from '../core/store.js';
import { pushScreen, buildScreenHeader } from '../ui/navigation.js';
import { applyFilters, buildFilterBar, createFilters } from './exercise-filters.js';
import { buildExerciseList } from './exercise-list.js';
import { openExerciseForm } from './exercise-form.js';

function describeConfirmLabel(count) {
  return count > 0 ? `Add ${count} Exercise${count === 1 ? '' : 's'}` : 'Select Exercises';
}

function toggleSelection(selection, exerciseId) {
  if (selection.has(exerciseId)) selection.delete(exerciseId);
  else selection.add(exerciseId);
}

function buildPickerView({ title, multiple, handle, finish }) {
  const selection = new Set();
  const filters = createFilters();
  const scroller = h('div.picker-scroll');
  const confirmButton = h('button.primary-button.picker-confirm', { onclick: () => finish([...selection]) });
  const root = h('div.picker-root');

  const refresh = () => {
    const onTap = (exercise) => {
      if (!multiple) return finish([exercise.id]);
      toggleSelection(selection, exercise.id);
      refresh();
    };
    const { list, rail } = buildExerciseList(applyFilters(getState().exercises, filters), {
      sort: filters.sort,
      scroller,
      selection: multiple ? selection : null,
      onTap,
    });
    const top = scroller.scrollTop;
    scroller.replaceChildren(list);
    scroller.scrollTop = top;
    root.querySelector('.index-rail')?.remove();
    if (rail) root.append(rail);
    confirmButton.textContent = describeConfirmLabel(selection.size);
    confirmButton.disabled = selection.size === 0;
    confirmButton.hidden = !multiple;
  };

  const header = buildScreenHeader({
    title,
    onBack: () => finish(null),
    backLabel: 'Cancel',
    rightAction: h('button.text-button', { onclick: () => openExerciseForm({ onSaved: refresh }) }, 'New'),
  });
  root.append(header, buildFilterBar(filters, refresh, { onSearchInput: refresh }), scroller, confirmButton);
  refresh();
  return root;
}

export function openExercisePicker({ title, multiple }) {
  return new Promise((resolve) => {
    let finished = false;
    pushScreen((handle) => {
      const finish = (result) => {
        finished = true;
        handle.close();
        resolve(result);
      };
      handle.cleanups.push(() => {
        if (!finished) resolve(null);
      });
      return buildPickerView({ title, multiple, handle, finish });
    });
  });
}
