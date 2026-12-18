/**
 * Phase 1 Dedicated Web Worker for Mediabunny Container Inspection & Stream-Copy Remuxing.
 *
 * Isolates BlobSource packet pumping, chunked StreamTarget / BufferTarget writes,
 * and self-hosted @mediabunny/aac-encoder configuration off the main UI thread.
 */

import type { StreamTargetChunk } from 'mediabunny';
import {
  createDeferredFileHandleWritable,
  createOpfsChunkWritable,
  getOrCreateOpfsJobDir,
} from '../storage/opfsJobStore';
import { configureSelfHostedAacWorkerUrl } from './mediabunnyAacConfig';
import {
  inspectMediaBlob,
  runMediabunnyRemuxKillSwitch,
  type MediaRemuxInspection,
} from './mediabunnyRemuxEngine';
import type { SingleFileOutputContainer } from './singleFileRouter';

export type RemuxWorkerRequest =
  | {
      type: 'inspect';
      jobId: number;
      blob: Blob;
      sourceExtension?: string;
      canEncodeWebMOpus?: boolean;
    }
  | {
      type: 'remux-killswitch';
      jobId: number;
      blob: Blob;
      sourceExtension?: string;
      isMobileDevice?: boolean;
      writableStream?: WritableStream<StreamTargetChunk>;
      /** Chromium handle picked upfront; writable opened only right here when Pass 2 begins. */
      fileHandle?: FileSystemFileHandle;
      /** OPFS staging job directory name inside /keep-voice-jobs/. */
      opfsJobId?: string;
      /** Cleaned Pass 1 encoded audio filename inside opfsJobId. */
      opfsAudioFilename?: string;
      /** Final OPFS video filename written via worker SyncAccessHandle inside opfsJobId. */
      opfsOutputFilename?: string;
      /** Optional direct Blob if not staged in OPFS. */
      cleanedAudioBlob?: Blob;
      audioTimestampOffsetSec?: number;
      aacWorkerUrl?: string;
    }
  | {
      type: 'cancel';
      jobId: number;
    };

export type RemuxWorkerResponse =
  | {
      type: 'progress';
      jobId: number;
      fraction: number;
    }
  | {
      type: 'inspected';
      jobId: number;
      inspection: MediaRemuxInspection;
    }
  | {
      type: 'remuxed';
      jobId: number;
      outputContainer: SingleFileOutputContainer;
      mimeType: string;
      buffer: ArrayBuffer | null;
      bytesWritten: number;
      videoPacketsCopied: number;
      audioPacketsWritten: number;
      videoFirstTimestampSec: number;
      audioFirstTimestampSec: number;
      opfsOutputFilename?: string;
      inspection: MediaRemuxInspection;
    }
  | {
      type: 'error';
      jobId: number;
      message: string;
      isAborted?: boolean;
    };

const activeControllers = new Map<number, AbortController>();

const workerScope = self as unknown as {
  onmessage: ((event: MessageEvent<RemuxWorkerRequest>) => void) | null;
  postMessage: (message: RemuxWorkerResponse, transfer?: Transferable[]) => void;
};

workerScope.onmessage = (event: MessageEvent<RemuxWorkerRequest>) => {
  const req = event.data;

  if (req.type === 'cancel') {
    const controller = activeControllers.get(req.jobId);
    controller?.abort();
    activeControllers.delete(req.jobId);
    return;
  }

  if (req.type === 'inspect') {
    void (async () => {
      try {
        const inspection = await inspectMediaBlob(req.blob, {
          ...(req.sourceExtension ? { sourceExtension: req.sourceExtension } : {}),
          ...(req.canEncodeWebMOpus !== undefined
            ? { canEncodeWebMOpus: req.canEncodeWebMOpus }
            : {}),
        });
        workerScope.postMessage({
          type: 'inspected',
          jobId: req.jobId,
          inspection,
        });
      } catch (err) {
        workerScope.postMessage({
          type: 'error',
          jobId: req.jobId,
          message: err instanceof Error ? err.message : String(err),
        });
      }
    })();
    return;
  }

  if (req.type === 'remux-killswitch') {
    const controller = new AbortController();
    activeControllers.set(req.jobId, controller);

    if (req.aacWorkerUrl) {
      configureSelfHostedAacWorkerUrl(req.aacWorkerUrl);
    } else {
      configureSelfHostedAacWorkerUrl();
    }

    void (async () => {
      let resolvedWritable: WritableStream<StreamTargetChunk> | undefined = req.writableStream;
      let resolvedCleanedAudio: Blob | undefined = req.cleanedAudioBlob;
      let usedOpfsOutputFilename: string | undefined;

      try {
        if (req.opfsJobId) {
          const jobDir = await getOrCreateOpfsJobDir(req.opfsJobId);
          if (jobDir) {
            if (!resolvedCleanedAudio && req.opfsAudioFilename) {
              const audioHandle = await jobDir.getFileHandle(req.opfsAudioFilename);
              resolvedCleanedAudio = await audioHandle.getFile();
            }
            if (!resolvedWritable && !req.fileHandle && req.opfsOutputFilename) {
              const outHandle = await jobDir.getFileHandle(req.opfsOutputFilename, { create: true });
              resolvedWritable = await createOpfsChunkWritable(outHandle);
              usedOpfsOutputFilename = req.opfsOutputFilename;
            }
          }
        }

        if (!resolvedWritable && req.fileHandle) {
          // Deferred until Pass 2 starts so a Pass 1 failure leaves zero dangling .crswap files.
          resolvedWritable = await createDeferredFileHandleWritable(req.fileHandle);
        }

        const result = await runMediabunnyRemuxKillSwitch(req.blob, {
          ...(req.sourceExtension ? { sourceExtension: req.sourceExtension } : {}),
          ...(req.isMobileDevice !== undefined ? { isMobileDevice: req.isMobileDevice } : {}),
          ...(resolvedWritable ? { writableStream: resolvedWritable } : {}),
          ...(resolvedCleanedAudio ? { cleanedAudioBlob: resolvedCleanedAudio } : {}),
          ...(req.audioTimestampOffsetSec !== undefined
            ? { audioTimestampOffsetSec: req.audioTimestampOffsetSec }
            : {}),
          signal: controller.signal,
          onProgress: (fraction) => {
            workerScope.postMessage({
              type: 'progress',
              jobId: req.jobId,
              fraction,
            });
          },
        });

        const transfer: Transferable[] = [];
        if (result.buffer) {
          transfer.push(result.buffer);
        }

        workerScope.postMessage(
          {
            type: 'remuxed',
            jobId: req.jobId,
            outputContainer: result.outputContainer,
            mimeType: result.mimeType,
            buffer: result.buffer,
            bytesWritten: result.bytesWritten,
            videoPacketsCopied: result.videoPacketsCopied,
            audioPacketsWritten: result.audioPacketsWritten,
            videoFirstTimestampSec: result.videoFirstTimestampSec,
            audioFirstTimestampSec: result.audioFirstTimestampSec,
            ...(usedOpfsOutputFilename ? { opfsOutputFilename: usedOpfsOutputFilename } : {}),
            inspection: result.inspection,
          },
          transfer
        );
      } catch (err) {
        const isAborted = err instanceof DOMException && err.name === 'AbortError';
        workerScope.postMessage({
          type: 'error',
          jobId: req.jobId,
          message: err instanceof Error ? err.message : String(err),
          isAborted,
        });
      } finally {
        activeControllers.delete(req.jobId);
      }
    })();
  }
};
