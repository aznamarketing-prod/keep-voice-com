/**
 * Pure TypeScript Browser Capacity Assessment
 * and Sequential Part-Splitting Planner.
 */

export type ProcessingMode = 'direct' | 'split';

export interface VideoInspection {
  fileSizeBytes: number;
  durationSec: number;
  width: number;
  height: number;
  isMobileDevice: boolean;
  deviceMemoryGb: number | null;
  hardwareConcurrency?: number | null;
}

/**
 * Bytes held per audio sample (per channel) while `separateVocalsDsp` runs in the worker.
 * These mirror the engine's allocations and must change together with it; the guard test in
 * videoPlanner.test.ts counts the engine's real allocations and fails when they drift.
 */
export const AUDIO_ENGINE_BYTES = {
  /** left + right Float32 input */
  input: 8,
  /** midRealFrames + midImagFrames: 2 x (1025 bins / 512 hop) x 4 bytes */
  spectrogram: 16,
  /** localFloorBlocks: 1025 bins / (512 hop x 8 frames) x 4 bytes */
  floorBlocks: 1,
  /** outVocals (normalised in place) + normWeight */
  synthesis: 8,
  /** 16-bit stereo WAV result */
  wavOutput: 4,
} as const;

export const AUDIO_ENGINE_BYTES_PER_SAMPLE =
  AUDIO_ENGINE_BYTES.input +
  AUDIO_ENGINE_BYTES.spectrogram +
  AUDIO_ENGINE_BYTES.floorBlocks +
  AUDIO_ENGINE_BYTES.synthesis +
  AUDIO_ENGINE_BYTES.wavOutput;

/** musicLeft + musicRight when the residual stem is requested */
export const MUSIC_STEM_EXTRA_BYTES_PER_SAMPLE = 8;
/** WAV held twice outside the worker (FFmpeg file system + decoded copy) */
const WAV_COPIES_BYTES_PER_SAMPLE = 8;
/** Mobile browsers end tabs well below desktop limits; never plan above this engine peak. */
export const MOBILE_PEAK_BUDGET_CAP_MB = 450;
const ENGINE_SAMPLE_RATE = 44100;
const BYTES_PER_MB = 1024 * 1024;

export function estimateAudioEnginePeakMb(
  durationSec: number,
  sampleRate: number = ENGINE_SAMPLE_RATE,
  includeMusicStem = false
): number {
  const samples = Math.max(0, durationSec) * sampleRate;
  const bytesPerSample =
    AUDIO_ENGINE_BYTES_PER_SAMPLE + (includeMusicStem ? MUSIC_STEM_EXTRA_BYTES_PER_SAMPLE : 0);
  return (samples * bytesPerSample) / BYTES_PER_MB;
}

export interface DeviceBudgetProfile {
  tierLabel: string;
  safeDirectMaxMb: number;
  safeDirectMaxMinutes: number;
  hardSinglePassCeilingMb: number;
  safePartMaxMb: number;
  safePartMaxSec: number;
}

export interface BrowserLimitAssessment {
  safeDirectMaxMb: number;
  safeDirectMaxMinutes: number;
  hardSinglePassCeilingMb: number;
  safePartMaxMb: number;
  safePartMaxSec: number;
  deviceTierLabel: string;
  estimatedBitrateMbps: number;
  /** Display figure: engine peak plus copies held outside the worker and fixed overhead */
  estimatedPeakRamMb: number;
  /** Engine-only peak, comparable with peakBudgetMb */
  estimatedEnginePeakMb: number;
  peakBudgetMb: number;
  /** True when one pass over the whole clip would exceed the device tier's engine budget */
  exceedsPeakBudget: boolean;
  recommendedMode: ProcessingMode;
  statusLabel: 'optimal' | 'caution' | 'exceeds-single-pass';
  summary: string;
}

export interface SplitPartPlan {
  partIndex: number; // 1-based
  totalParts: number;
  startSec: number;
  durationSec: number;
  estimatedPartRamMb: number;
}

export function getDeviceBudget(info: VideoInspection): DeviceBudgetProfile {
  const ram = info.deviceMemoryGb;
  const cores = typeof info.hardwareConcurrency === 'number' ? info.hardwareConcurrency : null;

  if (info.isMobileDevice) {
    const isConstrainedMobile =
      (ram !== null && ram <= 4) || (cores !== null && cores <= 4);
    const isHighSpecMobile =
      !isConstrainedMobile && ram !== null && ram >= 8 && (cores === null || cores >= 6);

    if (isConstrainedMobile) {
      return {
        tierLabel: `Mobile · Compact Spec${ram ? ` (${ram} GB RAM)` : ''}`,
        safeDirectMaxMb: 60,
        safeDirectMaxMinutes: 2.5,
        hardSinglePassCeilingMb: 180,
        safePartMaxMb: 55,
        safePartMaxSec: 120,
      };
    }

    if (isHighSpecMobile) {
      return {
        tierLabel: `Mobile · High Spec (${ram} GB RAM${cores ? `, ${cores} cores` : ''})`,
        safeDirectMaxMb: 110,
        safeDirectMaxMinutes: 4,
        hardSinglePassCeilingMb: 300,
        safePartMaxMb: 100,
        safePartMaxSec: 210,
      };
    }

    return {
      tierLabel: `Mobile${ram ? ` (${ram} GB RAM)` : ''}`,
      safeDirectMaxMb: 90,
      safeDirectMaxMinutes: 3.5,
      hardSinglePassCeilingMb: 250,
      safePartMaxMb: 80,
      safePartMaxSec: 180,
    };
  }

  const isConstrainedDesktop =
    (ram !== null && ram <= 4) || (cores !== null && cores <= 4);
  const isHighSpecDesktop =
    !isConstrainedDesktop &&
    ((ram !== null && ram >= 16) || (ram !== null && ram >= 8 && cores !== null && cores >= 8));

  if (isConstrainedDesktop) {
    return {
      tierLabel: `Desktop · Entry Spec${ram ? ` (${ram} GB RAM)` : ''}`,
      safeDirectMaxMb: 120,
      safeDirectMaxMinutes: 3.5,
      hardSinglePassCeilingMb: 320,
      safePartMaxMb: 100,
      safePartMaxSec: 180,
    };
  }

  if (isHighSpecDesktop) {
    return {
      tierLabel: `Desktop · High Spec (${ram} GB RAM${cores ? `, ${cores} cores` : ''})`,
      safeDirectMaxMb: 240,
      safeDirectMaxMinutes: 5.5,
      hardSinglePassCeilingMb: 600,
      safePartMaxMb: 200,
      safePartMaxSec: 270,
    };
  }

  return {
    tierLabel: `Desktop${ram ? ` (${ram} GB RAM)` : ''}`,
    safeDirectMaxMb: 160,
    safeDirectMaxMinutes: 4.5,
    hardSinglePassCeilingMb: 400,
    safePartMaxMb: 140,
    safePartMaxSec: 240,
  };
}

/** Engine peak this device tier may reach in one pass: the tier's 1.5x direct-duration boundary. */
export function getPeakBudgetMb(info: VideoInspection): number {
  const { safeDirectMaxMinutes } = getDeviceBudget(info);
  const tierBudget = estimateAudioEnginePeakMb(safeDirectMaxMinutes * 1.5 * 60);
  return Math.round(info.isMobileDevice ? Math.min(tierBudget, MOBILE_PEAK_BUDGET_CAP_MB) : tierBudget);
}

export function assessBrowserLimits(info: VideoInspection): BrowserLimitAssessment {
  const fileSizeMb = info.fileSizeBytes / BYTES_PER_MB;
  const durationMin = Math.max(0.05, info.durationSec / 60);
  const budget = getDeviceBudget(info);
  const {
    safeDirectMaxMb,
    safeDirectMaxMinutes,
    hardSinglePassCeilingMb,
    safePartMaxMb,
    safePartMaxSec,
    tierLabel,
  } = budget;

  const estimatedBitrateMbps =
    info.durationSec > 0.5 ? (info.fileSizeBytes * 8) / (info.durationSec * 1_000_000) : 4.0;

  // Engine against engine: both sides use the same bytes-per-sample model.
  const enginePeakMb = estimateAudioEnginePeakMb(info.durationSec);
  const peakBudgetMb = getPeakBudgetMb(info);
  const exceedsPeakBudget = enginePeakMb > peakBudgetMb;

  // Display estimate: the larger of the two phases plus fixed overhead. With WORKERFS the
  // input is not duplicated in memory; the remux output is.
  const wavCopiesMb =
    (Math.max(0, info.durationSec) * ENGINE_SAMPLE_RATE * WAV_COPIES_BYTES_PER_SAMPLE) / BYTES_PER_MB;
  const separationPhaseMb = enginePeakMb + wavCopiesMb;
  const remuxPhaseMb = wavCopiesMb + Math.min(fileSizeMb * 1.15, hardSinglePassCeilingMb);
  const estimatedPeakRamMb = Math.round(Math.max(separationPhaseMb, remuxPhaseMb) + 80);

  const shared = {
    safeDirectMaxMb,
    safeDirectMaxMinutes,
    hardSinglePassCeilingMb,
    safePartMaxMb,
    safePartMaxSec,
    deviceTierLabel: tierLabel,
    estimatedBitrateMbps: Number(estimatedBitrateMbps.toFixed(1)),
    estimatedPeakRamMb,
    estimatedEnginePeakMb: Math.round(enginePeakMb),
    peakBudgetMb,
    exceedsPeakBudget,
  };

  if (
    fileSizeMb <= safeDirectMaxMb &&
    durationMin <= safeDirectMaxMinutes &&
    !exceedsPeakBudget
  ) {
    return {
      ...shared,
      recommendedMode: 'direct',
      statusLabel: 'optimal',
      summary: `Within safe ${tierLabel} browser budget (${fileSizeMb.toFixed(1)} MB · ${durationMin.toFixed(1)} min). Lossless single-pass processing is optimal.`,
    };
  }

  if (
    fileSizeMb > hardSinglePassCeilingMb ||
    durationMin > safeDirectMaxMinutes * 1.5 ||
    exceedsPeakBudget
  ) {
    return {
      ...shared,
      recommendedMode: 'split',
      statusLabel: 'exceeds-single-pass',
      summary: `Exceeds safe single-pass RAM for ${tierLabel} (~${estimatedPeakRamMb} MB peak). Split into sequential parts to keep memory flat and auto-export each part straight to disk.`,
    };
  }

  // In the middle zone: keep video stream bit-for-bit lossless via sequential part splitting
  return {
    ...shared,
    recommendedMode: 'split',
    statusLabel: 'caution',
    summary: `Long or large clip (${fileSizeMb.toFixed(0)} MB · ${durationMin.toFixed(1)} min) for ${tierLabel}. Sequential part splitting preserves full original quality without risking out-of-memory crashes.`,
  };
}

export interface PreferredExportModeInput {
  inspection: VideoInspection;
  isAudioOnly: boolean;
  /** True when container/codec/HDR inspection passed Single-File streaming eligibility. */
  singleFileRouteSupported: boolean;
  /** True when OPFS quota / iOS caps allow Single-File streaming. */
  singleFileStorageEligible: boolean;
}

export interface PreferredExportModeDecision {
  /** 'direct' maps to Complete Video (1 File); 'split' maps to In Parts (Fast). */
  defaultMode: ProcessingMode;
  /** True when Complete Video (1 File) uses the two-pass streaming pipeline rather than single-pass FFmpeg. */
  usesStreamingSingleFile: boolean;
  reason: string;
}

/** Conservative mobile 1-shot default bounds to avoid silent iOS/WebKit Jetsam kills. */
export const MOBILE_DEFAULT_SINGLE_FILE_MAX_BYTES = 180 * 1024 * 1024;
export const MOBILE_DEFAULT_SINGLE_FILE_MAX_DURATION_SEC = 600;

/**
 * Selects the default export tab for a loaded file:
 * - Short clips & audio-only stay on fast direct processing ('direct').
 * - Long eligible videos default to 'Complete Video (1 File)' ('direct') on desktop,
 *   and on mobile/tablet up to 180 MB / 10 min; larger mobile clips auto-route to 'split'.
 * - Unsupported containers/Dolby Vision/low-quota devices auto-route to 'split'.
 */
export function resolvePreferredExportMode(
  input: PreferredExportModeInput
): PreferredExportModeDecision {
  const limit = assessBrowserLimits(input.inspection);
  const needsStreaming =
    !input.isAudioOnly &&
    (limit.exceedsPeakBudget || limit.statusLabel !== 'optimal');

  if (input.isAudioOnly || !needsStreaming) {
    return {
      defaultMode: 'direct',
      usesStreamingSingleFile: false,
      reason: 'Short clip fits cleanly in fast single-pass mode.',
    };
  }

  if (!input.singleFileRouteSupported || !input.singleFileStorageEligible) {
    return {
      defaultMode: 'split',
      usesStreamingSingleFile: false,
      reason:
        'Container/HDR requirements or browser storage headroom route safely to In Parts (Fast).',
    };
  }

  if (input.inspection.isMobileDevice) {
    const withinConservativeMobileDefault =
      input.inspection.fileSizeBytes <= MOBILE_DEFAULT_SINGLE_FILE_MAX_BYTES &&
      input.inspection.durationSec <= MOBILE_DEFAULT_SINGLE_FILE_MAX_DURATION_SEC;

    if (withinConservativeMobileDefault) {
      return {
        defaultMode: 'direct',
        usesStreamingSingleFile: true,
        reason:
          'Mobile clip within 180 MB / 10 min Jetsam-safe bounds starts in Complete Video (1 File); In Parts (Fast) stays one tap away.',
      };
    }

    return {
      defaultMode: 'split',
      usesStreamingSingleFile: true,
      reason:
        'Large mobile clips (> 180 MB or > 10 min) default to In Parts (Fast) upfront to avoid browser tab reloads.',
    };
  }

  return {
    defaultMode: 'direct',
    usesStreamingSingleFile: true,
    reason:
      'Long desktop videos default to Complete Video (1 File) via two-pass memory-safe streaming.',
  };
}

export function recommendMinimumPartCount(info: VideoInspection): number {
  const fileSizeMb = info.fileSizeBytes / (1024 * 1024);
  const { safePartMaxMb, safePartMaxSec } = getDeviceBudget(info);
  const bySize = Math.ceil(fileSizeMb / safePartMaxMb);
  const byDuration = Math.ceil(Math.max(0.5, info.durationSec) / safePartMaxSec);
  // Each part's engine peak must also stay inside the device tier's budget.
  const byEnginePeak = Math.ceil(
    estimateAudioEnginePeakMb(info.durationSec) / Math.max(1, getPeakBudgetMb(info))
  );
  return Math.max(1, bySize, byDuration, byEnginePeak);
}

/** Next part count after a memory failure: two more parts, never parts shorter than 30 seconds. */
export function nextPartCountAfterFailure(currentPartCount: number, durationSec: number): number {
  const current = Math.max(1, Math.round(currentPartCount));
  const cap = Math.max(1, Math.ceil(Math.max(0, durationSec) / 30));
  return Math.max(current, Math.min(current + 2, cap));
}

export function buildSplitPartPlan(
  totalDurationSec: number,
  partCount: number,
  fileSizeBytes: number
): SplitPartPlan[] {
  const safeTotal = Math.max(0.5, totalDurationSec);
  const safeCount = Math.max(1, Math.round(partCount));
  const exactPartSec = safeTotal / safeCount;
  const estPartFileMb = fileSizeBytes / (1024 * 1024) / safeCount;
  const estPartAudioMb =
    estimateAudioEnginePeakMb(exactPartSec) +
    (exactPartSec * ENGINE_SAMPLE_RATE * WAV_COPIES_BYTES_PER_SAMPLE) / BYTES_PER_MB;
  const estRam = Math.round(estPartFileMb + estPartAudioMb + 80);

  const plan: SplitPartPlan[] = [];
  for (let i = 0; i < safeCount; i++) {
    const startSec = i * exactPartSec;
    const dur = i === safeCount - 1 ? Math.max(0.1, safeTotal - startSec) : exactPartSec;
    plan.push({
      partIndex: i + 1,
      totalParts: safeCount,
      startSec: Number(startSec.toFixed(2)),
      durationSec: Number(dur.toFixed(2)),
      estimatedPartRamMb: estRam,
    });
  }
  return plan;
}

export function buildPartOutputFilename(
  originalName: string,
  partIndex: number,
  totalParts: number,
  extension = 'mp4'
): string {
  const trimmed = originalName.trim() || 'video';
  const lastDot = trimmed.lastIndexOf('.');
  const stem = lastDot > 0 ? trimmed.slice(0, lastDot) : trimmed;
  const cleanExt = extension.replace(/^\./, '') || 'mp4';
  const padWidth = String(totalParts).length >= 2 ? String(totalParts).length : 2;
  const pStr = String(partIndex).padStart(padWidth, '0');
  const tStr = String(totalParts).padStart(padWidth, '0');
  return `${stem}_part${pStr}_of_${tStr}_no_music.${cleanExt}`;
}

export interface BrowserMemoryAdviceInput {
  deviceMemoryGb: number | null;
  hardwareConcurrency: number | null;
  estimatedPeakRamMb: number;
  processingMode: ProcessingMode;
  jsHeapUsedMb?: number | null;
  jsHeapLimitMb?: number | null;
}

export interface BrowserMemoryAdvice {
  level: 'good' | 'advise-close-tabs';
  headline: string;
  message: string;
}

export function assessBrowserMemoryAndTabs(input: BrowserMemoryAdviceInput): BrowserMemoryAdvice {
  const lowDeviceRam = input.deviceMemoryGb !== null && input.deviceMemoryGb <= 4;
  const lowCores = input.hardwareConcurrency !== null && input.hardwareConcurrency <= 4;
  const highJobRam = input.processingMode !== 'split' && input.estimatedPeakRamMb >= 520;
  const tightJsHeap =
    typeof input.jsHeapUsedMb === 'number' &&
    typeof input.jsHeapLimitMb === 'number' &&
    input.jsHeapLimitMb > 0 &&
    input.jsHeapUsedMb / input.jsHeapLimitMb >= 0.65;

  if (lowDeviceRam || highJobRam || tightJsHeap || (lowCores && input.estimatedPeakRamMb >= 200)) {
    const reasons: string[] = [];
    if (lowDeviceRam) reasons.push(`${input.deviceMemoryGb} GB reported device RAM`);
    if (highJobRam) reasons.push(`~${input.estimatedPeakRamMb} MB single-pass estimate`);
    if (tightJsHeap) reasons.push('elevated browser heap usage');
    const detail = reasons.length > 0 ? ` (${reasons.join(', ')})` : '';

    return {
      level: 'advise-close-tabs',
      headline: 'Tip: Close heavy background tabs for smoother processing',
      message: `Processing now runs in background Web Workers so this tab stays responsive, but heavy open tabs still compete for shared RAM & CPU${detail}. Closing extra tabs or using Split Parts avoids browser memory limits.`,
    };
  }

  return {
    level: 'good',
    headline: 'Background Web Worker Active · UI stays responsive',
    message:
      'Vocal separation & FFmpeg run off the main thread. Other open tabs do not freeze this page, though closing heavy media/AI tabs frees extra RAM for 150 MB+ videos.',
  };
}

export interface TimeEstimateInput {
  durationSec: number;
  width: number;
  height: number;
  processingMode: ProcessingMode;
  useCustomModel: boolean;
  isMobileDevice: boolean;
  deviceMemoryGb: number | null;
  hardwareConcurrency: number | null;
  percent: number;
  elapsedMs: number;
}

export function formatFriendlyMinutesLeft(secondsLeft: number): string {
  if (!Number.isFinite(secondsLeft) || secondsLeft <= 0) {
    return 'Almost done';
  }
  if (secondsLeft < 60) {
    return 'Less than 1 min left';
  }
  const totalMinutes = Math.max(1, Math.round(secondsLeft / 60));
  if (totalMinutes < 60) {
    return `About ${totalMinutes} min left`;
  }
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return mins > 0 ? `About ${hours} hr ${mins} min left` : `About ${hours} hr left`;
}

export function estimateProcessingRemainingLabel(input: TimeEstimateInput): string {
  const safeDuration = Math.max(1, input.durationSec || 5);
  const cores = typeof input.hardwareConcurrency === 'number' && input.hardwareConcurrency > 0
    ? input.hardwareConcurrency
    : 4;
  const ram = input.deviceMemoryGb ?? 8;

  // Baseline seconds per minute of video based on CPU/RAM tier and mode
  let secPerVideoSec = input.useCustomModel ? 0.95 : 0.28;
  if (input.isMobileDevice) {
    secPerVideoSec *= 1.55;
  } else if (cores >= 8 && ram >= 8) {
    secPerVideoSec *= 0.72;
  } else if (cores <= 4 || ram <= 4) {
    secPerVideoSec *= 1.35;
  }

  const baselineTotalSec = Math.max(4, safeDuration * secPerVideoSec + 3);
  const clampedPct = Math.max(0, Math.min(99, input.percent));
  const baselineRemainingSec = baselineTotalSec * (1 - clampedPct / 100);

  // Blend in real elapsed throughput once meaningful progress (> 12% and > 2s) is observed
  if (clampedPct >= 12 && input.elapsedMs >= 2000) {
    const elapsedSec = input.elapsedMs / 1000;
    const liveRemainingSec = (elapsedSec / clampedPct) * (100 - clampedPct);
    const liveWeight = Math.min(0.85, (clampedPct - 10) / 55);
    const blended = liveWeight * liveRemainingSec + (1 - liveWeight) * baselineRemainingSec;
    return formatFriendlyMinutesLeft(blended);
  }

  return formatFriendlyMinutesLeft(baselineRemainingSec);
}


