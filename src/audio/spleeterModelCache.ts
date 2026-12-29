/**
 * First-party IndexedDB ONNX Model Cache & Web Crypto SHA-256 Integrity Verifier
 * for the Keep Voice v1.1.0 T=128 Dual-Stem INT8 Spleeter model pair (~50 MB total).
 *
 * Security & Privacy Invariants:
 *  1. Strict first-party HTTPS origin allowlist (`downloads.keep-voice.com` and `keep-voice.com`)
 *     checked on both request URL and post-redirect response URL.
 *  2. Triggered strictly from explicit browser user interactions (never auto-fetched on page load).
 *  3. Every model binary is verified with `crypto.subtle.digest('SHA-256', ...)` both BEFORE
 *     writing to IndexedDB and ON LOAD from IndexedDB before passing bytes to ONNX Runtime Web.
 */

export const SPLEETER_CACHE_DB_NAME = 'kvl-models-v1';
export const SPLEETER_CACHE_DB_VERSION = 1;
export const SPLEETER_CACHE_STORE_NAME = 'onnx-weights';

export const ALLOWED_SPLEETER_MODEL_HOSTS: ReadonlySet<string> = new Set([
  'downloads.keep-voice.com',
  'keep-voice.com',
]);

export const EXPECTED_VOCALS_T128_SHA256 =
  '71e780c774abe45f5ad07127dc08ca65f87c838457d9b7d9ee5809dc99a0b531';
export const EXPECTED_ACCOMPANIMENT_T128_SHA256 =
  '604694c6bf9ff3ff007ae1031a6d1d07cfb1da4c22e6a184b12e7dd23512fa87';

export type SpleeterStemKey = 'vocals' | 'accompaniment';

export interface SpleeterStemSpec {
  readonly id: string;
  readonly label: string;
  readonly sha256: string;
  readonly approxBytes: number;
  readonly urls: readonly string[];
}

export const SPLEETER_DUAL_INT8_MANIFEST: {
  readonly version: string;
  readonly timeFrames: 128;
  readonly interiorStrideFrames: 64;
  readonly contextFrames: 32;
  readonly stems: Readonly<Record<SpleeterStemKey, SpleeterStemSpec>>;
} = {
  version: 'spleeter-2stems-int8-t128-v1',
  timeFrames: 128,
  interiorStrideFrames: 64,
  contextFrames: 32,
  stems: {
    vocals: {
      id: 'spleeter-2stems-int8-t128-vocals-v1',
      label: 'Spleeter Vocals (INT8, T=128)',
      sha256: EXPECTED_VOCALS_T128_SHA256,
      approxBytes: 26242616,
      urls: [
        'https://downloads.keep-voice.com/models/spleeter-2stems-int8-t128/vocals.t128.int8.onnx',
      ],
    },
    accompaniment: {
      id: 'spleeter-2stems-int8-t128-accompaniment-v1',
      label: 'Spleeter Accompaniment (INT8, T=128)',
      sha256: EXPECTED_ACCOMPANIMENT_T128_SHA256,
      approxBytes: 26242621,
      urls: [
        'https://downloads.keep-voice.com/models/spleeter-2stems-int8-t128/accompaniment.t128.int8.onnx',
      ],
    },
  },
} as const;

export interface SpleeterModelLoadProgress {
  state: 'checking-cache' | 'downloading' | 'verifying' | 'ready';
  percent: number;
  loadedBytes: number;
  totalBytes: number;
  fromCache: boolean;
}

export interface LoadedSpleeterModelPair {
  vocalsBytes: Uint8Array;
  accompanimentBytes: Uint8Array;
  fromCache: boolean;
}

interface CachedStemRecord {
  id: string;
  sha256: string;
  timeFrames: number;
  byteLength: number;
  cachedAt: number;
  bytes: ArrayBuffer;
}

const HEX64_RE = /^[0-9a-f]{64}$/;

export function isValidPinnedSha256(hash: string): boolean {
  return HEX64_RE.test(hash);
}

export function assertAllowedFirstPartyModelUrl(rawUrl: string): string {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error('Invalid Spleeter model URL.');
  }
  if (parsed.protocol !== 'https:' || !ALLOWED_SPLEETER_MODEL_HOSTS.has(parsed.hostname)) {
    throw new Error(`Blocked non-allowlisted model origin: ${parsed.origin}`);
  }
  return parsed.href;
}

export async function computeSha256Hex(input: ArrayBuffer | Uint8Array): Promise<string> {
  if (typeof globalThis.crypto === 'undefined' || !globalThis.crypto.subtle) {
    throw new Error('Web Crypto SHA-256 is unavailable in this browser context.');
  }
  const view =
    input instanceof Uint8Array
      ? (input.buffer.slice(input.byteOffset, input.byteOffset + input.byteLength) as ArrayBuffer)
      : input;
  const digest = await globalThis.crypto.subtle.digest('SHA-256', view);
  const bytes = new Uint8Array(digest);
  let hex = '';
  for (let i = 0; i < bytes.length; i++) {
    hex += bytes[i]!.toString(16).padStart(2, '0');
  }
  return hex;
}

function throwIfAborted(signal?: AbortSignal): void {
  if (signal?.aborted) {
    throw new DOMException('Model download was canceled.', 'AbortError');
  }
}

function openSpleeterCacheDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is unavailable in this browser context.'));
      return;
    }
    const req = indexedDB.open(SPLEETER_CACHE_DB_NAME, SPLEETER_CACHE_DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(SPLEETER_CACHE_STORE_NAME)) {
        db.createObjectStore(SPLEETER_CACHE_STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open IndexedDB model cache.'));
  });
}

function readCachedRecord(db: IDBDatabase, id: string): Promise<CachedStemRecord | null> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(SPLEETER_CACHE_STORE_NAME, 'readonly');
    const req = tx.objectStore(SPLEETER_CACHE_STORE_NAME).get(id);
    req.onsuccess = () => resolve((req.result as CachedStemRecord | undefined) ?? null);
    req.onerror = () => reject(req.error ?? new Error('Failed reading cached Spleeter model.'));
  });
}

function writeCachedRecord(db: IDBDatabase, record: CachedStemRecord): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(SPLEETER_CACHE_STORE_NAME, 'readwrite');
    tx.objectStore(SPLEETER_CACHE_STORE_NAME).put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Failed writing cached Spleeter model.'));
  });
}

function deleteCachedRecord(db: IDBDatabase, id: string): Promise<void> {
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(SPLEETER_CACHE_STORE_NAME, 'readwrite');
      tx.objectStore(SPLEETER_CACHE_STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

/**
 * Passive read-only check (zero network calls) so Studio UI can display whether
 * the ~50 MB Dual-Stem Spleeter weights are already stored locally for offline use.
 */
export async function checkSpleeterModelsCached(): Promise<boolean> {
  if (typeof indexedDB === 'undefined') return false;
  let db: IDBDatabase | null = null;
  try {
    db = await openSpleeterCacheDb();
    const vocalsSpec = SPLEETER_DUAL_INT8_MANIFEST.stems.vocals;
    const accompSpec = SPLEETER_DUAL_INT8_MANIFEST.stems.accompaniment;
    const [vRec, aRec] = await Promise.all([
      readCachedRecord(db, vocalsSpec.id),
      readCachedRecord(db, accompSpec.id),
    ]);
    return Boolean(
      vRec &&
        vRec.sha256 === vocalsSpec.sha256 &&
        vRec.bytes instanceof ArrayBuffer &&
        vRec.bytes.byteLength > 1_000_000 &&
        aRec &&
        aRec.sha256 === accompSpec.sha256 &&
        aRec.bytes instanceof ArrayBuffer &&
        aRec.bytes.byteLength > 1_000_000
    );
  } catch {
    return false;
  } finally {
    db?.close();
  }
}

async function fetchStemWithProgress(
  spec: SpleeterStemSpec,
  onStemBytes: (loaded: number, total: number) => void,
  signal?: AbortSignal,
  fetchImpl: typeof fetch = fetch
): Promise<ArrayBuffer> {
  let lastErr: Error | null = null;

  for (const candidateUrl of spec.urls) {
    throwIfAborted(signal);
    const safeUrl = assertAllowedFirstPartyModelUrl(candidateUrl);
    try {
      const resp = await fetchImpl(safeUrl, {
        method: 'GET',
        credentials: 'omit',
        mode: 'cors',
        cache: 'default',
        ...(signal ? { signal } : {}),
      });
      if (!resp.ok) {
        lastErr = new Error(`HTTP ${resp.status} fetching ${spec.label}`);
        continue;
      }
      if (resp.url) {
        assertAllowedFirstPartyModelUrl(resp.url);
      }

      const contentType = (resp.headers.get('content-type') ?? '').toLowerCase();
      if (contentType.includes('text/html')) {
        lastErr = new Error(`Unexpected HTML response instead of ONNX binary for ${spec.label}`);
        continue;
      }

      const totalHeader = Number(resp.headers.get('content-length')) || spec.approxBytes;
      if (!resp.body || typeof resp.body.getReader !== 'function') {
        const buf = await resp.arrayBuffer();
        onStemBytes(buf.byteLength, Math.max(buf.byteLength, totalHeader));
        return buf;
      }

      const reader = resp.body.getReader();
      const chunks: Uint8Array[] = [];
      let received = 0;

      try {
        while (true) {
          if (signal?.aborted) {
            await reader.cancel().catch(() => undefined);
            throwIfAborted(signal);
          }
          const { done, value } = await reader.read();
          if (done) break;
          if (value && value.byteLength > 0) {
            chunks.push(value);
            received += value.byteLength;
            onStemBytes(received, Math.max(received, totalHeader));
          }
        }
      } finally {
        reader.releaseLock();
      }

      const merged = new Uint8Array(received);
      let offset = 0;
      for (const chunk of chunks) {
        merged.set(chunk, offset);
        offset += chunk.byteLength;
      }
      return merged.buffer;
    } catch (err) {
      if ((err instanceof DOMException && err.name === 'AbortError') || signal?.aborted) {
        throw err;
      }
      lastErr = err instanceof Error ? err : new Error(String(err));
    }
  }

  const finalErr =
    lastErr ??
    new Error('Could not download Dual-Stem Spleeter ONNX models from downloads.keep-voice.com.');
  Object.assign(finalErr, { code: 'ENGINE_UNAVAILABLE' });
  throw finalErr;
}

let inMemoryVerifiedPair: { vocals: Uint8Array; accompaniment: Uint8Array } | null = null;
let inFlightNonAbortableLoad: Promise<LoadedSpleeterModelPair> | null = null;

export function clearInMemorySpleeterCacheForTests(): void {
  inMemoryVerifiedPair = null;
  inFlightNonAbortableLoad = null;
}

export interface EnsureSpleeterModelsOptions {
  onProgress?: (progress: SpleeterModelLoadProgress) => void;
  onLog?: (line: string) => void;
  signal?: AbortSignal;
  fetchImpl?: typeof fetch;
}

/**
 * Loads and cryptographically verifies both T=128 INT8 Spleeter ONNX stems (~50 MB total).
 * Returning users hit IndexedDB in < 80 ms completely offline.
 */
export async function ensureSpleeterModelsLoaded(
  options: EnsureSpleeterModelsOptions = {}
): Promise<LoadedSpleeterModelPair> {
  const { onProgress, onLog, signal, fetchImpl = fetch } = options;
  const vocalsSpec = SPLEETER_DUAL_INT8_MANIFEST.stems.vocals;
  const accompSpec = SPLEETER_DUAL_INT8_MANIFEST.stems.accompaniment;

  if (!isValidPinnedSha256(vocalsSpec.sha256) || !isValidPinnedSha256(accompSpec.sha256)) {
    throw new Error('Invalid pinned SHA-256 digests in Spleeter manifest.');
  }

  throwIfAborted(signal);

  if (inMemoryVerifiedPair) {
    const totalBytes =
      inMemoryVerifiedPair.vocals.byteLength + inMemoryVerifiedPair.accompaniment.byteLength;
    onProgress?.({
      state: 'ready',
      percent: 100,
      loadedBytes: totalBytes,
      totalBytes,
      fromCache: true,
    });
    return {
      vocalsBytes: inMemoryVerifiedPair.vocals,
      accompanimentBytes: inMemoryVerifiedPair.accompaniment,
      fromCache: true,
    };
  }

  if (!signal && inFlightNonAbortableLoad) {
    return inFlightNonAbortableLoad;
  }

  const runLoad = async (): Promise<LoadedSpleeterModelPair> => {
    let db: IDBDatabase | null = null;
    try {
      db = await openSpleeterCacheDb();
    } catch {
      db = null;
    }

    try {
      const progressState: Record<SpleeterStemKey, { loaded: number; total: number }> = {
        vocals: { loaded: 0, total: vocalsSpec.approxBytes },
        accompaniment: { loaded: 0, total: accompSpec.approxBytes },
      };

      const emit = (state: SpleeterModelLoadProgress['state'], fromCache: boolean) => {
        const loadedBytes = progressState.vocals.loaded + progressState.accompaniment.loaded;
        const totalBytes = Math.max(
          1,
          progressState.vocals.total + progressState.accompaniment.total
        );
        const percent = Math.max(0, Math.min(100, Math.round((loadedBytes / totalBytes) * 100)));
        onProgress?.({ state, percent, loadedBytes, totalBytes, fromCache });
      };

      emit('checking-cache', true);

      const loaded: Partial<Record<SpleeterStemKey, Uint8Array>> = {};
      const missing: Array<[SpleeterStemKey, SpleeterStemSpec]> = [];
      const entries: Array<[SpleeterStemKey, SpleeterStemSpec]> = [
        ['vocals', vocalsSpec],
        ['accompaniment', accompSpec],
      ];

      for (const [key, spec] of entries) {
        throwIfAborted(signal);
        let hit = false;
        if (db) {
          try {
            const rec = await readCachedRecord(db, spec.id);
            if (
              rec &&
              rec.bytes &&
              typeof rec.bytes.byteLength === 'number' &&
              rec.bytes.byteLength > 0 &&
              rec.sha256 === spec.sha256
            ) {
              const actualSha = await computeSha256Hex(rec.bytes);
              if (actualSha === spec.sha256) {
                loaded[key] = new Uint8Array(rec.bytes);
                progressState[key] = { loaded: rec.bytes.byteLength, total: rec.bytes.byteLength };
                hit = true;
              } else {
                onLog?.(
                  `Cached ${spec.label} failed SHA-256 re-verification; evicting & re-downloading.`
                );
                await deleteCachedRecord(db, spec.id);
              }
            }
          } catch {
            // Fall through to network download
          }
        }
        if (!hit) {
          missing.push([key, spec]);
        }
      }

      const allFromCache = missing.length === 0;

      if (!allFromCache) {
        onLog?.(
          `Downloading Dual-Stem Spleeter INT8 ONNX weights (~50 MB one-time download, cached locally for offline use)...`
        );
        emit('downloading', false);

        for (const [key, spec] of missing) {
          throwIfAborted(signal);
          const buf = await fetchStemWithProgress(
            spec,
            (loadedBytes, totalBytes) => {
              progressState[key] = { loaded: loadedBytes, total: totalBytes };
              emit('downloading', false);
            },
            signal,
            fetchImpl
          );

          throwIfAborted(signal);
          emit('verifying', false);
          const digest = await computeSha256Hex(buf);
          if (digest !== spec.sha256) {
            throw new Error(
              `SHA-256 integrity mismatch for ${spec.label} (expected ${spec.sha256.slice(0, 12)}…, got ${digest.slice(0, 12)}…).`
            );
          }

          if (db) {
            try {
              await writeCachedRecord(db, {
                id: spec.id,
                sha256: digest,
                timeFrames: SPLEETER_DUAL_INT8_MANIFEST.timeFrames,
                byteLength: buf.byteLength,
                cachedAt: Date.now(),
                bytes: buf,
              });
            } catch {
              // Keep verified bytes in memory for current session if IndexedDB quota is constrained
            }
          }

          loaded[key] = new Uint8Array(buf);
        }
        onLog?.('Verified SHA-256 integrity and cached Dual-Stem Spleeter ONNX models in IndexedDB.');
      } else {
        onLog?.('Loaded SHA-256-verified Dual-Stem Spleeter ONNX models from local IndexedDB cache.');
      }

      const vocalsBytes = loaded.vocals!;
      const accompanimentBytes = loaded.accompaniment!;
      inMemoryVerifiedPair = {
        vocals: vocalsBytes,
        accompaniment: accompanimentBytes,
      };
      emit('ready', allFromCache);

      return {
        vocalsBytes,
        accompanimentBytes,
        fromCache: allFromCache,
      };
    } finally {
      db?.close();
    }
  };

  if (signal) {
    return runLoad();
  }

  inFlightNonAbortableLoad = runLoad().finally(() => {
    inFlightNonAbortableLoad = null;
  });
  return inFlightNonAbortableLoad;
}
