/**
 * Portable browser audio/video engine asset loader (FFmpeg.wasm & ONNX Runtime Web).
 *
 * Resolves engine binaries from Cloudflare R2 (https://downloads.keep-voice.com/engines/)
 * by default — or an optional VITE_ENGINES_BASE_URL override — with automatic fallback to
 * Lovable Asset pointers (/__l5e/assets-v1/...) when running inside Lovable hosting.
 *
 * Explicitly validates response Content-Type (rejecting HTML redirects from SPA catch-alls)
 * and WebAssembly magic bytes (\0asm) before creating Blob URLs.
 */

export type EngineAssetKey =
  | 'ffmpegCoreJs'
  | 'ffmpegCoreWasm'
  | 'ortWasmMjs'
  | 'ortWasmBin';

export interface EngineAssetSpec {
  filename: string;
  mimeType: 'text/javascript' | 'application/wasm';
  lovableUrl: string;
  sha256: string;
}

export const DEFAULT_ENGINES_BASE_URL = 'https://downloads.keep-voice.com/engines';

export const ENGINE_ASSETS: Record<EngineAssetKey, EngineAssetSpec> = {
  ffmpegCoreJs: {
    filename: 'ffmpeg-core.js',
    mimeType: 'text/javascript',
    lovableUrl: '/__l5e/assets-v1/ad783958-eb08-4c08-883b-14760ab2ad4a/ffmpeg-core.js',
    sha256: '67a48f11645f85439f3fde4f2119042c16b374b910206b7a7a24f342e28dcae3',
  },
  ffmpegCoreWasm: {
    filename: 'ffmpeg-core.wasm',
    mimeType: 'application/wasm',
    lovableUrl: '/__l5e/assets-v1/5e9bee68-d8cc-49f9-b1dd-4e8aa5453ade/ffmpeg-core.wasm',
    sha256: '9f57947a5bd530d8f00c5b3f2cb2a3492faa7e5d823315342d6a8656d0a6b7b7',
  },
  ortWasmMjs: {
    filename: 'ort-wasm-simd-threaded.mjs',
    mimeType: 'text/javascript',
    lovableUrl: '/__l5e/assets-v1/932ea575-8b86-4729-bec2-1d2cc89a115b/ort-wasm-simd-threaded.mjs',
    sha256: '30ed0b5cd1182ede931fea448afb567d4dc705ec957af09f108a2be5f770dac3',
  },
  ortWasmBin: {
    filename: 'ort-wasm-simd-threaded.wasm',
    mimeType: 'application/wasm',
    lovableUrl: '/__l5e/assets-v1/407c03c9-76f0-42ac-ac73-35caab25e1f4/ort-wasm-simd-threaded.wasm',
    sha256: '4b884c203b0fa48d057be3332c65513ff85aa3c5bddd6946acc0fab7ecda001d',
  },
};

export const ENGINE_ASSET_KEYS: EngineAssetKey[] = [
  'ffmpegCoreJs',
  'ffmpegCoreWasm',
  'ortWasmMjs',
  'ortWasmBin',
];

export const ENGINE_CACHE_NAME = 'offline-wasm-engines';

export interface EngineEnvOverrides {
  VITE_ENGINES_BASE_URL?: string | undefined;
  VITE_FFMPEG_CORE_VERSION?: string | undefined;
  VITE_FFMPEG_CORE_JS_SHA256?: string | undefined;
  VITE_FFMPEG_CORE_WASM_SHA256?: string | undefined;
}

function readEnvVar(name: keyof EngineEnvOverrides, envOverride?: EngineEnvOverrides): string | undefined {
  if (envOverride) {
    return envOverride[name];
  }
  try {
    return import.meta.env[name] as string | undefined;
  } catch {
    return undefined;
  }
}

function sanitizeEnginesBaseUrl(raw: string | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/')) {
    if (trimmed.startsWith('//') || trimmed.includes('\\')) {
      return null;
    }
    return trimmed.replace(/\/+$/, '');
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    return trimmed.replace(/\/+$/, '');
  } catch {
    return null;
  }
}

export function getEnginesBaseUrl(envOverride?: EngineEnvOverrides): string {
  const raw = readEnvVar('VITE_ENGINES_BASE_URL', envOverride);
  return sanitizeEnginesBaseUrl(raw) ?? DEFAULT_ENGINES_BASE_URL;
}

function sanitizeCoreVersion(raw: string | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (!/^[a-zA-Z0-9._-]{1,32}$/.test(trimmed)) {
    return null;
  }
  return trimmed;
}

function sanitizeSha256Hex(raw: string | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim().toLowerCase();
  if (!/^[a-f0-9]{64}$/.test(trimmed)) {
    return null;
  }
  return trimmed;
}

export function getFfmpegCoreVersion(envOverride?: EngineEnvOverrides): string | null {
  const raw = readEnvVar('VITE_FFMPEG_CORE_VERSION', envOverride);
  return sanitizeCoreVersion(raw);
}

export function getExpectedEngineSha256(
  key: EngineAssetKey,
  url: string,
  envOverride?: EngineEnvOverrides
): string | null {
  const coreVersion =
    key === 'ffmpegCoreJs' || key === 'ffmpegCoreWasm'
      ? getFfmpegCoreVersion(envOverride)
      : null;

  if (coreVersion && url.includes(`ffmpeg-core-${coreVersion}.`)) {
    const rawHash =
      key === 'ffmpegCoreWasm'
        ? readEnvVar('VITE_FFMPEG_CORE_WASM_SHA256', envOverride)
        : readEnvVar('VITE_FFMPEG_CORE_JS_SHA256', envOverride);
    // Fail closed when a versioned core filename is configured without its matching SHA-256 env var.
    return sanitizeSha256Hex(rawHash);
  }

  return ENGINE_ASSETS[key].sha256;
}

export function getEngineCandidateUrls(
  key: EngineAssetKey,
  envOverride?: EngineEnvOverrides
): string[] {
  const spec = ENGINE_ASSETS[key];
  const baseUrl = getEnginesBaseUrl(envOverride);
  const candidates: string[] = [];

  // When a versioned LGPLv2.1 WASM core (e.g. VITE_FFMPEG_CORE_VERSION=lgpl-v1) is deployed
  // to R2 with matching SHA-256 hashes, try it first and keep the previous URL as rollback.
  const coreVersion =
    key === 'ffmpegCoreJs' || key === 'ffmpegCoreWasm'
      ? getFfmpegCoreVersion(envOverride)
      : null;

  if (coreVersion) {
    const ext = key === 'ffmpegCoreWasm' ? 'wasm' : 'js';
    const versionedUrl = `${baseUrl}/ffmpeg-core-${coreVersion}.${ext}`;
    if (getExpectedEngineSha256(key, versionedUrl, envOverride)) {
      candidates.push(versionedUrl);
    }
  }

  const primaryUrl = `${baseUrl}/${spec.filename}`;
  if (!candidates.includes(primaryUrl)) {
    candidates.push(primaryUrl);
  }
  if (!candidates.includes(spec.lovableUrl)) {
    candidates.push(spec.lovableUrl);
  }
  return candidates;
}

export function isValidEngineBuffer(
  buffer: ArrayBuffer,
  contentType: string | null,
  expectedMime: EngineAssetSpec['mimeType']
): boolean {
  const ct = (contentType ?? '').toLowerCase();
  if (ct.includes('text/html') || ct.includes('application/xhtml')) {
    return false;
  }
  if (buffer.byteLength < 16) {
    return false;
  }
  const bytes = new Uint8Array(buffer, 0, Math.min(32, buffer.byteLength));
  if (expectedMime === 'application/wasm') {
    // WebAssembly binary magic header: \0asm (0x00 0x61 0x73 0x6d)
    return bytes[0] === 0x00 && bytes[1] === 0x61 && bytes[2] === 0x73 && bytes[3] === 0x6d;
  }
  // Reject HTML documents even if served without a text/html content-type
  const prefix = new TextDecoder().decode(bytes).trimStart().toLowerCase();
  if (prefix.startsWith('<!doctype') || prefix.startsWith('<html')) {
    return false;
  }
  return true;
}

export async function sha256Hex(buffer: ArrayBuffer): Promise<string> {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) {
    const proto = typeof location !== 'undefined' ? location.protocol : '';
    const detail =
      proto === 'http:'
        ? 'Engine SHA-256 verification requires a secure context (HTTPS or localhost); crypto.subtle is unavailable on plain HTTP.'
        : 'Engine SHA-256 verification failed: Web Crypto API (crypto.subtle) is unavailable in this browser.';
    throw new Error(detail);
  }
  const digest = await subtle.digest('SHA-256', buffer);
  const bytes = new Uint8Array(digest);
  let hex = '';
  for (let i = 0; i < bytes.length; i++) {
    hex += bytes[i]!.toString(16).padStart(2, '0');
  }
  return hex;
}

export async function verifyEngineIntegrity(
  key: EngineAssetKey,
  url: string,
  buffer: ArrayBuffer,
  envOverride?: EngineEnvOverrides
): Promise<{ ok: true; digest: string } | { ok: false; reason: string }> {
  const expected = getExpectedEngineSha256(key, url, envOverride);
  if (!expected) {
    return {
      ok: false,
      reason: `missing pinned SHA-256 digest for ${url} (set VITE_FFMPEG_CORE_JS_SHA256 / VITE_FFMPEG_CORE_WASM_SHA256)`,
    };
  }
  try {
    const actual = await sha256Hex(buffer);
    if (actual !== expected) {
      return {
        ok: false,
        reason: `SHA-256 mismatch for ${url} (expected ${expected.slice(0, 12)}..., got ${actual.slice(0, 12)}...)`,
      };
    }
    return { ok: true, digest: actual };
  } catch (err) {
    return {
      ok: false,
      reason: err instanceof Error ? err.message : String(err),
    };
  }
}

export async function loadEngineBlobUrl(
  key: EngineAssetKey,
  onLog?: (msg: string) => void
): Promise<{ blobUrl: string; sourceUrl: string }> {
  const spec = ENGINE_ASSETS[key];
  const candidates = getEngineCandidateUrls(key);
  const errors: string[] = [];
  const cache =
    typeof caches !== 'undefined' ? await caches.open(ENGINE_CACHE_NAME).catch(() => null) : null;

  for (const url of candidates) {
    try {
      if (cache) {
        const cachedResp = await cache.match(url);
        if (cachedResp) {
          const cachedBuf = await cachedResp.arrayBuffer();
          const validBuf = isValidEngineBuffer(
            cachedBuf,
            cachedResp.headers.get('content-type'),
            spec.mimeType
          );
          const integrity = validBuf ? await verifyEngineIntegrity(key, url, cachedBuf) : null;
          if (validBuf && integrity?.ok) {
            const blob = new Blob([cachedBuf], { type: spec.mimeType });
            const blobUrl = URL.createObjectURL(blob);
            onLog?.(`Loaded verified ${spec.filename} from local cache (${cachedBuf.byteLength} bytes).`);
            return { blobUrl, sourceUrl: url };
          }
          await cache.delete(url).catch(() => undefined);
          if (integrity && !integrity.ok) {
            errors.push(`${url} (cached) -> ${integrity.reason}`);
          }
        }
      }

      const response = await fetch(url, { mode: 'cors' });
      if (!response.ok) {
        errors.push(`${url} -> HTTP ${response.status}`);
        continue;
      }
      const buffer = await response.arrayBuffer();
      if (!isValidEngineBuffer(buffer, response.headers.get('content-type'), spec.mimeType)) {
        errors.push(`${url} -> invalid ${spec.mimeType} payload (likely HTML fallback)`);
        continue;
      }
      const integrity = await verifyEngineIntegrity(key, url, buffer);
      if (!integrity.ok) {
        errors.push(`${url} -> ${integrity.reason}`);
        continue;
      }

      if (cache) {
        await cache
          .put(
            url,
            new Response(buffer, {
              headers: { 'content-type': spec.mimeType },
            })
          )
          .catch(() => undefined);
      }

      const blob = new Blob([buffer], { type: spec.mimeType });
      const blobUrl = URL.createObjectURL(blob);
      onLog?.(
        `Loaded and SHA-256 verified ${spec.filename} from ${url} (${buffer.byteLength} bytes).`
      );
      return { blobUrl, sourceUrl: url };
    } catch (err) {
      const reason = err instanceof Error ? err.message : String(err);
      errors.push(`${url} -> ${reason}`);
    }
  }

  throw new Error(
    `Failed to fetch verified ${spec.filename} from all configured engine endpoints (${errors.join('; ')})`
  );
}
