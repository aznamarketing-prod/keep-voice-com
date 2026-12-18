import { test } from 'vitest';
import assert from 'node:assert/strict';
import { fftRadix2 } from './fft';
import {
  PRESET_BALANCED,
  PRESET_MAX_REMOVAL,
  PRESET_NOISE_CLEANUP,
  separateVocalsDsp,
} from './vocalSeparator';
import { isAudioOnlyFile } from './ffmpegPipeline';
import {
  buildCleanOutputName,
  computeWaveformPeaks,
  decodeWavPcm,
  encodeWav16BitStereo,
  formatBytes,
  formatDuration,
} from './wavCodec';

test('fftRadix2 round-trip reconstructs input signal within floating-point precision', () => {
  const n = 256;
  const orig = new Float32Array(n);
  const real = new Float32Array(n);
  const imag = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    orig[i]! = Math.sin((2 * Math.PI * 5 * i) / n) + 0.5 * Math.cos((2 * Math.PI * 19 * i) / n);
    real[i]! = orig[i]!;
  }

  fftRadix2(real, imag, false);
  fftRadix2(real, imag, true);

  let maxErr = 0;
  for (let i = 0; i < n; i++) {
    maxErr = Math.max(maxErr, Math.abs(real[i]! - orig[i]!));
  }
  assert.ok(maxErr < 1e-5, `Expected FFT round-trip error < 1e-5, got ${maxErr}`);
});

test('WAV encode and decode round-trip preserves sample rate and stereo samples', () => {
  const sampleRate = 44100;
  const n = 2048;
  const left = new Float32Array(n);
  const right = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    left[i]! = 0.75 * Math.sin((2 * Math.PI * 440 * i) / sampleRate);
    right[i]! = 0.5 * Math.cos((2 * Math.PI * 880 * i) / sampleRate);
  }

  const wavBytes = encodeWav16BitStereo(left, right, sampleRate);
  const decoded = decodeWavPcm(wavBytes);

  assert.equal(decoded.sampleRate, sampleRate);
  assert.equal(decoded.channels, 2);
  assert.equal(decoded.left.length, n);

  let maxErr = 0;
  for (let i = 0; i < n; i++) {
    maxErr = Math.max(maxErr, Math.abs(decoded.left[i]! - left[i]!), Math.abs(decoded.right[i]! - right[i]!));
  }
  assert.ok(maxErr < 1e-3, `Expected 16-bit quantization error < 1e-3, got ${maxErr}`);
});

test('buildCleanOutputName appends _no_music cleanly', () => {
  assert.equal(buildCleanOutputName('episode_01.mkv', 'mp4'), 'episode_01_no_music.mp4');
  assert.equal(buildCleanOutputName('my.cartoon.clip.mov', 'mp4'), 'my.cartoon.clip_no_music.mp4');
  assert.equal(buildCleanOutputName('clip', 'webm'), 'clip_no_music.webm');
});

test('formatDuration, formatBytes, and computeWaveformPeaks format values accurately', () => {
  assert.equal(formatDuration(65.4), '01:05.4');
  assert.equal(formatBytes(0), '0 B');
  assert.equal(formatBytes(1024 * 1024), '1.0 MB');

  const a = new Float32Array([0, 0.5, -1, 0.25]);
  const b = new Float32Array([0, 0.25, 0.5, -0.25]);
  const peaks = computeWaveformPeaks(a, b, 4);
  assert.equal(peaks.length, 4);
  assert.equal(peaks[2]!, 1);
});

test('separateVocalsDsp attenuates wide-panned stereo music while preserving center vocals', () => {
  const sampleRate = 44100;
  const n = 22050; // 0.5s
  const left = new Float32Array(n);
  const right = new Float32Array(n);
  const pureVocal = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / sampleRate;
    const vocal = 0.45 * Math.sin(2 * Math.PI * 820 * t);
    const wideMusic = 0.45 * Math.sin(2 * Math.PI * 260 * t);
    pureVocal[i]! = vocal;
    left[i]! = vocal + wideMusic;
    right[i]! = vocal - wideMusic;
  }

  const res = separateVocalsDsp({ left, right, sampleRate, channels: 2 }, PRESET_MAX_REMOVAL);

  assert.equal(res.vocalsLeft.length, n);
  assert.ok(res.musicRemovedDb > 1.5, `Expected positive dB attenuation, got ${res.musicRemovedDb}`);

  let vocalRetentionEnergy = 0;
  let residualMusicError = 0;
  for (let i = 2048; i < n - 2048; i++) {
    vocalRetentionEnergy += res.vocalsLeft[i]! * pureVocal[i]!;
    const diff = res.vocalsLeft[i]! - pureVocal[i]!;
    residualMusicError += diff * diff;
  }

  assert.ok(vocalRetentionEnergy > 100, 'Expected strong correlation with center vocal signal');
  const rmsError = Math.sqrt(residualMusicError / (n - 4096));
  assert.ok(rmsError < 0.08, `Expected low residual music RMS error (<0.08), got ${rmsError}`);
});

test('Max Music Removal strips continuous parallel & between-word music dramatically', () => {
  const sampleRate = 44100;
  const durationSec = 2.0;
  const n = Math.floor(sampleRate * durationSec);
  const left = new Float32Array(n);
  const right = new Float32Array(n);
  const pureMusic = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / sampleRate;
    // Continuous music (both centered pad/bass AND stereo chord) playing the entire 2 seconds
    const centeredBass = 0.18 * Math.sin(2 * Math.PI * 100 * t);
    const centeredMusicMid = 0.14 * Math.sin(2 * Math.PI * 330 * t);
    const stereoMusicL = 0.18 * Math.sin(2 * Math.PI * 440 * t);
    const stereoMusicR = 0.18 * Math.sin(2 * Math.PI * 440 * t + 1.4);

    const mL = centeredBass + centeredMusicMid + stereoMusicL;
    const mR = centeredBass * 0.9 + centeredMusicMid * 0.92 + stereoMusicR;
    pureMusic[i]! = 0.5 * (mL + mR);

    // Speech bursts only during [0.4s..0.8s] and [1.2s..1.6s]
    const inSpeech = (t >= 0.4 && t <= 0.8) || (t >= 1.2 && t <= 1.6);
    const vocal = inSpeech
      ? 0.42 * Math.sin(2 * Math.PI * 760 * t) + 0.22 * Math.sin(2 * Math.PI * 1520 * t)
      : 0;

    left[i]! = vocal + mL;
    right[i]! = vocal + mR;
  }

  const maxRes = separateVocalsDsp({ left, right, sampleRate, channels: 2 }, PRESET_MAX_REMOVAL);
  const balRes = separateVocalsDsp({ left, right, sampleRate, channels: 2 }, PRESET_BALANCED);

  // Measure residual music RMS during silent music-only interval [0.08s..0.32s]
  const sStart = Math.floor(0.08 * sampleRate);
  const sEnd = Math.floor(0.32 * sampleRate);
  let origPauseSq = 0;
  let maxPauseSq = 0;
  for (let i = sStart; i < sEnd; i++) {
    origPauseSq += left[i]! * left[i]!;
    maxPauseSq += maxRes.vocalsLeft[i]! * maxRes.vocalsLeft[i]!;
  }
  const origPauseRms = Math.sqrt(origPauseSq / (sEnd - sStart));
  const maxPauseRms = Math.sqrt(maxPauseSq / (sEnd - sStart));

  assert.ok(
    maxPauseRms < origPauseRms * 0.08,
    `Expected >92% music amplitude reduction between words (orig=${origPauseRms.toFixed(4)}, out=${maxPauseRms.toFixed(4)})`
  );

  // Measure correlation with continuous 330Hz centered music *during* active speech [0.45s..0.75s]
  const aStart = Math.floor(0.45 * sampleRate);
  const aEnd = Math.floor(0.75 * sampleRate);
  let origMusicCorr = 0;
  let outMusicCorr = 0;
  for (let i = aStart; i < aEnd; i++) {
    const t = i / sampleRate;
    const tone330 = Math.sin(2 * Math.PI * 330 * t);
    origMusicCorr += left[i]! * tone330;
    outMusicCorr += maxRes.vocalsLeft[i]! * tone330;
  }
  assert.ok(
    Math.abs(outMusicCorr) < Math.abs(origMusicCorr) * 0.35,
    `Expected strong reduction of parallel centered music during speech (orig=${origMusicCorr.toFixed(1)}, out=${outMusicCorr.toFixed(1)})`
  );
  assert.ok(maxRes.musicRemovedDb >= balRes.musicRemovedDb);
});

test('separateVocalsDsp handles empty and mono inputs gracefully', () => {
  const empty = separateVocalsDsp({
    left: new Float32Array(0),
    right: new Float32Array(0),
    sampleRate: 44100,
    channels: 2,
  });
  assert.equal(empty.vocalsLeft.length, 0);

  const monoSignal = new Float32Array(4096).fill(0).map((_, i) => 0.4 * Math.sin(i * 0.08));
  const monoRes = separateVocalsDsp({
    left: monoSignal,
    right: new Float32Array(monoSignal),
    sampleRate: 44100,
    channels: 1,
  });
  assert.equal(monoRes.vocalsLeft.length, 4096);
});

test('separateVocalsDsp preserves soft syllables and micro-pauses smoothly without choppy gating', () => {
  const sampleRate = 44100;
  const durationSec = 1.6;
  const n = Math.floor(sampleRate * durationSec);
  const left = new Float32Array(n);
  const right = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / sampleRate;
    const stereoMusic = 0.14 * Math.sin(2 * Math.PI * 220 * t);

    // Loud accented syllable [0.2s..0.45s], soft consonant / quiet tail [0.45s..0.62s],
    // brief 80ms breath gap [0.62s..0.70s], next soft word onset [0.70s..1.05s]
    let voice = 0;
    if (t >= 0.2 && t < 0.45) {
      voice = 0.72 * Math.sin(2 * Math.PI * 620 * t);
    } else if (t >= 0.45 && t < 0.62) {
      voice = 0.08 * Math.sin(2 * Math.PI * 1900 * t); // soft consonant (~-19 dB below loud vowel)
    } else if (t >= 0.7 && t < 1.05) {
      voice = 0.14 * Math.sin(2 * Math.PI * 880 * t);
    }

    // Add mild realistic room stereo spread on voice (R = 0.92 * L)
    left[i]! = voice + stereoMusic;
    right[i]! = voice * 0.92 - stereoMusic;
  }

  const res = separateVocalsDsp({ left, right, sampleRate, channels: 2 }, PRESET_MAX_REMOVAL);
  assert.equal(res.vocalsLeft.length, n);

  // Soft consonant segment [0.47s..0.60s] should remain well above gated silence (not chopped to 0)
  const cStart = Math.floor(0.47 * sampleRate);
  const cEnd = Math.floor(0.60 * sampleRate);
  let softSq = 0;
  for (let i = cStart; i < cEnd; i++) {
    softSq += res.vocalsLeft[i]! * res.vocalsLeft[i]!;
  }
  const softRms = Math.sqrt(softSq / (cEnd - cStart));
  assert.ok(
    softRms > 0.03,
    `Expected soft consonant tail to stay smooth & audible (>0.03 RMS), got ${softRms.toFixed(4)}`
  );
});

test('separateVocalsDsp silences long centered music-only interludes down near digital silence', () => {
  const sampleRate = 44100;
  const durationSec = 4.0;
  const n = Math.floor(sampleRate * durationSec);
  const left = new Float32Array(n);
  const right = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / sampleRate;
    // Steady centered music pad + AC hum + stereo chord playing the entire 4 seconds
    const centeredPad =
      0.16 * Math.sin(2 * Math.PI * 330 * t) +
      0.14 * Math.sin(2 * Math.PI * 523 * t) +
      0.10 * Math.sin(2 * Math.PI * 120 * t);
    const stereoChordL = 0.12 * Math.sin(2 * Math.PI * 440 * t);
    const stereoChordR = 0.12 * Math.sin(2 * Math.PI * 440 * t + 1.5);

    // Speech only at beginning [0.2..0.9] and end [3.1..3.8]; [0.9..3.1] is 2.2s of pure music with zero speech
    const inSpeech = (t >= 0.2 && t <= 0.9) || (t >= 3.1 && t <= 3.8);
    const syllableEnv = 0.5 + 0.5 * Math.sin(2 * Math.PI * 5.0 * t); // 5 Hz natural speech cadence
    const voice = inSpeech
      ? syllableEnv * (0.48 * Math.sin(2 * Math.PI * 740 * t) + 0.24 * Math.sin(2 * Math.PI * 1650 * t))
      : 0;

    left[i]! = voice + centeredPad + stereoChordL;
    right[i]! = voice + centeredPad + stereoChordR;
  }

  const res = separateVocalsDsp({ left, right, sampleRate, channels: 2 }, PRESET_MAX_REMOVAL);

  // Check pure music interlude [1.4s..2.7s] (well clear of 185ms hangover and 46ms lookahead)
  const mStart = Math.floor(1.4 * sampleRate);
  const mEnd = Math.floor(2.7 * sampleRate);
  let origMusicSq = 0;
  let outMusicSq = 0;
  for (let i = mStart; i < mEnd; i++) {
    origMusicSq += left[i]! * left[i]!;
    outMusicSq += res.vocalsLeft[i]! * res.vocalsLeft[i]!;
  }
  const origMusicRms = Math.sqrt(origMusicSq / (mEnd - mStart));
  const outMusicRms = Math.sqrt(outMusicSq / (mEnd - mStart));

  assert.ok(
    outMusicRms < origMusicRms * 0.015,
    `Expected >98.5% (>36 dB) silencing during pure music interlude (orig=${origMusicRms.toFixed(4)}, out=${outMusicRms.toFixed(5)})`
  );

  // Check speech segment [0.3s..0.8s] remains strong and clear
  const vStart = Math.floor(0.3 * sampleRate);
  const vEnd = Math.floor(0.8 * sampleRate);
  let outVoiceSq = 0;
  for (let i = vStart; i < vEnd; i++) {
    outVoiceSq += res.vocalsLeft[i]! * res.vocalsLeft[i]!;
  }
  const outVoiceRms = Math.sqrt(outVoiceSq / (vEnd - vStart));
  assert.ok(
    outVoiceRms > 0.15,
    `Expected active speech to remain strong (>0.15 RMS), got ${outVoiceRms.toFixed(4)}`
  );
});

test('separateVocalsDsp keeps a 100% music-only chunk silent when globalReference is supplied', () => {
  const sampleRate = 22050;
  const durationSec = 1.4;
  const n = Math.floor(sampleRate * durationSec);
  const left = new Float32Array(n);
  const right = new Float32Array(n);

  // Zero speech in the entire chunk — only centered + stereo background music
  for (let i = 0; i < n; i++) {
    const t = i / sampleRate;
    const centeredPad =
      0.18 * Math.sin(2 * Math.PI * 392 * t) + 0.12 * Math.sin(2 * Math.PI * 587 * t);
    const wide = 0.14 * Math.sin(2 * Math.PI * 293 * t);
    left[i]! = centeredPad + wide;
    right[i]! = centeredPad - wide;
  }

  const res = separateVocalsDsp(
    { left, right, sampleRate, channels: 2 },
    {
      ...PRESET_MAX_REMOVAL,
      globalReference: { speechRef: 180 },
    }
  );

  const sStart = Math.floor(0.25 * sampleRate);
  const sEnd = Math.floor(1.15 * sampleRate);
  let origSq = 0;
  let outSq = 0;
  for (let i = sStart; i < sEnd; i++) {
    origSq += left[i]! * left[i]!;
    outSq += res.vocalsLeft[i]! * res.vocalsLeft[i]!;
  }
  const origRms = Math.sqrt(origSq / (sEnd - sStart));
  const outRms = Math.sqrt(outSq / (sEnd - sStart));

  assert.ok(
    outRms < origRms * 0.01,
    `Expected >99% (>40 dB) attenuation on music-only chunk with globalReference (orig=${origRms.toFixed(4)}, out=${outRms.toFixed(5)})`
  );
});

test('soundProfile "voice" is sample-identical to default mode', () => {
  const sampleRate = 22050;
  const n = Math.floor(sampleRate * 0.6);
  const left = new Float32Array(n);
  const right = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / sampleRate;
    const voice = t >= 0.15 && t <= 0.45 ? 0.45 * Math.sin(2 * Math.PI * 720 * t) : 0;
    const musicL = 0.16 * Math.sin(2 * Math.PI * 310 * t);
    const musicR = 0.16 * Math.sin(2 * Math.PI * 310 * t + 1.2);
    left[i]! = voice + musicL;
    right[i]! = voice + musicR;
  }

  const defaultRes = separateVocalsDsp({ left, right, sampleRate, channels: 2 }, PRESET_MAX_REMOVAL);
  const voiceRes = separateVocalsDsp(
    { left, right, sampleRate, channels: 2 },
    { ...PRESET_MAX_REMOVAL, soundProfile: 'voice' }
  );

  assert.equal(voiceRes.vocalsLeft.length, defaultRes.vocalsLeft.length);
  for (let i = 0; i < defaultRes.vocalsLeft.length; i++) {
    assert.equal(voiceRes.vocalsLeft[i], defaultRes.vocalsLeft[i]);
  }
});

test('soundProfile "voice-effects" keeps short Foley transients in pauses while muting steady music', () => {
  const sampleRate = 44100;
  const durationSec = 4.0;
  const n = Math.floor(sampleRate * durationSec);
  const left = new Float32Array(n);
  const right = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / sampleRate;
    const centeredPad =
      0.15 * Math.sin(2 * Math.PI * 330 * t) +
      0.12 * Math.sin(2 * Math.PI * 523 * t);
    const stereoChordL = 0.12 * Math.sin(2 * Math.PI * 440 * t);
    const stereoChordR = 0.12 * Math.sin(2 * Math.PI * 440 * t + 1.5);

    // Speech only near start and end
    const inSpeech = (t >= 0.2 && t <= 0.85) || (t >= 3.15 && t <= 3.8);
    const syllableEnv = 0.5 + 0.5 * Math.sin(2 * Math.PI * 5.0 * t);
    const voice = inSpeech
      ? syllableEnv * (0.48 * Math.sin(2 * Math.PI * 740 * t) + 0.24 * Math.sin(2 * Math.PI * 1650 * t))
      : 0;

    // Isolated realistic Foley tap / cartoon snap at t = 2.0s (soft wideband + crisp upper harmonics
    // that sit below the dialogue VAD gate threshold in voice-only mode)
    let foley = 0;
    if (t >= 2.0 && t < 2.055) {
      const dt = t - 2.0;
      const env = Math.exp(-dt / 0.016);
      foley =
        env *
        (0.03 * Math.sin(2 * Math.PI * 680 * dt) +
          0.08 * Math.sin(2 * Math.PI * 4600 * dt) +
          0.07 * Math.sin(2 * Math.PI * 5800 * dt) +
          0.05 * Math.sin(2 * Math.PI * 6900 * dt));
    }

    left[i]! = voice + foley + centeredPad + stereoChordL;
    right[i]! = voice + foley + centeredPad + stereoChordR;
  }

  const voiceOnly = separateVocalsDsp(
    { left, right, sampleRate, channels: 2 },
    { ...PRESET_MAX_REMOVAL, soundProfile: 'voice' }
  );
  const voiceEffects = separateVocalsDsp(
    { left, right, sampleRate, channels: 2 },
    { ...PRESET_MAX_REMOVAL, soundProfile: 'voice-effects' }
  );

  // Measure transient window [2.00s..2.05s]
  const fStart = Math.floor(2.0 * sampleRate);
  const fEnd = Math.floor(2.05 * sampleRate);
  let voiceOnlyFoleySq = 0;
  let voiceEffectsFoleySq = 0;
  for (let i = fStart; i < fEnd; i++) {
    voiceOnlyFoleySq += voiceOnly.vocalsLeft[i]! * voiceOnly.vocalsLeft[i]!;
    voiceEffectsFoleySq += voiceEffects.vocalsLeft[i]! * voiceEffects.vocalsLeft[i]!;
  }
  const voiceOnlyFoleyRms = Math.sqrt(voiceOnlyFoleySq / (fEnd - fStart));
  const voiceEffectsFoleyRms = Math.sqrt(voiceEffectsFoleySq / (fEnd - fStart));

  assert.ok(
    voiceEffectsFoleyRms > 0.015,
    `Expected Foley hit to remain audible (>0.015 RMS) in voice-effects mode, got ${voiceEffectsFoleyRms.toFixed(4)}`
  );
  assert.ok(
    voiceEffectsFoleyRms > voiceOnlyFoleyRms * 5,
    `Expected voice-effects mode to preserve far more Foley energy than voice-only mode (effects=${voiceEffectsFoleyRms.toFixed(4)}, voice=${voiceOnlyFoleyRms.toFixed(5)})`
  );

  // Measure steady music-only pause away from transient [1.30s..1.75s]
  const mStart = Math.floor(1.3 * sampleRate);
  const mEnd = Math.floor(1.75 * sampleRate);
  let origMusicSq = 0;
  let effectsPauseSq = 0;
  for (let i = mStart; i < mEnd; i++) {
    origMusicSq += left[i]! * left[i]!;
    effectsPauseSq += voiceEffects.vocalsLeft[i]! * voiceEffects.vocalsLeft[i]!;
  }
  const origMusicRms = Math.sqrt(origMusicSq / (mEnd - mStart));
  const effectsPauseRms = Math.sqrt(effectsPauseSq / (mEnd - mStart));

  assert.ok(
    effectsPauseRms < origMusicRms * 0.02,
    `Expected steady music pause to remain strongly muted in voice-effects mode (orig=${origMusicRms.toFixed(4)}, out=${effectsPauseRms.toFixed(5)})`
  );
});

test('calibration returned by Part 1 keeps a music-only Part 2 silent via rawSpeechRef/postSpeechRef/musicFloor', () => {
  const sampleRate = 44100;
  const n = Math.floor(sampleRate * 2.5);

  const part1L = new Float32Array(n);
  const part1R = new Float32Array(n);
  const part2L = new Float32Array(n);
  const part2R = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / sampleRate;
    const musicPad = 0.16 * Math.sin(2 * Math.PI * 392 * t) + 0.12 * Math.sin(2 * Math.PI * 587 * t);
    const wide = 0.14 * Math.sin(2 * Math.PI * 293 * t);

    // Part 1 has speech + music
    const inSpeech = t >= 0.4 && t <= 1.8;
    const syllableEnv = 0.5 + 0.5 * Math.sin(2 * Math.PI * 5.0 * t);
    const voice = inSpeech
      ? syllableEnv * (0.48 * Math.sin(2 * Math.PI * 760 * t) + 0.24 * Math.sin(2 * Math.PI * 1580 * t))
      : 0;
    part1L[i]! = voice + musicPad + wide;
    part1R[i]! = voice + musicPad - wide;

    // Part 2 has ONLY the music track (zero speech)
    part2L[i]! = musicPad + wide;
    part2R[i]! = musicPad - wide;
  }

  const part1Res = separateVocalsDsp(
    { left: part1L, right: part1R, sampleRate, channels: 2 },
    PRESET_MAX_REMOVAL
  );

  assert.ok(part1Res.calibration.rawSpeechRef > 0, 'Expected positive rawSpeechRef from Part 1');
  assert.ok(part1Res.calibration.postSpeechRef > 0.02, 'Expected audible postSpeechRef (>0.02) from Part 1');
  assert.equal(part1Res.calibration.musicFloor.length, 1025);

  const part2Res = separateVocalsDsp(
    { left: part2L, right: part2R, sampleRate, channels: 2 },
    {
      ...PRESET_MAX_REMOVAL,
      globalReference: part1Res.calibration,
    }
  );

  const sStart = Math.floor(0.3 * sampleRate);
  const sEnd = Math.floor(2.2 * sampleRate);
  let origSq = 0;
  let outSq = 0;
  for (let i = sStart; i < sEnd; i++) {
    origSq += part2L[i]! * part2L[i]!;
    outSq += part2Res.vocalsLeft[i]! * part2Res.vocalsLeft[i]!;
  }
  const origRms = Math.sqrt(origSq / (sEnd - sStart));
  const outRms = Math.sqrt(outSq / (sEnd - sStart));

  assert.ok(
    outRms < origRms * 0.015,
    `Expected >98.5% attenuation on music-only Part 2 using Part 1 calibration (orig=${origRms.toFixed(4)}, out=${outRms.toFixed(5)})`
  );
});

test('separateVocalsDsp strongly suppresses standalone dynamic music (kick + snare + changing chords, 0% speech) without self-referential lock-open', () => {
  const sampleRate = 22050;
  const dur = 2.4;
  const n = Math.floor(sampleRate * dur);
  const left = new Float32Array(n);
  const right = new Float32Array(n);
  const chords = [
    [261.6, 329.6, 392.0, 130.8],
    [220.0, 261.6, 329.6, 110.0],
    [174.6, 220.0, 261.6, 87.3],
  ];
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed / 2147483647) * 2 - 1;
  };
  for (let i = 0; i < n; i++) {
    const t = i / sampleRate;
    const beatT = t % 0.5;
    const kick =
      Math.sin(2 * Math.PI * (55 + 90 * Math.exp(-beatT * 28)) * beatT) *
      Math.exp(-beatT * 14) *
      0.38;
    const snareT = (t + 0.25) % 0.5;
    const snare = rand() * Math.exp(-snareT * 24) * 0.22;
    const chord = chords[Math.floor(t * 1.25) % chords.length]!;
    let cL = 0;
    let cR = 0;
    for (let c = 0; c < chord.length; c++) {
      const env = 0.65 + 0.35 * Math.sin(2 * Math.PI * 2 * t + c);
      const s = Math.sin(2 * Math.PI * chord[c]! * t) * 0.08 * env;
      cL += s * (c % 2 === 0 ? 1.25 : 0.75);
      cR += s * (c % 2 === 0 ? 0.75 : 1.25);
    }
    left[i]! = kick + snare * 0.9 + cL;
    right[i]! = kick + snare * 1.1 + cR;
  }

  const res = separateVocalsDsp({ left, right, sampleRate, channels: 2 }, PRESET_MAX_REMOVAL);
  let origSq = 0;
  let outSq = 0;
  for (let i = Math.floor(0.3 * sampleRate); i < n - Math.floor(0.3 * sampleRate); i++) {
    const m = 0.5 * (left[i]! + right[i]!);
    origSq += m * m;
    outSq += res.vocalsLeft[i]! * res.vocalsLeft[i]!;
  }
  const attenDb = 10 * Math.log10((origSq + 1e-12) / (outSq + 1e-12));
  assert.ok(
    attenDb >= 18,
    `Expected >= 18 dB attenuation on standalone dynamic music (got ${attenDb.toFixed(1)} dB)`
  );
});

test('PRESET_NOISE_CLEANUP heavily suppresses broadband windstorm noise while keeping spoken voice bursts audible', () => {
  const sampleRate = 22050;
  const dur = 2.6;
  const n = Math.floor(sampleRate * dur);
  const left = new Float32Array(n);
  const right = new Float32Array(n);
  let seed = 4242;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed / 2147483647) * 2 - 1;
  };
  let lp1 = 0;
  let lp2 = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sampleRate;
    const gust = 0.6 + 0.4 * Math.sin(2 * Math.PI * 0.6 * t);
    const w1 = rand();
    const w2 = rand();
    lp1 = lp1 * 0.88 + w1 * 0.12;
    lp2 = lp2 * 0.88 + w2 * 0.12;
    const windL = (lp1 * 1.4 + w1 * 0.14) * gust;
    const windR = (lp2 * 1.4 + w2 * 0.14) * gust;

    // Harmonic speech burst between 1.3s and 2.2s
    const inSpeech = t >= 1.3 && t <= 2.2;
    const syl = 0.55 + 0.45 * Math.sin(2 * Math.PI * 4.5 * t);
    const voice = inSpeech
      ? syl *
        (0.32 * Math.sin(2 * Math.PI * 220 * t) +
          0.26 * Math.sin(2 * Math.PI * 660 * t) +
          0.18 * Math.sin(2 * Math.PI * 1320 * t))
      : 0;
    left[i]! = windL + voice;
    right[i]! = windR + voice;
  }

  const res = separateVocalsDsp({ left, right, sampleRate, channels: 2 }, PRESET_NOISE_CLEANUP);

  const rmsRange = (arr: Float32Array, s0: number, s1: number) => {
    const i0 = Math.floor(s0 * sampleRate);
    const i1 = Math.floor(s1 * sampleRate);
    let sq = 0;
    for (let i = i0; i < i1; i++) sq += arr[i]! * arr[i]!;
    return Math.sqrt(sq / Math.max(1, i1 - i0));
  };

  const windInRms = rmsRange(left, 0.25, 1.05);
  const windOutRms = rmsRange(res.vocalsLeft, 0.25, 1.05);
  const voiceOutRms = rmsRange(res.vocalsLeft, 1.45, 2.05);
  const windAttenDb = 20 * Math.log10((windInRms + 1e-9) / (windOutRms + 1e-9));

  assert.ok(
    windAttenDb >= 20,
    `Expected >= 20 dB windstorm noise suppression in pauses (got ${windAttenDb.toFixed(1)} dB)`
  );
  assert.ok(
    voiceOutRms > windOutRms * 8,
    `Expected spoken voice to stay clearly above cleaned wind floor (voice=${voiceOutRms.toFixed(4)}, wind=${windOutRms.toFixed(4)})`
  );
});

test('isAudioOnlyFile distinguishes audio-only files from video containers accurately', () => {
  assert.equal(isAudioOnlyFile('REPORTING_LIVE_RAGING_WINDSTORM.mp3', 'audio/mpeg'), true);
  assert.equal(isAudioOnlyFile('podcast_episode.WAV', ''), true);
  assert.equal(isAudioOnlyFile('voice_memo.m4a', 'audio/mp4'), true);
  assert.equal(isAudioOnlyFile('interview.ogg', ''), true);
  assert.equal(isAudioOnlyFile('recording.unknown', 'audio/flac'), true);
  assert.equal(isAudioOnlyFile('Doktor-MacWheelie.mp4', 'video/mp4'), false);
  assert.equal(isAudioOnlyFile('lecture.mkv', ''), false);
  assert.equal(isAudioOnlyFile('clip.MOV', 'video/quicktime'), false);
  assert.equal(isAudioOnlyFile('stream.webm', 'video/webm'), false);
});

test('calibration.speechDetected distinguishes pure wide music from modulated center speech', () => {
  const sampleRate = 44100;
  const n = Math.floor(sampleRate * 1.5);
  const musicL = new Float32Array(n);
  const musicR = new Float32Array(n);
  const speechL = new Float32Array(n);
  const speechR = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / sampleRate;
    const pad = 0.16 * Math.sin(2 * Math.PI * 330 * t);
    const wide = 0.18 * Math.sin(2 * Math.PI * 260 * t);
    musicL[i] = pad + wide;
    musicR[i] = pad - wide;

    const syl = t >= 0.25 && t <= 1.2 ? 0.5 + 0.5 * Math.sin(2 * Math.PI * 4.5 * t) : 0;
    const voice = syl * (0.45 * Math.sin(2 * Math.PI * 760 * t) + 0.2 * Math.sin(2 * Math.PI * 1540 * t));
    speechL[i] = voice + pad + wide;
    speechR[i] = voice + pad - wide;
  }

  const musicOnlyRes = separateVocalsDsp({ left: musicL, right: musicR, sampleRate, channels: 2 }, PRESET_MAX_REMOVAL);
  const speechRes = separateVocalsDsp({ left: speechL, right: speechR, sampleRate, channels: 2 }, PRESET_MAX_REMOVAL);

  assert.equal(musicOnlyRes.calibration.speechDetected, false);
  assert.equal(speechRes.calibration.speechDetected, true);
  assert.ok((speechRes.calibration.speechActiveRatio ?? 0) > 0.1);
});
