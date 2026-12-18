/**
 * Pure TypeScript 16-bit PCM WAV codec, waveform peak extractor, and formatting helpers.
 */

export interface StereoPcmData {
  left: Float32Array;
  right: Float32Array;
  sampleRate: number;
  channels: number;
}

export function encodeWav16BitStereo(
  left: Float32Array,
  right: Float32Array,
  sampleRate: number
): Uint8Array {
  const numFrames = Math.min(left.length, right.length);
  const numChannels = 2;
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const byteRate = sampleRate * blockAlign;
  const dataSize = numFrames * blockAlign;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  writeAscii(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeAscii(view, 8, 'WAVE');
  writeAscii(view, 12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true); // Bits per sample
  writeAscii(view, 36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < numFrames; i++) {
    const lSample = Math.max(-1, Math.min(1, left[i]!));
    const rSample = Math.max(-1, Math.min(1, right[i]!));
    view.setInt16(offset, lSample < 0 ? lSample * 0x8000 : lSample * 0x7fff, true);
    view.setInt16(offset + 2, rSample < 0 ? rSample * 0x8000 : rSample * 0x7fff, true);
    offset += 4;
  }

  return new Uint8Array(buffer);
}

export const MAX_WAV_DECODE_FRAMES = 48000 * 60 * 30; // 30 minutes at 48 kHz (~660 MB f32 stereo max)

export function decodeWavPcm(bytes: Uint8Array): StereoPcmData {
  if (bytes.byteLength < 44) {
    throw new Error('WAV file is too small or corrupted.');
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const riff = readAscii(view, 0, 4);
  const wave = readAscii(view, 8, 4);
  if (riff !== 'RIFF' || wave !== 'WAVE') {
    throw new Error('Invalid RIFF/WAVE header.');
  }

  let offset = 12;
  let foundFmt = false;
  let audioFormat = 1;
  let channels = 2;
  let sampleRate = 44100;
  let bitsPerSample = 16;
  let dataOffset = -1;
  let dataSize = 0;

  while (offset + 8 <= bytes.byteLength) {
    const chunkId = readAscii(view, offset, 4);
    const chunkSize = view.getUint32(offset + 4, true);
    const bodyStart = offset + 8;

    if (chunkSize > 0x7fffffff) {
      throw new Error('WAV chunk size exceeds supported bounds.');
    }

    if (chunkId === 'fmt ') {
      if (chunkSize < 16 || bodyStart + chunkSize > bytes.byteLength) {
        throw new Error('WAV fmt chunk is truncated or malformed.');
      }
      foundFmt = true;
      audioFormat = view.getUint16(bodyStart, true);
      channels = view.getUint16(bodyStart + 2, true);
      sampleRate = view.getUint32(bodyStart + 4, true);
      bitsPerSample = view.getUint16(bodyStart + 14, true);
    } else if (chunkId === 'data') {
      dataOffset = bodyStart;
      dataSize = Math.min(chunkSize, bytes.byteLength - bodyStart);
      break;
    }

    const paddedSize = chunkSize + (chunkSize % 2);
    const nextOffset = bodyStart + paddedSize;
    if (!Number.isFinite(nextOffset) || nextOffset <= offset) {
      throw new Error('Corrupted WAV chunk layout.');
    }
    offset = nextOffset;
  }

  if (!foundFmt) {
    throw new Error('WAV fmt chunk not found.');
  }
  if (dataOffset < 0) {
    throw new Error('WAV data chunk not found.');
  }
  if (audioFormat !== 1 && audioFormat !== 3) {
    throw new Error(`Unsupported WAV format code ${audioFormat}.`);
  }
  if (channels < 1 || channels > 8) {
    throw new Error(`Unsupported WAV channel count ${channels}.`);
  }
  if (sampleRate < 8000 || sampleRate > 192000) {
    throw new Error(`Unsupported WAV sample rate ${sampleRate} Hz.`);
  }
  if (
    bitsPerSample !== 8 &&
    bitsPerSample !== 16 &&
    bitsPerSample !== 24 &&
    bitsPerSample !== 32
  ) {
    throw new Error(`Unsupported WAV bit depth ${bitsPerSample}.`);
  }
  if (audioFormat === 3 && bitsPerSample !== 32) {
    throw new Error(`Unsupported IEEE float WAV bit depth ${bitsPerSample}.`);
  }

  const bytesPerSample = bitsPerSample / 8;
  const frameSize = channels * bytesPerSample;
  if (frameSize <= 0) {
    throw new Error('Invalid WAV frame size.');
  }
  const numFrames = Math.floor(dataSize / frameSize);
  if (numFrames > MAX_WAV_DECODE_FRAMES) {
    throw new Error(
      `WAV frame count (${numFrames}) exceeds browser safety limit (${MAX_WAV_DECODE_FRAMES}).`
    );
  }
  const left = new Float32Array(numFrames);
  const right = new Float32Array(numFrames);

  for (let i = 0; i < numFrames; i++) {
    const framePos = dataOffset + i * frameSize;
    const l = readSample(view, framePos, bitsPerSample, audioFormat);
    const r =
      channels > 1
        ? readSample(view, framePos + bytesPerSample, bitsPerSample, audioFormat)
        : l;
    left[i]! = l;
    right[i]! = r;
  }

  return { left, right, sampleRate, channels };
}

function readSample(
  view: DataView,
  pos: number,
  bitsPerSample: number,
  audioFormat: number
): number {
  if (audioFormat === 3 && bitsPerSample === 32) {
    return Math.max(-1, Math.min(1, view.getFloat32(pos, true)));
  }
  if (bitsPerSample === 16) {
    return view.getInt16(pos, true) / 32768;
  }
  if (bitsPerSample === 24) {
    const b0 = view.getUint8(pos);
    const b1 = view.getUint8(pos + 1);
    const b2 = view.getInt8(pos + 2);
    const val = (b2 << 16) | (b1 << 8) | b0;
    return val / 8388608;
  }
  if (bitsPerSample === 32) {
    return view.getInt32(pos, true) / 2147483648;
  }
  return (view.getUint8(pos) - 128) / 128;
}

function writeAscii(view: DataView, offset: number, text: string): void {
  for (let i = 0; i < text.length; i++) {
    view.setUint8(offset + i, text.charCodeAt(i));
  }
}

function readAscii(view: DataView, offset: number, length: number): string {
  let out = '';
  for (let i = 0; i < length; i++) {
    out += String.fromCharCode(view.getUint8(offset + i));
  }
  return out;
}

export function computeWaveformPeaks(
  left: Float32Array,
  right: Float32Array,
  buckets = 96
): number[] {
  const len = Math.min(left.length, right.length);
  if (len === 0 || buckets <= 0) {
    return new Array(Math.max(0, buckets)).fill(0);
  }
  const peaks: number[] = [];
  const step = len / buckets;
  let globalMax = 0.0001;

  for (let b = 0; b < buckets; b++) {
    const start = Math.floor(b * step);
    const end = Math.max(start + 1, Math.floor((b + 1) * step));
    let peak = 0;
    const stride = Math.max(1, Math.floor((end - start) / 64));
    for (let i = start; i < end && i < len; i += stride) {
      const v = Math.max(Math.abs(left[i]!), Math.abs(right[i]!));
      if (v > peak) peak = v;
    }
    if (peak > globalMax) globalMax = peak;
    peaks.push(peak);
  }

  return peaks.map((p) => Number((p / globalMax).toFixed(3)));
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  const tenths = Math.floor((seconds % 1) * 10);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${tenths}`;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const idx = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const value = bytes / Math.pow(1024, idx);
  return `${value.toFixed(idx === 0 ? 0 : 1)} ${units[idx]!}`;
}

export function buildCleanOutputName(originalName: string, extension = 'mp4'): string {
  const trimmed = originalName.trim() || 'video';
  const lastDot = trimmed.lastIndexOf('.');
  const stem = lastDot > 0 ? trimmed.slice(0, lastDot) : trimmed;
  const cleanExt = extension.replace(/^\./, '') || 'mp4';
  return `${stem}_no_music.${cleanExt}`;
}
