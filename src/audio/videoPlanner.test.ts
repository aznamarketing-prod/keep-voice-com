import { test } from 'vitest';
import assert from 'node:assert/strict';
import {
  AUDIO_ENGINE_BYTES,
  AUDIO_ENGINE_BYTES_PER_SAMPLE,
  MOBILE_PEAK_BUDGET_CAP_MB,
  estimateAudioEnginePeakMb,
  getPeakBudgetMb,
  nextPartCountAfterFailure,
  assessBrowserLimits,
  assessBrowserMemoryAndTabs,
  buildPartOutputFilename,
  buildSplitPartPlan,
  estimateProcessingRemainingLabel,
  formatFriendlyMinutesLeft,
  recommendMinimumPartCount,
  resolvePreferredExportMode,
  type VideoInspection,
} from './videoPlanner';
import { separateVocalsDsp } from './vocalSeparator';

test('assessBrowserLimits recommends direct processing for clips within safe desktop limits', () => {
  const res = assessBrowserLimits({
    fileSizeBytes: 80 * 1024 * 1024,
    durationSec: 180,
    width: 1920,
    height: 1080,
    isMobileDevice: false,
    deviceMemoryGb: 8,
  });

  assert.equal(res.statusLabel, 'optimal');
  assert.equal(res.recommendedMode, 'direct');
  assert.equal(res.safeDirectMaxMb, 160);
});

test('assessBrowserLimits recommends lossless split mode for oversized high-bitrate 4K clips', () => {
  const res = assessBrowserLimits({
    fileSizeBytes: 300 * 1024 * 1024,
    durationSec: 240,
    width: 3840,
    height: 2160,
    isMobileDevice: false,
    deviceMemoryGb: 8,
  });

  assert.equal(res.statusLabel, 'caution');
  assert.equal(res.recommendedMode, 'split');
});

test('assessBrowserLimits requires part splitting for very large or long videos', () => {
  const res = assessBrowserLimits({
    fileSizeBytes: 1400 * 1024 * 1024,
    durationSec: 2400,
    width: 1920,
    height: 1080,
    isMobileDevice: false,
    deviceMemoryGb: 8,
  });

  assert.equal(res.statusLabel, 'exceeds-single-pass');
  assert.equal(res.recommendedMode, 'split');
});

test('buildSplitPartPlan and recommendMinimumPartCount keep parts within safe WASM memory limits', () => {
  // 400 MB, 15 min desktop clip -> ceil(400/140)=3, ceil(900/240)=4 -> 4 parts of 225s (3m45s) each
  const minCount = recommendMinimumPartCount({
    fileSizeBytes: 400 * 1024 * 1024,
    durationSec: 900,
    width: 1920,
    height: 1080,
    isMobileDevice: false,
    deviceMemoryGb: 8,
  });
  assert.equal(minCount, 4);

  const parts = buildSplitPartPlan(900, minCount, 400 * 1024 * 1024);
  assert.equal(parts.length, 4);
  assert.equal(parts[0]!.startSec, 0);
  assert.equal(parts[0]!.durationSec, 225);
  assert.equal(parts[1]!.startSec, 225);
  assert.equal(parts[1]!.durationSec, 225);
  assert.equal(parts[3]!.startSec, 675);
  assert.equal(parts[3]!.durationSec, 225);

  // Small clip stays in 1 single part (never needlessly split)
  const smallCount = recommendMinimumPartCount({
    fileSizeBytes: 80 * 1024 * 1024,
    durationSec: 180,
    width: 1280,
    height: 720,
    isMobileDevice: false,
    deviceMemoryGb: 8,
  });
  assert.equal(smallCount, 1);

  assert.equal(
    buildPartOutputFilename('cartoon_movie.mkv', 2, 4, 'mp4'),
    'cartoon_movie_part02_of_04_no_music.mp4'
  );
});

test('assessBrowserMemoryAndTabs flags low RAM or heavy single-pass jobs while reporting background worker active', () => {
  const good = assessBrowserMemoryAndTabs({
    deviceMemoryGb: 16,
    hardwareConcurrency: 8,
    estimatedPeakRamMb: 110,
    processingMode: 'direct',
    jsHeapUsedMb: 90,
    jsHeapLimitMb: 2048,
  });
  assert.equal(good.level, 'good');

  const constrained = assessBrowserMemoryAndTabs({
    deviceMemoryGb: 4,
    hardwareConcurrency: 4,
    estimatedPeakRamMb: 420,
    processingMode: 'direct',
    jsHeapUsedMb: 120,
    jsHeapLimitMb: 2048,
  });
  assert.equal(constrained.level, 'advise-close-tabs');
  assert.ok(constrained.message.includes('Web Workers'));
});

test('recommendMinimumPartCount scales with both device type and hardware specs', () => {
  const video = {
    fileSizeBytes: 270 * 1024 * 1024,
    durationSec: 660, // 11 min
    width: 1920,
    height: 1080,
  };

  const highSpecDesktopParts = recommendMinimumPartCount({
    ...video,
    isMobileDevice: false,
    deviceMemoryGb: 16,
    hardwareConcurrency: 12,
  });
  const entryDesktopParts = recommendMinimumPartCount({
    ...video,
    isMobileDevice: false,
    deviceMemoryGb: 4,
    hardwareConcurrency: 4,
  });
  const lowSpecPhoneParts = recommendMinimumPartCount({
    ...video,
    isMobileDevice: true,
    deviceMemoryGb: 3,
    hardwareConcurrency: 4,
  });

  // 16 GB 12-core desktop splits 270 MB / 11 min into 3 parts (ceil(660/270)=3),
  // 4 GB desktop splits into 4 parts (ceil(660/180)=4), and 3 GB phone splits into 6 parts (ceil(660/120)=6).
  assert.equal(highSpecDesktopParts, 3);
  assert.equal(entryDesktopParts, 4);
  assert.equal(lowSpecPhoneParts, 6);
  assert.ok(lowSpecPhoneParts > entryDesktopParts);
  assert.ok(entryDesktopParts > highSpecDesktopParts);
});

test('a 9:44 (584s) video is never treated as 1 part on any desktop or mobile tier', () => {
  const clip = {
    fileSizeBytes: 95 * 1024 * 1024,
    durationSec: 584,
    width: 1920,
    height: 1080,
  };

  const standardDesktop = { ...clip, isMobileDevice: false, deviceMemoryGb: 8 };
  const highSpecDesktop = {
    ...clip,
    isMobileDevice: false,
    deviceMemoryGb: 16,
    hardwareConcurrency: 12,
  };
  const entryDesktop = {
    ...clip,
    isMobileDevice: false,
    deviceMemoryGb: 4,
    hardwareConcurrency: 4,
  };

  assert.equal(assessBrowserLimits(standardDesktop).recommendedMode, 'split');
  assert.equal(assessBrowserLimits(standardDesktop).statusLabel, 'exceeds-single-pass');
  assert.equal(recommendMinimumPartCount(standardDesktop), 3);

  assert.equal(assessBrowserLimits(highSpecDesktop).recommendedMode, 'split');
  assert.equal(recommendMinimumPartCount(highSpecDesktop), 3);

  assert.equal(assessBrowserLimits(entryDesktop).recommendedMode, 'split');
  assert.equal(recommendMinimumPartCount(entryDesktop), 4);
});

test('estimateProcessingRemainingLabel formats friendly minute estimates without technical jargon', () => {
  assert.equal(formatFriendlyMinutesLeft(35), 'Less than 1 min left');
  assert.equal(formatFriendlyMinutesLeft(190), 'About 3 min left');
  assert.equal(formatFriendlyMinutesLeft(4500), 'About 1 hr 15 min left');

  const shortEstimate = estimateProcessingRemainingLabel({
    durationSec: 20,
    width: 1280,
    height: 720,
    processingMode: 'direct',
    useCustomModel: false,
    isMobileDevice: false,
    deviceMemoryGb: 8,
    hardwareConcurrency: 8,
    percent: 10,
    elapsedMs: 1000,
  });
  assert.equal(shortEstimate, 'Less than 1 min left');

  const longSplitEstimate = estimateProcessingRemainingLabel({
    durationSec: 1200,
    width: 3840,
    height: 2160,
    processingMode: 'split',
    useCustomModel: false,
    isMobileDevice: false,
    deviceMemoryGb: 4,
    hardwareConcurrency: 4,
    percent: 25,
    elapsedMs: 60000,
  });
  assert.match(longSplitEstimate, /^About \d+ min left$/);
});



const ALL_TIERS: Array<Pick<VideoInspection, 'isMobileDevice' | 'deviceMemoryGb' | 'hardwareConcurrency'>> = [
  { isMobileDevice: false, deviceMemoryGb: 8, hardwareConcurrency: 6 },
  { isMobileDevice: false, deviceMemoryGb: 16, hardwareConcurrency: 12 },
  { isMobileDevice: false, deviceMemoryGb: 4, hardwareConcurrency: 4 },
  { isMobileDevice: true, deviceMemoryGb: 6, hardwareConcurrency: 6 },
  { isMobileDevice: true, deviceMemoryGb: 8, hardwareConcurrency: 8 },
  { isMobileDevice: true, deviceMemoryGb: 3, hardwareConcurrency: 4 },
];

test('estimateAudioEnginePeakMb follows 37 bytes per sample per channel', () => {
  assert.equal(AUDIO_ENGINE_BYTES_PER_SAMPLE, 37);
  assert.ok(Math.abs(estimateAudioEnginePeakMb(584) - 909) <= 1, String(estimateAudioEnginePeakMb(584)));
  assert.ok(Math.abs(estimateAudioEnginePeakMb(240) - 373) <= 1, String(estimateAudioEnginePeakMb(240)));
  assert.ok(estimateAudioEnginePeakMb(240, 44100, true) > estimateAudioEnginePeakMb(240));
});

test('a 9:44 clip exceeds the single-pass budget on every tier, a 3 min desktop clip does not', () => {
  for (const tier of ALL_TIERS) {
    const res = assessBrowserLimits({
      fileSizeBytes: 95 * 1024 * 1024,
      durationSec: 584,
      width: 1920,
      height: 1080,
      ...tier,
    });
    assert.equal(res.exceedsPeakBudget, true, res.deviceTierLabel);
    assert.equal(res.recommendedMode, 'split', res.deviceTierLabel);
  }

  const short = assessBrowserLimits({
    fileSizeBytes: 80 * 1024 * 1024,
    durationSec: 180,
    width: 1920,
    height: 1080,
    isMobileDevice: false,
    deviceMemoryGb: 8,
  });
  assert.equal(short.exceedsPeakBudget, false);
  assert.equal(short.recommendedMode, 'direct');
});

test('mobile budgets never exceed the mobile cap and desktop budgets follow the tier', () => {
  const base = { fileSizeBytes: 50 * 1024 * 1024, durationSec: 120, width: 1280, height: 720 };
  for (const tier of ALL_TIERS) {
    const budget = getPeakBudgetMb({ ...base, ...tier });
    if (tier.isMobileDevice) {
      assert.ok(budget <= MOBILE_PEAK_BUDGET_CAP_MB, `mobile budget ${budget}`);
    }
  }
  assert.equal(getPeakBudgetMb({ ...base, ...ALL_TIERS[0]! }), 630);
  assert.equal(getPeakBudgetMb({ ...base, ...ALL_TIERS[1]! }), 770);
  assert.equal(getPeakBudgetMb({ ...base, ...ALL_TIERS[2]! }), 490);
  assert.equal(getPeakBudgetMb({ ...base, ...ALL_TIERS[3]! }), 450);
  assert.equal(getPeakBudgetMb({ ...base, ...ALL_TIERS[4]! }), 450);
  assert.equal(getPeakBudgetMb({ ...base, ...ALL_TIERS[5]! }), 350);
});

test('every recommended part stays inside the engine budget for 1 to 60 minute videos', () => {
  for (const tier of ALL_TIERS) {
    for (let durationSec = 60; durationSec <= 3600; durationSec += 60) {
      const info: VideoInspection = {
        fileSizeBytes: durationSec * 200 * 1024,
        durationSec,
        width: 1920,
        height: 1080,
        ...tier,
      };
      const parts = recommendMinimumPartCount(info);
      const partPeak = estimateAudioEnginePeakMb(durationSec / parts);
      assert.ok(
        partPeak <= getPeakBudgetMb(info),
        `${durationSec}s in ${parts} parts peaks at ${partPeak.toFixed(0)} MB`
      );
    }
  }
});

test('nextPartCountAfterFailure adds two parts but never makes parts shorter than 30 seconds', () => {
  assert.equal(nextPartCountAfterFailure(3, 584), 5);
  assert.equal(nextPartCountAfterFailure(19, 584), 20);
  assert.equal(nextPartCountAfterFailure(20, 584), 20);
  assert.equal(nextPartCountAfterFailure(2, 45), 2);
});

test('engine allocations match the planner constants (guard against drift)', () => {
  const sampleRate = 44100;
  const n = sampleRate * 20;
  const left = new Float32Array(n);
  const right = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const v = 0.3 * Math.sin(i * 0.05);
    left[i] = v + 0.1 * Math.sin(i * 0.021);
    right[i] = v - 0.1 * Math.sin(i * 0.021);
  }

  const RealFloat32Array = globalThis.Float32Array;
  let allocatedBytes = 0;
  const Counting = new Proxy(RealFloat32Array, {
    construct(target, args: unknown[]) {
      const instance = Reflect.construct(target, args) as Float32Array;
      // Only fresh allocations count; a view over an existing buffer adds no memory.
      if (!(args[0] instanceof ArrayBuffer)) allocatedBytes += instance.byteLength;
      return instance;
    },
  });
  globalThis.Float32Array = Counting;
  try {
    separateVocalsDsp({ left, right, sampleRate, channels: 2 }, { includeMusicStem: false });
  } finally {
    globalThis.Float32Array = RealFloat32Array;
  }

  const engineOwnBytesPerSample = allocatedBytes / n;
  const expected =
    AUDIO_ENGINE_BYTES.spectrogram + AUDIO_ENGINE_BYTES.floorBlocks + AUDIO_ENGINE_BYTES.synthesis;
  assert.equal(expected, 25);
  assert.ok(
    Math.abs(engineOwnBytesPerSample - expected) <= 3,
    `engine allocated ${engineOwnBytesPerSample.toFixed(2)} bytes/sample, planner assumes ${expected}`
  );
});

test('resolvePreferredExportMode defaults long eligible videos to Complete Video on desktop and In Parts on mobile', () => {
  const longClip = {
    fileSizeBytes: 600 * 1024 * 1024,
    durationSec: 1800, // 30 min
    width: 1920,
    height: 1080,
    deviceMemoryGb: 8,
    hardwareConcurrency: 8,
  };

  const desktopDefault = resolvePreferredExportMode({
    inspection: { ...longClip, isMobileDevice: false },
    isAudioOnly: false,
    singleFileRouteSupported: true,
    singleFileStorageEligible: true,
  });
  assert.equal(desktopDefault.defaultMode, 'direct');
  assert.equal(desktopDefault.usesStreamingSingleFile, true);

  const mobileShortEligible = resolvePreferredExportMode({
    inspection: {
      fileSizeBytes: 120 * 1024 * 1024, // 120 MB <= 180 MB mobile threshold
      durationSec: 420, // 7 min <= 10 min mobile threshold
      width: 1920,
      height: 1080,
      deviceMemoryGb: 4,
      hardwareConcurrency: 6,
      isMobileDevice: true,
    },
    isAudioOnly: false,
    singleFileRouteSupported: true,
    singleFileStorageEligible: true,
  });
  assert.equal(mobileShortEligible.defaultMode, 'direct');
  assert.equal(mobileShortEligible.usesStreamingSingleFile, true);

  const mobileOverThreshold = resolvePreferredExportMode({
    inspection: {
      fileSizeBytes: 210 * 1024 * 1024, // > 180 MB iOS Jetsam protection threshold
      durationSec: 360,
      width: 1920,
      height: 1080,
      deviceMemoryGb: 4,
      hardwareConcurrency: 6,
      isMobileDevice: true,
    },
    isAudioOnly: false,
    singleFileRouteSupported: true,
    singleFileStorageEligible: true,
  });
  assert.equal(mobileOverThreshold.defaultMode, 'split');

  const mobileDefault = resolvePreferredExportMode({
    inspection: { ...longClip, isMobileDevice: true },
    isAudioOnly: false,
    singleFileRouteSupported: true,
    singleFileStorageEligible: true,
  });
  assert.equal(mobileDefault.defaultMode, 'split');
  assert.equal(mobileDefault.usesStreamingSingleFile, true);

  const dolbyFallback = resolvePreferredExportMode({
    inspection: { ...longClip, isMobileDevice: false },
    isAudioOnly: false,
    singleFileRouteSupported: false,
    singleFileStorageEligible: true,
  });
  assert.equal(dolbyFallback.defaultMode, 'split');
  assert.equal(dolbyFallback.usesStreamingSingleFile, false);
});

