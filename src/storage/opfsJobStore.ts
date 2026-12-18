/**
 * Phase 3 OPFS Staging, Upfront File Picker (Deferred Writable), Quota Probing,
 * and Web Lock Orphan Cleanup Lifecycle.
 *
 * All browser APIs (window, navigator.storage, navigator.locks) are strictly
 * guarded so this module imports safely under SSR.
 */

import type { StreamTargetChunk } from 'mediabunny';
import type { SingleFileOutputContainer } from '../audio/singleFileRouter';

export const OPFS_JOBS_ROOT_DIR = 'keep-voice-jobs';
export const OPFS_LOCK_PREFIX = 'keep-voice-opfs-job:';
export const FAT32_WARNING_BYTES = Math.round(3.8 * 1024 * 1024 * 1024); // ~3.8 GiB
export const IOS_MOBILE_SINGLE_FILE_MAX_BYTES = Math.round(1.5 * 1024 * 1024 * 1024); // 1.5 GiB
export const IOS_MOBILE_SINGLE_FILE_MAX_SEC = 30 * 60; // 30 minutes

export interface SaveFilePickerResult {
  status: 'selected' | 'cancelled' | 'unsupported' | 'blocked-iframe' | 'error';
  handle: FileSystemFileHandle | null;
  fileName?: string;
  message?: string;
}

export interface SingleFileQuotaCheckInput {
  fileSizeBytes: number;
  durationSec: number;
  isMobileDevice: boolean;
  isIosDevice?: boolean;
  hasDirectDiskHandle?: boolean;
  usageBytes?: number | null;
  quotaBytes?: number | null;
  opfsSupported?: boolean;
}

export interface SingleFileQuotaCheckResult {
  eligible: boolean;
  fat32Warning: boolean;
  isLikelyIncognito: boolean;
  reason?: string;
}

interface WindowWithSaveFilePicker extends Window {
  showSaveFilePicker?: (options?: {
    suggestedName?: string;
    excludeAcceptAllOption?: boolean;
    types?: Array<{
      description?: string;
      accept: Record<string, string[]>;
    }>;
  }) => Promise<FileSystemFileHandle>;
}

interface OpfsFileHandleWithSync extends FileSystemFileHandle {
  createSyncAccessHandle?: () => Promise<{
    write: (buffer: BufferSource, options?: { at?: number }) => number;
    flush: () => void | Promise<void>;
    truncate: (newSize: number) => void | Promise<void>;
    close: () => void | Promise<void>;
    getSize: () => number;
  }>;
}

export function isSaveFilePickerSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof (window as WindowWithSaveFilePicker).showSaveFilePicker === 'function'
  );
}

export function isOpfsSupported(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    typeof navigator.storage?.getDirectory === 'function'
  );
}

/**
 * Pure check enforcing OPFS headroom, mobile iOS caps, Incognito low-quota
 * detection, and the passive >3.8 GiB FAT32 warning hint.
 */
export function evaluateSingleFileStorageEligibility(
  input: SingleFileQuotaCheckInput
): SingleFileQuotaCheckResult {
  const fat32Warning = input.fileSizeBytes > FAT32_WARNING_BYTES;

  if (input.isIosDevice) {
    if (
      input.fileSizeBytes > IOS_MOBILE_SINGLE_FILE_MAX_BYTES ||
      input.durationSec > IOS_MOBILE_SINGLE_FILE_MAX_SEC
    ) {
      return {
        eligible: false,
        fat32Warning,
        isLikelyIncognito: false,
        reason:
          'This clip exceeds the 1.5 GB / 30 min iOS single-file safety cap; In Parts mode keeps memory safe and saves each segment immediately.',
      };
    }
  }

  const quota = typeof input.quotaBytes === 'number' && input.quotaBytes > 0 ? input.quotaBytes : null;
  const usage = typeof input.usageBytes === 'number' && input.usageBytes >= 0 ? input.usageBytes : 0;

  // Browsers in Private/Incognito often cap storage quota around <= 300-500 MB.
  const isLikelyIncognito = quota !== null && quota <= 512 * 1024 * 1024;

  // Even with a Chromium direct disk handle, Pass 1 stages the cleaned audio track in OPFS
  // (~25% of file size or ~250 MB headroom). OPFS-only browsers (Safari/Firefox) also stage
  // the full final video file (~1.25x file size + 150 MB headroom).
  const requiredOpfsBytes = input.hasDirectDiskHandle
    ? Math.max(Math.round(input.fileSizeBytes * 0.25) + 150 * 1024 * 1024, 250 * 1024 * 1024)
    : Math.round(input.fileSizeBytes * 1.25) + 150 * 1024 * 1024;

  if (input.opfsSupported === false && !input.hasDirectDiskHandle) {
    return {
      eligible: false,
      fat32Warning,
      isLikelyIncognito,
      reason:
        'Origin-Private File System storage is unavailable in this browser; auto-routing to In Parts.',
    };
  }

  if (quota !== null) {
    const freeBytes = Math.max(0, quota - usage);
    if (freeBytes < requiredOpfsBytes) {
      return {
        eligible: false,
        fat32Warning,
        isLikelyIncognito,
        reason: isLikelyIncognito
          ? 'Private/Incognito browser storage is too small for a single-file stage; auto-routing to In Parts.'
          : 'Available browser storage is lower than the safety margin needed for single-file staging; auto-routing to In Parts.',
      };
    }
  }

  return {
    eligible: true,
    fat32Warning,
    isLikelyIncognito,
  };
}

/**
 * Prompts the user for the final output destination upfront on Start so long
 * exports remain walk-away jobs, WITHOUT calling `createWritable()` yet.
 */
export async function pickSingleFileSaveDestination(
  suggestedName: string,
  container: SingleFileOutputContainer
): Promise<SaveFilePickerResult> {
  if (!isSaveFilePickerSupported()) {
    return {
      status: 'unsupported',
      handle: null,
      message: 'This browser stages single-file exports locally and prompts download when finished.',
    };
  }

  const acceptByContainer: Record<SingleFileOutputContainer, Record<string, string[]>> = {
    mp4: { 'video/mp4': ['.mp4'] },
    mov: { 'video/quicktime': ['.mov'] },
    webm: { 'video/webm': ['.webm'] },
  };
  const labelByContainer: Record<SingleFileOutputContainer, string> = {
    mp4: 'MP4 Video',
    mov: 'QuickTime Movie',
    webm: 'WebM Video',
  };

  try {
    const picker = (window as WindowWithSaveFilePicker).showSaveFilePicker!;
    const handle = await picker({
      suggestedName,
      types: [
        {
          description: labelByContainer[container],
          accept: acceptByContainer[container],
        },
      ],
    });
    return {
      status: 'selected',
      handle,
      fileName: handle.name,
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
            'Direct save picker is blocked inside embedded preview frames; falling back to local browser staging.',
        };
      }
    }
    return {
      status: 'error',
      handle: null,
      message: err instanceof Error ? err.message : 'Could not open save file picker.',
    };
  }
}

/**
 * Creates a WritableStream<StreamTargetChunk> backed by a user FileSystemFileHandle
 * ONLY when Pass 2 starts, preventing dangling `.crswap` files if Pass 1 fails.
 */
export async function createDeferredFileHandleWritable(
  fileHandle: FileSystemFileHandle
): Promise<WritableStream<StreamTargetChunk>> {
  const fsw = await fileHandle.createWritable();
  let aborted = false;

  return new WritableStream<StreamTargetChunk>({
    async write(chunk) {
      await fsw.write({
        type: 'write',
        position: chunk.position,
        data: chunk.data,
      });
    },
    async close() {
      if (!aborted) {
        await fsw.close();
      }
    },
    async abort(reason) {
      aborted = true;
      await fsw.abort(reason).catch(() => undefined);
    },
  });
}

/**
 * Creates a WritableStream<StreamTargetChunk> writing to an OPFS FileSystemFileHandle.
 * Automatically uses SyncAccessHandle inside Web Workers (Safari / Firefox / Chrome)
 * and falls back to `createWritable()` on main thread when SyncAccessHandle is absent.
 */
export async function createOpfsChunkWritable(
  fileHandle: FileSystemFileHandle
): Promise<WritableStream<StreamTargetChunk>> {
  const syncCapable = fileHandle as OpfsFileHandleWithSync;
  if (typeof syncCapable.createSyncAccessHandle === 'function') {
    const syncHandle = await syncCapable.createSyncAccessHandle();
    let closed = false;
    return new WritableStream<StreamTargetChunk>({
      write(chunk) {
        syncHandle.write(chunk.data, { at: chunk.position });
      },
      async close() {
        if (!closed) {
          closed = true;
          await syncHandle.flush();
          await syncHandle.close();
        }
      },
      async abort() {
        if (!closed) {
          closed = true;
          await Promise.resolve(syncHandle.truncate(0)).catch(() => undefined);
          await Promise.resolve(syncHandle.close()).catch(() => undefined);
        }
      },
    });
  }

  return createDeferredFileHandleWritable(fileHandle);
}

export async function getOrCreateOpfsJobDir(
  jobId: string
): Promise<FileSystemDirectoryHandle | null> {
  if (!isOpfsSupported()) return null;
  const root = await navigator.storage.getDirectory();
  const jobsRoot = await root.getDirectoryHandle(OPFS_JOBS_ROOT_DIR, { create: true });
  return jobsRoot.getDirectoryHandle(jobId, { create: true });
}

export async function removeOpfsJobDir(jobId: string): Promise<void> {
  if (!isOpfsSupported()) return;
  try {
    const root = await navigator.storage.getDirectory();
    const jobsRoot = await root.getDirectoryHandle(OPFS_JOBS_ROOT_DIR, { create: false });
    await jobsRoot.removeEntry(jobId, { recursive: true });
  } catch {
    // Directory already absent or unsupported
  }
}

/**
 * Holds an active Web Lock for the lifetime of a streaming OPFS job so crashed
 * or closed-tab scratch directories are identifiable on next launch.
 */
export async function runWithOpfsJobLock<T>(jobId: string, work: () => Promise<T>): Promise<T> {
  if (typeof navigator !== 'undefined' && typeof navigator.locks?.request === 'function') {
    return navigator.locks.request(`${OPFS_LOCK_PREFIX}${jobId}`, { mode: 'exclusive' }, work);
  }
  return work();
}

/**
 * Boot-time (or pre-job) orphan sweep: iterates `/keep-voice-jobs/` and removes
 * any job folder whose Web Lock is NOT currently held by an active tab/worker.
 */
export async function sweepOrphanedOpfsJobs(activeJobIds: ReadonlySet<string> = new Set()): Promise<number> {
  if (!isOpfsSupported()) return 0;
  try {
    const root = await navigator.storage.getDirectory();
    const jobsRoot = await root
      .getDirectoryHandle(OPFS_JOBS_ROOT_DIR, { create: false })
      .catch(() => null);
    if (!jobsRoot) return 0;

    const dirIterator = (jobsRoot as unknown as {
      entries?: () => AsyncIterableIterator<[string, FileSystemHandle]>;
    }).entries;
    if (typeof dirIterator !== 'function') return 0;

    let removedCount = 0;
    const lockApi = typeof navigator !== 'undefined' ? navigator.locks : undefined;

    for await (const [entryName] of dirIterator.call(jobsRoot)) {
      if (activeJobIds.has(entryName)) continue;

      if (lockApi && typeof lockApi.request === 'function') {
        let deleted = false;
        await lockApi.request(
          `${OPFS_LOCK_PREFIX}${entryName}`,
          { mode: 'exclusive', ifAvailable: true },
          async (lock) => {
            if (!lock) {
              // Still actively held by another open tab/worker.
              return;
            }
            await jobsRoot.removeEntry(entryName, { recursive: true }).catch(() => undefined);
            deleted = true;
          }
        );
        if (deleted) removedCount++;
      } else {
        await jobsRoot.removeEntry(entryName, { recursive: true }).catch(() => undefined);
        removedCount++;
      }
    }

    return removedCount;
  } catch {
    return 0;
  }
}
