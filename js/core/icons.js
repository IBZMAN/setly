// Original line icons on a 24x24 grid. Stroke icons inherit currentColor.

function stroke(inner) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
}

function solid(inner) {
  return `<svg viewBox="0 0 24 24" fill="currentColor" stroke="none">${inner}</svg>`;
}

export const ICON_MARKUP = {
  search: stroke('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>'),
  plus: stroke('<path d="M12 4v16M4 12h16"/>'),
  plusBold: stroke('<path d="M12 3v18M3 12h18" stroke-width="3"/>'),
  folder: stroke('<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'),
  dots: solid('<circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/>'),
  clock: stroke('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  clockSolid: solid('<circle cx="12" cy="12" r="10"/><path d="M12 6.5V12l3.5 2.2" fill="none" stroke="var(--bg)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'),
  calendar: stroke('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
  check: stroke('<path d="M5 12.5l4.5 4.5L19 7.5" stroke-width="2.6"/>'),
  close: stroke('<path d="M6 6l12 12M18 6L6 18"/>'),
  pencil: stroke('<path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/>'),
  duplicate: stroke('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M4 16V6a2 2 0 0 1 2-2h10M14 11v6M11 14h6"/>'),
  archive: stroke('<rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8M10 12h4"/>'),
  unarchive: stroke('<rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8M12 17v-6M9 14l3-3 3 3"/>'),
  share: stroke('<path d="M12 15V3M8 7l4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>'),
  trash: stroke('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>'),
  note: stroke('<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>'),
  pin: stroke('<circle cx="12" cy="8" r="4"/><path d="M12 12v9"/>'),
  warmup: stroke('<path d="M3 9h6M6 6v6M13 16h8"/>'),
  timer: stroke('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9.5 2.5h5"/>'),
  replace: stroke('<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>'),
  superset: stroke('<path d="M4 4v16M9 7h11M9 12h11M9 17h11"/>'),
  sliders: stroke('<path d="M7 3v7M7 14v7M17 3v3M17 10v11M4 12h6M14 8h6"/>'),
  chevronRight: stroke('<path d="M9 5l7 7-7 7"/>'),
  chevronLeft: stroke('<path d="M15 5l-7 7 7 7"/>'),
  chevronDown: stroke('<path d="M5 9l7 7 7-7"/>'),
  chart: stroke('<path d="M4 19V5M4 19h16M8 15l4-4 3 3 5-6"/>'),
  link: stroke('<path d="M9.5 14.5a3.5 3.5 0 0 0 5 0l3-3a3.5 3.5 0 0 0-5-5l-1 1"/><path d="M14.5 9.5a3.5 3.5 0 0 0-5 0l-3 3a3.5 3.5 0 0 0 5 5l1-1"/>'),
  question: stroke('<path d="M9 9a3 3 0 1 1 4.5 2.6c-1 .6-1.5 1.2-1.5 2.4M12 18v.5" stroke-width="2.6"/>'),
  sort: stroke('<path d="M8 20V5M4 9l4-4 4 4M16 4v15M12 15l4 4 4-4"/>'),
  person: solid('<circle cx="12" cy="8" r="4.5"/><path d="M3.5 21c0-4.6 3.8-7.5 8.5-7.5s8.5 2.9 8.5 7.5z"/>'),
  history: solid('<circle cx="12" cy="12" r="10"/><path d="M12 6.5V12l3.5 2.2" fill="none" stroke="var(--tab-cut)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'),
  plusTab: stroke('<path d="M12 3v18M3 12h18" stroke-width="3.4"/>'),
  dumbbell: stroke('<path d="M2.5 9.5v5M6 6.5v11M18 6.5v11M21.5 9.5v5M6 12h12" stroke-width="3"/>'),
  crown: solid('<path d="M2.5 8l4.6 4.2L12 4.5l4.9 7.7L21.5 8 19.8 19H4.2z"/><rect x="4.5" y="20" width="15" height="2" rx="1"/>'),
  trophy: solid('<path d="M7 3h10v5a5 5 0 0 1-10 0z"/><path d="M7 5H3.5v1.5A3.5 3.5 0 0 0 7 10M17 5h3.5v1.5A3.5 3.5 0 0 1 17 10" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="10.8" y="12.5" width="2.4" height="4"/><rect x="7.5" y="17" width="9" height="3" rx="1"/>'),
  weight: solid('<path d="M7.5 9.5a4.5 4.5 0 1 1 9 0H19l2 11H3l2-11z"/>'),
  arrowUp: stroke('<path d="M12 19V5M6 11l6-6 6 6"/>'),
  grip: stroke('<path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01" stroke-width="3"/>'),
  download: stroke('<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>'),
  upload: stroke('<path d="M12 16V5M7 9l5-5 5 5M5 20h14"/>'),
  eye: stroke('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  bell: stroke('<path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15z"/><path d="M10 21h4"/>'),
};
