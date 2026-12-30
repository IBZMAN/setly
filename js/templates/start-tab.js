// Start Workout tab: quick start, My Templates (with folders) and Example Templates.
import { TEMPLATE_SORT_OPTIONS } from '../constants.js';
import { EXAMPLE_TEMPLATES } from '../data/example-templates.js';
import { h, icon } from '../core/dom.js';
import { commit, generateId, getState } from '../core/store.js';
import { openMenu } from '../ui/menu.js';
import { startEmptyWorkout } from '../workout/workout-session.js';
import { buildTemplateCard } from './template-card.js';
import { buildBlankTemplate, describeExerciseNames, findLastPerformed, openTemplateEditor } from './template-data.js';
import { openArchivedTemplates, openFolderSheet } from './template-folders.js';

let searchText = '';
let isSearchVisible = false;

function matchesSearch(template) {
  if (searchText === '') return true;
  const haystack = `${template.name} ${describeExerciseNames(template)}`.toLowerCase();
  return haystack.includes(searchText.toLowerCase());
}

function sortTemplates(templates, sortId) {
  const sorted = [...templates];
  if (sortId === 'name') return sorted.sort((first, second) => first.name.localeCompare(second.name));
  if (sortId === 'performed') return sorted.sort((first, second) => (findLastPerformed(second) || 0) - (findLastPerformed(first) || 0));
  return sorted.sort((first, second) => first.createdAt - second.createdAt);
}

function setCollapsed(key, value) {
  commit((state) => {
    state.settings.collapsed[key] = value;
  });
}

function buildSortItems() {
  const { settings } = getState();
  return TEMPLATE_SORT_OPTIONS.map((option) => ({
    label: option.label,
    checked: settings.templateSort === option.id,
    onSelect: () => commit((state) => { state.settings.templateSort = option.id; }),
  }));
}

function buildSectionHeader(label, count, collapseKey) {
  const collapsed = Boolean(getState().settings.collapsed[collapseKey]);
  const button = h('button.pill-button', {
    onclick: (event) => openMenu({
      anchor: event.currentTarget,
      items: [{
        label: collapsed ? 'Expand' : 'Collapse',
        icon: collapsed ? 'chevronDown' : 'arrowUp',
        onSelect: () => setCollapsed(collapseKey, !collapsed),
      }],
    }),
  }, icon('dots', 22));
  return h('div.section-header', {}, h('h3.section-title', {}, `${label} (${count})`), button);
}

function buildGrid(templates) {
  return h('div.template-grid', {}, templates.map(buildTemplateCard));
}

function buildMyTemplates() {
  const { templates, folders, settings } = getState();
  const mine = sortTemplates(templates.filter((template) => !template.archived && matchesSearch(template)), settings.templateSort);
  const sections = [buildSectionHeader('My Templates', mine.length, 'mine')];
  if (settings.collapsed.mine) return sections;
  const loose = mine.filter((template) => !template.folderId || !folders.some((folder) => folder.id === template.folderId));
  if (loose.length > 0) sections.push(buildGrid(loose));
  for (const folder of folders) {
    const inside = mine.filter((template) => template.folderId === folder.id);
    if (inside.length === 0) continue;
    sections.push(h('div.folder-heading', {}, icon('folder', 20), `${folder.name} (${inside.length})`), buildGrid(inside));
  }
  return sections;
}

function buildExampleTemplates() {
  const examples = EXAMPLE_TEMPLATES.filter(matchesSearch);
  const sections = [buildSectionHeader('Example Templates', examples.length, 'examples')];
  if (!getState().settings.collapsed.examples) sections.push(buildGrid(examples));
  return sections;
}

function createNewTemplate() {
  openTemplateEditor(buildBlankTemplate(generateId('template'), 'New Template'));
}

function buildTemplatesHeader() {
  const moreButton = h('button.pill-button', {
    onclick: (event) => openMenu({
      anchor: event.currentTarget,
      items: [
        { label: 'Archived Templates', icon: 'archive', onSelect: openArchivedTemplates },
        { label: 'Sort By', icon: 'sort', submenu: buildSortItems() },
      ],
    }),
  }, icon('dots', 22));
  return h('div.templates-header', {}, h('h2.templates-title', {}, 'Templates'),
    h('div.templates-actions', {},
      h('button.pill-button.wide', { onclick: createNewTemplate }, icon('plusBold', 18), 'Template'),
      h('button.pill-button', { onclick: openFolderSheet }, icon('folder', 22)),
      moreButton));
}

export function renderStartTab(container, rerender) {
  const searchField = isSearchVisible
    ? h('input.search-input.standalone', {
      type: 'search',
      placeholder: 'Search templates',
      value: searchText,
      oninput: (event) => { searchText = event.target.value; rerender(true); },
    })
    : null;
  const searchButton = h('button.text-button', { onclick: () => { isSearchVisible = !isSearchVisible; searchText = ''; rerender(); } }, icon('search', 26));
  container.replaceChildren(
    h('div.top-bar.right-only', {}, searchButton),
    h('div.tab-scroll', {},
      h('h1.large-title', {}, 'Start Workout'),
      searchField,
      h('h3.quick-title', {}, 'Quick Start'),
      h('button.primary-button.large', { onclick: startEmptyWorkout }, 'Start an Empty Workout'),
      buildTemplatesHeader(),
      buildMyTemplates(),
      buildExampleTemplates()));
  if (searchField && document.activeElement !== searchField) searchField.focus();
}
