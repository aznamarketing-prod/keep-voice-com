/**
 * Dedicated Web Worker for Keep Voice v1.1.0 Dual-Stem T=128 INT8 Spleeter ONNX Separation.
 * Runs off the main thread using CPU-only `onnxruntime-web/wasm` SIMD (zero COOP/COEP or
 * SharedArrayBuffer required; upgrades up to 4 WASM threads automatically if crossOriginIsolated).
 */

import * as ort from 'onnxruntime-web/wasm';
import {
  applySpeechProtectedPostDenoise,
  normalizeStereoTo44100,
  restoreStereoSampleRate,
  runSpleeterDualStemDsp44k,
  SPLEETER_TIME_FRAMES,
  SPLEETER_UNET_BINS,
} from './spleeterDsp';

const MAX_STEM_MODEL_BYTES = 128 * 1024 * 1024;

export type SpleeterWorkerCommand =
  | {
      type: 'separate';
      jobId: number;
      leftBuffer: ArrayBuffer;
      rightBuffer: ArrayBuffer;
      sampleRate: number;
      /** Provided on first run; null when sessions are already warm in worker memory */
      vocalsModelBuffer: ArrayBuffer | null;
      accompanimentModelBuffer: ArrayBuffer | null;
      ortMjsUrl: string;
      ortWasmUrl: string;
      numThreads: number;
      postDenoise: boolean;
    }
  | {
      type: 'dispose';
    };

export type SpleeterWorkerResponse =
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
  crossOriginIsolated?: boolean;
  onmessage: ((event: MessageEvent<SpleeterWorkerCommand>) => void) | null;
  postMessage: (message: SpleeterWorkerResponse, transfer?: Transferable[]) => void;
};

let vocalsSession: ort.InferenceSession | null = null;
let accompanimentSession: ort.InferenceSession | null = null;
let vocalsInputName = 'x';
let vocalsOutputName = 'y';
let accompInputName = 'x';
let accompOutputName = 'y';

async function releaseActiveSessions(): Promise<void> {
  if (vocalsSession) {
    try {
      await vocalsSession.release();
    } catch {
      // Ignore release errors
    }
    vocalsSession = null;
  }
  if (accompanimentSession) {
    try {
      await accompanimentSession.release();
    } catch {
      // Ignore release errors
    }
    accompanimentSession = null;
  }
}

async function ensureDualStemSessions(
  req: Extract<SpleeterWorkerCommand, { type: 'separate' }>,
  postLog: (msg: string) => void
): Promise<void> {
  if (vocalsSession && accompanimentSession) {
    return;
  }

  if (!req.vocalsModelBuffer || !req.accompanimentModelBuffer) {
    throw new Error('Dual-Stem Spleeter ONNX model buffers were not provided to worker.');
  }

  if (
    req.vocalsModelBuffer.byteLength <= 0 ||
    req.vocalsModelBuffer.byteLength > MAX_STEM_MODEL_BYTES ||
    req.accompanimentModelBuffer.byteLength <= 0 ||
    req.accompanimentModelBuffer.byteLength > MAX_STEM_MODEL_BYTES
  ) {
    throw new Error('Spleeter ONNX model buffer size is outside safe browser bounds.');
  }

  const crossIsolated =
    typeof workerScope.crossOriginIsolated === 'boolean' && workerScope.crossOriginIsolated;
  const effectiveThreads = crossIsolated ? Math.max(1, Math.min(4, req.numThreads)) : 1;

  ort.env.wasm.wasmPaths = { mjs: req.ortMjsUrl, wasm: req.ortWasmUrl };
  ort.env.wasm.numThreads = effectiveThreads;
  ort.env.wasm.simd = true;
  ort.env.wasm.proxy = false;

  postLog(
    `Initializing Dual-Stem Spleeter T=128 INT8 ONNX sessions (WASM SIMD, threads=${effectiveThreads})...`
  );

  const sessionOptions: ort.InferenceSession.SessionOptions = {
    executionProviders: ['wasm'],
    graphOptimizationLevel: 'all',
  };

  try {
    vocalsSession = await ort.InferenceSession.create(
      new Uint8Array(req.vocalsModelBuffer),
      sessionOptions
    );
    accompanimentSession = await ort.InferenceSession.create(
      new Uint8Array(req.accompanimentModelBuffer),
      sessionOptions
    );
    vocalsInputName = vocalsSession.inputNames[0] ?? 'x';
    vocalsOutputName = vocalsSession.outputNames[0] ?? 'y';
    accompInputName = accompanimentSession.inputNames[0] ?? 'x';
    accompOutputName = accompanimentSession.outputNames[0] ?? 'y';
  } catch (err) {
    await releaseActiveSessions();
    throw err;
  }
}

async function runSingleOrBatchedStem(
  session: ort.InferenceSession,
  inName: string,
  outName: string,
  inputMag: Float32Array,
  numSplits: number
): Promise<Float32Array> {
  try {
    const tensor = new ort.Tensor('float32', inputMag, [
      2,
      numSplits,
      SPLEETER_TIME_FRAMES,
      SPLEETER_UNET_BINS,
    ]);
    const out = await session.run({ [inName]: tensor });
    const outTensor = out[outName];
    if (!outTensor) {
      throw new Error(`Missing output tensor "${outName}" from Spleeter ONNX graph.`);
    }
    const raw = outTensor.data as Float32Array;
    // Copy out before the next session call or tensor recycling
    return new Float32Array(raw);
  } catch (batchErr) {
    if (numSplits <= 1) throw batchErr;

    // Automatic single-split fallback if dynamic num_splits is unavailable
    const splitPlane = SPLEETER_TIME_FRAMES * SPLEETER_UNET_BINS;
    const channelPlane = numSplits * splitPlane;
    const mergedOut = new Float32Array(2 * channelPlane);
    const singleIn = new Float32Array(2 * splitPlane);

    for (let b = 0; b < numSplits; b++) {
      singleIn.set(inputMag.subarray(b * splitPlane, (b + 1) * splitPlane), 0);
      singleIn.set(
        inputMag.subarray(channelPlane + b * splitPlane, channelPlane + (b + 1) * splitPlane),
        splitPlane
      );
      const tns = new ort.Tensor('float32', singleIn, [
        2,
        1,
        SPLEETER_TIME_FRAMES,
        SPLEETER_UNET_BINS,
      ]);
      const res = await session.run({ [inName]: tns });
      const outTns = res[outName];
      if (!outTns) {
        throw new Error(`Missing output tensor "${outName}" from Spleeter ONNX graph.`);
      }
      const data = outTns.data as Float32Array;
      mergedOut.set(data.subarray(0, splitPlane), b * splitPlane);
      mergedOut.set(data.subarray(splitPlane, 2 * splitPlane), channelPlane + b * splitPlane);
    }
    return mergedOut;
  }
}

workerScope.onmessage = async (event: MessageEvent<SpleeterWorkerCommand>) => {
  const cmd = event.data;
  if (!cmd) return;

  if (cmd.type === 'dispose') {
    await releaseActiveSessions();
    return;
  }

  const startTime = performance.now();
  const postLog = (message: string) => {
    workerScope.postMessage({ type: 'log', jobId: cmd.jobId, message });
  };

  try {
    const left = new Float32Array(cmd.leftBuffer);
    const right = new Float32Array(cmd.rightBuffer);
    const inputFrames = Math.min(left.length, right.length);

    await ensureDualStemSessions(cmd, postLog);

    if (!vocalsSession || !accompanimentSession) {
      throw new Error('Dual-Stem Spleeter ONNX sessions failed to initialize.');
    }

    const vSess = vocalsSession;
    const aSess = accompanimentSession;

    if (cmd.sampleRate !== 44100) {
      postLog(
        `Applying 20 kHz Butterworth anti-aliasing filter & resampling ${cmd.sampleRate} Hz -> 44,100 Hz for Spleeter STFT...`
      );
    }

    const { left44k, right44k } = normalizeStereoTo44100(left, right, cmd.sampleRate);

    const { vocalsLeft44k, vocalsRight44k } = await runSpleeterDualStemDsp44k(
      left44k,
      right44k,
      async (inputMag, numSplits) => {
        const vocalsMag = await runSingleOrBatchedStem(
          vSess,
          vocalsInputName,
          vocalsOutputName,
          inputMag,
          numSplits
        );
        const accompanimentMag = await runSingleOrBatchedStem(
          aSess,
          accompInputName,
          accompOutputName,
          inputMag,
          numSplits
        );
        return { vocalsMag, accompanimentMag };
      },
      {
        maxBatchSplits: 4,
        onProgress: (fraction) => {
          const scaled = cmd.postDenoise ? fraction * 0.9 : fraction;
          workerScope.postMessage({
            type: 'progress',
            jobId: cmd.jobId,
            fraction: Math.min(0.98, scaled),
          });
        },
      }
    );

    let { vocalsLeft, vocalsRight } = restoreStereoSampleRate(
      vocalsLeft44k,
      vocalsRight44k,
      cmd.sampleRate,
      inputFrames
    );

    if (cmd.postDenoise && inputFrames > 0) {
      postLog(
        'Running Stage 2 speech-protected broadband noise & room-hiss reduction (formant-protected 1024-pt STFT + -4.5 dB pause smoother)...'
      );
      const denoised = applySpeechProtectedPostDenoise(vocalsLeft, vocalsRight, cmd.sampleRate);
      vocalsLeft = denoised.vocalsLeft;
      vocalsRight = denoised.vocalsRight;
    }

    let origEnergy = 0;
    let vocalEnergy = 0;
    for (let i = 0; i < inputFrames; i++) {
      origEnergy += left[i]! * left[i]! + right[i]! * right[i]!;
      vocalEnergy += vocalsLeft[i]! * vocalsLeft[i]! + vocalsRight[i]! * vocalsRight[i]!;
    }
    const musicRemovedDb =
      origEnergy > 1e-9 && vocalEnergy > 1e-9
        ? Math.max(0, Number((10 * Math.log10(origEnergy / vocalEnergy)).toFixed(1)))
        : 0;

    workerScope.postMessage({ type: 'progress', jobId: cmd.jobId, fraction: 1 });

    // Ensure distinct transferable ArrayBuffers for left and right channels
    const outLeft =
      vocalsLeft.byteOffset === 0 && vocalsLeft.byteLength === vocalsLeft.buffer.byteLength
        ? vocalsLeft
        : new Float32Array(vocalsLeft);
    const outRight =
      vocalsRight !== vocalsLeft &&
      vocalsRight.byteOffset === 0 &&
      vocalsRight.byteLength === vocalsRight.buffer.byteLength
        ? vocalsRight
        : new Float32Array(vocalsRight);

    const lBuf = outLeft.buffer as ArrayBuffer;
    const rBuf = outRight.buffer as ArrayBuffer;

    workerScope.postMessage(
      {
        type: 'result',
        jobId: cmd.jobId,
        vocalsLeftBuffer: lBuf,
        vocalsRightBuffer: rBuf,
        sampleRate: cmd.sampleRate,
        musicRemovedDb,
        processingMs: Math.max(1, Math.round(performance.now() - startTime)),
      },
      [lBuf, rBuf]
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    workerScope.postMessage({ type: 'error', jobId: cmd.jobId, message });
  }
};
