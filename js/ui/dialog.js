// Centered dialogs: custom action dialog, confirm and text prompt.
import { h } from '../core/dom.js';

function overlayLayer() {
  return document.getElementById('overlay-layer');
}

// actions: [{ label, kind: 'success' | 'danger' | 'plain' | 'primary', onSelect }]
export function showDialog({ emoji, title, message, actions }) {
  const close = () => backdrop.remove();
  const buttons = actions.map((action) =>
    h(`button.dialog-button.${action.kind || 'plain'}`, {
      onclick: () => {
        close();
        if (action.onSelect) action.onSelect();
      },
    }, action.label),
  );
  const dialog = h(
    'div.dialog',
    {},
    emoji ? h('div.dialog-emoji', {}, emoji) : null,
    h('div.dialog-title', {}, title),
    message ? h('div.dialog-message', {}, message) : null,
    h('div.dialog-actions', {}, buttons),
  );
  const backdrop = h('div.dialog-backdrop', {}, dialog);
  overlayLayer().append(backdrop);
  return close;
}

export function confirmAction({ title, message, confirmLabel = 'Confirm', danger = false }) {
  return new Promise((resolve) => {
    showDialog({
      title,
      message,
      actions: [
        { label: confirmLabel, kind: danger ? 'danger' : 'primary', onSelect: () => resolve(true) },
        { label: 'Cancel', kind: 'plain', onSelect: () => resolve(false) },
      ],
    });
  });
}

export function askText({ title, value = '', placeholder = '', confirmLabel = 'Save', multiline = false }) {
  return new Promise((resolve) => {
    const field = multiline
      ? h('textarea.dialog-input', { placeholder, rows: 4 })
      : h('input.dialog-input', { type: 'text', placeholder, autocapitalize: 'sentences' });
    field.value = value;
    const finish = (result) => {
      backdrop.remove();
      resolve(result);
    };
    const dialog = h(
      'div.dialog',
      {},
      h('div.dialog-title', {}, title),
      field,
      h('div.dialog-actions', {},
        h('button.dialog-button.primary', { onclick: () => finish(field.value.trim()) }, confirmLabel),
        h('button.dialog-button.plain', { onclick: () => finish(null) }, 'Cancel')),
    );
    const backdrop = h('div.dialog-backdrop', {}, dialog);
    overlayLayer().append(backdrop);
    field.focus();
  });
}
