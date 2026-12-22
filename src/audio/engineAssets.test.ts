import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { test } from 'vitest';
import assert from 'node:assert/strict';
import {
  DEFAULT_ENGINES_BASE_URL,
  ENGINE_ASSETS,
  ENGINE_ASSET_KEYS,
  getEngineCandidateUrls,
  getEnginesBaseUrl,
  getExpectedEngineSha256,
  getFfmpegCoreVersion,
  isValidEngineBuffer,
  verifyEngineIntegrity,
} from './engineAssets';

test('engineAssets defaults to Cloudflare R2 /engines/ with Lovable asset fallback', () => {
  assert.equal(getEnginesBaseUrl({}), DEFAULT_ENGINES_BASE_URL);
  assert.equal(getFfmpegCoreVersion({}), null);
  assert.deepEqual(getEngineCandidateUrls('ffmpegCoreWasm', {}), [
    'https://downloads.keep-voice.com/engines/ffmpeg-core.wasm',
    '/__l5e/assets-v1/5e9bee68-d8cc-49f9-b1dd-4e8aa5453ade/ffmpeg-core.wasm',
  ]);
  assert.deepEqual(getEngineCandidateUrls('ortWasmMjs', {}), [
    'https://downloads.keep-voice.com/engines/ort-wasm-simd-threaded.mjs',
    '/__l5e/assets-v1/932ea575-8b86-4729-bec2-1d2cc89a115b/ort-wasm-simd-threaded.mjs',
  ]);
});

test('engineAssets fails closed on unhashed versioned overrides and prioritizes verified versioned LGPL WASM core', () => {
  assert.equal(getFfmpegCoreVersion({ VITE_FFMPEG_CORE_VERSION: 'lgpl-v1' }), 'lgpl-v1');
  assert.equal(getFfmpegCoreVersion({ VITE_FFMPEG_CORE_VERSION: '../bad/path' }), null);

  // Without matching SHA-256 env vars, unhashed versioned URL fails closed and is omitted
  assert.equal(
    getExpectedEngineSha256(
      'ffmpegCoreWasm',
      'https://downloads.keep-voice.com/engines/ffmpeg-core-lgpl-v1.wasm',
      { VITE_FFMPEG_CORE_VERSION: 'lgpl-v1' }
    ),
    null
  );
  assert.deepEqual(
    getEngineCandidateUrls('ffmpegCoreWasm', { VITE_FFMPEG_CORE_VERSION: 'lgpl-v1' }),
    [
      'https://downloads.keep-voice.com/engines/ffmpeg-core.wasm',
      '/__l5e/assets-v1/5e9bee68-d8cc-49f9-b1dd-4e8aa5453ade/ffmpeg-core.wasm',
    ]
  );

  const validHashA = 'a'.repeat(64);
  const validHashB = 'b'.repeat(64);
  assert.deepEqual(
    getEngineCandidateUrls('ffmpegCoreWasm', {
      VITE_FFMPEG_CORE_VERSION: 'lgpl-v1',
      VITE_FFMPEG_CORE_WASM_SHA256: validHashA,
    }),
    [
      'https://downloads.keep-voice.com/engines/ffmpeg-core-lgpl-v1.wasm',
      'https://downloads.keep-voice.com/engines/ffmpeg-core.wasm',
      '/__l5e/assets-v1/5e9bee68-d8cc-49f9-b1dd-4e8aa5453ade/ffmpeg-core.wasm',
    ]
  );
  assert.deepEqual(
    getEngineCandidateUrls('ffmpegCoreJs', {
      VITE_FFMPEG_CORE_VERSION: 'lgpl-v1',
      VITE_FFMPEG_CORE_JS_SHA256: validHashB,
    }),
    [
      'https://downloads.keep-voice.com/engines/ffmpeg-core-lgpl-v1.js',
      'https://downloads.keep-voice.com/engines/ffmpeg-core.js',
      '/__l5e/assets-v1/ad783958-eb08-4c08-883b-14760ab2ad4a/ffmpeg-core.js',
    ]
  );
  // ONNX Runtime assets are unaffected by FFmpeg core versioning
  assert.deepEqual(
    getEngineCandidateUrls('ortWasmBin', { VITE_FFMPEG_CORE_VERSION: 'lgpl-v1' }),
    [
      'https://downloads.keep-voice.com/engines/ort-wasm-simd-threaded.wasm',
      '/__l5e/assets-v1/407c03c9-76f0-42ac-ac73-35caab25e1f4/ort-wasm-simd-threaded.wasm',
    ]
  );
});

test('engineAssets pins valid 64-hex SHA-256 digests and verifies buffer integrity', async () => {
  for (const key of ENGINE_ASSET_KEYS) {
    assert.match(ENGINE_ASSETS[key].sha256, /^[a-f0-9]{64}$/, `${key} must pin lowercase 64-hex SHA-256`);
  }

  const fakeBytes = new TextEncoder().encode('hello engine');
  const mismatch = await verifyEngineIntegrity(
    'ffmpegCoreJs',
    'https://downloads.keep-voice.com/engines/ffmpeg-core.js',
    fakeBytes.buffer
  );
  assert.equal(mismatch.ok, false);

  const digestBuf = await crypto.subtle.digest('SHA-256', fakeBytes);
  const digestHex = Array.from(new Uint8Array(digestBuf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  const verified = await verifyEngineIntegrity(
    'ffmpegCoreJs',
    'https://downloads.keep-voice.com/engines/ffmpeg-core-custom.js',
    fakeBytes.buffer,
    {
      VITE_FFMPEG_CORE_VERSION: 'custom',
      VITE_FFMPEG_CORE_JS_SHA256: digestHex,
    }
  );
  assert.equal(verified.ok, true);
});

test('engineAssets supports valid VITE_ENGINES_BASE_URL overrides and rejects unsafe schemes', () => {
  assert.equal(
    getEnginesBaseUrl({ VITE_ENGINES_BASE_URL: 'https://cdn.example.com/engines/' }),
    'https://cdn.example.com/engines'
  );
  assert.equal(getEnginesBaseUrl({ VITE_ENGINES_BASE_URL: '/engines/' }), '/engines');
  assert.equal(
    getEnginesBaseUrl({ VITE_ENGINES_BASE_URL: 'javascript:alert(1)' }),
    DEFAULT_ENGINES_BASE_URL
  );
  assert.equal(
    getEnginesBaseUrl({ VITE_ENGINES_BASE_URL: '//example.com/engines' }),
    DEFAULT_ENGINES_BASE_URL
  );
  assert.equal(
    getEnginesBaseUrl({ VITE_ENGINES_BASE_URL: '/\\example.com/engines' }),
    DEFAULT_ENGINES_BASE_URL
  );
});

test('isValidEngineBuffer rejects HTML redirect fallbacks and validates WASM magic header', () => {
  const htmlBytes = new TextEncoder().encode('<!DOCTYPE html><html><body>Home</body></html>');
  assert.equal(isValidEngineBuffer(htmlBytes.buffer, 'text/html', 'text/javascript'), false);
  assert.equal(isValidEngineBuffer(htmlBytes.buffer, 'application/octet-stream', 'text/javascript'), false);
  assert.equal(isValidEngineBuffer(htmlBytes.buffer, 'text/html', 'application/wasm'), false);

  const validJs = new TextEncoder().encode('export default function createFFmpegCore() {}');
  assert.equal(isValidEngineBuffer(validJs.buffer, 'text/javascript', 'text/javascript'), true);

  const validWasm = new Uint8Array([0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00, 0, 0, 0, 0, 0, 0, 0, 0]);
  assert.equal(isValidEngineBuffer(validWasm.buffer, 'application/wasm', 'application/wasm'), true);

  const badWasm = new Uint8Array([0x3c, 0x21, 0x44, 0x4f, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
  assert.equal(isValidEngineBuffer(badWasm.buffer, 'application/wasm', 'application/wasm'), false);
});

test('browser audio pipeline contains zero GPL/nonfree video encoder references', () => {
  const files = [
    resolve(process.cwd(), 'src/audio/ffmpegPipeline.ts'),
    resolve(process.cwd(), 'src/audio/videoPlanner.ts'),
    resolve(process.cwd(), 'src/audio/preflightChecks.ts'),
    resolve(process.cwd(), 'src/components/StudioView.tsx'),
  ];
  for (const file of files) {
    const content = readFileSync(file, 'utf8');
    assert.equal(
      /libx264|libx265|libfdk_aac|--enable-gpl|Shrink Size|switch-to-resize|resized-crf/i.test(content),
      false,
      `${file} must not reference GPL video encoders or removed Shrink Size mode`
    );
  }
});
