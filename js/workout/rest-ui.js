// Rest timer UI: floating banner, live highlighting of the active rest row, and the timer sheet.
import { REST_PRESETS, REST_STEP_SECONDS } from '../constants.js';
import { h } from '../core/dom.js';
import { formatClock } from '../core/format.js';
import { adjustRest, getRestInfo, skipRest, startRest } from '../core/rest-timer.js';
import { unlockAudio } from '../core/device.js';
import { openBottomSheet } from '../ui/modal.js';

const PERCENT = 100;

function progressPercent(info) {
  return Math.min(PERCENT, ((info.totalSeconds - info.remainingSeconds) / info.totalSeconds) * PERCENT);
}

export function buildRestBanner() {
  return h('div.rest-banner', { hidden: true },
    h('div.rest-banner-progress'),
    h('button.banner-step', { 'data-action': 'less', onclick: () => adjustRest(-REST_STEP_SECONDS) }, '-15'),
    h('div.rest-banner-time', {}, '0:00'),
    h('button.banner-step', { 'data-action': 'more', onclick: () => adjustRest(REST_STEP_SECONDS) }, '+15'),
    h('button.banner-skip', { onclick: skipRest }, 'Skip'));
}

function updateBanner(banner, info) {
  banner.hidden = !info;
  if (!info) return;
  banner.querySelector('.rest-banner-time').textContent = formatClock(info.remainingSeconds);
  banner.querySelector('.rest-banner-progress').style.width = `${progressPercent(info)}%`;
}

function updateRestRow(row, info) {
  const isActive = Boolean(info) && info.setId === row.dataset.setId;
  row.classList.toggle('is-active', isActive);
  row.querySelector('.rest-time').textContent = isActive ? formatClock(info.remainingSeconds) : row.dataset.restText;
  const width = isActive ? `${progressPercent(info)}%` : '0%';
  row.querySelectorAll('.rest-fill').forEach((fill) => {
    fill.style.width = width;
  });
}

export function refreshRestIndicators(root) {
  const info = getRestInfo();
  const banner = root.querySelector('.rest-banner');
  if (banner) updateBanner(banner, info);
  root.querySelectorAll('.rest-row').forEach((row) => updateRestRow(row, info));
}

function buildTimerSheetContent(handle) {
  const info = getRestInfo();
  const presets = REST_PRESETS.map((seconds) =>
    h('button.preset-row', {
      onclick: () => {
        unlockAudio();
        startRest(seconds);
        handle.close();
      },
    }, formatClock(seconds)));
  return h('div.sheet-body', {},
    h('div.sheet-title', {}, 'Rest Timer'),
    info ? h('div.timer-current', {}, `Running: ${formatClock(info.remainingSeconds)}`) : null,
    info ? h('button.dialog-button.danger', { onclick: () => { skipRest(); handle.close(); } }, 'Stop Timer') : null,
    h('div.sheet-subtitle', {}, 'Start a timer'),
    presets,
    h('button.plain-button', { onclick: handle.close }, 'Close'));
}

export function openRestTimerSheet() {
  openBottomSheet(buildTimerSheetContent);
}
