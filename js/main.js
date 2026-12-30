// App shell: tab bar, tab rendering, mini workout bar and boot sequence.
import { TABS } from './constants.js';
import { h, icon } from './core/dom.js';
import { formatClock } from './core/format.js';
import { requestWakeLock } from './core/device.js';
import { checkRestExpiry } from './core/rest-timer.js';
import { getState, loadState, subscribe } from './core/store.js';
import { onTick, startTicker } from './core/ticker.js';
import { setScreenClosedHandler } from './ui/navigation.js';
import { renderExercisesTab } from './exercises/exercises-tab.js';
import { renderHistoryTab } from './history/history-tab.js';
import { renderStartTab } from './templates/start-tab.js';
import { restoreActiveWorkoutMinimized, resumeActiveWorkout } from './workout/workout-session.js';

const TAB_RENDERERS = {
  history: renderHistoryTab,
  start: (container) => renderStartTab(container, renderActiveTab),
  exercises: renderExercisesTab,
};

let activeTab = 'start';
const scrollPositions = new Map();

function tabContainer() {
  return document.getElementById('tab-content');
}

function findScroller(container) {
  return container.querySelector('.tab-scroll, .exercise-scroll');
}

function renderActiveTab(keepFocus = false) {
  const container = tabContainer();
  const scroller = findScroller(container);
  if (scroller) scrollPositions.set(activeTab, scroller.scrollTop);
  const focused = keepFocus ? document.activeElement : null;
  const selectionStart = focused?.selectionStart;
  TAB_RENDERERS[activeTab](container);
  const next = findScroller(container);
  if (next) next.scrollTop = scrollPositions.get(activeTab) || 0;
  if (focused?.classList?.contains('search-input')) restoreSearchFocus(container, selectionStart);
  updateTabBar();
}

function restoreSearchFocus(container, selectionStart) {
  const field = container.querySelector('.search-input');
  if (!field) return;
  field.focus();
  if (selectionStart !== undefined) field.setSelectionRange(selectionStart, selectionStart);
}

function selectTab(tabId) {
  const scroller = findScroller(tabContainer());
  if (scroller) scrollPositions.set(activeTab, scroller.scrollTop);
  activeTab = tabId;
  renderActiveTab();
}

function updateTabBar() {
  document.querySelectorAll('.tab-button').forEach((button) => {
    button.classList.toggle('active', button.dataset.tab === activeTab);
  });
}

function buildTabBar() {
  const bar = document.getElementById('tab-bar');
  bar.replaceChildren(...TABS.map((tab) =>
    h('button.tab-button', { 'data-tab': tab.id, onclick: () => selectTab(tab.id) }, icon(tab.id === 'start' ? 'plusTab' : tab.icon, 30), h('span', {}, tab.label))));
}

function buildMiniBar() {
  const bar = document.getElementById('mini-bar');
  bar.addEventListener('click', resumeActiveWorkout);
  // Built once and updated in place: replacing the buttons' children every second swallowed taps.
  const name = h('span.mini-name');
  const time = h('span.mini-time');
  bar.replaceChildren(name, time, h('span.mini-resume', {}, 'Resume'));
  const draw = () => {
    const workout = getState().activeWorkout;
    bar.hidden = !workout;
    if (!workout) return;
    name.textContent = workout.name;
    time.textContent = formatClock((Date.now() - workout.startedAt) / 1000);
  };
  subscribe(draw);
  onTick(draw);
  draw();
}

function watchState() {
  subscribe(() => {
    if (document.activeElement?.closest('.screen, .dialog')) return;
    if (document.querySelector('.screen')) return;
    renderActiveTab(true);
  });
}

// After the iPhone keyboard closes, the page can stay scrolled and taps land in the wrong place.
function guardAgainstKeyboardLayoutShift() {
  document.addEventListener('focusout', () => setTimeout(() => window.scrollTo(0, 0), 50));
  window.visualViewport?.addEventListener('resize', () => window.scrollTo(0, 0));
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && getState().activeWorkout) requestWakeLock();
  });
}

export function bootApp() {
  loadState();
  buildTabBar();
  buildMiniBar();
  renderActiveTab();
  watchState();
  setScreenClosedHandler(() => renderActiveTab());
  guardAgainstKeyboardLayoutShift();
  onTick(checkRestExpiry);
  startTicker();
  if (getState().activeWorkout) restoreActiveWorkoutMinimized();
}
