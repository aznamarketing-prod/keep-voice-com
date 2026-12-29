import { describe, it } from 'vitest';
import assert from 'node:assert/strict';
import {
  applySpeechProtectedPostDenoise,
  normalizeStereoTo44100,
  restoreStereoSampleRate,
  runSpleeterDualStemDsp44k,
  SPLEETER_SAMPLE_RATE,
  SPLEETER_TIME_FRAMES,
  SPLEETER_UNET_BINS,
  verifySpleeterColaRoundtrip,
} from './spleeterDsp';
import {
  assertAllowedFirstPartyModelUrl,
  computeSha256Hex,
  ensureSpleeterModelsLoaded,
  EXPECTED_ACCOMPANIMENT_T128_SHA256,
  EXPECTED_VOCALS_T128_SHA256,
  isValidPinnedSha256,
  SPLEETER_DUAL_INT8_MANIFEST,
} from './spleeterModelCache';
import { runWindowedSeparationPass } from './singleFilePipeline';

function computeRms(buf: Float32Array, start = 0, end = buf.length): number {
  const n = Math.max(1, end - start);
  let sumSq = 0;
  for (let i = start; i < end; i++) {
    const v = buf[i]!;
    sumSq += v * v;
  }
  return Math.sqrt(sumSq / n);
}

function computeSnrDb(reference: Float32Array, actual: Float32Array): number {
  assert.equal(actual.length, reference.length);
  let sigSq = 0;
  let errSq = 0;
  for (let i = 0; i < reference.length; i++) {
    const r = reference[i]!;
    const e = r - actual[i]!;
    sigSq += r * r;
    errSq += e * e;
  }
  if (errSq <= 0) return 200;
  return 10 * Math.log10(sigSq / errSq);
}

function synthesizeSine(
  length: number,
  sampleRate: number,
  freqHz: number,
  amplitude = 0.5,
  phase = 0
): Float32Array {
  const out = new Float32Array(length);
  const w = (2 * Math.PI * freqHz) / sampleRate;
  for (let i = 0; i < length; i++) {
    out[i] = amplitude * Math.sin(w * i + phase);
  }
  return out;
}

describe('Keep Voice v1.1.0 Dual-Stem T=128 Spleeter DSP & Two-Stage Post-Denoise', () => {
  it('achieves > 135 dB COLA reconstruction SNR across 4096-pt periodic Hann + 2/3 synthesis Hann including exact endpoints', () => {
    const totalSamples = SPLEETER_SAMPLE_RATE * 2 + 317; // Non-multiple of 1024 hop
    const signal = new Float32Array(totalSamples);
    for (let i = 0; i < totalSamples; i++) {
      const t = i / SPLEETER_SAMPLE_RATE;
      signal[i] =
        0.35 * Math.sin(2 * Math.PI * 220 * t + 0.3) +
        0.25 * Math.cos(2 * Math.PI * 1450 * t) +
        0.15 * Math.sin(2 * Math.PI * 6200 * t + 1.1);
    }

    const reconstructed = verifySpleeterColaRoundtrip(signal);
    assert.equal(reconstructed.length, totalSamples);

    const snrDb = computeSnrDb(signal, reconstructed);
    assert.ok(snrDb > 135, `Expected > 135 dB COLA roundtrip SNR, got ${snrDb.toFixed(2)} dB`);

    // Verify zero latency shift and unity sum right at sample 0 and sample N - 1
    assert.ok(
      Math.abs(reconstructed[0]! - signal[0]!) < 1e-5,
      `First sample drifted: expected ${signal[0]}, got ${reconstructed[0]}`
    );
    assert.ok(
      Math.abs(reconstructed[totalSamples - 1]! - signal[totalSamples - 1]!) < 1e-5,
      `Final sample drifted: expected ${signal[totalSamples - 1]}, got ${reconstructed[totalSamples - 1]}`
    );
  });

  it('produces bit-identical centered 64-hop T=128 output across dynamic batch sizes (splits=4 vs splits=1)', async () => {
    // 10.5 seconds at 44.1 kHz (~456 hops -> 8 interior 64-hop blocks -> 2 full 4-split batches)
    const totalSamples = Math.round(SPLEETER_SAMPLE_RATE * 10.5);
    const left = new Float32Array(totalSamples);
    const right = new Float32Array(totalSamples);
    for (let i = 0; i < totalSamples; i++) {
      const t = i / SPLEETER_SAMPLE_RATE;
      left[i] = 0.4 * Math.sin(2 * Math.PI * 330 * t) + 0.2 * Math.sin(2 * Math.PI * 1800 * t);
      right[i] = 0.35 * Math.cos(2 * Math.PI * 440 * t) + 0.18 * Math.sin(2 * Math.PI * 2400 * t);
    }

    // Deterministic mock Spleeter U-Net whose mask depends on temporal neighbors inside T=128
    const mockTemporalUnet = async (inputMag: Float32Array, numSplits: number) => {
      const vocalsMag = new Float32Array(inputMag.length);
      const accompanimentMag = new Float32Array(inputMag.length);
      const splitStride = SPLEETER_TIME_FRAMES * SPLEETER_UNET_BINS;
      const chStride = numSplits * splitStride;

      for (let ch = 0; ch < 2; ch++) {
        for (let s = 0; s < numSplits; s++) {
          const base = ch * chStride + s * splitStride;
          for (let t = 0; t < SPLEETER_TIME_FRAMES; t++) {
            const prevT = Math.max(0, t - 1);
            const nextT = Math.min(SPLEETER_TIME_FRAMES - 1, t + 1);
            for (let f = 0; f < SPLEETER_UNET_BINS; f++) {
              const cur = inputMag[base + t * SPLEETER_UNET_BINS + f]!;
              const prev = inputMag[base + prevT * SPLEETER_UNET_BINS + f]!;
              const next = inputMag[base + nextT * SPLEETER_UNET_BINS + f]!;
              const localAvg = (prev + cur + next) / 3;
              vocalsMag[base + t * SPLEETER_UNET_BINS + f] = localAvg * 0.85;
              accompanimentMag[base + t * SPLEETER_UNET_BINS + f] = cur * 0.35;
            }
          }
        }
      }
      return { vocalsMag, accompanimentMag };
    };

    const batched4 = await runSpleeterDualStemDsp44k(left, right, mockTemporalUnet, {
      maxBatchSplits: 4,
    });
    const single1 = await runSpleeterDualStemDsp44k(left, right, mockTemporalUnet, {
      maxBatchSplits: 1,
    });

    assert.equal(batched4.vocalsLeft44k.length, totalSamples);
    assert.equal(batched4.vocalsRight44k.length, totalSamples);
    assert.deepEqual(batched4.vocalsLeft44k, single1.vocalsLeft44k);
    assert.deepEqual(batched4.vocalsRight44k, single1.vocalsRight44k);
  });

  it('applies Power-2 soft Wiener ratio masking and gates > 11.025 kHz high-frequency air cleanly', async () => {
    const totalSamples = SPLEETER_SAMPLE_RATE * 2;
    // Mix a 1 kHz mid tone (< 11.025 kHz) and a 14 kHz high-frequency tone (> 11.025 kHz)
    const lowTone = synthesizeSine(totalSamples, SPLEETER_SAMPLE_RATE, 1000, 0.45);
    const highAirTone = synthesizeSine(totalSamples, SPLEETER_SAMPLE_RATE, 14000, 0.3);
    const mix = new Float32Array(totalSamples);
    for (let i = 0; i < totalSamples; i++) {
      mix[i] = lowTone[i]! + highAirTone[i]!;
    }

    // Case A: Pure accompaniment (mv = 0, ma = 1) -> both 1 kHz and >11.025 kHz cymbal air must be muted > 65 dB
    const muted = await runSpleeterDualStemDsp44k(mix, mix, async (inputMag) => ({
      vocalsMag: new Float32Array(inputMag.length),
      accompanimentMag: new Float32Array(inputMag.length).fill(1.0),
    }));
    const mutedRms = computeRms(muted.vocalsLeft44k, 4096, totalSamples - 4096);
    const inputRms = computeRms(mix, 4096, totalSamples - 4096);
    const attenuationDb = 20 * Math.log10(inputRms / Math.max(1e-12, mutedRms));
    assert.ok(
      attenuationDb > 65,
      `Expected > 65 dB suppression when accompaniment dominates, got ${attenuationDb.toFixed(1)} dB`
    );

    // Case B: Pure vocals (mv = 1, ma = 0) on isolated 14 kHz air tone -> hfGain = 1.0^2 * 0.35 = 0.35
    const vocalAirOut = await runSpleeterDualStemDsp44k(
      highAirTone,
      highAirTone,
      async (inputMag) => ({
        vocalsMag: new Float32Array(inputMag.length).fill(1.0),
        accompanimentMag: new Float32Array(inputMag.length),
      })
    );
    const airInRms = computeRms(highAirTone, 4096, totalSamples - 4096);
    const airOutRms = computeRms(vocalAirOut.vocalsLeft44k, 4096, totalSamples - 4096);
    const airRatio = airOutRms / airInRms;
    assert.ok(
      airRatio > 0.32 && airRatio < 0.38,
      `Expected gated >11.025 kHz vocal air gain ~0.35, got ${airRatio.toFixed(3)}`
    );
  });

  it('locks non-44.1 kHz audio via 20 kHz anti-aliasing low-pass + Hermite resampling and restores exact frame length', () => {
    const sr48k = 48000;
    const frames48k = sr48k; // 1.000 s = 48,000 samples
    const speech1k = synthesizeSine(frames48k, sr48k, 1000, 0.5);
    // 23,100 Hz sits above 44.1 kHz Nyquist (22,050 Hz) and would fold to 21,000 Hz without 20 kHz AA filter
    const ultrasonic23k = synthesizeSine(frames48k, sr48k, 23100, 0.5);

    const normSpeech = normalizeStereoTo44100(speech1k, speech1k, sr48k);
    assert.equal(normSpeech.left44k.length, SPLEETER_SAMPLE_RATE);
    const restoredSpeech = restoreStereoSampleRate(
      normSpeech.left44k,
      normSpeech.right44k,
      sr48k,
      normSpeech.inputFrames
    );
    assert.equal(restoredSpeech.vocalsLeft.length, frames48k);
    const speechOutRms = computeRms(restoredSpeech.vocalsLeft, 2000, frames48k - 2000);
    const speechInRms = computeRms(speech1k, 2000, frames48k - 2000);
    assert.ok(
      Math.abs(20 * Math.log10(speechOutRms / speechInRms)) < 0.35,
      '1 kHz speech band must survive 48k -> 44.1k -> 48k roundtrip within 0.35 dB'
    );

    const normUltra = normalizeStereoTo44100(ultrasonic23k, ultrasonic23k, sr48k);
    const ultra44kRms = computeRms(normUltra.left44k, 2000, normUltra.left44k.length - 2000);
    const ultraInRms = computeRms(ultrasonic23k, 2000, frames48k - 2000);
    const ultraCutDb = 20 * Math.log10(ultraInRms / Math.max(1e-9, ultra44kRms));
    assert.ok(
      ultraCutDb > 12,
      `Expected > 12 dB 20 kHz anti-aliasing attenuation at 23.1 kHz, got ${ultraCutDb.toFixed(2)} dB`
    );
  });

  it('reduces stationary background hiss in pauses while protecting 180-4000 Hz speech formants in Stage-2 post-denoise', () => {
    const sr = SPLEETER_SAMPLE_RATE;
    const totalSamples = sr * 2; // 2 seconds: 0..1s speech + hiss, 1..2s pause hiss only
    const left = new Float32Array(totalSamples);
    const right = new Float32Array(totalSamples);

    // Deterministic LCG pseudo-random stationary hiss
    let seed = 0x12345678;
    const nextNoise = () => {
      seed = (1664525 * seed + 1013904223) >>> 0;
      return (seed / 0xffffffff) * 2 - 1;
    };

    for (let i = 0; i < totalSamples; i++) {
      const t = i / sr;
      const hiss = 0.03 * nextNoise();
      const speech =
        i < sr
          ? 0.42 * Math.sin(2 * Math.PI * 520 * t) + 0.22 * Math.sin(2 * Math.PI * 1450 * t)
          : 0;
      left[i] = speech + hiss;
      right[i] = speech + hiss * 0.95;
    }

    const denoised = applySpeechProtectedPostDenoise(left, right, sr);
    assert.equal(denoised.vocalsLeft.length, totalSamples);
    assert.equal(denoised.vocalsRight.length, totalSamples);

    const speechInRms = computeRms(left, Math.floor(sr * 0.15), Math.floor(sr * 0.85));
    const speechOutRms = computeRms(
      denoised.vocalsLeft,
      Math.floor(sr * 0.15),
      Math.floor(sr * 0.85)
    );
    assert.ok(
      speechOutRms > speechInRms * 0.82,
      `Active speech formant energy must remain well-preserved (in=${speechInRms.toFixed(4)}, out=${speechOutRms.toFixed(4)})`
    );

    const pauseInRms = computeRms(left, Math.floor(sr * 1.35), Math.floor(sr * 1.9));
    const pauseOutRms = computeRms(
      denoised.vocalsLeft,
      Math.floor(sr * 1.35),
      Math.floor(sr * 1.9)
    );
    const pauseReductionDb = 20 * Math.log10(pauseInRms / Math.max(1e-9, pauseOutRms));
    assert.ok(
      pauseReductionDb > 6,
      `Expected > 6 dB stationary hiss reduction during non-speech pauses, got ${pauseReductionDb.toFixed(2)} dB`
    );
  });

  it('enforces first-party R2 HTTPS origin allowlist and pinned 64-hex SHA-256 verification on Spleeter ONNX weights', async () => {
    assert.equal(isValidPinnedSha256(EXPECTED_VOCALS_T128_SHA256), true);
    assert.equal(isValidPinnedSha256(EXPECTED_ACCOMPANIMENT_T128_SHA256), true);

    for (const stem of Object.values(SPLEETER_DUAL_INT8_MANIFEST.stems)) {
      assert.equal(isValidPinnedSha256(stem.sha256), true);
      assert.ok(stem.approxBytes > 25_000_000 && stem.approxBytes < 30_000_000);
      for (const url of stem.urls) {
        assert.equal(assertAllowedFirstPartyModelUrl(url), url);
      }
    }

    assert.throws(
      () => assertAllowedFirstPartyModelUrl('https://evil.example.com/vocals.t128.int8.onnx'),
      /Blocked non-allowlisted model origin/
    );
    assert.throws(
      () =>
        assertAllowedFirstPartyModelUrl(
          'http://downloads.keep-voice.com/models/spleeter-2stems-int8-t128/vocals.t128.int8.onnx'
        ),
      /Blocked non-allowlisted model origin/
    );

    const samplePayload = new TextEncoder().encode('tampered-onnx-bytes');
    const digest = await computeSha256Hex(samplePayload.buffer);
    assert.match(digest, /^[0-9a-f]{64}$/);

    const tamperedFetch: typeof fetch = async (input) => {
      const reqUrl = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      const resp = new Response(samplePayload, {
        status: 200,
        headers: { 'content-type': 'application/octet-stream' },
      });
      Object.defineProperty(resp, 'url', { value: reqUrl });
      return resp;
    };

    await assert.rejects(
      () => ensureSpleeterModelsLoaded({ fetchImpl: tamperedFetch }),
      /SHA-256 integrity mismatch/
    );
  });

  it('preserves distinct stereo vocalsLeft and vocalsRight across multi-window single-file streaming crossfades', async () => {
    const totalDurationSec = 4;
    const emittedLeft: Float32Array[] = [];
    const emittedRight: Float32Array[] = [];

    const summary = await runWindowedSeparationPass({
      totalDurationSec,
      windowDurationSec: 2,
      outerPadSec: 0.25,
      crossfadeSec: 0.2,
      requiresResampleTo48k: false,
      decodeWindow: async (win) => {
        const frames = Math.round((win.decodeEndSec - win.decodeStartSec) * SPLEETER_SAMPLE_RATE);
        const left = new Float32Array(frames);
        const right = new Float32Array(frames);
        const startFrame = Math.round(win.decodeStartSec * SPLEETER_SAMPLE_RATE);
        for (let i = 0; i < frames; i++) {
          const t = (startFrame + i) / SPLEETER_SAMPLE_RATE;
          left[i] = 0.5 * Math.sin(2 * Math.PI * 440 * t);
          right[i] = 0.2 * Math.cos(2 * Math.PI * 880 * t);
        }
        return {
          left,
          right,
          actualStartSec: win.decodeStartSec,
          sampleRate: SPLEETER_SAMPLE_RATE,
        };
      },
      separateWindow: async (pcm) => ({
        vocalsMono: pcm.left.slice(),
        vocalsRight: pcm.right.slice(),
        sampleRate: pcm.sampleRate,
        musicRemovedDb: 22.4,
        processingMs: 12,
        engineUsed: 'Spleeter Dual-Stem INT8 (T=128 ONNX)',
      }),
      onEmittedAudioSlice: async (slice) => {
        assert.ok(slice.rightPcm !== undefined, 'Expected distinct rightPcm stereo slice');
        assert.equal(slice.rightPcm.length, slice.monoPcm.length);
        emittedLeft.push(slice.monoPcm);
        emittedRight.push(slice.rightPcm);
      },
    });

    assert.equal(summary.totalWindows, 2);
    assert.equal(summary.emittedSamples44k, totalDurationSec * SPLEETER_SAMPLE_RATE);

    const leftTotal = emittedLeft.reduce((acc, c) => acc + c.length, 0);
    const rightTotal = emittedRight.reduce((acc, c) => acc + c.length, 0);
    assert.equal(leftTotal, totalDurationSec * SPLEETER_SAMPLE_RATE);
    assert.equal(rightTotal, totalDurationSec * SPLEETER_SAMPLE_RATE);

    const rmsL = computeRms(emittedLeft[0]!);
    const rmsR = computeRms(emittedRight[0]!);
    assert.ok(
      rmsL > 0.33 && rmsR < 0.16,
      `Expected distinct stereo amplitudes (L~0.354, R~0.141), got L=${rmsL.toFixed(3)}, R=${rmsR.toFixed(3)}`
    );
  });
});
