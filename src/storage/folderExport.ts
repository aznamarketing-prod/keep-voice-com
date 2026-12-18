/**
 * Direct-to-disk Output Folder exporter via File System Access API,
 * with automatic browser Downloads-folder fallback for Safari, mobile, and iframes.
 */

export interface DirectoryPickerResult {
  status: 'selected' | 'cancelled' | 'unsupported' | 'blocked-iframe' | 'error';
  handle: FileSystemDirectoryHandle | null;
  folderName?: string;
  message?: string;
}

interface WindowWithDirPicker extends Window {
  showDirectoryPicker?: (options?: {
    id?: string;
    mode?: 'read' | 'readwrite';
  }) => Promise<FileSystemDirectoryHandle>;
}

export function isFolderPickerSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof (window as WindowWithDirPicker).showDirectoryPicker === 'function'
  );
}

export async function pickOutputFolder(): Promise<DirectoryPickerResult> {
  if (!isFolderPickerSupported()) {
    return {
      status: 'unsupported',
      handle: null,
      message:
        'Your browser saves files straight to Downloads instead of picking a custom folder.',
    };
  }

  try {
    const picker = (window as WindowWithDirPicker).showDirectoryPicker!;
    const handle = await picker({ id: 'vocalpure-exports', mode: 'readwrite' });
    return {
      status: 'selected',
      handle,
      folderName: handle.name,
    };
  } catch (err) {
    if (err instanceof DOMException) {
      if (err.name === 'AbortError') {
        return { status: 'cancelled', handle: null };
      }
      if (err.name === 'SecurityError') {
        return {
          status: 'blocked-iframe',
          handle: null,
          message:
            'Custom folder selection is blocked in embedded preview windows. Open this app in its own browser tab to choose a folder, or use automatic Downloads.',
        };
      }
    }
    return {
      status: 'error',
      handle: null,
      message: err instanceof Error ? err.message : 'Could not open the folder picker.',
    };
  }
}

interface PermissionCapableDirectoryHandle extends FileSystemDirectoryHandle {
  queryPermission?: (descriptor?: { mode?: 'read' | 'readwrite' }) => Promise<PermissionState>;
  requestPermission?: (descriptor?: { mode?: 'read' | 'readwrite' }) => Promise<PermissionState>;
}

export async function ensureFolderWritePermission(
  dirHandle: FileSystemDirectoryHandle
): Promise<{ granted: boolean; message?: string }> {
  const handle = dirHandle as PermissionCapableDirectoryHandle;
  try {
    if (typeof handle.queryPermission === 'function') {
      const current = await handle.queryPermission({ mode: 'readwrite' });
      if (current === 'granted') {
        return { granted: true };
      }
    }
    if (typeof handle.requestPermission === 'function') {
      const requested = await handle.requestPermission({ mode: 'readwrite' });
      if (requested === 'granted') {
        return { granted: true };
      }
      return {
        granted: false,
        message: 'Output folder write permission was not granted.',
      };
    }
    return { granted: true };
  } catch (err) {
    return {
      granted: false,
      message:
        err instanceof Error ? err.message : 'Output folder permission check failed.',
    };
  }
}

export async function writeExportToFolder(
  dirHandle: FileSystemDirectoryHandle,
  desiredFilename: string,
  blob: Blob
): Promise<string> {
  const uniqueName = await resolveUniqueFolderFilename(dirHandle, desiredFilename);
  const fileHandle = await dirHandle.getFileHandle(uniqueName, { create: true });
  const writable = await fileHandle.createWritable();
  await writable.write(blob);
  await writable.close();
  return uniqueName;
}

async function resolveUniqueFolderFilename(
  dirHandle: FileSystemDirectoryHandle,
  desiredFilename: string
): Promise<string> {
  const dot = desiredFilename.lastIndexOf('.');
  const stem = dot > 0 ? desiredFilename.slice(0, dot) : desiredFilename;
  const ext = dot > 0 ? desiredFilename.slice(dot) : '';

  let index = 0;
  while (index < 500) {
    const candidate = index === 0 ? desiredFilename : `${stem}_${index}${ext}`;
    try {
      await dirHandle.getFileHandle(candidate, { create: false });
      index++;
    } catch (err) {
      if (err instanceof DOMException && err.name === 'NotFoundError') {
        return candidate;
      }
      throw err;
    }
  }
  return `${stem}_${Date.now()}${ext}`;
}

export function triggerBrowserDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
