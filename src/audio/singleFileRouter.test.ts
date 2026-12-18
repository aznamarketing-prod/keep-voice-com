import { describe, expect, it } from 'vitest';
import {
  computeReservedMaximumPacketCount,
  computeStreamTargetChunkSize,
  DESKTOP_STREAM_CHUNK_BYTES,
  detectDolbyVisionInBlob,
  inspectColorAndHdrMetadata,
  MOBILE_STREAM_CHUNK_BYTES,
  scanIsobmffBytesForDolbyVision,
  selectSingleFileRoute,
} from './singleFileRouter';

function buildIsoBox(tag: string, payload: Uint8Array): Uint8Array {
  const out = new Uint8Array(8 + payload.byteLength);
  const dv = new DataView(out.buffer);
  dv.setUint32(0, out.byteLength, false);
  for (let i = 0; i < 4; i++) {
    out[4 + i] = tag.charCodeAt(i);
  }
  out.set(payload, 8);
  return out;
}

function buildVisualSampleEntry(tag: string, childBoxes: Uint8Array[]): Uint8Array {
  const fixedHeader = new Uint8Array(78);
  const childLen = childBoxes.reduce((acc, b) => acc + b.byteLength, 0);
  const payload = new Uint8Array(fixedHeader.byteLength + childLen);
  payload.set(fixedHeader, 0);
  let offset = fixedHeader.byteLength;
  for (const child of childBoxes) {
    payload.set(child, offset);
    offset += child.byteLength;
  }
  return buildIsoBox(tag, payload);
}

function buildSyntheticMoovWithSampleEntry(entry: Uint8Array): Uint8Array {
  const stsdHeader = new Uint8Array(8 + entry.byteLength);
  new DataView(stsdHeader.buffer).setUint32(4, 1, false); // entry_count = 1
  stsdHeader.set(entry, 8);
  const stsd = buildIsoBox('stsd', stsdHeader);
  const stbl = buildIsoBox('stbl', stsd);
  const minf = buildIsoBox('minf', stbl);
  const mdia = buildIsoBox('mdia', minf);
  const trak = buildIsoBox('trak', mdia);
  return buildIsoBox('moov', trak);
}

describe('singleFileRouter & HDR/Dolby Vision safety gate', () => {
  it('routes compatible MP4/MOV/MKV/WebM inputs according to the locked codec matrix', () => {
    expect(
      selectSingleFileRoute({
        sourceExtension: 'mp4',
        inputFormatName: 'MP4',
        videoCodec: 'avc',
        codecParameterString: 'avc1.640028',
      })
    ).toMatchObject({
      mode: 'single-file',
      outputContainer: 'mp4',
      targetAudioCodec: 'aac',
      targetAudioSampleRate: 44100,
      requiresAudioResampleTo48k: false,
    });

    expect(
      selectSingleFileRoute({
        sourceExtension: 'mov',
        inputFormatName: 'QuickTime / MOV',
        videoCodec: 'hevc',
        codecParameterString: 'hvc1.2.4.L150.90',
        colorSpace: { primaries: 'bt2020', transfer: 'hlg', matrix: 'bt2020-ncl' },
      })
    ).toMatchObject({
      mode: 'single-file',
      outputContainer: 'mp4',
      targetAudioCodec: 'aac',
      targetAudioSampleRate: 44100,
      requiresAudioResampleTo48k: false,
    });

    expect(
      selectSingleFileRoute({
        sourceExtension: 'mov',
        inputFormatName: 'QuickTime / MOV',
        videoCodec: 'prores',
      })
    ).toMatchObject({
      mode: 'single-file',
      outputContainer: 'mov',
      targetAudioCodec: 'aac',
      targetAudioSampleRate: 44100,
      requiresAudioResampleTo48k: false,
    });

    expect(
      selectSingleFileRoute({
        sourceExtension: 'webm',
        inputFormatName: 'WebM',
        videoCodec: 'vp9',
        canEncodeWebMOpus: true,
      })
    ).toMatchObject({
      mode: 'single-file',
      outputContainer: 'webm',
      targetAudioCodec: 'opus',
      targetAudioSampleRate: 48000,
      requiresAudioResampleTo48k: true,
    });

    expect(
      selectSingleFileRoute({
        sourceExtension: 'mkv',
        inputFormatName: 'Matroska',
        videoCodec: 'av1',
      })
    ).toMatchObject({
      mode: 'single-file',
      outputContainer: 'mp4',
      targetAudioCodec: 'aac',
      targetAudioSampleRate: 44100,
    });
  });

  it('auto-routes Dolby Vision, incomplete HDR signaling, and legacy containers to lossless split mode', () => {
    expect(
      selectSingleFileRoute({
        sourceExtension: 'mov',
        inputFormatName: 'QuickTime / MOV',
        videoCodec: 'hevc',
        codecParameterString: 'dvh1.08.06',
        hasDolbyVisionBox: true,
      }).mode
    ).toBe('split');

    expect(
      selectSingleFileRoute({
        sourceExtension: 'mp4',
        inputFormatName: 'MP4',
        videoCodec: 'hevc',
        codecParameterString: 'hvc1.2.4.L150.90',
        colorSpace: { transfer: 'pq' }, // Missing primaries & matrix -> unsafe HDR stripping
      }).mode
    ).toBe('split');

    for (const legacyExt of ['avi', 'flv', 'wmv', '3gp', 'mpeg', 'ts']) {
      expect(
        selectSingleFileRoute({
          sourceExtension: legacyExt,
          videoCodec: 'avc',
        }).mode
      ).toBe('split');
    }

    expect(
      selectSingleFileRoute({
        sourceExtension: 'webm',
        inputFormatName: 'WebM',
        videoCodec: 'vp9',
        canEncodeWebMOpus: false,
      }).mode
    ).toBe('split');
  });

  it('detects nested ISOBMFF Dolby Vision dvcC/dvvC configuration boxes while ignoring plain HDR colr boxes', async () => {
    const hlgColr = buildIsoBox('colr', new Uint8Array(11));
    const regularHdrMoov = buildSyntheticMoovWithSampleEntry(
      buildVisualSampleEntry('hvc1', [hlgColr])
    );
    expect(scanIsobmffBytesForDolbyVision(regularHdrMoov)).toBe(false);

    const dvccBox = buildIsoBox('dvcC', new Uint8Array(24));
    const dolbyMoov = buildSyntheticMoovWithSampleEntry(
      buildVisualSampleEntry('hvc1', [hlgColr, dvccBox])
    );
    expect(scanIsobmffBytesForDolbyVision(dolbyMoov)).toBe(true);

    const ftyp = buildIsoBox('ftyp', new Uint8Array(12));
    const mdat = buildIsoBox('mdat', new Uint8Array(64));
    const tailMoovBlob = new Blob([
      ftyp.slice().buffer,
      mdat.slice().buffer,
      dolbyMoov.slice().buffer,
    ]);
    expect(await detectDolbyVisionInBlob(tailMoovBlob)).toBe(true);

    const hdrInspect = inspectColorAndHdrMetadata({
      codecParameterString: 'hvc1.2.4.L150.90',
      colorSpace: { primaries: 'bt2020', transfer: 'hlg', matrix: 'bt2020-ncl' },
      hasDolbyVisionBox: false,
    });
    expect(hdrInspect.isHdr).toBe(true);
    expect(hdrInspect.isDolbyVision).toBe(false);
    expect(hdrInspect.hasCompleteColorMetadata).toBe(true);
  });

  it('computes bounded StreamTarget chunk sizes and packet reservation bounds', () => {
    expect(computeStreamTargetChunkSize(true)).toBe(MOBILE_STREAM_CHUNK_BYTES);
    expect(computeStreamTargetChunkSize(false)).toBe(DESKTOP_STREAM_CHUNK_BYTES);
    expect(computeReservedMaximumPacketCount(120)).toBe(120);
    expect(computeReservedMaximumPacketCount(120, { isEstimate: true, extraHeadroom: 8 })).toBe(
      168
    );
  });
});
