import { test } from 'vitest';
import assert from 'node:assert/strict';
import {
  collectPreflightAlerts,
  diagnoseProcessingError,
  formatFailureDiagnostics,
  validateSelectedFile,
} from './preflightChecks';
import { assessBrowserLimits } from './videoPlanner';

test('validateSelectedFile rejects empty and non-media files cleanly', () => {
  const emptyRes = validateSelectedFile({ name: 'broken.mp4', size: 0, type: 'video/mp4' });
  assert.equal(emptyRes.valid, false);
  assert.match(emptyRes.error?.title ?? '', /empty/i);

  const imageRes = validateSelectedFile({ name: 'photo.jpg', size: 204800, type: 'image/jpeg' });
  assert.equal(imageRes.valid, false);
  assert.match(imageRes.error?.title ?? '', /not a video/i);

  const pdfRes = validateSelectedFile({
    name: 'manual.pdf',
    size: 512000,
    type: 'application/pdf',
  });
  assert.equal(pdfRes.valid, false);

  const legacyRes = validateSelectedFile({
    name: 'old_home_video.wmv',
    size: 15_000_000,
    type: 'video/x-ms-wmv',
  });
  assert.equal(legacyRes.valid, true);
  assert.equal(legacyRes.warning?.id, 'legacy-container');

  const mp4Res = validateSelectedFile({ name: 'interview.mp4', size: 10_000_000, type: 'video/mp4' });
  assert.equal(mp4Res.valid, true);
  assert.equal(mp4Res.warning, undefined);
});

test('collectPreflightAlerts warns about missing ONNX model, oversized direct mode, and multi-part downloads', () => {
  const bigAssessment = assessBrowserLimits({
    fileSizeBytes: 950 * 1024 * 1024,
    durationSec: 1800,
    width: 1920,
    height: 1080,
    isMobileDevice: false,
    deviceMemoryGb: 8,
  });

  const directAlerts = collectPreflightAlerts({
    processingMode: 'direct',
    partCount: 1,
    engineMode: 'onnx',
    hasSelectedOnnxModel: false,
    autoExportEnabled: true,
    hasOutputFolder: false,
    folderSupported: true,
    metadataDurationSec: 1800,
    metadataChecked: true,
    limitAssessment: bigAssessment,
    fileWarning: null,
  });

  assert.ok(directAlerts.some((a) => a.id === 'missing-onnx-model' && a.action?.id === 'switch-to-builtin'));
  assert.ok(directAlerts.some((a) => a.id === 'oversized-direct-pass' && a.action?.id === 'switch-to-split'));

  const splitAlerts = collectPreflightAlerts({
    processingMode: 'split',
    partCount: 3,
    engineMode: 'dsp',
    hasSelectedOnnxModel: false,
    autoExportEnabled: true,
    hasOutputFolder: false,
    folderSupported: true,
    metadataDurationSec: 1800,
    metadataChecked: true,
    limitAssessment: bigAssessment,
    fileWarning: null,
  });

  assert.ok(
    splitAlerts.some((a) => a.id === 'multi-part-browser-downloads' && a.action?.id === 'pick-folder')
  );
});

test('diagnoseProcessingError translates technical errors into actionable user guidance', () => {
  const noAudio = diagnoseProcessingError(
    new Error('No audio track found in this video (Output file #0 does not contain any stream)'),
    { processingMode: 'direct', isOffline: false, hasOutputFolder: false }
  );
  assert.match(noAudio.title, /no readable sound/i);

  const oom = diagnoseProcessingError(
    new RangeError('Array buffer allocation failed — out of memory'),
    { processingMode: 'direct', isOffline: false, hasOutputFolder: false }
  );
  assert.match(oom.title, /out of memory/i);
  assert.equal(oom.action?.id, 'switch-to-split');

  const folderPerm = diagnoseProcessingError(
    new Error('NotAllowedError: Output folder write permission denied'),
    { processingMode: 'split', isOffline: false, hasOutputFolder: true }
  );
  assert.match(folderPerm.title, /selected folder/i);
  assert.equal(folderPerm.action?.id, 'use-downloads');

  const wasmOom = diagnoseProcessingError(
    new Error('RuntimeError: memory access out of bounds'),
    { processingMode: 'direct', isOffline: false, hasOutputFolder: false }
  );
  assert.match(wasmOom.title, /out of memory/i);
  assert.equal(wasmOom.action?.id, 'switch-to-split');

  const emscriptenAbort = diagnoseProcessingError(
    new Error('Aborted(Cannot enlarge memory arrays) / abort(1)'),
    { processingMode: 'direct', isOffline: false, hasOutputFolder: false }
  );
  assert.match(emscriptenAbort.title, /out of memory/i);

  const userCancel = diagnoseProcessingError(
    new Error('AbortError: The user aborted a request.'),
    { processingMode: 'direct', isOffline: false, hasOutputFolder: false }
  );
  assert.doesNotMatch(userCancel.title, /out of memory/i);

  const offlineFetch = diagnoseProcessingError(new Error('Failed to fetch /ffmpeg/ffmpeg-core.wasm'), {
    processingMode: 'direct',
    isOffline: true,
    hasOutputFolder: false,
  });
  assert.match(offlineFetch.title, /offline/i);

  const diag = formatFailureDiagnostics({
    estimatedEnginePeakMb: 612.4,
    peakBudgetMb: 450,
    deviceTierLabel: 'Desktop (8 GB RAM)',
    processingMode: 'split',
    partCount: 3,
    durationSec: 584.2,
    userAgent: 'TestAgent/1.0',
  });
  assert.equal(
    diag,
    '[diag] engine~612 MB | budget 450 MB | Desktop (8 GB RAM) | mode=split | parts=3 | duration=584s | TestAgent/1.0'
  );

  const workerOom = diagnoseProcessingError(
    Object.assign(new Error('Audio worker died'), { code: 'WORKER_OOM' }),
    { processingMode: 'split', isOffline: false, hasOutputFolder: false, diagnostics: diag }
  );
  assert.match(workerOom.title, /out of memory/i);
  assert.equal(workerOom.action?.id, 'increase-parts');
  assert.ok(workerOom.rawDetails.includes(diag));

  const mismatch = diagnoseProcessingError(
    Object.assign(new Error('Audio engine returned an incomplete result'), {
      code: 'ENGINE_OUTPUT_MISMATCH',
    }),
    { processingMode: 'direct', isOffline: false, hasOutputFolder: false }
  );
  assert.match(mismatch.title, /out of memory/i);
  assert.equal(mismatch.action?.id, 'switch-to-split');

  // ErrorEvent-like object from Web Worker (where JSON.stringify yields {"isTrusted":true})
  const workerErrorEvent = diagnoseProcessingError(
    {
      isTrusted: true,
      type: 'error',
      message: 'WebAssembly.instantiate(): Out of memory: Cannot allocate Wasm memory',
      filename: 'ffmpeg-core.js',
      lineno: 42,
    },
    { processingMode: 'split', isOffline: false, hasOutputFolder: false }
  );
  assert.match(workerErrorEvent.title, /out of memory/i);
  assert.equal(workerErrorEvent.action?.id, 'increase-parts');
  assert.match(workerErrorEvent.rawDetails, /\[error\].*ffmpeg-core\.js:42/i);

  // Online engine fetch / worker load failure should classify as engine-unavailable with retry (not more parts)
  const engineUnavailable = diagnoseProcessingError(
    Object.assign(
      new Error(
        'Failed to fetch ffmpeg-core.wasm from all configured engine endpoints (origin=https://preview.example)'
      ),
      { code: 'ENGINE_UNAVAILABLE' }
    ),
    { processingMode: 'split', isOffline: false, hasOutputFolder: false }
  );
  assert.match(engineUnavailable.title, /engine couldn.?t be loaded/i);
  assert.equal(engineUnavailable.action?.id, 'retry');
  assert.doesNotMatch(engineUnavailable.steps.join(' '), /more.*parts/i);

  // Unknown fallback while already in split mode should suggest more parts, not switching to split
  const splitFallback = diagnoseProcessingError(
    { message: 'Unexpected worker termination' },
    { processingMode: 'split', isOffline: false, hasOutputFolder: false }
  );
  assert.equal(splitFallback.action?.id, 'increase-parts');
  assert.match(splitFallback.steps.join(' '), /increase the part count/i);
  assert.match(splitFallback.rawDetails, /Unexpected worker termination/);

  // Remux failures must explain lossless stream copy cleanly (never suggest removed Shrink Size mode)
  const remuxFailure = diagnoseProcessingError(
    new Error('Lossless video stream copy exited with code 1'),
    { processingMode: 'direct', isOffline: false, hasOutputFolder: false }
  );
  assert.match(remuxFailure.title, /stream-copy/i);
  assert.equal(remuxFailure.action, undefined);
  assert.doesNotMatch(`${remuxFailure.title} ${remuxFailure.explanation} ${remuxFailure.steps.join(' ')}`, /shrink size/i);
});

