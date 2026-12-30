// Cache-first service worker: after the first online visit the whole app runs offline.
const CACHE_NAME = 'setly-v2';
const APP_FILES = [
  './',
  'index.html',
  'manifest.webmanifest',
  'icons/icon-180.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'css/base.css',
  'css/components.css',
  'css/workout.css',
  'css/tabs.css',
  'js/boot.js',
  'js/main.js',
  'js/constants.js',
  'js/core/dom.js',
  'js/core/icons.js',
  'js/core/format.js',
  'js/core/set-fields.js',
  'js/core/stats.js',
  'js/core/store.js',
  'js/core/workout-factory.js',
  'js/core/ticker.js',
  'js/core/device.js',
  'js/core/rest-timer.js',
  'js/data/exercise-art.js',
  'js/data/exercise-library.js',
  'js/data/library-chest-shoulders.js',
  'js/data/library-back-arms.js',
  'js/data/library-legs-core-body.js',
  'js/data/library-cardio-other.js',
  'js/data/library-extra-lifting.js',
  'js/data/seed-data.js',
  'js/data/example-templates.js',
  'js/ui/menu.js',
  'js/ui/modal.js',
  'js/ui/dialog.js',
  'js/ui/rest-picker.js',
  'js/ui/navigation.js',
  'js/workout/warmup.js',
  'js/workout/set-row.js',
  'js/workout/entry-view.js',
  'js/workout/entry-menu.js',
  'js/workout/superset-picker.js',
  'js/workout/rest-ui.js',
  'js/workout/workout-actions.js',
  'js/workout/workout-screen.js',
  'js/workout/workout-menu.js',
  'js/workout/workout-session.js',
  'js/workout/minimize.js',
  'js/exercises/exercise-filters.js',
  'js/exercises/exercise-list.js',
  'js/exercises/exercise-picker.js',
  'js/exercises/exercise-form.js',
  'js/exercises/exercise-detail.js',
  'js/exercises/exercises-tab.js',
  'js/history/history-tab.js',
  'js/history/calendar.js',
  'js/history/share.js',
  'js/templates/template-data.js',
  'js/templates/template-card.js',
  'js/templates/template-folders.js',
  'js/templates/start-tab.js',
  'js/profile/profile-tab.js',
  'js/profile/store-tab.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(names.filter((name) => name !== CACHE_NAME).map((name) => caches.delete(name))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(caches.match(event.request, { ignoreSearch: true }).then((cached) => cached || fetch(event.request)));
});
