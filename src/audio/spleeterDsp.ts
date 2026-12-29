/**
 * Keep Voice v1.1.0 — Pure TypeScript DSP Engine for T=128 Dual-Stem Spleeter ONNX
 * and Optional Speech-Protected Two-Stage Post-Denoise.
 *
 * Mathematical Invariants (Keep Voice Live v1.1.0 Parity):
 *  1. Sample-rate lock: 44,100 Hz (10.7666 Hz/bin). Non-44.1 kHz inputs pass through a
 *     20 kHz 2-pole Butterworth anti-aliasing low-pass filter before Catmull-Rom cubic
 *     Hermite resampling to 44.1 kHz, and restore exact input sample length afterward.
 *  2. 142.7 dB COLA STFT/ISTFT: N_FFT = 4096, HOP = 1024, periodic Hann analysis window
 *     and (2/3) * periodic Hann synthesis window (75% overlap => exact 1.000000 unity sum).
 *  3. Centered 64-hop interior stride ([32..96)) inside T = 128 frames (32 hops past +
 *     32 hops future symmetric context) with dynamic batching (num_splits up to 4).
 *  4. Power-2 Soft Wiener Ratio Mask on bins 0..1023:
 *       wMask = (mv^2 + 5e-11) / (mv^2 + ma^2 + 1e-10)
 *  5. Gated > 11.025 kHz High-Frequency Vocal Air Restoration on bins 1024..2048:
 *       hfGain = mean(wMask[180..750])^2 * 0.35
 *  6. Exact real DC/Nyquist + Hermitian conjugate symmetry, 0% dry blend.
 */

import { fftRadix2 } from './fft';

export const SPLEETER_SAMPLE_RATE = 44100;
export const SPLEETER_N_FFT = 4096;
export const SPLEETER_HOP = 1024;
export const SPLEETER_FULL_BINS = 2049; // SPLEETER_N_FFT / 2 + 1
export const SPLEETER_UNET_BINS = 1024; // 0 .. 11,025 Hz consumed by Spleeter U-Net
export const SPLEETER_TIME_FRAMES = 128;
export const SPLEETER_CONTEXT_FRAMES = 32;
export const SPLEETER_INTERIOR_STRIDE = 64; // [32 .. 96)
export const SPLEETER_MAX_BATCH_SPLITS = 4;

export const HANN_4096 = new Float32Array(SPLEETER_N_FFT);
export const SYNTH_HANN_4096 = new Float32Array(SPLEETER_N_FFT);

for (let i = 0; i < SPLEETER_N_FFT; i++) {
  const w = 0.5 - 0.5 * Math.cos((2.0 * Math.PI * i) / SPLEETER_N_FFT);
  HANN_4096[i] = w;
  SYNTH_HANN_4096[i] = (2.0 / 3.0) * w;
}

export interface BiquadCoeffs {
  b0: number;
  b1: number;
  b2: number;
  a1: number;
  a2: number;
}

export function designButterworth2Pole(
  type: 'lp' | 'hp',
  cutoffHz: number,
  sampleRate: number
): BiquadCoeffs {
  const nyquistSafeFc = Math.min(cutoffHz, sampleRate * 0.485);
  const w0 = (2 * Math.PI * nyquistSafeFc) / sampleRate;
  const cosW0 = Math.cos(w0);
  const alpha = Math.sin(w0) / Math.SQRT2;
  const a0 = 1 + alpha;
  if (type === 'hp') {
    return {
      b0: (1 + cosW0) / 2 / a0,
      b1: -(1 + cosW0) / a0,
      b2: (1 + cosW0) / 2 / a0,
      a1: (-2 * cosW0) / a0,
      a2: (1 - alpha) / a0,
    };
  }
  return {
    b0: (1 - cosW0) / 2 / a0,
    b1: (1 - cosW0) / a0,
    b2: (1 - cosW0) / 2 / a0,
    a1: (-2 * cosW0) / a0,
    a2: (1 - alpha) / a0,
  };
}

export function applyBiquadFilter(src: Float32Array, coeffs: BiquadCoeffs): Float32Array {
  const out = new Float32Array(src.length);
  let z1 = 0;
  let z2 = 0;
  const { b0, b1, b2, a1, a2 } = coeffs;
  for (let i = 0; i < src.length; i++) {
    const x = src[i]!;
    const y = b0 * x + z1;
    z1 = b1 * x - a1 * y + z2;
    z2 = b2 * x - a2 * y;
    out[i] = y;
  }
  return out;
}

function hermite4(t: number, xm1: number, x0: number, x1: number, x2: number): number {
  const c0 = x0;
  const c1 = 0.5 * (x1 - xm1);
  const c2 = xm1 - 2.5 * x0 + 2.0 * x1 - 0.5 * x2;
  const c3 = 0.5 * (x2 - xm1) + 1.5 * (x0 - x1);
  return ((c3 * t + c2) * t + c1) * t + c0;
}

/**
 * 4-point Catmull-Rom cubic Hermite resampler with exact endpoint alignment.
 */
export function resampleHermiteExact(src: Float32Array, targetLength: number): Float32Array {
  if (targetLength <= 0 || src.length === 0) return new Float32Array(Math.max(0, targetLength));
  if (src.length === targetLength) return src;
  if (src.length === 1) {
    const out = new Float32Array(targetLength);
    out.fill(src[0]!);
    return out;
  }

  const out = new Float32Array(targetLength);
  const step = src.length / targetLength;
  const last = src.length - 1;

  for (let i = 0; i < targetLength; i++) {
    const pos = i * step;
    const i0 = Math.min(last, Math.floor(pos));
    const frac = pos - i0;
    const xm1 = src[Math.max(0, i0 - 1)]!;
    const x0 = src[i0]!;
    const x1 = src[Math.min(last, i0 + 1)]!;
    const x2 = src[Math.min(last, i0 + 2)]!;
    out[i] = hermite4(frac, xm1, x0, x1, x2);
  }
  return out;
}

export function normalizeStereoTo44100(
  left: Float32Array,
  right: Float32Array,
  sampleRate: number
): { left44k: Float32Array; right44k: Float32Array; inputFrames: number } {
  const inputFrames = Math.min(left.length, right.length);
  const srcL = left.length === inputFrames ? left : left.subarray(0, inputFrames);
  const srcR = right.length === inputFrames ? right : right.subarray(0, inputFrames);

  if (inputFrames === 0 || sampleRate === SPLEETER_SAMPLE_RATE || sampleRate <= 0) {
    return { left44k: srcL, right44k: srcR, inputFrames };
  }

  const targetLen = Math.max(1, Math.round((inputFrames * SPLEETER_SAMPLE_RATE) / sampleRate));
  const sameBuf = srcL === srcR;

  let filtL = srcL;
  let filtR = srcR;
  if (sampleRate > SPLEETER_SAMPLE_RATE) {
    const aaLp = designButterworth2Pole('lp', 20000, sampleRate);
    filtL = applyBiquadFilter(srcL, aaLp);
    filtR = sameBuf ? filtL : applyBiquadFilter(srcR, aaLp);
  }

  const left44k = resampleHermiteExact(filtL, targetLen);
  const right44k = sameBuf ? left44k : resampleHermiteExact(filtR, targetLen);
  return { left44k, right44k, inputFrames };
}

export function restoreStereoSampleRate(
  left44k: Float32Array,
  right44k: Float32Array,
  targetSampleRate: number,
  exactTargetFrames: number
): { vocalsLeft: Float32Array; vocalsRight: Float32Array } {
  if (
    exactTargetFrames <= 0 ||
    ((targetSampleRate === SPLEETER_SAMPLE_RATE || targetSampleRate <= 0) &&
      left44k.length === exactTargetFrames)
  ) {
    return { vocalsLeft: left44k, vocalsRight: right44k };
  }
  const vocalsLeft = resampleHermiteExact(left44k, exactTargetFrames);
  const vocalsRight =
    left44k === right44k ? vocalsLeft : resampleHermiteExact(right44k, exactTargetFrames);
  if (targetSampleRate > SPLEETER_SAMPLE_RATE) {
    const postLp = designButterworth2Pole('lp', 20000, targetSampleRate);
    return {
      vocalsLeft: applyBiquadFilter(vocalsLeft, postLp),
      vocalsRight:
        vocalsLeft === vocalsRight ? vocalsLeft : applyBiquadFilter(vocalsRight, postLp),
    };
  }
  return { vocalsLeft, vocalsRight };
}

/**
 * Pure unmasked 4096-pt periodic-Hann + (2/3) periodic-Hann STFT -> ISTFT roundtrip
 * used by unit tests to verify 142.7 dB SNR COLA parity and zero boundary drift.
 */
export function verifySpleeterColaRoundtrip(signal: Float32Array): Float32Array {
  const totalSamples = signal.length;
  if (totalSamples === 0) return new Float32Array(0);

  const totalHops = Math.ceil(totalSamples / SPLEETER_HOP) + 3;
  const out = new Float32Array(totalSamples);
  const fftRe = new Float32Array(SPLEETER_N_FFT);
  const fftIm = new Float32Array(SPLEETER_N_FFT);

  for (let h = 0; h < totalHops; h++) {
    const frameStart = (h - 3) * SPLEETER_HOP;
    fftRe.fill(0);
    fftIm.fill(0);

    for (let i = 0; i < SPLEETER_N_FFT; i++) {
      const idx = frameStart + i;
      if (idx >= 0 && idx < totalSamples) {
        fftRe[i] = signal[idx]! * HANN_4096[i]!;
      }
    }

    fftRadix2(fftRe, fftIm, false);

    fftIm[0] = 0;
    fftIm[SPLEETER_N_FFT >> 1] = 0;
    for (let f = 1; f < SPLEETER_N_FFT >> 1; f++) {
      fftRe[SPLEETER_N_FFT - f] = fftRe[f]!;
      fftIm[SPLEETER_N_FFT - f] = -fftIm[f]!;
    }

    fftRadix2(fftRe, fftIm, true);

    for (let i = 0; i < SPLEETER_N_FFT; i++) {
      const idx = frameStart + i;
      if (idx >= 0 && idx < totalSamples) {
        out[idx]! += fftRe[i]! * SYNTH_HANN_4096[i]!;
      }
    }
  }

  return out;
}

export type SpleeterBatchRunner = (
  /** Packed float32 tensor with shape [2, numSplits, 128, 1024] */
  inputMag: Float32Array,
  numSplits: number
) => Promise<{
  /** Estimated vocal stem magnitudes with shape [2, numSplits, 128, 1024] */
  vocalsMag: Float32Array;
  /** Estimated accompaniment stem magnitudes with shape [2, numSplits, 128, 1024] */
  accompanimentMag: Float32Array;
}>;

export interface SpleeterDspRunOptions {
  maxBatchSplits?: number;
  onProgress?: (fraction: number) => void;
}

/**
 * Executes centered 64-hop sliding T=128 Dual-Stem Spleeter STFT + Power-2 Wiener Masking
 * + Gated >11.025 kHz Vocal Air Restoration + COLA ISTFT on 44.1 kHz stereo PCM.
 *
 * Peak working memory stays flat (~16 MiB) regardless of audio duration because complex
 * STFT bins are materialized only for the active 1..4-split batch (~7.4 s of audio).
 */
export async function runSpleeterDualStemDsp44k(
  left44k: Float32Array,
  right44k: Float32Array,
  runStemsBatch: SpleeterBatchRunner,
  options: SpleeterDspRunOptions = {}
): Promise<{ vocalsLeft44k: Float32Array; vocalsRight44k: Float32Array }> {
  const totalSamples = Math.min(left44k.length, right44k.length);
  if (totalSamples === 0) {
    return {
      vocalsLeft44k: new Float32Array(0),
      vocalsRight44k: new Float32Array(0),
    };
  }

  const maxBatchSplits = Math.max(
    1,
    Math.min(SPLEETER_MAX_BATCH_SPLITS, Math.floor(options.maxBatchSplits ?? SPLEETER_MAX_BATCH_SPLITS))
  );

  // +3 leading negative-offset hops ensure sample 0..totalSamples-1 all receive full 4-way Hann COLA
  const totalHops = Math.ceil(totalSamples / SPLEETER_HOP) + 3;
  const totalSplits = Math.ceil(totalHops / SPLEETER_INTERIOR_STRIDE);

  const vocalsLeft44k = new Float32Array(totalSamples);
  const vocalsRight44k = new Float32Array(totalSamples);

  // Reusable batch scratch buffers (sized for maxBatchSplits * 64 + 64 <= 320 hops)
  const maxHopSpan = maxBatchSplits * SPLEETER_INTERIOR_STRIDE + 2 * SPLEETER_CONTEXT_FRAMES;
  const batchReL = new Float32Array(maxHopSpan * SPLEETER_FULL_BINS);
  const batchImL = new Float32Array(maxHopSpan * SPLEETER_FULL_BINS);
  const batchReR = new Float32Array(maxHopSpan * SPLEETER_FULL_BINS);
  const batchImR = new Float32Array(maxHopSpan * SPLEETER_FULL_BINS);
  const batchMagL = new Float32Array(maxHopSpan * SPLEETER_UNET_BINS);
  const batchMagR = new Float32Array(maxHopSpan * SPLEETER_UNET_BINS);

  const fftRe = new Float32Array(SPLEETER_N_FFT);
  const fftIm = new Float32Array(SPLEETER_N_FFT);
  const splitPlaneSize = SPLEETER_TIME_FRAMES * SPLEETER_UNET_BINS; // 128 * 1024 = 131,072

  for (let batchStart = 0; batchStart < totalSplits; batchStart += maxBatchSplits) {
    const batchSplits = Math.min(maxBatchSplits, totalSplits - batchStart);

    // Global hop range required for [batchStart .. batchStart + batchSplits - 1]:
    // Split (batchStart + b) uses global hops [(batchStart + b) * 64 - 32 .. (batchStart + b) * 64 + 95]
    const minGlobalHop = batchStart * SPLEETER_INTERIOR_STRIDE - SPLEETER_CONTEXT_FRAMES;
    const hopSpan = batchSplits * SPLEETER_INTERIOR_STRIDE + 2 * SPLEETER_CONTEXT_FRAMES;

    // 1. Compute forward 4096-pt periodic-Hann STFT once for every unique hop in this batch
    for (let localHop = 0; localHop < hopSpan; localHop++) {
      const globalHop = minGlobalHop + localHop;
      const fullBase = localHop * SPLEETER_FULL_BINS;
      const magBase = localHop * SPLEETER_UNET_BINS;

      if (globalHop < 0 || globalHop >= totalHops) {
        batchReL.fill(0, fullBase, fullBase + SPLEETER_FULL_BINS);
        batchImL.fill(0, fullBase, fullBase + SPLEETER_FULL_BINS);
        batchReR.fill(0, fullBase, fullBase + SPLEETER_FULL_BINS);
        batchImR.fill(0, fullBase, fullBase + SPLEETER_FULL_BINS);
        batchMagL.fill(0, magBase, magBase + SPLEETER_UNET_BINS);
        batchMagR.fill(0, magBase, magBase + SPLEETER_UNET_BINS);
        continue;
      }

      const frameStart = (globalHop - 3) * SPLEETER_HOP;

      // Left channel forward STFT
      fftRe.fill(0);
      fftIm.fill(0);
      for (let i = 0; i < SPLEETER_N_FFT; i++) {
        const idx = frameStart + i;
        if (idx >= 0 && idx < totalSamples) {
          fftRe[i] = left44k[idx]! * HANN_4096[i]!;
        }
      }
      fftRadix2(fftRe, fftIm, false);
      for (let f = 0; f < SPLEETER_FULL_BINS; f++) {
        const r = fftRe[f]!;
        const im = fftIm[f]!;
        batchReL[fullBase + f] = r;
        batchImL[fullBase + f] = im;
        if (f < SPLEETER_UNET_BINS) {
          batchMagL[magBase + f] = Math.hypot(r, im);
        }
      }

      // Right channel forward STFT
      fftRe.fill(0);
      fftIm.fill(0);
      for (let i = 0; i < SPLEETER_N_FFT; i++) {
        const idx = frameStart + i;
        if (idx >= 0 && idx < totalSamples) {
          fftRe[i] = right44k[idx]! * HANN_4096[i]!;
        }
      }
      fftRadix2(fftRe, fftIm, false);
      for (let f = 0; f < SPLEETER_FULL_BINS; f++) {
        const r = fftRe[f]!;
        const im = fftIm[f]!;
        batchReR[fullBase + f] = r;
        batchImR[fullBase + f] = im;
        if (f < SPLEETER_UNET_BINS) {
          batchMagR[magBase + f] = Math.hypot(r, im);
        }
      }
    }

    // 2. Pack [2, batchSplits, 128, 1024] input magnitude tensor
    const channelPlaneSize = batchSplits * splitPlaneSize;
    const inputMag = new Float32Array(2 * channelPlaneSize);

    for (let b = 0; b < batchSplits; b++) {
      const localHopOffset = b * SPLEETER_INTERIOR_STRIDE; // 128 contiguous frames starting here
      const srcStart = localHopOffset * SPLEETER_UNET_BINS;
      const srcEnd = srcStart + splitPlaneSize;
      const dstLeftOffset = b * splitPlaneSize;
      const dstRightOffset = channelPlaneSize + b * splitPlaneSize;

      inputMag.set(batchMagL.subarray(srcStart, srcEnd), dstLeftOffset);
      inputMag.set(batchMagR.subarray(srcStart, srcEnd), dstRightOffset);
    }

    // 3. Execute Dual-Stem Spleeter ONNX inference for the batch
    const { vocalsMag: yV, accompanimentMag: yA } = await runStemsBatch(inputMag, batchSplits);

    // 4. Reconstruct interior frames [32 .. 96) of each split via Power-2 Wiener Mask + Vocal Air + COLA ISTFT
    for (let b = 0; b < batchSplits; b++) {
      const splitIndex = batchStart + b;
      for (let k = 0; k < SPLEETER_INTERIOR_STRIDE; k++) {
        const globalHop = splitIndex * SPLEETER_INTERIOR_STRIDE + k;
        if (globalHop >= totalHops) break;

        const tIdx = SPLEETER_CONTEXT_FRAMES + k; // 32 .. 95
        const localHop = b * SPLEETER_INTERIOR_STRIDE + tIdx;
        const fullBase = localHop * SPLEETER_FULL_BINS;
        const frameStart = (globalHop - 3) * SPLEETER_HOP;

        for (let c = 0; c < 2; c++) {
          const origRe = c === 0 ? batchReL : batchReR;
          const origIm = c === 0 ? batchImL : batchImR;
          const outPcm = c === 0 ? vocalsLeft44k : vocalsRight44k;
          const maskBase = c * channelPlaneSize + b * splitPlaneSize + tIdx * SPLEETER_UNET_BINS;

          let upperVocalSum = 0;
          for (let f = 0; f < SPLEETER_UNET_BINS; f++) {
            const mv = yV[maskBase + f]!;
            const ma = yA[maskBase + f]!;
            const mv2 = mv * mv;
            const ma2 = ma * ma;
            const wMask = (mv2 + 5e-11) / (mv2 + ma2 + 1e-10);
            fftRe[f] = origRe[fullBase + f]! * wMask;
            fftIm[f] = origIm[fullBase + f]! * wMask;
            if (f >= 180 && f <= 750) {
              upperVocalSum += wMask;
            }
          }

          // Gated > 11.025 kHz High-Frequency Vocal Air Restoration (bins 1024..2048)
          const meanUpper = clamp(upperVocalSum / (750 - 180 + 1), 0, 1);
          const hfGain = meanUpper * meanUpper * 0.35;
          for (let f = SPLEETER_UNET_BINS; f < SPLEETER_FULL_BINS; f++) {
            fftRe[f] = origRe[fullBase + f]! * hfGain;
            fftIm[f] = origIm[fullBase + f]! * hfGain;
          }

          // Exact real DC & Nyquist + Hermitian conjugate symmetry
          fftIm[0] = 0;
          fftIm[SPLEETER_N_FFT >> 1] = 0;
          for (let f = 1; f < SPLEETER_N_FFT >> 1; f++) {
            fftRe[SPLEETER_N_FFT - f] = fftRe[f]!;
            fftIm[SPLEETER_N_FFT - f] = -fftIm[f]!;
          }

          fftRadix2(fftRe, fftIm, true);

          // Matched periodic-Hann synthesis window with 2/3 COLA normalization (0% dry blend)
          for (let i = 0; i < SPLEETER_N_FFT; i++) {
            const idx = frameStart + i;
            if (idx >= 0 && idx < totalSamples) {
              outPcm[idx]! += fftRe[i]! * SYNTH_HANN_4096[i]!;
            }
          }
        }
      }
    }

    options.onProgress?.(Math.min(0.98, (batchStart + batchSplits) / Math.max(1, totalSplits)));
  }

  for (let i = 0; i < totalSamples; i++) {
    vocalsLeft44k[i] = clamp(vocalsLeft44k[i]!, -1, 1);
    vocalsRight44k[i] = clamp(vocalsRight44k[i]!, -1, 1);
  }

  return { vocalsLeft44k, vocalsRight44k };
}

/**
 * Optional Stage-2 Speech-Protected Broadband Post-Denoise Pass ("Remove Music + Background Noise").
 *
 * Designed specifically for post-Spleeter stereo vocals following Keep Voice Live v1.1.0 Tier 1 tuning:
 *  - 1024-pt / 256-hop (75% overlap) Sqrt-Hann STFT + 0.5 * Sqrt-Hann synthesis (exact 1.000000 COLA).
 *  - Gentle stationary noise floor tracking (<= 14 dB max suppression) with strict speech-formant
 *    protection floor (180–4000 Hz floor >= 0.32 so vowels & consonants are never hollowed out).
 *  - Speech-band (300–3400 Hz) active-speech lock + smooth -4.5 dB (0.596) non-speech pause dip
 *    + 10% phase-aligned post-Spleeter dry vocal blend for natural room presence.
 */
export function applySpeechProtectedPostDenoise(
  left: Float32Array,
  right: Float32Array,
  sampleRate: number
): { vocalsLeft: Float32Array; vocalsRight: Float32Array } {
  const totalSamples = Math.min(left.length, right.length);
  if (totalSamples === 0) {
    return { vocalsLeft: new Float32Array(0), vocalsRight: new Float32Array(0) };
  }

  const N = 1024;
  const HOP = 256;
  const BINS = (N >> 1) + 1;
  const sr = sampleRate > 0 ? sampleRate : SPLEETER_SAMPLE_RATE;

  const anaWin = new Float32Array(N);
  const synWin = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const hann = 0.5 * (1 - Math.cos((2 * Math.PI * i) / N));
    const w = Math.sqrt(Math.max(0, hann));
    anaWin[i] = w;
    synWin[i] = 0.5 * w;
  }

  const binFloor = new Float32Array(BINS);
  const isSpeechCore = new Uint8Array(BINS);
  const isSpeechMeter = new Uint8Array(BINS);
  for (let k = 0; k < BINS; k++) {
    const freq = (k * sr) / N;
    const inFormantBand = freq >= 180 && freq <= 4000;
    binFloor[k] = inFormantBand ? 0.32 : freq < 95 ? 0.12 : 0.2;
    if (inFormantBand) isSpeechCore[k] = 1;
    if (freq >= 300 && freq <= 3400) isSpeechMeter[k] = 1;
  }

  const totalHops = Math.ceil(totalSamples / HOP) + 3;
  const frameMidRms = new Float32Array(totalHops);
  const frameSpeechRatio = new Float32Array(totalHops);

  const re = new Float32Array(N);
  const im = new Float32Array(N);

  // Pass A: Lightweight speech-band activity & stationary quiet-frame noise floor estimation
  for (let h = 0; h < totalHops; h++) {
    const frameStart = (h - 3) * HOP;
    re.fill(0);
    im.fill(0);
    for (let i = 0; i < N; i++) {
      const idx = frameStart + i;
      if (idx >= 0 && idx < totalSamples) {
        re[i] = 0.5 * (left[idx]! + right[idx]!) * anaWin[i]!;
      }
    }
    fftRadix2(re, im, false);

    let fullSq = 0;
    let meterSq = 0;
    for (let k = 0; k < BINS; k++) {
      const e = re[k]! * re[k]! + im[k]! * im[k]!;
      fullSq += e;
      if (isSpeechMeter[k]!) meterSq += e;
    }
    frameMidRms[h] = Math.sqrt(fullSq / BINS);
    frameSpeechRatio[h] = fullSq > 1e-11 ? meterSq / (fullSq + 1e-12) : 0;
  }

  const sortedRms = Array.from(frameMidRms).sort((a, b) => a - b);
  const quietThresh =
    sortedRms[Math.min(sortedRms.length - 1, Math.floor(sortedRms.length * 0.22))]! * 1.15 + 1e-7;
  const speechRef =
    sortedRms[Math.min(sortedRms.length - 1, Math.floor(sortedRms.length * 0.88))]! || 1e-5;

  const noiseFloorMag = new Float32Array(BINS);
  let quietFrames = 0;
  for (let h = 0; h < totalHops; h++) {
    if (frameMidRms[h]! <= quietThresh) {
      const frameStart = (h - 3) * HOP;
      re.fill(0);
      im.fill(0);
      for (let i = 0; i < N; i++) {
        const idx = frameStart + i;
        if (idx >= 0 && idx < totalSamples) {
          re[i] = 0.5 * (left[idx]! + right[idx]!) * anaWin[i]!;
        }
      }
      fftRadix2(re, im, false);
      for (let k = 0; k < BINS; k++) {
        noiseFloorMag[k]! += Math.hypot(re[k]!, im[k]!);
      }
      quietFrames++;
    }
  }
  if (quietFrames > 0) {
    for (let k = 0; k < BINS; k++) {
      noiseFloorMag[k]! /= quietFrames;
    }
  }

  // Smooth pause envelope: active speech stays locked at 1.0 (0 dB); non-speech pauses dip gently to -4.5 dB (0.596)
  const PAUSE_MIN_GAIN = 0.595662; // -4.5 dB
  const framePauseGain = new Float32Array(totalHops);
  const framesPerSec = sr / HOP;
  const hangoverFrames = Math.max(4, Math.round(0.16 * framesPerSec));
  let env = 1.0;
  let hold = 0;

  for (let h = 0; h < totalHops; h++) {
    const activeSpeech =
      frameMidRms[h]! > speechRef * 0.14 && frameSpeechRatio[h]! >= 0.28;
    const lookaheadSpeech =
      (h + 1 < totalHops &&
        frameMidRms[h + 1]! > speechRef * 0.14 &&
        frameSpeechRatio[h + 1]! >= 0.28) ||
      (h + 2 < totalHops &&
        frameMidRms[h + 2]! > speechRef * 0.14 &&
        frameSpeechRatio[h + 2]! >= 0.28);

    const target = activeSpeech || lookaheadSpeech ? 1.0 : PAUSE_MIN_GAIN;
    if (target >= env) {
      env += (target - env) * 0.6;
      if (activeSpeech) hold = hangoverFrames;
    } else if (hold > 0) {
      hold--;
    } else {
      env += (target - env) * 0.12;
    }
    framePauseGain[h] = env;
  }

  // Pass B: Apply speech-protected gentle Wiener post-filter to stereo L & R + 10% phase-aligned dry blend
  const wetL = new Float32Array(totalSamples);
  const wetR = new Float32Array(totalSamples);
  const reR = new Float32Array(N);
  const imR = new Float32Array(N);
  const rawGain = new Float32Array(BINS).fill(1);
  const prevGain = new Float32Array(BINS).fill(1);

  for (let h = 0; h < totalHops; h++) {
    const frameStart = (h - 3) * HOP;
    re.fill(0);
    im.fill(0);
    reR.fill(0);
    imR.fill(0);

    for (let i = 0; i < N; i++) {
      const idx = frameStart + i;
      if (idx >= 0 && idx < totalSamples) {
        const w = anaWin[i]!;
        re[i] = left[idx]! * w;
        reR[i] = right[idx]! * w;
      }
    }

    fftRadix2(re, im, false);
    fftRadix2(reR, imR, false);

    const pauseGain = framePauseGain[h]!;
    const speechActive = pauseGain > 0.85;

    for (let k = 0; k < BINS; k++) {
      const magL = Math.hypot(re[k]!, im[k]!);
      const magR = Math.hypot(reR[k]!, imR[k]!);
      const mag = Math.max(magL, magR);
      const nf = noiseFloorMag[k]! * 1.25;
      const clean = Math.max(0, mag - nf);
      const wiener = (clean * clean) / (clean * clean + nf * nf + 1e-12);
      const floor = speechActive && isSpeechCore[k]! ? Math.max(0.42, binFloor[k]!) : binFloor[k]!;
      rawGain[k] = Math.max(floor, wiener);
    }

    for (let k = 0; k < BINS; k++) {
      const gLeft = k > 0 ? rawGain[k - 1]! : rawGain[k]!;
      const gRight = k < BINS - 1 ? rawGain[k + 1]! : rawGain[k]!;
      const freqSmooth = 0.2 * gLeft + 0.6 * rawGain[k]! + 0.2 * gRight;
      const smooth = 0.6 * freqSmooth + 0.4 * prevGain[k]!;
      prevGain[k] = smooth;

      const g = smooth * pauseGain;
      re[k]! *= g;
      im[k]! *= g;
      reR[k]! *= g;
      imR[k]! *= g;

      if (k > 0 && k < N >> 1) {
        re[N - k] = re[k]!;
        im[N - k] = -im[k]!;
        reR[N - k] = reR[k]!;
        imR[N - k] = -imR[k]!;
      }
    }
    im[0] = 0;
    im[N >> 1] = 0;
    imR[0] = 0;
    imR[N >> 1] = 0;

    fftRadix2(re, im, true);
    fftRadix2(reR, imR, true);

    for (let i = 0; i < N; i++) {
      const idx = frameStart + i;
      if (idx >= 0 && idx < totalSamples) {
        const sw = synWin[i]!;
        wetL[idx]! += re[i]! * sw;
        wetR[idx]! += reR[i]! * sw;
      }
    }
  }

  // 10% phase-aligned dry post-Spleeter vocal blend preserves natural consonant air
  const DRY_MIX = 0.1;
  const WET_MIX = 0.9;
  for (let i = 0; i < totalSamples; i++) {
    wetL[i] = clamp(WET_MIX * wetL[i]! + DRY_MIX * left[i]!, -1, 1);
    wetR[i] = clamp(WET_MIX * wetR[i]! + DRY_MIX * right[i]!, -1, 1);
  }

  return { vocalsLeft: wetL, vocalsRight: wetR };
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}
