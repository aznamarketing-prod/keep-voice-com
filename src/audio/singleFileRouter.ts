/**
 * Pure container/codec router, Dolby Vision / HDR safety inspector, and
 * chunked streaming sizing helpers for Single-File Export (Phases 0–1).
 *
 * Invariant: Whenever metadata preservation cannot be guaranteed (e.g. Dolby
 * Vision dvcC/dvvC signaling, stripped HDR transfer characteristics, or legacy
 * containers/codecs), files auto-route to 'split' (ffmpeg -c:v copy) so user
 * video is never silently downgraded or corrupted.
 */

export type SingleFileOutputContainer = 'mp4' | 'mov' | 'webm';
export type SingleFileTargetAudioCodec = 'aac' | 'opus' | 'pcm-s16';

export interface HdrInspectionResult {
  isHdr: boolean;
  isDolbyVision: boolean;
  hasCompleteColorMetadata: boolean;
  transfer?: string;
  primaries?: string;
  matrix?: string;
}

export type SingleFileRouteDecision =
  | {
      mode: 'single-file';
      outputContainer: SingleFileOutputContainer;
      targetAudioCodec: SingleFileTargetAudioCodec;
      targetAudioSampleRate: 44100 | 48000;
      requiresAudioResampleTo48k: boolean;
      reason: string;
    }
  | {
      mode: 'split';
      reason: string;
    };

export type FlexibleColorSpace =
  | VideoColorSpaceInit
  | {
      primaries?: string | null | undefined;
      transfer?: string | null | undefined;
      matrix?: string | null | undefined;
      fullRange?: boolean | null | undefined;
    };

export interface SingleFileRouteInput {
  sourceExtension?: string | null;
  inputFormatName?: string | null;
  videoCodec: string | null;
  codecParameterString?: string | null;
  colorSpace?: FlexibleColorSpace | null;
  hasDolbyVisionBox?: boolean;
  canEncodeWebMOpus?: boolean;
}

export const MOBILE_STREAM_CHUNK_BYTES = 4 * 1024 * 1024; // 4 MiB (<= 8 MiB for MAX_CHUNKS_AT_ONCE=2)
export const DESKTOP_STREAM_CHUNK_BYTES = 8 * 1024 * 1024; // 8 MiB (<= 16 MiB for MAX_CHUNKS_AT_ONCE=2)

const DOLBY_VISION_CODEC_RE = /^(?:dvhe|dvh1|dva1|dav1)\b/i;
const LEGACY_SPLIT_ONLY_EXTENSIONS = new Set([
  'avi',
  'flv',
  'wmv',
  'asf',
  'vob',
  'rmvb',
  '3gp',
  'mpg',
  'mpeg',
  'm2ts',
  'mts',
  'ts',
  'ogv',
]);

export function normalizeContainerToken(
  sourceExtension?: string | null,
  inputFormatName?: string | null
): 'mp4' | 'mov' | 'mkv' | 'webm' | 'unsupported' {
  const fmt = (inputFormatName ?? '').trim().toLowerCase();
  if (fmt.includes('quicktime') || fmt === 'mov' || fmt === 'qtff') return 'mov';
  if (fmt.includes('mp4') || fmt === 'isobmff') return 'mp4';
  if (fmt.includes('webm')) return 'webm';
  if (fmt.includes('matroska') || fmt === 'mkv') return 'mkv';

  const ext = (sourceExtension ?? '').trim().replace(/^\./, '').toLowerCase();
  if (!ext || LEGACY_SPLIT_ONLY_EXTENSIONS.has(ext)) return 'unsupported';
  if (ext === 'mp4' || ext === 'm4v') return 'mp4';
  if (ext === 'mov' || ext === 'qt') return 'mov';
  if (ext === 'mkv') return 'mkv';
  if (ext === 'webm') return 'webm';
  return 'unsupported';
}

export function inspectColorAndHdrMetadata(params: {
  codecParameterString?: string | null;
  colorSpace?: FlexibleColorSpace | null;
  hasDolbyVisionBox?: boolean;
}): HdrInspectionResult {
  const codecStr = (params.codecParameterString ?? '').trim();
  const cs = params.colorSpace ?? null;
  const transfer = cs?.transfer ? String(cs.transfer).toLowerCase() : undefined;
  const primaries = cs?.primaries ? String(cs.primaries).toLowerCase() : undefined;
  const matrix = cs?.matrix ? String(cs.matrix).toLowerCase() : undefined;

  const isDolbyVision =
    Boolean(params.hasDolbyVisionBox) ||
    DOLBY_VISION_CODEC_RE.test(codecStr) ||
    /dvcC|dvvC/.test(codecStr);

  const isHdr = transfer === 'pq' || transfer === 'hlg' || isDolbyVision;
  const hasCompleteColorMetadata = Boolean(primaries && transfer && matrix);

  return {
    isHdr,
    isDolbyVision,
    hasCompleteColorMetadata,
    ...(transfer !== undefined ? { transfer } : {}),
    ...(primaries !== undefined ? { primaries } : {}),
    ...(matrix !== undefined ? { matrix } : {}),
  };
}

/**
 * Scans raw ISOBMFF box structure (typically moov bytes) for Dolby Vision
 * configuration boxes ('dvcC' / 'dvvC') or Dolby Vision sample entry boxes
 * ('dvh1' / 'dvhe' / 'dva1' / 'dav1').
 *
 * Bounded linear scan that checks ISO box size bounds rather than blind string
 * matching so random encoded payload bytes do not false-positive when passed moov.
 */
export function scanIsobmffBytesForDolbyVision(bytes: Uint8Array): boolean {
  const dvTags = new Set(['dvcC', 'dvvC', 'dvhe', 'dvh1', 'dva1', 'dav1']);
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

  const walk = (start: number, end: number, depth: number): boolean => {
    if (depth > 12) return false;
    let offset = start;
    while (offset + 8 <= end) {
      const size32 = dv.getUint32(offset, false);
      const tag = String.fromCharCode(
        bytes[offset + 4]!,
        bytes[offset + 5]!,
        bytes[offset + 6]!,
        bytes[offset + 7]!
      );

      let headerSize = 8;
      let boxSize = size32;
      if (size32 === 1) {
        if (offset + 16 > end) break;
        const hi = dv.getUint32(offset + 8, false);
        const lo = dv.getUint32(offset + 12, false);
        boxSize = hi * 4294967296 + lo;
        headerSize = 16;
      } else if (size32 === 0) {
        boxSize = end - offset;
      }

      if (!Number.isFinite(boxSize) || boxSize < headerSize || offset + boxSize > end) {
        break;
      }

      if (dvTags.has(tag)) {
        return true;
      }

      const contentStart = offset + headerSize;
      const boxEnd = offset + boxSize;

      if (
        tag === 'moov' ||
        tag === 'trak' ||
        tag === 'mdia' ||
        tag === 'minf' ||
        tag === 'stbl' ||
        tag === 'udta'
      ) {
        if (walk(contentStart, boxEnd, depth + 1)) return true;
      } else if (tag === 'stsd' && contentStart + 8 <= boxEnd) {
        // FullBox: 4 bytes version/flags + 4 bytes entry_count
        if (walk(contentStart + 8, boxEnd, depth + 1)) return true;
      } else if (
        (tag === 'hvc1' || tag === 'hev1' || tag === 'avc1' || tag === 'av01') &&
        contentStart + 78 <= boxEnd
      ) {
        // VisualSampleEntry has 78 bytes before nested child boxes (hvcC, dvcC, dvvC, colr)
        if (walk(contentStart + 78, boxEnd, depth + 1)) return true;
      }

      offset = boxEnd;
    }
    return false;
  };

  return walk(0, bytes.byteLength, 0);
}

async function readBlobSliceAsArrayBuffer(slice: Blob): Promise<ArrayBuffer> {
  if (typeof slice.arrayBuffer === 'function') {
    return slice.arrayBuffer();
  }
  if (typeof FileReader !== 'undefined') {
    return new Promise<ArrayBuffer>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (reader.result instanceof ArrayBuffer) {
          resolve(reader.result);
        } else {
          reject(new Error('FileReader did not return an ArrayBuffer.'));
        }
      };
      reader.onerror = () => reject(reader.error ?? new Error('FileReader failed to read slice.'));
      reader.readAsArrayBuffer(slice);
    });
  }
  throw new Error('Blob slice reading is not supported in this runtime.');
}

/**
 * Inspects a Blob/File using only small top-level header slices (<= 16 MiB)
 * to detect Dolby Vision configuration boxes inside ISOBMFF `moov`.
 */
export async function detectDolbyVisionInBlob(blob: Blob): Promise<boolean> {
  if (blob.size < 16) return false;
  const maxMoovReadBytes = 16 * 1024 * 1024;
  let offset = 0;

  while (offset + 8 <= blob.size) {
    const headerBuf = await readBlobSliceAsArrayBuffer(
      blob.slice(offset, Math.min(blob.size, offset + 16))
    );
    if (headerBuf.byteLength < 8) break;
    const bytes = new Uint8Array(headerBuf);
    const dv = new DataView(headerBuf);
    const size32 = dv.getUint32(0, false);
    const tag = String.fromCharCode(bytes[4]!, bytes[5]!, bytes[6]!, bytes[7]!);

    let headerSize = 8;
    let boxSize = size32;
    if (size32 === 1) {
      if (headerBuf.byteLength < 16) break;
      const hi = dv.getUint32(8, false);
      const lo = dv.getUint32(12, false);
      boxSize = hi * 4294967296 + lo;
      headerSize = 16;
    } else if (size32 === 0) {
      boxSize = blob.size - offset;
    }

    if (!Number.isFinite(boxSize) || boxSize < headerSize || offset + boxSize > blob.size) {
      break;
    }

    if (tag === 'moov') {
      const readLen = Math.min(boxSize, maxMoovReadBytes);
      const moovBytes = new Uint8Array(
        await readBlobSliceAsArrayBuffer(blob.slice(offset, offset + readLen))
      );
      return scanIsobmffBytesForDolbyVision(moovBytes);
    }

    offset += boxSize;
  }

  return false;
}

export function selectSingleFileRoute(input: SingleFileRouteInput): SingleFileRouteDecision {
  const container = normalizeContainerToken(input.sourceExtension, input.inputFormatName);
  if (container === 'unsupported') {
    return {
      mode: 'split',
      reason:
        'Unsupported or legacy video container for zero-reencode browser single-file remuxing; routing to lossless In Parts (FFmpeg).',
    };
  }

  const codec = (input.videoCodec ?? '').trim().toLowerCase();
  if (!codec) {
    return {
      mode: 'split',
      reason: 'Missing or unrecognized video codec; routing safely to In Parts (FFmpeg).',
    };
  }

  const hdr = inspectColorAndHdrMetadata({
    codecParameterString: input.codecParameterString ?? null,
    colorSpace: input.colorSpace ?? null,
    hasDolbyVisionBox: Boolean(input.hasDolbyVisionBox),
  });

  if (hdr.isDolbyVision) {
    return {
      mode: 'split',
      reason:
        'Dolby Vision stream detected (dvcC/dvvC); Mediabunny pass-through does not write Dolby Vision configuration boxes, so auto-routing to lossless In Parts (FFmpeg -c:v copy).',
    };
  }

  if (hdr.isHdr && !hdr.hasCompleteColorMetadata) {
    return {
      mode: 'split',
      reason:
        'HDR video missing full primaries/transfer/matrix color metadata; auto-routing to lossless In Parts (FFmpeg -c:v copy) to avoid SDR downgrade.',
    };
  }

  if (codec === 'prores') {
    if (container === 'mov') {
      return {
        mode: 'single-file',
        outputContainer: 'mov',
        targetAudioCodec: 'aac',
        targetAudioSampleRate: 44100,
        requiresAudioResampleTo48k: false,
        reason: 'MOV ProRes preserves stream-copy video in .mov with native 44.1 kHz AAC audio.',
      };
    }
    return {
      mode: 'split',
      reason: `ProRes inside ${container} requires FFmpeg In Parts fallback.`,
    };
  }

  if (codec === 'avc' || codec === 'hevc' || codec === 'av1') {
    if (container === 'mp4' || container === 'mov' || container === 'mkv') {
      return {
        mode: 'single-file',
        outputContainer: 'mp4',
        targetAudioCodec: 'aac',
        targetAudioSampleRate: 44100,
        requiresAudioResampleTo48k: false,
        reason: `${container.toUpperCase()} (${codec.toUpperCase()}) maps to fastStart .mp4 with 44.1 kHz AAC audio.`,
      };
    }
    return {
      mode: 'split',
      reason: `Codec ${codec} inside ${container} is incompatible with target MP4/WebM routing.`,
    };
  }

  if (codec === 'vp8' || codec === 'vp9') {
    if (container === 'webm' || container === 'mkv') {
      if (input.canEncodeWebMOpus === false) {
        return {
          mode: 'split',
          reason:
            'This browser cannot encode WebM Opus audio natively for single-file remux; auto-routing to lossless In Parts.',
        };
      }
      return {
        mode: 'single-file',
        outputContainer: 'webm',
        targetAudioCodec: 'opus',
        targetAudioSampleRate: 48000,
        requiresAudioResampleTo48k: true,
        reason: `${container.toUpperCase()} (${codec.toUpperCase()}) maps to .webm with 44.1 -> 48 kHz resampled Opus audio.`,
      };
    }
    return {
      mode: 'split',
      reason: `Codec ${codec} inside ${container} falls back to In Parts.`,
    };
  }

  return {
    mode: 'split',
    reason: `Video codec "${codec}" cannot be stream-copied in browser single-file mode; routing to In Parts.`,
  };
}

export function computeStreamTargetChunkSize(isMobileDevice: boolean): number {
  return isMobileDevice ? MOBILE_STREAM_CHUNK_BYTES : DESKTOP_STREAM_CHUNK_BYTES;
}

export function computeReservedMaximumPacketCount(
  observedPacketCount: number,
  options: { isEstimate?: boolean; extraHeadroom?: number } = {}
): number {
  const safeCount = Math.max(1, Math.ceil(Number.isFinite(observedPacketCount) ? observedPacketCount : 1));
  const extra = Math.max(0, Math.floor(options.extraHeadroom ?? 0));
  if (options.isEstimate) {
    return Math.ceil(safeCount * 1.33) + extra;
  }
  return safeCount + extra;
}
