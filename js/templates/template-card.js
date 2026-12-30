// Template card, its "..." menu actions and the preview sheet.
import { buildExerciseArt } from '../data/exercise-art.js';
import { h, icon } from '../core/dom.js';
import { formatRelativeDate } from '../core/format.js';
import { commit, getExercise } from '../core/store.js';
import { copyTemplate } from '../core/workout-factory.js';
import { confirmAction, askText } from '../ui/dialog.js';
import { openMenu } from '../ui/menu.js';
import { openModalCard, showToast } from '../ui/modal.js';
import { openExerciseDetail } from '../exercises/exercise-detail.js';
import { buildTemplateShareText, shareText } from '../history/share.js';
import { startWorkoutFromTemplate } from '../workout/workout-session.js';
import { describeExerciseNames, findLastPerformed, openTemplateEditor } from './template-data.js';

async function renameTemplate(template) {
  const name = await askText({ title: 'Rename Template', value: template.name, placeholder: 'Template name' });
  if (!name) return;
  commit(() => {
    template.name = name;
  });
}

function duplicateTemplate(template) {
  const copy = copyTemplate(template, `${template.name} Copy`);
  commit((state) => state.templates.push(copy));
  showToast('Added to My Templates');
}

function archiveTemplate(template) {
  commit(() => {
    template.archived = true;
  });
  showToast('Template archived');
}

async function deleteTemplate(template) {
  const confirmed = await confirmAction({ title: 'Delete Template?', message: `"${template.name}" will be deleted.`, confirmLabel: 'Delete', danger: true });
  if (!confirmed) return;
  commit((state) => {
    state.templates = state.templates.filter((candidate) => candidate.id !== template.id);
  });
}

function buildMenuItems(template) {
  const share = { label: 'Share', icon: 'share', onSelect: () => shareText(template.name, buildTemplateShareText(template)) };
  if (template.example) {
    return [{ label: 'Duplicate to My Templates', icon: 'duplicate', onSelect: () => duplicateTemplate(template) }, share];
  }
  return [
    { label: 'Edit Template', icon: 'pencil', onSelect: () => openTemplateEditor(template) },
    { label: 'Rename', icon: 'pencil', onSelect: () => renameTemplate(template) },
    { label: 'Duplicate', icon: 'duplicate', onSelect: () => duplicateTemplate(template) },
    { label: 'Archive', icon: 'archive', onSelect: () => archiveTemplate(template) },
    share,
    { label: 'Delete', icon: 'close', danger: true, onSelect: () => deleteTemplate(template) },
  ];
}

export function openTemplateMenu(anchor, template) {
  openMenu({ anchor, items: buildMenuItems(template), align: 'left' });
}

function buildPreviewRow(entry) {
  const exercise = getExercise(entry.exerciseId);
  return h('div.preview-row', {},
    buildExerciseArt(exercise, 54),
    h('div.preview-text', {}, h('div.preview-name', {}, `${entry.sets.length} \u00d7 ${exercise.name}`), h('div.preview-part', {}, exercise.bodyPart)),
    h('button.pill-button', { onclick: () => openExerciseDetail(exercise.id) }, icon('question', 22)));
}

export function openTemplatePreview(template) {
  openModalCard((handle) => {
    const lastPerformed = findLastPerformed(template);
    const edit = template.example ? null : h('button.text-button', { onclick: () => { handle.close(); openTemplateEditor(template); } }, 'Edit');
    return h('div.preview', {},
      h('div.preview-head', {}, h('button.square-button.small', { onclick: handle.close }, icon('close', 20)), h('div.preview-title', {}, template.name), edit || h('div')),
      lastPerformed ? h('div.preview-last', {}, `Last Performed: ${formatRelativeDate(lastPerformed, Date.now())}`) : null,
      h('div.preview-list', {}, template.exercises.map(buildPreviewRow)),
      h('button.primary-button', { onclick: () => { handle.close(); startWorkoutFromTemplate(template); } }, 'Start Workout'));
  });
}

export function buildTemplateCard(template) {
  const lastPerformed = findLastPerformed(template);
  const menuButton = h('button.pill-button', { onclick: (event) => { event.stopPropagation(); openTemplateMenu(event.currentTarget, template); } }, icon('dots', 22));
  return h('article.template-card', { onclick: () => openTemplatePreview(template) },
    h('div.template-head', {}, h('div.template-title', {}, template.name), menuButton),
    h('div.template-exercises', {}, describeExerciseNames(template)),
    lastPerformed ? h('div.template-last', {}, icon('clockSolid', 16), formatRelativeDate(lastPerformed, Date.now())) : null);
}
