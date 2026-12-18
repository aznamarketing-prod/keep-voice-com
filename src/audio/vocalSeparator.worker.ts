/**
 * Dedicated Web Worker for off-main-thread vocal separation & 16-bit WAV encoding.
 * Prevents "Page Unresponsive" browser hangs during multi-minute audio separation.
 */

import {
  separateVocalsDsp,
  type SeparationCalibration,
  type SeparationOptions,
} from './vocalSeparator';
import { computeWaveformPeaks, encodeWav16BitStereo } from './wavCodec';

export interface WorkerSeparateRequest {
  jobId: number;
  leftBuffer: ArrayBuffer;
  rightBuffer: ArrayBuffer;
  sampleRate: number;
  channels: number;
  outputFormat?: 'wav' | 'pcm';
  options: Omit<SeparationOptions, 'onProgress'>;
}

export type WorkerSeparateResponse =
  | {
      type: 'progress';
      jobId: number;
      fraction: number;
    }
  | {
      type: 'result';
      jobId: number;
      vocalsWavBuffer?: ArrayBuffer;
      vocalsPcmBuffer?: ArrayBuffer;
      waveformVocals: number[];
      sampleRate: number;
      musicRemovedDb: number;
      processingMs: number;
      calibration: SeparationCalibration;
    }
  | {
      type: 'error';
      jobId: number;
      message: string;
    };

const workerScope = self as unknown as {
  onmessage: ((event: MessageEvent<WorkerSeparateRequest>) => void) | null;
  postMessage: (message: WorkerSeparateResponse, transfer?: Transferable[]) => void;
};

workerScope.onmessage = (event: MessageEvent<WorkerSeparateRequest>) => {
  const { jobId, leftBuffer, rightBuffer, sampleRate, channels, outputFormat = 'wav', options } =
    event.data;

  try {
    const left = new Float32Array(leftBuffer);
    const right = new Float32Array(rightBuffer);

    const sep = separateVocalsDsp(
      { left, right, sampleRate, channels },
      {
        ...options,
        includeMusicStem: false,
        onProgress: (fraction) => {
          const msg: WorkerSeparateResponse = { type: 'progress', jobId, fraction };
          workerScope.postMessage(msg);
        },
      }
    );

    const waveformVocals = computeWaveformPeaks(sep.vocalsLeft, sep.vocalsRight, 88);

    if (outputFormat === 'pcm') {
      const pcmBuf = sep.vocalsLeft.buffer as ArrayBuffer;
      const resultMsg: WorkerSeparateResponse = {
        type: 'result',
        jobId,
        vocalsPcmBuffer: pcmBuf,
        waveformVocals,
        sampleRate: sep.sampleRate,
        musicRemovedDb: sep.musicRemovedDb,
        processingMs: sep.processingMs,
        calibration: sep.calibration,
      };
      workerScope.postMessage(resultMsg, [pcmBuf]);
      return;
    }

    const vocalsWav = encodeWav16BitStereo(sep.vocalsLeft, sep.vocalsRight, sep.sampleRate);
    const vBuf = vocalsWav.buffer as ArrayBuffer;

    const resultMsg: WorkerSeparateResponse = {
      type: 'result',
      jobId,
      vocalsWavBuffer: vBuf,
      waveformVocals,
      sampleRate: sep.sampleRate,
      musicRemovedDb: sep.musicRemovedDb,
      processingMs: sep.processingMs,
      calibration: sep.calibration,
    };

    workerScope.postMessage(resultMsg, [vBuf]);
  } catch (err) {
    const errMsg: WorkerSeparateResponse = {
      type: 'error',
      jobId,
      message: err instanceof Error ? `${err.name}: ${err.message}` : String(err),
    };
    workerScope.postMessage(errMsg);
  }
};
