// Exercises tab.
import { h, icon } from '../core/dom.js';
import { getState, subscribe } from '../core/store.js';
import { exportBackup, importBackup } from '../data/backup.js';
import { openMenu } from '../ui/menu.js';
import { applyFilters, buildFilterBar, createFilters } from './exercise-filters.js';
import { buildExerciseList } from './exercise-list.js';
import { openExerciseDetail } from './exercise-detail.js';
import { openExerciseForm } from './exercise-form.js';

const filters = createFilters();
const SCROLLED_TITLE_OFFSET_PX = 40;

function buildTopBar(onChange) {
  const moreButton = h('button.text-button', {
    onclick: (event) => openMenu({
      anchor: event.currentTarget,
      items: [
        {
          label: filters.showArchived ? 'Hide Archived Exercises' : 'Show Archived Exercises',
          icon: 'archive',
          onSelect: () => {
            filters.showArchived = !filters.showArchived;
            onChange();
          },
        },
        { divider: true },
        { label: 'Export Backup', icon: 'share', onSelect: exportBackup },
        { label: 'Import Backup', icon: 'duplicate', onSelect: importBackup },
      ],
    }),
  }, icon('dots', 24));
  return h('div.top-bar', {}, h('button.text-button', { onclick: () => openExerciseForm({ onSaved: onChange }) }, 'New'), h('div.top-bar-title', {}, 'Exercises'), moreButton);
}

export function renderExercisesTab(container) {
  const scroller = h('div.exercise-scroll');
  const topBar = buildTopBar(() => renderExercisesTab(container));
  const refreshList = () => {
    const { list, rail } = buildExerciseList(applyFilters(getState().exercises, filters), {
      sort: filters.sort,
      scroller,
      onTap: (exercise) => openExerciseDetail(exercise.id),
    });
    scroller.replaceChildren(h('h1.large-title', {}, 'Exercises'), list);
    container.querySelector('.index-rail')?.remove();
    if (rail) container.append(rail);
  };
  scroller.addEventListener('scroll', () => topBar.classList.toggle('scrolled', scroller.scrollTop > SCROLLED_TITLE_OFFSET_PX));
  const filterBar = buildFilterBar(filters, () => {
    renderExercisesTab(container);
  }, { onSearchInput: refreshList });
  container.replaceChildren(topBar, filterBar, scroller);
  refreshList();
}

export function watchExercisesTab(isActive, container) {
  return subscribe(() => {
    if (isActive() && document.activeElement?.tagName !== 'INPUT') renderExercisesTab(container);
  });
}
