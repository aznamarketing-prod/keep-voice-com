/**
 * Pure TypeScript Pre-Flight File Validation, Smart Configuration Alerts,
 * and Plain-Language Error Diagnostics for Non-Technical Users.
 */

import type { SeparationEngineMode } from './ffmpegPipeline';
import type { BrowserLimitAssessment, ProcessingMode } from './videoPlanner';

export type RecoveryActionId =
  | 'switch-to-split'
  | 'switch-to-builtin'
  | 'increase-parts'
  | 'pick-folder'
  | 'use-downloads'
  | 'import-onnx'
  | 'retry';

export interface RecoveryAction {
  id: RecoveryActionId;
  label: string;
}

export interface FileValidationResult {
  valid: boolean;
  error?: {
    title: string;
    explanation: string;
    steps: string[];
  };
  warning?: {
    id: string;
    title: string;
    message: string;
  };
}

export interface PreflightAlert {
  id: string;
  severity: 'warning' | 'info';
  title: string;
  message: string;
  action?: RecoveryAction | undefined;
}

export interface DiagnosedError {
  title: string;
  explanation: string;
  steps: string[];
  rawDetails: string;
  action?: RecoveryAction | undefined;
}

const NON_MEDIA_EXTENSIONS = new Set([
  'jpg',
  'jpeg',
  'png',
  'gif',
  'webp',
  'bmp',
  'svg',
  'heic',
  'pdf',
  'txt',
  'md',
  'doc',
  'docx',
  'xls',
  'xlsx',
  'zip',
  'rar',
  '7z',
  'tar',
  'gz',
  'json',
  'html',
  'exe',
  'dmg',
  'apk',
]);

const LEGACY_CONTAINER_EXTENSIONS = new Set(['wmv', 'flv', 'vob', 'rmvb', '3gp', 'asf']);

export function validateSelectedFile(file: {
  name: string;
  size: number;
  type: string;
}): FileValidationResult {
  const name = (file.name || '').trim();
  const dot = name.lastIndexOf('.');
  const ext = dot > 0 ? name.slice(dot + 1).toLowerCase() : '';
  const mime = (file.type || '').toLowerCase();

  if (!Number.isFinite(file.size) || file.size <= 0) {
    return {
      valid: false,
      error: {
        title: 'This file appears to be empty',
        explanation:
          'The file you picked has 0 bytes, so it does not contain any video or sound.',
        steps: [
          'Check that the video finished saving or downloading onto your device.',
          'Try choosing another video file.',
        ],
      },
    };
  }

  const isExplicitNonMediaMime =
    mime.startsWith('image/') ||
    mime.startsWith('text/') ||
    mime === 'application/pdf' ||
    mime === 'application/zip' ||
    mime === 'application/x-zip-compressed';

  if (NON_MEDIA_EXTENSIONS.has(ext) || isExplicitNonMediaMime) {
    return {
      valid: false,
      error: {
        title: 'That file is not a video or audio clip',
        explanation:
          'keep-voice.com only works on video and audio files such as MP4, MOV, MKV, WEBM, MP3, or WAV.',
        steps: [
          'Pick a video recording, movie clip, or voice memo instead.',
          'If your video is inside a ZIP file, unzip it first before selecting it.',
        ],
      },
    };
  }

  if (LEGACY_CONTAINER_EXTENSIONS.has(ext)) {
    return {
      valid: true,
      warning: {
        id: 'legacy-container',
        title: 'Older video format detected',
        message: `Files ending in .${ext} sometimes use older codecs that cannot be stream-copied directly into MP4 in the browser. If video remuxing fails, keep-voice.com still exports the clean WAV audio, or you can convert the clip to MP4 (H.264 + AAC) first.`,
      },
    };
  }

  return { valid: true };
}

export interface PreflightCheckInput {
  processingMode: ProcessingMode;
  partCount: number;
  engineMode: SeparationEngineMode;
  hasSelectedOnnxModel: boolean;
  autoExportEnabled: boolean;
  hasOutputFolder: boolean;
  folderSupported: boolean;
  metadataDurationSec: number;
  metadataChecked: boolean;
  limitAssessment: BrowserLimitAssessment | null;
  fileWarning: FileValidationResult['warning'] | null;
  /** True when Complete Video (1 File) two-pass streaming is available for oversized clips. */
  singleFileStreamingSupported?: boolean;
  /** Reason Complete Video (1 File) is unavailable and routed to In Parts (Fast). */
  singleFileFallbackReason?: string | null;
  /** True when source exceeds 3.8 GiB (FAT32 4 GiB limit advisory). */
  fat32Warning?: boolean;
}

export function collectPreflightAlerts(input: PreflightCheckInput): PreflightAlert[] {
  const alerts: PreflightAlert[] = [];

  if (input.fileWarning) {
    alerts.push({
      id: input.fileWarning.id,
      severity: 'info',
      title: input.fileWarning.title,
      message: input.fileWarning.message,
    });
  }

  if (input.engineMode === 'onnx' && !input.hasSelectedOnnxModel) {
    alerts.push({
      id: 'missing-onnx-model',
      severity: 'warning',
      title: 'No custom AI file selected yet',
      message:
        'You chose Custom AI Model, so either import a .onnx file in Advanced Options or switch back to Built-in Cleaning.',
      action: { id: 'switch-to-builtin', label: 'Use Built-in Cleaning' },
    });
  }

  if (input.singleFileFallbackReason) {
    alerts.push({
      id: 'single-file-auto-routed',
      severity: 'info',
      title: 'Routed to In Parts (Fast) to protect video quality',
      message: input.singleFileFallbackReason,
    });
  } else if (
    input.processingMode === 'direct' &&
    input.limitAssessment &&
    (input.limitAssessment.exceedsPeakBudget ||
      input.limitAssessment.statusLabel === 'exceeds-single-pass') &&
    !input.singleFileStreamingSupported
  ) {
    alerts.push({
      id: 'oversized-direct-pass',
      severity: 'warning',
      title: 'High memory risk for one-piece processing',
      message:
        'This video may need more memory than your browser allows in one piece. Switching to In Parts (Fast) keeps memory flat and saves as it goes.',
      action: { id: 'switch-to-split', label: 'Switch to In Parts (Fast)' },
    });
  }

  if (input.processingMode === 'direct' && input.fat32Warning) {
    alerts.push({
      id: 'fat32-size-warning',
      severity: 'warning',
      title: 'Large output over 3.8 GB',
      message:
        'Make sure the folder or drive you save to is formatted as APFS, NTFS, or exFAT (FAT32 drives reject single files over 4 GB).',
    });
  }

  if (
    input.processingMode === 'split' &&
    input.partCount > 1 &&
    input.autoExportEnabled &&
    !input.hasOutputFolder
  ) {
    alerts.push({
      id: 'multi-part-browser-downloads',
      severity: 'info',
      title: 'Your browser will save multiple files',
      message: input.folderSupported
        ? 'When saving multiple parts to Downloads, your browser may ask "Allow multiple downloads?" — click Allow. Or pick an Output Folder above to save cleanly without prompts.'
        : 'Your browser may ask permission to download multiple files in a row so every part is saved.',
      action: input.folderSupported
        ? { id: 'pick-folder', label: 'Choose Output Folder' }
        : undefined,
    });
  }

  if (input.metadataChecked && input.metadataDurationSec <= 0) {
    alerts.push({
      id: 'unreadable-metadata',
      severity: 'warning',
      title: 'Could not preview this video format',
      message:
        'Your browser cannot play a preview of this file directly, which sometimes means an uncommon codec or missing sound track. We will still try extracting the audio when you start.',
    });
  }

  return alerts;
}

export interface ErrorDiagnosisContext {
  processingMode: ProcessingMode;
  isOffline: boolean;
  hasOutputFolder: boolean;
  /** One line describing the attempt; appended to the technical details. */
  diagnostics?: string;
}

export interface FailureDiagnosticsInput {
  estimatedEnginePeakMb: number;
  peakBudgetMb: number;
  deviceTierLabel: string;
  processingMode: ProcessingMode;
  partCount: number;
  durationSec: number;
  userAgent: string;
}

export function formatFailureDiagnostics(input: FailureDiagnosticsInput): string {
  return [
    `[diag] engine~${Math.round(input.estimatedEnginePeakMb)} MB`,
    `budget ${Math.round(input.peakBudgetMb)} MB`,
    input.deviceTierLabel,
    `mode=${input.processingMode}`,
    `parts=${input.partCount}`,
    `duration=${Math.round(input.durationSec)}s`,
    input.userAgent || 'unknown browser',
  ].join(' | ');
}

const ENGINE_MEMORY_ERROR_CODES = new Set(['WORKER_OOM', 'ENGINE_OUTPUT_MISMATCH']);

export function diagnoseProcessingError(
  rawError: unknown,
  context: ErrorDiagnosisContext
): DiagnosedError {
  const diagnosed = classifyProcessingError(rawError, context);
  return context.diagnostics
    ? { ...diagnosed, rawDetails: `${diagnosed.rawDetails}\n${context.diagnostics}` }
    : diagnosed;
}

function extractRawErrorMessage(rawError: unknown): string {
  if (rawError instanceof Error && rawError.message) return rawError.message;
  if (typeof rawError === 'string' && rawError.trim()) return rawError;
  if (typeof rawError === 'object' && rawError !== null) {
    const rec = rawError as Record<string, unknown>;
    if (rec['error'] instanceof Error && rec['error'].message) {
      return rec['error'].message;
    }
    const msg = typeof rec['message'] === 'string' ? rec['message'].trim() : '';
    const type = typeof rec['type'] === 'string' ? rec['type'].trim() : '';
    const filename = typeof rec['filename'] === 'string' ? rec['filename'].trim() : '';
    const lineno = typeof rec['lineno'] === 'number' && rec['lineno'] > 0 ? rec['lineno'] : 0;

    // Handle ErrorEvent / Worker error events where JSON.stringify returns only {"isTrusted":true}
    if (msg || filename || lineno || (type && 'isTrusted' in rec)) {
      const parts: string[] = [];
      if (type) parts.push(`[${type}]`);
      if (msg) parts.push(msg);
      if (filename) parts.push(lineno ? `${filename}:${lineno}` : filename);
      else if (lineno) parts.push(`line ${lineno}`);
      if (parts.length > 0) return parts.join(' ');
    }

    try {
      const serialized = JSON.stringify(rawError);
      if (serialized && serialized !== '{}' && serialized !== '{"isTrusted":true}') {
        return serialized;
      }
    } catch {
      // Fall through to String(rawError)
    }
    const asString = String(rawError);
    if (asString && asString !== '[object Object]') return asString;
  }
  return 'Unexpected processing error.';
}

function classifyProcessingError(
  rawError: unknown,
  context: ErrorDiagnosisContext
): DiagnosedError {
  const errorCode =
    typeof rawError === 'object' && rawError !== null && 'code' in rawError
      ? String((rawError as { code: unknown }).code)
      : '';
  const isEngineMemoryError = ENGINE_MEMORY_ERROR_CODES.has(errorCode);
  const raw = extractRawErrorMessage(rawError);
  const lower = raw.toLowerCase();

  if (
    lower.includes('no audio track') ||
    lower.includes('does not contain any stream') ||
    lower.includes('matches no streams') ||
    lower.includes('unable to decode audio data') ||
    lower.includes('encodingerror') ||
    lower.includes('0 pcm frames')
  ) {
    return {
      title: 'No readable sound found in this video',
      explanation:
        'This video either has no audio track, is silent, or uses an audio format your browser cannot open.',
      steps: [
        'Play the original video on your phone or computer to make sure it actually has sound.',
        'If it plays with sound outside the browser, convert it to standard MP4 (H.264 + AAC) and try again.',
      ],
      rawDetails: raw,
    };
  }

  if (
    isEngineMemoryError ||
    lower.includes('out of memory') ||
    lower.includes('memory access out of bounds') ||
    lower.includes('allocation failed') ||
    lower.includes('failed to allocate') ||
    lower.includes('rangeerror') ||
    lower.includes('oom') ||
    lower.includes('cannot enlarge memory') ||
    lower.includes('abort(') ||
    lower.includes('aborted(')
  ) {
    return {
      title: 'Your browser ran out of memory',
      explanation:
        context.processingMode === 'split'
          ? 'One part of the video needed more memory than this browser tab could hold.'
          : 'Processing the whole video at once needed more memory than this browser tab could hold.',
      steps: [
        'Close heavy background tabs (videos, AI tools, or big spreadsheets) to free up memory.',
        context.processingMode === 'split'
          ? 'Use more, shorter parts so each one needs less memory.'
          : 'Use "In Parts" mode so smaller sections finish one by one and clear memory automatically.',
      ],
      rawDetails: raw,
      action:
        context.processingMode !== 'split'
          ? { id: 'switch-to-split', label: 'Switch to In Parts' }
          : { id: 'increase-parts', label: 'Use more, shorter parts' },
    };
  }

  if (
    lower.includes('notallowederror') ||
    lower.includes('permission') ||
    lower.includes('quotaexceeded') ||
    lower.includes('no space') ||
    lower.includes('output folder') ||
    lower.includes('writable')
  ) {
    return {
      title: 'Could not save to your selected folder',
      explanation:
        'Permission to write to that folder expired, the folder was moved, or your device storage is full.',
      steps: [
        'Switch back to automatic Downloads or choose the output folder again.',
        'Check that your device still has enough free disk space for the finished video.',
      ],
      rawDetails: raw,
      action: context.hasOutputFolder
        ? { id: 'use-downloads', label: 'Switch to Downloads Folder' }
        : { id: 'pick-folder', label: 'Choose Folder Again' },
    };
  }

  const isEngineUnavailable =
    errorCode === 'ENGINE_UNAVAILABLE' ||
    lower.includes('all configured engine endpoints') ||
    lower.includes('ffmpeg worker load failed') ||
    lower.includes('failed to fetch') ||
    lower.includes('networkerror') ||
    lower.includes('ffmpeg-core') ||
    lower.includes('tobloburl');

  if (context.isOffline && isEngineUnavailable) {
    return {
      title: 'Offline audio files are not ready yet',
      explanation:
        'This browser has not finished saving the local processing engine for offline use yet.',
      steps: [
        'Connect to the internet for a moment and refresh the page once.',
        'After one successful load, everything works completely offline.',
      ],
      rawDetails: raw,
    };
  }

  if (isEngineUnavailable) {
    return {
      title: 'The processing engine couldn’t be loaded',
      explanation:
        'The browser could not fetch or start the local FFmpeg WebAssembly engine on this page.',
      steps: [
        'Check your internet connection and click Retry.',
        'If you are testing on a preview domain, confirm downloads.keep-voice.com allows this origin in its Cloudflare R2 CORS policy.',
      ],
      rawDetails: raw,
      action: { id: 'retry', label: 'Retry' },
    };
  }

  if (context.isOffline) {
    return {
      title: 'Offline audio files are not ready yet',
      explanation:
        'This browser has not finished saving the local processing engine for offline use yet.',
      steps: [
        'Connect to the internet for a moment and refresh the page once.',
        'After one successful load, everything works completely offline.',
      ],
      rawDetails: raw,
    };
  }

  if (
    lower.includes('ffmpeg') ||
    lower.includes('remux') ||
    lower.includes('stream copy') ||
    lower.includes('exited with code') ||
    lower.includes('invalid data') ||
    lower.includes('codec')
  ) {
    return {
      title: 'Could not stream-copy this video container cleanly',
      explanation:
        'The browser studio keeps original video quality via lossless stream copy (-c:v copy) without re-encoding video, and this container or video codec could not be copied directly.',
      steps: [
        'Convert the source clip to standard MP4 (H.264 + AAC) in your video editor or QuickTime and try again.',
        'For unusual containers or codecs, use the offline Mac & Windows Desktop App (which supports hardware H.264 fallback when stream copy is rejected).',
      ],
      rawDetails: raw,
    };
  }

  return {
    title: 'Something interrupted the cleanup',
    explanation: 'The video could not be finished on this attempt.',
    steps: [
      'Refresh the page if your browser tab has been open a long time, then try again.',
      context.processingMode === 'split'
        ? 'For 15+ minute videos, increase the part count (e.g. 4–6 parts) so each section fits comfortably in browser memory.'
        : 'For larger or longer videos, choose "In Parts" mode.',
    ],
    rawDetails: raw,
    action:
      context.processingMode === 'split'
        ? { id: 'increase-parts', label: 'Use more, shorter parts' }
        : { id: 'switch-to-split', label: 'Try In Parts Mode' },
  };
}
