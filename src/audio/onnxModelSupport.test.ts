import { describe, expect, it } from 'vitest';
import { fftMixedRadix } from './fft';
import {
  isLegacyHostedModelRecord,
  LEGACY_HOSTED_MODEL_ID,
  type CachedOnnxModel,
} from '../storage/localVault';

describe('fftMixedRadix (6144-point 4D STFT support)', () => {
  it('accurately transforms and round-trips N=6144 (3 * 2048) signals', () => {
    const N = 6144;
    const targetBin = 42;
    const real = new Float32Array(N);
    const imag = new Float32Array(N);
    const orig = new Float32Array(N);

    for (let i = 0; i < N; i++) {
      const sample =
        Math.cos((2 * Math.PI * targetBin * i) / N) +
        0.35 * Math.sin((2 * Math.PI * 199 * i) / N);
      real[i] = sample;
      orig[i] = sample;
    }

    fftMixedRadix(real, imag, false);

    const mag42 = Math.hypot(real[targetBin]!, imag[targetBin]!);
    const magNeighbor = Math.hypot(real[targetBin + 1]!, imag[targetBin + 1]!);
    expect(Math.abs(mag42 - N / 2)).toBeLessThan(0.05);
    expect(magNeighbor).toBeLessThan(0.05);

    fftMixedRadix(real, imag, true);
    let maxErr = 0;
    for (let i = 0; i < N; i++) {
      const err = Math.abs(real[i]! - orig[i]!);
      if (err > maxErr) maxErr = err;
    }
    expect(maxErr).toBeLessThan(1e-5);
  });

  it('rejects unsupported non-2^k / non-3*2^k lengths', () => {
    const r = new Float32Array(100);
    const im = new Float32Array(100);
    expect(() => fftMixedRadix(r, im, false)).toThrow(/FFT length must be/);
  });
});

describe('legacy hosted model purge guard', () => {
  it('matches only the retired hosted model ID and leaves user-imported ONNX models untouched', () => {
    const userModel: CachedOnnxModel = {
      id: 'model-1700000000000-custom',
      name: 'my-local-model.onnx',
      sizeBytes: 4096,
      addedAt: 1,
      bytes: new Uint8Array(4096),
    };
    const userNamedModel: CachedOnnxModel = {
      id: 'model-1700000000001-user',
      name: 'user-imported-vocal.onnx',
      sizeBytes: 4096,
      addedAt: 2,
      bytes: new Uint8Array(4096),
    };
    const legacyHosted: CachedOnnxModel = {
      id: LEGACY_HOSTED_MODEL_ID,
      name: 'legacy-hosted.onnx',
      sizeBytes: 4096,
      addedAt: 3,
      bytes: new Uint8Array(4096),
    };

    expect(isLegacyHostedModelRecord(userModel)).toBe(false);
    expect(isLegacyHostedModelRecord(userNamedModel)).toBe(false);
    expect(isLegacyHostedModelRecord(legacyHosted)).toBe(true);
  });
});
