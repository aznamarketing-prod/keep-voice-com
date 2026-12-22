/**
 * Lightweight browser persistence:
 *  - Reusable ONNX neural models & verified WASM engine caches live in IndexedDB / Cache API.
 *  - Local failure diagnostics live in localStorage (device-only, never uploaded).
 */

export interface CachedOnnxModel {
  id: string;
  name: string;
  sizeBytes: number;
  addedAt: number;
  bytes: Uint8Array;
}

const DB_NAME = 'VocalPureDB';
const DB_VERSION = 2;
const STORE_MODELS = 'models';

const FAILURE_DIAGNOSTICS_KEY = 'vocalpure_failure_diagnostics_v1';
const FAILURE_DIAGNOSTICS_LIMIT = 20;

/** Device-local record of failed attempts (never uploaded) so memory budgets can be tuned from real failures. */
export function listFailureDiagnostics(): string[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(FAILURE_DIAGNOSTICS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function appendFailureDiagnostic(line: string): string[] {
  const next = [...listFailureDiagnostics(), line].slice(-FAILURE_DIAGNOSTICS_LIMIT);
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(FAILURE_DIAGNOSTICS_KEY, JSON.stringify(next));
    } catch {
      // Storage full or blocked: diagnostics are best-effort.
    }
  }
  return next;
}

function openModelDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is unavailable in this browser context.'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      // Clean up legacy heavy video-blob store if upgrading from v1
      if (db.objectStoreNames.contains('projects')) {
        db.deleteObjectStore('projects');
      }
      if (!db.objectStoreNames.contains(STORE_MODELS)) {
        db.createObjectStore(STORE_MODELS, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open IndexedDB.'));
  });
}

export async function saveCachedModel(model: CachedOnnxModel): Promise<void> {
  const db = await openModelDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_MODELS, 'readwrite');
    tx.objectStore(STORE_MODELS).put(model);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('Failed to cache ONNX model.'));
    };
  });
}

export async function listCachedModels(): Promise<CachedOnnxModel[]> {
  const db = await openModelDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_MODELS, 'readonly');
    const req = tx.objectStore(STORE_MODELS).getAll();
    req.onsuccess = () => {
      db.close();
      const items = (req.result as CachedOnnxModel[]) || [];
      items.sort((a, b) => b.addedAt - a.addedAt);
      resolve(items);
    };
    req.onerror = () => {
      db.close();
      reject(req.error ?? new Error('Failed to read cached models.'));
    };
  });
}

export const LEGACY_HOSTED_MODEL_ID = 'uvr-mdx-net-voc-ft';

/**
 * Identifies only the retired hosted model record so boot-time cleanup
 * removes it without touching any user-imported local ONNX files.
 */
export function isLegacyHostedModelRecord(record: Pick<CachedOnnxModel, 'id'>): boolean {
  return record.id === LEGACY_HOSTED_MODEL_ID;
}

export async function purgeLegacyHostedModels(): Promise<number> {
  if (typeof indexedDB === 'undefined') return 0;
  try {
    const existing = await listCachedModels();
    const toRemove = existing.filter(isLegacyHostedModelRecord);
    for (const item of toRemove) {
      await deleteCachedModel(item.id);
    }
    return toRemove.length;
  } catch {
    return 0;
  }
}

export async function deleteCachedModel(id: string): Promise<void> {
  const db = await openModelDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_MODELS, 'readwrite');
    tx.objectStore(STORE_MODELS).delete(id);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('Failed to delete cached model.'));
    };
  });
}

export async function getBrowserStorageQuota(): Promise<{ usageBytes: number; quotaBytes: number }> {
  if (typeof navigator !== 'undefined' && navigator.storage?.estimate) {
    const est = await navigator.storage.estimate();
    return {
      usageBytes: est.usage ?? 0,
      quotaBytes: est.quota ?? 0,
    };
  }
  return { usageBytes: 0, quotaBytes: 0 };
}

export async function preCacheOfflineEngineFiles(): Promise<boolean> {
  if (typeof caches === 'undefined') return false;
  try {
    const {
      ENGINE_ASSETS,
      ENGINE_ASSET_KEYS,
      ENGINE_CACHE_NAME,
      getEngineCandidateUrls,
      isValidEngineBuffer,
      verifyEngineIntegrity,
    } = await import('../audio/engineAssets');
    const cache = await caches.open(ENGINE_CACHE_NAME);
    for (const key of ENGINE_ASSET_KEYS) {
      const spec = ENGINE_ASSETS[key];
      let cached = false;
      for (const url of getEngineCandidateUrls(key)) {
        try {
          const response = await fetch(url, { mode: 'cors' });
          if (!response.ok) continue;
          const buffer = await response.arrayBuffer();
          if (!isValidEngineBuffer(buffer, response.headers.get('content-type'), spec.mimeType)) {
            continue;
          }
          const integrity = await verifyEngineIntegrity(key, url, buffer);
          if (!integrity.ok) {
            continue;
          }
          await cache.put(
            url,
            new Response(buffer, {
              headers: { 'content-type': spec.mimeType },
            })
          );
          cached = true;
          break;
        } catch {
          // Try next candidate URL
        }
      }
      if (!cached) return false;
    }
    return true;
  } catch {
    return false;
  }
}

export async function checkOfflineEnginesCached(): Promise<boolean> {
  return checkAirplaneModeEngineReady();
}

const AIRPLANE_MODE_CORE_KEYS = ['ffmpegCoreJs', 'ffmpegCoreWasm'] as const;

export async function checkAirplaneModeEngineReady(): Promise<boolean> {
  if (typeof caches === 'undefined') return false;
  try {
    const { getEngineCandidateUrls } = await import('../audio/engineAssets');
    for (const key of AIRPLANE_MODE_CORE_KEYS) {
      let keyReady = false;
      for (const url of getEngineCandidateUrls(key)) {
        const match = await caches.match(url);
        if (match) {
          keyReady = true;
          break;
        }
      }
      if (!keyReady) return false;
    }
    return true;
  } catch {
    return false;
  }
}

export interface AirplaneModePrepareResult {
  ok: boolean;
  alreadyCached?: boolean;
  offline?: boolean;
  reason?: string;
}

export async function preCacheAirplaneModeEngine(
  currentPathname?: string
): Promise<AirplaneModePrepareResult> {
  if (typeof caches === 'undefined') {
    return { ok: false, offline: false, reason: 'Cache API unavailable' };
  }
  try {
    const {
      ENGINE_ASSETS,
      ENGINE_CACHE_NAME,
      getEngineCandidateUrls,
      isValidEngineBuffer,
      verifyEngineIntegrity,
    } = await import('../audio/engineAssets');

    const alreadyCached = await checkAirplaneModeEngineReady();
    const cache = await caches.open(ENGINE_CACHE_NAME);

    if (!alreadyCached) {
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        return { ok: false, offline: true, reason: 'Offline before initial engine cache' };
      }

      for (const key of AIRPLANE_MODE_CORE_KEYS) {
        const spec = ENGINE_ASSETS[key];
        let cachedKey = false;

        for (const url of getEngineCandidateUrls(key)) {
          const existing = await cache.match(url);
          if (existing) {
            const existingBuf = await existing.arrayBuffer();
            const existingValid = isValidEngineBuffer(
              existingBuf,
              existing.headers.get('content-type'),
              spec.mimeType
            );
            const existingIntegrity = existingValid
              ? await verifyEngineIntegrity(key, url, existingBuf)
              : null;
            if (existingValid && existingIntegrity?.ok) {
              cachedKey = true;
              break;
            }
            await cache.delete(url).catch(() => undefined);
          }

          try {
            const response = await fetch(url, { mode: 'cors' });
            if (!response.ok) continue;
            const buffer = await response.arrayBuffer();
            if (!isValidEngineBuffer(buffer, response.headers.get('content-type'), spec.mimeType)) {
              continue;
            }
            const integrity = await verifyEngineIntegrity(key, url, buffer);
            if (!integrity.ok) {
              continue;
            }
            await cache.put(
              url,
              new Response(buffer, {
                headers: { 'content-type': spec.mimeType },
              })
            );
            cachedKey = true;
            break;
          } catch {
            // Try next candidate URL
          }
        }

        if (!cachedKey) {
          const isNowOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
          return {
            ok: false,
            offline: isNowOffline,
            reason: `Could not cache ${spec.filename}`,
          };
        }
      }
    }

    // Also warm same-origin AAC worker & Studio navigation shell when online so
    // switching routes (e.g. localized hub -> /) works smoothly while offline.
    if (typeof navigator === 'undefined' || navigator.onLine !== false) {
      const shellTargets = Array.from(
        new Set(
          ['/engines/mediabunny-aac-encoder.worker.js', '/', currentPathname].filter(
            (p): p is string => Boolean(p && p.startsWith('/') && !p.startsWith('//') && !p.includes('\\'))
          )
        )
      );
      await Promise.allSettled(
        shellTargets.map(async (target) => {
          if (await cache.match(target)) return;
          const res = await fetch(target, { credentials: 'same-origin' });
          if (res.ok) {
            await cache.put(target, res);
          }
        })
      );
    }

    return { ok: true, alreadyCached };
  } catch (err) {
    return {
      ok: false,
      offline: typeof navigator !== 'undefined' && navigator.onLine === false,
      reason: err instanceof Error ? err.message : String(err),
    };
  }
}

