import { describe, expect, it } from 'vitest';
import {
  buildStreamingWindows,
  computeCompensatedAudioStartSec,
  crossfadeSeam,
  OPUS_TARGET_SAMPLE_RATE,
  resampleAudioTrack,
  selectSingleFileWindowDurationSec,
  STREAMING_DSP_SAMPLE_RATE,
} from './streamingDspUtils';
import { runWindowedSeparationPass } from './singleFilePipeline';
import { selectNextCarriedCalibration, type SeparationCalibration } from './vocalSeparator';

describe('Phase 2 streaming DSP utilities', () => {
  it('selects 3-4 min windows on desktop and 90-120 s on mobile', () => {
    const stdDesktop = selectSingleFileWindowDurationSec(
      { isMobileDevice: false, deviceMemoryGb: 8, hardwareConcurrency: 8 },
      false
    );
    expect(stdDesktop.coreWindowSec).toBe(240);

    const entryDesktop = selectSingleFileWindowDurationSec(
      { isMobileDevice: false, deviceMemoryGb: 4, hardwareConcurrency: 4 },
      false
    );
    expect(entryDesktop.coreWindowSec).toBe(180);

    const ffmpegFallbackDesktop = selectSingleFileWindowDurationSec(
      { isMobileDevice: false, deviceMemoryGb: 16, hardwareConcurrency: 12 },
      true
    );
    expect(ffmpegFallbackDesktop.coreWindowSec).toBe(180);

    const highMobile = selectSingleFileWindowDurationSec(
      { isMobileDevice: true, deviceMemoryGb: 6, hardwareConcurrency: 6 },
      false
    );
    expect(highMobile.coreWindowSec).toBe(120);

    const compactMobile = selectSingleFileWindowDurationSec(
      { isMobileDevice: true, deviceMemoryGb: 3, hardwareConcurrency: 4 },
      false
    );
    expect(compactMobile.coreWindowSec).toBe(90);
  });

  it('produces unity-sum raised-cosine crossfades with zero sine seam discontinuity', () => {
    const n = Math.round(0.08 * STREAMING_DSP_SAMPLE_RATE); // 3528 samples
    const freq = 440;
    const prevTail = new Float32Array(n);
    const nextHead = new Float32Array(n);

    for (let i = 0; i < n; i++) {
      const sample = 0.6 * Math.sin((2 * Math.PI * freq * i) / STREAMING_DSP_SAMPLE_RATE);
      prevTail[i] = sample;
      nextHead[i] = sample;
    }

    const blended = crossfadeSeam(prevTail, nextHead);
    expect(blended).toHaveLength(n);

    let maxErr = 0;
    for (let i = 0; i < n; i++) {
      maxErr = Math.max(maxErr, Math.abs(blended[i]! - prevTail[i]!));
    }
    // Complementary wA + wB === 1 keeps identical signal within float32 rounding (< 1e-6)
    expect(maxErr).toBeLessThan(1e-6);
  });

  it('conserves exact sample count (zero drift) across 60-minute multi-window streaming', async () => {
    // Use accelerated test timeline (20 windows * 1.2s core = 24s) exercising 20-window boundary rounding
    const totalDurationSec = 24.0;
    const windowDurationSec = 1.2;
    const emittedChunks: Float32Array[] = [];

    const summary = await runWindowedSeparationPass({
      totalDurationSec,
      windowDurationSec,
      outerPadSec: 0.25,
      crossfadeSec: 0.08,
      requiresResampleTo48k: false,
      decodeWindow: async (win) => {
        const frames = Math.max(1, Math.round((win.decodeEndSec - win.decodeStartSec) * STREAMING_DSP_SAMPLE_RATE));
        const left = new Float32Array(frames);
        const right = new Float32Array(frames);
        for (let i = 0; i < frames; i++) {
          const absSec = win.decodeStartSec + i / STREAMING_DSP_SAMPLE_RATE;
          const tone = 0.4 * Math.sin(2 * Math.PI * 520 * absSec);
          left[i] = tone;
          right[i] = tone;
        }
        return {
          left,
          right,
          actualStartSec: win.decodeStartSec,
          sampleRate: STREAMING_DSP_SAMPLE_RATE,
        };
      },
      separateWindow: async (pcm) => ({
        vocalsMono: pcm.left,
        sampleRate: STREAMING_DSP_SAMPLE_RATE,
        musicRemovedDb: 12,
        processingMs: 1,
        engineUsed: 'test-stub',
      }),
      onEmittedAudioSlice: async (slice) => {
        emittedChunks.push(slice.monoPcm);
      },
    });

    expect(summary.totalWindows).toBe(20);
    const expectedTotalSamples = Math.round(totalDurationSec * STREAMING_DSP_SAMPLE_RATE);
    expect(summary.emittedSamples44k).toBe(expectedTotalSamples);

    const totalMerged = emittedChunks.reduce((acc, c) => acc + c.length, 0);
    expect(totalMerged).toBe(expectedTotalSamples);
  });

  it('never locks calibration onto a 4-minute music-only Window 0 intro and upgrades on speech Window 1', async () => {
    const musicFloor = new Float32Array(16).fill(0.5);
    const window0MusicOnly: SeparationCalibration = {
      rawSpeechRef: 0.015,
      postSpeechRef: 0.012,
      musicFloor,
      speechDetected: false,
      speechActiveRatio: 0.0,
    };
    const window1Speech: SeparationCalibration = {
      rawSpeechRef: 0.28,
      postSpeechRef: 0.24,
      musicFloor,
      speechDetected: true,
      speechActiveRatio: 0.32,
    };
    const window2LouderSpeech: SeparationCalibration = {
      rawSpeechRef: 0.42,
      postSpeechRef: 0.35,
      musicFloor,
      speechDetected: true,
      speechActiveRatio: 0.45,
    };

    // Window 0 music-only must return undefined rather than locking
    const afterWin0 = selectNextCarriedCalibration(undefined, window0MusicOnly);
    expect(afterWin0).toBeUndefined();

    // Window 1 clears speech detection -> initializes carried calibration
    const afterWin1 = selectNextCarriedCalibration(afterWin0, window1Speech);
    expect(afterWin1).toEqual(window1Speech);

    // Window 2 music-only must keep Window 1 speech calibration intact
    const afterWin2Music = selectNextCarriedCalibration(afterWin1, window0MusicOnly);
    expect(afterWin2Music).toEqual(window1Speech);

    // Window 3 stronger speech (>1.15x) upgrades carried calibration cleanly
    const afterWin3 = selectNextCarriedCalibration(afterWin2Music, window2LouderSpeech);
    expect(afterWin3).toEqual(window2LouderSpeech);
  });

  it('resamples 44.1 kHz cleanly to 48 kHz for WebM Opus boundary and aligns priming offset', () => {
    const durSec = 1.0;
    const n44 = STREAMING_DSP_SAMPLE_RATE * durSec;
    const src = new Float32Array(n44);
    for (let i = 0; i < n44; i++) {
      src[i] = 0.5 * Math.sin((2 * Math.PI * 1000 * i) / STREAMING_DSP_SAMPLE_RATE);
    }

    const out48 = resampleAudioTrack(src, STREAMING_DSP_SAMPLE_RATE, OPUS_TARGET_SAMPLE_RATE);
    expect(out48).toHaveLength(OPUS_TARGET_SAMPLE_RATE);

    // Measure correlation with reference 1 kHz sine at 48 kHz inside center [0.1s..0.9s]
    let dot = 0;
    let refSq = 0;
    for (let i = 4800; i < 43200; i++) {
      const ref = 0.5 * Math.sin((2 * Math.PI * 1000 * i) / OPUS_TARGET_SAMPLE_RATE);
      dot += out48[i]! * ref;
      refSq += ref * ref;
    }
    expect(dot / refSq).toBeGreaterThan(0.98);

    const aacShift = computeCompensatedAudioStartSec(0.5, 'aac', 44100);
    expect(Math.abs(aacShift - (0.5 - 1024 / 44100))).toBeLessThan(1e-7);

    const opusShift = computeCompensatedAudioStartSec(0.5, 'opus', 48000);
    expect(Math.abs(opusShift - (0.5 - 312 / 48000))).toBeLessThan(1e-7);
  });

  it('plans non-overlapping cores plus padding and trailing crossfade tails', () => {
    const windows = buildStreamingWindows(600, 240, 1.5, 0.08);
    expect(windows).toHaveLength(3);
    expect(windows[0]!.coreStartSec).toBe(0);
    expect(windows[0]!.decodeStartSec).toBe(0);
    expect(windows[0]!.trailingOverlapSec).toBe(0.08);
    expect(windows[1]!.coreStartSec).toBeCloseTo(200, 6);
    expect(windows[1]!.decodeStartSec).toBeCloseTo(198.5, 6);
    expect(windows[2]!.coreEndSec).toBe(600);
    expect(windows[2]!.trailingOverlapSec).toBe(0);
  });

  it('survives input ArrayBuffer detachment on final-window preview capture', async () => {
    let lastSampleStartWave: Float32Array | undefined;
    let lastSampleOutWave: Float32Array | undefined;

    const summary = await runWindowedSeparationPass({
      totalDurationSec: 4.0,
      windowDurationSec: 1.0,
      outerPadSec: 0.2,
      crossfadeSec: 0.05,
      requiresResampleTo48k: false,
      decodeWindow: async (win) => {
        const frames = Math.max(
          1,
          Math.round((win.decodeEndSec - win.decodeStartSec) * STREAMING_DSP_SAMPLE_RATE)
        );
        const left = new Float32Array(frames).fill(0.25);
        const right = new Float32Array(frames).fill(0.25);
        return {
          left,
          right,
          actualStartSec: win.decodeStartSec,
          sampleRate: STREAMING_DSP_SAMPLE_RATE,
        };
      },
      separateWindow: async (pcm) => {
        const out = new Float32Array(pcm.left.length).fill(0.125);
        // Simulate Web Worker transfer detaching both input ArrayBuffers
        structuredClone(pcm.left.buffer, { transfer: [pcm.left.buffer] });
        structuredClone(pcm.right.buffer, { transfer: [pcm.right.buffer] });
        return {
          vocalsMono: out,
          sampleRate: STREAMING_DSP_SAMPLE_RATE,
          musicRemovedDb: 10,
          processingMs: 2,
          engineUsed: 'detached-transfer-test',
        };
      },
      onEmittedAudioSlice: async () => undefined,
      onWindowComplete: (info) => {
        if (info.windowIndex === info.totalWindows - 1) {
          lastSampleStartWave = info.sampleStartWave;
          lastSampleOutWave = info.sampleOutWave;
        }
      },
    });

    expect(summary.totalWindows).toBe(4);
    expect(lastSampleStartWave).toBeDefined();
    expect(lastSampleStartWave!.buffer.byteLength).toBeGreaterThan(0);
    expect(lastSampleStartWave!.length).toBeGreaterThan(0);
    expect(lastSampleOutWave).toBeDefined();
    expect(lastSampleOutWave!.length).toBeGreaterThan(0);
  });
});

