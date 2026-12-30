import {
  MILLISECONDS_PER_DAY,
  RELATIVE_DATE_DAYS,
  SECONDS_PER_HOUR,
  SECONDS_PER_MINUTE,
} from '../constants.js';

const LOCALE = 'en-GB';
const TIME_PART_PAD = 2;
const MORNING_END_HOUR = 12;
const AFTERNOON_END_HOUR = 17;
const EVENING_END_HOUR = 21;
const NIGHT_START_HOUR = 5;

function pad(number) {
  return String(number).padStart(TIME_PART_PAD, '0');
}

export function formatClock(totalSeconds) {
  const seconds = Math.max(0, Math.round(totalSeconds));
  const hours = Math.floor(seconds / SECONDS_PER_HOUR);
  const minutes = Math.floor((seconds % SECONDS_PER_HOUR) / SECONDS_PER_MINUTE);
  const remainder = seconds % SECONDS_PER_MINUTE;
  if (hours > 0) return `${hours}:${pad(minutes)}:${pad(remainder)}`;
  return `${minutes}:${pad(remainder)}`;
}

export function formatMinutes(totalSeconds) {
  const totalMinutes = Math.floor(totalSeconds / SECONDS_PER_MINUTE);
  const hours = Math.floor(totalMinutes / SECONDS_PER_MINUTE);
  const minutes = totalMinutes % SECONDS_PER_MINUTE;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

// Accepts "m:ss", "h:mm:ss" or plain seconds. Returns '' when the text is empty or invalid.
export function parseClock(text) {
  const trimmed = String(text).trim();
  if (trimmed === '') return '';
  const parts = trimmed.split(':').map(Number);
  if (parts.some((part) => Number.isNaN(part) || part < 0)) return '';
  return parts.reduce((total, part) => total * SECONDS_PER_MINUTE + part, 0);
}

export function formatNumber(value) {
  if (value === '' || value === null || value === undefined) return '';
  return String(Math.round(Number(value) * 100) / 100);
}

export function formatLongDate(timestamp) {
  return new Date(timestamp).toLocaleDateString(LOCALE, { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatWeekdayDate(timestamp) {
  return new Date(timestamp).toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'short' })
    .replace(/^(\w+), (\w+) (\d+)$/, '$1, $3 $2');
}

export function formatMonthHeading(timestamp) {
  return new Date(timestamp).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }).toUpperCase();
}

export function getMonthKey(timestamp) {
  const date = new Date(timestamp);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}`;
}

export function getDayKey(timestamp) {
  const date = new Date(timestamp);
  return `${getMonthKey(timestamp)}-${pad(date.getDate())}`;
}

export function startOfDay(timestamp) {
  const date = new Date(timestamp);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}

export function formatRelativeDate(timestamp, nowTimestamp) {
  const days = Math.round((startOfDay(nowTimestamp) - startOfDay(timestamp)) / MILLISECONDS_PER_DAY);
  if (days < 0 || days > RELATIVE_DATE_DAYS) return formatLongDate(timestamp);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  return `${days} days ago`;
}

export function getDaypartWorkoutName(timestamp) {
  const hour = new Date(timestamp).getHours();
  if (hour >= NIGHT_START_HOUR && hour < MORNING_END_HOUR) return 'Morning Workout';
  if (hour >= MORNING_END_HOUR && hour < AFTERNOON_END_HOUR) return 'Afternoon Workout';
  if (hour >= AFTERNOON_END_HOUR && hour < EVENING_END_HOUR) return 'Evening Workout';
  return 'Night Workout';
}

export function pluralize(count, singular, plural) {
  return `${count} ${count === 1 ? singular : plural || `${singular}s`}`;
}
