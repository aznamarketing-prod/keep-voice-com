import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createDeferredFileHandleWritable,
  createOpfsChunkWritable,
  evaluateSingleFileStorageEligibility,
  FAT32_WARNING_BYTES,
  pickSingleFileSaveDestination,
  sweepOrphanedOpfsJobs,
} from './opfsJobStore';

describe('Phase 3 OPFS storage & deferred file-handle lifecycle', () => {
  const originalShowSaveFilePicker = (window as unknown as Record<string, unknown>).showSaveFilePicker;
  const originalNavigatorStorage = navigator.storage;
  const originalNavigatorLocks = navigator.locks;

  afterEach(() => {
    if (originalShowSaveFilePicker === undefined) {
      delete (window as unknown as Record<string, unknown>).showSaveFilePicker;
    } else {
      (window as unknown as Record<string, unknown>).showSaveFilePicker = originalShowSaveFilePicker;
    }
    Object.defineProperty(navigator, 'storage', {
      configurable: true,
      value: originalNavigatorStorage,
    });
    Object.defineProperty(navigator, 'locks', {
      configurable: true,
      value: originalNavigatorLocks,
    });
  });

  it('enforces iOS 1.5 GB / 30 min caps, Incognito low-quota routing, and FAT32 3.8 GiB warning', () => {
    const iosTooLong = evaluateSingleFileStorageEligibility({
      fileSizeBytes: 500 * 1024 * 1024,
      durationSec: 35 * 60,
      isMobileDevice: true,
      isIosDevice: true,
      usageBytes: 0,
      quotaBytes: 8 * 1024 * 1024 * 1024,
      opfsSupported: true,
    });
    expect(iosTooLong.eligible).toBe(false);
    expect(iosTooLong.reason).toContain('iOS');

    const incognito = evaluateSingleFileStorageEligibility({
      fileSizeBytes: 350 * 1024 * 1024,
      durationSec: 600,
      isMobileDevice: false,
      usageBytes: 0,
      quotaBytes: 300 * 1024 * 1024,
      opfsSupported: true,
    });
    expect(incognito.eligible).toBe(false);
    expect(incognito.isLikelyIncognito).toBe(true);

    const desktopFat32 = evaluateSingleFileStorageEligibility({
      fileSizeBytes: FAT32_WARNING_BYTES + 1024 * 1024,
      durationSec: 3600,
      isMobileDevice: false,
      hasDirectDiskHandle: true,
      usageBytes: 0,
      quotaBytes: 20 * 1024 * 1024 * 1024,
      opfsSupported: true,
    });
    expect(desktopFat32.eligible).toBe(true);
    expect(desktopFat32.fat32Warning).toBe(true);
  });

  it('captures Chromium save handle upfront without calling createWritable until Pass 2', async () => {
    const writeMock = vi.fn(async () => undefined);
    const closeMock = vi.fn(async () => undefined);
    const abortMock = vi.fn(async () => undefined);
    const createWritableMock = vi.fn(async () => ({
      write: writeMock,
      close: closeMock,
      abort: abortMock,
    }));

    const fakeHandle = {
      name: 'lecture_no_music.mp4',
      createWritable: createWritableMock,
    } as unknown as FileSystemFileHandle;

    (window as unknown as Record<string, unknown>).showSaveFilePicker = vi.fn(async () => fakeHandle);

    const picked = await pickSingleFileSaveDestination('lecture_no_music.mp4', 'mp4');
    expect(picked.status).toBe('selected');
    expect(picked.handle).toBe(fakeHandle);
    // Crucial: picking upfront must NOT create any .crswap lock before Pass 2 begins
    expect(createWritableMock).not.toHaveBeenCalled();

    // Only when Pass 2 calls createDeferredFileHandleWritable is createWritable invoked
    const writable = await createDeferredFileHandleWritable(picked.handle!);
    expect(createWritableMock).toHaveBeenCalledTimes(1);

    const writer = writable.getWriter();
    await writer.write({ type: 'write', position: 0, data: new Uint8Array([1, 2, 3]) });
    await writer.close();
    expect(writeMock).toHaveBeenCalledWith({
      type: 'write',
      position: 0,
      data: new Uint8Array([1, 2, 3]),
    });
    expect(closeMock).toHaveBeenCalledTimes(1);
  });

  it('uses SyncAccessHandle inside worker OPFS writes when available', async () => {
    const syncWrite = vi.fn(() => 4);
    const syncFlush = vi.fn();
    const syncClose = vi.fn();
    const fakeOpfsHandle = {
      createSyncAccessHandle: vi.fn(async () => ({
        write: syncWrite,
        flush: syncFlush,
        truncate: vi.fn(),
        close: syncClose,
        getSize: () => 4,
      })),
    } as unknown as FileSystemFileHandle;

    const stream = await createOpfsChunkWritable(fakeOpfsHandle);
    const writer = stream.getWriter();
    await writer.write({ type: 'write', position: 1024, data: new Uint8Array([9, 8, 7, 6]) });
    await writer.close();

    expect(syncWrite).toHaveBeenCalledWith(new Uint8Array([9, 8, 7, 6]), { at: 1024 });
    expect(syncFlush).toHaveBeenCalledTimes(1);
    expect(syncClose).toHaveBeenCalledTimes(1);
  });

  it('sweeps only orphaned OPFS job directories whose Web Lock is unheld', async () => {
    const removedEntries: string[] = [];
    const jobsRoot = {
      entries: async function* () {
        yield ['kv_stale_crashed', {} as FileSystemHandle];
        yield ['kv_active_other_tab', {} as FileSystemHandle];
      },
      removeEntry: vi.fn(async (name: string) => {
        removedEntries.push(name);
      }),
    };
    const rootDir = {
      getDirectoryHandle: vi.fn(async () => jobsRoot),
    };

    Object.defineProperty(navigator, 'storage', {
      configurable: true,
      value: {
        getDirectory: vi.fn(async () => rootDir),
      },
    });
    Object.defineProperty(navigator, 'locks', {
      configurable: true,
      value: {
        request: vi.fn(async (name: string, _opts: unknown, cb: (lock: unknown) => Promise<void>) => {
          if (name.includes('kv_active_other_tab')) {
            await cb(null); // Lock held by another open tab
          } else {
            await cb({ name }); // Stale / unlocked
          }
        }),
      },
    });

    const removed = await sweepOrphanedOpfsJobs();
    expect(removed).toBe(1);
    expect(removedEntries).toEqual(['kv_stale_crashed']);
  });
});
