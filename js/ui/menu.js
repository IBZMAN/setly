// Popup menu anchored to a button, with a dimmed backdrop. Items can open a submenu.
import { h, icon } from '../core/dom.js';

const SCREEN_MARGIN_PX = 12;
const ANCHOR_GAP_PX = 8;

let activeBackdrop = null;

export function closeMenu() {
  if (activeBackdrop) activeBackdrop.remove();
  activeBackdrop = null;
}

function buildItem(item, showSubmenu) {
  const select = () => {
    if (item.submenu) return showSubmenu(item);
    closeMenu();
    if (item.onSelect) item.onSelect();
  };
  return h(
    `button.menu-item${item.danger ? '.danger' : ''}`,
    { onclick: select },
    item.icon ? icon(item.icon, 22) : null,
    h('span.menu-label', {}, item.label),
    item.checked ? icon('check', 20) : null,
    item.submenu ? icon('chevronRight', 20) : null,
  );
}

function buildMenuBody(items, showSubmenu) {
  return items.map((item) => (item.divider ? h('div.menu-divider') : buildItem(item, showSubmenu)));
}

function placeMenu(menu, anchor, align) {
  const anchorRect = anchor.getBoundingClientRect();
  const menuRect = menu.getBoundingClientRect();
  const maxLeft = window.innerWidth - menuRect.width - SCREEN_MARGIN_PX;
  const desiredLeft = align === 'left' ? anchorRect.left : anchorRect.right - menuRect.width;
  const left = Math.max(SCREEN_MARGIN_PX, Math.min(desiredLeft, maxLeft));
  const spaceBelow = window.innerHeight - anchorRect.bottom - SCREEN_MARGIN_PX;
  const fitsBelow = menuRect.height <= spaceBelow;
  const top = fitsBelow ? anchorRect.bottom + ANCHOR_GAP_PX : Math.max(SCREEN_MARGIN_PX, anchorRect.top - menuRect.height - ANCHOR_GAP_PX);
  menu.style.left = `${left}px`;
  menu.style.top = `${top}px`;
  menu.style.maxHeight = `${window.innerHeight - 2 * SCREEN_MARGIN_PX}px`;
}

export function openMenu({ anchor, items, align = 'right' }) {
  closeMenu();
  const menu = h('div.menu');
  const backdrop = h('div.menu-backdrop', { onclick: (event) => event.target === backdrop && closeMenu() }, menu);
  const render = (currentItems, parentItems) => {
    const back = parentItems
      ? [buildItem({ label: 'Back', icon: 'chevronLeft', onSelect: null, submenu: null }, () => {}), h('div.menu-divider')]
      : [];
    menu.replaceChildren(...back, ...buildMenuBody(currentItems, (item) => render(item.submenu, currentItems)));
    if (parentItems) menu.firstChild.onclick = () => render(parentItems, null);
  };
  render(items, null);
  document.getElementById('overlay-layer').append(backdrop);
  activeBackdrop = backdrop;
  placeMenu(menu, anchor, align);
}
