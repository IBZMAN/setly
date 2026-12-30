// Folder management sheet and the archived templates screen.
import { h, icon } from '../core/dom.js';
import { commit, generateId, getState } from '../core/store.js';
import { askText, confirmAction } from '../ui/dialog.js';
import { openBottomSheet } from '../ui/modal.js';
import { buildScreenHeader, pushScreen } from '../ui/navigation.js';

async function createFolder() {
  const name = await askText({ title: 'New Folder', placeholder: 'Folder name', confirmLabel: 'Create' });
  if (!name) return false;
  commit((state) => state.folders.push({ id: generateId('folder'), name }));
  return true;
}

async function renameFolder(folder) {
  const name = await askText({ title: 'Rename Folder', value: folder.name });
  if (!name) return;
  commit(() => {
    folder.name = name;
  });
}

async function deleteFolder(folder) {
  const confirmed = await confirmAction({
    title: 'Delete Folder?',
    message: 'Templates inside will move back to My Templates.',
    confirmLabel: 'Delete',
    danger: true,
  });
  if (!confirmed) return;
  commit((state) => {
    state.folders = state.folders.filter((candidate) => candidate.id !== folder.id);
    state.templates.forEach((template) => {
      if (template.folderId === folder.id) template.folderId = null;
    });
  });
}

export function openFolderSheet() {
  openBottomSheet((handle) => {
    const list = h('div.sheet-list');
    const draw = () => {
      const { folders } = getState();
      const rows = folders.map((folder) => h('div.folder-row', {}, icon('folder', 22), h('span.folder-name', {}, folder.name),
        h('button.text-button', { onclick: async () => { await renameFolder(folder); draw(); } }, 'Rename'),
        h('button.text-button.danger', { onclick: async () => { await deleteFolder(folder); draw(); } }, 'Delete')));
      list.replaceChildren(...(rows.length ? rows : [h('div.empty-hint', {}, 'No folders yet')]));
    };
    draw();
    return h('div.sheet-body', {},
      h('div.sheet-title', {}, 'Folders'),
      list,
      h('button.primary-button', { onclick: async () => { if (await createFolder()) draw(); } }, 'New Folder'),
      h('button.plain-button', { onclick: handle.close }, 'Close'));
  });
}

export function openArchivedTemplates() {
  pushScreen((handle) => {
    const body = h('div.form-body');
    const draw = () => {
      const archived = getState().templates.filter((template) => template.archived);
      const rows = archived.map((template) => h('div.folder-row', {}, h('span.folder-name', {}, template.name),
        h('button.text-button', { onclick: () => { commit(() => { template.archived = false; }); draw(); } }, 'Restore'),
        h('button.text-button.danger', { onclick: () => { commit((state) => { state.templates = state.templates.filter((candidate) => candidate.id !== template.id); }); draw(); } }, 'Delete')));
      body.replaceChildren(...(rows.length ? rows : [h('div.empty-hint', {}, 'No archived templates')]));
    };
    draw();
    return h('div.form-root', {}, buildScreenHeader({ title: 'Archived Templates', onBack: handle.close }), body);
  });
}
