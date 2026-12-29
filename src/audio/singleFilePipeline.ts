/**
 * Phases 2–3 Two-Pass Single-File Streaming Pipeline:
 *   Pass 1: Windowed Audio Separation (3–4 min desktop / 90–120 s mobile @ 44.1 kHz Option A)
 *           with speech-gated carried calibration (`selectNextCarriedCalibration`),
 *           zero-WAV-copy DSP (`separateVocalsPcmInWorker`), raised-cosine seam crossfading,
 *           boundary-only 48 kHz resampling for WebM Opus, and single persistent AAC/Opus encode.
 *   Pass 2: Mediabunny zero-reencode stream-copy remuxing via Dedicated Worker directly to
 *           Chromium FileSystemFileHandle (createWritable opened ONLY on Pass 2 start) or
 *           OPFS SyncAccessHandle (Safari / Firefox / fallback).
 */

import {
  ALL_FORMATS,
  AudioSample,
  AudioSampleSource,
  BlobSource,
  BufferTarget,
  Input,
  Mp4OutputFormat,
  Output,
  StreamTarget,
  WebMOutputFormat,
  type StreamTargetChunk,
} from 'mediabunny';
import {
  createOpfsChunkWritable,
  evaluateSingleFileStorageEligibility,
  getOrCreateOpfsJobDir,
  isOpfsSupported,
  removeOpfsJobDir,
  runWithOpfsJobLock,
  sweepOrphanedOpfsJobs,
} from '../storage/opfsJobStore';
import {
  EngineOutputMismatchError,
  getLocalFfmpeg,
  isAudioOnlyFile,
  terminateOrResetFFmpeg,
  type PipelineInput,
  type PipelineOutput,
} from './ffmpegPipeline';
import { ensureMediabunnyAacEncoderReady } from './mediabunnyAacConfig';
import {
  inspectMediaInRemuxWorker,
  runRemuxKillSwitchInWorker,
} from './mediabunnyRemuxClient';
import type { MediaRemuxInspection } from './mediabunnyRemuxEngine';
import { separateVocalsWithOnnxOrDsp } from './onnxSeparator';
import type { SingleFileRouteDecision } from './singleFileRouter';
import { separateVocalsWithSpleeter, terminateSpleeterWorker } from './spleeterSeparator';
import {
  buildStreamingWindows,
  computeCompensatedAudioStartSec,
  crossfadeSeam,
  OPUS_TARGET_SAMPLE_RATE,
  resampleAudioTrack,
  selectSingleFileWindowDurationSec,
  STREAMING_DSP_SAMPLE_RATE,
  type StreamingWindowSpec,
} from './streamingDspUtils';
import type { VideoInspection } from './videoPlanner';
import {
  selectNextCarriedCalibration,
  type CleanupMode,
  type SeparationCalibration,
  type SoundProfile,
} from './vocalSeparator';
import { separateVocalsPcmInWorker } from './vocalSeparatorClient';
import { buildCleanOutputName, computeWaveformPeaks, decodeWavPcm, encodeWav16BitStereo } from './wavCodec';

export class SingleFileFallbackError extends Error {
  readonly code = 'SINGLE_FILE_FALLBACK';
  readonly routeDecision?: SingleFileRouteDecision | undefined;

  constructor(message: string, routeDecision?: SingleFileRouteDecision) {
    super(message);
    this.name = 'SingleFileFallbackError';
    this.routeDecision = routeDecision;
  }
}

export interface SingleFileDeviceContext {
  isMobileDevice: boolean;
  isIosDevice?: boolean;
  deviceMemoryGb: number | null;
  hardwareConcurrency: number | null;
}

export interface SingleFilePipelineInput extends Omit<PipelineInput, 'processingMode' | 'partCount'> {
  saveFileHandle?: FileSystemFileHandle | null;
  signal?: AbortSignal;
  deviceInfo?: SingleFileDeviceContext;
  preInspected?: MediaRemuxInspection | null;
}

export interface SingleFilePipelineOutput extends PipelineOutput {
  opfsJobId?: string;
  opfsOutputFilename?: string;
  streamedToUserHandle: boolean;
  bytesWritten: number;
  fat32Warning: boolean;
}

export interface WindowSeparatedPcm {
  vocalsMono: Float32Array;
  /** Optional distinct right channel when stereo separation (Spleeter / stereo ONNX) is active */
  vocalsRight?: Float32Array;
  sampleRate: number;
  musicRemovedDb: number;
  processingMs: number;
  engineUsed: string;
  calibration?: SeparationCalibration;
}

export interface WindowedPassRunnerParams {
  totalDurationSec: number;
  windowDurationSec: number;
  outerPadSec?: number;
  crossfadeSec?: number;
  requiresResampleTo48k: boolean;
  decodeWindow: (
    win: StreamingWindowSpec
  ) => Promise<{ left: Float32Array; right: Float32Array; actualStartSec: number; sampleRate: number }>;
  separateWindow: (
    pcm: { left: Float32Array; right: Float32Array; sampleRate: number; channels: number },
    carriedCalibration?: SeparationCalibration
  ) => Promise<WindowSeparatedPcm>;
  onEmittedAudioSlice: (slice: {
    monoPcm: Float32Array;
    rightPcm?: Float32Array;
    sampleRate: number;
    timestampSec: number;
    windowIndex: number;
    totalWindows: number;
  }) => Promise<void>;
  onWindowComplete?: (info: {
    windowIndex: number;
    totalWindows: number;
    musicRemovedDb: number;
    processingMs: number;
    engineUsed: string;
    sampleStartWave?: Float32Array;
    sampleOutWave?: Float32Array;
  }) => void;
  signal?: AbortSignal;
}

export interface WindowedPassSummary {
  totalWindows: number;
  emittedSamples44k: number;
  emittedSamplesTargetRate: number;
  avgMusicRemovedDb: number;
  totalProcessingMs: number;
  lastEngineUsed: string;
  calibrationHits: number;
  finalCalibration?: SeparationCalibration;
}

function throwIfAborted(signal?: AbortSignal): void {
  if (signal?.aborted) {
    throw new DOMException('Single-file processing was canceled.', 'AbortError');
  }
}

export function detectDeviceContext(): SingleFileDeviceContext {
  if (typeof navigator === 'undefined') {
    return {
      isMobileDevice: false,
      isIosDevice: false,
      deviceMemoryGb: 8,
      hardwareConcurrency: 4,
    };
  }
  const ua = navigator.userAgent.toLowerCase();
  const isIosDevice =
    /iphone|ipad|ipod/.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isMobileDevice = isIosDevice || /android/.test(ua);
  const deviceMemoryGb =
    'deviceMemory' in navigator
      ? ((navigator as unknown as { deviceMemory?: number }).deviceMemory ?? null)
      : null;
  const hardwareConcurrency =
    typeof navigator.hardwareConcurrency === 'number' ? navigator.hardwareConcurrency : null;

  return {
    isMobileDevice,
    isIosDevice,
    deviceMemoryGb,
    hardwareConcurrency,
  };
}

/**
 * Pure, hardware-independent core runner for Pass 1 windowed separation + crossfading.
 * Extracted so Vitest can verify sample-exact driftlessness across multi-window runs
 * (e.g. 60 min equivalent), speech-gated calibration across music-only intros,
 * and 44.1 -> 48 kHz Opus boundary resampling without needing WebCodecs/FFmpeg.
 */
export async function runWindowedSeparationPass(
  params: WindowedPassRunnerParams
): Promise<WindowedPassSummary> {
  const windows = buildStreamingWindows(
    params.totalDurationSec,
    params.windowDurationSec,
    params.outerPadSec,
    params.crossfadeSec
  );
  const totalTargetSamples44k = Math.max(
    1,
    Math.round(params.totalDurationSec * STREAMING_DSP_SAMPLE_RATE)
  );

  let prevTail = new Float32Array(0);
  let prevTailRight = new Float32Array(0);
  let carriedCalibration: SeparationCalibration | undefined;
  let dbSum = 0;
  let totalProcessingMs = 0;
  let lastEngineUsed = 'Studio DSP (Web Worker)';
  let emittedSamples44k = 0;
  let emittedSamplesTargetRate = 0;
  let calibrationHits = 0;

  for (const win of windows) {
    throwIfAborted(params.signal);

    const decoded = await params.decodeWindow(win);
    throwIfAborted(params.signal);

    const absCoreStartSample = Math.round(win.coreStartSec * STREAMING_DSP_SAMPLE_RATE);
    const absCoreEndSample =
      win.index === win.totalWindows - 1
        ? totalTargetSamples44k
        : Math.min(totalTargetSamples44k, Math.round(win.coreEndSec * STREAMING_DSP_SAMPLE_RATE));
    const expectedCoreSamples = Math.max(1, absCoreEndSample - absCoreStartSample);

    const offsetInWindow = Math.max(
      0,
      Math.round((win.coreStartSec - decoded.actualStartSec) * STREAMING_DSP_SAMPLE_RATE)
    );

    // Snapshot <= 60s preview wave BEFORE separateWindow() may transfer/detach decoded.left.buffer
    let preCapturedStartWave: Float32Array | undefined;
    if (
      win.index === win.totalWindows - 1 &&
      decoded.left.buffer.byteLength > 0 &&
      decoded.left.length > offsetInWindow
    ) {
      const previewCount = Math.min(
        decoded.left.length - offsetInWindow,
        Math.min(expectedCoreSamples, STREAMING_DSP_SAMPLE_RATE * 60)
      );
      if (previewCount > 0) {
        preCapturedStartWave = decoded.left.slice(offsetInWindow, offsetInWindow + previewCount);
      }
    }

    const sep = await params.separateWindow(
      {
        left: decoded.left,
        right: decoded.right,
        sampleRate: decoded.sampleRate || STREAMING_DSP_SAMPLE_RATE,
        channels: 2,
      },
      carriedCalibration
    );

    const prevCal = carriedCalibration;
    carriedCalibration = selectNextCarriedCalibration(carriedCalibration, sep.calibration);
    if (carriedCalibration && carriedCalibration !== prevCal) {
      calibrationHits += 1;
    }

    dbSum += sep.musicRemovedDb;
    totalProcessingMs += sep.processingMs;
    lastEngineUsed = sep.engineUsed;

    const hasDistinctRight = Boolean(
      sep.vocalsRight &&
        sep.vocalsRight !== sep.vocalsMono &&
        sep.vocalsRight.length > 0
    );

    // Slice exact core duration, zero-padding only if decoder delivered a fractionally short EOF frame.
    const coreOut = new Float32Array(expectedCoreSamples);
    const availableCore = Math.max(0, sep.vocalsMono.length - offsetInWindow);
    const copyLen = Math.min(expectedCoreSamples, availableCore);
    if (copyLen > 0) {
      coreOut.set(sep.vocalsMono.subarray(offsetInWindow, offsetInWindow + copyLen), 0);
    }

    let coreOutRight: Float32Array | undefined;
    if (hasDistinctRight && sep.vocalsRight) {
      coreOutRight = new Float32Array(expectedCoreSamples);
      const availR = Math.max(0, sep.vocalsRight.length - offsetInWindow);
      const copyLenR = Math.min(expectedCoreSamples, availR);
      if (copyLenR > 0) {
        coreOutRight.set(sep.vocalsRight.subarray(offsetInWindow, offsetInWindow + copyLenR), 0);
      }
    }

    // Apply complementary raised-cosine crossfade across the leading overlap region using Window W-1's tail.
    if (prevTail.length > 0 && coreOut.length > 0) {
      const xfadeCount = Math.min(prevTail.length, coreOut.length);
      const blended = crossfadeSeam(
        prevTail.subarray(0, xfadeCount),
        coreOut.subarray(0, xfadeCount)
      );
      coreOut.set(blended, 0);
    }

    if (coreOutRight && prevTailRight.length > 0 && coreOutRight.length > 0) {
      const xfadeCountR = Math.min(prevTailRight.length, coreOutRight.length);
      const blendedR = crossfadeSeam(
        prevTailRight.subarray(0, xfadeCountR),
        coreOutRight.subarray(0, xfadeCountR)
      );
      coreOutRight.set(blendedR, 0);
    }

    // Preserve trailing overlap tail covering [coreEndSec, coreEndSec + trailingOverlapSec)
    // for blending seamlessly into Window W+1's leading core samples.
    if (win.index < win.totalWindows - 1 && win.trailingOverlapSec > 0) {
      const overlapSamples = Math.round(win.trailingOverlapSec * STREAMING_DSP_SAMPLE_RATE);
      const tailStart = offsetInWindow + expectedCoreSamples;
      const tailEnd = Math.min(sep.vocalsMono.length, tailStart + overlapSamples);
      prevTail =
        tailEnd > tailStart ? sep.vocalsMono.slice(tailStart, tailEnd) : new Float32Array(0);
      if (hasDistinctRight && sep.vocalsRight) {
        const tailEndR = Math.min(sep.vocalsRight.length, tailStart + overlapSamples);
        prevTailRight =
          tailEndR > tailStart ? sep.vocalsRight.slice(tailStart, tailEndR) : new Float32Array(0);
      } else {
        prevTailRight = prevTail;
      }
    } else {
      prevTail = new Float32Array(0);
      prevTailRight = new Float32Array(0);
    }

    const emitTimestampSec = emittedSamples44k / STREAMING_DSP_SAMPLE_RATE;
    const emitRate = params.requiresResampleTo48k
      ? OPUS_TARGET_SAMPLE_RATE
      : STREAMING_DSP_SAMPLE_RATE;
    const emitPcm = params.requiresResampleTo48k
      ? resampleAudioTrack(coreOut, STREAMING_DSP_SAMPLE_RATE, OPUS_TARGET_SAMPLE_RATE)
      : coreOut;
    const emitRightPcm = coreOutRight
      ? params.requiresResampleTo48k
        ? resampleAudioTrack(coreOutRight, STREAMING_DSP_SAMPLE_RATE, OPUS_TARGET_SAMPLE_RATE)
        : coreOutRight
      : undefined;

    await params.onEmittedAudioSlice({
      monoPcm: emitPcm,
      ...(emitRightPcm ? { rightPcm: emitRightPcm } : {}),
      sampleRate: emitRate,
      timestampSec: emitTimestampSec,
      windowIndex: win.index,
      totalWindows: win.totalWindows,
    });

    emittedSamples44k += coreOut.length;
    emittedSamplesTargetRate += emitPcm.length;

    params.onWindowComplete?.({
      windowIndex: win.index,
      totalWindows: win.totalWindows,
      musicRemovedDb: sep.musicRemovedDb,
      processingMs: sep.processingMs,
      engineUsed: sep.engineUsed,
      ...(preCapturedStartWave
        ? {
            sampleStartWave: preCapturedStartWave,
            sampleOutWave: coreOut.subarray(
              0,
              Math.min(coreOut.length, STREAMING_DSP_SAMPLE_RATE * 60)
            ),
          }
        : {}),
    });
  }

  return {
    totalWindows: windows.length,
    emittedSamples44k,
    emittedSamplesTargetRate,
    avgMusicRemovedDb: windows.length > 0 ? Number((dbSum / windows.length).toFixed(1)) : 0,
    totalProcessingMs,
    lastEngineUsed,
    calibrationHits,
    ...(carriedCalibration ? { finalCalibration: carriedCalibration } : {}),
  };
}

function getFileExtension(name: string): string {
  const dot = name.lastIndexOf('.');
  return dot > 0 ? name.slice(dot + 1).toLowerCase() : '';
}

function resampleStereoTo44100(
  left: Float32Array,
  right: Float32Array,
  sourceRate: number
): { left: Float32Array; right: Float32Array; sampleRate: number } {
  if (sourceRate === STREAMING_DSP_SAMPLE_RATE || sourceRate <= 0) {
    return { left, right, sampleRate: STREAMING_DSP_SAMPLE_RATE };
  }
  const sameChannel = left === right;
  const outL = resampleAudioTrack(left, sourceRate, STREAMING_DSP_SAMPLE_RATE);
  const outR = sameChannel ? outL : resampleAudioTrack(right, sourceRate, STREAMING_DSP_SAMPLE_RATE);
  return { left: outL, right: outR, sampleRate: STREAMING_DSP_SAMPLE_RATE };
}

async function decodeWindowViaMediabunny(
  blob: Blob,
  win: StreamingWindowSpec,
  signal?: AbortSignal
): Promise<{ left: Float32Array; right: Float32Array; actualStartSec: number; sampleRate: number } | null> {
  const input = new Input({
    formats: ALL_FORMATS,
    source: new BlobSource(blob),
  });

  try {
    const audioTrack = await input.getPrimaryAudioTrack();
    if (!audioTrack) {
      throw new Error('No audio track found in this video.');
    }
    const decodable = await audioTrack.canDecode();
    if (!decodable) {
      return null;
    }

    const { AudioSampleSink } = await import('mediabunny');
    const sink = new AudioSampleSink(audioTrack);
    const chunksLeft: Float32Array[] = [];
    const chunksRight: Float32Array[] = [];
    let totalFrames = 0;
    let sourceSampleRate = STREAMING_DSP_SAMPLE_RATE;
    let firstSampleTs: number | null = null;

    for await (const sample of sink.samples(win.decodeStartSec, win.decodeEndSec)) {
      throwIfAborted(signal);
      try {
        sourceSampleRate = sample.sampleRate || STREAMING_DSP_SAMPLE_RATE;
        if (firstSampleTs === null) {
          firstSampleTs = sample.timestamp;
        }
        const frames = sample.numberOfFrames;
        const channels = sample.numberOfChannels;
        if (frames <= 0) continue;

        const ch0 = new Float32Array(frames);
        sample.copyTo(ch0, { planeIndex: 0, format: 'f32-planar' });
        let ch1: Float32Array;
        if (channels >= 2) {
          ch1 = new Float32Array(frames);
          sample.copyTo(ch1, { planeIndex: 1, format: 'f32-planar' });
        } else {
          ch1 = ch0;
        }

        chunksLeft.push(ch0);
        chunksRight.push(ch1);
        totalFrames += frames;
      } finally {
        sample.close();
      }
    }

    if (totalFrames === 0) {
      const len44k = Math.max(
        1,
        Math.round((win.decodeEndSec - win.decodeStartSec) * STREAMING_DSP_SAMPLE_RATE)
      );
      return {
        left: new Float32Array(len44k),
        right: new Float32Array(len44k),
        actualStartSec: win.decodeStartSec,
        sampleRate: STREAMING_DSP_SAMPLE_RATE,
      };
    }

    const mergedLeft = new Float32Array(totalFrames);
    const mergedRight = new Float32Array(totalFrames);
    let writeOffset = 0;
    for (let i = 0; i < chunksLeft.length; i++) {
      const cl = chunksLeft[i]!;
      const cr = chunksRight[i]!;
      mergedLeft.set(cl, writeOffset);
      mergedRight.set(cr, writeOffset);
      writeOffset += cl.length;
    }

    const normalized = resampleStereoTo44100(mergedLeft, mergedRight, sourceSampleRate);
    return {
      left: normalized.left,
      right: normalized.right,
      actualStartSec: firstSampleTs !== null ? Math.max(0, firstSampleTs) : win.decodeStartSec,
      sampleRate: STREAMING_DSP_SAMPLE_RATE,
    };
  } finally {
    input.dispose();
  }
}

function canCheckOpfsMainThreadWritable(handle: FileSystemFileHandle): boolean {
  return typeof (handle as unknown as { createWritable?: unknown }).createWritable === 'function';
}

export async function runSingleFileStreamingPipeline(
  input: SingleFilePipelineInput
): Promise<SingleFilePipelineOutput> {
  const logs: string[] = [];
  const log = (msg: string) => {
    const stamp = new Date().toISOString().slice(11, 19);
    const line = `[${stamp}] ${msg}`;
    logs.push(line);
    input.onLog(line);
  };

  if (isAudioOnlyFile(input.file.name, input.file.type)) {
    throw new SingleFileFallbackError(
      'Audio-only inputs stay on the fast direct audio path.'
    );
  }

  const ext = getFileExtension(input.file.name) || 'mp4';
  const device = input.deviceInfo ?? detectDeviceContext();
  const jobId = `kv_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  // Clear stale crash directories upfront without touching other active tabs/jobs
  await sweepOrphanedOpfsJobs(new Set([jobId]));

  return runWithOpfsJobLock(jobId, async () => {
    throwIfAborted(input.signal);

    input.onProgress({
      step: 1,
      stepLabel: 'Inspecting container, HDR metadata, and disk quota...',
      percent: 3,
    });

    const inspection =
      input.preInspected ??
      (await inspectMediaInRemuxWorker(input.file, {
        sourceExtension: ext,
      }));

    if (inspection.routeDecision.mode !== 'single-file') {
      throw new SingleFileFallbackError(inspection.routeDecision.reason, inspection.routeDecision);
    }

    const route = inspection.routeDecision;
    const totalDuration =
      input.knownDurationSec > 0
        ? input.knownDurationSec
        : inspection.videoDurationSec > 0
          ? inspection.videoDurationSec
          : 60;

    let quotaUsage: number | null = null;
    let quotaTotal: number | null = null;
    if (typeof navigator !== 'undefined' && typeof navigator.storage?.estimate === 'function') {
      const est = await navigator.storage.estimate().catch(() => null);
      if (est) {
        quotaUsage = typeof est.usage === 'number' ? est.usage : null;
        quotaTotal = typeof est.quota === 'number' ? est.quota : null;
      }
    }

    const storageCheck = evaluateSingleFileStorageEligibility({
      fileSizeBytes: input.file.size,
      durationSec: totalDuration,
      isMobileDevice: device.isMobileDevice,
      isIosDevice: device.isIosDevice,
      hasDirectDiskHandle: Boolean(input.saveFileHandle),
      usageBytes: quotaUsage,
      quotaBytes: quotaTotal,
      opfsSupported: isOpfsSupported(),
    });

    if (!storageCheck.eligible) {
      throw new SingleFileFallbackError(
        storageCheck.reason ??
          'Insufficient browser storage headroom for single-file streaming; routing to In Parts.',
        route
      );
    }

    if (storageCheck.fat32Warning) {
      log(
        'Note: Output exceeds 3.8 GiB — ensure destination drive uses APFS, NTFS, or exFAT (not FAT32).'
      );
    }

    const outExt = route.outputContainer;
    const outputFileName = buildCleanOutputName(input.file.name, outExt);

    if (route.targetAudioCodec === 'aac') {
      await ensureMediabunnyAacEncoderReady();
    }

    // Prepare Pass 1 persistent audio encoder destination (OPFS writable if available, else BufferTarget ~1.4 MB/min)
    const opfsAudioFilename = route.outputContainer === 'webm' ? 'clean_audio.webm' : 'clean_audio.m4a';
    const jobDir = await getOrCreateOpfsJobDir(jobId);
    let opfsAudioHandle: FileSystemFileHandle | null = null;
    let pass1BufferTarget: BufferTarget | null = null;
    let pass1StreamTarget: StreamTarget | null = null;
    let usingOpfsAudioFile = false;

    if (jobDir) {
      opfsAudioHandle = await jobDir.getFileHandle(opfsAudioFilename, { create: true });
      if (canCheckOpfsMainThreadWritable(opfsAudioHandle)) {
        const audioWritable = await createOpfsChunkWritable(opfsAudioHandle);
        pass1StreamTarget = new StreamTarget(audioWritable, {
          chunked: true,
          chunkSize: 1024 * 1024,
        });
        usingOpfsAudioFile = true;
      }
    }

    if (!pass1StreamTarget) {
      pass1BufferTarget = new BufferTarget();
    }

    const audioOutputFormat =
      route.outputContainer === 'webm'
        ? new WebMOutputFormat()
        : new Mp4OutputFormat({ fastStart: false });

    const audioOutput = new Output({
      format: audioOutputFormat,
      target: pass1StreamTarget ?? pass1BufferTarget!,
    });

    const audioSource = new AudioSampleSource({
      codec: route.targetAudioCodec === 'opus' ? 'opus' : 'aac',
      bitrate: 192_000,
    });
    audioOutput.addAudioTrack(audioSource);

    // Track whether FFmpeg fallback decoder was needed during Pass 1
    let ffmpegCtx: {
      ffmpeg: Awaited<ReturnType<typeof getLocalFfmpeg>> | null;
      inputPath: string;
      mountedDir: string | null;
    } = { ffmpeg: null, inputPath: '', mountedDir: null };

    const cleanupFfmpegFallback = async () => {
      if (ffmpegCtx.ffmpeg && ffmpegCtx.mountedDir) {
        try {
          await ffmpegCtx.ffmpeg.unmount(ffmpegCtx.mountedDir);
          await ffmpegCtx.ffmpeg.deleteDir(ffmpegCtx.mountedDir);
        } catch {
          // Ignore unmount cleanup errors
        }
      }
      if (ffmpegCtx.ffmpeg) {
        terminateOrResetFFmpeg(log);
      }
      ffmpegCtx = { ffmpeg: null, inputPath: '', mountedDir: null };
    };

    const decodeWindowWithFallback = async (
      win: StreamingWindowSpec
    ): Promise<{ left: Float32Array; right: Float32Array; actualStartSec: number; sampleRate: number }> => {
      const mbDecoded = await decodeWindowViaMediabunny(input.file, win, input.signal);
      if (mbDecoded) {
        return mbDecoded;
      }

      // FFmpeg WORKERFS windowed slice fallback for codecs WebCodecs/Mediabunny cannot decode (e.g. AC-3)
      if (!ffmpegCtx.ffmpeg || !ffmpegCtx.ffmpeg.loaded) {
        const ff = await getLocalFfmpeg(log);
        const mountPoint = '/workerfs_single_input';
        await ff.createDir(mountPoint).catch(() => undefined);
        await ff.mount(
          'WORKERFS' as Parameters<typeof ff.mount>[0],
          { files: [input.file] } as Parameters<typeof ff.mount>[1],
          mountPoint
        );
        ffmpegCtx = {
          ffmpeg: ff,
          inputPath: `${mountPoint}/${input.file.name}`,
          mountedDir: mountPoint,
        };
      }

      const wavName = `pass1_win_${win.index}.wav`;
      const dur = Math.max(0.1, win.decodeEndSec - win.decodeStartSec);
      const code = await ffmpegCtx.ffmpeg.exec([
        '-nostdin',
        '-y',
        '-ss',
        String(win.decodeStartSec),
        '-t',
        String(dur),
        '-i',
        ffmpegCtx.inputPath,
        '-vn',
        '-af',
        'aresample=async=1:first_pts=0',
        '-acodec',
        'pcm_s16le',
        '-ar',
        String(STREAMING_DSP_SAMPLE_RATE),
        '-ac',
        '2',
        wavName,
      ]);
      if (code !== 0) {
        throw new Error(`FFmpeg window audio extraction exited with code ${code}`);
      }
      const wavBytes = (await ffmpegCtx.ffmpeg.readFile(wavName)) as Uint8Array;
      await ffmpegCtx.ffmpeg.deleteFile(wavName).catch(() => undefined);
      const pcm = decodeWavPcm(wavBytes);
      return {
        left: pcm.left,
        right: pcm.right,
        actualStartSec: win.decodeStartSec,
        sampleRate: pcm.sampleRate || STREAMING_DSP_SAMPLE_RATE,
      };
    };

    const windowSizing = selectSingleFileWindowDurationSec(
      {
        isMobileDevice: device.isMobileDevice,
        deviceMemoryGb: device.deviceMemoryGb,
        hardwareConcurrency: device.hardwareConcurrency,
      },
      false
    );

    const soundProfile: SoundProfile = input.soundProfile ?? 'voice';
    const cleanupMode: CleanupMode = input.cleanupMode ?? 'music';
    const useSpleeterEngine = input.engineMode === 'spleeter';
    const useOnnxModel = input.engineMode === 'onnx' && Boolean(input.onnxModel);

    log(
      `Pass 1/2 (Streaming Audio): ${Math.ceil(totalDuration / windowSizing.coreWindowSec)} windows (~${windowSizing.coreWindowSec}s each) @ 44.1 kHz${route.requiresAudioResampleTo48k ? ' -> 48 kHz Opus boundary' : ' -> native AAC'}.`
    );

    let lastWaveOrig: number[] = [];
    let lastWaveVocals: number[] = [];
    let lastVocalsWavBlob = new Blob([], { type: 'audio/wav' });
    let audioOutputStarted = false;
    let keepOpfsFinalDir = false;

    try {
      await audioOutput.start();
      audioOutputStarted = true;

      const pass1Summary = await runWindowedSeparationPass({
        totalDurationSec: totalDuration,
        windowDurationSec: windowSizing.coreWindowSec,
        outerPadSec: windowSizing.outerPadSec,
        crossfadeSec: windowSizing.crossfadeSec,
        requiresResampleTo48k: route.requiresAudioResampleTo48k,
        signal: input.signal,
        decodeWindow: async (win) => {
          const pct = Math.round(5 + (win.index / win.totalWindows) * 62);
          input.onProgress({
            step: 1,
            stepLabel: `Pass 1 of 2 · Segment ${win.index + 1} of ${win.totalWindows}: Reading & cleaning audio...`,
            percent: pct,
          });
          return decodeWindowWithFallback(win);
        },
        separateWindow: async (pcm, carriedCalibration) => {
          const expectedSamples = Math.min(pcm.left.length, pcm.right.length);
          if (useSpleeterEngine) {
            const res = await separateVocalsWithSpleeter(pcm, {
              postDenoise: Boolean(input.postDenoise || cleanupMode === 'noise'),
              suppressionStrength: input.suppressionStrength,
              voiceClarity: input.voiceClarity,
              parallelMusicRemoval: input.parallelMusicRemoval,
              noiseGate: input.noiseGate,
              soundProfile,
              cleanupMode,
              ...(carriedCalibration ? { globalReference: carriedCalibration } : {}),
              ...(input.signal ? { signal: input.signal } : {}),
              onLog: log,
              onProgress: () => undefined,
            });
            if (res.vocalsLeft.length !== expectedSamples) {
              throw new EngineOutputMismatchError(
                `Spleeter ONNX engine returned incomplete window (${res.vocalsLeft.length} vs ${expectedSamples} frames).`
              );
            }
            return {
              vocalsMono: res.vocalsLeft,
              vocalsRight: res.vocalsRight,
              sampleRate: res.sampleRate,
              musicRemovedDb: res.musicRemovedDb,
              processingMs: res.processingMs,
              engineUsed: res.engineLabel,
              calibration: res.calibration,
            };
          }

          if (useOnnxModel && input.onnxModel) {
            const res = await separateVocalsWithOnnxOrDsp(
              pcm,
              input.onnxModel.id,
              input.onnxModel.bytes,
              input.suppressionStrength,
              input.voiceClarity,
              input.parallelMusicRemoval,
              input.noiseGate,
              log,
              () => undefined,
              soundProfile,
              carriedCalibration,
              cleanupMode
            );
            return {
              vocalsMono: res.vocalsLeft,
              vocalsRight: res.vocalsRight,
              sampleRate: res.sampleRate,
              musicRemovedDb: res.musicRemovedDb,
              processingMs: res.processingMs,
              engineUsed: res.usedNeuralModel
                ? `ONNX Neural (${input.onnxModel.name})`
                : 'Studio DSP (Web Worker)',
              calibration: res.calibration,
            };
          }

          const workerRes = await separateVocalsPcmInWorker(
            pcm,
            {
              suppressionStrength: input.suppressionStrength,
              voiceClarity: input.voiceClarity,
              parallelMusicRemoval: input.parallelMusicRemoval,
              noiseGate: input.noiseGate,
              soundProfile,
              cleanupMode,
              ...(carriedCalibration ? { globalReference: carriedCalibration } : {}),
            },
            true
          );

          if (workerRes.vocalsLeft.length !== expectedSamples) {
            throw new EngineOutputMismatchError(
              `Audio engine returned incomplete window (${workerRes.vocalsLeft.length} vs ${expectedSamples} frames).`
            );
          }

          return {
            vocalsMono: workerRes.vocalsLeft,
            sampleRate: workerRes.sampleRate,
            musicRemovedDb: workerRes.musicRemovedDb,
            processingMs: workerRes.processingMs,
            engineUsed: workerRes.ranInWorker ? 'Studio DSP (Web Worker)' : 'Built-in Studio DSP',
            calibration: workerRes.calibration,
          };
        },
        onEmittedAudioSlice: async ({ monoPcm, rightPcm, sampleRate, timestampSec }) => {
          // Stream 1-second stereo planar AudioSample slices into the persistent encoder
          const blockFrames = sampleRate;
          for (let pos = 0; pos < monoPcm.length; pos += blockFrames) {
            throwIfAborted(input.signal);
            const count = Math.min(blockFrames, monoPcm.length - pos);
            const sliceL = monoPcm.subarray(pos, pos + count);
            const sliceR =
              rightPcm && rightPcm.length >= pos + count
                ? rightPcm.subarray(pos, pos + count)
                : sliceL;
            const planar = new Float32Array(count * 2);
            planar.set(sliceL, 0);
            planar.set(sliceR, count);
            const sample = new AudioSample({
              data: planar,
              format: 'f32-planar',
              numberOfChannels: 2,
              sampleRate,
              timestamp: timestampSec + pos / sampleRate,
            });
            try {
              await audioSource.add(sample);
            } finally {
              sample.close();
            }
          }
        },
        onWindowComplete: (info) => {
          const pct = Math.round(5 + ((info.windowIndex + 1) / info.totalWindows) * 65);
          log(
            `Pass 1 segment ${info.windowIndex + 1}/${info.totalWindows} cleaned (-${info.musicRemovedDb} dB, ${info.processingMs} ms).`
          );
          input.onProgress({
            step: 2,
            stepLabel: `Pass 1 of 2 · Cleaned segment ${info.windowIndex + 1} of ${info.totalWindows}`,
            percent: pct,
          });
          if (info.sampleStartWave && info.sampleOutWave) {
            lastWaveOrig = computeWaveformPeaks(info.sampleStartWave, info.sampleStartWave, 88);
            lastWaveVocals = computeWaveformPeaks(info.sampleOutWave, info.sampleOutWave, 88);
            const previewWav = encodeWav16BitStereo(
              info.sampleOutWave,
              info.sampleOutWave,
              STREAMING_DSP_SAMPLE_RATE
            );
            lastVocalsWavBlob = new Blob([previewWav.buffer as ArrayBuffer], { type: 'audio/wav' });
          }
        },
      });

      audioSource.close();
      await audioOutput.finalize();
      audioOutputStarted = false;

      // Always free FFmpeg WASM heap & Spleeter ONNX WASM heap before Pass 2 stream-copy remuxing
      await cleanupFfmpegFallback();
      if (useSpleeterEngine) {
        terminateSpleeterWorker();
      }

      log(
        `Pass 1 complete (${pass1Summary.totalWindows} segments, ${pass1Summary.calibrationHits} speech-gated calibrations). Starting Pass 2 stream-copy remux...`
      );

      let cleanedAudioBlob: Blob | undefined;
      if (!usingOpfsAudioFile && pass1BufferTarget?.buffer) {
        cleanedAudioBlob = new Blob([pass1BufferTarget.buffer], {
          type: audioOutputFormat.mimeType,
        });
      }

      const compensatedStartSec = computeCompensatedAudioStartSec(
        inspection.audioFirstTimestampSec,
        route.targetAudioCodec,
        route.targetAudioSampleRate
      );

      const useOpfsFinalTarget = !input.saveFileHandle && Boolean(jobDir);
      const opfsOutputFilename = useOpfsFinalTarget ? outputFileName : undefined;

      input.onProgress({
        step: 3,
        stepLabel: 'Pass 2 of 2 · Copying original video & muxing clean audio...',
        percent: 72,
      });

      const remuxResult = await runRemuxKillSwitchInWorker(input.file, {
        sourceExtension: ext,
        isMobileDevice: device.isMobileDevice,
        ...(input.saveFileHandle ? { fileHandle: input.saveFileHandle } : {}),
        ...(usingOpfsAudioFile || useOpfsFinalTarget ? { opfsJobId: jobId } : {}),
        ...(usingOpfsAudioFile ? { opfsAudioFilename } : {}),
        ...(opfsOutputFilename ? { opfsOutputFilename } : {}),
        ...(cleanedAudioBlob ? { cleanedAudioBlob } : {}),
        audioTimestampOffsetSec: compensatedStartSec,
        ...(input.signal ? { signal: input.signal } : {}),
        onProgress: (frac) => {
          input.onProgress({
            step: 3,
            stepLabel: 'Pass 2 of 2 · Copying original video & muxing clean audio...',
            percent: Math.round(72 + frac * 27),
          });
        },
      });

      // Remove Pass 1 scratch audio file immediately while optionally keeping OPFS final video file for download
      if (jobDir && opfsAudioHandle) {
        await jobDir.removeEntry(opfsAudioFilename).catch(() => undefined);
      }

      let finalVideoBlob: Blob;
      if (input.saveFileHandle) {
        // File already streamed straight to user's disk via Chromium FileSystemWritableFileStream
        finalVideoBlob = new Blob([], { type: remuxResult.mimeType });
      } else if (remuxResult.opfsOutputFilename && jobDir) {
        const outFileHandle = await jobDir.getFileHandle(remuxResult.opfsOutputFilename);
        finalVideoBlob = await outFileHandle.getFile();
        keepOpfsFinalDir = true;
      } else if (remuxResult.buffer) {
        finalVideoBlob = new Blob([remuxResult.buffer], { type: remuxResult.mimeType });
      } else {
        throw new Error('Pass 2 finished without returning a final file or disk handle.');
      }

      input.onProgress({
        step: 3,
        stepLabel: 'Done — Complete clean video ready',
        percent: 100,
      });

      log(
        `Pass 2 complete: ${remuxResult.videoPacketsCopied} video frames copied untouched, ${remuxResult.audioPacketsWritten} clean audio packets muxed (${remuxResult.bytesWritten} bytes).`
      );

      return {
        outputFileName: input.saveFileHandle?.name || outputFileName,
        videoBlob: finalVideoBlob,
        vocalsWavBlob: lastVocalsWavBlob,
        durationSec: totalDuration,
        musicRemovedDb: pass1Summary.avgMusicRemovedDb,
        processingMs: pass1Summary.totalProcessingMs,
        engineUsed: pass1Summary.lastEngineUsed,
        remuxStrategy: 'stream-copy',
        waveformOriginal: lastWaveOrig,
        waveformVocals: lastWaveVocals,
        logText: logs.join('\n'),
        partsExported: 1,
        ...(keepOpfsFinalDir ? { opfsJobId: jobId } : {}),
        ...(remuxResult.opfsOutputFilename
          ? { opfsOutputFilename: remuxResult.opfsOutputFilename }
          : {}),
        streamedToUserHandle: Boolean(input.saveFileHandle),
        bytesWritten: remuxResult.bytesWritten,
        fat32Warning: storageCheck.fat32Warning,
      };
    } catch (err) {
      if (audioOutputStarted) {
        await audioOutput.cancel().catch(() => undefined);
      }
      await cleanupFfmpegFallback();
      throw err;
    } finally {
      if (!keepOpfsFinalDir) {
        await removeOpfsJobDir(jobId);
      }
    }
  });
}
