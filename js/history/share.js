// Plain-text sharing (native share sheet on iPhone, clipboard fallback).
import { formatClock, formatLongDate } from '../core/format.js';
import { formatSetSummary } from '../core/set-fields.js';
import { getDoneWorkingSets } from '../core/stats.js';
import { getExercise } from '../core/store.js';
import { showToast } from '../ui/modal.js';

export function buildWorkoutShareText(workout) {
  const lines = [`${workout.name}`, formatLongDate(workout.startedAt), ''];
  for (const entry of workout.exercises) {
    const exercise = getExercise(entry.exerciseId);
    lines.push(exercise.name);
    getDoneWorkingSets(entry).forEach((set, index) => lines.push(`  ${index + 1}. ${formatSetSummary(exercise.category, set)}`));
  }
  return lines.join('\n');
}

export function buildTemplateShareText(template) {
  const lines = [template.name, ''];
  for (const entry of template.exercises) {
    lines.push(`${entry.sets.length} \u00d7 ${getExercise(entry.exerciseId).name}`);
  }
  return lines.join('\n');
}

export async function shareText(title, text) {
  if (navigator.share) {
    try {
      await navigator.share({ title, text });
    } catch (error) {
      if (error.name !== 'AbortError') showToast('Could not share');
    }
    return;
  }
  try {
    await navigator.clipboard.writeText(text);
    showToast('Copied to clipboard');
  } catch (error) {
    showToast('Sharing is not available');
  }
}
