// Shared constants. Per-context values (like a single exercise's rest time) live in state, not here.

export const BODY_PARTS = ['Core', 'Arms', 'Back', 'Chest', 'Legs', 'Shoulders', 'Other', 'Olympic', 'Full Body', 'Cardio'];

export const CATEGORIES = [
  'Barbell',
  'Dumbbell',
  'Machine/Other',
  'Weighted Bodyweight',
  'Assisted Bodyweight',
  'Reps Only',
  'Cardio',
  'Duration',
];

export const SET_KINDS = {
  normal: 'normal',
  warmup: 'warmup',
  drop: 'drop',
  failure: 'failure',
};

export const SET_KIND_BADGES = { warmup: 'W', drop: 'D', failure: 'F' };

export const SECONDS_PER_MINUTE = 60;
export const SECONDS_PER_HOUR = 3600;
export const MILLISECONDS_PER_SECOND = 1000;
export const MILLISECONDS_PER_DAY = 86400000;

export const DEFAULT_REST_SECONDS = 90;
export const WARMUP_REST_SECONDS = 60;
export const REST_STEP_SECONDS = 15;
export const REST_PRESETS = [30, 45, 60, 90, 120, 180, 300];
export const MAX_REST_SECONDS = 3600;

// Warm-up ramp: fraction of the first working weight and the reps for each warm-up set.
export const WARMUP_PLAN = [
  { fraction: 0.5, reps: 8 },
  { fraction: 0.7, reps: 5 },
  { fraction: 0.85, reps: 3 },
];
export const WARMUP_ROUNDING_STEP_KG = 0.5;
export const WARMUP_ROUNDING_STEP_HEAVY_KG = 2.5;
export const HEAVY_WEIGHT_THRESHOLD_KG = 40;

export const EPLEY_DIVISOR = 30;
export const RELATIVE_DATE_DAYS = 7;
export const MAX_RECORD_CHART_POINTS = 30;

export const STORAGE_KEY = 'setly.state.v1';
export const BACKUP_FORMAT = 'setly-backup';

export const TABS = [
  { id: 'profile', label: 'Profile', icon: 'person' },
  { id: 'history', label: 'History', icon: 'history' },
  { id: 'start', label: 'Start Workout', icon: 'plus' },
  { id: 'exercises', label: 'Exercises', icon: 'dumbbell' },
  { id: 'store', label: 'Store', icon: 'crown' },
];

export const SORT_OPTIONS = [
  { id: 'name', label: 'Name (A-Z)' },
  { id: 'mostUsed', label: 'Most Used' },
  { id: 'recent', label: 'Recently Used' },
];

export const TEMPLATE_SORT_OPTIONS = [
  { id: 'created', label: 'Date Created' },
  { id: 'name', label: 'Name' },
  { id: 'performed', label: 'Last Performed' },
];
