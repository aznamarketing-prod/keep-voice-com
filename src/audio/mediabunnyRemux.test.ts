import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import {
  ALL_FORMATS,
  BufferSource,
  BufferTarget,
  EncodedAudioPacketSource,
  EncodedPacket,
  EncodedPacketSink,
  EncodedVideoPacketSource,
  MovOutputFormat,
  Mp4OutputFormat,
  Input,
  Output,
  type StreamTargetChunk,
} from 'mediabunny';
import {
  configureSelfHostedAacWorkerUrl,
  MEDIABUNNY_AAC_WORKER_SYMBOL_NAME,
  SELF_HOSTED_AAC_WORKER_PATH,
} from './mediabunnyAacConfig';
import {
  runMediabunnyRemuxKillSwitch,
  SILENT_AAC_44100_STEREO_ASC,
  SILENT_AAC_STEREO_FRAME,
} from './mediabunnyRemuxEngine';

// Minimal valid AVCDecoderConfigurationRecord (Baseline L3.1 1280x720 SPS + PPS)
const TEST_AVC_DECODER_DESCRIPTION = new Uint8Array([
  0x01, 0x42, 0xc0, 0x1f, 0xff, 0xe1, 0x00, 0x0f,
  0x67, 0x42, 0xc0, 0x1f, 0x8c, 0x8d, 0x40, 0x28,
  0x02, 0xdd, 0x00, 0xf0, 0x88, 0x46, 0xa0, 0x01,
  0x00, 0x04, 0x68, 0xce, 0x3c, 0x80,
]);

const TEST_AVC_KEY_FRAME = new Uint8Array([0x00, 0x00, 0x00, 0x04, 0x65, 0x88, 0x84, 0x21]);
const TEST_AVC_DELTA_FRAME = new Uint8Array([0x00, 0x00, 0x00, 0x04, 0x41, 0x9a, 0x01, 0x01]);

interface TopLevelBox {
  type: string;
  offset: number;
  size: number;
}

function listTopLevelIsoBoxes(bytes: Uint8Array): TopLevelBox[] {
  const boxes: TopLevelBox[] = [];
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let offset = 0;

  while (offset + 8 <= bytes.byteLength) {
    const size32 = dv.getUint32(offset, false);
    const type = String.fromCharCode(
      bytes[offset + 4]!,
      bytes[offset + 5]!,
      bytes[offset + 6]!,
      bytes[offset + 7]!
    );
    let size = size32;
    if (size32 === 1 && offset + 16 <= bytes.byteLength) {
      size = dv.getUint32(offset + 8, false) * 4294967296 + dv.getUint32(offset + 12, false);
    } else if (size32 === 0) {
      size = bytes.byteLength - offset;
    }
    if (size < 8 || offset + size > bytes.byteLength) break;
    boxes.push({ type, offset, size });
    offset += size;
  }
  return boxes;
}

async function createSyntheticFixtureBlob(options: {
  container: 'mp4' | 'mov';
  rotation?: 0 | 90 | 180 | 270;
  videoStartOffsetSec?: number;
  audioStartOffsetSec?: number;
  bFrameOrder?: boolean;
  hdrColorSpace?: {
    primaries?: string | null;
    transfer?: string | null;
    matrix?: string | null;
    fullRange?: boolean | null;
  };
}): Promise<Blob> {
  const target = new BufferTarget();
  const format =
    options.container === 'mov'
      ? new MovOutputFormat({ fastStart: false })
      : new Mp4OutputFormat({ fastStart: false });

  const output = new Output({ format, target });
  const videoSource = new EncodedVideoPacketSource('avc');
  const audioSource = new EncodedAudioPacketSource('aac');

  output.addVideoTrack(videoSource, {
    ...(options.rotation !== undefined ? { rotation: options.rotation } : {}),
  });
  output.addAudioTrack(audioSource);
  await output.start();

  const vBase = options.videoStartOffsetSec ?? 0;
  const aBase = options.audioStartOffsetSec ?? 0;
  const frameDur = 1 / 30;

  // Optionally simulate B-frame presentation reordering in decode order (pts 0, +2, +1, +3)
  const ptsOffsets = options.bFrameOrder
    ? [0, 2 * frameDur, frameDur, 3 * frameDur, 4 * frameDur]
    : [0, frameDur, 2 * frameDur, 3 * frameDur, 4 * frameDur];

  const videoConfig: VideoDecoderConfig = {
    codec: 'avc1.42c01f',
    codedWidth: 1280,
    codedHeight: 720,
    description: TEST_AVC_DECODER_DESCRIPTION,
    ...(options.hdrColorSpace
      ? { colorSpace: options.hdrColorSpace as VideoColorSpaceInit }
      : {}),
  };

  for (let i = 0; i < ptsOffsets.length; i++) {
    const packet = new EncodedPacket(
      i === 0 ? TEST_AVC_KEY_FRAME : TEST_AVC_DELTA_FRAME,
      i === 0 ? 'key' : 'delta',
      vBase + ptsOffsets[i]!,
      frameDur,
      i
    );
    await videoSource.add(packet, i === 0 ? { decoderConfig: videoConfig } : undefined);
  }
  videoSource.close();

  const aacDur = 1024 / 44100;
  const audioConfig: AudioDecoderConfig = {
    codec: 'mp4a.40.2',
    numberOfChannels: 2,
    sampleRate: 44100,
    description: SILENT_AAC_44100_STEREO_ASC,
  };
  for (let i = 0; i < 8; i++) {
    const ap = new EncodedPacket(SILENT_AAC_STEREO_FRAME, 'key', aBase + i * aacDur, aacDur);
    await audioSource.add(ap, i === 0 ? { decoderConfig: audioConfig } : undefined);
  }
  audioSource.close();

  await output.finalize();
  return new Blob([target.buffer!], {
    type: options.container === 'mov' ? 'video/quicktime' : 'video/mp4',
  });
}

function createRandomAccessMemoryWritable() {
  let backing = new Uint8Array(0);
  let maxLength = 0;
  const writePositions: number[] = [];

  const writable = new WritableStream<StreamTargetChunk>({
    write(chunk) {
      writePositions.push(chunk.position);
      const end = chunk.position + chunk.data.byteLength;
      if (end > backing.byteLength) {
        const grown = new Uint8Array(Math.max(end, backing.byteLength * 2 || 4096));
        grown.set(backing.subarray(0, maxLength));
        backing = grown;
      }
      backing.set(chunk.data, chunk.position);
      maxLength = Math.max(maxLength, end);
    },
  });

  return {
    writable,
    getBytes: () => backing.slice(0, maxLength),
    getWritePositions: () => writePositions,
  };
}

describe('Phase 1 Mediabunny remux kill-switch worker engine', () => {
  const hadArrayBuffer = typeof Blob !== 'undefined' && typeof Blob.prototype.arrayBuffer === 'function';

  beforeAll(() => {
    if (typeof Blob !== 'undefined' && !hadArrayBuffer) {
      Object.defineProperty(Blob.prototype, 'arrayBuffer', {
        configurable: true,
        value: function arrayBufferPolyfill(this: Blob): Promise<ArrayBuffer> {
          return new Promise<ArrayBuffer>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as ArrayBuffer);
            reader.onerror = () => reject(reader.error ?? new Error('FileReader error'));
            reader.readAsArrayBuffer(this);
          });
        },
      });
    }
  });

  afterAll(() => {
    if (typeof Blob !== 'undefined' && !hadArrayBuffer) {
      delete (Blob.prototype as { arrayBuffer?: unknown }).arrayBuffer;
    }
  });

  afterEach(() => {
    delete (globalThis as Record<symbol, unknown>)[
      Symbol.for(MEDIABUNNY_AAC_WORKER_SYMBOL_NAME)
    ];
  });

  it('registers self-hosted AAC worker path without blob: URLs under CSP', () => {
    const configured = configureSelfHostedAacWorkerUrl(SELF_HOSTED_AAC_WORKER_PATH);
    expect(configured).toBe('/engines/mediabunny-aac-encoder.worker.js');
    expect(
      (globalThis as Record<symbol, unknown>)[Symbol.for(MEDIABUNNY_AAC_WORKER_SYMBOL_NAME)]
    ).toBe('/engines/mediabunny-aac-encoder.worker.js');
  });

  it('remuxes non-faststart MOV with rotation=90, B-frame PTS order, and A/V start offset into fastStart MP4 via chunked StreamTarget', async () => {
    const sourceBlob = await createSyntheticFixtureBlob({
      container: 'mov',
      rotation: 90,
      videoStartOffsetSec: 0.08,
      audioStartOffsetSec: 0.0,
      bFrameOrder: true,
      hdrColorSpace: { primaries: 'bt2020', transfer: 'hlg', matrix: 'bt2020-ncl' },
    });

    const sink = createRandomAccessMemoryWritable();
    const progressValues: number[] = [];

    const result = await runMediabunnyRemuxKillSwitch(sourceBlob, {
      sourceExtension: 'mov',
      writableStream: sink.writable,
      isMobileDevice: true,
      onProgress: (f) => progressValues.push(f),
    });

    expect(result.outputContainer).toBe('mp4');
    expect(result.videoPacketsCopied).toBe(5);
    expect(result.audioPacketsWritten).toBeGreaterThan(0);
    expect(progressValues.at(-1)).toBe(1);

    const outBytes = sink.getBytes();
    const boxes = listTopLevelIsoBoxes(outBytes);
    const boxTypes = boxes.map((b) => b.type);

    // fastStart: 'reserve' must write ftyp -> moov -> free -> mdat (moov strictly ahead of mdat)
    const moovIdx = boxTypes.indexOf('moov');
    const mdatIdx = boxTypes.indexOf('mdat');
    expect(moovIdx).toBeGreaterThan(0);
    expect(mdatIdx).toBeGreaterThan(moovIdx);

    // Re-demux remuxed output and verify every video & audio invariant
    const verifiedInput = new Input({
      formats: ALL_FORMATS,
      source: new BufferSource(outBytes),
    });
    try {
      const outVideo = await verifiedInput.getPrimaryVideoTrack();
      const outAudio = await verifiedInput.getPrimaryAudioTrack();
      expect(outVideo).not.toBeNull();
      expect(outAudio).not.toBeNull();

      expect(await outVideo!.getRotation()).toBe(90);
      const outColor = await outVideo!.getColorSpace();
      expect(outColor.transfer).toBe('hlg');
      expect(outColor.primaries).toBe('bt2020');

      const outVideoFirst = await outVideo!.getFirstTimestamp();
      const outAudioFirst = await outAudio!.getFirstTimestamp();
      expect(Math.abs(outVideoFirst - outAudioFirst - 0.08)).toBeLessThan(0.002);

      const videoSink = new EncodedPacketSink(outVideo!);
      const outPts: number[] = [];
      for await (const pkt of videoSink.packets()) {
        outPts.push(pkt.timestamp);
      }
      expect(outPts).toHaveLength(5);
      // Verify B-frame PTS ordering survived roundtrip (packet index 2 presentation before index 1)
      expect(outPts[2]!).toBeLessThan(outPts[1]!);
    } finally {
      verifiedInput.dispose();
    }
  });

  it('rejects cleanly when aborted via AbortSignal', async () => {
    const sourceBlob = await createSyntheticFixtureBlob({ container: 'mp4' });
    const controller = new AbortController();
    controller.abort();

    await expect(
      runMediabunnyRemuxKillSwitch(sourceBlob, {
        sourceExtension: 'mp4',
        signal: controller.signal,
      })
    ).rejects.toThrow(/canceled/i);
  });

  it('remuxes separate cleanedAudioBlob onto original video with compensated A/V offset in Pass 2', async () => {
    const sourceBlob = await createSyntheticFixtureBlob({
      container: 'mp4',
      videoStartOffsetSec: 0.1,
      audioStartOffsetSec: 0.04,
    });

    // Build standalone Pass 1 cleaned .m4a Blob containing 10 AAC packets starting at 0
    const audioTarget = new BufferTarget();
    const audioOut = new Output({
      format: new Mp4OutputFormat({ fastStart: false }),
      target: audioTarget,
    });
    const aSrc = new EncodedAudioPacketSource('aac');
    audioOut.addAudioTrack(aSrc);
    await audioOut.start();
    const aacDur = 1024 / 44100;
    const aacCfg: AudioDecoderConfig = {
      codec: 'mp4a.40.2',
      numberOfChannels: 2,
      sampleRate: 44100,
      description: SILENT_AAC_44100_STEREO_ASC,
    };
    for (let i = 0; i < 10; i++) {
      const pkt = new EncodedPacket(SILENT_AAC_STEREO_FRAME, 'key', i * aacDur, aacDur);
      await aSrc.add(pkt, i === 0 ? { decoderConfig: aacCfg } : undefined);
    }
    aSrc.close();
    await audioOut.finalize();
    const cleanedAudioBlob = new Blob([audioTarget.buffer!], { type: 'audio/mp4' });

    const sink = createRandomAccessMemoryWritable();
    const remuxed = await runMediabunnyRemuxKillSwitch(sourceBlob, {
      sourceExtension: 'mp4',
      cleanedAudioBlob,
      audioTimestampOffsetSec: 0.04 - 1024 / 44100,
      writableStream: sink.writable,
    });

    expect(remuxed.videoPacketsCopied).toBe(5);
    expect(remuxed.audioPacketsWritten).toBe(10);

    const outInput = new Input({
      formats: ALL_FORMATS,
      source: new BufferSource(sink.getBytes()),
    });
    try {
      const outAudio = await outInput.getPrimaryAudioTrack();
      expect(outAudio).not.toBeNull();
      const firstAudioTs = await outAudio!.getFirstTimestamp();
      expect(Math.abs(firstAudioTs - (0.04 - 1024 / 44100))).toBeLessThan(0.002);
    } finally {
      outInput.dispose();
    }
  });
});
