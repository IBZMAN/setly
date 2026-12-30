// Floating card (template preview style) and full-height sheet containers.
import { h } from '../core/dom.js';

function overlayLayer() {
  return document.getElementById('overlay-layer');
}

export function openModalCard(buildContent, { onClose } = {}) {
  const handle = { close: () => {} };
  const card = h('div.modal-card');
  const backdrop = h('div.modal-backdrop', { onclick: (event) => event.target === backdrop && handle.close() }, card);
  handle.close = () => {
    backdrop.remove();
    if (onClose) onClose();
  };
  card.append(buildContent(handle));
  overlayLayer().append(backdrop);
  return handle;
}

export function openBottomSheet(buildContent, { onClose } = {}) {
  const handle = { close: () => {} };
  const sheet = h('div.bottom-sheet');
  const backdrop = h('div.modal-backdrop.sheet-backdrop', { onclick: (event) => event.target === backdrop && handle.close() }, sheet);
  handle.close = () => {
    backdrop.remove();
    if (onClose) onClose();
  };
  sheet.append(buildContent(handle));
  overlayLayer().append(backdrop);
  return handle;
}

export function showToast(message) {
  const toast = h('div.toast', {}, message);
  overlayLayer().append(toast);
  setTimeout(() => toast.remove(), 2200);
}
