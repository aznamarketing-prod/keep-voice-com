import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { isSafeWorkerFsFilename } from './ffmpegPipeline';
import {
  MAX_ONNX_MODEL_BYTES,
  validateOnnxInputDimensions,
  validateOnnxModelBytes,
} from './onnxSeparator';
import { decodeWavPcm, encodeWav16BitStereo, MAX_WAV_DECODE_FRAMES } from './wavCodec';

function buildMinimalWav(options: {
  audioFormat?: number;
  channels?: number;
  sampleRate?: number;
  bitsPerSample?: number;
  chunkId?: string;
  chunkSize?: number;
  includeData?: boolean;
}): Uint8Array {
  const buf = new ArrayBuffer(64);
  const view = new DataView(buf);
  const write = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i));
  };
  write(0, 'RIFF');
  view.setUint32(4, 56, true);
  write(8, 'WAVE');
  write(12, options.chunkId ?? 'fmt ');
  view.setUint32(16, options.chunkSize ?? 16, true);
  view.setUint16(20, options.audioFormat ?? 1, true);
  view.setUint16(22, options.channels ?? 2, true);
  view.setUint32(24, options.sampleRate ?? 44100, true);
  view.setUint32(28, 176400, true);
  view.setUint16(32, 4, true);
  view.setUint16(34, options.bitsPerSample ?? 16, true);
  if (options.includeData !== false) {
    write(36, 'data');
    view.setUint32(40, 8, true);
  }
  return new Uint8Array(buf);
}

describe('securityBounds: WAV decoder', () => {
  it('round-trips valid 16-bit stereo PCM', () => {
    const wav = encodeWav16BitStereo(new Float32Array([0.25, -0.5]), new Float32Array([0, 0.5]), 48000);
    const decoded = decodeWavPcm(wav);
    expect(decoded.sampleRate).toBe(48000);
    expect(decoded.channels).toBe(2);
    expect(decoded.left.length).toBe(2);
  });

  it('rejects truncated or missing fmt chunks and bogus header bounds', () => {
    expect(() => decodeWavPcm(new Uint8Array(12))).toThrow(/too small/i);
    expect(() => decodeWavPcm(buildMinimalWav({ chunkId: 'JUNK' }))).toThrow(/fmt chunk/i);
    expect(() => decodeWavPcm(buildMinimalWav({ chunkSize: 8 }))).toThrow(/truncated/i);
    expect(() => decodeWavPcm(buildMinimalWav({ chunkSize: 0x80000001 }))).toThrow(/bounds/i);
    expect(() => decodeWavPcm(buildMinimalWav({ channels: 64 }))).toThrow(/channel count/i);
    expect(() => decodeWavPcm(buildMinimalWav({ sampleRate: 999999 }))).toThrow(/sample rate/i);
    expect(() => decodeWavPcm(buildMinimalWav({ bitsPerSample: 12 }))).toThrow(/bit depth/i);
    expect(() => decodeWavPcm(buildMinimalWav({ includeData: false }))).toThrow(/data chunk/i);
    expect(MAX_WAV_DECODE_FRAMES).toBe(48000 * 60 * 30);
  });
});

describe('securityBounds: ONNX bytes & tensor bounds', () => {
  it('rejects empty and oversized ONNX model buffers', () => {
    expect(() => validateOnnxModelBytes(new Uint8Array(0))).toThrow(/empty/i);
    const oversized = { byteLength: MAX_ONNX_MODEL_BYTES + 1 } as unknown as Uint8Array;
    expect(() => validateOnnxModelBytes(oversized)).toThrow(/512 MiB/i);
    expect(() => validateOnnxModelBytes(new Uint8Array(16))).not.toThrow();
  });

  it('validates 3D waveform and 4D STFT input dimensions', () => {
    expect(validateOnnxInputDimensions([1, 2, 16384])).toEqual({
      kind: 'waveform3d',
      chunkLen: 16384,
    });
    expect(() => validateOnnxInputDimensions([1, 2, 128])).toThrow(/outside safe bounds/i);
    expect(() => validateOnnxInputDimensions([1, 2, 5000000])).toThrow(/outside safe bounds/i);

    expect(validateOnnxInputDimensions([1, 4, 3072, 256])).toEqual({
      kind: 'stft4d',
      freqBins: 3072,
      timeFrames: 256,
    });
    expect(() => validateOnnxInputDimensions([1, 4, 99999, 256])).toThrow(/freqBins/i);
    expect(() => validateOnnxInputDimensions([1, 4, 3072, 99999])).toThrow(/timeFrames/i);
    expect(() => validateOnnxInputDimensions([1, 3, 224, 224])).toThrow(/does not match/i);
  });
});

describe('securityBounds: WORKERFS filenames & CI workflows', () => {
  it('rejects path separators, traversal, and control characters in WORKERFS filenames', () => {
    expect(isSafeWorkerFsFilename('clip_01.mp4')).toBe(true);
    expect(isSafeWorkerFsFilename('../secret.mp4')).toBe(false);
    expect(isSafeWorkerFsFilename('dir/clip.mp4')).toBe(false);
    expect(isSafeWorkerFsFilename('dir\\clip.mp4')).toBe(false);
    expect(isSafeWorkerFsFilename('bad\u0000name.mp4')).toBe(false);
    expect(isSafeWorkerFsFilename('..')).toBe(false);
  });

  it('keeps workflow actions SHA-pinned and desktop FFmpeg network-disabled with verified digests', () => {
    const r2Workflow = fs.readFileSync(
      path.resolve('.github/workflows/build-and-publish-r2.yml'),
      'utf8'
    );
    expect(r2Workflow).toContain("FFMPEG_VERSION: '8.1.4'");
    expect(r2Workflow).toContain('FFMPEG_SOURCE_SHA256:');
    expect(r2Workflow).toContain('BTBN_WIN64_LGPL_SHA256:');
    expect(r2Workflow).toContain('--disable-network');
    expect(r2Workflow).toContain('--disable-demuxer=hls,concat,dash,rtsp,sdp,rtp,ffmetadata');
    expect(r2Workflow).toContain('ffmpeg -hide_banner -demuxers');
    expect(r2Workflow).toContain('LC_RPATH');
    expect(r2Workflow).toContain('Contents/Resources/NOTICE');
    expect(r2Workflow).toContain('--require-hashes --only-binary=:all:');
    expect(r2Workflow).toContain('requirements-ci.lock');
    expect(r2Workflow).toContain("6.2.2");
    expect(r2Workflow).toContain("PYINSTALLER_VERSION: '6.22.3'");
    expect(r2Workflow).toContain('environment: release');
    expect(r2Workflow).toContain('keep-voice-${RELEASE_TAG}-src.tar.gz');
    expect(r2Workflow).not.toMatch(/^\s+if:\s*.*\benv\./m);
    expect(r2Workflow).not.toMatch(/uses:\s+actions\/[a-z-]+@v\d+/);
    expect(fs.existsSync(path.resolve('requirements-ci.lock'))).toBe(true);

    expect(
      fs.existsSync(path.resolve('.github/workflows/sync-aistudio-to-main.yml'))
    ).toBe(false);

    const ciWorkflow = fs.readFileSync(
      path.resolve('.github/workflows/ci.yml'),
      'utf8'
    );
    expect(ciWorkflow).toContain('permissions:\n  contents: read');
    expect(ciWorkflow).toContain('persist-credentials: false');
    expect(ciWorkflow).toContain("bun-version: '1.4.5'");
    expect(ciWorkflow).toContain('bun install --frozen-lockfile');
    expect(ciWorkflow).toContain('bun run test');
    expect(ciWorkflow).toContain('node scripts/audit-licenses.mjs');
    expect(ciWorkflow).toContain('bun run build');
    expect(ciWorkflow).toContain('Signed-off-by:');
    expect(ciWorkflow).toContain('dependabot[bot]');
    expect(ciWorkflow).not.toContain('pull_request_target');
    expect(ciWorkflow).not.toMatch(/uses:\s+(?:actions|oven-sh)\/[a-z-]+@v\d+/);

    expect(fs.existsSync(path.resolve('.github/CODEOWNERS'))).toBe(true);
    expect(fs.existsSync(path.resolve('NOTICE'))).toBe(true);
  });
});
