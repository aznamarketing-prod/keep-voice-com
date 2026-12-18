/**
 * Multi-Stage Offline STFT Vocal Isolation Engine:
 *   1. Smooth Mid-Side + Inter-Channel Phase Coherence Spatial Mask
 *   2. Continuous Multi-Frame Sliding Spectral Floor Subtraction (removes steady/parallel music)
 *   3. 2D Spectrally- & Temporally-Smoothed Wiener Filter + Lookahead/Hangover VAD Gate
 *
 * Tuned to eliminate choppy/gated ("zerhackt") speech artifacts while keeping strong music removal
 * and 100% sample-accurate duration alignment.
 */

import { createHannWindow, fftRadix2 } from './fft';
import type { StereoPcmData } from './wavCodec';

export type SoundProfile = 'voice' | 'voice-effects';
export type CleanupMode = 'music' | 'noise';

export interface SeparationCalibration {
  rawSpeechRef: number;
  postSpeechRef: number;
  musicFloor: Float32Array;
  /** True only when meaningful speech modulation/activity passed detection in this window. */
  speechDetected?: boolean;
  /** Fraction (0..1) of STFT frames exceeding speech-activity threshold. */
  speechActiveRatio?: number;
}

export interface SeparationOptions {
  /** 0.0 to 1.0 — Spatial & spectral music suppression aggressiveness. Default: 0.94 */
  suppressionStrength: number;
  /** 0.0 to 1.0 — Tightness of speech formant bandpass. Default: 0.88 */
  voiceClarity: number;
  /** 0.0 to 1.0 — Multi-frame spectral subtraction of music parallel to speech. Default: 0.90 */
  parallelMusicRemoval: number;
  /** 0.0 to 1.0 — Silence gate aggressiveness between phrases. Default: 0.85 */
  noiseGate: number;
  /** Whether to compute & return residual music stem arrays. Default: true */
  includeMusicStem?: boolean;
  /** 'voice' isolates dialogue only; 'voice-effects' also keeps short Foley/SFX transients in pauses. Default: 'voice' */
  soundProfile?: SoundProfile;
  /** 'music' targets background songs/scores; 'noise' adds tighter broadband wind/hum/room noise tracking. Default: 'music' */
  cleanupMode?: CleanupMode;
  /** Optional track-wide calibration so music-only chunks/parts do not re-calibrate to music */
  globalReference?: {
    rawSpeechRef?: number;
    postSpeechRef?: number;
    speechRef?: number;
    musicFloor?: Float32Array;
  };
  /** Optional progress callback (0..1) */
  onProgress?: (fraction: number) => void;
}

export interface SeparationResult {
  vocalsLeft: Float32Array;
  vocalsRight: Float32Array;
  musicLeft: Float32Array;
  musicRight: Float32Array;
  sampleRate: number;
  musicRemovedDb: number;
  processingMs: number;
  calibration: SeparationCalibration;
}

export const PRESET_MAX_REMOVAL: Readonly<Omit<SeparationOptions, 'onProgress'>> = {
  suppressionStrength: 0.94,
  voiceClarity: 0.88,
  parallelMusicRemoval: 0.9,
  noiseGate: 0.85,
  cleanupMode: 'music',
};

export const PRESET_BALANCED: Readonly<Omit<SeparationOptions, 'onProgress'>> = {
  suppressionStrength: 0.76,
  voiceClarity: 0.68,
  parallelMusicRemoval: 0.62,
  noiseGate: 0.55,
  cleanupMode: 'music',
};

export const PRESET_NOISE_CLEANUP: Readonly<Omit<SeparationOptions, 'onProgress'>> = {
  suppressionStrength: 0.9,
  voiceClarity: 0.94,
  parallelMusicRemoval: 0.96,
  noiseGate: 0.92,
  cleanupMode: 'noise',
};

export function separateVocalsDsp(
  input: StereoPcmData,
  options: Partial<SeparationOptions> = {}
): SeparationResult {
  const startTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const cleanupMode: CleanupMode = options.cleanupMode ?? 'music';
  const isNoiseMode = cleanupMode === 'noise';
  const suppressionStrength = clamp(
    options.suppressionStrength ?? PRESET_MAX_REMOVAL.suppressionStrength,
    0,
    1
  );
  const voiceClarity = clamp(options.voiceClarity ?? PRESET_MAX_REMOVAL.voiceClarity, 0, 1);
  const parallelMusicRemoval = clamp(
    options.parallelMusicRemoval ?? PRESET_MAX_REMOVAL.parallelMusicRemoval,
    0,
    1
  );
  const noiseGate = clamp(options.noiseGate ?? PRESET_MAX_REMOVAL.noiseGate, 0, 1);

  const length = Math.min(input.left.length, input.right.length);
  const sampleRate = input.sampleRate || 44100;

  if (length === 0) {
    return {
      vocalsLeft: new Float32Array(0),
      vocalsRight: new Float32Array(0),
      musicLeft: new Float32Array(0),
      musicRight: new Float32Array(0),
      sampleRate,
      musicRemovedDb: 0,
      processingMs: 0,
      calibration: {
        rawSpeechRef: 0,
        postSpeechRef: 0,
        musicFloor: new Float32Array(0),
      },
    };
  }

  const fftSize = 2048;
  const hopSize = 512;
  const halfBins = fftSize / 2 + 1;
  const window = createHannWindow(fftSize);

  // Precompute speech-band frequency weights & acoustic feature sub-bands
  const bandWeight = new Float32Array(halfBins);
  const speechCoreBin = new Uint8Array(halfBins);
  const subBassBin = new Uint8Array(halfBins);
  let coreBinCount = 0;
  for (let k = 0; k < halfBins; k++) {
    const freq = (k * sampleRate) / fftSize;
    bandWeight[k]! = computeVocalBandWeight(freq, voiceClarity);
    if (freq >= 200 && freq <= 4200) {
      speechCoreBin[k]! = 1;
      coreBinCount++;
    }
    if (freq >= 25 && freq < 165) {
      subBassBin[k]! = 1;
    }
  }
  const invCoreBinCount = 1 / Math.max(1, coreBinCount);

  // Detect whether input is effectively mono (L == R)
  let sideEnergySum = 0;
  let midEnergySum = 0;
  const sampleStep = Math.max(1, Math.floor(length / 4096));
  for (let i = 0; i < length; i += sampleStep) {
    const m = 0.5 * (input.left[i]! + input.right[i]!);
    const s = 0.5 * (input.left[i]! - input.right[i]!);
    midEnergySum += m * m;
    sideEnergySum += s * s;
  }
  const isMonoInput = sideEnergySum < midEnergySum * 1e-5;

  const numFrames = Math.max(1, Math.ceil(length / hopSize));

  const midRealFrames = new Float32Array(numFrames * halfBins);
  const midImagFrames = new Float32Array(numFrames * halfBins);
  const frameSpeechScore = new Float32Array(numFrames);
  const frameSidePenalty = new Float32Array(numFrames);
  // Zero-large-allocation per-frame acoustic features (only numFrames floats each)
  const frameFlatness = new Float32Array(numFrames);
  const frameHarmonicConf = new Float32Array(numFrames);
  const frameSubToCore = new Float32Array(numFrames);
  const frameSpatialSurvival = new Float32Array(numFrames);

  const midReal = new Float32Array(fftSize);
  const midImag = new Float32Array(fftSize);
  const sideReal = new Float32Array(fftSize);
  const sideImag = new Float32Array(fftSize);
  const prevSpatialMask = new Float32Array(halfBins).fill(1);

  // Balanced Mid-Side parameters: crush wide stereo music without chopping room-reverbed speech
  const alpha = 1.6 + suppressionStrength * 5.4;
  const exponent = 1.05 + suppressionStrength * 1.15;

  // PASS 1: STFT + Smoothed Mid-Side Spatial Coherence Mask + Natural Speech Bandpass + Acoustic Features
  for (let fIdx = 0; fIdx < numFrames; fIdx++) {
    const frameStart = fIdx * hopSize;
    midReal.fill(0);
    midImag.fill(0);
    sideReal.fill(0);
    sideImag.fill(0);

    for (let i = 0; i < fftSize; i++) {
      const idx = frameStart + i;
      if (idx < length) {
        const w = window[i]!;
        const l = input.left[idx]!;
        const r = input.right[idx]!;
        midReal[i]! = 0.5 * (l + r) * w;
        sideReal[i]! = 0.5 * (l - r) * w;
      }
    }

    fftRadix2(midReal, midImag, false);
    if (!isMonoInput) {
      fftRadix2(sideReal, sideImag, false);
    }

    const baseOffset = fIdx * halfBins;
    let speechBandEnergy = 0;
    let rawCoreMidEnergy = 0;
    let subBassEnergy = 0;
    let totalSideEnergy = 0;
    let coreLogSum = 0;
    let peak1 = 0;
    let peak2 = 0;
    let peak3 = 0;
    let peak4 = 0;

    for (let k = 0; k < halfBins; k++) {
      const mR = midReal[k]!;
      const mI = midImag[k]!;
      const mSq = mR * mR + mI * mI;

      if (subBassBin[k]!) {
        subBassEnergy += mSq;
      }

      let spatialMask = 1.0;
      if (!isMonoInput) {
        const sR = sideReal[k]!;
        const sI = sideImag[k]!;
        const sSq = sR * sR + sI * sI;
        totalSideEnergy += sSq;
        const ratio = mSq / (mSq + alpha * sSq + 1e-12);
        const rawSpatial =
          sSq <= mSq * 0.05 ? Math.max(0.9, Math.pow(ratio, exponent)) : Math.pow(ratio, exponent);
        // Temporal mask smoothing eliminates harsh stereo jitter on natural voice harmonics
        spatialMask = 0.72 * rawSpatial + 0.28 * prevSpatialMask[k]!;
        prevSpatialMask[k]! = spatialMask;
      }

      const gain = spatialMask * bandWeight[k]!;
      const mRMasked = mR * gain;
      const mIMasked = mI * gain;
      midRealFrames[baseOffset + k]! = mRMasked;
      midImagFrames[baseOffset + k]! = mIMasked;

      if (speechCoreBin[k]!) {
        const maskedSq = mRMasked * mRMasked + mIMasked * mIMasked;
        speechBandEnergy += maskedSq;
        rawCoreMidEnergy += mSq;
        coreLogSum += Math.log(maskedSq + 1e-12);
        if (maskedSq > peak1) {
          peak4 = peak3;
          peak3 = peak2;
          peak2 = peak1;
          peak1 = maskedSq;
        } else if (maskedSq > peak2) {
          peak4 = peak3;
          peak3 = peak2;
          peak2 = maskedSq;
        } else if (maskedSq > peak3) {
          peak4 = peak3;
          peak3 = maskedSq;
        } else if (maskedSq > peak4) {
          peak4 = maskedSq;
        }
      }
    }

    const arithMean = speechBandEnergy * invCoreBinCount;
    const geomMean = Math.exp(coreLogSum * invCoreBinCount);
    frameFlatness[fIdx]! = arithMean > 1e-11 ? clamp(geomMean / (arithMean + 1e-12), 0, 1) : 1.0;
    frameHarmonicConf[fIdx]! =
      speechBandEnergy > 1e-11
        ? clamp((peak1 + peak2 + peak3 + peak4) / (speechBandEnergy + 1e-12), 0, 1)
        : 0;
    frameSubToCore[fIdx]! =
      rawCoreMidEnergy > 1e-11 ? Math.min(8.0, subBassEnergy / (rawCoreMidEnergy + 1e-12)) : 0;
    frameSpatialSurvival[fIdx]! = isMonoInput
      ? 1.0
      : rawCoreMidEnergy > 1e-11
        ? clamp(speechBandEnergy / (rawCoreMidEnergy + 1e-12), 0, 1)
        : 1.0;

    const sidePenalty = isMonoInput
      ? 1.0
      : 1.0 / (1.0 + 0.28 * (totalSideEnergy / (speechBandEnergy + 1e-9)));
    frameSidePenalty[fIdx]! = sidePenalty;
    frameSpeechScore[fIdx]! = Math.sqrt(speechBandEnergy) * sidePenalty;

    if (options.onProgress && fIdx % 24 === 0) {
      options.onProgress(Math.min(0.45, (fIdx / numFrames) * 0.45));
    }
  }

  // PASS 2: Estimate background music/noise spectrum & compute post-subtraction speech-modulation VAD
  const sortedScores = Array.from(frameSpeechScore).sort((a, b) => a - b);
  const quietCutoff =
    sortedScores[Math.min(sortedScores.length - 1, Math.floor(sortedScores.length * 0.3))]!;
  const localRawSpeechRef =
    sortedScores[Math.min(sortedScores.length - 1, Math.floor(sortedScores.length * 0.92))]! ||
    sortedScores[sortedScores.length - 1]! ||
    1e-6;
  const rawSpeechRef = Math.max(
    localRawSpeechRef,
    options.globalReference?.rawSpeechRef ?? options.globalReference?.speechRef ?? 0
  );
  const maxPauseScore = Math.min(quietCutoff * 1.15, rawSpeechRef * 0.42);

  const globalMusicFloor = new Float32Array(halfBins);
  let quietCount = 0;
  for (let fIdx = 0; fIdx < numFrames; fIdx++) {
    if (frameSpeechScore[fIdx]! <= maxPauseScore) {
      const baseOffset = fIdx * halfBins;
      for (let k = 0; k < halfBins; k++) {
        const mr = midRealFrames[baseOffset + k]!;
        const mi = midImagFrames[baseOffset + k]!;
        globalMusicFloor[k]! += Math.sqrt(mr * mr + mi * mi);
      }
      quietCount++;
    }
  }
  if (quietCount > 0) {
    for (let k = 0; k < halfBins; k++) {
      globalMusicFloor[k]! /= quietCount;
    }
  }
  const refMusicFloor = options.globalReference?.musicFloor;
  if (refMusicFloor && refMusicFloor.length === halfBins) {
    for (let k = 0; k < halfBins; k++) {
      if (refMusicFloor[k]! > globalMusicFloor[k]!) {
        globalMusicFloor[k]! = refMusicFloor[k]!;
      }
    }
  }

  // Smooth sub-block adaptive-quantile sliding floor (~±1.1s in music mode, ~±0.75s in noise mode)
  const blockSize = numFrames > 128 ? 8 : Math.max(1, Math.floor(numFrames / 16));
  const numBlocks = Math.max(1, Math.ceil(numFrames / blockSize));
  const framesPerSec = sampleRate / hopSize;
  const halfWinFrames = Math.round((isNoiseMode ? 0.75 : 1.1) * framesPerSec);
  const halfBlockWin = Math.max(isNoiseMode ? 4 : 6, Math.ceil(halfWinFrames / blockSize));
  const localFloorBlocks = new Float32Array(numBlocks * halfBins);
  const hasFullWindowContext = numFrames >= Math.max(48, Math.round(0.95 * framesPerSec));

  // Per-block acoustic averages drive adaptive quantile floor estimation
  const blockFlatness = new Float32Array(numBlocks);
  const blockSubToCore = new Float32Array(numBlocks);
  for (let b = 0; b < numBlocks; b++) {
    const fStart = b * blockSize;
    const fEnd = Math.min(numFrames, fStart + blockSize);
    let flatSum = 0;
    let subSum = 0;
    for (let f = fStart; f < fEnd; f++) {
      flatSum += frameFlatness[f]!;
      subSum += frameSubToCore[f]!;
    }
    const cnt = Math.max(1, fEnd - fStart);
    blockFlatness[b]! = flatSum / cnt;
    blockSubToCore[b]! = subSum / cnt;
  }

  if (parallelMusicRemoval > 0.02 && numFrames > 16) {
    const blockAvg = new Float32Array(numBlocks);
    const winBuf = new Float32Array(halfBlockWin * 2 + 2);
    const baseQuantile = isNoiseMode ? 0.24 : 0.15;
    const maxQuantile = isNoiseMode ? 0.65 : 0.54;

    for (let k = 0; k < halfBins; k++) {
      if (bandWeight[k]! <= 0.005) continue;

      for (let b = 0; b < numBlocks; b++) {
        const fStart = b * blockSize;
        const fEnd = Math.min(numFrames, fStart + blockSize);
        let sum = 0;
        for (let f = fStart; f < fEnd; f++) {
          const idx = f * halfBins + k;
          const mr = midRealFrames[idx]!;
          const mi = midImagFrames[idx]!;
          sum += Math.sqrt(mr * mr + mi * mi);
        }
        blockAvg[b]! = sum / (fEnd - fStart);
      }

      for (let b = 0; b < numBlocks; b++) {
        const bStart = Math.max(0, b - halfBlockWin);
        const bEnd = Math.min(numBlocks - 1, b + halfBlockWin);
        let count = 0;
        for (let j = bStart; j <= bEnd; j++) {
          winBuf[count++]! = blockAvg[j]!;
        }
        for (let i = 1; i < count; i++) {
          const val = winBuf[i]!;
          let pos = i - 1;
          while (pos >= 0 && winBuf[pos]! > val) {
            winBuf[pos + 1]! = winBuf[pos]!;
            pos--;
          }
          winBuf[pos + 1]! = val;
        }
        const flatBoost = clamp((blockFlatness[b]! - 0.18) / 0.3, 0, 1);
        const bassBoost = clamp((blockSubToCore[b]! - 0.3) / 0.7, 0, 1);
        const adaptQ = clamp(
          baseQuantile + (maxQuantile - baseQuantile) * Math.max(flatBoost, bassBoost * 0.8),
          baseQuantile,
          maxQuantile
        );
        const pLow = winBuf[Math.min(count - 1, Math.floor(count * adaptQ))]!;
        const pHigh = winBuf[Math.min(count - 1, Math.floor(count * 0.85))]!;
        const floorRatio = pHigh / Math.max(pLow, 1e-9);
        const musicConfidence = !hasFullWindowContext
          ? clamp((floorRatio - 1.2) / 0.85, 0, 1)
          : floorRatio >= 1.25
            ? 1.0
            : isNoiseMode
              ? 0.98
              : 0.92;
        localFloorBlocks[b * halfBins + k]! = pLow * musicConfidence;
      }

      if (options.onProgress && k % 128 === 0) {
        options.onProgress(0.45 + (k / halfBins) * 0.1);
      }
    }
  }

  // Post-subtraction speech energy & normalized spectral flux (prevents steady/centered music from tripping VAD)
  const postSubScore = new Float32Array(numFrames);
  const frameFlux = new Float32Array(numFrames);
  const prevCoreMag = new Float32Array(halfBins);
  const vadSubFactor = (isNoiseMode ? 1.0 : 0.85) + parallelMusicRemoval * (isNoiseMode ? 0.65 : 0.55);

  for (let fIdx = 0; fIdx < numFrames; fIdx++) {
    const baseOffset = fIdx * halfBins;
    const blockOffset = Math.min(numBlocks - 1, Math.floor(fIdx / blockSize)) * halfBins;
    let cleanSpeechSq = 0;
    let fluxSum = 0;
    let magSum = 0;

    for (let k = 0; k < halfBins; k++) {
      if (!speechCoreBin[k]!) continue;
      const mr = midRealFrames[baseOffset + k]!;
      const mi = midImagFrames[baseOffset + k]!;
      const mag = Math.sqrt(mr * mr + mi * mi);

      let cleanMag = mag;
      if (parallelMusicRemoval > 0.02) {
        const estMusic = Math.max(localFloorBlocks[blockOffset + k]!, globalMusicFloor[k]! * 0.85);
        cleanMag = Math.max(0, mag - estMusic * vadSubFactor);
      }
      cleanSpeechSq += cleanMag * cleanMag;

      if (fIdx > 0) {
        fluxSum += Math.abs(cleanMag - prevCoreMag[k]!);
      }
      magSum += cleanMag;
      prevCoreMag[k]! = cleanMag;
    }

    postSubScore[fIdx]! = Math.sqrt(cleanSpeechSq) * frameSidePenalty[fIdx]!;
    frameFlux[fIdx]! = magSum > 1e-9 ? fluxSum / (magSum + 1e-9) : 0;
  }

  // Speech-cadence modulation weighting (3–8 Hz envelope variation + spectral flux)
  // AND O(N) prefix-sum smoothed acoustic quality gate (scale-invariant against 100% music or 100% wind)
  const vadScore = new Float32Array(numFrames);
  const frameQualityGate = new Float32Array(numFrames).fill(1.0);

  if (hasFullWindowContext) {
    const modHalfWin = Math.max(12, Math.round(0.35 * framesPerSec)); // ±350ms (~0.7s captures 2-5 syllables)
    const beatHalfWin = Math.max(4, Math.round(0.128 * framesPerSec)); // ~256ms beat window
    const sylHalfWin = Math.max(2, Math.round(0.04 * framesPerSec)); // ~80ms syllable window

    const prefSum = new Float64Array(numFrames + 1);
    const prefSq = new Float64Array(numFrames + 1);
    const prefFlux = new Float64Array(numFrames + 1);
    const prefFlat = new Float64Array(numFrames + 1);
    const prefHarm = new Float64Array(numFrames + 1);
    const prefSub = new Float64Array(numFrames + 1);
    const prefSpatial = new Float64Array(numFrames + 1);

    for (let fIdx = 0; fIdx < numFrames; fIdx++) {
      const s = postSubScore[fIdx]!;
      prefSum[fIdx + 1]! = prefSum[fIdx]! + s;
      prefSq[fIdx + 1]! = prefSq[fIdx]! + s * s;
      prefFlux[fIdx + 1]! = prefFlux[fIdx]! + frameFlux[fIdx]!;
      prefFlat[fIdx + 1]! = prefFlat[fIdx]! + frameFlatness[fIdx]!;
      prefHarm[fIdx + 1]! = prefHarm[fIdx]! + frameHarmonicConf[fIdx]!;
      prefSub[fIdx + 1]! = prefSub[fIdx]! + frameSubToCore[fIdx]!;
      prefSpatial[fIdx + 1]! = prefSpatial[fIdx]! + frameSpatialSurvival[fIdx]!;
    }

    for (let fIdx = 0; fIdx < numFrames; fIdx++) {
      const wStart = Math.max(0, fIdx - modHalfWin);
      const wEnd = Math.min(numFrames, fIdx + modHalfWin + 1);
      const wLen = Math.max(1, wEnd - wStart);
      const mean = (prefSum[wEnd]! - prefSum[wStart]!) / wLen;
      const meanSq = (prefSq[wEnd]! - prefSq[wStart]!) / wLen;
      const variance = Math.max(0, meanSq - mean * mean);
      const cv = Math.sqrt(variance) / (mean + 1e-9);
      const avgFlux = (prefFlux[wEnd]! - prefFlux[wStart]!) / wLen;

      const modComp = clamp((cv - 0.12) / 0.24, 0, 1);
      const fluxComp = clamp((avgFlux - 0.08) / 0.18, 0, 1);
      const speechLikeness = clamp(0.18 + 0.82 * Math.max(modComp, fluxComp), 0.18, 1.0);
      vadScore[fIdx]! = postSubScore[fIdx]! * speechLikeness;

      // Scale-invariant speech quality gate (prevents 92nd-percentile self-referential lock-open)
      const sStart = Math.max(0, fIdx - sylHalfWin);
      const sEnd = Math.min(numFrames, fIdx + sylHalfWin + 1);
      const sLen = Math.max(1, sEnd - sStart);
      const avgFlat = (prefFlat[sEnd]! - prefFlat[sStart]!) / sLen;
      const avgHarm = (prefHarm[sEnd]! - prefHarm[sStart]!) / sLen;

      const bStart = Math.max(0, fIdx - beatHalfWin);
      const bEnd = Math.min(numFrames, fIdx + beatHalfWin + 1);
      const bLen = Math.max(1, bEnd - bStart);
      const avgSub = (prefSub[bEnd]! - prefSub[bStart]!) / bLen;
      const avgSpatial = (prefSpatial[bEnd]! - prefSpatial[bStart]!) / bLen;

      const flatGate =
        1.0 -
        clamp(
          (avgFlat - (isNoiseMode ? 0.17 : 0.24)) / (isNoiseMode ? 0.2 : 0.26),
          0,
          0.95
        );
      const subGate =
        1.0 -
        clamp(
          (avgSub - (isNoiseMode ? 0.35 : 0.5)) / (isNoiseMode ? 0.8 : 1.05),
          0,
          0.92
        );
      const spatialGate = isMonoInput
        ? 1.0
        : 1.0 - clamp((0.76 - avgSpatial) / 0.45, 0, 0.9);
      const harmonicGate = clamp(
        (avgHarm - (isNoiseMode ? 0.16 : 0.12)) / (isNoiseMode ? 0.16 : 0.14),
        0.06,
        1.0
      );

      frameQualityGate[fIdx]! = clamp(flatGate * subGate * spatialGate * harmonicGate, 0.015, 1.0);
    }
  } else {
    vadScore.set(postSubScore);
  }

  // Smooth VAD envelope with pre-open lookahead + 185ms hangover + S-curve release + deep -60 dB silence floor
  const sortedVad = Array.from(vadScore).sort((a, b) => a - b);
  const localPostSpeechRef =
    sortedVad[Math.min(sortedVad.length - 1, Math.floor(sortedVad.length * 0.92))]! ||
    sortedVad[sortedVad.length - 1]! ||
    0;
  const effectiveSpeechRef = Math.max(
    localPostSpeechRef,
    options.globalReference?.postSpeechRef ?? options.globalReference?.speechRef ?? 0,
    1e-4
  );

  const gateFloorThreshold = effectiveSpeechRef * (0.03 + noiseGate * 0.09);
  const minFloorGain = noiseGate <= 0.01 ? 1.0 : Math.pow(10, -(1.0 + noiseGate * 2.35));
  const rawVad = new Float32Array(numFrames);
  let speechActiveFrames = 0;
  for (let fIdx = 0; fIdx < numFrames; fIdx++) {
    const gatedScore = vadScore[fIdx]! * frameQualityGate[fIdx]!;
    const rv =
      gateFloorThreshold > 1e-9
        ? clamp(
            (gatedScore - gateFloorThreshold * 0.35) /
              (gateFloorThreshold * 0.85 + 1e-9),
            0,
            1
          )
        : 1.0;
    rawVad[fIdx]! = rv;
    if (rv > 0.35) {
      speechActiveFrames++;
    }
  }

  const preOpenedVad = new Float32Array(numFrames);
  const lookaheadFrames = Math.max(2, Math.round(0.046 * framesPerSec)); // ~46ms pre-open so initial consonants never clip
  for (let fIdx = 0; fIdx < numFrames; fIdx++) {
    let aheadMax = rawVad[fIdx]!;
    const end = Math.min(numFrames - 1, fIdx + lookaheadFrames);
    for (let j = fIdx + 1; j <= end; j++) {
      if (rawVad[j]! > aheadMax) aheadMax = rawVad[j]!;
    }
    preOpenedVad[fIdx]! = rawVad[fIdx]! * 0.2 + aheadMax * 0.8;
  }

  const vadGainFrames = new Float32Array(numFrames);
  const hangoverLimit = Math.max(6, Math.round((isNoiseMode ? 0.14 : 0.185) * framesPerSec)); // ~185ms hangover prevents intra-word/syllable drops
  let env = preOpenedVad[0]! ?? 0;
  let hangover = 0;
  for (let fIdx = 0; fIdx < numFrames; fIdx++) {
    const target = preOpenedVad[fIdx]!;
    if (target >= env) {
      env += (target - env) * 0.65;
      if (target > 0.35) hangover = hangoverLimit;
    } else if (hangover > 0) {
      hangover--;
      env = Math.max(target, env * 0.985);
    } else {
      env = target + (env - target) * 0.84;
    }
    const shaped = env * env * (3 - 2 * env);
    vadGainFrames[fIdx]! = minFloorGain + (1 - minFloorGain) * shaped;
  }

  if (options.soundProfile === 'voice-effects' && numFrames > 2) {
    const effectBandMin = Math.max(1, Math.floor((150 * fftSize) / sampleRate));
    const effectBandMax = Math.min(halfBins - 1, Math.floor((8000 * fftSize) / sampleRate));
    const flux = new Float32Array(numFrames);

    // Compute mean masked magnitude across the SFX band for robust epsilon scaling
    let totalFluxMag = 0;
    for (let f = 0; f < numFrames; f++) {
      const base = f * halfBins;
      for (let k = effectBandMin; k <= effectBandMax; k++) {
        const r = midRealFrames[base + k]!;
        const i = midImagFrames[base + k]!;
        totalFluxMag += Math.sqrt(r * r + i * i);
      }
    }
    const effectBinCount = Math.max(1, effectBandMax - effectBandMin + 1);
    const eps = Math.max(1e-4, (totalFluxMag / (numFrames * effectBinCount)) * 0.08);

    for (let f = 1; f < numFrames; f++) {
      const currBase = f * halfBins;
      const prevBase = (f - 1) * halfBins;
      const currBlockOffset = Math.min(numBlocks - 1, Math.floor(f / blockSize)) * halfBins;
      let frameFluxSum = 0;
      for (let k = effectBandMin; k <= effectBandMax; k++) {
        const currR = midRealFrames[currBase + k]!;
        const currI = midImagFrames[currBase + k]!;
        const prevR = midRealFrames[prevBase + k]!;
        const prevI = midImagFrames[prevBase + k]!;
        let currMag = Math.sqrt(currR * currR + currI * currI);
        let prevMag = Math.sqrt(prevR * prevR + prevI * prevI);
        if (parallelMusicRemoval > 0.02) {
          const floorK = Math.max(localFloorBlocks[currBlockOffset + k]!, globalMusicFloor[k]! * 0.85);
          currMag = Math.max(0, currMag - floorK * vadSubFactor);
          prevMag = Math.max(0, prevMag - floorK * vadSubFactor);
        }
        const diff = Math.log(currMag + eps) - Math.log(prevMag + eps);
        if (diff > 0) frameFluxSum += diff;
      }
      flux[f]! = frameFluxSum;
    }

    // Adaptive threshold: sliding median + 3 * MAD over ~0.51s local window (22 frames at 44.1 kHz)
    const halfWin = Math.max(4, Math.round(0.25 * framesPerSec));
    const effectEnv = new Float32Array(numFrames);
    for (let f = 0; f < numFrames; f++) {
      const wStart = Math.max(0, f - halfWin);
      const wEnd = Math.min(numFrames, f + halfWin + 1);
      const slice = Array.from(flux.subarray(wStart, wEnd)).sort((a, b) => a - b);
      const med = slice[Math.floor(slice.length / 2)] ?? 0;
      const mads = slice.map((v) => Math.abs(v - med)).sort((a, b) => a - b);
      const mad = mads[Math.floor(mads.length / 2)] ?? 0;
      const thresh = Math.max(3.0, med + 3.0 * Math.max(mad, 0.25));

      if (flux[f]! > thresh) {
        effectEnv[f]! = 1.0;
      }
    }

    // Forward lookahead (2 frames) + exponential release (~81ms time constant = 7 frames at 44.1 kHz)
    const releaseTauFrames = ((7 * hopSize) / 44100) * framesPerSec;
    const decay = Math.exp(-1.0 / Math.max(1e-6, releaseTauFrames));
    let currentEnv = 0;
    for (let f = 0; f < numFrames; f++) {
      let lookaheadHit = effectEnv[f]!;
      if (f + 1 < numFrames && effectEnv[f + 1]! > lookaheadHit) lookaheadHit = effectEnv[f + 1]!;
      if (f + 2 < numFrames && effectEnv[f + 2]! > lookaheadHit) lookaheadHit = effectEnv[f + 2]!;

      if (lookaheadHit > currentEnv) {
        currentEnv = lookaheadHit;
      } else {
        currentEnv *= decay;
      }

      // Lift non-speech pauses when sound effect envelope is active
      const liftedGain = minFloorGain + (0.8 - minFloorGain) * currentEnv;
      if (liftedGain > vadGainFrames[f]!) {
        vadGainFrames[f]! = liftedGain;
      }
    }
  }

  // PASS 3: 2D Spectrally- & Temporally-Smoothed Wiener Filter + Continuous Speech Synthesis
  const outVocals = new Float32Array(length);
  const normWeight = new Float32Array(length);

  const overSubtraction = (isNoiseMode ? 1.2 : 1.0) + parallelMusicRemoval * (isNoiseMode ? 1.65 : 1.45);
  const synthReal = new Float32Array(fftSize);
  const synthImag = new Float32Array(fftSize);
  const prevWiener = new Float32Array(halfBins).fill(1);
  const rawSpectral = new Float32Array(halfBins).fill(1);

  for (let fIdx = 0; fIdx < numFrames; fIdx++) {
    const baseOffset = fIdx * halfBins;
    const blockOffset = Math.min(numBlocks - 1, Math.floor(fIdx / blockSize)) * halfBins;
    synthReal.fill(0);
    synthImag.fill(0);

    const vadGain = vadGainFrames[fIdx]!;
    const speechActive = vadGain > 0.55;
    const flatOverSubBoost =
      1.0 + (isNoiseMode ? 0.65 : 0.35) * clamp((frameFlatness[fIdx]! - 0.18) / 0.38, 0, 1);
    const frameOverSub = overSubtraction * flatOverSubBoost;

    if (parallelMusicRemoval > 0.02) {
      for (let k = 0; k < halfBins; k++) {
        const mr = midRealFrames[baseOffset + k]!;
        const mi = midImagFrames[baseOffset + k]!;
        const mag = Math.sqrt(mr * mr + mi * mi);
        if (mag > 1e-12) {
          const estMusic = Math.max(localFloorBlocks[blockOffset + k]!, globalMusicFloor[k]! * 0.85);
          const subFloor = frameOverSub * estMusic;
          const cleanMag = Math.max(0, mag - subFloor);
          const wiener =
            (cleanMag * cleanMag) / (cleanMag * cleanMag + subFloor * subFloor + 1e-12);
          // Keep gentle formant continuity floor inside active speech so vowels/consonants flow
          const floor = speechActive && speechCoreBin[k]! && mag > subFloor * 0.35 ? 0.08 : 0;
          rawSpectral[k]! = Math.max(floor, wiener);
        } else {
          rawSpectral[k]! = 1.0;
        }
      }
    } else {
      rawSpectral.fill(1.0);
    }

    for (let k = 0; k < halfBins; k++) {
      const mr = midRealFrames[baseOffset + k]!;
      const mi = midImagFrames[baseOffset + k]!;

      let spectralGain = 1.0;
      if (parallelMusicRemoval > 0.02) {
        // 3-bin frequency smoothing + temporal smoothing kills metallic warbling & choppy holes
        const leftBin = k > 0 ? rawSpectral[k - 1]! : rawSpectral[k]!;
        const rightBin = k < halfBins - 1 ? rawSpectral[k + 1]! : rawSpectral[k]!;
        const freqSmoothed = 0.2 * leftBin + 0.6 * rawSpectral[k]! + 0.2 * rightBin;
        spectralGain = 0.52 * freqSmoothed + 0.48 * prevWiener[k]!;
        prevWiener[k]! = spectralGain;
      }

      const finalGain = clamp(Math.max(minFloorGain, spectralGain * vadGain), 0, 1);

      synthReal[k]! = mr * finalGain;
      synthImag[k]! = mi * finalGain;

      if (k > 0 && k < fftSize / 2) {
        const conjIdx = fftSize - k;
        synthReal[conjIdx]! = synthReal[k]!;
        synthImag[conjIdx]! = -synthImag[k]!;
      }
    }

    fftRadix2(synthReal, synthImag, true);

    const frameStart = fIdx * hopSize;
    for (let i = 0; i < fftSize; i++) {
      const idx = frameStart + i;
      if (idx < length) {
        const w = window[i]!;
        outVocals[idx]! += synthReal[i]! * w;
        normWeight[idx]! += w * w;
      }
    }

    if (options.onProgress && fIdx % 24 === 0) {
      options.onProgress(0.45 + (fIdx / numFrames) * 0.54);
    }
  }

  const includeMusicStem = options.includeMusicStem ?? true;
  // Normalise the overlap-add buffer in place: saves 4 bytes/sample.
  const vocalsLeft = outVocals;
  const vocalsRight = vocalsLeft; // Center vocals share identical buffer
  const musicLeft = includeMusicStem ? new Float32Array(length) : new Float32Array(0);
  const musicRight = includeMusicStem ? new Float32Array(length) : new Float32Array(0);

  let origEnergy = 0;
  let vocalEnergy = 0;

  for (let i = 0; i < length; i++) {
    const denom = Math.max(normWeight[i]!, 0.08);
    const v = clamp(outVocals[i]! / denom, -1, 1);
    vocalsLeft[i]! = v;

    if (includeMusicStem) {
      musicLeft[i]! = clamp(input.left[i]! - v, -1, 1);
      musicRight[i]! = clamp(input.right[i]! - v, -1, 1);
    }

    origEnergy += input.left[i]! * input.left[i]! + input.right[i]! * input.right[i]!;
    vocalEnergy += v * v * 2;
  }

  if (options.onProgress) {
    options.onProgress(1);
  }

  const musicRemovedDb =
    origEnergy > 1e-9 && vocalEnergy > 1e-9
      ? Math.max(0, Number((10 * Math.log10(origEnergy / Math.max(1e-9, vocalEnergy))).toFixed(1)))
      : 0;

  const endTime = typeof performance !== 'undefined' ? performance.now() : Date.now();

  const minSpeechActiveFrames = Math.max(3, Math.round(0.22 * framesPerSec));
  const speechActiveRatio = numFrames > 0 ? speechActiveFrames / numFrames : 0;
  const speechDetected =
    localPostSpeechRef > 0.02 &&
    speechActiveFrames >= minSpeechActiveFrames &&
    speechActiveRatio >= 0.003;

  return {
    vocalsLeft,
    vocalsRight,
    musicLeft,
    musicRight,
    sampleRate,
    musicRemovedDb,
    processingMs: Math.max(1, Math.round(endTime - startTime)),
    calibration: {
      rawSpeechRef: localRawSpeechRef,
      postSpeechRef: localPostSpeechRef,
      musicFloor: globalMusicFloor,
      speechDetected,
      speechActiveRatio,
    },
  };
}

/**
 * Selects the carried-forward speech/music calibration without locking onto a
 * music-only intro window (Window 0). Initializes only on the first window that
 * clears speech-detection thresholds, and upgrades smoothly if a later window
 * observes substantially stronger verified speech.
 */
export function selectNextCarriedCalibration(
  current: SeparationCalibration | undefined,
  candidate: SeparationCalibration | undefined
): SeparationCalibration | undefined {
  if (!candidate) return current;
  const hasVerifiedSpeech =
    candidate.speechDetected !== undefined
      ? candidate.speechDetected && candidate.postSpeechRef > 0.02
      : candidate.postSpeechRef > 0.02;

  if (!hasVerifiedSpeech) {
    return current;
  }

  if (!current) {
    return candidate;
  }

  if (candidate.postSpeechRef > current.postSpeechRef * 1.15) {
    return {
      rawSpeechRef: Math.max(current.rawSpeechRef, candidate.rawSpeechRef),
      postSpeechRef: candidate.postSpeechRef,
      musicFloor: candidate.musicFloor.length > 0 ? candidate.musicFloor : current.musicFloor,
      speechDetected: true,
      speechActiveRatio: Math.max(current.speechActiveRatio ?? 0, candidate.speechActiveRatio ?? 0),
    };
  }

  return current;
}

export function computeVocalBandWeight(freqHz: number, voiceClarity: number): number {
  if (voiceClarity <= 0.01) return 1.0;

  // Steep 4th-order low-cut below ~140 Hz to strip kick & windstorm rumble while keeping warm voice
  let lowGain = 1.0;
  const lowCutoff = 85 + voiceClarity * 55;
  if (freqHz < lowCutoff) {
    const t = clamp(freqHz / lowCutoff, 0, 1);
    const t2 = t * t;
    lowGain = (1 - voiceClarity * 0.995) + voiceClarity * 0.995 * (t2 * t2);
  }

  // Smooth rolloff above ~6.2–6.6 kHz to scrub broadband hiss while keeping consonants crisp
  let highGain = 1.0;
  const highCutoff = 8600 - voiceClarity * 2400;
  if (freqHz > highCutoff) {
    const t = clamp((freqHz - highCutoff) / 5200, 0, 1);
    highGain = 1.0 - voiceClarity * 0.72 * Math.sqrt(t);
  }

  return clamp(lowGain * highGain, 0.002, 1.0);
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}
