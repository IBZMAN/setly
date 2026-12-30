import { bootApp } from './main.js';

bootApp();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('service-worker.js').catch((error) => console.error('Offline cache unavailable', error));
  });
}
