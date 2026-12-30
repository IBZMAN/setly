// Create or edit a custom exercise.
import { BODY_PARTS, CATEGORIES } from '../constants.js';
import { h } from '../core/dom.js';
import { buildExerciseId } from '../data/exercise-library.js';
import { commit, getState } from '../core/store.js';
import { pushScreen, buildScreenHeader } from '../ui/navigation.js';
import { showToast } from '../ui/modal.js';

function buildSelect(options, selected) {
  const select = h('select.form-select', {}, options.map((option) => h('option', { value: option }, option)));
  select.value = selected;
  return select;
}

function buildField(label, control) {
  return h('label.form-field', {}, h('span.form-label', {}, label), control);
}

function findDuplicate(name, editingId) {
  const lowered = name.toLowerCase();
  return getState().exercises.find((exercise) => exercise.id !== editingId && exercise.name.toLowerCase() === lowered);
}

export function openExerciseForm({ exercise = null, onSaved = () => {} }) {
  pushScreen((handle) => {
    const nameInput = h('input.form-input', { type: 'text', placeholder: 'Exercise name', autocapitalize: 'words', value: exercise?.name || '' });
    const bodyPartSelect = buildSelect(BODY_PARTS, exercise?.bodyPart || 'Chest');
    const categorySelect = buildSelect(CATEGORIES, exercise?.category || 'Barbell');
    const save = () => {
      const name = nameInput.value.trim();
      if (!name) return showToast('Enter a name');
      if (findDuplicate(name, exercise?.id)) return showToast('An exercise with that name already exists');
      commit((state) => saveExercise(state, exercise, { name, bodyPart: bodyPartSelect.value, category: categorySelect.value }));
      handle.close();
      onSaved();
    };
    return h('div.form-root', {},
      buildScreenHeader({
        title: exercise ? 'Edit Exercise' : 'New Exercise',
        onBack: handle.close,
        backLabel: 'Cancel',
        rightAction: h('button.text-button.strong', { onclick: save }, 'Save'),
      }),
      h('div.form-body', {}, buildField('Name', nameInput), buildField('Body Part', bodyPartSelect), buildField('Category', categorySelect)));
  });
}

function saveExercise(state, existing, values) {
  if (existing) {
    const target = state.exercises.find((candidate) => candidate.id === existing.id);
    Object.assign(target, values);
    return;
  }
  state.exercises.push({
    id: buildExerciseId(`${values.name}-${Date.now()}`),
    ...values,
    muscles: [],
    custom: true,
    archived: false,
    stickyNote: '',
  });
}
