/**
 * Main-thread client wrapper for the Phase 1 Mediabunny remux kill-switch worker.
 *
 * Manages worker lifecycle, top-level sibling AAC worker URL resolution (avoiding
 * strict-CSP blob: worker restrictions and Firefox nested-worker issues),
 * AbortSignal forwarding, and graceful async fallback when Workers are absent.
 */

import type { StreamTargetChunk } from 'mediabunny';
import {
  createDeferredFileHandleWritable,
  createOpfsChunkWritable,
  getOrCreateOpfsJobDir,
} from '../storage/opfsJobStore';
import {
  configureSelfHostedAacWorkerUrl,
  resolveSelfHostedAacWorkerUrl,
  SELF_HOSTED_AAC_WORKER_PATH,
} from './mediabunnyAacConfig';
import {
  inspectMediaBlob,
  runMediabunnyRemuxKillSwitch,
  type MediaRemuxInspection,
  type RemuxKillSwitchResult,
} from './mediabunnyRemuxEngine';
import type { RemuxWorkerRequest, RemuxWorkerResponse } from './mediabunnyRemux.worker';

export interface RemuxClientRunOptions {
  sourceExtension?: string;
  isMobileDevice?: boolean;
  writableStream?: WritableStream<StreamTargetChunk>;
  fileHandle?: FileSystemFileHandle;
  opfsJobId?: string;
  opfsAudioFilename?: string;
  opfsOutputFilename?: string;
  cleanedAudioBlob?: Blob;
  audioTimestampOffsetSec?: number;
  onProgress?: (fraction: number) => void;
  signal?: AbortSignal;
}

export interface RemuxKillSwitchClientResult extends RemuxKillSwitchResult {
  opfsOutputFilename?: string;
}

let sharedRemuxWorker: Worker | null = null;
let nextRemuxJobId = 1;

function getOrCreateRemuxWorker(): Worker | null {
  if (typeof window === 'undefined' || typeof Worker === 'undefined') {
    return null;
  }
  try {
    if (!sharedRemuxWorker) {
      sharedRemuxWorker = new Worker(
        new URL('./mediabunnyRemux.worker.ts', import.meta.url),
        { type: 'module' }
      );
    }
    return sharedRemuxWorker;
  } catch {
    return null;
  }
}

/**
 * Spawns a top-level sibling worker for `@mediabunny/aac-encoder` on browsers
 * (like Firefox) where nested `new Worker()` inside another Web Worker can hang.
 * Caller owns `.terminate()` cleanup.
 */
export function spawnTopLevelAacEncoderWorker(origin?: string): Worker | null {
  if (typeof window === 'undefined' || typeof Worker === 'undefined') {
    return null;
  }
  const url = origin ? resolveSelfHostedAacWorkerUrl(origin) : SELF_HOSTED_AAC_WORKER_PATH;
  return new Worker(url);
}

export async function inspectMediaInRemuxWorker(
  blob: Blob,
  options: { sourceExtension?: string; canEncodeWebMOpus?: boolean } = {}
): Promise<MediaRemuxInspection> {
  const worker = getOrCreateRemuxWorker();
  if (!worker) {
    return inspectMediaBlob(blob, options);
  }

  const jobId = nextRemuxJobId++;
  return new Promise<MediaRemuxInspection>((resolve, reject) => {
    const cleanup = () => {
      worker.removeEventListener('message', onMessage);
      worker.removeEventListener('error', onError);
    };

    const onMessage = (event: MessageEvent<RemuxWorkerResponse>) => {
      const msg = event.data;
      if (!msg || msg.jobId !== jobId) return;
      if (msg.type === 'inspected') {
        cleanup();
        resolve(msg.inspection);
      } else if (msg.type === 'error') {
        cleanup();
        reject(new Error(msg.message));
      }
    };

    const onError = (err: ErrorEvent) => {
      cleanup();
      sharedRemuxWorker?.terminate();
      sharedRemuxWorker = null;
      inspectMediaBlob(blob, options)
        .then(resolve)
        .catch(() => reject(new Error(err.message || 'Mediabunny inspect worker failed.')));
    };

    worker.addEventListener('message', onMessage);
    worker.addEventListener('error', onError);

    const request: RemuxWorkerRequest = {
      type: 'inspect',
      jobId,
      blob,
      ...(options.sourceExtension ? { sourceExtension: options.sourceExtension } : {}),
      ...(options.canEncodeWebMOpus !== undefined
        ? { canEncodeWebMOpus: options.canEncodeWebMOpus }
        : {}),
    };
    worker.postMessage(request);
  });
}

async function runFallbackOnMainThread(
  blob: Blob,
  options: RemuxClientRunOptions
): Promise<RemuxKillSwitchClientResult> {
  let writableStream = options.writableStream;
  let cleanedAudioBlob = options.cleanedAudioBlob;
  let usedOpfsOutputFilename: string | undefined;

  if (options.opfsJobId) {
    const jobDir = await getOrCreateOpfsJobDir(options.opfsJobId);
    if (jobDir) {
      if (!cleanedAudioBlob && options.opfsAudioFilename) {
        const ah = await jobDir.getFileHandle(options.opfsAudioFilename);
        cleanedAudioBlob = await ah.getFile();
      }
      if (!writableStream && !options.fileHandle && options.opfsOutputFilename) {
        const oh = await jobDir.getFileHandle(options.opfsOutputFilename, { create: true });
        writableStream = await createOpfsChunkWritable(oh);
        usedOpfsOutputFilename = options.opfsOutputFilename;
      }
    }
  }

  if (!writableStream && options.fileHandle) {
    writableStream = await createDeferredFileHandleWritable(options.fileHandle);
  }

  const res = await runMediabunnyRemuxKillSwitch(blob, {
    ...(options.sourceExtension ? { sourceExtension: options.sourceExtension } : {}),
    ...(options.isMobileDevice !== undefined ? { isMobileDevice: options.isMobileDevice } : {}),
    ...(writableStream ? { writableStream } : {}),
    ...(cleanedAudioBlob ? { cleanedAudioBlob } : {}),
    ...(options.audioTimestampOffsetSec !== undefined
      ? { audioTimestampOffsetSec: options.audioTimestampOffsetSec }
      : {}),
    ...(options.onProgress ? { onProgress: options.onProgress } : {}),
    ...(options.signal ? { signal: options.signal } : {}),
  });

  return {
    ...res,
    ...(usedOpfsOutputFilename ? { opfsOutputFilename: usedOpfsOutputFilename } : {}),
  };
}

export async function runRemuxKillSwitchInWorker(
  blob: Blob,
  options: RemuxClientRunOptions = {}
): Promise<RemuxKillSwitchClientResult> {
  const aacWorkerUrl = resolveSelfHostedAacWorkerUrl();
  configureSelfHostedAacWorkerUrl(aacWorkerUrl);

  const worker = getOrCreateRemuxWorker();
  if (!worker) {
    return runFallbackOnMainThread(blob, options);
  }

  const jobId = nextRemuxJobId++;

  return new Promise<RemuxKillSwitchClientResult>((resolve, reject) => {
    const cleanup = () => {
      worker.removeEventListener('message', onMessage);
      worker.removeEventListener('error', onError);
      options.signal?.removeEventListener('abort', onAbort);
    };

    const onAbort = () => {
      worker.postMessage({ type: 'cancel', jobId } satisfies RemuxWorkerRequest);
    };

    const onMessage = (event: MessageEvent<RemuxWorkerResponse>) => {
      const msg = event.data;
      if (!msg || msg.jobId !== jobId) return;

      if (msg.type === 'progress') {
        options.onProgress?.(msg.fraction);
        return;
      }

      cleanup();
      if (msg.type === 'error') {
        if (msg.isAborted) {
          reject(new DOMException(msg.message, 'AbortError'));
        } else {
          reject(new Error(msg.message));
        }
        return;
      }

      if (msg.type === 'remuxed') {
        resolve({
          outputContainer: msg.outputContainer,
          mimeType: msg.mimeType,
          buffer: msg.buffer,
          bytesWritten: msg.bytesWritten,
          videoPacketsCopied: msg.videoPacketsCopied,
          audioPacketsWritten: msg.audioPacketsWritten,
          videoFirstTimestampSec: msg.videoFirstTimestampSec,
          audioFirstTimestampSec: msg.audioFirstTimestampSec,
          ...(msg.opfsOutputFilename ? { opfsOutputFilename: msg.opfsOutputFilename } : {}),
          inspection: msg.inspection,
        });
      }
    };

    const onError = (err: ErrorEvent) => {
      cleanup();
      sharedRemuxWorker?.terminate();
      sharedRemuxWorker = null;
      reject(new Error(err.message || 'Mediabunny remux worker crashed.'));
    };

    worker.addEventListener('message', onMessage);
    worker.addEventListener('error', onError);
    options.signal?.addEventListener('abort', onAbort, { once: true });

    const request: RemuxWorkerRequest = {
      type: 'remux-killswitch',
      jobId,
      blob,
      aacWorkerUrl,
      ...(options.sourceExtension ? { sourceExtension: options.sourceExtension } : {}),
      ...(options.isMobileDevice !== undefined ? { isMobileDevice: options.isMobileDevice } : {}),
      ...(options.writableStream ? { writableStream: options.writableStream } : {}),
      ...(options.fileHandle ? { fileHandle: options.fileHandle } : {}),
      ...(options.opfsJobId ? { opfsJobId: options.opfsJobId } : {}),
      ...(options.opfsAudioFilename ? { opfsAudioFilename: options.opfsAudioFilename } : {}),
      ...(options.opfsOutputFilename ? { opfsOutputFilename: options.opfsOutputFilename } : {}),
      ...(options.cleanedAudioBlob ? { cleanedAudioBlob: options.cleanedAudioBlob } : {}),
      ...(options.audioTimestampOffsetSec !== undefined
        ? { audioTimestampOffsetSec: options.audioTimestampOffsetSec }
        : {}),
    };

    const transfer: Transferable[] = [];
    if (options.writableStream) {
      transfer.push(options.writableStream as unknown as Transferable);
    }
    worker.postMessage(request, transfer);
  });
}
