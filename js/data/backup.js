// Backup and restore of all app data as one JSON file.
import { BACKUP_FORMAT } from '../constants.js';
import { migrateState } from '../data/migrations.js';
import { getState, replaceState } from '../core/store.js';
import { showToast } from '../ui/modal.js';

function buildBackupFile() {
  const backup = { format: BACKUP_FORMAT, exportedAt: Date.now(), state: getState() };
  const fileName = `setly-backup-${new Date().toISOString().slice(0, 10)}.json`;
  return new File([JSON.stringify(backup)], fileName, { type: 'application/json' });
}

function downloadFile(file) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

export async function exportBackup() {
  const file = buildBackupFile();
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: 'Setly backup' });
      return;
    } catch (error) {
      if (error.name === 'AbortError') return;
    }
  }
  downloadFile(file);
}

async function restoreFromFile(file) {
  try {
    const backup = JSON.parse(await file.text());
    if (backup.format !== BACKUP_FORMAT || !backup.state?.exercises) throw new Error('Not a Setly backup');
    replaceState(migrateState(backup.state));
    showToast('Backup restored');
  } catch (error) {
    showToast('That file is not a valid backup');
  }
}

// Call from a tap handler so iOS allows the file picker to open.
export function importBackup() {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'application/json,.json';
  input.addEventListener('change', () => input.files[0] && restoreFromFile(input.files[0]));
  input.click();
}
