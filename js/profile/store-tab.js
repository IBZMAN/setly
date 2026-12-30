// Store tab. Setly is free and fully unlocked, so this page only explains what is included.
import { h, icon } from '../core/dom.js';

const INCLUDED_FEATURES = [
  'Unlimited workouts and templates',
  'Full exercise library with custom exercises',
  'Rest timers, warm-up sets and supersets',
  'History, calendar and personal records',
  'Works fully offline, data never leaves your device',
];

export function renderStoreTab(container) {
  container.replaceChildren(h('div.top-bar'), h('div.tab-scroll', {},
    h('h1.large-title', {}, 'Store'),
    h('div.store-hero', {}, icon('crown', 48), h('div.store-title', {}, 'Everything is unlocked'), h('div.store-subtitle', {}, 'No subscription, no purchases.')),
    h('div.store-list', {}, INCLUDED_FEATURES.map((feature) => h('div.store-item', {}, icon('check', 20), feature)))));
}
