// Profile tab: totals, preferences, and backup / restore / reset of local data.
import { BACKUP_FORMAT } from '../constants.js';
import { h, icon } from '../core/dom.js';
import { formatMinutes, formatLongDate } from '../core/format.js';
import { computeWorkoutDuration, computeWorkoutVolume, sortNewestFirst } from '../core/stats.js';
import { commit, getState, replaceState } from '../core/store.js';
import { buildSeedState } from '../data/seed-data.js';
import { askRestSeconds } from '../ui/rest-picker.js';
import { confirmAction } from '../ui/dialog.js';
import { showToast } from '../ui/modal.js';
import { formatClock } from '../core/format.js';

function buildStatCard(label, value) {
  return h('div.stat-card', {}, h('div.stat-value', {}, value), h('div.stat-label', {}, label));
}

function buildTotals() {
  const { workouts } = getState();
  const totalSeconds = workouts.reduce((total, workout) => total + computeWorkoutDuration(workout), 0);
  const totalVolume = workouts.reduce((total, workout) => total + computeWorkoutVolume(workout), 0);
  const newest = sortNewestFirst(workouts)[0];
  return h('div.stat-grid', {},
    buildStatCard('Workouts', String(workouts.length)),
    buildStatCard('Total Time', formatMinutes(totalSeconds)),
    buildStatCard('Total Volume', `${Math.round(totalVolume)} kg`),
    buildStatCard('Last Workout', newest ? formatLongDate(newest.startedAt) : '-'));
}

async function changeDefaultRest() {
  const seconds = await askRestSeconds({ title: 'Default Rest Timer', currentSeconds: getState().settings.defaultRestSeconds });
  if (seconds === null) return;
  commit((state) => {
    state.settings.defaultRestSeconds = seconds;
  });
}

function downloadBackup() {
  const backup = { format: BACKUP_FORMAT, exportedAt: Date.now(), state: getState() };
  const blob = new Blob([JSON.stringify(backup)], { type: 'application/json' });
  const link = h('a', { href: URL.createObjectURL(blob), download: `setly-backup-${new Date().toISOString().slice(0, 10)}.json` });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

async function restoreBackup(file) {
  try {
    const backup = JSON.parse(await file.text());
    if (backup.format !== BACKUP_FORMAT || !backup.state?.exercises) throw new Error('Not a Setly backup');
    replaceState(backup.state);
    showToast('Backup restored');
  } catch (error) {
    showToast('That file is not a valid backup');
  }
}

async function resetEverything() {
  const confirmed = await confirmAction({
    title: 'Reset All Data?',
    message: 'This deletes every workout, template and custom exercise on this device.',
    confirmLabel: 'Reset',
    danger: true,
  });
  if (confirmed) replaceState(buildSeedState());
}

function buildSettingRow(label, value, onTap, iconName) {
  return h('button.setting-row', { onclick: onTap }, icon(iconName, 22), h('span.setting-label', {}, label), h('span.setting-value', {}, value));
}

export function renderProfileTab(container) {
  const { settings } = getState();
  const fileInput = h('input', { type: 'file', accept: 'application/json', hidden: true, onchange: (event) => event.target.files[0] && restoreBackup(event.target.files[0]) });
  container.replaceChildren(h('div.top-bar'), h('div.tab-scroll', {},
    h('h1.large-title', {}, 'Profile'),
    buildTotals(),
    h('h3.section-title.spaced', {}, 'Preferences'),
    buildSettingRow('Default Rest Timer', formatClock(settings.defaultRestSeconds), changeDefaultRest, 'timer'),
    buildSettingRow('Rest Timer Sound', settings.soundEnabled ? 'On' : 'Off', () => commit((state) => { state.settings.soundEnabled = !state.settings.soundEnabled; }), 'bell'),
    h('h3.section-title.spaced', {}, 'Data'),
    buildSettingRow('Export Backup', '', downloadBackup, 'download'),
    buildSettingRow('Import Backup', '', () => fileInput.click(), 'upload'),
    buildSettingRow('Reset All Data', '', resetEverything, 'trash'),
    fileInput,
    h('p.footnote', {}, 'Everything is stored on this device only and works offline.')));
}
