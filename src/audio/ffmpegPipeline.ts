/**
 * Browser-side 3-step Video Music Removal Pipeline powered by local FFmpeg.wasm.
 * Supports:
 *   - Direct lossless stream copy (-c:v copy) with zero video re-encoding
 *   - Zero-copy WORKERFS Sequential Part Splitting (processes 1 part at a time,
 *     exports immediately to folder/download, and frees browser memory before next part)
 */

import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile } from '@ffmpeg/util';
import { loadEngineBlobUrl } from './engineAssets';
import { separateVocalsWithOnnxOrDsp } from './onnxSeparator';
import { separateVocalsWithSpleeter, terminateSpleeterWorker } from './spleeterSeparator';
import {
  buildPartOutputFilename,
  buildSplitPartPlan,
  recommendMinimumPartCount,
  type ProcessingMode,
} from './videoPlanner';
import {
  selectNextCarriedCalibration,
  type CleanupMode,
  type SeparationCalibration,
  type SoundProfile,
} from './vocalSeparator';
import { separateVocalsInWorker } from './vocalSeparatorClient';
import {
  buildCleanOutputName,
  computeWaveformPeaks,
  decodeWavPcm,
  encodeWav16BitStereo,
  type StereoPcmData,
} from './wavCodec';

export type SeparationEngineMode = 'dsp' | 'spleeter' | 'onnx';

export interface PipelineProgress {
  step: 1 | 2 | 3;
  stepLabel: string;
  percent: number;
  currentPart?: number;
  totalParts?: number;
}

export interface PipelineInput {
  file: File;
  processingMode: ProcessingMode;
  partCount: number;
  knownDurationSec: number;
  knownWidth: number;
  knownHeight: number;
  engineMode: SeparationEngineMode;
  suppressionStrength: number;
  voiceClarity: number;
  parallelMusicRemoval: number;
  noiseGate: number;
  soundProfile?: SoundProfile;
  cleanupMode?: CleanupMode;
  /** Optional Stage-2 speech-protected broadband noise & room-hiss reduction after Spleeter separation */
  postDenoise?: boolean;
  signal?: AbortSignal;
  onnxModel?: {
    id: string;
    name: string;
    bytes: Uint8Array;
  } | null;
  onProgress: (progress: PipelineProgress) => void;
  onLog: (line: string) => void;
  /** Called immediately as each split part finishes so it can be written to disk & freed from RAM */
  onPartCompleted?: (part: PartExportPayload) => Promise<void>;
}

export interface PartExportPayload {
  partIndex: number;
  totalParts: number;
  outputFileName: string;
  videoBlob: Blob;
  durationSec: number;
  musicRemovedDb: number;
  engineUsed: string;
}

export interface PipelineOutput {
  outputFileName: string;
  videoBlob: Blob;
  vocalsWavBlob: Blob;
  durationSec: number;
  musicRemovedDb: number;
  processingMs: number;
  engineUsed: string;
  remuxStrategy: 'stream-copy' | 'audio-wav-only' | 'split-parts';
  waveformOriginal: number[];
  waveformVocals: number[];
  logText: string;
  partsExported: number;
}

let sharedFfmpeg: FFmpeg | null = null;
let ffmpegLoadingPromise: Promise<FFmpeg> | null = null;
let sharedFfmpegBlobUrls: string[] = [];

function revokeSharedFfmpegBlobUrls(): void {
  for (const url of sharedFfmpegBlobUrls) {
    try {
      URL.revokeObjectURL(url);
    } catch {
      // Ignore revoke failures
    }
  }
  sharedFfmpegBlobUrls = [];
}

export async function getLocalFfmpeg(onLog?: (msg: string) => void): Promise<FFmpeg> {
  if (sharedFfmpeg && sharedFfmpeg.loaded) {
    return sharedFfmpeg;
  }
  if (ffmpegLoadingPromise) {
    return ffmpegLoadingPromise;
  }

  ffmpegLoadingPromise = (async () => {
    const ffmpeg = new FFmpeg();
    if (onLog) {
      ffmpeg.on('log', ({ message }) => {
        if (message && !message.startsWith('frame=')) {
          onLog(`[ffmpeg] ${message}`);
        }
      });
    }
    onLog?.('Loading local WebAssembly FFmpeg core (ffmpeg-core.wasm)...');
    const [coreAsset, wasmAsset] = await Promise.all([
      loadEngineBlobUrl('ffmpegCoreJs', onLog),
      loadEngineBlobUrl('ffmpegCoreWasm', onLog),
    ]);
    try {
      await ffmpeg.load({
        coreURL: coreAsset.blobUrl,
        wasmURL: wasmAsset.blobUrl,
      });
      revokeSharedFfmpegBlobUrls();
      sharedFfmpegBlobUrls = [coreAsset.blobUrl, wasmAsset.blobUrl];
      sharedFfmpeg = ffmpeg;
      onLog?.('FFmpeg WebAssembly core initialized successfully.');
      return ffmpeg;
    } catch (loadErr) {
      try {
        ffmpeg.terminate();
      } catch {
        // Ignore terminate errors
      }
      try {
        URL.revokeObjectURL(coreAsset.blobUrl);
        URL.revokeObjectURL(wasmAsset.blobUrl);
      } catch {
        // Ignore revoke errors
      }
      sharedFfmpeg = null;
      const reason =
        loadErr instanceof Error
          ? loadErr.message
          : typeof loadErr === 'object' &&
              loadErr !== null &&
              'message' in loadErr &&
              typeof (loadErr as { message: unknown }).message === 'string'
            ? (loadErr as { message: string }).message
            : String(loadErr);
      onLog?.(`FFmpeg worker load failed: ${reason}`);
      const wrapped =
        loadErr instanceof Error ? loadErr : new Error(`FFmpeg worker load failed: ${reason}`);
      if (!('code' in wrapped)) {
        Object.assign(wrapped, { code: 'ENGINE_UNAVAILABLE' });
      }
      throw wrapped;
    }
  })();

  try {
    return await ffmpegLoadingPromise;
  } catch (err) {
    ffmpegLoadingPromise = null;
    sharedFfmpeg = null;
    throw err;
  }
}

/**
 * Releases the active FFmpeg WebAssembly worker & ~100-140 MB Emscripten heap.
 * Call before heavy ONNX Runtime neural inference to prevent memory pressure,
 * then reload FFmpeg cleanly from browser cache for Step 3 remuxing.
 */
export function terminateOrResetFFmpeg(onLog?: (msg: string) => void): void {
  if (sharedFfmpeg) {
    try {
      sharedFfmpeg.terminate();
    } catch {
      // Ignore termination errors if worker was already closed
    }
    sharedFfmpeg = null;
    onLog?.('Released FFmpeg WebAssembly memory before local ONNX separation.');
  }
  revokeSharedFfmpegBlobUrls();
  ffmpegLoadingPromise = null;
}

/**
 * Awaits any in-flight FFmpeg initialization and terminates the active worker cleanly
 * before switching export modes or resetting scratch storage.
 */
export async function terminateActiveFfmpegWorker(onLog?: (msg: string) => void): Promise<void> {
  const pendingLoad = ffmpegLoadingPromise;
  if (pendingLoad) {
    try {
      const loadedInstance = await pendingLoad;
      loadedInstance.terminate();
    } catch {
      // Ignore pending load failure when tearing down
    }
  }
  terminateOrResetFFmpeg(onLog);
}

export async function inspectVideoFileMetadata(
  file: File
): Promise<{ durationSec: number; width: number; height: number }> {
  if (typeof document === 'undefined') {
    return { durationSec: 0, width: 1280, height: 720 };
  }
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const isAudio = file.type.startsWith('audio/');
    const el = document.createElement(isAudio ? 'audio' : 'video') as HTMLMediaElement;
    el.preload = 'metadata';

    let settled = false;
    const finish = (durationSec: number, width: number, height: number) => {
      if (settled) return;
      settled = true;
      URL.revokeObjectURL(url);
      el.removeAttribute('src');
      resolve({
        durationSec: Number.isFinite(durationSec) && durationSec > 0 ? durationSec : 0,
        width: width > 0 ? width : 1280,
        height: height > 0 ? height : 720,
      });
    };

    const timer = setTimeout(() => finish(0, 1280, 720), 2500);

    el.onloadedmetadata = () => {
      clearTimeout(timer);
      const vid = el as HTMLVideoElement;
      finish(el.duration, vid.videoWidth || 1280, vid.videoHeight || 720);
    };
    el.onerror = () => {
      clearTimeout(timer);
      finish(0, 1280, 720);
    };
    el.src = url;
  });
}

function hasAsciiControlChars(value: string): boolean {
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i);
    if (code <= 0x1f || code === 0x7f) return true;
  }
  return false;
}

export function isSafeWorkerFsFilename(name: string): boolean {
  if (!name || name.length > 255) return false;
  if (name === '.' || name === '..') return false;
  if (name.startsWith('-')) return false;
  if (name.includes('/') || name.includes('\\')) return false;
  if (hasAsciiControlChars(name)) return false;
  return true;
}

async function mountOrWriteInput(
  ffmpeg: FFmpeg,
  file: File,
  ext: string,
  log: (msg: string) => void
): Promise<{ inputPath: string; mountedDir: string | null; vfsInputFile: string | null }> {
  const safeExt = /^[a-z0-9]{1,8}$/i.test(ext) ? ext.toLowerCase() : 'mp4';
  const mountDir = '/mnt_input';
  if (isSafeWorkerFsFilename(file.name)) {
    try {
      await ffmpeg.createDir(mountDir).catch(() => undefined);
      await ffmpeg.mount('WORKERFS' as Parameters<FFmpeg['mount']>[0], { files: [file] }, mountDir);
      const mountedPath = `${mountDir}/${file.name}`;
      log(`Mounted "${file.name}" zero-copy via WORKERFS (${file.size} bytes).`);
      return { inputPath: mountedPath, mountedDir: mountDir, vfsInputFile: null };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      log(`WORKERFS mount unavailable (${msg}); copying file into WASM MEMFS...`);
    }
  } else {
    log('Unsafe filename for direct WORKERFS mount; copying file safely into WASM MEMFS...');
  }
  const vfsName = `input_video.${safeExt}`;
  const fileBytes = await fetchFile(file);
  await ffmpeg.writeFile(vfsName, fileBytes);
  return { inputPath: vfsName, mountedDir: null, vfsInputFile: vfsName };
}

async function cleanupMountedInput(
  ffmpeg: FFmpeg | null,
  mountedDir: string | null,
  vfsInputFile: string | null
): Promise<void> {
  if (!ffmpeg) return;
  if (mountedDir) {
    try {
      await ffmpeg.unmount(mountedDir);
    } catch {
      // Ignore unmount errors
    }
  }
  if (vfsInputFile) {
    await safeDeleteVfs(ffmpeg, [vfsInputFile]);
  }
}

export async function runOfflineRemovalPipeline(input: PipelineInput): Promise<PipelineOutput> {
  try {
    if (input.processingMode === 'split') {
      return await runSequentialSplitPipeline(input);
    }
    return await runSinglePassPipeline(input);
  } finally {
    if (input.engineMode === 'spleeter') {
      terminateSpleeterWorker();
    }
  }
}

async function runSinglePassPipeline(input: PipelineInput): Promise<PipelineOutput> {
  const logs: string[] = [];
  const log = (msg: string) => {
    const stamp = new Date().toISOString().slice(11, 19);
    const line = `[${stamp}] ${msg}`;
    logs.push(line);
    input.onLog(line);
  };

  const ext = getFileExtension(input.file.name) || 'mp4';
  const isAudioOnly = isAudioOnlyFile(input.file.name, input.file.type);
  const isNoiseCleanup = input.cleanupMode === 'noise';
  const extractedWavName = 'extracted_audio.wav';
  const cleanVocalsWavName = 'vocals.wav';

  let ffmpeg: FFmpeg | null = null;
  let mountedDir: string | null = null;
  let vfsInputFile: string | null = null;
  let inputPath = '';
  let pcm: StereoPcmData;

  const recentFfmpegErrors: string[] = [];
  const captureLog = (msg: string) => {
    log(msg);
    if (msg.startsWith('[ffmpeg]')) {
      recentFfmpegErrors.push(msg);
      if (recentFfmpegErrors.length > 25) recentFfmpegErrors.shift();
    }
  };

  input.onProgress({
    step: 1,
    stepLabel: 'Step 1 of 3: Reading sound from video...',
    percent: 10,
  });
  log(`Starting offline pipeline (${input.processingMode}) for "${input.file.name}" (${input.file.size} bytes)`);

  let ffmpegMissingAudio = false;
  try {
    ffmpeg = await getLocalFfmpeg(captureLog);
    const mounted = await mountOrWriteInput(ffmpeg, input.file, ext, log);
    inputPath = mounted.inputPath;
    mountedDir = mounted.mountedDir;
    vfsInputFile = mounted.vfsInputFile;

    log(
      `Running: ffmpeg -nostdin -y -i "${inputPath}" -vn -af aresample=async=1:first_pts=0 -acodec pcm_s16le -ar 44100 -ac 2 ${extractedWavName}`
    );
    const code = await ffmpeg.exec([
      '-nostdin',
      '-y',
      '-i',
      inputPath,
      '-vn',
      '-af',
      'aresample=async=1:first_pts=0',
      '-acodec',
      'pcm_s16le',
      '-ar',
      '44100',
      '-ac',
      '2',
      extractedWavName,
    ]);
    if (code !== 0) {
      const ffmpegTail = recentFfmpegErrors.join(' | ');
      if (
        /does not contain any stream|matches no streams|no audio/i.test(ffmpegTail)
      ) {
        ffmpegMissingAudio = true;
        throw new Error(`No audio track found in this video (${ffmpegTail})`);
      }
      throw new Error(`FFmpeg audio extraction returned code ${code}`);
    }
    const wavData = (await ffmpeg.readFile(extractedWavName)) as Uint8Array;
    pcm = decodeWavPcm(wavData);
    await safeDeleteVfs(ffmpeg, [extractedWavName]);
    if (pcm.left.length === 0) {
      throw new Error('No audio track found in this video (0 PCM frames)');
    }
    log(`Extracted ${pcm.left.length} PCM frames @ ${pcm.sampleRate} Hz.`);
  } catch (err) {
    const reason = err instanceof Error ? err.message : String(err);
    log(`FFmpeg extraction fallback triggered (${reason}). Decoding via Web Audio API...`);
    try {
      pcm = await decodeViaWebAudio(input.file);
      if (pcm.left.length === 0) {
        throw new Error('No audio track found in this video (0 PCM frames)');
      }
      log(`Decoded ${pcm.left.length} PCM frames @ ${pcm.sampleRate} Hz via Web Audio API.`);
    } catch (webAudioErr) {
      await cleanupMountedInput(ffmpeg, mountedDir, vfsInputFile);
      if (ffmpegMissingAudio) {
        throw new Error('No audio track found in this video.');
      }
      throw webAudioErr;
    }
  }

  const durationSec = pcm.left.length / (pcm.sampleRate || 44100);
  const waveformOriginal = computeWaveformPeaks(pcm.left, pcm.right, 88);
  await yieldToBrowser();

  const useSpleeterEngine = input.engineMode === 'spleeter';
  const useOnnxModel = input.engineMode === 'onnx' && Boolean(input.onnxModel);
  const releaseFfmpegBeforeSeparation = useSpleeterEngine || useOnnxModel;
  if (releaseFfmpegBeforeSeparation && ffmpeg) {
    await cleanupMountedInput(ffmpeg, mountedDir, vfsInputFile);
    terminateOrResetFFmpeg(log);
    ffmpeg = null;
    mountedDir = null;
    vfsInputFile = null;
    inputPath = '';
    await yieldToBrowser();
  }

  const step2Label = useSpleeterEngine
    ? input.postDenoise || isNoiseCleanup
      ? 'Step 2 of 3: Running AI Heavy Music + Noise Removal (Spleeter ONNX)...'
      : 'Step 2 of 3: Running AI Heavy Music Removal (Spleeter ONNX)...'
    : useOnnxModel && input.onnxModel
      ? `Step 2 of 3: Running Custom AI (.onnx) (${input.onnxModel.name})...`
      : isNoiseCleanup
        ? 'Step 2 of 3: Removing background noise & wind...'
        : 'Step 2 of 3: Removing background music...';

  input.onProgress({
    step: 2,
    stepLabel: step2Label,
    percent: 42,
  });

  const sepOut = await executeVocalSeparation(pcm, input, log, (f) => {
    input.onProgress({
      step: 2,
      stepLabel: step2Label,
      percent: Math.round(42 + f * 34),
    });
  });

  // Reclaim Spleeter ONNX WASM heap (~110 MB) before reloading FFmpeg for Step 3 remux
  if (useSpleeterEngine) {
    terminateSpleeterWorker();
  }

  const vocalsWavBytes = sepOut.vocalsWavBytes;
  const vocalsWavBlob = new Blob([vocalsWavBytes.buffer as ArrayBuffer], { type: 'audio/wav' });
  const waveformVocals = sepOut.waveformVocals;
  const engineUsed = sepOut.engineUsed;
  await yieldToBrowser();

  input.onProgress({
    step: 3,
    stepLabel: isAudioOnly
      ? 'Step 3 of 3: Saving clean audio...'
      : 'Step 3 of 3: Saving clean video...',
    percent: 82,
  });

  // Reload FFmpeg cleanly from local cache if we released it before ONNX inference
  if (releaseFfmpegBeforeSeparation && (!ffmpeg || !ffmpeg.loaded)) {
    try {
      if (!isAudioOnly) {
        ffmpeg = await getLocalFfmpeg(captureLog);
        const remounted = await mountOrWriteInput(ffmpeg, input.file, ext, log);
        inputPath = remounted.inputPath;
        mountedDir = remounted.mountedDir;
        vfsInputFile = remounted.vfsInputFile;
      } else if (ext !== 'wav') {
        ffmpeg = await getLocalFfmpeg(captureLog);
      }
    } catch (reloadErr) {
      const reason = reloadErr instanceof Error ? reloadErr.message : String(reloadErr);
      log(`FFmpeg reload after local ONNX separation failed (${reason}); falling back to WAV export.`);
      ffmpeg = null;
    }
  }

  let outputFileName = buildCleanOutputName(input.file.name, isAudioOnly ? 'wav' : 'mp4');
  let videoBlob: Blob;
  let remuxStrategy: PipelineOutput['remuxStrategy'] = isAudioOnly ? 'audio-wav-only' : 'stream-copy';

  if (isAudioOnly) {
    try {
      const encoded = await encodeCleanedAudioOutput(
        ffmpeg && ffmpeg.loaded ? ffmpeg : null,
        cleanVocalsWavName,
        vocalsWavBytes,
        ext,
        log
      );
      outputFileName = buildCleanOutputName(input.file.name, encoded.ext);
      videoBlob = encoded.blob;
      remuxStrategy = 'audio-wav-only';
      log(`Saved clean audio "${outputFileName}" (${videoBlob.size} bytes).`);
    } finally {
      await cleanupMountedInput(ffmpeg, mountedDir, vfsInputFile);
    }
  } else if (ffmpeg && ffmpeg.loaded && inputPath) {
    try {
      await ffmpeg.writeFile(cleanVocalsWavName, vocalsWavBytes);
      const isWebmSource = ext === 'webm';
      const targetExt = isWebmSource ? 'webm' : 'mp4';
      const outVfsName = `output_no_music.${targetExt}`;
      outputFileName = buildCleanOutputName(input.file.name, targetExt);

      const mp4FastStartArgs = targetExt === 'mp4' ? ['-movflags', '+faststart'] : [];
      const audioCodecArgs = isWebmSource
        ? ['-c:a', 'libopus', '-b:a', '192k']
        : ['-c:a', 'aac', '-b:a', '192k'];

      log(
        `Running: ffmpeg -nostdin -y -i "${inputPath}" -i ${cleanVocalsWavName} -map 0:v:0 -map 1:a:0 -c:v copy ${audioCodecArgs.join(' ')} -avoid_negative_ts make_zero -shortest ${outVfsName}`
      );
      const code = await ffmpeg.exec([
        '-nostdin',
        '-y',
        '-i',
        inputPath,
        '-i',
        cleanVocalsWavName,
        '-map',
        '0:v:0',
        '-map',
        '1:a:0',
        '-c:v',
        'copy',
        ...audioCodecArgs,
        '-avoid_negative_ts',
        'make_zero',
        ...mp4FastStartArgs,
        '-shortest',
        outVfsName,
      ]);

      if (code !== 0) {
        throw new Error(
          `Lossless video stream copy exited with code ${code} (this container or video codec cannot be stream-copied directly into .${targetExt} in the browser)`
        );
      }

      const outBytes = (await ffmpeg.readFile(outVfsName)) as Uint8Array;
      const mime = targetExt === 'webm' ? 'video/webm' : 'video/mp4';
      videoBlob = new Blob([outBytes.buffer as ArrayBuffer], { type: mime });
      log(`Saved clean video "${outputFileName}" (${videoBlob.size} bytes).`);

      await safeDeleteVfs(ffmpeg, [cleanVocalsWavName, outVfsName]);
      await cleanupMountedInput(ffmpeg, mountedDir, vfsInputFile);
    } catch (err) {
      const reason = err instanceof Error ? err.message : String(err);
      log(`Remux warning: ${reason}. Exporting clean vocals WAV track.`);
      await cleanupMountedInput(ffmpeg, mountedDir, vfsInputFile);
      remuxStrategy = 'audio-wav-only';
      outputFileName = buildCleanOutputName(input.file.name, 'wav');
      videoBlob = vocalsWavBlob;
    }
  } else {
    log('FFmpeg WASM unavailable; exporting clean vocal stem WAV.');
    remuxStrategy = 'audio-wav-only';
    outputFileName = buildCleanOutputName(input.file.name, 'wav');
    videoBlob = vocalsWavBlob;
  }

  input.onProgress({
    step: 3,
    stepLabel: isAudioOnly ? 'Done — Clean audio ready' : 'Done — Clean video ready',
    percent: 100,
  });

  return {
    outputFileName,
    videoBlob,
    vocalsWavBlob,
    durationSec,
    musicRemovedDb: sepOut.musicRemovedDb,
    processingMs: sepOut.processingMs,
    engineUsed,
    remuxStrategy,
    waveformOriginal,
    waveformVocals,
    logText: logs.join('\n'),
    partsExported: 1,
  };
}

async function runSequentialSplitPipeline(input: PipelineInput): Promise<PipelineOutput> {
  const logs: string[] = [];
  const log = (msg: string) => {
    const stamp = new Date().toISOString().slice(11, 19);
    const line = `[${stamp}] ${msg}`;
    logs.push(line);
    input.onLog(line);
  };

  const ext = getFileExtension(input.file.name) || 'mp4';
  const isAudioOnly = isAudioOnlyFile(input.file.name, input.file.type);
  const isNoiseCleanup = input.cleanupMode === 'noise';
  const totalDuration =
    input.knownDurationSec > 0
      ? input.knownDurationSec
      : (await inspectVideoFileMetadata(input.file)).durationSec || 60;

  // Enforce planner minimum part count against resolved duration so long clips
  // (e.g. 930s) can never slip through with too few parts if metadata resolved late.
  const isMobileDevice =
    typeof navigator !== 'undefined' &&
    (/iphone|ipad|ipod|android/i.test(navigator.userAgent.toLowerCase()) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));
  const deviceMemoryGb =
    typeof navigator !== 'undefined' && 'deviceMemory' in navigator
      ? ((navigator as unknown as { deviceMemory?: number }).deviceMemory ?? null)
      : null;
  const hardwareConcurrency =
    typeof navigator !== 'undefined' && typeof navigator.hardwareConcurrency === 'number'
      ? navigator.hardwareConcurrency
      : null;
  const minSafeParts = recommendMinimumPartCount({
    fileSizeBytes: input.file.size,
    durationSec: totalDuration,
    width: input.knownWidth || 1280,
    height: input.knownHeight || 720,
    isMobileDevice,
    deviceMemoryGb,
    hardwareConcurrency,
  });
  const safePartCount = Math.max(input.partCount, minSafeParts);
  if (safePartCount > input.partCount) {
    log(
      `Planner safety floor raised part count from ${input.partCount} to ${safePartCount} for ${Math.round(totalDuration)}s clip.`
    );
  }

  const parts = buildSplitPartPlan(totalDuration, safePartCount, input.file.size);
  const perPartSec = parts[0]?.durationSec ?? totalDuration;
  log(
    `Sequential Split Mode (${isAudioOnly ? 'audio-only' : 'video'}): ${parts.length} ${parts.length === 1 ? 'part' : 'parts'} (~${Math.round(perPartSec)}s each) for "${input.file.name}".`
  );

  const splitRecentErrors: string[] = [];
  const captureSplitLog = (msg: string) => {
    log(msg);
    if (msg.startsWith('[ffmpeg]')) {
      splitRecentErrors.push(msg);
      if (splitRecentErrors.length > 25) splitRecentErrors.shift();
    }
  };

  let ffmpeg: FFmpeg | null = await getLocalFfmpeg(captureSplitLog);
  let { inputPath, mountedDir, vfsInputFile } = await mountOrWriteInput(
    ffmpeg,
    input.file,
    ext,
    log
  );

  let lastPartOutput: PartExportPayload | null = null;
  let lastVocalsBlob = new Blob([], { type: 'audio/wav' });
  let lastWaveformOrig: number[] = [];
  let lastWaveformVocals: number[] = [];
  let dbSum = 0;
  let totalProcessingMs = 0;
  let lastEngineUsed = 'Studio DSP (Web Worker)';
  let carriedCalibration: SeparationCalibration | undefined;

  try {
    const isWebmSource = ext === 'webm';
    const targetExt = isAudioOnly ? 'wav' : isWebmSource ? 'webm' : 'mp4';
    const audioCodecArgs = isWebmSource
      ? ['-c:a', 'libopus', '-b:a', '192k']
      : ['-c:a', 'aac', '-b:a', '192k'];

    const mp4FastStartArgs = targetExt === 'mp4' ? ['-movflags', '+faststart'] : [];

    for (const part of parts) {
      const partPrefix = `Part ${part.partIndex} of ${part.totalParts}`;
      const basePercent = ((part.partIndex - 1) / part.totalParts) * 100;
      const partSpan = 100 / part.totalParts;

      const partRawName = `part_${part.partIndex}_raw.${targetExt}`;
      const partWavName = `part_${part.partIndex}_audio.wav`;
      const partVocalsName = `part_${part.partIndex}_vocals.wav`;
      const partOutName = `part_${part.partIndex}_out.${targetExt}`;

      try {
        if (!ffmpeg || !ffmpeg.loaded) {
          ffmpeg = await getLocalFfmpeg(captureSplitLog);
          const remounted = await mountOrWriteInput(ffmpeg, input.file, ext, log);
          inputPath = remounted.inputPath;
          mountedDir = remounted.mountedDir;
          vfsInputFile = remounted.vfsInputFile;
        }

        input.onProgress({
          step: 1,
          stepLabel: `${partPrefix}: Reading sound...`,
          percent: Math.round(basePercent + partSpan * 0.15),
          currentPart: part.partIndex,
          totalParts: part.totalParts,
        });

        let sliceCode = 1;
        if (!isAudioOnly) {
          // Lock video keyframe boundary and audio slice together before extracting PCM,
          // preventing multi-second lip-sync drift between GOP-snapped video and PCM cuts.
          log(`${partPrefix}: Slicing keyframe-locked clip -ss ${part.startSec} -t ${part.durationSec}...`);
          sliceCode = await ffmpeg.exec([
            '-nostdin',
            '-y',
            '-ss',
            String(part.startSec),
            '-t',
            String(part.durationSec),
            '-i',
            inputPath,
            '-map',
            '0:v:0',
            '-map',
            '0:a:0',
            '-c',
            'copy',
            '-avoid_negative_ts',
            'make_zero',
            partRawName,
          ]);
        } else {
          log(`${partPrefix}: Extracting audio-only slice -ss ${part.startSec} -t ${part.durationSec}...`);
        }

        if (!isAudioOnly && sliceCode !== 0) {
          log(`${partPrefix}: Raw stream slice returned ${sliceCode}; retrying with AAC audio normalization...`);
          sliceCode = await ffmpeg.exec([
            '-nostdin',
            '-y',
            '-ss',
            String(part.startSec),
            '-t',
            String(part.durationSec),
            '-i',
            inputPath,
            '-map',
            '0:v:0',
            '-map',
            '0:a:0',
            '-c:v',
            'copy',
            ...audioCodecArgs,
            '-avoid_negative_ts',
            'make_zero',
            partRawName,
          ]);
        }

        const audioSourcePath = sliceCode === 0 ? partRawName : inputPath;
        const extractArgs =
          sliceCode === 0
            ? [
                '-nostdin',
                '-y',
                '-i',
                audioSourcePath,
                '-vn',
                '-af',
                'aresample=async=1:first_pts=0',
                '-acodec',
                'pcm_s16le',
                '-ar',
                '44100',
                '-ac',
                '2',
                partWavName,
              ]
            : [
                '-nostdin',
                '-y',
                '-ss',
                String(part.startSec),
                '-t',
                String(part.durationSec),
                '-i',
                audioSourcePath,
                '-vn',
                '-af',
                'aresample=async=1:first_pts=0',
                '-acodec',
                'pcm_s16le',
                '-ar',
                '44100',
                '-ac',
                '2',
                partWavName,
              ];

        const extCode = await ffmpeg.exec(extractArgs);

        if (extCode !== 0) {
          const tail = splitRecentErrors.join(' | ');
          if (/does not contain any stream|matches no streams|no audio/i.test(tail)) {
            throw new Error(`No audio track found in this video (${tail})`);
          }
          throw new Error(`${partPrefix}: Audio extraction exited with code ${extCode}`);
        }

        const wavBytes = (await ffmpeg.readFile(partWavName)) as Uint8Array;
        const pcm = decodeWavPcm(wavBytes);
        const partActualDurationSec = pcm.left.length / (pcm.sampleRate || 44100);
        await safeDeleteVfs(ffmpeg, [partWavName]);
        if (pcm.left.length === 0) {
          throw new Error('No audio track found in this video (0 PCM frames)');
        }

        if (part.partIndex === parts.length) {
          lastWaveformOrig = computeWaveformPeaks(pcm.left, pcm.right, 88);
        }

        const useSpleeterEngine = input.engineMode === 'spleeter';
        const useOnnxModel = input.engineMode === 'onnx' && Boolean(input.onnxModel);
        if ((useSpleeterEngine || useOnnxModel) && ffmpeg) {
          await safeDeleteVfs(ffmpeg, [partRawName, partWavName]);
          await cleanupMountedInput(ffmpeg, mountedDir, vfsInputFile);
          terminateOrResetFFmpeg(log);
          ffmpeg = null;
          mountedDir = null;
          vfsInputFile = null;
          inputPath = '';
          // VFS partRawName was freed with FFmpeg; remux will seek directly from remounted inputPath
          sliceCode = 1;
          await yieldToBrowser();
        }

        const partStep2Label = useSpleeterEngine
          ? input.postDenoise || isNoiseCleanup
            ? `${partPrefix}: Running AI Heavy Music + Noise Removal (Spleeter ONNX)...`
            : `${partPrefix}: Running AI Heavy Music Removal (Spleeter ONNX)...`
          : useOnnxModel && input.onnxModel
            ? `${partPrefix}: Running Custom AI (.onnx) (${input.onnxModel.name})...`
            : isNoiseCleanup
              ? `${partPrefix}: Removing background noise & wind...`
              : `${partPrefix}: Removing background music...`;

        input.onProgress({
          step: 2,
          stepLabel: partStep2Label,
          percent: Math.round(basePercent + partSpan * 0.45),
          currentPart: part.partIndex,
          totalParts: part.totalParts,
        });

        const sepOut = await executeVocalSeparation(
          pcm,
          input,
          log,
          (f) => {
            input.onProgress({
              step: 2,
              stepLabel: partStep2Label,
              percent: Math.round(basePercent + partSpan * (0.45 + f * 0.3)),
              currentPart: part.partIndex,
              totalParts: part.totalParts,
            });
          },
          carriedCalibration
        );

        // Wait for the first part that clears speech detection rather than locking on a music-only intro
        carriedCalibration = selectNextCarriedCalibration(carriedCalibration, sepOut.calibration);

        lastEngineUsed = sepOut.engineUsed;
        dbSum += sepOut.musicRemovedDb;
        totalProcessingMs += sepOut.processingMs;

        const vocalsBytes = sepOut.vocalsWavBytes;
        if (part.partIndex === parts.length) {
          lastWaveformVocals = sepOut.waveformVocals;
          lastVocalsBlob = new Blob([vocalsBytes.buffer as ArrayBuffer], { type: 'audio/wav' });
        }

        input.onProgress({
          step: 3,
          stepLabel: `${partPrefix}: Saving & freeing memory...`,
          percent: Math.round(basePercent + partSpan * 0.85),
          currentPart: part.partIndex,
          totalParts: part.totalParts,
        });

        if (!ffmpeg || !ffmpeg.loaded) {
          ffmpeg = await getLocalFfmpeg(captureSplitLog);
          const remounted = await mountOrWriteInput(ffmpeg, input.file, ext, log);
          inputPath = remounted.inputPath;
          mountedDir = remounted.mountedDir;
          vfsInputFile = remounted.vfsInputFile;
        }

        let partFileName: string;
        let partBlob: Blob;

        if (isAudioOnly) {
          const encoded = await encodeCleanedAudioOutput(
            ffmpeg,
            partVocalsName,
            vocalsBytes,
            ext,
            log
          );
          partFileName = buildPartOutputFilename(
            input.file.name,
            part.partIndex,
            part.totalParts,
            encoded.ext
          );
          partBlob = encoded.blob;
        } else {
          await ffmpeg.writeFile(partVocalsName, vocalsBytes);

          const remuxArgs =
            sliceCode === 0
              ? [
                  '-nostdin',
                  '-y',
                  '-i',
                  partRawName,
                  '-i',
                  partVocalsName,
                  '-map',
                  '0:v:0',
                  '-map',
                  '1:a:0',
                  '-c:v',
                  'copy',
                  ...audioCodecArgs,
                  '-avoid_negative_ts',
                  'make_zero',
                  ...mp4FastStartArgs,
                  '-shortest',
                  partOutName,
                ]
              : [
                  '-nostdin',
                  '-y',
                  '-ss',
                  String(part.startSec),
                  '-i',
                  inputPath,
                  '-i',
                  partVocalsName,
                  '-t',
                  String(part.durationSec),
                  '-map',
                  '0:v:0',
                  '-map',
                  '1:a:0',
                  '-c:v',
                  'copy',
                  ...audioCodecArgs,
                  '-avoid_negative_ts',
                  'make_zero',
                  ...mp4FastStartArgs,
                  '-shortest',
                  partOutName,
                ];

          const remuxCode = await ffmpeg.exec(remuxArgs);

          if (remuxCode !== 0) {
            throw new Error(
              `${partPrefix}: Lossless video stream copy exited with code ${remuxCode} (re-encoding is disabled in the browser; convert to MP4 or use the Desktop App)`
            );
          }

          const outBytes = (await ffmpeg.readFile(partOutName)) as Uint8Array;
          partFileName = buildPartOutputFilename(
            input.file.name,
            part.partIndex,
            part.totalParts,
            targetExt
          );
          partBlob = new Blob([outBytes.buffer as ArrayBuffer], {
            type: targetExt === 'webm' ? 'video/webm' : 'video/mp4',
          });
        }

        const payload: PartExportPayload = {
          partIndex: part.partIndex,
          totalParts: part.totalParts,
          outputFileName: partFileName,
          videoBlob: partBlob,
          durationSec: partActualDurationSec,
          musicRemovedDb: sepOut.musicRemovedDb,
          engineUsed: sepOut.engineUsed,
        };
        lastPartOutput = payload;

        if (input.onPartCompleted) {
          await input.onPartCompleted(payload);
        }

        log(`${partPrefix}: Exported "${partFileName}" (${partBlob.size} bytes) & cleared browser memory.`);
      } finally {
        if (ffmpeg && ffmpeg.loaded) {
          await safeDeleteVfs(ffmpeg, [partRawName, partWavName, partVocalsName, partOutName]);
        }
      }

      // Brief yield so browser garbage collector can reclaim TypedArrays before next part
      await new Promise((r) => setTimeout(r, 50));
    }
  } finally {
    await cleanupMountedInput(ffmpeg, mountedDir, vfsInputFile);
  }

  input.onProgress({
    step: 3,
    stepLabel: `Done — Saved ${parts.length === 1 ? '1 part' : `all ${parts.length} parts`}`,
    percent: 100,
    currentPart: parts.length,
    totalParts: parts.length,
  });

  const avgDb = parts.length > 0 ? Number((dbSum / parts.length).toFixed(1)) : 0;

  return {
    outputFileName:
      lastPartOutput?.outputFileName ?? buildCleanOutputName(input.file.name, 'mp4'),
    videoBlob: lastPartOutput?.videoBlob ?? lastVocalsBlob,
    vocalsWavBlob: lastVocalsBlob,
    durationSec: totalDuration,
    musicRemovedDb: avgDb,
    processingMs: totalProcessingMs,
    engineUsed: lastEngineUsed,
    remuxStrategy: 'split-parts',
    waveformOriginal: lastWaveformOrig,
    waveformVocals: lastWaveformVocals,
    logText: logs.join('\n'),
    partsExported: parts.length,
  };
}

/** The engine returned audio of the wrong length; muxing it would fail with an unrelated error. */
export class EngineOutputMismatchError extends Error {
  readonly code = 'ENGINE_OUTPUT_MISMATCH';
  constructor(message: string) {
    super(message);
    this.name = 'EngineOutputMismatchError';
  }
}

interface ExecutedSeparation {
  vocalsWavBytes: Uint8Array;
  waveformVocals: number[];
  musicRemovedDb: number;
  processingMs: number;
  engineUsed: string;
  calibration?: SeparationCalibration;
}

async function executeVocalSeparation(
  pcm: StereoPcmData,
  input: PipelineInput,
  log: (msg: string) => void,
  onProgress: (f: number) => void,
  globalReference?: SeparationCalibration
): Promise<ExecutedSeparation> {
  const soundProfile: SoundProfile = input.soundProfile ?? 'voice';
  const cleanupMode: CleanupMode = input.cleanupMode ?? 'music';
  const inputFrames = Math.min(pcm.left.length, pcm.right.length);

  if (input.engineMode === 'spleeter') {
    const res = await separateVocalsWithSpleeter(pcm, {
      postDenoise: Boolean(input.postDenoise || cleanupMode === 'noise'),
      suppressionStrength: input.suppressionStrength,
      voiceClarity: input.voiceClarity,
      parallelMusicRemoval: input.parallelMusicRemoval,
      noiseGate: input.noiseGate,
      soundProfile,
      cleanupMode,
      ...(globalReference ? { globalReference } : {}),
      ...(input.signal ? { signal: input.signal } : {}),
      onLog: log,
      onProgress,
    });
    if (res.vocalsLeft.length !== inputFrames) {
      throw new EngineOutputMismatchError(
        `Spleeter ONNX engine returned ${res.vocalsLeft.length} frames, expected ${inputFrames}.`
      );
    }
    return {
      vocalsWavBytes: encodeWav16BitStereo(res.vocalsLeft, res.vocalsRight, res.sampleRate),
      waveformVocals: computeWaveformPeaks(res.vocalsLeft, res.vocalsRight, 88),
      musicRemovedDb: res.musicRemovedDb,
      processingMs: res.processingMs,
      engineUsed: res.engineLabel,
      calibration: res.calibration,
    };
  }

  if (input.engineMode === 'onnx' && input.onnxModel) {
    const res = await separateVocalsWithOnnxOrDsp(
      pcm,
      input.onnxModel.id,
      input.onnxModel.bytes,
      input.suppressionStrength,
      input.voiceClarity,
      input.parallelMusicRemoval,
      input.noiseGate,
      log,
      onProgress,
      soundProfile,
      globalReference,
      cleanupMode
    );
    return {
      vocalsWavBytes: encodeWav16BitStereo(res.vocalsLeft, res.vocalsRight, res.sampleRate),
      waveformVocals: computeWaveformPeaks(res.vocalsLeft, res.vocalsRight, 88),
      musicRemovedDb: res.musicRemovedDb,
      processingMs: res.processingMs,
      engineUsed: res.usedNeuralModel
        ? `ONNX Neural (${input.onnxModel.name})`
        : 'Built-in Studio DSP Worker (Fallback)',
      calibration: res.calibration,
    };
  }

  log(
    `Running Studio DSP in background Web Worker (mode=${cleanupMode}, profile=${soundProfile}, suppression=${Math.round(input.suppressionStrength * 100)}%, parallel=${Math.round(input.parallelMusicRemoval * 100)}%, clarity=${Math.round(input.voiceClarity * 100)}%, gate=${Math.round(input.noiseGate * 100)}%)...`
  );
  const workerRes = await separateVocalsInWorker(
    pcm,
    {
      suppressionStrength: input.suppressionStrength,
      voiceClarity: input.voiceClarity,
      parallelMusicRemoval: input.parallelMusicRemoval,
      noiseGate: input.noiseGate,
      soundProfile,
      cleanupMode,
      ...(globalReference ? { globalReference } : {}),
      onProgress,
    },
    true
  );
  const expectedWavBytes = 44 + inputFrames * 4;
  if (workerRes.vocalsWavBytes.length !== expectedWavBytes) {
    throw new EngineOutputMismatchError(
      `Audio engine returned an incomplete result (expected ${expectedWavBytes} bytes, got ${workerRes.vocalsWavBytes.length}).`
    );
  }
  log(
    `Separation complete in ${workerRes.processingMs}ms (${workerRes.ranInWorker ? 'Web Worker' : 'Async fallback'}). Estimated music attenuation: ${workerRes.musicRemovedDb} dB.`
  );
  return {
    vocalsWavBytes: workerRes.vocalsWavBytes,
    waveformVocals: workerRes.waveformVocals,
    musicRemovedDb: workerRes.musicRemovedDb,
    processingMs: workerRes.processingMs,
    engineUsed: workerRes.ranInWorker ? 'Studio DSP (Web Worker)' : 'Built-in Studio DSP',
    calibration: workerRes.calibration,
  };
}

async function decodeViaWebAudio(file: File): Promise<StereoPcmData> {
  const arrayBuffer = await file.arrayBuffer();
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new AudioCtx();
  try {
    const decoded = await ctx.decodeAudioData(arrayBuffer);
    const left = new Float32Array(decoded.getChannelData(0));
    const right =
      decoded.numberOfChannels > 1
        ? new Float32Array(decoded.getChannelData(1))
        : new Float32Array(left);
    return {
      left,
      right,
      sampleRate: decoded.sampleRate,
      channels: decoded.numberOfChannels,
    };
  } finally {
    await ctx.close();
  }
}

async function safeDeleteVfs(ffmpeg: FFmpeg, files: string[]): Promise<void> {
  for (const f of files) {
    try {
      await ffmpeg.deleteFile(f);
    } catch {
      // Ignore missing temp files
    }
  }
}

const VIDEO_EXTENSIONS = new Set([
  'mp4',
  'mkv',
  'mov',
  'webm',
  'avi',
  'm4v',
  'flv',
  'wmv',
  'ogv',
  'mpeg',
  'mpg',
  '3gp',
]);

const AUDIO_EXTENSIONS = new Set([
  'mp3',
  'wav',
  'm4a',
  'aac',
  'ogg',
  'oga',
  'flac',
  'opus',
  'wma',
  'aiff',
  'aif',
]);

const LOSSLESS_AUDIO_EXTENSIONS = new Set(['wav', 'flac', 'aiff', 'aif']);

export function isAudioOnlyFile(fileName: string, mimeType = ''): boolean {
  const ext = getFileExtension(fileName);
  if (AUDIO_EXTENSIONS.has(ext)) return true;
  if (VIDEO_EXTENSIONS.has(ext)) return false;
  return mimeType.toLowerCase().startsWith('audio/');
}

async function encodeCleanedAudioOutput(
  ffmpeg: FFmpeg | null,
  vocalsWavName: string,
  vocalsWavBytes: Uint8Array,
  sourceExt: string,
  log: (msg: string) => void
): Promise<{ ext: 'mp3' | 'm4a' | 'wav'; blob: Blob }> {
  const wavBlob = new Blob([vocalsWavBytes.buffer as ArrayBuffer], { type: 'audio/wav' });
  if (!ffmpeg || !ffmpeg.loaded || LOSSLESS_AUDIO_EXTENSIONS.has(sourceExt)) {
    return { ext: 'wav', blob: wavBlob };
  }

  const mp3Out = `${vocalsWavName}.mp3`;
  const m4aOut = `${vocalsWavName}.m4a`;
  try {
    await ffmpeg.writeFile(vocalsWavName, vocalsWavBytes);

    if (sourceExt === 'mp3') {
      const mp3Code = await ffmpeg.exec([
        '-nostdin',
        '-y',
        '-i',
        vocalsWavName,
        '-c:a',
        'libmp3lame',
        '-b:a',
        '256k',
        mp3Out,
      ]);
      if (mp3Code === 0) {
        const bytes = (await ffmpeg.readFile(mp3Out)) as Uint8Array;
        return { ext: 'mp3', blob: new Blob([bytes.buffer as ArrayBuffer], { type: 'audio/mpeg' }) };
      }
      log(`libmp3lame unavailable (code ${mp3Code}); trying AAC (.m4a) export...`);
    }

    const m4aCode = await ffmpeg.exec([
      '-nostdin',
      '-y',
      '-i',
      vocalsWavName,
      '-c:a',
      'aac',
      '-b:a',
      '192k',
      m4aOut,
    ]);
    if (m4aCode === 0) {
      const bytes = (await ffmpeg.readFile(m4aOut)) as Uint8Array;
      return { ext: 'm4a', blob: new Blob([bytes.buffer as ArrayBuffer], { type: 'audio/mp4' }) };
    }
    log(`AAC audio encode returned code ${m4aCode}; exporting lossless WAV.`);
  } catch (err) {
    const reason = err instanceof Error ? err.message : String(err);
    log(`Audio-only encode fallback (${reason}); exporting lossless WAV.`);
  } finally {
    await safeDeleteVfs(ffmpeg, [vocalsWavName, mp3Out, m4aOut]);
  }

  return { ext: 'wav', blob: wavBlob };
}

function getFileExtension(name: string): string {
  const dot = name.lastIndexOf('.');
  return dot > 0 ? name.slice(dot + 1).toLowerCase() : '';
}

function yieldToBrowser(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 16));
}
