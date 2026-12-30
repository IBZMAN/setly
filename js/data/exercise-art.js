// Original exercise artwork: a stylised body figure with the worked muscles highlighted,
// plus a small equipment badge. Generated as inline SVG so it works fully offline.
import { h } from '../core/dom.js';

const BACK_VIEW_MUSCLES = new Set(['lats', 'traps', 'lowerBack', 'glutes', 'hamstrings', 'calves', 'triceps', 'abductors']);

const LIMB = (x1, y1, x2, y2, width, extra = '') =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke-width="${width}" stroke-linecap="round" ${extra}/>`;
const MIRROR_X = 80;
const mirrored = (build) => build(false) + build(true);
const flip = (x, isMirrored) => (isMirrored ? MIRROR_X - x : x);

const SILHOUETTE = `
  <circle cx="40" cy="10" r="7" class="figure"/>
  <rect x="36.5" y="15" width="7" height="6" class="figure"/>
  <path d="M21 24 Q40 18 59 24 L53 62 Q40 66 27 62 Z" class="figure"/>
  <g class="figure-line">
    ${mirrored((side) => LIMB(flip(21, side), 27, flip(15, side), 46, 9) + LIMB(flip(15, side), 46, flip(13, side), 66, 7))}
    ${mirrored((side) => LIMB(flip(34, side), 66, flip(33, side), 90, 12) + LIMB(flip(33, side), 90, flip(33, side), 114, 8))}
  </g>`;

const FRONT_MUSCLES = {
  chest: mirrored((side) => `<ellipse cx="${flip(33, side)}" cy="32" rx="8" ry="6" class="muscle"/>`),
  shoulders: mirrored((side) => `<circle cx="${flip(21, side)}" cy="27" r="5.5" class="muscle"/>`),
  biceps: mirrored((side) => LIMB(flip(18.5, side), 32, flip(16.5, side), 43, 6, 'class="muscle-line"')),
  forearms: mirrored((side) => LIMB(flip(15, side), 49, flip(13.5, side), 63, 5, 'class="muscle-line"')),
  abs: '<rect x="34.5" y="40" width="11" height="19" rx="4" class="muscle"/>',
  obliques: mirrored((side) => LIMB(flip(30, side), 42, flip(30.5, side), 57, 4, 'class="muscle-line"')),
  quads: mirrored((side) => LIMB(flip(34, side), 67, flip(33.2, side), 88, 8.5, 'class="muscle-line"')),
  adductors: mirrored((side) => LIMB(flip(38, side), 66, flip(37.5, side), 84, 3, 'class="muscle-line"')),
  calves: mirrored((side) => LIMB(flip(33, side), 94, flip(33, side), 109, 5.5, 'class="muscle-line"')),
  traps: '<path d="M33 21 L40 19 L47 21 L44 27 L36 27 Z" class="muscle"/>',
  heart: '<path d="M40 40 C34 34 30 30 34 27 C37 25 40 28 40 29 C40 28 43 25 46 27 C50 30 46 34 40 40Z" class="muscle"/>',
};

const BACK_MUSCLES = {
  lats: mirrored((side) => `<ellipse cx="${flip(31, side)}" cy="39" rx="6" ry="12" class="muscle"/>`),
  traps: '<path d="M40 19 L28 27 L34 40 L40 44 L46 40 L52 27 Z" class="muscle"/>',
  lowerBack: '<rect x="34.5" y="48" width="11" height="12" rx="3" class="muscle"/>',
  glutes: mirrored((side) => `<ellipse cx="${flip(35, side)}" cy="68" rx="7" ry="6.5" class="muscle"/>`),
  hamstrings: mirrored((side) => LIMB(flip(34, side), 74, flip(33.2, side), 90, 9, 'class="muscle-line"')),
  calves: mirrored((side) => LIMB(flip(33, side), 94, flip(33, side), 109, 6.5, 'class="muscle-line"')),
  triceps: mirrored((side) => LIMB(flip(18.5, side), 32, flip(16.5, side), 43, 6, 'class="muscle-line"')),
  shoulders: mirrored((side) => `<circle cx="${flip(21, side)}" cy="27" r="5.5" class="muscle"/>`),
  forearms: mirrored((side) => LIMB(flip(15, side), 49, flip(13.5, side), 63, 5, 'class="muscle-line"')),
  abductors: mirrored((side) => `<ellipse cx="${flip(30, side)}" cy="64" rx="3.5" ry="5" class="muscle"/>`),
};

const FULL_BODY_GLOW = '<rect x="4" y="2" width="72" height="116" rx="16" class="muscle-glow"/>';

const EQUIPMENT_BADGES = {
  Barbell: '<path d="M2 8h20M5 4v8M19 4v8M8 6v4M16 6v4" />',
  Dumbbell: '<path d="M5 4v8M8 6v4M16 6v4M19 4v8M8 8h8" />',
  Cable: '<path d="M4 3v10M4 3h6M10 3v5M7 8h6v5H7z" />',
  Machine: '<rect x="4" y="3" width="16" height="10" rx="2"/><path d="M8 8h8" />',
  Band: '<path d="M3 8c3-6 6 6 9 0s6 6 9 0" />',
  Kettlebell: '<path d="M8 6a4 4 0 0 1 8 0M6 13a6 5 0 0 1 12 0z" />',
  Bodyweight: '<circle cx="12" cy="4" r="2"/><path d="M12 6v4M7 8l5 1 5-1M9 14l3-4 3 4" />',
  Cardio: '<path d="M2 9h4l2-5 3 10 2-5h7" />',
  Plate: '<circle cx="12" cy="8" r="6"/><circle cx="12" cy="8" r="1.5"/>',
};

function findEquipment(exercise) {
  const name = exercise.name.toLowerCase();
  if (name.includes('kettlebell')) return 'Kettlebell';
  if (name.includes('band')) return 'Band';
  if (name.includes('cable')) return 'Cable';
  if (name.includes('plate') && !name.includes('plate loaded')) return 'Plate';
  const byCategory = {
    Barbell: 'Barbell',
    Dumbbell: 'Dumbbell',
    'Machine/Other': 'Machine',
    Cardio: 'Cardio',
  };
  return byCategory[exercise.category] || 'Bodyweight';
}

function pickMuscleMarkup(muscles) {
  const isBackView = BACK_VIEW_MUSCLES.has(muscles[0]);
  const shapes = isBackView ? BACK_MUSCLES : FRONT_MUSCLES;
  const markup = muscles.map((muscle) => shapes[muscle] || '').join('');
  return markup;
}

function buildSvgMarkup(exercise) {
  const muscles = exercise.muscles || [];
  const isWholeBody = muscles.includes('full');
  const isCardio = muscles.includes('heart');
  const glow = isWholeBody || isCardio ? FULL_BODY_GLOW : '';
  const equipment = EQUIPMENT_BADGES[findEquipment(exercise)];
  return `<svg viewBox="0 0 80 120" xmlns="http://www.w3.org/2000/svg">
    ${glow}${SILHOUETTE}${pickMuscleMarkup(muscles)}
    <g class="badge" transform="translate(52 94) scale(1)"><rect x="-2" y="-2" width="26" height="20" rx="5" class="badge-plate"/>
      <g transform="translate(1 1) scale(.92)" fill="none" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${equipment}</g></g>
  </svg>`;
}

export function buildExerciseArt(exercise, size = 52) {
  return h('div.exercise-art', { style: { '--art-size': `${size}px` }, html: buildSvgMarkup(exercise) });
}
