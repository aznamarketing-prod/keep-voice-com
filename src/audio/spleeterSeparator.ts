/**
 * Main-thread client for Keep Voice v1.1.0 Dual-Stem T=128 INT8 Spleeter ONNX Separation.
 * Coordinates SHA-256-verified IndexedDB model loading, ORT WASM engine blob resolution,
 * zero-copy Web Worker execution, cancellation teardown, and clean Studio DSP fallback.
 */

import * as ort from 'onnxruntime-web/wasm';
import { loadEngineBlobUrl } from './engineAssets';
import {
  applySpeechProtectedPostDenoise,
  normalizeStereoTo44100,
  restoreStereoSampleRate,
  runSpleeterDualStemDsp44k,
  SPLEETER_TIME_FRAMES,
  SPLEETER_UNET_BINS,
} from './spleeterDsp';
import { ensureSpleeterModelsLoaded } from './spleeterModelCache';
import type { SpleeterWorkerCommand, SpleeterWorkerResponse } from './spleeterSeparator.worker';
import type {
  CleanupMode,
  SeparationCalibration,
  SeparationResult,
  SoundProfile,
} from './vocalSeparator';
import { separateVocalsInWorker } from './vocalSeparatorClient';
import { decodeWavPcm, type StereoPcmData } from './wavCodec';

let spleeterWorker: Worker | null = null;
let spleeterWorkerHasModels = false;
let nextSpleeterJobId = 1;
let cachedOrtUrls: { mjsUrl: string; wasmUrl: string } | null = null;

async function getOrtEngineUrls(
  onLog?: (line: string) => void
): Promise<{ mjsUrl: string; wasmUrl: string }> {
  if (cachedOrtUrls) return cachedOrtUrls;
  const [mjsAsset, wasmAsset] = await Promise.all([
    loadEngineBlobUrl('ortWasmMjs', onLog),
    loadEngineBlobUrl('ortWasmBin', onLog),
  ]);
  cachedOrtUrls = { mjsUrl: mjsAsset.blobUrl, wasmUrl: wasmAsset.blobUrl };
  return cachedOrtUrls;
}

function getPreferredWasmThreads(): number {
  const crossIsolated = typeof crossOriginIsolated !== 'undefined' && crossOriginIsolated;
  if (!crossIsolated) return 1;
  const cores =
    typeof navigator !== 'undefined' && navigator.hardwareConcurrency
      ? navigator.hardwareConcurrency
      : 1;
  return Math.max(1, Math.min(4, cores));
}

function getOrCreateSpleeterWorker(): Worker {
  if (!spleeterWorker) {
    spleeterWorker = new Worker(new URL('./spleeterSeparator.worker.ts', import.meta.url), {
      type: 'module',
    });
    spleeterWorkerHasModels = false;
  }
  return spleeterWorker;
}

/**
 * Releases active ONNX Runtime WebAssembly sessions and terminates the Spleeter Web Worker
 * so its ~110 MB WASM heap is reclaimed immediately upon export completion or cancellation.
 */
export function terminateSpleeterWorker(): void {
  if (spleeterWorker) {
    try {
      const disposeMsg: SpleeterWorkerCommand = { type: 'dispose' };
      spleeterWorker.postMessage(disposeMsg);
    } catch {
      // Ignore postMessage errors on dead worker
    }
    spleeterWorker.terminate();
    spleeterWorker = null;
    spleeterWorkerHasModels = false;
  }
}

export interface SeparateWithSpleeterOptions {
  /** Run Stage-2 speech-protected broadband noise & room-hiss reduction after Spleeter music separation */
  postDenoise?: boolean;
  suppressionStrength: number;
  voiceClarity: number;
  parallelMusicRemoval: number;
  noiseGate: number;
  soundProfile?: SoundProfile;
  cleanupMode?: CleanupMode;
  globalReference?: SeparationCalibration;
  signal?: AbortSignal;
  onLog: (line: string) => void;
  onProgress: (fraction: number) => void;
}

function isAbortError(err: unknown, signal?: AbortSignal): boolean {
  if (signal?.aborted) return true;
  return err instanceof DOMException && err.name === 'AbortError';
}

export async function separateVocalsWithSpleeter(
  input: StereoPcmData,
  options: SeparateWithSpleeterOptions
): Promise<SeparationResult & { usedSpleeterModel: boolean; engineLabel: string }> {
  const { onLog, onProgress, signal, postDenoise = false } = options;

  if (signal?.aborted) {
    throw new DOMException('Spleeter separation was canceled.', 'AbortError');
  }

  try {
    // 1. Ensure both SHA-256-verified ~25 MB INT8 ONNX stems are loaded from IndexedDB or R2
    const models = await ensureSpleeterModelsLoaded({
      onLog,
      ...(signal ? { signal } : {}),
      onProgress: (dl) => {
        if (!dl.fromCache && dl.state !== 'ready') {
          onProgress(Math.min(0.22, (dl.percent / 100) * 0.22));
        }
      },
    });

    if (signal?.aborted) {
      throw new DOMException('Spleeter separation was canceled.', 'AbortError');
    }

    const inferenceBaseProgress = models.fromCache ? 0 : 0.22;
    const scaleInferenceProgress = (frac: number) => {
      onProgress(
        Math.min(1, inferenceBaseProgress + frac * (1 - inferenceBaseProgress))
      );
    };

    const ortUrls = await getOrtEngineUrls(onLog);
    const numThreads = getPreferredWasmThreads();

    if (typeof Worker !== 'undefined') {
      const worker = getOrCreateSpleeterWorker();
      const jobId = nextSpleeterJobId++;

      const leftCopy = new Float32Array(input.left);
      const rightCopy = new Float32Array(input.right);
      const transferList: Transferable[] = [leftCopy.buffer, rightCopy.buffer];

      let vocalsModelBuffer: ArrayBuffer | null = null;
      let accompanimentModelBuffer: ArrayBuffer | null = null;
      if (!spleeterWorkerHasModels) {
        const vCopy = models.vocalsBytes.slice();
        const aCopy = models.accompanimentBytes.slice();
        vocalsModelBuffer = vCopy.buffer;
        accompanimentModelBuffer = aCopy.buffer;
        transferList.push(vocalsModelBuffer, accompanimentModelBuffer);
      }

      const workerResult = await new Promise<{
        vocalsLeft: Float32Array;
        vocalsRight: Float32Array;
        sampleRate: number;
        musicRemovedDb: number;
        processingMs: number;
      }>((resolve, reject) => {
        const onAbort = () => {
          cleanup();
          terminateSpleeterWorker();
          reject(new DOMException('Spleeter separation was canceled.', 'AbortError'));
        };

        const cleanup = () => {
          worker.removeEventListener('message', handleMessage);
          worker.removeEventListener('error', handleError);
          signal?.removeEventListener('abort', onAbort);
        };

        const handleMessage = (event: MessageEvent<SpleeterWorkerResponse>) => {
          const data = event.data;
          if (!data || data.jobId !== jobId) return;

          if (data.type === 'log') {
            onLog(data.message);
            return;
          }
          if (data.type === 'progress') {
            scaleInferenceProgress(data.fraction);
            return;
          }
          if (data.type === 'result') {
            cleanup();
            spleeterWorkerHasModels = true;
            resolve({
              vocalsLeft: new Float32Array(data.vocalsLeftBuffer),
              vocalsRight: new Float32Array(data.vocalsRightBuffer),
              sampleRate: data.sampleRate,
              musicRemovedDb: data.musicRemovedDb,
              processingMs: data.processingMs,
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
          terminateSpleeterWorker();
          reject(new Error(err.message || 'Spleeter ONNX Web Worker terminated unexpectedly.'));
        };

        worker.addEventListener('message', handleMessage);
        worker.addEventListener('error', handleError);
        signal?.addEventListener('abort', onAbort, { once: true });

        const cmd: SpleeterWorkerCommand = {
          type: 'separate',
          jobId,
          leftBuffer: leftCopy.buffer,
          rightBuffer: rightCopy.buffer,
          sampleRate: input.sampleRate,
          vocalsModelBuffer,
          accompanimentModelBuffer,
          ortMjsUrl: ortUrls.mjsUrl,
          ortWasmUrl: ortUrls.wasmUrl,
          numThreads,
          postDenoise,
        };

        worker.postMessage(cmd, transferList);
      });

      const engineLabel = postDenoise
        ? 'Dual-Stem Spleeter INT8 ONNX + Speech-Protected Denoise'
        : 'Dual-Stem Spleeter INT8 ONNX (T=128)';

      onLog(
        `Spleeter ONNX separation complete in ${workerResult.processingMs}ms. Estimated music attenuation: ${workerResult.musicRemovedDb} dB.`
      );

      return {
        vocalsLeft: workerResult.vocalsLeft,
        vocalsRight: workerResult.vocalsRight,
        musicLeft: new Float32Array(0),
        musicRight: new Float32Array(0),
        sampleRate: workerResult.sampleRate,
        musicRemovedDb: workerResult.musicRemovedDb,
        processingMs: workerResult.processingMs,
        calibration: {
          rawSpeechRef: 0,
          postSpeechRef: 0,
          musicFloor: new Float32Array(0),
        },
        usedSpleeterModel: true,
        engineLabel,
      };
    }

    // Non-Worker environment fallback (e.g. headless runtime without Worker constructor)
    const startTime = performance.now();
    ort.env.wasm.wasmPaths = { mjs: ortUrls.mjsUrl, wasm: ortUrls.wasmUrl };
    ort.env.wasm.numThreads = numThreads;
    ort.env.wasm.simd = true;
    ort.env.wasm.proxy = false;

    const sessOpts: ort.InferenceSession.SessionOptions = {
      executionProviders: ['wasm'],
      graphOptimizationLevel: 'all',
    };
    const vSess = await ort.InferenceSession.create(models.vocalsBytes, sessOpts);
    const aSess = await ort.InferenceSession.create(models.accompanimentBytes, sessOpts);
    try {
      const vIn = vSess.inputNames[0] ?? 'x';
      const vOut = vSess.outputNames[0] ?? 'y';
      const aIn = aSess.inputNames[0] ?? 'x';
      const aOut = aSess.outputNames[0] ?? 'y';

      const { left44k, right44k, inputFrames } = normalizeStereoTo44100(
        input.left,
        input.right,
        input.sampleRate
      );
      const { vocalsLeft44k, vocalsRight44k } = await runSpleeterDualStemDsp44k(
        left44k,
        right44k,
        async (inputMag, numSplits) => {
          const tns = new ort.Tensor('float32', inputMag, [
            2,
            numSplits,
            SPLEETER_TIME_FRAMES,
            SPLEETER_UNET_BINS,
          ]);
          const rV = await vSess.run({ [vIn]: tns });
          const yV = new Float32Array(rV[vOut]!.data as Float32Array);
          const rA = await aSess.run({ [aIn]: tns });
          const yA = new Float32Array(rA[aOut]!.data as Float32Array);
          return { vocalsMag: yV, accompanimentMag: yA };
        },
        {
          maxBatchSplits: 4,
          onProgress: scaleInferenceProgress,
        }
      );

      let { vocalsLeft, vocalsRight } = restoreStereoSampleRate(
        vocalsLeft44k,
        vocalsRight44k,
        input.sampleRate,
        inputFrames
      );
      if (postDenoise && inputFrames > 0) {
        const denoised = applySpeechProtectedPostDenoise(vocalsLeft, vocalsRight, input.sampleRate);
        vocalsLeft = denoised.vocalsLeft;
        vocalsRight = denoised.vocalsRight;
      }

      let origEnergy = 0;
      let vocalEnergy = 0;
      for (let i = 0; i < inputFrames; i++) {
        origEnergy += input.left[i]! * input.left[i]! + input.right[i]! * input.right[i]!;
        vocalEnergy += vocalsLeft[i]! * vocalsLeft[i]! + vocalsRight[i]! * vocalsRight[i]!;
      }
      const musicRemovedDb =
        origEnergy > 1e-9 && vocalEnergy > 1e-9
          ? Math.max(0, Number((10 * Math.log10(origEnergy / vocalEnergy)).toFixed(1)))
          : 0;
      onProgress(1);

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
        usedSpleeterModel: true,
        engineLabel: postDenoise
          ? 'Dual-Stem Spleeter INT8 ONNX + Speech-Protected Denoise'
          : 'Dual-Stem Spleeter INT8 ONNX (T=128)',
      };
    } finally {
      await vSess.release().catch(() => undefined);
      await aSess.release().catch(() => undefined);
    }
  } catch (err) {
    if (isAbortError(err, signal)) {
      throw err;
    }

    // If offline before initial model cache, surface ENGINE_UNAVAILABLE so guided offline diagnostics can help,
    // or fall back cleanly to Built-in Studio DSP Worker so the user's export still finishes uninterrupted!
    const msg = err instanceof Error ? err.message : String(err);
    onLog(
      `Dual-Stem Spleeter ONNX unavailable (${msg}); falling back seamlessly to Built-in Studio DSP Worker.`
    );
    const workerRes = await separateVocalsInWorker(input, {
      suppressionStrength: options.suppressionStrength,
      voiceClarity: options.voiceClarity,
      parallelMusicRemoval: options.parallelMusicRemoval,
      noiseGate: options.noiseGate,
      soundProfile: options.soundProfile ?? 'voice',
      cleanupMode: options.cleanupMode ?? 'music',
      ...(options.globalReference ? { globalReference: options.globalReference } : {}),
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
      usedSpleeterModel: false,
      engineLabel: 'Built-in Studio DSP Worker (Fallback)',
    };
  }
}
