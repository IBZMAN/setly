// Template data helpers shared by the Start Workout tab, preview sheet and menus.
import { getExercise, getState } from '../core/store.js';
import { createWorkoutFromTemplate } from '../core/workout-factory.js';
import { openWorkoutScreen } from '../workout/workout-screen.js';

export function findLastPerformed(template) {
  const times = getState()
    .workouts.filter((workout) => workout.templateId === template.id)
    .map((workout) => workout.startedAt);
  if (template.lastPerformedAt) times.push(template.lastPerformedAt);
  return times.length > 0 ? Math.max(...times) : null;
}

export function describeExerciseNames(template) {
  return template.exercises.map((entry) => getExercise(entry.exerciseId)?.name || 'Unknown').join(', ');
}

export function openTemplateEditor(template) {
  const workout = createWorkoutFromTemplate(template, Date.now());
  workout.name = template.name;
  workout.folderId = template.folderId ?? null;
  workout.templateId = null;
  openWorkoutScreen({ mode: 'template', workout, templateId: template.id });
}

export function buildBlankTemplate(id, name) {
  return { id, name, folderId: null, archived: false, createdAt: Date.now(), lastPerformedAt: null, exercises: [] };
}
