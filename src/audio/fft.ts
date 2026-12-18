/**
 * Pure TypeScript in-place radix-2 Cooley-Tukey FFT & IFFT.
 * Zero external dependencies so STFT vocal separation works everywhere offline.
 */

export function fftRadix2(real: Float32Array, imag: Float32Array, inverse = false): void {
  const n = real.length;
  if (n === 0 || (n & (n - 1)) !== 0) {
    throw new Error(`FFT length must be a power of 2, received ${n}`);
  }
  if (imag.length !== n) {
    throw new Error('Real and imaginary arrays must have equal length');
  }

  // Bit-reversal permutation
  let j = 0;
  for (let i = 1; i < n; i++) {
    let bit = n >> 1;
    while (j & bit) {
      j ^= bit;
      bit >>= 1;
    }
    j ^= bit;
    if (i < j) {
      const tr = real[i]!;
      real[i]! = real[j]!;
      real[j]! = tr;
      const ti = imag[i]!;
      imag[i]! = imag[j]!;
      imag[j]! = ti;
    }
  }

  const sign = inverse ? 1 : -1;
  for (let len = 2; len <= n; len <<= 1) {
    const half = len >> 1;
    const angle = (sign * 2 * Math.PI) / len;
    const wStepR = Math.cos(angle);
    const wStepI = Math.sin(angle);

    for (let i = 0; i < n; i += len) {
      let wR = 1;
      let wI = 0;
      for (let k = 0; k < half; k++) {
        const evenIdx = i + k;
        const oddIdx = evenIdx + half;

        const oddR = real[oddIdx]! * wR - imag[oddIdx]! * wI;
        const oddI = real[oddIdx]! * wI + imag[oddIdx]! * wR;

        real[oddIdx]! = real[evenIdx]! - oddR;
        imag[oddIdx]! = imag[evenIdx]! - oddI;
        real[evenIdx]! += oddR;
        imag[evenIdx]! += oddI;

        const nextWR = wR * wStepR - wI * wStepI;
        wI = wR * wStepI + wI * wStepR;
        wR = nextWR;
      }
    }
  }

  if (inverse) {
    const invN = 1 / n;
    for (let i = 0; i < n; i++) {
      real[i]! *= invN;
      imag[i]! *= invN;
    }
  }
}

export function createHannWindow(size: number): Float32Array {
  const win = new Float32Array(size);
  for (let i = 0; i < size; i++) {
    win[i]! = 0.5 * (1 - Math.cos((2 * Math.PI * i) / size));
  }
  return win;
}

const SQRT3_HALF = Math.sqrt(3) * 0.5;

interface MixedRadix3Cache {
  m: number;
  x0R: Float32Array;
  x0I: Float32Array;
  x1R: Float32Array;
  x1I: Float32Array;
  x2R: Float32Array;
  x2I: Float32Array;
  cos1: Float32Array;
  sin1: Float32Array;
  cos2: Float32Array;
  sin2: Float32Array;
}

const mixedRadix3Caches = new Map<number, MixedRadix3Cache>();

function getMixedRadix3Cache(n: number): MixedRadix3Cache {
  const existing = mixedRadix3Caches.get(n);
  if (existing) return existing;

  const m = n / 3;
  const cos1 = new Float32Array(m);
  const sin1 = new Float32Array(m);
  const cos2 = new Float32Array(m);
  const sin2 = new Float32Array(m);
  for (let p = 0; p < m; p++) {
    const angle1 = (2 * Math.PI * p) / n;
    cos1[p]! = Math.cos(angle1);
    sin1[p]! = Math.sin(angle1);
    const angle2 = angle1 * 2;
    cos2[p]! = Math.cos(angle2);
    sin2[p]! = Math.sin(angle2);
  }

  const cache: MixedRadix3Cache = {
    m,
    x0R: new Float32Array(m),
    x0I: new Float32Array(m),
    x1R: new Float32Array(m),
    x1I: new Float32Array(m),
    x2R: new Float32Array(m),
    x2I: new Float32Array(m),
    cos1,
    sin1,
    cos2,
    sin2,
  };
  mixedRadix3Caches.set(n, cache);
  return cache;
}

/**
 * In-place mixed-radix FFT supporting power-of-2 lengths (2^k) and 3*2^k lengths
 * such as N = 6144 (3 * 2048) used by 4D complex STFT ONNX models.
 */
export function fftMixedRadix(real: Float32Array, imag: Float32Array, inverse = false): void {
  const n = real.length;
  if (n === 0) {
    throw new Error('FFT length must be positive');
  }
  if (imag.length !== n) {
    throw new Error('Real and imaginary arrays must have equal length');
  }

  if ((n & (n - 1)) === 0) {
    fftRadix2(real, imag, inverse);
    return;
  }

  if (n % 3 !== 0) {
    throw new Error(`FFT length must be 2^k or 3*2^k, received ${n}`);
  }
  const m = n / 3;
  if ((m & (m - 1)) !== 0) {
    throw new Error(`FFT length must be 2^k or 3*2^k, received ${n}`);
  }

  const c = getMixedRadix3Cache(n);
  const { x0R, x0I, x1R, x1I, x2R, x2I, cos1, sin1, cos2, sin2 } = c;

  for (let r = 0; r < m; r++) {
    const idx = r * 3;
    x0R[r]! = real[idx]!;
    x0I[r]! = imag[idx]!;
    x1R[r]! = real[idx + 1]!;
    x1I[r]! = imag[idx + 1]!;
    x2R[r]! = real[idx + 2]!;
    x2I[r]! = imag[idx + 2]!;
  }

  fftRadix2(x0R, x0I, inverse);
  fftRadix2(x1R, x1I, inverse);
  fftRadix2(x2R, x2I, inverse);

  const sign = inverse ? 1 : -1;
  const scale = inverse ? 1 / 3 : 1;
  const m2 = m * 2;

  for (let p = 0; p < m; p++) {
    const aR = x0R[p]!;
    const aI = x0I[p]!;

    const w1R = cos1[p]!;
    const w1I = sign * sin1[p]!;
    const bR = x1R[p]! * w1R - x1I[p]! * w1I;
    const bI = x1R[p]! * w1I + x1I[p]! * w1R;

    const w2R = cos2[p]!;
    const w2I = sign * sin2[p]!;
    const cR = x2R[p]! * w2R - x2I[p]! * w2I;
    const cI = x2R[p]! * w2I + x2I[p]! * w2R;

    const sR = bR + cR;
    const sI = bI + cI;
    const dR = bR - cR;
    const dI = bI - cI;

    const midR = aR - 0.5 * sR;
    const midI = aI - 0.5 * sI;
    const rotR = -sign * SQRT3_HALF * dI;
    const rotI = sign * SQRT3_HALF * dR;

    real[p]! = (aR + sR) * scale;
    imag[p]! = (aI + sI) * scale;
    real[m + p]! = (midR + rotR) * scale;
    imag[m + p]! = (midI + rotI) * scale;
    real[m2 + p]! = (midR - rotR) * scale;
    imag[m2 + p]! = (midI - rotI) * scale;
  }
}
