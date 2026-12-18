/**
 * Self-hosted worker registration and capability detection for Mediabunny +
 * @mediabunny/aac-encoder (MPL-2.0 wrapper + LGPL-2.1 FFmpeg 60a2818f76dc native aac).
 *
 * Avoids `blob:` worker URLs under strict Content Security Policy by pointing
 * `@mediabunny/aac-encoder:workerUrl` to `/engines/mediabunny-aac-encoder.worker.js`
 * hosted on `'self'`.
 */

import { canEncodeAudio } from 'mediabunny';
import { registerAacEncoder } from '@mediabunny/aac-encoder';

export const MEDIABUNNY_AAC_WORKER_SYMBOL_NAME = '@mediabunny/aac-encoder:workerUrl';
export const SELF_HOSTED_AAC_WORKER_PATH = '/engines/mediabunny-aac-encoder.worker.js';
export const SELF_HOSTED_AAC_WORKER_SHA256 =
  'd4e60010ff12b0ebc1c06e6866b1183542b36498396e6a1a1f94d992b5c0d968';

export type AacEncoderBackend = 'webcodecs' | 'ffmpeg-lgpl-wasm';

export interface AacEncoderSetupResult {
  registeredFallback: boolean;
  backend: AacEncoderBackend;
  workerUrlConfigured: string | null;
}

export function resolveSelfHostedAacWorkerUrl(origin?: string): string {
  if (origin && /^https?:\/\//i.test(origin)) {
    return new URL(SELF_HOSTED_AAC_WORKER_PATH, origin).toString();
  }
  if (typeof globalThis.location !== 'undefined' && /^https?:$/i.test(globalThis.location.protocol)) {
    return new URL(SELF_HOSTED_AAC_WORKER_PATH, globalThis.location.origin).toString();
  }
  return SELF_HOSTED_AAC_WORKER_PATH;
}

/**
 * Configures `@mediabunny/aac-encoder` to load the self-hosted worker script on
 * `'self'` instead of creating an inline `blob:` worker.
 *
 * SSR-safe: no-ops outside browser/worker globals unless `explicitUrl` is passed.
 */
export function configureSelfHostedAacWorkerUrl(explicitUrl?: string): string | null {
  const isBrowserOrWorker =
    typeof window !== 'undefined' ||
    typeof self !== 'undefined' && typeof (self as { importScripts?: unknown }).importScripts !== 'undefined' ||
    typeof Worker !== 'undefined';

  if (!explicitUrl && !isBrowserOrWorker) {
    return null;
  }

  const url = explicitUrl ?? resolveSelfHostedAacWorkerUrl();
  const sym = Symbol.for(MEDIABUNNY_AAC_WORKER_SYMBOL_NAME);
  (globalThis as Record<symbol, unknown>)[sym] = url;
  return url;
}

/**
 * Checks whether the current runtime supports native WebCodecs AAC encoding
 * (`mp4a.40.2`); if not (e.g. Firefox or Linux Chromium without AAC), registers
 * the LGPL-2.1 FFmpeg WASM fallback encoder backed by our self-hosted worker.
 */
export async function ensureMediabunnyAacEncoderReady(options: {
  workerUrl?: string;
  forceRegisterFallback?: boolean;
  sampleRate?: number;
  numberOfChannels?: number;
  bitrate?: number;
} = {}): Promise<AacEncoderSetupResult> {
  const workerUrlConfigured = configureSelfHostedAacWorkerUrl(options.workerUrl);

  const aacAudioConfig = {
    sampleRate: options.sampleRate ?? 44100,
    numberOfChannels: options.numberOfChannels ?? 2,
    bitrate: options.bitrate ?? 192_000,
  };

  if (!options.forceRegisterFallback) {
    try {
      const nativeSupported = await canEncodeAudio('aac', aacAudioConfig);
      if (nativeSupported) {
        return {
          registeredFallback: false,
          backend: 'webcodecs',
          workerUrlConfigured,
        };
      }
    } catch {
      // Fall through to register the LGPL-2.1 WASM AAC fallback encoder.
    }
  }

  registerAacEncoder();
  return {
    registeredFallback: true,
    backend: 'ffmpeg-lgpl-wasm',
    workerUrlConfigured,
  };
}
