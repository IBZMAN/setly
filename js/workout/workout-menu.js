// "..." menu next to the workout title.
import { getState } from '../core/store.js';
import { askText } from '../ui/dialog.js';
import { cancelActiveWorkout } from './workout-actions.js';

async function renameWorkout(context) {
  const name = await askText({ title: 'Rename', value: context.workout.name, placeholder: 'Name' });
  if (!name) return;
  context.workout.name = name;
  context.save();
  context.rerender();
}

async function editNote(context) {
  const note = await askText({ title: 'Workout Note', value: context.workout.note, placeholder: 'How did it go?', multiline: true });
  if (note === null) return;
  context.workout.note = note;
  context.save();
  context.rerender();
}

function buildFolderItems(context) {
  const choose = (folderId) => () => {
    context.workout.folderId = folderId;
    context.rerender();
  };
  const folders = getState().folders.map((folder) => ({
    label: folder.name,
    icon: 'folder',
    checked: (context.workout.folderId ?? null) === folder.id,
    onSelect: choose(folder.id),
  }));
  return [{ label: 'No Folder', checked: !context.workout.folderId, onSelect: choose(null) }, ...folders];
}

export function buildWorkoutTitleMenu(context) {
  const items = [
    { label: 'Rename', icon: 'pencil', onSelect: () => renameWorkout(context) },
    { label: 'Add Note', icon: 'note', onSelect: () => editNote(context) },
  ];
  if (context.mode === 'template') {
    items.push({ label: 'Move to Folder', icon: 'folder', submenu: buildFolderItems(context) });
  }
  if (context.mode === 'active') {
    items.push({ label: 'Cancel Workout', icon: 'close', danger: true, onSelect: () => cancelActiveWorkout(context.handle) });
  }
  return items;
}
