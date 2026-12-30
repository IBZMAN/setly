// Tiny DOM builder: h('div.card.big', { onclick }, 'text', childElement)
import { ICON_MARKUP } from './icons.js';

const EVENT_PREFIX = 'on';

export function h(tagSpecification, props, ...children) {
  const [tagName, ...classNames] = tagSpecification.split('.');
  const element = document.createElement(tagName || 'div');
  if (classNames.length > 0) element.className = classNames.join(' ');
  if (props) applyProps(element, props);
  appendChildren(element, children);
  return element;
}

function applyProps(element, props) {
  for (const [name, value] of Object.entries(props)) {
    if (value === undefined || value === null || value === false) continue;
    applyProp(element, name, value);
  }
}

function applyStyle(element, value) {
  if (typeof value === 'string') {
    element.style.cssText = value;
    return;
  }
  for (const [property, propertyValue] of Object.entries(value)) {
    if (property.startsWith('--')) element.style.setProperty(property, propertyValue);
    else element.style[property] = propertyValue;
  }
}

function applyProp(element, name, value) {
  if (name === 'class') element.classList.add(...String(value).split(' ').filter(Boolean));
  else if (name === 'style') applyStyle(element, value);
  else if (name === 'html') element.innerHTML = value;
  else if (name === 'dataset') Object.assign(element.dataset, value);
  else if (name.startsWith(EVENT_PREFIX)) element.addEventListener(name.slice(EVENT_PREFIX.length), value);
  else if (name === 'value' || name === 'checked' || name === 'disabled') element[name] = value;
  else element.setAttribute(name, value === true ? '' : value);
}

function appendChildren(element, children) {
  for (const child of children.flat(Infinity)) {
    if (child === null || child === undefined || child === false) continue;
    element.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
}

export function clear(element) {
  element.replaceChildren();
  return element;
}

export function mount(parent, ...children) {
  clear(parent);
  appendChildren(parent, children);
  return parent;
}

export function icon(name, size) {
  const wrapper = h('span.icon', { html: ICON_MARKUP[name] || '' });
  if (size) wrapper.style.setProperty('--icon-size', `${size}px`);
  return wrapper;
}
