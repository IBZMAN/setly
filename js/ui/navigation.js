// Screen stack for pushed full-screen views (editor, exercise detail, calendar, workout).
import { h } from '../core/dom.js';

const stack = [];
let screenClosedHandler = () => {};

// Lets the app shell redraw the tabs once a screen closes, so no stale cards remain.
export function setScreenClosedHandler(handler) {
  screenClosedHandler = handler;
}

function layer() {
  return document.getElementById('screen-layer');
}

export function pushScreen(buildContent, { className = '' } = {}) {
  const screen = h(`div.screen.${className || 'plain'}`);
  const handle = {
    element: screen,
    cleanups: [],
    close: () => {
      const index = stack.indexOf(handle);
      if (index >= 0) stack.splice(index, 1);
      handle.cleanups.forEach((cleanup) => cleanup());
      screen.remove();
      if (stack.length === 0) screenClosedHandler();
    },
  };
  screen.append(buildContent(handle));
  layer().append(screen);
  stack.push(handle);
  return handle;
}

// Standard header for pushed screens: back button, centered title, optional right action.
export function buildScreenHeader({ title, onBack, backLabel = 'Back', rightAction = null }) {
  return h(
    'header.screen-header',
    {},
    h('button.text-button', { onclick: onBack }, backLabel),
    h('div.screen-title', {}, title),
    h('div.screen-header-right', {}, rightAction),
  );
}

export function hasOpenScreens() {
  return stack.length > 0;
}
