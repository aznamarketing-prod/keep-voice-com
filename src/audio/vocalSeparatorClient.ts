/**
 * Client-side wrapper that runs vocal separation & WAV encoding in a Web Worker
 * so the browser tab never triggers "Page Unresponsive", with a safe async fallback.
 */

import {
  separateVocalsDsp,
  type SeparationCalibration,
  type SeparationOptions,
} from './vocalSeparator';
import type { WorkerSeparateRequest, WorkerSeparateResponse } from './vocalSeparator.worker';
import { computeWaveformPeaks, encodeWav16BitStereo, type StereoPcmData } from './wavCodec';

export interface WorkerSeparationOutput {
  vocalsWavBytes: Uint8Array;
  waveformVocals: number[];
  sampleRate: number;
  musicRemovedDb: number;
  processingMs: number;
  ranInWorker: boolean;
  calibration: SeparationCalibration;
}

export interface WorkerPcmSeparationOutput {
  vocalsLeft: Float32Array;
  vocalsRight: Float32Array;
  waveformVocals: number[];
  sampleRate: number;
  musicRemovedDb: number;
  processingMs: number;
  ranInWorker: boolean;
  calibration: SeparationCalibration;
}

/** Thrown when the audio worker died after taking ownership of the input buffers (almost always memory). */
export class WorkerOomError extends Error {
  readonly code = 'WORKER_OOM';
  constructor(message: string) {
    super(message);
    this.name = 'WorkerOomError';
  }
}

let sharedWorker: Worker | null = null;
let nextJobId = 1;

function getOrCreateWorker(): Worker | null {
  if (typeof Worker === 'undefined') return null;
  try {
    if (!sharedWorker) {
      sharedWorker = new Worker(new URL('./vocalSeparator.worker.ts', import.meta.url), {
        type: 'module',
      });
    }
    return sharedWorker;
  } catch {
    return null;
  }
}

export async function separateVocalsInWorker(
  pcm: StereoPcmData,
  options: Partial<SeparationOptions> = {},
  transferInputBuffers = false
): Promise<WorkerSeparationOutput> {
  const res = await dispatchSeparationWorker(pcm, options, transferInputBuffers, 'wav');
  if (!res.vocalsWavBytes) {
    throw new Error('Audio worker returned WAV mode without WAV buffer.');
  }
  return {
    vocalsWavBytes: res.vocalsWavBytes,
    waveformVocals: res.waveformVocals,
    sampleRate: res.sampleRate,
    musicRemovedDb: res.musicRemovedDb,
    processingMs: res.processingMs,
    ranInWorker: res.ranInWorker,
    calibration: res.calibration,
  };
}

export async function separateVocalsPcmInWorker(
  pcm: StereoPcmData,
  options: Partial<SeparationOptions> = {},
  transferInputBuffers = false
): Promise<WorkerPcmSeparationOutput> {
  const res = await dispatchSeparationWorker(pcm, options, transferInputBuffers, 'pcm');
  if (!res.vocalsLeft) {
    throw new Error('Audio worker returned PCM mode without PCM buffer.');
  }
  return {
    vocalsLeft: res.vocalsLeft,
    vocalsRight: res.vocalsLeft,
    waveformVocals: res.waveformVocals,
    sampleRate: res.sampleRate,
    musicRemovedDb: res.musicRemovedDb,
    processingMs: res.processingMs,
    ranInWorker: res.ranInWorker,
    calibration: res.calibration,
  };
}

async function dispatchSeparationWorker(
  pcm: StereoPcmData,
  options: Partial<SeparationOptions>,
  transferInputBuffers: boolean,
  outputFormat: 'wav' | 'pcm'
): Promise<{
  vocalsWavBytes?: Uint8Array;
  vocalsLeft?: Float32Array;
  waveformVocals: number[];
  sampleRate: number;
  musicRemovedDb: number;
  processingMs: number;
  ranInWorker: boolean;
  calibration: SeparationCalibration;
}> {
  const cleanOpts: Omit<SeparationOptions, 'onProgress'> = {
    suppressionStrength: options.suppressionStrength ?? 0.94,
    voiceClarity: options.voiceClarity ?? 0.88,
    parallelMusicRemoval: options.parallelMusicRemoval ?? 0.9,
    noiseGate: options.noiseGate ?? 0.85,
    includeMusicStem: false,
    soundProfile: options.soundProfile ?? 'voice',
    cleanupMode: options.cleanupMode ?? 'music',
    ...(options.globalReference ? { globalReference: options.globalReference } : {}),
  };

  const worker = getOrCreateWorker();
  if (!worker) {
    return runFallbackOnMainThread(pcm, cleanOpts, outputFormat, options.onProgress);
  }

  if (pcm.left.buffer.byteLength === 0 || pcm.right.buffer.byteLength === 0) {
    throw new Error('Input audio buffer was detached before worker separation.');
  }

  const jobId = nextJobId++;
  // Captured before postMessage: transferred buffers read as length 0 afterwards.
  const originalLength = Math.min(pcm.left.length, pcm.right.length);
  const leftArr =
    transferInputBuffers && pcm.left.byteOffset === 0 && pcm.left.byteLength === pcm.left.buffer.byteLength
      ? pcm.left
      : new Float32Array(pcm.left);
  const leftBuf = leftArr.buffer as ArrayBuffer;

  const rightArr =
    transferInputBuffers &&
    pcm.right.byteOffset === 0 &&
    pcm.right.byteLength === pcm.right.buffer.byteLength &&
    pcm.right.buffer !== leftBuf
      ? pcm.right
      : new Float32Array(pcm.right);
  const rightBuf = rightArr.buffer as ArrayBuffer;

  return new Promise((resolve, reject) => {
    const cleanup = () => {
      worker.removeEventListener('message', onMessage);
      worker.removeEventListener('error', onError);
    };

    const onMessage = (event: MessageEvent<WorkerSeparateResponse>) => {
      const msg = event.data;
      if (!msg || msg.jobId !== jobId) return;

      if (msg.type === 'progress') {
        options.onProgress?.(msg.fraction);
        return;
      }

      cleanup();
      if (msg.type === 'error') {
        reject(new Error(msg.message));
        return;
      }

      resolve({
        ...(msg.vocalsWavBuffer ? { vocalsWavBytes: new Uint8Array(msg.vocalsWavBuffer) } : {}),
        ...(msg.vocalsPcmBuffer ? { vocalsLeft: new Float32Array(msg.vocalsPcmBuffer) } : {}),
        waveformVocals: msg.waveformVocals,
        sampleRate: msg.sampleRate,
        musicRemovedDb: msg.musicRemovedDb,
        processingMs: msg.processingMs,
        ranInWorker: true,
        calibration: msg.calibration,
      });
    };

    const onError = (err: ErrorEvent) => {
      cleanup();
      sharedWorker?.terminate();
      sharedWorker = null;
      const inputDetached =
        originalLength > 0 && Math.min(pcm.left.length, pcm.right.length) === 0;
      if (inputDetached) {
        reject(
          new WorkerOomError(
            `Audio worker ran out of memory (allocation failed)${err.message ? `: ${err.message}` : ''}`
          )
        );
        return;
      }
      runFallbackOnMainThread(pcm, cleanOpts, outputFormat, options.onProgress)
        .then(resolve)
        .catch(() => reject(new Error(err.message || 'Audio worker failed')));
    };

    worker.addEventListener('message', onMessage);
    worker.addEventListener('error', onError);

    const request: WorkerSeparateRequest = {
      jobId,
      leftBuffer: leftBuf,
      rightBuffer: rightBuf,
      sampleRate: pcm.sampleRate,
      channels: pcm.channels,
      outputFormat,
      options: cleanOpts,
    };

    worker.postMessage(request, [leftBuf, rightBuf]);
  });
}

async function runFallbackOnMainThread(
  pcm: StereoPcmData,
  options: Omit<SeparationOptions, 'onProgress'>,
  outputFormat: 'wav' | 'pcm',
  onProgress?: (f: number) => void
): Promise<{
  vocalsWavBytes?: Uint8Array;
  vocalsLeft?: Float32Array;
  waveformVocals: number[];
  sampleRate: number;
  musicRemovedDb: number;
  processingMs: number;
  ranInWorker: boolean;
  calibration: SeparationCalibration;
}> {
  await new Promise((r) => setTimeout(r, 0));
  const sep = separateVocalsDsp(pcm, {
    ...options,
    includeMusicStem: false,
    ...(onProgress ? { onProgress } : {}),
  });
  await new Promise((r) => setTimeout(r, 0));
  const waveformVocals = computeWaveformPeaks(sep.vocalsLeft, sep.vocalsRight, 88);
  if (outputFormat === 'pcm') {
    return {
      vocalsLeft: sep.vocalsLeft,
      waveformVocals,
      sampleRate: sep.sampleRate,
      musicRemovedDb: sep.musicRemovedDb,
      processingMs: sep.processingMs,
      ranInWorker: false,
      calibration: sep.calibration,
    };
  }
  const vocalsWavBytes = encodeWav16BitStereo(sep.vocalsLeft, sep.vocalsRight, sep.sampleRate);
  return {
    vocalsWavBytes,
    waveformVocals,
    sampleRate: sep.sampleRate,
    musicRemovedDb: sep.musicRemovedDb,
    processingMs: sep.processingMs,
    ranInWorker: false,
    calibration: sep.calibration,
  };
}
