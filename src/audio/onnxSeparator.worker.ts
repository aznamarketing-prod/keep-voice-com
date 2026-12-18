/**
 * Dedicated Web Worker for off-main-thread ONNX vocal separation using user-supplied .onnx models.
 * Keeps the browser UI responsive while executing STFT chunking and ONNX Runtime WASM inference.
 */

import * as ort from 'onnxruntime-web/wasm';
import { createHannWindow, fftMixedRadix } from './fft';

const DEFAULT_STFT_4D_SPEC = {
  freqBins: 3072,
  timeFrames: 256,
  hopSize: 1024,
} as const;

const MAX_ONNX_MODEL_BYTES = 512 * 1024 * 1024;
const MAX_WAVEFORM_CHUNK_LEN = 48000 * 30;
const MIN_STFT_FREQ_BINS = 256;
const MAX_STFT_FREQ_BINS = 8192;
const MIN_STFT_TIME_FRAMES = 16;
const MAX_STFT_TIME_FRAMES = 2048;

export interface OnnxWorkerRequest {
  jobId: number;
  leftBuffer: ArrayBuffer;
  rightBuffer: ArrayBuffer;
  sampleRate: number;
  modelId: string;
  /** Null when the worker already has this modelId initialized in activeSession */
  modelBuffer: ArrayBuffer | null;
  ortMjsUrl: string;
  ortWasmUrl: string;
  numThreads: number;
}

export type OnnxWorkerResponse =
  | {
      type: 'log';
      jobId: number;
      message: string;
    }
  | {
      type: 'progress';
      jobId: number;
      fraction: number;
    }
  | {
      type: 'result';
      jobId: number;
      vocalsLeftBuffer: ArrayBuffer;
      vocalsRightBuffer: ArrayBuffer;
      sampleRate: number;
      musicRemovedDb: number;
      processingMs: number;
    }
  | {
      type: 'error';
      jobId: number;
      message: string;
    };

const workerScope = self as unknown as {
  onmessage: ((event: MessageEvent<OnnxWorkerRequest>) => void) | null;
  postMessage: (message: OnnxWorkerResponse, transfer?: Transferable[]) => void;
};

let activeSession: ort.InferenceSession | null = null;
let activeModelId: string | null = null;

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

async function ensureSession(req: OnnxWorkerRequest): Promise<ort.InferenceSession> {
  if (activeSession && activeModelId === req.modelId) {
    return activeSession;
  }
  if (!req.modelBuffer) {
    throw new Error('ONNX model bytes were not provided for session initialization.');
  }

  if (req.modelBuffer.byteLength <= 0 || req.modelBuffer.byteLength > MAX_ONNX_MODEL_BYTES) {
    throw new Error(
      `ONNX model buffer size (${req.modelBuffer.byteLength} bytes) exceeds browser safety limit.`
    );
  }

  ort.env.wasm.wasmPaths = { mjs: req.ortMjsUrl, wasm: req.ortWasmUrl };
  ort.env.wasm.numThreads = Math.max(1, req.numThreads);

  const modelBytes = new Uint8Array(req.modelBuffer);
  const session = await ort.InferenceSession.create(modelBytes, {
    executionProviders: ['wasm'],
    graphOptimizationLevel: 'all',
  });

  activeSession = session;
  activeModelId = req.modelId;
  return session;
}

/**
 * Generic 4D complex STFT chunk runner supporting [batch, 4, F, T] stereo models.
 */
async function runStft4dInference(
  session: ort.InferenceSession,
  inputName: string,
  outputName: string,
  left: Float32Array,
  right: Float32Array,
  freqBins: number,
  timeFrames: number,
  onProgress: (f: number) => void
): Promise<{ vocalsLeft: Float32Array; vocalsRight: Float32Array }> {
  const fftSize = freqBins * 2;
  const hopSize =
    freqBins === DEFAULT_STFT_4D_SPEC.freqBins ? DEFAULT_STFT_4D_SPEC.hopSize : Math.min(1024, Math.floor(fftSize / 4));
  const halfFft = fftSize >> 1;
  const window = createHannWindow(fftSize);
  const total = Math.min(left.length, right.length);

  const vocalsL = new Float32Array(total);
  const vocalsR = new Float32Array(total);
  const weightSum = new Float32Array(total);

  const chunkSamples = timeFrames * hopSize;
  const overlapSamples = total > chunkSamples ? hopSize * 4 : 0;
  const stepSamples = Math.max(hopSize, chunkSamples - overlapSamples);

  const lReal = new Float32Array(fftSize);
  const lImag = new Float32Array(fftSize);
  const rReal = new Float32Array(fftSize);
  const rImag = new Float32Array(fftSize);
  const tensorData = new Float32Array(4 * freqBins * timeFrames);
  const chunkOutL = new Float32Array(chunkSamples);
  const chunkOutR = new Float32Array(chunkSamples);
  const chunkNorm = new Float32Array(chunkSamples);

  for (let base = 0; base < total; base += stepSamples) {
    tensorData.fill(0);

    for (let t = 0; t < timeFrames; t++) {
      const frameCenter = base + t * hopSize;
      const frameStart = frameCenter - halfFft;
      lReal.fill(0);
      lImag.fill(0);
      rReal.fill(0);
      rImag.fill(0);

      for (let i = 0; i < fftSize; i++) {
        const idx = frameStart + i;
        if (idx >= 0 && idx < total) {
          const w = window[i]!;
          lReal[i]! = left[idx]! * w;
          rReal[i]! = right[idx]! * w;
        }
      }

      fftMixedRadix(lReal, lImag, false);
      fftMixedRadix(rReal, rImag, false);

      for (let f = 0; f < freqBins; f++) {
        const idxOffset = f * timeFrames + t;
        tensorData[idxOffset]! = lReal[f]!;
        tensorData[freqBins * timeFrames + idxOffset]! = lImag[f]!;
        tensorData[2 * freqBins * timeFrames + idxOffset]! = rReal[f]!;
        tensorData[3 * freqBins * timeFrames + idxOffset]! = rImag[f]!;
      }
    }

    const feed: Record<string, ort.Tensor> = {
      [inputName]: new ort.Tensor('float32', tensorData, [1, 4, freqBins, timeFrames]),
    };
    const results = await session.run(feed);
    const outTensor = results[outputName];
    if (!outTensor) {
      throw new Error('ONNX model returned no output tensor.');
    }
    const out = outTensor.data as Float32Array;
    if (out.length < 4 * freqBins * timeFrames) {
      throw new Error(
        `ONNX STFT output tensor length (${out.length}) is smaller than expected (${4 * freqBins * timeFrames}).`
      );
    }

    chunkOutL.fill(0);
    chunkOutR.fill(0);
    chunkNorm.fill(0);

    for (let t = 0; t < timeFrames; t++) {
      const localStart = t * hopSize - halfFft;
      lReal.fill(0);
      lImag.fill(0);
      rReal.fill(0);
      rImag.fill(0);

      for (let f = 0; f < freqBins; f++) {
        const idxOffset = f * timeFrames + t;
        lReal[f]! = out[idxOffset]!;
        lImag[f]! = out[freqBins * timeFrames + idxOffset]!;
        rReal[f]! = out[2 * freqBins * timeFrames + idxOffset]!;
        rImag[f]! = out[3 * freqBins * timeFrames + idxOffset]!;
        if (f > 0) {
          const mirror = fftSize - f;
          lReal[mirror]! = lReal[f]!;
          lImag[mirror]! = -lImag[f]!;
          rReal[mirror]! = rReal[f]!;
          rImag[mirror]! = -rImag[f]!;
        }
      }

      fftMixedRadix(lReal, lImag, true);
      fftMixedRadix(rReal, rImag, true);

      for (let i = 0; i < fftSize; i++) {
        const localIdx = localStart + i;
        if (localIdx >= 0 && localIdx < chunkSamples) {
          const w = window[i]!;
          chunkOutL[localIdx]! += lReal[i]! * w;
          chunkOutR[localIdx]! += rReal[i]! * w;
          chunkNorm[localIdx]! += w * w;
        }
      }
    }

    const isFirstChunk = base === 0;
    const isLastChunk = base + chunkSamples >= total;
    const validLen = Math.min(chunkSamples, total - base);

    for (let i = 0; i < validLen; i++) {
      const norm = chunkNorm[i]! > 1e-6 ? chunkNorm[i]! : 1;
      const sampleL = chunkOutL[i]! / norm;
      const sampleR = chunkOutR[i]! / norm;

      let blend = 1.0;
      if (overlapSamples > 0) {
        if (!isFirstChunk && i < overlapSamples) {
          blend = i / overlapSamples;
        } else if (!isLastChunk && i >= chunkSamples - overlapSamples) {
          blend = (chunkSamples - i) / overlapSamples;
        }
      }

      const globalIdx = base + i;
      vocalsL[globalIdx]! += sampleL * blend;
      vocalsR[globalIdx]! += sampleR * blend;
      weightSum[globalIdx]! += blend;
    }

    onProgress(Math.min(0.98, (base + validLen) / Math.max(1, total)));
    if (isLastChunk) break;
  }

  for (let i = 0; i < total; i++) {
    const w = weightSum[i]! > 1e-6 ? weightSum[i]! : 1;
    vocalsL[i]! = clamp(vocalsL[i]! / w, -1, 1);
    vocalsR[i]! = clamp(vocalsR[i]! / w, -1, 1);
  }

  return { vocalsLeft: vocalsL, vocalsRight: vocalsR };
}

workerScope.onmessage = async (event: MessageEvent<OnnxWorkerRequest>) => {
  const req = event.data;
  const startTime = performance.now();

  const postLog = (message: string) => {
    workerScope.postMessage({ type: 'log', jobId: req.jobId, message });
  };

  try {
    const left = new Float32Array(req.leftBuffer);
    const right = new Float32Array(req.rightBuffer);
    const total = Math.min(left.length, right.length);

    postLog(`Initializing ONNX Worker session for "${req.modelId}" (threads=${req.numThreads})...`);
    const session = await ensureSession(req);
    const inputName = session.inputNames[0];
    const outputName = session.outputNames[0];
    if (!inputName || !outputName) {
      throw new Error('The ONNX model must expose an input and output tensor.');
    }

    const meta = session.inputMetadata as unknown as Record<
      string,
      { dimensions?: (number | string)[] }
    >;
    const dims = meta?.[inputName]?.dimensions ?? [];
    postLog(
      `ONNX Worker ready. Input "${inputName}" shape=[${dims.join(', ')}], Output "${outputName}".`
    );

    let vocalsLeft: Float32Array;
    let vocalsRight: Float32Array;

    if (dims.length === 3 && (dims[1] === 2 || dims[1] === 'channels')) {
      const chunkLen = typeof dims[2] === 'number' && dims[2] > 0 ? dims[2] : 44100 * 4;
      if (!Number.isInteger(chunkLen) || chunkLen < 1024 || chunkLen > MAX_WAVEFORM_CHUNK_LEN) {
        throw new Error(
          `ONNX 3D waveform chunk length (${String(dims[2])}) is outside safe bounds [1024..${MAX_WAVEFORM_CHUNK_LEN}].`
        );
      }
      vocalsLeft = new Float32Array(total);
      vocalsRight = new Float32Array(total);
      const tensorData = new Float32Array(2 * chunkLen);

      for (let offset = 0; offset < total; offset += chunkLen) {
        const len = Math.min(chunkLen, total - offset);
        tensorData.fill(0);
        for (let i = 0; i < len; i++) {
          tensorData[i]! = left[offset + i]!;
          tensorData[chunkLen + i]! = right[offset + i]!;
        }
        const feed: Record<string, ort.Tensor> = {
          [inputName]: new ort.Tensor('float32', tensorData, [1, 2, chunkLen]),
        };
        const results = await session.run(feed);
        const outTensor = results[outputName];
        if (!outTensor) throw new Error('The model returned no output tensor.');
        const outData = outTensor.data as Float32Array;
        if (outData.length < chunkLen) {
          throw new Error(
            `ONNX output tensor length (${outData.length}) is smaller than expected chunk length (${chunkLen}).`
          );
        }
        const hasStereoOut = outData.length >= 2 * chunkLen;
        for (let i = 0; i < len; i++) {
          vocalsLeft[offset + i]! = clamp(outData[i]!, -1, 1);
          vocalsRight[offset + i]! = clamp(hasStereoOut ? outData[chunkLen + i]! : outData[i]!, -1, 1);
        }
        workerScope.postMessage({
          type: 'progress',
          jobId: req.jobId,
          fraction: Math.min(0.98, (offset + len) / Math.max(1, total)),
        });
      }
    } else if (dims.length === 4 && dims[1] === 4) {
      const freqBins = typeof dims[2] === 'number' && dims[2] > 0 ? dims[2] : DEFAULT_STFT_4D_SPEC.freqBins;
      const timeFrames = typeof dims[3] === 'number' && dims[3] > 0 ? dims[3] : DEFAULT_STFT_4D_SPEC.timeFrames;
      if (
        !Number.isInteger(freqBins) ||
        freqBins < MIN_STFT_FREQ_BINS ||
        freqBins > MAX_STFT_FREQ_BINS ||
        !Number.isInteger(timeFrames) ||
        timeFrames < MIN_STFT_TIME_FRAMES ||
        timeFrames > MAX_STFT_TIME_FRAMES
      ) {
        throw new Error(
          `ONNX STFT dimensions [${freqBins}, ${timeFrames}] are outside safe bounds.`
        );
      }
      const stftRes = await runStft4dInference(
        session,
        inputName,
        outputName,
        left,
        right,
        freqBins,
        timeFrames,
        (fraction) => {
          workerScope.postMessage({ type: 'progress', jobId: req.jobId, fraction });
        }
      );
      vocalsLeft = stftRes.vocalsLeft;
      vocalsRight = stftRes.vocalsRight;
    } else {
      throw new Error(
        `ONNX model input shape [${dims.join(', ')}] does not match [1,2,N] or 4D STFT [1,4,F,T].`
      );
    }

    let origEnergy = 0;
    let vocalEnergy = 0;
    for (let i = 0; i < total; i++) {
      origEnergy += left[i]! * left[i]! + right[i]! * right[i]!;
      vocalEnergy += vocalsLeft[i]! * vocalsLeft[i]! + vocalsRight[i]! * vocalsRight[i]!;
    }
    const musicRemovedDb =
      origEnergy > 1e-9 && vocalEnergy > 1e-9
        ? Math.max(0, Number((10 * Math.log10(origEnergy / vocalEnergy)).toFixed(1)))
        : 0;

    workerScope.postMessage({ type: 'progress', jobId: req.jobId, fraction: 1 });

    const lBuf = vocalsLeft.buffer as ArrayBuffer;
    const rBuf = vocalsRight.buffer as ArrayBuffer;
    workerScope.postMessage(
      {
        type: 'result',
        jobId: req.jobId,
        vocalsLeftBuffer: lBuf,
        vocalsRightBuffer: rBuf,
        sampleRate: req.sampleRate,
        musicRemovedDb,
        processingMs: Math.max(1, Math.round(performance.now() - startTime)),
      },
      [lBuf, rBuf]
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    workerScope.postMessage({ type: 'error', jobId: req.jobId, message });
  }
};
