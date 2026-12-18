/**
 * Local ONNX Runtime Web neural separation adapter for user-supplied .onnx models.
 * Supports 3D waveform ([1, 2, N]) and 4D complex STFT ([1, 4, F, T]) tensors
 * off the main thread inside a dedicated Web Worker, falling back cleanly
 * to the Built-in Studio DSP Worker if neural inference cannot initialize.
 */

import * as ort from 'onnxruntime-web/wasm';
import { loadEngineBlobUrl } from './engineAssets';
import { createHannWindow, fftMixedRadix } from './fft';
import type { OnnxWorkerRequest, OnnxWorkerResponse } from './onnxSeparator.worker';
import { separateVocalsInWorker } from './vocalSeparatorClient';
import { decodeWavPcm, type StereoPcmData } from './wavCodec';
import type { CleanupMode, SeparationCalibration, SeparationResult, SoundProfile } from './vocalSeparator';

const DEFAULT_STFT_4D_SPEC = {
  freqBins: 3072,
  timeFrames: 256,
  hopSize: 1024,
} as const;

export const MAX_ONNX_MODEL_BYTES = 512 * 1024 * 1024;
const MAX_WAVEFORM_CHUNK_LEN = 48000 * 30;
const MIN_STFT_FREQ_BINS = 256;
const MAX_STFT_FREQ_BINS = 8192;
const MIN_STFT_TIME_FRAMES = 16;
const MAX_STFT_TIME_FRAMES = 2048;

export function validateOnnxModelBytes(modelBytes: Uint8Array): void {
  if (!modelBytes || modelBytes.byteLength <= 0) {
    throw new Error('ONNX model file is empty.');
  }
  if (modelBytes.byteLength > MAX_ONNX_MODEL_BYTES) {
    throw new Error(
      `ONNX model size (${modelBytes.byteLength} bytes) exceeds 512 MiB browser safety limit.`
    );
  }
}

export type ValidatedOnnxInputSpec =
  | { kind: 'waveform3d'; chunkLen: number }
  | { kind: 'stft4d'; freqBins: number; timeFrames: number };

export function validateOnnxInputDimensions(
  dims: readonly (number | string)[]
): ValidatedOnnxInputSpec {
  if (dims.length === 3 && (dims[1] === 2 || dims[1] === 'channels')) {
    const rawLen = dims[2];
    const chunkLen = typeof rawLen === 'number' && rawLen > 0 ? rawLen : 44100 * 4;
    if (!Number.isInteger(chunkLen) || chunkLen < 1024 || chunkLen > MAX_WAVEFORM_CHUNK_LEN) {
      throw new Error(
        `ONNX 3D waveform length (${String(rawLen)}) is outside safe bounds [1024..${MAX_WAVEFORM_CHUNK_LEN}].`
      );
    }
    return { kind: 'waveform3d', chunkLen };
  }

  if (dims.length === 4 && dims[1] === 4) {
    const rawBins = dims[2];
    const rawFrames = dims[3];
    const freqBins =
      typeof rawBins === 'number' && rawBins > 0 ? rawBins : DEFAULT_STFT_4D_SPEC.freqBins;
    const timeFrames =
      typeof rawFrames === 'number' && rawFrames > 0 ? rawFrames : DEFAULT_STFT_4D_SPEC.timeFrames;
    if (
      !Number.isInteger(freqBins) ||
      freqBins < MIN_STFT_FREQ_BINS ||
      freqBins > MAX_STFT_FREQ_BINS
    ) {
      throw new Error(
        `ONNX STFT freqBins (${String(rawBins)}) is outside safe bounds [${MIN_STFT_FREQ_BINS}..${MAX_STFT_FREQ_BINS}].`
      );
    }
    if (
      !Number.isInteger(timeFrames) ||
      timeFrames < MIN_STFT_TIME_FRAMES ||
      timeFrames > MAX_STFT_TIME_FRAMES
    ) {
      throw new Error(
        `ONNX STFT timeFrames (${String(rawFrames)}) is outside safe bounds [${MIN_STFT_TIME_FRAMES}..${MAX_STFT_TIME_FRAMES}].`
      );
    }
    return { kind: 'stft4d', freqBins, timeFrames };
  }

  throw new Error(
    `ONNX model input shape [${dims.join(', ')}] does not match supported [1,2,N] or 4D STFT [1,4,F,T] tensors.`
  );
}

export interface HardwareCapabilities {
  webgpu: boolean;
  simdWasm: boolean;
  threads: number;
  deviceLabel: string;
}

export function detectBrowserHardware(): HardwareCapabilities {
  const hasWebGpu = typeof navigator !== 'undefined' && 'gpu' in navigator;
  const crossIsolated = typeof crossOriginIsolated !== 'undefined' && crossOriginIsolated;
  const cores =
    typeof navigator !== 'undefined' && navigator.hardwareConcurrency
      ? navigator.hardwareConcurrency
      : 4;
  const threads = crossIsolated ? Math.min(8, cores) : 1;

  const deviceLabel = hasWebGpu
    ? 'WebGPU + WASM SIMD (Local)'
    : crossIsolated
      ? `Multi-threaded WASM (${threads} threads)`
      : 'Browser WASM SIMD (Local)';

  return {
    webgpu: hasWebGpu,
    simdWasm: typeof WebAssembly !== 'undefined',
    threads,
    deviceLabel,
  };
}

export interface OnnxModelInspect {
  inputNames: readonly string[];
  outputNames: readonly string[];
  executionProvider: string;
}

let activeSession: ort.InferenceSession | null = null;
let activeModelId: string | null = null;

let onnxWorker: Worker | null = null;
let onnxWorkerModelId: string | null = null;
let nextOnnxJobId = 1;
let cachedOrtUrls: { mjsUrl: string; wasmUrl: string } | null = null;

async function getOrtEngineUrls(onLog?: (line: string) => void): Promise<{ mjsUrl: string; wasmUrl: string }> {
  if (cachedOrtUrls) return cachedOrtUrls;
  const [mjsAsset, wasmAsset] = await Promise.all([
    loadEngineBlobUrl('ortWasmMjs', onLog),
    loadEngineBlobUrl('ortWasmBin', onLog),
  ]);
  cachedOrtUrls = { mjsUrl: mjsAsset.blobUrl, wasmUrl: wasmAsset.blobUrl };
  return cachedOrtUrls;
}

function getOrCreateOnnxWorker(): Worker {
  if (!onnxWorker) {
    onnxWorker = new Worker(new URL('./onnxSeparator.worker.ts', import.meta.url), {
      type: 'module',
    });
    onnxWorkerModelId = null;
  }
  return onnxWorker;
}

export function terminateOnnxWorker(): void {
  if (onnxWorker) {
    onnxWorker.terminate();
    onnxWorker = null;
    onnxWorkerModelId = null;
  }
}

export async function loadOnnxModelSession(
  modelId: string,
  modelBytes: Uint8Array
): Promise<OnnxModelInspect> {
  validateOnnxModelBytes(modelBytes);
  const hw = detectBrowserHardware();
  const ortUrls = await getOrtEngineUrls();
  ort.env.wasm.wasmPaths = { mjs: ortUrls.mjsUrl, wasm: ortUrls.wasmUrl };
  ort.env.wasm.numThreads = hw.threads;

  if (activeSession && activeModelId === modelId) {
    return {
      inputNames: activeSession.inputNames,
      outputNames: activeSession.outputNames,
      executionProvider: 'wasm',
    };
  }

  const session = await ort.InferenceSession.create(modelBytes, {
    executionProviders: ['wasm'],
    graphOptimizationLevel: 'all',
  });

  activeSession = session;
  activeModelId = modelId;

  return {
    inputNames: session.inputNames,
    outputNames: session.outputNames,
    executionProvider: 'wasm',
  };
}

async function runOnnxInWorker(
  input: StereoPcmData,
  modelId: string,
  modelBytes: Uint8Array,
  onLog: (line: string) => void,
  onProgress: (fraction: number) => void
): Promise<SeparationResult & { usedNeuralModel: boolean }> {
  validateOnnxModelBytes(modelBytes);
  const hw = detectBrowserHardware();
  const ortUrls = await getOrtEngineUrls(onLog);
  const worker = getOrCreateOnnxWorker();
  const jobId = nextOnnxJobId++;

  const leftCopy = new Float32Array(input.left);
  const rightCopy = new Float32Array(input.right);
  const transferList: Transferable[] = [leftCopy.buffer, rightCopy.buffer];

  let modelBuffer: ArrayBuffer | null = null;
  if (onnxWorkerModelId !== modelId) {
    const modelCopy = modelBytes.slice();
    modelBuffer = modelCopy.buffer;
    transferList.push(modelBuffer);
  }

  return new Promise((resolve, reject) => {
    const cleanup = () => {
      worker.removeEventListener('message', handleMessage);
      worker.removeEventListener('error', handleError);
    };

    const handleMessage = (event: MessageEvent<OnnxWorkerResponse>) => {
      const data = event.data;
      if (!data || data.jobId !== jobId) return;

      if (data.type === 'log') {
        onLog(data.message);
        return;
      }
      if (data.type === 'progress') {
        onProgress(data.fraction);
        return;
      }
      if (data.type === 'result') {
        cleanup();
        onnxWorkerModelId = modelId;
        resolve({
          vocalsLeft: new Float32Array(data.vocalsLeftBuffer),
          vocalsRight: new Float32Array(data.vocalsRightBuffer),
          musicLeft: new Float32Array(0),
          musicRight: new Float32Array(0),
          sampleRate: data.sampleRate,
          musicRemovedDb: data.musicRemovedDb,
          processingMs: data.processingMs,
          calibration: {
            rawSpeechRef: 0,
            postSpeechRef: 0,
            musicFloor: new Float32Array(0),
          },
          usedNeuralModel: true,
        });
        return;
      }
      if (data.type === 'error') {
        cleanup();
        reject(new Error(data.message));
      }
    };

    const handleError = (err: ErrorEvent) => {
      cleanup();
      terminateOnnxWorker();
      reject(new Error(err.message || 'ONNX Web Worker crashed during neural inference.'));
    };

    worker.addEventListener('message', handleMessage);
    worker.addEventListener('error', handleError);

    const request: OnnxWorkerRequest = {
      jobId,
      leftBuffer: leftCopy.buffer,
      rightBuffer: rightCopy.buffer,
      sampleRate: input.sampleRate,
      modelId,
      modelBuffer,
      ortMjsUrl: ortUrls.mjsUrl,
      ortWasmUrl: ortUrls.wasmUrl,
      numThreads: hw.threads,
    };

    worker.postMessage(request, transferList);
  });
}

export async function separateVocalsWithOnnxOrDsp(
  input: StereoPcmData,
  modelId: string,
  modelBytes: Uint8Array,
  suppressionStrength: number,
  voiceClarity: number,
  parallelMusicRemoval: number,
  noiseGate: number,
  onLog: (line: string) => void,
  onProgress: (fraction: number) => void,
  soundProfile: SoundProfile = 'voice',
  globalReference?: SeparationCalibration,
  cleanupMode: CleanupMode = 'music'
): Promise<SeparationResult & { usedNeuralModel: boolean }> {
  const startTime = performance.now();
  try {
    if (typeof Worker !== 'undefined') {
      return await runOnnxInWorker(input, modelId, modelBytes, onLog, onProgress);
    }

    onLog(`Initializing ONNX Runtime Web session for model "${modelId}"...`);
    const inspect = await loadOnnxModelSession(modelId, modelBytes);
    onLog(
      `Loaded ONNX graph (${inspect.executionProvider}). Inputs: [${inspect.inputNames.join(', ')}], Outputs: [${inspect.outputNames.join(', ')}].`
    );

    if (!activeSession) {
      throw new Error('ONNX session failed to initialize.');
    }

    const inputName = inspect.inputNames[0]!;
    const outputName = inspect.outputNames[0]!;
    if (!inputName || !outputName) throw new Error('The model must expose an input and output tensor.');
    const meta = activeSession.inputMetadata as unknown as Record<
      string,
      { dimensions?: (number | string)[] }
    >;
    const dims = meta?.[inputName]?.dimensions ?? [];
    const inputSpec = validateOnnxInputDimensions(dims);

    if (inputSpec.kind === 'waveform3d') {
      const chunkLen = inputSpec.chunkLen;
      const total = Math.min(input.left.length, input.right.length);
      const vocalsLeft = new Float32Array(total);
      const vocalsRight = new Float32Array(total);

      for (let offset = 0; offset < total; offset += chunkLen) {
        const len = Math.min(chunkLen, total - offset);
        const tensorData = new Float32Array(2 * chunkLen);
        for (let i = 0; i < len; i++) {
          tensorData[i]! = input.left[offset + i]!;
          tensorData[chunkLen + i]! = input.right[offset + i]!;
        }
        const feed: Record<string, ort.Tensor> = {
          [inputName]: new ort.Tensor('float32', tensorData, [1, 2, chunkLen]),
        };
        const results = await activeSession.run(feed);
        const outTensor = results[outputName]!;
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
        onProgress(Math.min(0.98, (offset + len) / total));
        await yieldToMainThread();
      }

      return finalizeNeuralResult(input, vocalsLeft, vocalsRight, startTime, onProgress);
    }

    if (inputSpec.kind === 'stft4d') {
      const { freqBins, timeFrames } = inputSpec;
      const fftSize = freqBins * 2;
      const hopSize =
        freqBins === DEFAULT_STFT_4D_SPEC.freqBins ? DEFAULT_STFT_4D_SPEC.hopSize : Math.min(1024, Math.floor(fftSize / 4));
      const window = createHannWindow(fftSize);
      const total = Math.min(input.left.length, input.right.length);

      const vocalsL = new Float32Array(total);
      const vocalsR = new Float32Array(total);
      const norm = new Float32Array(total);

      const chunkSamples = timeFrames * hopSize;
      for (let base = 0; base < total; base += chunkSamples) {
        const tensorData = new Float32Array(4 * freqBins * timeFrames);
        const lReal = new Float32Array(fftSize);
        const lImag = new Float32Array(fftSize);
        const rReal = new Float32Array(fftSize);
        const rImag = new Float32Array(fftSize);

        for (let t = 0; t < timeFrames; t++) {
          const frameStart = base + t * hopSize;
          lReal.fill(0);
          lImag.fill(0);
          rReal.fill(0);
          rImag.fill(0);
          for (let i = 0; i < fftSize; i++) {
            const idx = frameStart + i;
            if (idx < total) {
              const w = window[i]!;
              lReal[i]! = input.left[idx]! * w;
              rReal[i]! = input.right[idx]! * w;
            }
          }
          fftMixedRadix(lReal, lImag, false);
          fftMixedRadix(rReal, rImag, false);
          for (let f = 0; f < freqBins; f++) {
            tensorData[(0 * freqBins + f) * timeFrames + t]! = lReal[f]!;
            tensorData[(1 * freqBins + f) * timeFrames + t]! = lImag[f]!;
            tensorData[(2 * freqBins + f) * timeFrames + t]! = rReal[f]!;
            tensorData[(3 * freqBins + f) * timeFrames + t]! = rImag[f]!;
          }
        }

        const feed: Record<string, ort.Tensor> = {
          [inputName]: new ort.Tensor('float32', tensorData, [1, 4, freqBins, timeFrames]),
        };
        const outTensor = (await activeSession.run(feed))[outputName];
        if (!outTensor) {
          throw new Error('The model returned no output tensor.');
        }
        const out = outTensor.data as Float32Array;
        if (out.length < 4 * freqBins * timeFrames) {
          throw new Error(
            `ONNX STFT output tensor length (${out.length}) is smaller than expected (${4 * freqBins * timeFrames}).`
          );
        }

        for (let t = 0; t < timeFrames; t++) {
          const frameStart = base + t * hopSize;
          lReal.fill(0);
          lImag.fill(0);
          rReal.fill(0);
          rImag.fill(0);
          for (let f = 0; f < freqBins; f++) {
            lReal[f]! = out[(0 * freqBins + f) * timeFrames + t]!;
            lImag[f]! = out[(1 * freqBins + f) * timeFrames + t]!;
            rReal[f]! = out[(2 * freqBins + f) * timeFrames + t]!;
            rImag[f]! = out[(3 * freqBins + f) * timeFrames + t]!;
            if (f > 0) {
              lReal[fftSize - f]! = lReal[f]!;
              lImag[fftSize - f]! = -lImag[f]!;
              rReal[fftSize - f]! = rReal[f]!;
              rImag[fftSize - f]! = -rImag[f]!;
            }
          }
          fftMixedRadix(lReal, lImag, true);
          fftMixedRadix(rReal, rImag, true);
          for (let i = 0; i < fftSize; i++) {
            const idx = frameStart + i;
            if (idx < total) {
              const w = window[i]!;
              vocalsL[idx]! += lReal[i]! * w;
              vocalsR[idx]! += rReal[i]! * w;
              norm[idx]! += w * w;
            }
          }
        }
        onProgress(Math.min(0.98, (base + chunkSamples) / total));
        await yieldToMainThread();
      }

      for (let i = 0; i < total; i++) {
        const d = norm[i]! > 1e-6 ? norm[i]! : 1;
        vocalsL[i]! = clamp(vocalsL[i]! / d, -1, 1);
        vocalsR[i]! = clamp(vocalsR[i]! / d, -1, 1);
      }

      return finalizeNeuralResult(input, vocalsL, vocalsR, startTime, onProgress);
    }

    throw new Error('Unsupported ONNX input specification.');
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    onLog(`ONNX inference notice: ${msg}. Falling back cleanly to Built-in Studio DSP Worker.`);
    const workerRes = await separateVocalsInWorker(input, {
      suppressionStrength,
      voiceClarity,
      parallelMusicRemoval,
      noiseGate,
      soundProfile,
      cleanupMode,
      ...(globalReference ? { globalReference } : {}),
      onProgress,
    });
    const decodedVocals = decodeWavPcm(workerRes.vocalsWavBytes);
    return {
      vocalsLeft: decodedVocals.left,
      vocalsRight: decodedVocals.right,
      musicLeft: new Float32Array(0),
      musicRight: new Float32Array(0),
      sampleRate: workerRes.sampleRate,
      musicRemovedDb: workerRes.musicRemovedDb,
      processingMs: workerRes.processingMs,
      calibration: workerRes.calibration,
      usedNeuralModel: false,
    };
  }
}

function yieldToMainThread(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

function finalizeNeuralResult(
  input: StereoPcmData,
  vocalsLeft: Float32Array,
  vocalsRight: Float32Array,
  startTime: number,
  onProgress: (f: number) => void
): SeparationResult & { usedNeuralModel: boolean } {
  const len = vocalsLeft.length;
  let origEnergy = 0;
  let vocalEnergy = 0;

  for (let i = 0; i < len; i++) {
    origEnergy += input.left[i]! * input.left[i]! + input.right[i]! * input.right[i]!;
    vocalEnergy += vocalsLeft[i]! * vocalsLeft[i]! + vocalsRight[i]! * vocalsRight[i]!;
  }

  onProgress(1);
  const musicRemovedDb =
    origEnergy > 1e-9 && vocalEnergy > 1e-9
      ? Math.max(0, Number((10 * Math.log10(origEnergy / vocalEnergy)).toFixed(1)))
      : 0;

  return {
    vocalsLeft,
    vocalsRight,
    musicLeft: new Float32Array(0),
    musicRight: new Float32Array(0),
    sampleRate: input.sampleRate,
    musicRemovedDb,
    processingMs: Math.max(1, Math.round(performance.now() - startTime)),
    calibration: {
      rawSpeechRef: 0,
      postSpeechRef: 0,
      musicFloor: new Float32Array(0),
    },
    usedNeuralModel: true,
  };
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}
