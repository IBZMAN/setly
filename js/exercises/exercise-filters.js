// Search / body part / category / sort controls and the filtering they drive.
import { BODY_PARTS, CATEGORIES, SORT_OPTIONS } from '../constants.js';
import { h, icon } from '../core/dom.js';
import { countExerciseUses, findLastUsedTimestamp } from '../core/stats.js';
import { getState } from '../core/store.js';
import { openMenu } from '../ui/menu.js';

export function createFilters() {
  return { search: '', bodyPart: null, category: null, sort: 'name', showArchived: false };
}

function matchesText(exercise, search) {
  return search === '' || exercise.name.toLowerCase().includes(search.toLowerCase());
}

function compareByName(first, second) {
  return first.name.localeCompare(second.name, 'en', { sensitivity: 'base' });
}

function buildComparator(filters, workouts) {
  if (filters.sort === 'mostUsed') {
    return (first, second) => countExerciseUses(workouts, second.id) - countExerciseUses(workouts, first.id) || compareByName(first, second);
  }
  if (filters.sort === 'recent') {
    return (first, second) => findLastUsedTimestamp(workouts, second.id) - findLastUsedTimestamp(workouts, first.id) || compareByName(first, second);
  }
  return compareByName;
}

export function applyFilters(exercises, filters) {
  const { workouts } = getState();
  return exercises
    .filter((exercise) => filters.showArchived || !exercise.archived)
    .filter((exercise) => matchesText(exercise, filters.search))
    .filter((exercise) => !filters.bodyPart || exercise.bodyPart === filters.bodyPart)
    .filter((exercise) => !filters.category || exercise.category === filters.category)
    .sort(buildComparator(filters, workouts));
}

function buildChoiceMenu(anchor, anyLabel, options, current, onChoose) {
  const items = [anyLabel, ...options].map((option, index) => ({
    label: option,
    checked: index === 0 ? current === null : option === current,
    onSelect: () => onChoose(index === 0 ? null : option),
  }));
  openMenu({ anchor, items, align: 'left' });
}

function buildSortMenu(anchor, filters, onChange) {
  const items = SORT_OPTIONS.map((option) => ({
    label: option.label,
    checked: filters.sort === option.id,
    onSelect: () => {
      filters.sort = option.id;
      onChange();
    },
  }));
  openMenu({ anchor, items, align: 'right' });
}

export function buildFilterBar(filters, onChange, { onSearchInput }) {
  const search = h('input.search-input', {
    type: 'search',
    placeholder: 'Search',
    value: filters.search,
    oninput: (event) => {
      filters.search = event.target.value;
      onSearchInput();
    },
  });
  const bodyPartButton = h('button.filter-button', {
    onclick: (event) => buildChoiceMenu(event.currentTarget, 'Any Body Part', BODY_PARTS, filters.bodyPart, (value) => {
      filters.bodyPart = value;
      onChange();
    }),
  }, filters.bodyPart || 'Any Body Part');
  const categoryButton = h('button.filter-button', {
    onclick: (event) => buildChoiceMenu(event.currentTarget, 'Any Category', CATEGORIES, filters.category, (value) => {
      filters.category = value;
      onChange();
    }),
  }, filters.category || 'Any Category');
  const sortButton = h('button.filter-button.icon-only', {
    onclick: (event) => buildSortMenu(event.currentTarget, filters, onChange),
  }, icon('sort', 22));
  return h('div.filter-bar', {},
    h('div.search-field', {}, icon('search', 20), search),
    h('div.filter-row', {}, bodyPartButton, categoryButton, sortButton));
}
