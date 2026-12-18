/**
 * Phase 1 Mediabunny Container Inspection & Stream-Copy Remux Engine.
 *
 * Isolates all Mediabunny BlobSource -> EncodedPacketSink -> Output/StreamTarget
 * logic so it can run inside `mediabunnyRemux.worker.ts` (browser) AND be
 * directly unit-tested with real containers in Vitest.
 */

import {
  ALL_FORMATS,
  AudioSample,
  AudioSampleSource,
  BlobSource,
  BufferTarget,
  EncodedAudioPacketSource,
  EncodedPacket,
  EncodedPacketSink,
  EncodedVideoPacketSource,
  Input,
  MovOutputFormat,
  Mp4OutputFormat,
  Output,
  StreamTarget,
  WebMOutputFormat,
  type StreamTargetChunk,
  type TransformationMatrix,
  type VideoCodec,
} from 'mediabunny';
import { ensureMediabunnyAacEncoderReady } from './mediabunnyAacConfig';
import {
  computeReservedMaximumPacketCount,
  computeStreamTargetChunkSize,
  detectDolbyVisionInBlob,
  inspectColorAndHdrMetadata,
  selectSingleFileRoute,
  type HdrInspectionResult,
  type SingleFileOutputContainer,
  type SingleFileRouteDecision,
} from './singleFileRouter';
import { computeCompensatedAudioStartSec } from './streamingDspUtils';

export interface MediaRemuxInspection {
  formatName: string;
  videoCodec: VideoCodec | null;
  codecParameterString: string | null;
  audioCodec: string | null;
  codedWidth: number;
  codedHeight: number;
  transformationMatrix: TransformationMatrix;
  colorSpace: VideoColorSpaceInit | null;
  hdr: HdrInspectionResult;
  videoPacketCount: number;
  videoDurationSec: number;
  videoFirstTimestampSec: number;
  audioFirstTimestampSec: number;
  audioSampleRate: number | null;
  audioChannels: number | null;
  routeDecision: SingleFileRouteDecision;
}

export interface RemuxKillSwitchOptions {
  /** Override mobile chunk sizing (4 MiB mobile vs 8 MiB desktop). */
  isMobileDevice?: boolean;
  /** Optional explicit destination writable stream (e.g. FileSystemWritableFileStream). */
  writableStream?: WritableStream<StreamTargetChunk>;
  /** Override container format extension hint (e.g. 'mov', 'mp4', 'webm'). */
  sourceExtension?: string;
  /** Optional external AudioTrack packet source payload instead of synthetic silent audio. */
  customAudioPackets?: {
    codec: 'aac' | 'opus' | 'pcm-s16';
    decoderConfig: AudioDecoderConfig;
    packets: EncodedPacket[];
  };
  /** Optional Pass 1 encoded cleaned audio Blob (.m4a AAC or .webm Opus) streamed packet-by-packet. */
  cleanedAudioBlob?: Blob;
  /** Optional target start timestamp (sec) for cleanedAudioBlob (defaults to priming-compensated source audio start). */
  audioTimestampOffsetSec?: number;
  /** Optional progress callback (0..1). */
  onProgress?: (fraction: number) => void;
  /** Optional AbortSignal to cancel packet pumping and finalize/abort cleanly. */
  signal?: AbortSignal;
}

export interface RemuxKillSwitchResult {
  outputContainer: SingleFileOutputContainer;
  mimeType: string;
  buffer: ArrayBuffer | null;
  bytesWritten: number;
  videoPacketsCopied: number;
  audioPacketsWritten: number;
  videoFirstTimestampSec: number;
  audioFirstTimestampSec: number;
  inspection: MediaRemuxInspection;
}

// ISO 14496-3 AudioSpecificConfig for 2-channel, 44.1 kHz AAC-LC:
// audioObjectType=2 (5 bits: 00010), samplingFreqIndex=4 (4 bits: 0100), channelConfig=2 (4 bits: 0010)
export const SILENT_AAC_44100_STEREO_ASC = new Uint8Array([0x12, 0x10]);

// Minimal valid AAC-LC stereo silent raw data block (CPE + FIL/END padding, 6 bytes)
export const SILENT_AAC_STEREO_FRAME = new Uint8Array([0x21, 0x10, 0x04, 0x60, 0x8c, 0x1c]);

function extractExtension(filename: string | undefined): string {
  if (!filename) return '';
  const dot = filename.lastIndexOf('.');
  return dot >= 0 ? filename.slice(dot + 1).toLowerCase() : '';
}

function throwIfAborted(signal?: AbortSignal): void {
  if (signal?.aborted) {
    throw new DOMException('Single-file remux was canceled.', 'AbortError');
  }
}

export async function inspectMediaBlob(
  blob: Blob,
  options: { sourceExtension?: string; canEncodeWebMOpus?: boolean } = {}
): Promise<MediaRemuxInspection> {
  const input = new Input({
    formats: ALL_FORMATS,
    source: new BlobSource(blob),
  });

  try {
    const [format, videoTrack, audioTrack] = await Promise.all([
      input.getFormat(),
      input.getPrimaryVideoTrack(),
      input.getPrimaryAudioTrack(),
    ]);

    if (!videoTrack) {
      throw new Error('Input media contains no primary video track for container remuxing.');
    }

    const [
      videoCodec,
      codecParameterString,
      codedWidth,
      codedHeight,
      transformationMatrix,
      colorSpace,
      videoFirstTimestamp,
      videoStats,
      audioCodec,
      audioFirstTimestamp,
      audioSampleRate,
      audioChannels,
      hasDolbyVisionBox,
    ] = await Promise.all([
      videoTrack.getCodec(),
      videoTrack.getCodecParameterString(),
      videoTrack.getCodedWidth(),
      videoTrack.getCodedHeight(),
      videoTrack.getTransformationMatrix(),
      videoTrack.getColorSpace().catch(() => null),
      videoTrack.getFirstTimestamp(),
      videoTrack.computePacketStats(Infinity),
      audioTrack ? audioTrack.getCodec() : Promise.resolve(null),
      audioTrack ? audioTrack.getFirstTimestamp() : Promise.resolve(0),
      audioTrack ? audioTrack.getSampleRate() : Promise.resolve(null),
      audioTrack ? audioTrack.getNumberOfChannels() : Promise.resolve(null),
      detectDolbyVisionInBlob(blob),
    ]);

    const formatName = format.name;
    const ext =
      options.sourceExtension ?? (blob instanceof File ? extractExtension(blob.name) : undefined);

    const hdr = inspectColorAndHdrMetadata({
      codecParameterString,
      colorSpace,
      hasDolbyVisionBox,
    });

    const routeDecision = selectSingleFileRoute({
      sourceExtension: ext,
      inputFormatName: formatName,
      videoCodec,
      codecParameterString,
      colorSpace,
      hasDolbyVisionBox,
      ...(options.canEncodeWebMOpus !== undefined
        ? { canEncodeWebMOpus: options.canEncodeWebMOpus }
        : {}),
    });

    const videoDurationSec = await videoTrack.computeDuration();

    return {
      formatName,
      videoCodec,
      codecParameterString,
      audioCodec,
      codedWidth,
      codedHeight,
      transformationMatrix,
      colorSpace,
      hdr,
      videoPacketCount: videoStats.packetCount,
      videoDurationSec,
      videoFirstTimestampSec: videoFirstTimestamp,
      audioFirstTimestampSec: audioFirstTimestamp,
      audioSampleRate,
      audioChannels,
      routeDecision,
    };
  } finally {
    input.dispose();
  }
}

export async function runMediabunnyRemuxKillSwitch(
  blob: Blob,
  options: RemuxKillSwitchOptions = {}
): Promise<RemuxKillSwitchResult> {
  throwIfAborted(options.signal);

  const inspection = await inspectMediaBlob(blob, {
    ...(options.sourceExtension ? { sourceExtension: options.sourceExtension } : {}),
  });

  if (inspection.routeDecision.mode !== 'single-file') {
    throw new Error(
      `SINGLE_FILE_ROUTE_FALLBACK: ${inspection.routeDecision.reason}`
    );
  }

  const route = inspection.routeDecision;
  const outputContainer = route.outputContainer;
  const startAudioSec = inspection.audioFirstTimestampSec;
  const endTargetSec = Math.max(
    inspection.videoDurationSec,
    inspection.videoFirstTimestampSec + 0.05
  );

  let target: TargetWithStats;
  let bufferTarget: BufferTarget | null = null;
  let bytesWritten = 0;

  if (options.writableStream) {
    const chunkSize = computeStreamTargetChunkSize(Boolean(options.isMobileDevice));
    const streamTarget = new StreamTarget(options.writableStream, {
      chunked: true,
      chunkSize,
    });
    streamTarget.on('write', ({ end }) => {
      bytesWritten = Math.max(bytesWritten, end);
    });
    target = streamTarget;
  } else {
    bufferTarget = new BufferTarget();
    bufferTarget.on('write', ({ end }) => {
      bytesWritten = Math.max(bytesWritten, end);
    });
    target = bufferTarget;
  }

  const outputFormat =
    outputContainer === 'mp4'
      ? new Mp4OutputFormat({ fastStart: 'reserve' })
      : outputContainer === 'mov'
        ? new MovOutputFormat({ fastStart: 'reserve' })
        : new WebMOutputFormat();

  const input = new Input({
    formats: ALL_FORMATS,
    source: new BlobSource(blob),
  });

  const output = new Output({
    format: outputFormat,
    target,
  });

  let cleanedAudioInput: Input | null = null;
  let videoPacketsCopied = 0;
  let audioPacketsWritten = 0;

  try {
    const videoTrack = await input.getPrimaryVideoTrack();
    if (!videoTrack || !inspection.videoCodec) {
      throw new Error('Primary video track or codec unavailable for remux.');
    }

    const decoderConfig = await videoTrack.getDecoderConfig();
    if (!decoderConfig) {
      throw new Error('Unable to extract video DecoderConfig from source track.');
    }

    const videoSource = new EncodedVideoPacketSource(inspection.videoCodec);
    const maxVideoPackets = computeReservedMaximumPacketCount(inspection.videoPacketCount, {
      extraHeadroom: 8,
    });

    output.addVideoTrack(videoSource, {
      transformationMatrix: inspection.transformationMatrix,
      maximumPacketCount: maxVideoPackets,
    });

    // Prepare audio source: Pass 1 cleanedAudioBlob, custom encoded packets, OR synthetic silent stream
    let encodedAudioSource: EncodedAudioPacketSource | null = null;
    let cleanedAudioSink: EncodedPacketSink | null = null;
    let cleanedAudioDecoderConfig: AudioDecoderConfig | null = null;
    let cleanedAudioPacketCount = 0;
    let cleanedAudioFirstTs = 0;
    let pcmAudioSource: AudioSampleSource | null = null;
    let syntheticPcmFramesCount = 0;

    if (options.cleanedAudioBlob) {
      cleanedAudioInput = new Input({
        formats: ALL_FORMATS,
        source: new BlobSource(options.cleanedAudioBlob),
      });
      const cleanedAudioTrack = await cleanedAudioInput.getPrimaryAudioTrack();
      if (!cleanedAudioTrack) {
        throw new Error('Cleaned Pass 1 audio file contains no primary audio track.');
      }
      const [cleanedCodec, cleanedCfg, cleanedStats, firstTs] = await Promise.all([
        cleanedAudioTrack.getCodec(),
        cleanedAudioTrack.getDecoderConfig(),
        cleanedAudioTrack.computePacketStats(Infinity),
        cleanedAudioTrack.getFirstTimestamp(),
      ]);
      if (!cleanedCodec || !cleanedCfg) {
        throw new Error('Unable to inspect codec or DecoderConfig of Pass 1 cleaned audio.');
      }
      cleanedAudioSink = new EncodedPacketSink(cleanedAudioTrack);
      cleanedAudioDecoderConfig = cleanedCfg;
      cleanedAudioPacketCount = cleanedStats.packetCount;
      cleanedAudioFirstTs = firstTs;
      encodedAudioSource = new EncodedAudioPacketSource(cleanedCodec);
      output.addAudioTrack(encodedAudioSource, {
        maximumPacketCount: computeReservedMaximumPacketCount(cleanedAudioPacketCount, {
          extraHeadroom: 8,
        }),
      });
    } else if (options.customAudioPackets) {
      encodedAudioSource = new EncodedAudioPacketSource(options.customAudioPackets.codec);
      output.addAudioTrack(encodedAudioSource, {
        maximumPacketCount: computeReservedMaximumPacketCount(
          options.customAudioPackets.packets.length,
          { extraHeadroom: 4 }
        ),
      });
    } else if (route.targetAudioCodec === 'aac') {
      const hasWebCodecsAudio = typeof AudioEncoder !== 'undefined';
      if (hasWebCodecsAudio || (typeof Worker !== 'undefined' && typeof AudioData !== 'undefined')) {
        await ensureMediabunnyAacEncoderReady();
        const sampleRate = 44100;
        const channels = 2;
        const durationSec = Math.max(0.05, endTargetSec - startAudioSec);
        const totalFrames = Math.ceil(durationSec * sampleRate);
        const estimatedPackets = Math.ceil(totalFrames / 1024) + 16;

        pcmAudioSource = new AudioSampleSource({
          codec: 'aac',
          bitrate: 128_000,
        });
        output.addAudioTrack(pcmAudioSource, {
          maximumPacketCount: computeReservedMaximumPacketCount(estimatedPackets, {
            isEstimate: true,
            extraHeadroom: 16,
          }),
        });
        syntheticPcmFramesCount = totalFrames;
      } else {
        // Headless/Node fallback: emit valid silent AAC-LC packets preserving exact duration & timestamp
        encodedAudioSource = new EncodedAudioPacketSource('aac');
        const frameDurationSec = 1024 / 44100;
        const durationSec = Math.max(frameDurationSec, endTargetSec - startAudioSec);
        const frameCount = Math.max(1, Math.ceil(durationSec / frameDurationSec));
        output.addAudioTrack(encodedAudioSource, {
          maximumPacketCount: computeReservedMaximumPacketCount(frameCount, { extraHeadroom: 4 }),
        });
        syntheticPcmFramesCount = frameCount;
      }
    } else {
      // WebM Opus path (requires AudioEncoder + AudioData in browser; falls back in headless Node if absent)
      if (typeof AudioEncoder === 'undefined' || typeof AudioData === 'undefined') {
        throw new Error(
          'WebM Opus muxing requires WebCodecs AudioEncoder + AudioData support in this environment.'
        );
      }
      const sampleRate = 48000;
      const durationSec = Math.max(0.05, endTargetSec - startAudioSec);
      const totalFrames = Math.ceil(durationSec * sampleRate);
      const estimatedPackets = Math.ceil(totalFrames / 960) + 16;

      pcmAudioSource = new AudioSampleSource({
        codec: 'opus',
        bitrate: 128_000,
      });
      output.addAudioTrack(pcmAudioSource, {
        maximumPacketCount: computeReservedMaximumPacketCount(estimatedPackets, {
          isEstimate: true,
          extraHeadroom: 16,
        }),
      });
      syntheticPcmFramesCount = totalFrames;
    }

    await output.start();

    // Pump encoded video packets in strict decode order
    const videoSink = new EncodedPacketSink(videoTrack);
    let sentDecoderConfig = false;
    const totalVideo = Math.max(1, inspection.videoPacketCount);

    for await (const packet of videoSink.packets()) {
      throwIfAborted(options.signal);
      if (!sentDecoderConfig) {
        await videoSource.add(packet, { decoderConfig });
        sentDecoderConfig = true;
      } else {
        await videoSource.add(packet);
      }
      videoPacketsCopied += 1;
      if (videoPacketsCopied % 30 === 0 || videoPacketsCopied === totalVideo) {
        options.onProgress?.(Math.min(0.85, (videoPacketsCopied / totalVideo) * 0.85));
      }
    }
    videoSource.close();

    // Write audio stream
    if (cleanedAudioSink && cleanedAudioDecoderConfig && encodedAudioSource) {
      const targetAudioStartSec =
        options.audioTimestampOffsetSec ??
        computeCompensatedAudioStartSec(
          startAudioSec,
          route.targetAudioCodec,
          route.targetAudioSampleRate
        );
      const tsShift = targetAudioStartSec - cleanedAudioFirstTs;
      const totalAudio = Math.max(1, cleanedAudioPacketCount);
      let sentAudioMeta = false;

      for await (const ap of cleanedAudioSink.packets()) {
        throwIfAborted(options.signal);
        const shiftedPacket =
          Math.abs(tsShift) > 1e-6
            ? ap.clone({ timestamp: ap.timestamp + tsShift })
            : ap;
        if (!sentAudioMeta) {
          await encodedAudioSource.add(shiftedPacket, { decoderConfig: cleanedAudioDecoderConfig });
          sentAudioMeta = true;
        } else {
          await encodedAudioSource.add(shiftedPacket);
        }
        audioPacketsWritten += 1;
        if (audioPacketsWritten % 40 === 0 || audioPacketsWritten === totalAudio) {
          options.onProgress?.(0.85 + Math.min(0.14, (audioPacketsWritten / totalAudio) * 0.14));
        }
      }
      encodedAudioSource.close();
    } else if (options.customAudioPackets && encodedAudioSource) {
      let sentAudioMeta = false;
      for (const ap of options.customAudioPackets.packets) {
        throwIfAborted(options.signal);
        if (!sentAudioMeta) {
          await encodedAudioSource.add(ap, { decoderConfig: options.customAudioPackets.decoderConfig });
          sentAudioMeta = true;
        } else {
          await encodedAudioSource.add(ap);
        }
        audioPacketsWritten += 1;
      }
      encodedAudioSource.close();
    } else if (pcmAudioSource) {
      const targetSampleRate = route.targetAudioSampleRate;
      const chunkFrames = targetSampleRate; // 1 second silent AudioSample blocks
      const channels = 2;
      let cursorFrames = 0;

      while (cursorFrames < syntheticPcmFramesCount) {
        throwIfAborted(options.signal);
        const batchFrames = Math.min(chunkFrames, syntheticPcmFramesCount - cursorFrames);
        const planar = new Float32Array(batchFrames * channels);
        const timestamp = startAudioSec + cursorFrames / targetSampleRate;
        const sample = new AudioSample({
          data: planar,
          format: 'f32-planar',
          numberOfChannels: channels,
          sampleRate: targetSampleRate,
          timestamp,
        });
        await pcmAudioSource.add(sample);
        sample.close();
        cursorFrames += batchFrames;
        audioPacketsWritten += 1;
      }
      pcmAudioSource.close();
    } else if (encodedAudioSource) {
      const frameDurationSec = 1024 / 44100;
      const audioDecoderConfig: AudioDecoderConfig = {
        codec: 'mp4a.40.2',
        numberOfChannels: 2,
        sampleRate: 44100,
        description: SILENT_AAC_44100_STEREO_ASC,
      };
      for (let i = 0; i < syntheticPcmFramesCount; i++) {
        throwIfAborted(options.signal);
        const packet = new EncodedPacket(
          SILENT_AAC_STEREO_FRAME,
          'key',
          startAudioSec + i * frameDurationSec,
          frameDurationSec
        );
        if (i === 0) {
          await encodedAudioSource.add(packet, { decoderConfig: audioDecoderConfig });
        } else {
          await encodedAudioSource.add(packet);
        }
        audioPacketsWritten += 1;
      }
      encodedAudioSource.close();
    }

    throwIfAborted(options.signal);
    await output.finalize();
    options.onProgress?.(1);

    const outBuffer = bufferTarget ? bufferTarget.buffer : null;
    if (outBuffer) {
      bytesWritten = Math.max(bytesWritten, outBuffer.byteLength);
    }

    return {
      outputContainer,
      mimeType: outputFormat.mimeType,
      buffer: outBuffer,
      bytesWritten,
      videoPacketsCopied,
      audioPacketsWritten,
      videoFirstTimestampSec: inspection.videoFirstTimestampSec,
      audioFirstTimestampSec: startAudioSec,
      inspection,
    };
  } catch (err) {
    await output.cancel().catch(() => undefined);
    throw err;
  } finally {
    cleanedAudioInput?.dispose();
    input.dispose();
  }
}

type TargetWithStats = BufferTarget | StreamTarget;
