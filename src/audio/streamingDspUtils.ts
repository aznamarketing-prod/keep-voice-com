/**
 * Pure TypeScript utilities for Phase 2 Pass 1 Windowed Streaming DSP:
 *  - Adaptive window sizing (3–4 min desktop, 90–120 s mobile) within the <= 450 MB RAM target
 *  - Sample-exact overlap-add seam planning and raised-cosine crossfading (zero drift)
 *  - 44.1 kHz -> 48 kHz windowed-sinc resampler for the WebM Opus encoder boundary
 *  - AAC priming compensation helper (~23.22 ms at 44.1 kHz)
 */

import type { VideoInspection } from './videoPlanner';

export const STREAMING_DSP_SAMPLE_RATE = 44100;
export const OPUS_TARGET_SAMPLE_RATE = 48000;
export const DEFAULT_OUTER_PAD_SEC = 1.5;
export const DEFAULT_CROSSFADE_SEC = 0.08;

export interface SingleFileWindowSizing {
  coreWindowSec: number;
  outerPadSec: number;
  crossfadeSec: number;
}

export interface StreamingWindowSpec {
  index: number;
  totalWindows: number;
  /** Target non-overlapping core range in the final timeline (seconds). */
  coreStartSec: number;
  coreEndSec: number;
  /** Actual decoded range including leading/trailing pad + overlap tail (seconds). */
  decodeStartSec: number;
  decodeEndSec: number;
  /** Offset (seconds) from decodeStartSec where the core slice begins. */
  coreOffsetInDecodedSec: number;
  /** Target core duration (seconds). */
  coreDurationSec: number;
  /** Trailing overlap duration (seconds) kept after coreEndSec for crossfade into next window. */
  trailingOverlapSec: number;
}

/**
 * Chooses Option A (44.1 kHz) window duration matching the locked device envelopes:
 *  - Desktop: 4 min (240 s) when WebCodecs/Mediabunny streams PCM directly (~373 MB DSP peak,
 *    no duplicate WAV buffer), stepping down to 3 min (180 s) on 4 GB entry specs or FFmpeg fallback.
 *  - Mobile: 90 s on compact/standard phones, 120 s on high-spec phones (>= 6 GB RAM).
 */
export function selectSingleFileWindowDurationSec(
  inspection: Pick<VideoInspection, 'isMobileDevice' | 'deviceMemoryGb' | 'hardwareConcurrency'>,
  usingFfmpegFallback = false
): SingleFileWindowSizing {
  const ram = inspection.deviceMemoryGb;
  const cores =
    typeof inspection.hardwareConcurrency === 'number' ? inspection.hardwareConcurrency : null;

  if (inspection.isMobileDevice) {
    const isConstrainedMobile =
      (ram !== null && ram <= 4) || (cores !== null && cores <= 4);
    const coreWindowSec = isConstrainedMobile ? 90 : 120;
    return {
      coreWindowSec,
      outerPadSec: DEFAULT_OUTER_PAD_SEC,
      crossfadeSec: DEFAULT_CROSSFADE_SEC,
    };
  }

  const isConstrainedDesktop =
    (ram !== null && ram <= 4) || (cores !== null && cores <= 4);
  const coreWindowSec = usingFfmpegFallback || isConstrainedDesktop ? 180 : 240;

  return {
    coreWindowSec,
    outerPadSec: DEFAULT_OUTER_PAD_SEC,
    crossfadeSec: DEFAULT_CROSSFADE_SEC,
  };
}

/**
 * Plans sample-exact non-overlapping core windows with outer context padding
 * and overlap tails so adjacent separated windows stitch cleanly with zero drift.
 */
export function buildStreamingWindows(
  totalDurationSec: number,
  coreWindowSec: number,
  outerPadSec = DEFAULT_OUTER_PAD_SEC,
  crossfadeSec = DEFAULT_CROSSFADE_SEC
): StreamingWindowSpec[] {
  const safeTotal = Math.max(0.05, totalDurationSec);
  const safeCore = Math.max(1, coreWindowSec);
  const safePad = Math.max(0, outerPadSec);
  const safeXfade = Math.max(0, Math.min(crossfadeSec, safeCore * 0.25));

  const totalWindows = Math.max(1, Math.ceil(safeTotal / safeCore));
  const exactCoreSec = safeTotal / totalWindows;
  const specs: StreamingWindowSpec[] = [];

  for (let i = 0; i < totalWindows; i++) {
    const coreStartSec = i * exactCoreSec;
    const coreEndSec = i === totalWindows - 1 ? safeTotal : (i + 1) * exactCoreSec;
    const trailingOverlapSec =
      i === totalWindows - 1 ? 0 : Math.min(safeXfade, Math.max(0, safeTotal - coreEndSec));

    const decodeStartSec = Math.max(0, coreStartSec - safePad);
    const decodeEndSec = Math.min(safeTotal, coreEndSec + trailingOverlapSec + safePad);

    specs.push({
      index: i,
      totalWindows,
      coreStartSec,
      coreEndSec,
      decodeStartSec,
      decodeEndSec,
      coreOffsetInDecodedSec: coreStartSec - decodeStartSec,
      coreDurationSec: coreEndSec - coreStartSec,
      trailingOverlapSec,
    });
  }

  return specs;
}

/**
 * Blends the overlap tail of window W with the matching start of window W+1
 * using complementary raised-cosine weights (`wA + wB === 1` at every sample)
 * so amplitude remains unity across the seam with zero click discontinuities.
 */
export function crossfadeSeam(prevTail: Float32Array, nextHead: Float32Array): Float32Array {
  const n = Math.min(prevTail.length, nextHead.length);
  const out = new Float32Array(n);
  if (n === 0) return out;

  for (let i = 0; i < n; i++) {
    const phase = (i + 0.5) / n;
    const wNext = 0.5 * (1 - Math.cos(Math.PI * phase));
    const wPrev = 1 - wNext;
    out[i] = prevTail[i]! * wPrev + nextHead[i]! * wNext;
  }

  return out;
}

/**
 * 16-tap Blackman-windowed sinc resampler from 44,100 Hz to 48,000 Hz
 * (or general rates) applied strictly at the WebM Opus encoder boundary.
 */
export function resampleAudioTrack(
  input: Float32Array,
  fromRate: number,
  toRate: number
): Float32Array {
  if (input.length === 0 || fromRate <= 0 || toRate <= 0 || fromRate === toRate) {
    return input;
  }

  const ratio = toRate / fromRate;
  const outLength = Math.max(1, Math.round(input.length * ratio));
  const out = new Float32Array(outLength);

  const halfTaps = 8; // 16-tap windowed sinc kernel
  const cutoff = Math.min(1, ratio); // anti-aliasing low-pass when downsampling
  const inLen = input.length;

  for (let i = 0; i < outLength; i++) {
    const center = i / ratio;
    const base = Math.floor(center);
    let acc = 0;
    let weightSum = 0;

    for (let k = -halfTaps + 1; k <= halfTaps; k++) {
      const idx = base + k;
      const clampedIdx = idx < 0 ? 0 : idx >= inLen ? inLen - 1 : idx;
      const dx = center - idx;
      const scaled = Math.PI * dx * cutoff;
      const sinc = Math.abs(scaled) < 1e-6 ? 1.0 : Math.sin(scaled) / scaled;

      // Blackman window over [-halfTaps, +halfTaps]
      const winPos = (dx + halfTaps) / (2 * halfTaps);
      const win =
        winPos <= 0 || winPos >= 1
          ? 0
          : 0.42 - 0.5 * Math.cos(2 * Math.PI * winPos) + 0.08 * Math.cos(4 * Math.PI * winPos);

      const w = sinc * win;
      acc += input[clampedIdx]! * w;
      weightSum += w;
    }

    out[i] = weightSum > 1e-6 ? acc / weightSum : input[Math.min(inLen - 1, Math.max(0, base))]!;
  }

  return out;
}

/**
 * Computes shifted audio start timestamp compensating for encoder priming samples
 * (default 1024 samples = ~23.22 ms at 44.1 kHz for AAC-LC) so remuxed A/V sync
 * remains within <20 ms of source timing.
 */
export function computeCompensatedAudioStartSec(
  sourceAudioStartSec: number,
  targetAudioCodec: 'aac' | 'opus' | 'pcm-s16',
  sampleRate = STREAMING_DSP_SAMPLE_RATE
): number {
  const primingSamples = targetAudioCodec === 'aac' ? 1024 : targetAudioCodec === 'opus' ? 312 : 0;
  const shiftSec = sampleRate > 0 ? primingSamples / sampleRate : 0;
  return sourceAudioStartSec - shiftSec;
}
