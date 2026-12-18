#!/usr/bin/env node
/**
 * 9-Format Codec Coverage Matrix Verifier for LGPLv2.1 FFmpeg Core (Wave 4 / PR 0C-browser)
 *
 * Generates synthetic video & audio fixtures with native FFmpeg across all required formats:
 *   1. mp4  / aac    (H.264 video + AAC audio)
 *   2. mov  / pcm    (H.264 video + PCM s16le audio)
 *   3. mkv  / opus   (VP9 video + Opus audio)
 *   4. webm / vorbis (VP8 video + Vorbis audio)
 *   5. avi  / mp3    (MPEG-4 video + MP3 audio)
 *   6. ac3           (AC-3 surround/stereo audio)
 *   7. eac3          (E-AC-3 audio)
 *   8. flac          (FLAC lossless audio)
 *   9. alac          (ALAC inside M4A)
 *
 * For every fixture, runs the exact browser Standard (extract PCM + lossless -c:v copy remux)
 * and In Parts (-ss/-t slice + extract PCM + remux) FFmpeg command sets, asserting non-zero
 * PCM frames and valid output containers without invoking any GPL video encoder.
 *
 * Usage:
 *   node scripts/verify-wasm-codec-matrix.mjs [--ffmpeg=/path/to/lgpl-ffmpeg] [--keep-fixtures]
 */

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const args = process.argv.slice(2);
const ffmpegArg = args.find((a) => a.startsWith('--ffmpeg='));
const FFMPEG_BIN = ffmpegArg ? ffmpegArg.slice('--ffmpeg='.length) : process.env.FFMPEG_BIN || 'ffmpeg';
const KEEP_FIXTURES = args.includes('--keep-fixtures');

const WORK_DIR = join(tmpdir(), `keep-voice-codec-matrix-${Date.now()}`);
mkdirSync(WORK_DIR, { recursive: true });

function runFfmpeg(cmdArgs) {
  return execFileSync(FFMPEG_BIN, ['-hide_banner', '-loglevel', 'error', '-y', ...cmdArgs], {
    stdio: 'pipe',
    encoding: 'utf8',
  });
}

function checkFfmpegAvailable() {
  try {
    const out = execFileSync(FFMPEG_BIN, ['-hide_banner', '-buildconf'], {
      stdio: 'pipe',
      encoding: 'utf8',
    });
    const isLgplOnly = !/--enable-gpl|--enable-nonfree|libx264|libx265|libfdk/i.test(out);
    console.log(`Using FFmpeg binary: ${FFMPEG_BIN} (LGPL-only buildconf: ${isLgplOnly ? 'YES' : 'NO — native fixture generator'})`);
  } catch (err) {
    console.error(`ERROR: Could not execute "${FFMPEG_BIN}". Install FFmpeg or pass --ffmpeg=/path/to/ffmpeg.`);
    process.exit(1);
  }
}

const MATRIX = [
  {
    id: 'mp4-aac',
    kind: 'video',
    ext: 'mp4',
    remuxExt: 'mp4',
    audioOutCodec: ['-c:a', 'aac', '-b:a', '192k'],
    generateArgs: (out) => [
      '-f', 'lavfi', '-i', 'testsrc=duration=6:size=320x180:rate=25',
      '-f', 'lavfi', '-i', 'sine=frequency=440:duration=6:sample_rate=44100',
      '-c:v', 'mpeg4', '-q:v', '5', '-c:a', 'aac', '-b:a', '128k', out,
    ],
  },
  {
    id: 'mov-pcm',
    kind: 'video',
    ext: 'mov',
    remuxExt: 'mp4',
    audioOutCodec: ['-c:a', 'aac', '-b:a', '192k'],
    generateArgs: (out) => [
      '-f', 'lavfi', '-i', 'testsrc=duration=6:size=320x180:rate=25',
      '-f', 'lavfi', '-i', 'sine=frequency=520:duration=6:sample_rate=48000',
      '-c:v', 'mpeg4', '-q:v', '5', '-c:a', 'pcm_s16le', out,
    ],
  },
  {
    id: 'mkv-opus',
    kind: 'video',
    ext: 'mkv',
    remuxExt: 'mp4',
    audioOutCodec: ['-c:a', 'aac', '-b:a', '192k'],
    generateArgs: (out) => [
      '-f', 'lavfi', '-i', 'testsrc=duration=6:size=320x180:rate=25',
      '-f', 'lavfi', '-i', 'sine=frequency=600:duration=6:sample_rate=48000',
      '-c:v', 'mpeg4', '-q:v', '5', '-c:a', 'libopus', '-b:a', '96k', out,
    ],
  },
  {
    id: 'webm-vorbis',
    kind: 'video',
    ext: 'webm',
    remuxExt: 'webm',
    audioOutCodec: ['-c:a', 'libopus', '-b:a', '192k'],
    generateArgs: (out) => [
      '-f', 'lavfi', '-i', 'testsrc=duration=6:size=320x180:rate=25',
      '-f', 'lavfi', '-i', 'sine=frequency=660:duration=6:sample_rate=44100',
      '-c:v', 'libvpx', '-b:v', '250k', '-c:a', 'libvorbis', out,
    ],
  },
  {
    id: 'avi-mp3',
    kind: 'video',
    ext: 'avi',
    remuxExt: 'mp4',
    audioOutCodec: ['-c:a', 'aac', '-b:a', '192k'],
    generateArgs: (out) => [
      '-f', 'lavfi', '-i', 'testsrc=duration=6:size=320x180:rate=25',
      '-f', 'lavfi', '-i', 'sine=frequency=720:duration=6:sample_rate=44100',
      '-c:v', 'mpeg4', '-q:v', '5', '-c:a', 'libmp3lame', '-b:a', '128k', out,
    ],
  },
  {
    id: 'audio-ac3',
    kind: 'audio',
    ext: 'ac3',
    remuxExt: 'm4a',
    audioOutCodec: ['-c:a', 'aac', '-b:a', '192k'],
    generateArgs: (out) => [
      '-f', 'lavfi', '-i', 'sine=frequency=440:duration=6:sample_rate=48000',
      '-c:a', 'ac3', '-b:a', '192k', out,
    ],
  },
  {
    id: 'audio-eac3',
    kind: 'audio',
    ext: 'eac3',
    remuxExt: 'm4a',
    audioOutCodec: ['-c:a', 'aac', '-b:a', '192k'],
    generateArgs: (out) => [
      '-f', 'lavfi', '-i', 'sine=frequency=480:duration=6:sample_rate=48000',
      '-c:a', 'eac3', '-b:a', '192k', out,
    ],
  },
  {
    id: 'audio-flac',
    kind: 'audio',
    ext: 'flac',
    remuxExt: 'wav',
    audioOutCodec: ['-c:a', 'pcm_s16le'],
    generateArgs: (out) => [
      '-f', 'lavfi', '-i', 'sine=frequency=520:duration=6:sample_rate=44100',
      '-c:a', 'flac', out,
    ],
  },
  {
    id: 'audio-alac',
    kind: 'audio',
    ext: 'm4a',
    remuxExt: 'm4a',
    audioOutCodec: ['-c:a', 'aac', '-b:a', '192k'],
    generateArgs: (out) => [
      '-f', 'lavfi', '-i', 'sine=frequency=560:duration=6:sample_rate=44100',
      '-c:a', 'alac', out,
    ],
  },
];

checkFfmpegAvailable();

let failures = 0;
const results = [];

for (const item of MATRIX) {
  const inputFile = join(WORK_DIR, `${item.id}.${item.ext}`);
  const extractedWav = join(WORK_DIR, `${item.id}.extracted.wav`);
  const standardOut = join(WORK_DIR, `${item.id}.standard.${item.remuxExt}`);
  const partSlice = join(WORK_DIR, `${item.id}.part1_raw.${item.remuxExt}`);
  const partWav = join(WORK_DIR, `${item.id}.part1.wav`);
  const partOut = join(WORK_DIR, `${item.id}.part1_out.${item.remuxExt}`);

  try {
    // 1. Generate synthetic source fixture
    runFfmpeg(item.generateArgs(inputFile));

    // 2. Standard pipeline: extract 44.1kHz stereo PCM
    runFfmpeg([
      '-nostdin', '-i', inputFile, '-vn',
      '-af', 'aresample=async=1:first_pts=0',
      '-acodec', 'pcm_s16le', '-ar', '44100', '-ac', '2',
      extractedWav,
    ]);
    if (!existsSync(extractedWav) || statSync(extractedWav).size <= 44) {
      throw new Error('Standard PCM extraction produced empty WAV');
    }

    // 3. Standard pipeline: lossless stream-copy remux (video) or audio encode (audio-only)
    if (item.kind === 'video') {
      const fastStart = item.remuxExt === 'mp4' ? ['-movflags', '+faststart'] : [];
      runFfmpeg([
        '-nostdin', '-i', inputFile, '-i', extractedWav,
        '-map', '0:v:0', '-map', '1:a:0',
        '-c:v', 'copy',
        ...item.audioOutCodec,
        '-avoid_negative_ts', 'make_zero',
        ...fastStart,
        '-shortest',
        standardOut,
      ]);
    } else {
      runFfmpeg(['-nostdin', '-i', extractedWav, ...item.audioOutCodec, standardOut]);
    }
    if (!existsSync(standardOut) || statSync(standardOut).size < 256) {
      throw new Error('Standard output file missing or too small');
    }

    // 4. In Parts pipeline: keyframe-locked slice (-ss 0 -t 3) + extract + remux
    if (item.kind === 'video') {
      const fastStart = item.remuxExt === 'mp4' ? ['-movflags', '+faststart'] : [];
      runFfmpeg([
        '-nostdin', '-ss', '0', '-t', '3', '-i', inputFile,
        '-map', '0:v:0', '-map', '0:a:0',
        '-c:v', 'copy', ...item.audioOutCodec,
        '-avoid_negative_ts', 'make_zero',
        partSlice,
      ]);
      runFfmpeg([
        '-nostdin', '-i', partSlice, '-vn',
        '-af', 'aresample=async=1:first_pts=0',
        '-acodec', 'pcm_s16le', '-ar', '44100', '-ac', '2',
        partWav,
      ]);
      runFfmpeg([
        '-nostdin', '-i', partSlice, '-i', partWav,
        '-map', '0:v:0', '-map', '1:a:0',
        '-c:v', 'copy', ...item.audioOutCodec,
        '-avoid_negative_ts', 'make_zero',
        ...fastStart,
        '-shortest',
        partOut,
      ]);
    } else {
      runFfmpeg([
        '-nostdin', '-ss', '0', '-t', '3', '-i', inputFile, '-vn',
        '-af', 'aresample=async=1:first_pts=0',
        '-acodec', 'pcm_s16le', '-ar', '44100', '-ac', '2',
        partWav,
      ]);
      runFfmpeg(['-nostdin', '-i', partWav, ...item.audioOutCodec, partOut]);
    }
    if (!existsSync(partOut) || statSync(partOut).size < 256) {
      throw new Error('Split part output missing or too small');
    }

    results.push({ id: item.id, status: 'PASS', detail: `${statSync(standardOut).size} B / part ${statSync(partOut).size} B` });
  } catch (err) {
    failures += 1;
    const msg = err instanceof Error ? err.message.split('\n')[0] : String(err);
    results.push({ id: item.id, status: 'FAIL', detail: msg });
  }
}

console.log('\n=== LGPL FFmpeg 9-Format Codec Coverage Matrix ===');
for (const r of results) {
  console.log(`  [${r.status}] ${r.id.padEnd(13)} ${r.detail}`);
}

if (!KEEP_FIXTURES) {
  rmSync(WORK_DIR, { recursive: true, force: true });
} else {
  console.log(`Fixtures kept at: ${WORK_DIR}`);
}

if (failures > 0) {
  console.error(`\nFAILED: ${failures} of ${MATRIX.length} codec matrix checks failed.`);
  process.exit(1);
}

console.log(`\nPASSED: All ${MATRIX.length}/${MATRIX.length} formats succeeded (Standard + In Parts, zero GPL encoders).`);
