import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cpu,
  Download,
  FileAudio,
  FolderOpen,
  Gamepad2,
  Info,
  Laptop,
  Layers,
  Loader2,
  Lock,
  Play,
  RotateCcw,
  ShieldCheck,
  Sliders,
  Sparkles,
  Upload,
} from 'lucide-react';
import {
  type PartExportPayload,
  type PipelineOutput,
  type PipelineProgress,
  type SeparationEngineMode,
} from '../audio/ffmpegPipeline';
import {
  collectPreflightAlerts,
  diagnoseProcessingError,
  formatFailureDiagnostics,
  validateSelectedFile,
  type DiagnosedError,
  type FileValidationResult,
  type RecoveryActionId,
} from '../audio/preflightChecks';
import {
  assessBrowserLimits,
  assessBrowserMemoryAndTabs,
  buildSplitPartPlan,
  estimateProcessingRemainingLabel,
  nextPartCountAfterFailure,
  recommendMinimumPartCount,
  type ProcessingMode,
  type VideoInspection,
} from '../audio/videoPlanner';
import {
  PRESET_BALANCED,
  PRESET_MAX_REMOVAL,
  PRESET_NOISE_CLEANUP,
  type CleanupMode,
  type SoundProfile,
} from '../audio/vocalSeparator';
import { PricingSection, renderBidiText } from './PricingSection';
import { isAudioOnlyFile } from '../audio/ffmpegPipeline';
import { resolvePreferredExportMode } from '../audio/videoPlanner';
import type { MediaRemuxInspection } from '../audio/mediabunnyRemuxEngine';
import {
  evaluateSingleFileStorageEligibility,
  isOpfsSupported,
  isSaveFilePickerSupported,
  pickSingleFileSaveDestination,
  removeOpfsJobDir,
  sweepOrphanedOpfsJobs,
} from '../storage/opfsJobStore';
import { buildCleanOutputName, formatBytes, formatDuration } from '../audio/wavCodec';
import {
  ensureFolderWritePermission,
  isFolderPickerSupported,
  triggerBrowserDownload,
  writeExportToFolder,
} from '../storage/folderExport';
import { appendFailureDiagnostic, saveCachedModel, type CachedOnnxModel } from '../storage/localVault';
import { LOCALE_REGISTRY, type SiteLocale } from '../content/pricing';
import { STUDIO_WORKSPACE_BY_LOCALE } from '../content/studioWorkspace';
import {
  getPathForRoute,
  USE_CASE_ORDER,
  USE_CASE_PAGES,
  type AppRouteId,
} from '../content/useCases';
import { LAST_UPDATED_LABEL } from '../seo/routeSeo';
import { ExtensionHeroPromoBanner } from './ExtensionStoreBadges';
import { HeroTryYourOwnCard } from './HeroTryYourOwnCard';
import { OfflineTrustPanel } from './OfflineTrustPanel';
import { ShareButton } from './ShareButton';
import { WaitingMiniGame } from './WaitingMiniGame';
import { WaveformCompare } from './WaveformCompare';

const inspectVideoFileMetadata = async (...args: Parameters<typeof import('../audio/ffmpegPipeline').inspectVideoFileMetadata>) => (await import('../audio/ffmpegPipeline')).inspectVideoFileMetadata(...args);
const runOfflineRemovalPipeline = async (...args: Parameters<typeof import('../audio/ffmpegPipeline').runOfflineRemovalPipeline>) => (await import('../audio/ffmpegPipeline')).runOfflineRemovalPipeline(...args);
const terminateActiveFfmpegWorker = async (...args: Parameters<typeof import('../audio/ffmpegPipeline').terminateActiveFfmpegWorker>) => (await import('../audio/ffmpegPipeline')).terminateActiveFfmpegWorker(...args);
const inspectMediaInRemuxWorker = async (...args: Parameters<typeof import('../audio/mediabunnyRemuxClient').inspectMediaInRemuxWorker>) => (await import('../audio/mediabunnyRemuxClient')).inspectMediaInRemuxWorker(...args);
const runSingleFileStreamingPipeline = async (...args: Parameters<typeof import('../audio/singleFilePipeline').runSingleFileStreamingPipeline>) => (await import('../audio/singleFilePipeline')).runSingleFileStreamingPipeline(...args);
const detectDeviceContext = async () => (await import('../audio/singleFilePipeline')).detectDeviceContext();
const checkSpleeterModelsCached = async () => (await import('../audio/spleeterModelCache')).checkSpleeterModelsCached();
const terminateSpleeterWorker = async () => (await import('../audio/spleeterSeparator')).terminateSpleeterWorker();

export interface StudioViewProps {
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  cachedModels: CachedOnnxModel[];
  onModelsChanged: () => Promise<void>;
  outputFolderHandle: FileSystemDirectoryHandle | null;
  outputFolderName: string | null;
  autoExportEnabled: boolean;
  folderPickerNotice: string | null;
  isOnline: boolean;
  onPickOutputFolder: () => Promise<void>;
  onClearOutputFolder: () => void;
  onToggleAutoExport: (enabled: boolean) => void;
  onOpenDesktopPro?: () => void;
  onNavigate?: (route: AppRouteId) => void;
  initialPreset?: 'max' | 'balanced' | 'noise';
  embeddedWorkspaceOnly?: boolean;
  onFileActiveChange?: (active: boolean) => void;
  locale?: SiteLocale;
}

type StemPreviewMode = 'clean' | 'original';
type PresetMode = 'max' | 'balanced' | 'noise' | 'custom';

const HOME_FAQS: Array<{ question: string; answer: string }> = [
  {
    question: 'Is keep-voice.com safe for private videos and confidential conversations?',
    answer:
      'Yes. Unlike cloud audio tools that upload your recordings to remote servers, keep-voice.com processes video and audio files locally on your own computer or phone. Zero media files are uploaded—so private family clips, children’s videos, client calls, interviews, and confidential conversations stay on your device (see our Privacy Policy for Cloudflare website hosting details). You can even turn off Wi-Fi after opening the page and it still works.',
  },
  {
    question: 'Can I remove background music from a video and keep the voice clear?',
    answer:
      'Yes. Drop any MP4, MOV, MKV, or audio file into keep-voice.com. It strips out background music while keeping human speech smooth and returns your finished video ready to watch.',
  },
  {
    question: 'Do I need to create an account or worry about watermarks?',
    answer:
      'No. No account or sign-up is needed, and free browser exports have zero watermarks and zero cloud queues.',
  },
  {
    question: 'Will voices sound robotic or cut off between sentences?',
    answer:
      'No. Voices are preserved with smooth transitions across quiet syllables and pauses, and audio stays locked to every video frame so lip sync never drifts. Drop a short clip above to preview your own voice side by side in seconds.',
  },
  {
    question: 'Does it keep my original 4K or HD video sharpness?',
    answer:
      'Yes. In Standard browser mode and in the Mac & Windows desktop app, the original video picture is copied directly without re-compression—only the sound track is replaced.',
  },
  {
    question: 'What if I have a long lecture or a whole folder of videos?',
    answer:
      'In the browser, large videos safely split into automatic parts so your browser stays fast. For long videos in one lossless file and multi-file batch queues, download our free, open-source Mac (.dmg) & Windows (.exe) desktop app (GPL-3.0-or-later, zero keys or trial limits; 16 GB RAM recommended for videos over ~1 hour).',
  },
];

export const StudioView: React.FC<StudioViewProps> = ({
  fileInputRef,
  cachedModels,
  onModelsChanged,
  outputFolderHandle,
  outputFolderName,
  autoExportEnabled,
  folderPickerNotice,
  isOnline,
  onPickOutputFolder,
  onClearOutputFolder,
  onToggleAutoExport,
  onOpenDesktopPro,
  onNavigate,
  initialPreset = 'max',
  embeddedWorkspaceOnly = false,
  onFileActiveChange,
  locale = 'en',
}) => {
  const ws = STUDIO_WORKSPACE_BY_LOCALE[locale];
  const isRtl = LOCALE_REGISTRY.find((item) => item.locale === locale)?.dir === 'rtl';
  const [folderSupported, setFolderSupported] = useState(false);
  useEffect(() => {
    setFolderSupported(isFolderPickerSupported());
  }, []);

  const initialPresetConfig =
    initialPreset === 'noise'
      ? PRESET_NOISE_CLEANUP
      : initialPreset === 'balanced'
        ? PRESET_BALANCED
        : PRESET_MAX_REMOVAL;

  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sourceUrl, setSourceUrl] = useState<string | null>(null);
  const [videoMeta, setVideoMeta] = useState<{
    durationSec: number;
    width: number;
    height: number;
    checked: boolean;
  }>({ durationSec: 0, width: 1280, height: 720, checked: false });
  const [fileWarning, setFileWarning] = useState<FileValidationResult['warning'] | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const [processingMode, setProcessingMode] = useState<ProcessingMode>('direct');
  const [partCount, setPartCount] = useState<number>(1);

  const [engineMode, setEngineMode] = useState<SeparationEngineMode>('dsp');
  const [spleeterPostDenoise, setSpleeterPostDenoise] = useState<boolean>(false);
  const [spleeterCached, setSpleeterCached] = useState<boolean>(false);
  const [selectedModelId, setSelectedModelId] = useState<string>('');

  const [presetMode, setPresetMode] = useState<PresetMode>(initialPreset);
  const [cleanupMode, setCleanupMode] = useState<CleanupMode>(
    initialPresetConfig.cleanupMode ?? 'music'
  );
  const [suppressionStrength, setSuppressionStrength] = useState<number>(
    initialPresetConfig.suppressionStrength
  );
  const [voiceClarity, setVoiceClarity] = useState<number>(initialPresetConfig.voiceClarity);
  const [parallelMusicRemoval, setParallelMusicRemoval] = useState<number>(
    initialPresetConfig.parallelMusicRemoval
  );
  const [noiseGate, setNoiseGate] = useState<number>(initialPresetConfig.noiseGate);
  const [soundProfile, setSoundProfile] = useState<SoundProfile>('voice');

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showTechnicalDetails, setShowTechnicalDetails] = useState(false);
  const [showMiniGame, setShowMiniGame] = useState(false);
  const handleRouteAnchor =
    (target: AppRouteId) => (e: React.MouseEvent<HTMLAnchorElement>) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      if (!onNavigate) return;
      e.preventDefault();
      onNavigate(target);
    };

  const [isProcessing, setIsProcessing] = useState(false);
  const [isSwitchingMode, setIsSwitchingMode] = useState(false);
  const [slowRunElapsedSec, setSlowRunElapsedSec] = useState(0);
  const [progress, setProgress] = useState<PipelineProgress | null>(null);
  const [exportedPartNames, setExportedPartNames] = useState<string[]>([]);
  const [logs, setLogs] = useState<string[]>([]);
  const [diagnosedError, setDiagnosedError] = useState<DiagnosedError | null>(null);

  const [result, setResult] = useState<PipelineOutput | null>(null);
  const [cleanUrl, setCleanUrl] = useState<string | null>(null);
  const [vocalsWavUrl, setVocalsWavUrl] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState<StemPreviewMode>('clean');
  const [exportDeliveryNote, setExportDeliveryNote] = useState<string | null>(null);
  const [mediaInspection, setMediaInspection] = useState<MediaRemuxInspection | null>(null);
  const [singleFileEligibility, setSingleFileEligibility] = useState<{
    supported: boolean;
    fallbackReason: string | null;
    fat32Warning: boolean;
  }>({ supported: true, fallbackReason: null, fat32Warning: false });
  const [retainedOpfsJobId, setRetainedOpfsJobId] = useState<string | null>(null);
  const [resultBytesWritten, setResultBytesWritten] = useState<number>(0);

  const onnxInputRef = useRef<HTMLInputElement | null>(null);
  const processStartMsRef = useRef<number>(0);
  const abortControllerRef = useRef<AbortController | null>(null);
  const activeRunPromiseRef = useRef<Promise<void> | null>(null);

  useEffect(() => {
    void sweepOrphanedOpfsJobs();
  }, []);

  useEffect(() => {
    if (!isProcessing) {
      setSlowRunElapsedSec(0);
      return;
    }
    const startedAt = processStartMsRef.current || Date.now();
    const timerId = window.setInterval(() => {
      setSlowRunElapsedSec(Math.floor((Date.now() - startedAt) / 1000));
    }, 1000);
    return () => window.clearInterval(timerId);
  }, [isProcessing]);

  useEffect(() => {
    onFileActiveChange?.(Boolean(sourceFile || result));
  }, [sourceFile, result, onFileActiveChange]);

  useEffect(() => {
    if (cachedModels.length > 0 && !selectedModelId) {
      setSelectedModelId(cachedModels[0]!.id);
    }
  }, [cachedModels, selectedModelId]);

  useEffect(() => {
    if (!sourceFile && engineMode !== 'spleeter') return;
    let cancelled = false;
    void checkSpleeterModelsCached()
      .then((status) => {
        if (!cancelled) setSpleeterCached(status.cached);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [sourceFile, engineMode]);

  function revokeMediaUrls() {
    if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    if (cleanUrl) URL.revokeObjectURL(cleanUrl);
    if (vocalsWavUrl) URL.revokeObjectURL(vocalsWavUrl);
  }

  useEffect(() => {
    return () => {
      if (sourceUrl) URL.revokeObjectURL(sourceUrl);
      if (cleanUrl) URL.revokeObjectURL(cleanUrl);
      if (vocalsWavUrl) URL.revokeObjectURL(vocalsWavUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const inspection: VideoInspection | null = useMemo(() => {
    if (!sourceFile) return null;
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
    return {
      fileSizeBytes: sourceFile.size,
      durationSec: videoMeta.durationSec || 5,
      width: videoMeta.width,
      height: videoMeta.height,
      isMobileDevice,
      deviceMemoryGb,
      hardwareConcurrency,
    };
  }, [sourceFile, videoMeta]);

  const limitAssessment = useMemo(
    () => (inspection ? assessBrowserLimits(inspection) : null),
    [inspection]
  );

  const minPartCount = useMemo(() => {
    if (!inspection) return 1;
    const recommended = recommendMinimumPartCount(inspection);
    if (inspection.durationSec > 270 || (processingMode === 'split' && inspection.durationSec >= 2)) {
      return Math.max(2, recommended);
    }
    return recommended;
  }, [inspection, processingMode]);

  const effectivePartCount = Math.max(minPartCount, partCount);

  const isAudioInput = Boolean(sourceFile && isAudioOnlyFile(sourceFile.name, sourceFile.type));
  const needsStreamingForCompleteFile = Boolean(
    !isAudioInput &&
      limitAssessment &&
      (limitAssessment.exceedsPeakBudget || limitAssessment.statusLabel !== 'optimal')
  );
  const canUseStreamingSingleFile =
    !isAudioInput && singleFileEligibility.supported;

  // Complete Video (1 File) is blocked ONLY when both single-pass FFmpeg AND two-pass streaming are unavailable
  const singlePassBlocked = Boolean(
    limitAssessment?.exceedsPeakBudget && !canUseStreamingSingleFile
  );
  useEffect(() => {
    if (singlePassBlocked && processingMode !== 'split') {
      setProcessingMode('split');
    }
  }, [singlePassBlocked, processingMode]);

  const splitPlan = useMemo(() => {
    if (!inspection) return [];
    return buildSplitPartPlan(
      inspection.durationSec,
      effectivePartCount,
      inspection.fileSizeBytes
    );
  }, [inspection, effectivePartCount]);

  const memoryAdvice = useMemo(() => {
    if (!inspection || !limitAssessment) return null;
    const perfMem =
      typeof performance !== 'undefined' && 'memory' in performance
        ? (performance as unknown as {
            memory?: { usedJSHeapSize?: number; jsHeapSizeLimit?: number };
          }).memory
        : undefined;
    const jsHeapUsedMb = perfMem?.usedJSHeapSize ? perfMem.usedJSHeapSize / (1024 * 1024) : null;
    const jsHeapLimitMb = perfMem?.jsHeapSizeLimit ? perfMem.jsHeapSizeLimit / (1024 * 1024) : null;
    const hardwareConcurrency =
      typeof navigator !== 'undefined' && typeof navigator.hardwareConcurrency === 'number'
        ? navigator.hardwareConcurrency
        : null;

    return assessBrowserMemoryAndTabs({
      deviceMemoryGb: inspection.deviceMemoryGb,
      hardwareConcurrency,
      estimatedPeakRamMb: limitAssessment.estimatedPeakRamMb,
      processingMode,
      jsHeapUsedMb,
      jsHeapLimitMb,
    });
  }, [inspection, limitAssessment, processingMode]);

  const activeOnnxModel = useMemo(
    () =>
      engineMode === 'onnx'
        ? cachedModels.find((m) => m.id === selectedModelId) ?? null
        : null,
    [engineMode, cachedModels, selectedModelId]
  );

  const preflightAlerts = useMemo(() => {
    if (!sourceFile) return [];
    return collectPreflightAlerts({
      processingMode,
      partCount: effectivePartCount,
      engineMode,
      hasSelectedOnnxModel: Boolean(activeOnnxModel),
      autoExportEnabled,
      hasOutputFolder: Boolean(outputFolderHandle),
      folderSupported,
      metadataDurationSec: videoMeta.durationSec,
      metadataChecked: videoMeta.checked,
      limitAssessment,
      fileWarning,
      singleFileStreamingSupported: canUseStreamingSingleFile,
      singleFileFallbackReason:
        needsStreamingForCompleteFile ? singleFileEligibility.fallbackReason : null,
      fat32Warning: singleFileEligibility.fat32Warning,
    });
  }, [
    sourceFile,
    processingMode,
    effectivePartCount,
    engineMode,
    activeOnnxModel,
    autoExportEnabled,
    outputFolderHandle,
    folderSupported,
    videoMeta.durationSec,
    videoMeta.checked,
    limitAssessment,
    fileWarning,
    canUseStreamingSingleFile,
    needsStreamingForCompleteFile,
    singleFileEligibility,
  ]);

  const applyPreset = (mode: 'max' | 'balanced' | 'noise') => {
    setPresetMode(mode);
    const p =
      mode === 'noise'
        ? PRESET_NOISE_CLEANUP
        : mode === 'balanced'
          ? PRESET_BALANCED
          : PRESET_MAX_REMOVAL;
    setCleanupMode(p.cleanupMode ?? 'music');
    setSuppressionStrength(p.suppressionStrength);
    setVoiceClarity(p.voiceClarity);
    setParallelMusicRemoval(p.parallelMusicRemoval);
    setNoiseGate(p.noiseGate);
  };

  const handleRecoveryAction = (actionId: RecoveryActionId) => {
    setDiagnosedError(null);
    switch (actionId) {
      case 'switch-to-split':
        setProcessingMode('split');
        if (inspection) {
          setPartCount(Math.max(2, recommendMinimumPartCount(inspection)));
        }
        break;
      case 'increase-parts':
        setProcessingMode('split');
        if (inspection) {
          setPartCount(nextPartCountAfterFailure(effectivePartCount, inspection.durationSec));
        }
        break;
      case 'switch-to-builtin':
        setEngineMode('dsp');
        break;
      case 'pick-folder':
        void onPickOutputFolder();
        break;
      case 'use-downloads':
        onClearOutputFolder();
        break;
      case 'import-onnx':
        setEngineMode('onnx');
        onnxInputRef.current?.click();
        break;
    }
  };

  const handleSelectFile = async (file: File) => {
    const check = validateSelectedFile({
      name: file.name,
      size: file.size,
      type: file.type,
    });
    if (!check.valid && check.error) {
      setDiagnosedError({
        title: check.error.title,
        explanation: check.error.explanation,
        steps: check.error.steps,
        rawDetails: `Selected file "${file.name}" (${file.size} bytes, type: "${file.type || 'unknown'}")`,
      });
      return;
    }

    if (retainedOpfsJobId) {
      void removeOpfsJobDir(retainedOpfsJobId);
      setRetainedOpfsJobId(null);
    }
    revokeMediaUrls();
    setSourceFile(file);
    setSourceUrl(URL.createObjectURL(file));
    setVideoMeta({ durationSec: 0, width: 1280, height: 720, checked: false });
    setFileWarning(check.warning ?? null);
    setCleanUrl(null);
    setVocalsWavUrl(null);
    setResult(null);
    setResultBytesWritten(0);
    setProgress(null);
    setExportedPartNames([]);
    setLogs([]);
    setDiagnosedError(null);
    setShowTechnicalDetails(false);
    setExportDeliveryNote(null);
    setPreviewMode('original');
    setMediaInspection(null);
    setSingleFileEligibility({ supported: true, fallbackReason: null, fat32Warning: false });

    const meta = await inspectVideoFileMetadata(file);
    setVideoMeta({ ...meta, checked: true });

    const deviceCtx = await detectDeviceContext();
    const isAudio = isAudioOnlyFile(file.name, file.type);
    let routeSupported = !isAudio;
    let routeFallbackReason: string | null = null;
    let storageEligible = !isAudio;
    let fat32Warning = false;
    let resolvedDurationSec = meta.durationSec;
    let resolvedWidth = meta.width;
    let resolvedHeight = meta.height;

    if (!isAudio) {
      const dot = file.name.lastIndexOf('.');
      const sourceExt = dot > 0 ? file.name.slice(dot + 1).toLowerCase() : undefined;
      try {
        const remuxInsp = await inspectMediaInRemuxWorker(file, {
          ...(sourceExt ? { sourceExtension: sourceExt } : {}),
        });
        setMediaInspection(remuxInsp);
        if (resolvedDurationSec <= 0 && remuxInsp.videoDurationSec > 0) {
          resolvedDurationSec = remuxInsp.videoDurationSec;
          resolvedWidth = remuxInsp.codedWidth || resolvedWidth;
          resolvedHeight = remuxInsp.codedHeight || resolvedHeight;
          setVideoMeta({
            durationSec: resolvedDurationSec,
            width: resolvedWidth,
            height: resolvedHeight,
            checked: true,
          });
        }
        if (remuxInsp.routeDecision.mode !== 'single-file') {
          routeSupported = false;
          routeFallbackReason = remuxInsp.routeDecision.reason;
        }
      } catch {
        routeSupported = false;
        routeFallbackReason =
          'Container header could not be pre-inspected for streaming; routing safely to In Parts (Fast).';
      }

      let quotaUsage: number | null = null;
      let quotaTotal: number | null = null;
      if (typeof navigator !== 'undefined' && typeof navigator.storage?.estimate === 'function') {
        const est = await navigator.storage.estimate().catch(() => null);
        if (est) {
          quotaUsage = typeof est.usage === 'number' ? est.usage : null;
          quotaTotal = typeof est.quota === 'number' ? est.quota : null;
        }
      }
      const quotaCheck = evaluateSingleFileStorageEligibility({
        fileSizeBytes: file.size,
        durationSec: resolvedDurationSec || 5,
        isMobileDevice: deviceCtx.isMobileDevice,
        isIosDevice: deviceCtx.isIosDevice,
        hasDirectDiskHandle: isSaveFilePickerSupported(),
        usageBytes: quotaUsage,
        quotaBytes: quotaTotal,
        opfsSupported: isOpfsSupported(),
      });
      storageEligible = quotaCheck.eligible;
      fat32Warning = quotaCheck.fat32Warning;
      if (!quotaCheck.eligible && !routeFallbackReason) {
        routeFallbackReason = quotaCheck.reason ?? null;
      }
    }

    const insp: VideoInspection = {
      fileSizeBytes: file.size,
      durationSec: resolvedDurationSec || 5,
      width: resolvedWidth,
      height: resolvedHeight,
      isMobileDevice: deviceCtx.isMobileDevice,
      deviceMemoryGb: deviceCtx.deviceMemoryGb,
      hardwareConcurrency: deviceCtx.hardwareConcurrency,
    };

    setSingleFileEligibility({
      supported: routeSupported && storageEligible,
      fallbackReason: routeFallbackReason,
      fat32Warning,
    });

    const preferred = resolvePreferredExportMode({
      inspection: insp,
      isAudioOnly: isAudio,
      singleFileRouteSupported: routeSupported,
      singleFileStorageEligible: storageEligible,
    });
    setProcessingMode(preferred.defaultMode);
    setPartCount(recommendMinimumPartCount(insp));
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void handleSelectFile(file);
    }
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (isProcessing) return;
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void handleSelectFile(file);
    }
  };

  const handleImportOnnxModel = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const MAX_ONNX_MODEL_BYTES = 512 * 1024 * 1024;
      if (!file.name.toLowerCase().endsWith('.onnx') || file.size <= 0) {
        setDiagnosedError({
          title: 'Invalid AI model file',
          explanation: 'Custom models must be valid .onnx files stored on your device.',
          steps: ['Choose a non-empty .onnx vocal separation model file.'],
          rawDetails: `File: ${file.name} (${file.size} bytes)`,
        });
        return;
      }
      if (file.size > MAX_ONNX_MODEL_BYTES) {
        setDiagnosedError({
          title: 'AI model file is too large for browser memory',
          explanation:
            'Custom browser .onnx models are capped at 512 MiB to prevent browser tab out-of-memory crashes.',
          steps: ['Choose a smaller .onnx model (under 512 MiB) or use Built-in Audio Cleaning.'],
          rawDetails: `File: ${file.name} (${file.size} bytes > ${MAX_ONNX_MODEL_BYTES} bytes)`,
        });
        return;
      }
      const buffer = await file.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      const id = `onnx_${Date.now()}_${file.name}`;
      await saveCachedModel({
        id,
        name: file.name,
        sizeBytes: file.size,
        addedAt: Date.now(),
        bytes,
      });
      await onModelsChanged();
      setSelectedModelId(id);
      setEngineMode('onnx');
      setDiagnosedError(null);
    } catch (err) {
      setDiagnosedError({
        title: 'Could not save that AI model locally',
        explanation: 'Your browser storage may be full or restricted in this window.',
        steps: ['Free up browser storage space or switch back to Built-in Audio Cleaning.'],
        rawDetails: err instanceof Error ? err.message : String(err),
        action: { id: 'switch-to-builtin', label: 'Use Built-in Cleaning' },
      });
    }
  };

  const deliverExportBlob = async (
    filename: string,
    blob: Blob,
    forceExport: boolean
  ): Promise<{ savedName: string; deliveryMethod: 'folder' | 'auto-download' | 'manual' }> => {
    if (!autoExportEnabled && !forceExport) {
      return { savedName: filename, deliveryMethod: 'manual' };
    }
    if (outputFolderHandle) {
      try {
        const savedName = await writeExportToFolder(outputFolderHandle, filename, blob);
        return { savedName, deliveryMethod: 'folder' };
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        setLogs((prev) => [
          ...prev.slice(-179),
          `[export] Folder write failed (${msg}); falling back to browser Downloads.`,
        ]);
        triggerBrowserDownload(blob, filename);
        return { savedName: filename, deliveryMethod: 'auto-download' };
      }
    }
    triggerBrowserDownload(blob, filename);
    return { savedName: filename, deliveryMethod: 'auto-download' };
  };

  const executePipelineRun = async (overrides?: {
    engineMode?: SeparationEngineMode;
    onnxModel?: CachedOnnxModel | null;
  }) => {
    if (!sourceFile || isProcessing) return;
    if (singlePassBlocked && processingMode !== 'split') {
      setProcessingMode('split');
      return;
    }
    setDiagnosedError(null);
    setShowTechnicalDetails(false);

    if (outputFolderHandle && (autoExportEnabled || processingMode === 'split')) {
      const perm = await ensureFolderWritePermission(outputFolderHandle);
      if (!perm.granted) {
        setDiagnosedError(
          diagnoseProcessingError(
            new Error(perm.message ?? 'NotAllowedError: Output folder permission denied'),
            {
              processingMode,
              isOffline: !isOnline,
              hasOutputFolder: true,
            }
          )
        );
        return;
      }
    }

    const effectiveEngineMode = overrides?.engineMode ?? engineMode;
    const effectiveOnnxModel =
      overrides && 'onnxModel' in overrides ? overrides.onnxModel : activeOnnxModel;

    const useStreamingSingleFile =
      processingMode === 'direct' && needsStreamingForCompleteFile && canUseStreamingSingleFile;

    // On Chromium, prompt upfront for the destination handle during the user Start gesture
    // while deferring createWritable() inside Pass 2 so Pass 1 failure leaves zero .crswap files.
    let saveFileHandle: FileSystemFileHandle | null = null;
    if (useStreamingSingleFile && isSaveFilePickerSupported()) {
      const targetContainer =
        mediaInspection?.routeDecision.mode === 'single-file'
          ? mediaInspection.routeDecision.outputContainer
          : 'mp4';
      const suggestedName = buildCleanOutputName(sourceFile.name, targetContainer);
      const pickerRes = await pickSingleFileSaveDestination(suggestedName, targetContainer);
      if (pickerRes.status === 'cancelled') {
        return;
      }
      saveFileHandle = pickerRes.handle;
    }

    if (retainedOpfsJobId) {
      void removeOpfsJobDir(retainedOpfsJobId);
      setRetainedOpfsJobId(null);
    }

    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    processStartMsRef.current = Date.now();
    setIsProcessing(true);
    setExportDeliveryNote(null);
    setExportedPartNames([]);
    setLogs([]);

    const splitState: { deliveryMethod: 'folder' | 'auto-download' | 'manual' } = {
      deliveryMethod: 'auto-download',
    };

    try {
      let output: PipelineOutput;
      let streamedToUserHandle = false;
      let outputOpfsJobId: string | null = null;
      let bytesWritten = 0;

      if (useStreamingSingleFile) {
        try {
          const singleOut = await runSingleFileStreamingPipeline({
            file: sourceFile,
            knownDurationSec: videoMeta.durationSec,
            knownWidth: videoMeta.width,
            knownHeight: videoMeta.height,
            engineMode: effectiveEngineMode,
            suppressionStrength,
            voiceClarity,
            parallelMusicRemoval,
            noiseGate,
            soundProfile,
            cleanupMode,
            postDenoise: spleeterPostDenoise,
            onnxModel: effectiveOnnxModel
              ? {
                  id: effectiveOnnxModel.id,
                  name: effectiveOnnxModel.name,
                  bytes: effectiveOnnxModel.bytes,
                }
              : null,
            saveFileHandle,
            signal: abortController.signal,
            preInspected: mediaInspection,
            onProgress: (p) => setProgress(p),
            onLog: (line) => setLogs((prev) => [...prev.slice(-180), line]),
          });
          output = singleOut;
          streamedToUserHandle = singleOut.streamedToUserHandle;
          outputOpfsJobId = singleOut.opfsJobId ?? null;
          bytesWritten = singleOut.bytesWritten;
        } catch (singleErr) {
          if (
            singleErr instanceof Error &&
            (singleErr.name === 'SingleFileFallbackError' ||
              (singleErr as { code?: string }).code === 'SINGLE_FILE_FALLBACK')
          ) {
            const fallbackMsg = singleErr.message;
            setLogs((prev) => [...prev.slice(-180), `[auto-route] ${fallbackMsg}`]);
            setSingleFileEligibility((prev) => ({
              ...prev,
              supported: false,
              fallbackReason: fallbackMsg,
            }));
            setProcessingMode('split');
            output = await runOfflineRemovalPipeline({
              file: sourceFile,
              processingMode: 'split',
              partCount: effectivePartCount,
              knownDurationSec: videoMeta.durationSec,
              knownWidth: videoMeta.width,
              knownHeight: videoMeta.height,
              engineMode: effectiveEngineMode,
              suppressionStrength,
              voiceClarity,
              parallelMusicRemoval,
              noiseGate,
              soundProfile,
              cleanupMode,
              postDenoise: spleeterPostDenoise,
              signal: abortController.signal,
              onnxModel: effectiveOnnxModel
                ? {
                    id: effectiveOnnxModel.id,
                    name: effectiveOnnxModel.name,
                    bytes: effectiveOnnxModel.bytes,
                  }
                : null,
              onProgress: (p) => setProgress(p),
              onLog: (line) => setLogs((prev) => [...prev.slice(-180), line]),
              onPartCompleted: async (part: PartExportPayload) => {
                const delivered = await deliverExportBlob(part.outputFileName, part.videoBlob, true);
                splitState.deliveryMethod = delivered.deliveryMethod;
                setExportedPartNames((prev) => [...prev, delivered.savedName]);
              },
            });
          } else {
            throw singleErr;
          }
        }
      } else {
        output = await runOfflineRemovalPipeline({
          file: sourceFile,
          processingMode,
          partCount: effectivePartCount,
          knownDurationSec: videoMeta.durationSec,
          knownWidth: videoMeta.width,
          knownHeight: videoMeta.height,
          engineMode: effectiveEngineMode,
          suppressionStrength,
          voiceClarity,
          parallelMusicRemoval,
          noiseGate,
          soundProfile,
          cleanupMode,
          postDenoise: spleeterPostDenoise,
          signal: abortController.signal,
          onnxModel: effectiveOnnxModel
            ? {
                id: effectiveOnnxModel.id,
                name: effectiveOnnxModel.name,
                bytes: effectiveOnnxModel.bytes,
              }
            : null,
          onProgress: (p) => setProgress(p),
          onLog: (line) => setLogs((prev) => [...prev.slice(-180), line]),
          onPartCompleted: async (part: PartExportPayload) => {
            const delivered = await deliverExportBlob(part.outputFileName, part.videoBlob, true);
            splitState.deliveryMethod = delivered.deliveryMethod;
            setExportedPartNames((prev) => [...prev, delivered.savedName]);
          },
        });
      }

      if (effectiveEngineMode === 'spleeter') {
        setSpleeterCached(true);
      }

      if (cleanUrl) URL.revokeObjectURL(cleanUrl);
      if (vocalsWavUrl) URL.revokeObjectURL(vocalsWavUrl);

      setCleanUrl(streamedToUserHandle ? null : URL.createObjectURL(output.videoBlob));
      setVocalsWavUrl(
        output.vocalsWavBlob.size > 0 ? URL.createObjectURL(output.vocalsWavBlob) : null
      );
      setResult(output);
      setResultBytesWritten(bytesWritten || output.videoBlob.size);
      setRetainedOpfsJobId(outputOpfsJobId);
      setPreviewMode(streamedToUserHandle ? 'original' : 'clean');

      if (output.remuxStrategy === 'split-parts') {
        const partPhrase =
          output.partsExported === 1 ? '1 part' : `all ${output.partsExported} parts`;
        setExportDeliveryNote(
          splitState.deliveryMethod === 'folder'
            ? `Saved ${partPhrase} into "${outputFolderName}"`
            : `Saved ${partPhrase} to your Downloads folder`
        );
      } else if (streamedToUserHandle) {
        setExportDeliveryNote(`Saved complete video directly as "${output.outputFileName}"`);
      } else if (outputOpfsJobId) {
        const url = URL.createObjectURL(output.videoBlob);
        setCleanUrl(url);
        if (autoExportEnabled) {
          triggerDownload(url, output.outputFileName);
        }
        setExportDeliveryNote(
          `Complete video ready (${output.outputFileName}) — click Clear Finished File after downloading to free browser storage`
        );
      } else {
        const delivered = await deliverExportBlob(output.outputFileName, output.videoBlob, false);
        setExportDeliveryNote(
          delivered.deliveryMethod === 'folder'
            ? `Saved to "${outputFolderName}/${delivered.savedName}"`
            : delivered.deliveryMethod === 'auto-download'
              ? `Saved "${delivered.savedName}" to your Downloads folder`
              : 'Clean video ready — click Download below to save it'
        );
      }
    } catch (err) {
      if (
        (err instanceof DOMException && err.name === 'AbortError') ||
        abortController.signal.aborted
      ) {
        setProgress(null);
        setLogs((prev) => [...prev.slice(-180), '[canceled] Stopped by user; scratch storage cleaned.']);
        return;
      }

      const diagnostics =
        inspection && limitAssessment
          ? formatFailureDiagnostics({
              estimatedEnginePeakMb:
                processingMode === 'split'
                  ? limitAssessment.estimatedEnginePeakMb / effectivePartCount
                  : limitAssessment.estimatedEnginePeakMb,
              peakBudgetMb: limitAssessment.peakBudgetMb,
              deviceTierLabel: limitAssessment.deviceTierLabel,
              processingMode,
              partCount: processingMode === 'split' ? effectivePartCount : 1,
              durationSec: inspection.durationSec,
              userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
            })
          : null;
      if (diagnostics) {
        appendFailureDiagnostic(`${new Date().toISOString()} ${diagnostics}`);
        setLogs((prev) => [...prev.slice(-180), diagnostics]);
      }
      setDiagnosedError(
        diagnoseProcessingError(err, {
          processingMode,
          isOffline: !isOnline,
          hasOutputFolder: Boolean(outputFolderHandle),
          ...(diagnostics ? { diagnostics } : {}),
        })
      );
    } finally {
      abortControllerRef.current = null;
      setIsProcessing(false);
    }
  };

  const handleCancelProcessing = () => {
    abortControllerRef.current?.abort();
    void terminateSpleeterWorker().catch(() => undefined);
  };

  const handleSwitchToInParts = async () => {
    if (isSwitchingMode) return;
    setIsSwitchingMode(true);
    try {
      abortControllerRef.current?.abort();
      await terminateSpleeterWorker().catch(() => undefined);
      if (activeRunPromiseRef.current) {
        await activeRunPromiseRef.current.catch(() => undefined);
      }
      await terminateActiveFfmpegWorker((msg) =>
        setLogs((prev) => [...prev.slice(-180), `[switch] ${msg}`])
      );
      await sweepOrphanedOpfsJobs().catch(() => undefined);
      setProcessingMode('split');
      if (inspection) {
        setPartCount(Math.max(2, recommendMinimumPartCount(inspection)));
      }
      setProgress(null);
      setSlowRunElapsedSec(0);
      await new Promise((resolve) => setTimeout(resolve, 250));
    } finally {
      setIsSwitchingMode(false);
    }
  };

  const handleClearRetainedOpfsFile = async () => {
    if (cleanUrl) {
      URL.revokeObjectURL(cleanUrl);
      setCleanUrl(null);
    }
    if (retainedOpfsJobId) {
      await removeOpfsJobDir(retainedOpfsJobId);
      setRetainedOpfsJobId(null);
      setExportDeliveryNote('Cleared temporary browser copy.');
    }
  };

  const handleProcessVideo = async () => {
    const runPromise = executePipelineRun();
    activeRunPromiseRef.current = runPromise;
    try {
      await runPromise;
    } finally {
      activeRunPromiseRef.current = null;
    }
  };

  const handleReset = () => {
    if (retainedOpfsJobId) {
      void removeOpfsJobDir(retainedOpfsJobId);
      setRetainedOpfsJobId(null);
    }
    revokeMediaUrls();
    setSourceFile(null);
    setSourceUrl(null);
    setVideoMeta({ durationSec: 0, width: 1280, height: 720, checked: false });
    setFileWarning(null);
    setCleanUrl(null);
    setVocalsWavUrl(null);
    setResult(null);
    setResultBytesWritten(0);
    setProgress(null);
    setExportedPartNames([]);
    setLogs([]);
    setDiagnosedError(null);
    setShowTechnicalDetails(false);
    setExportDeliveryNote(null);
    setMediaInspection(null);
    setSingleFileEligibility({ supported: true, fallbackReason: null, fat32Warning: false });
  };

  const triggerDownload = (url: string, filename: string) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const activeVideoSrc =
    previewMode === 'clean' && cleanUrl
      ? cleanUrl
      : previewMode === 'original' && sourceUrl
        ? sourceUrl
        : cleanUrl || sourceUrl;

  const isAudioOnlyOutput =
    result?.remuxStrategy === 'audio-wav-only' ||
    Boolean(sourceFile && isAudioOnlyFile(sourceFile.name, sourceFile.type));

  const showSlowOneShotSuggestion = Boolean(
    isProcessing &&
      processingMode === 'direct' &&
      !isAudioInput &&
      slowRunElapsedSec >= 25 &&
      (progress?.percent ?? 0) < 65 &&
      !isSwitchingMode
  );
  const currentPercent = progress ? progress.percent : result ? 100 : 0;

  const renderErrorCard = (errInfo: DiagnosedError) => (
    <div
      role="alert"
      className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-start space-y-2.5"
    >
      <div className="flex items-start gap-2.5">
        <AlertTriangle className="mt-0.5 h-4 w-4 text-rose-600 shrink-0" aria-hidden="true" />
        <div className="space-y-1 min-w-0">
          <h4 className="text-xs font-semibold text-rose-900">{errInfo.title}</h4>
          <p className="text-xs text-rose-800 leading-relaxed">{errInfo.explanation}</p>
        </div>
      </div>

      {errInfo.steps.length > 0 && (
        <ul className="space-y-1 ps-6 text-xs text-rose-900 list-disc">
          {errInfo.steps.map((step, i) => (
            <li key={i} className="leading-relaxed">
              {step}
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-wrap items-center gap-2 pt-1 ps-6">
        {errInfo.action && (
          <button
            type="button"
            onClick={() => handleRecoveryAction(errInfo.action!.id)}
            className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 min-h-[34px]"
          >
            {errInfo.action.label}
          </button>
        )}
        <button
          type="button"
          onClick={() => setShowTechnicalDetails((v) => !v)}
          className="text-xs text-rose-700 hover:text-rose-900 py-1.5 px-1"
        >
          {showTechnicalDetails ? 'Hide details' : 'Show details'}
        </button>
      </div>

      {showTechnicalDetails && (
        <div className="mt-2 rounded-lg border border-rose-200 bg-white p-2.5 text-[11px] text-slate-700 font-mono-tabular whitespace-pre-wrap max-h-40 overflow-auto">
          {errInfo.rawDetails}
          {logs.length > 0 ? `\n\n${logs.slice(-20).join('\n')}` : ''}
        </div>
      )}
    </div>
  );

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      lang={locale}
      className={embeddedWorkspaceOnly ? 'space-y-6' : 'space-y-14 md:space-y-20 pb-8'}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="video/*,audio/*,.mp4,.mkv,.mov,.avi,.webm,.mp3,.wav,.m4a,.aac,.ogg,.flac"
        onChange={handleFileInputChange}
        className="sr-only"
        aria-label={
          cleanupMode === 'noise'
            ? 'Choose video or audio file to remove background noise and wind'
            : 'Choose video or audio file to remove background music'
        }
      />
      <input
        ref={onnxInputRef}
        type="file"
        accept=".onnx"
        onChange={handleImportOnnxModel}
        className="sr-only"
        aria-label="Import custom AI model file"
      />

      {/* =====================================================================
          EMBEDDED DROPZONE VIEW (e.g. /voice-cleanup operational studio)
      ===================================================================== */}
      {embeddedWorkspaceOnly && !sourceFile && !result && (
        <div
          id="noise-cleanup-studio"
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`space-y-4 rounded-2xl transition-colors ${
            isDragging ? 'ring-2 ring-dashed ring-teal-600 p-2 -m-2 bg-teal-50/60' : ''
          }`}
        >
          <HeroTryYourOwnCard
            labels={{
              kicker: 'LIVE BROWSER NOISE & WIND CLEANER · ZERO UPLOAD',
              headline:
                'Drop any noisy video or audio recording to strip wind, hum, and background music right here.',
              dropTitle: 'Drop a noisy video or MP3 / WAV here',
              dropSubtitle: 'MP4 · MOV · MKV · MP3 · WAV · M4A · Pre-set to Noise & Wind Cleanup',
              actionLabel: 'Choose File to Clean Noise',
              steps: [
                { num: '01', label: 'Drop noisy clip' },
                { num: '02', label: 'Cut wind & noise' },
                { num: '03', label: 'Save clean voice' },
              ],
              privacyFooter: '0 bytes uploaded · Runs 100% locally in your browser',
              caption: 'Works offline · Pre-tuned for windstorm, fan hum & café background noise',
            }}
            onChooseFile={() => fileInputRef.current?.click()}
            onDropFile={(dropped) => {
              void handleSelectFile(dropped);
            }}
          />
          {diagnosedError && renderErrorCard(diagnosedError)}
        </div>
      )}

      {/* =====================================================================
          LANDING & DROPZONE VIEW (When no video is active yet)
      ===================================================================== */}
      {!embeddedWorkspaceOnly && !sourceFile && !result && (
        <>
          {/* 1. Bright Editorial 2-Column Hero + Dark Interactive Live Demo Card */}
          <section
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center rounded-2xl transition-colors pt-2 ${
              isDragging
                ? 'bg-teal-50/70 ring-2 ring-dashed ring-teal-600 p-6 -m-6'
                : ''
            }`}
          >
            <div className="lg:col-span-6 space-y-6">
              <div className="space-y-4">
                <p className="text-xs font-semibold tracking-wide text-teal-700">
                  {renderBidiText(ws.heroKicker, isRtl)}
                </p>
                <h1
                  className={`font-display font-extrabold ltr:tracking-tight rtl:tracking-normal text-slate-900 ${
                    locale === 'ur' || locale === 'ar' || locale === 'fa'
                      ? 'leading-[1.38]'
                      : locale === 'bn'
                        ? 'leading-[1.35]'
                        : 'leading-[1.08]'
                  }`}
                  style={{ fontSize: 'clamp(2.2rem, 4.3vw, 3.5rem)', textWrap: 'balance' }}
                >
                  {ws.heroHeadlineStart}{' '}
                  <span className="text-teal-700">{ws.heroHeadlineAccent}</span>
                </h1>
                <p className="text-base md:text-lg text-slate-600 leading-relaxed max-w-xl">
                  {renderBidiText(ws.heroSubheadline, isRtl)}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 min-h-[48px] whitespace-normal sm:whitespace-nowrap text-center leading-relaxed"
                >
                  <Upload className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{ws.chooseVideoButton}</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenDesktopPro}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 hover:border-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 min-h-[48px] whitespace-normal sm:whitespace-nowrap text-center leading-relaxed"
                >
                  <Laptop className="h-4 w-4 text-teal-700 shrink-0" aria-hidden="true" />
                  <span>{renderBidiText(ws.desktopAppButton, isRtl)}</span>
                </button>

                <ShareButton locale={locale} route="studio" variant="inline" />
              </div>

              <div className="space-y-2 pt-1">
                <p className="text-xs text-slate-500">
                  {renderBidiText(ws.supportedFormatsLine, isRtl)}
                </p>
                {folderSupported && (
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <FolderOpen className="h-3.5 w-3.5 text-teal-700 shrink-0" aria-hidden="true" />
                    <span>
                      {renderBidiText(
                        ws.saveLocationLabel.replace(
                          '{folder}',
                          outputFolderName ?? ws.downloadsFolderLabel
                        ),
                        isRtl
                      )}
                    </span>
                    <button
                      type="button"
                      onClick={() => void onPickOutputFolder()}
                      className="font-semibold text-teal-700 hover:text-teal-800 underline underline-offset-2"
                    >
                      {outputFolderName ? ws.changeFolderButton : ws.chooseFolderButton}
                    </button>
                  </div>
                )}
              </div>

              <ExtensionHeroPromoBanner
                locale={locale}
                extensionHref={getPathForRoute('extension')}
                onNavigateExtension={handleRouteAnchor('extension')}
              />

              {diagnosedError && <div className="pt-2">{renderErrorCard(diagnosedError)}</div>}
            </div>

            <div className="lg:col-span-6">
              <HeroTryYourOwnCard
                dir={isRtl ? 'rtl' : 'ltr'}
                {...(locale !== 'en'
                  ? {
                      labels: {
                        kicker: ws.heroKicker,
                        headline: `${ws.heroHeadlineStart} ${ws.heroHeadlineAccent}`,
                        dropTitle: ws.chooseVideoButton,
                        dropSubtitle: 'MP4 · MOV · MKV · WEBM · MP3 · WAV',
                        actionLabel: ws.chooseVideoButton,
                        steps: [
                          { num: '01', label: ws.steps.readSound },
                          { num: '02', label: ws.steps.removeMusic },
                          { num: '03', label: ws.steps.saveVideo },
                        ],
                        privacyFooter: ws.privateOfflineTag,
                        caption: ws.supportedFormatsLine,
                      },
                    }
                  : {})}
                onChooseFile={() => fileInputRef.current?.click()}
                onDropFile={(dropped) => {
                  void handleSelectFile(dropped);
                }}
              />
            </div>
          </section>

          {/* 1B. Near-Hero Verify Offline / Airplane Mode & Desktop App Panel */}
          <OfflineTrustPanel
            locale={locale}
            onOpenDesktopApp={() => onOpenDesktopPro?.()}
          />

          {/* 2. Clean Guarantee Ribbon */}
          <section
            aria-label="Key guarantees"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 border-y border-slate-200 py-5"
          >
            {[
              'Private videos · 0 uploads',
              'Finished MP4 kept sharp',
              'No sign-up or watermark',
              'Mac & Windows app ready',
              '100% free & open source',
            ].map((item) => (
              <div
                key={item}
                className="flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-800"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-teal-50 text-teal-700 shrink-0">
                  <Check className="h-3 w-3" aria-hidden="true" />
                </span>
                <span>{item}</span>
              </div>
            ))}
          </section>

          {/* 2B. Zero-Cloud Privacy & Confidential Conversations USP Section (GEO Passage Ready) */}
          <section
            id="privacy-guarantee"
            aria-labelledby="zero-cloud-privacy-heading"
            className="rounded-2xl border border-teal-200/80 bg-gradient-to-br from-teal-50/60 via-white to-slate-50/70 p-6 md:p-9 space-y-7"
          >
            <div className="max-w-3xl space-y-3">
              <p className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-teal-800">
                <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>ZERO-CLOUD PRIVACY · PRIVATE VIDEOS &amp; CONVERSATIONS</span>
              </p>
              <h2
                id="zero-cloud-privacy-heading"
                className="font-display text-2xl md:text-3xl font-bold ltr:tracking-tight rtl:tracking-normal text-slate-900 leading-snug"
                style={{ textWrap: 'balance' }}
              >
                Can you clean private videos and confidential conversations without uploading them?
              </h2>
              <p className="text-sm md:text-base text-slate-700 leading-relaxed">
                Yes. <strong>keep-voice.com</strong> processes every MP4, MOV, MKV, and audio file
                100% locally in your browser or native Mac and Windows app with{' '}
                <strong>0 bytes uploaded</strong> to any remote cloud server. Private family
                recordings, confidential interviews, client meetings, and study circles never leave
                your device—even with Wi-Fi turned off.
              </p>
              <p className="inline-flex items-center gap-2 pt-1 text-xs font-medium text-teal-800">
                <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>No cloud retention · No AI training on your files · Zero account logs</span>
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2">
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Private Family &amp; Kids Videos
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Clean loud background songs from children’s moments and home footage without ever
                  uploading kids’ faces or voices to an unknown cloud service.{' '}
                  <a
                    href={getPathForRoute('families')}
                    onClick={handleRouteAnchor('families')}
                    className="font-semibold text-teal-700 hover:text-teal-900 underline underline-offset-2"
                  >
                    For families
                  </a>
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2">
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Confidential Conversations
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Isolate speech in private voice memos, coaching calls, legal/HR interviews, and
                  journalism sources locally for accurate transcripts.{' '}
                  <a
                    href={getPathForRoute('language-transcription')}
                    onClick={handleRouteAnchor('language-transcription')}
                    className="font-semibold text-teal-700 hover:text-teal-900 underline underline-offset-2"
                  >
                    Transcripts &amp; interviews
                  </a>
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2">
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Private Study Circles
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Keep women-only classes, religious lectures, and private community recordings
                  strictly on your own laptop with zero external copies.{' '}
                  <a
                    href={getPathForRoute('religious-education')}
                    onClick={handleRouteAnchor('religious-education')}
                    className="font-semibold text-teal-700 hover:text-teal-900 underline underline-offset-2"
                  >
                    Religious education
                  </a>
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2">
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Schools &amp; Data Minimization
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Video and audio files are processed locally without cloud uploads, helping align
                  with school data-minimization rules (check your IT policy as needed).{' '}
                  <a
                    href={getPathForRoute('education')}
                    onClick={handleRouteAnchor('education')}
                    className="font-semibold text-teal-700 hover:text-teal-900 underline underline-offset-2"
                  >
                    For teachers
                  </a>{' '}
                  ·{' '}
                  <a
                    href={getPathForRoute('de')}
                    hrefLang="de"
                    onClick={handleRouteAnchor('de')}
                    className="font-semibold text-teal-700 hover:text-teal-900 underline underline-offset-2"
                  >
                    Deutsch
                  </a>
                </p>
              </div>
            </div>
          </section>

          {/* 3. How It Works: Visual Track Split + 3 Plain-Language Steps */}
          <section aria-labelledby="how-it-works-heading" className="space-y-8">
            <div className="mx-auto max-w-2xl text-center space-y-2.5">
              <p className="text-xs font-semibold text-teal-700">Simple &amp; Private</p>
              <h2
                id="how-it-works-heading"
                className="font-display text-2xl md:text-3xl font-bold tracking-tight text-slate-900"
              >
                How keep-voice.com cleans your video on your own device
              </h2>
              <p className="text-sm md:text-base text-slate-600 leading-relaxed">
                No cloud queue, no re-attaching audio in a complicated editor. Drop your video in,
                get your clean video right back.
              </p>
            </div>

            {/* Crisp Editorial Diagram */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 md:p-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2.5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Input · Original Video
                  </span>
                  <div className="flex h-12 items-center gap-[3px]" aria-hidden="true">
                    {[38, 62, 85, 54, 72, 92, 66, 48, 78, 90, 58, 44, 82, 68, 52, 74, 42, 64].map(
                      (h, i) => (
                        <div
                          key={i}
                          className="flex-1 rounded-full bg-slate-400/75"
                          style={{ height: `${h}%` }}
                        />
                      )
                    )}
                  </div>
                  <p className="text-xs text-slate-600">Voice mixed with distracting background music</p>
                </div>

                <div className="flex flex-col items-center justify-center text-center gap-2 py-2">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0F172A] shadow-md">
                    <img
                      src="/icon.svg"
                      alt="keep-voice.com"
                      className="h-9 w-9 rounded-lg"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <p className="text-xs font-bold text-slate-900">On-Device Voice Cleaner</p>
                  <p className="text-[11px] text-slate-500">
                    Runs locally · Video picture copied untouched
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-3.5 space-y-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-teal-800">
                      Voice — Kept Clean
                    </span>
                    <div className="flex h-8 items-center gap-[3px]" aria-hidden="true">
                      {[14, 52, 88, 64, 22, 14, 48, 86, 72, 18, 12, 62, 92, 58, 16, 44, 76, 20].map(
                        (h, i) => (
                          <div
                            key={i}
                            className="flex-1 rounded-full bg-teal-600"
                            style={{ height: `${h}%` }}
                          />
                        )
                      )}
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white/80 p-3 flex items-center justify-between text-xs text-slate-500">
                    <span className="font-medium">Background Music</span>
                    <span className="line-through text-slate-400">Removed</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 3 Numbered Steps */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  num: '1',
                  title: 'Choose your video or audio',
                  body: 'Pick any MP4, MOV, MKV, or audio file from your computer. Short clips run straight in your browser; long videos work seamlessly in the desktop app.',
                },
                {
                  num: '2',
                  title: 'Remove the background music',
                  body: 'Processing runs privately on your own hardware with a calm minute countdown—keeping voices smooth and lip-synced.',
                },
                {
                  num: '3',
                  title: 'Save your clean video',
                  body: 'Listen side-by-side right away and save your finished MP4 (with original picture sharpness) or standalone clean voice WAV.',
                },
              ].map((step) => (
                <div
                  key={step.num}
                  className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-teal-700 text-sm font-bold text-white">
                    {step.num}
                  </div>
                  <h3 className="font-display text-base font-bold text-slate-900">{step.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{step.body}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 4. Focused 6-Card Use-Case Grid (3x2 Symmetrical, 100% Crawlable Anchor Links) */}
          <section aria-labelledby="studio-use-cases-heading" className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="space-y-1.5 max-w-2xl">
                <p className="text-xs font-semibold text-teal-700">Who Uses keep-voice.com</p>
                <h2
                  id="studio-use-cases-heading"
                  className="font-display text-2xl md:text-3xl font-bold tracking-tight text-slate-900"
                >
                  Built for families, educators, hearing clarity, and creators
                </h2>
              </div>
              <a
                href={getPathForRoute('keep-voice')}
                onClick={handleRouteAnchor('keep-voice')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-800 whitespace-nowrap"
              >
                Remove music, keep voice guide
                <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {USE_CASE_ORDER.map((id) => {
                const item = USE_CASE_PAGES[id]!;
                return (
                  <a
                    key={id}
                    href={getPathForRoute(id)}
                    onClick={handleRouteAnchor(id)}
                    className="group text-start rounded-2xl border border-slate-200 bg-white overflow-hidden transition-all hover:border-teal-600/50 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 flex flex-col"
                  >
                    <div className="aspect-[16/9] w-full overflow-hidden bg-[#0F172A] border-b border-slate-200">
                      <img
                        src={item.illustrationSrc}
                        alt={item.illustrationAlt}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                      <div className="space-y-1.5">
                        <h3 className="font-display text-base font-bold text-slate-900 group-hover:text-teal-700 transition-colors">
                          {item.navLabel}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                          {item.cardSummary}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700">
                        Explore page
                        <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                      </span>
                    </div>
                  </a>
                );
              })}
            </div>
          </section>

          {/* 5. Voice Cleanup (Product B) + Desktop App Highlight Banner */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Mac & Windows Desktop App Card */}
            <div className="lg:col-span-7 rounded-2xl bg-[#0F172A] p-6 md:p-8 text-white flex flex-col justify-between gap-6">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-teal-400">
                  <Laptop className="h-4 w-4" aria-hidden="true" />
                  <span>Mac &amp; Windows Desktop App · Free &amp; Open Source</span>
                </div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-white">
                  Long lectures, 4K videos, or whole folders? Run it locally at full speed.
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Our lightweight Mac &amp; Windows app installs in seconds (no 1.5 GB model bloat),
                  supports drag-and-drop batch queues with automatic{' '}
                  <span className="font-mono-tabular text-teal-300">01_</span> numbering, and lets
                  you switch between Balanced and Max Power speed. Every feature is unlocked out of
                  the box—zero license keys, zero trial caps, and zero network calls after install.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {onOpenDesktopPro && (
                  <button
                    type="button"
                    onClick={onOpenDesktopPro}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-500 px-4 sm:px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-teal-400 transition-colors min-h-[44px] max-w-full text-center"
                  >
                    <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                    Download Mac &amp; Windows App
                  </button>
                )}
                <a
                  href={getPathForRoute('mac')}
                  onClick={handleRouteAnchor('mac')}
                  className="inline-flex items-center justify-center rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-xs font-semibold text-white hover:bg-white/10 min-h-[44px] whitespace-nowrap"
                >
                  Mac Details
                </a>
                <a
                  href={getPathForRoute('windows')}
                  onClick={handleRouteAnchor('windows')}
                  className="inline-flex items-center justify-center rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-xs font-semibold text-white hover:bg-white/10 min-h-[44px] whitespace-nowrap"
                >
                  Windows Details
                </a>
              </div>
            </div>

            {/* Product B: Voice Cleanup Pro Card */}
            <div className="lg:col-span-5 rounded-2xl border border-teal-200 bg-teal-50/55 p-6 md:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-teal-800">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>Voice Cleanup · Steady Noise, Hum &amp; Wind</span>
                </div>
                <h2 className="font-display text-xl md:text-2xl font-bold tracking-tight text-slate-900">
                  Need to remove background hum, wind, or steady noise from private recordings?
                </h2>
                <p className="text-sm text-slate-700 leading-relaxed">
                  Clean noisy interviews, confidential Zoom recordings, and outdoor clips completely
                  offline—an unlimited, zero-cloud alternative to cloud voice enhancers with no
                  monthly fees.
                </p>
              </div>
              <a
                href={getPathForRoute('voice-cleanup')}
                onClick={handleRouteAnchor('voice-cleanup')}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-teal-700/30 bg-white px-5 py-3 text-sm font-semibold text-teal-800 hover:bg-teal-700 hover:text-white transition-colors min-h-[44px] w-full sm:w-auto self-start"
              >
                Explore Voice Cleanup
                <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              </a>
            </div>
          </section>

          {/* 5b. Transparent One-Time Pricing Cards */}
          <PricingSection
            locale={locale}
            onPrimaryStudioAction={() => fileInputRef.current?.click()}
            onOpenDesktopApp={() => onOpenDesktopPro?.()}
          />

          {/* 6. Honest Comparison Table (Why keep-voice.com beats cloud subscriptions) */}
          <section aria-labelledby="compare-heading" className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="max-w-2xl space-y-2">
                <p className="text-xs font-semibold text-teal-700">Simple &amp; Transparent</p>
                <h2
                  id="compare-heading"
                  className="font-display text-2xl md:text-3xl font-bold tracking-tight text-slate-900"
                >
                  How keep-voice.com compares to cloud upload tools
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Unlike cloud websites that require uploading private files and charge monthly
                  subscriptions, keep-voice.com runs 100% locally on your browser, Mac, or Windows
                  PC and returns a sharp MP4 video directly.
                </p>
              </div>
              <span className="text-xs font-medium text-slate-500">{LAST_UPDATED_LABEL}</span>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white max-w-full">
              <div className="overflow-x-auto">
                <table className="w-full table-fixed sm:table-auto text-xs sm:text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50">
                      <th className="py-2.5 px-2.5 sm:py-3.5 sm:px-5 text-start font-semibold text-slate-700 w-[26%] sm:w-1/4 break-words">
                        What Matters
                      </th>
                      <th className="py-2.5 px-2.5 sm:py-3.5 sm:px-5 text-start font-bold text-teal-800 bg-teal-50/70 w-[37%] sm:w-[37.5%] break-words">
                        keep-voice.com
                      </th>
                      <th className="py-2.5 px-2.5 sm:py-3.5 sm:px-5 text-start font-semibold text-slate-600 w-[37%] sm:w-[37.5%] break-words">
                        Cloud Upload Sites
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    <tr>
                      <td className="py-3 px-2.5 sm:py-4 sm:px-5 font-semibold text-slate-900 align-top break-words">
                        Private Videos &amp; Conversations
                      </td>
                      <td className="py-3 px-2.5 sm:py-4 sm:px-5 bg-teal-50/35 text-slate-800 font-medium align-top break-words">
                        0 media bytes uploaded—runs locally, even with Wi-Fi turned off
                      </td>
                      <td className="py-3 px-2.5 sm:py-4 sm:px-5 text-slate-600 align-top break-words">
                        Raw videos uploaded to remote cloud servers (stored up to 24h+)
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 px-2.5 sm:py-4 sm:px-5 font-semibold text-slate-900 align-top break-words">
                        Returned File
                      </td>
                      <td className="py-3 px-2.5 sm:py-4 sm:px-5 bg-teal-50/35 text-slate-800 font-medium align-top break-words">
                        Finished MP4 video (original 4K/1080p picture sharp) + clean WAV
                      </td>
                      <td className="py-3 px-2.5 sm:py-4 sm:px-5 text-slate-600 align-top break-words">
                        Often audio-only stems or 720p watermarked video
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 px-2.5 sm:py-4 sm:px-5 font-semibold text-slate-900 align-top break-words">
                        Free Experience
                      </td>
                      <td className="py-3 px-2.5 sm:py-4 sm:px-5 bg-teal-50/35 text-slate-800 font-medium align-top break-words">
                        Free in browser · No account · No watermark
                      </td>
                      <td className="py-3 px-2.5 sm:py-4 sm:px-5 text-slate-600 align-top break-words">
                        Sign-up wall to download, 4–10 min caps, or watermarks
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 px-2.5 sm:py-4 sm:px-5 font-semibold text-slate-900 align-top break-words">
                        Desktop &amp; Price
                      </td>
                      <td className="py-3 px-2.5 sm:py-4 sm:px-5 bg-teal-50/35 text-slate-800 font-medium align-top break-words">
                        Mac (.dmg) &amp; Windows (.exe) ready now · FREE &amp; open source (GPL-3.0-or-later)
                      </td>
                      <td className="py-3 px-2.5 sm:py-4 sm:px-5 text-slate-600 align-top break-words">
                        $10–$24/month subscriptions · Windows often “coming soon”
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* 7. SSR-Visible Home FAQ Accordion (100% Crawlable Without JS) */}
          <section aria-labelledby="home-faq-title" className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4 space-y-2">
              <p className="text-xs font-semibold text-teal-700">Frequently Asked Questions</p>
              <h2
                id="home-faq-title"
                className="font-display text-2xl font-bold tracking-tight text-slate-900"
              >
                Clear answers, zero fine print.
              </h2>
            </div>

            <div className="lg:col-span-8 divide-y divide-slate-200 border-y border-slate-200">
              {HOME_FAQS.map((item, idx) => (
                <details key={item.question} open={idx === 0} className="group py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-start text-sm md:text-base font-semibold text-slate-900 hover:text-teal-700 transition-colors min-h-[40px] [&::-webkit-details-marker]:hidden">
                    <span>{item.question}</span>
                    <ChevronDown
                      className="h-4 w-4 text-slate-500 shrink-0 transition-transform group-open:rotate-180"
                      aria-hidden="true"
                    />
                  </summary>
                  <p className="mt-2.5 text-sm text-slate-600 leading-relaxed pe-6">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </section>
        </>
      )}

      {/* =====================================================================
          ACTIVE BROWSER STUDIO WORKSPACE (When a video is loaded)
      ===================================================================== */}
      {(sourceFile || result) && (
        <div className="space-y-6">
          {/* Mobile & Tablet Header-Replacing Compact Sticky Progress Strip (<= 48px, < 15% height) */}
          {(isProcessing || isSwitchingMode) && (
            <div
              role="status"
              aria-live="polite"
              data-testid="mobile-sticky-progress-strip"
              className="fixed top-0 inset-x-0 z-40 h-12 border-b border-slate-200 bg-white/95 backdrop-blur-md shadow-sm lg:hidden"
            >
              <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-2 px-3">
                <div className="flex min-w-0 flex-1 items-center gap-2">
                  <Loader2 className="h-3.5 w-3.5 text-teal-700 animate-spin shrink-0" aria-hidden="true" />
                  <span className="truncate text-xs font-semibold text-slate-900">
                    {isSwitchingMode
                      ? ws.switchingToInPartsLabel
                      : progress?.stepLabel ?? ws.mobileStripWorkingLabel}
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <div
                    role="progressbar"
                    aria-label="Music removal progress"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={currentPercent}
                    className="h-1.5 w-14 sm:w-24 overflow-hidden rounded-full bg-slate-200"
                  >
                    <div
                      className="h-full bg-teal-600 transition-all duration-200"
                      style={{ width: `${currentPercent}%` }}
                    />
                  </div>
                  <span className="font-mono-tabular text-xs font-bold text-teal-700 w-8 text-end">
                    {currentPercent}%
                  </span>
                  {showSlowOneShotSuggestion && (
                    <button
                      type="button"
                      onClick={() => void handleSwitchToInParts()}
                      className="rounded-md bg-amber-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-amber-700 whitespace-nowrap min-h-[30px]"
                    >
                      {ws.exportModeInParts}
                    </button>
                  )}
                  {abortControllerRef.current && !isSwitchingMode && (
                    <button
                      type="button"
                      onClick={handleCancelProcessing}
                      className="rounded-md border border-slate-300 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap min-h-[30px]"
                    >
                      {ws.cancelButton}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Compact Save Location Bar */}
          <section
            aria-label="Where finished videos save"
            className="rounded-xl border border-slate-200 bg-slate-50 px-5 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="space-y-0.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-900">
                <FolderOpen className="h-4 w-4 text-teal-700 shrink-0" aria-hidden="true" />
                <span>
                  {renderBidiText(
                    ws.saveLocationLabel.replace(
                      '{folder}',
                      outputFolderName ?? ws.downloadsFolderLabel
                    ),
                    isRtl
                  )}
                </span>
              </div>
              <p className="text-xs text-slate-600">
                {folderPickerNotice
                  ? folderPickerNotice
                  : outputFolderName
                    ? 'Cleaned videos save straight into this folder and clear browser memory right away.'
                    : 'Cleaned videos save automatically to your Downloads folder without filling browser storage.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer select-none min-h-[36px]">
                <input
                  type="checkbox"
                  checked={autoExportEnabled}
                  onChange={(e) => onToggleAutoExport(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 accent-teal-700"
                />
                <span>{ws.autoSaveCheckbox}</span>
              </label>

              {folderSupported && (
                <button
                  type="button"
                  onClick={() => void onPickOutputFolder()}
                  disabled={isProcessing}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 disabled:opacity-50 min-h-[38px] whitespace-nowrap"
                >
                  <FolderOpen className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                  <span>{outputFolderName ? ws.changeFolderButton : ws.chooseFolderButton}</span>
                </button>
              )}

              {outputFolderName && (
                <button
                  type="button"
                  onClick={onClearOutputFolder}
                  disabled={isProcessing}
                  className="text-xs text-slate-600 hover:text-slate-900 whitespace-nowrap min-h-[36px] px-2"
                >
                  {ws.useDownloadsButton}
                </button>
              )}
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left 7 Columns: Video Info, Readiness, Preview, Progress */}
            <section className="lg:col-span-7 space-y-5 rounded-2xl border border-slate-200 bg-white p-5 md:p-6 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
                <div className="min-w-0">
                  <h2
                    className="truncate text-lg font-bold text-slate-900"
                    title={sourceFile?.name ?? 'Loaded Video'}
                  >
                    {sourceFile?.name ?? 'Loaded Video'}
                  </h2>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 font-mono-tabular">
                    <span>{formatBytes(sourceFile?.size ?? 0)}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {videoMeta.width}×{videoMeta.height}
                    </span>
                    {(videoMeta.durationSec > 0 || result) && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{formatDuration(result?.durationSec ?? videoMeta.durationSec)}</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isProcessing}
                    className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50 min-h-[40px] whitespace-nowrap"
                  >
                    {ws.changeVideoButton}
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    disabled={isProcessing}
                    aria-label={ws.startOverAria}
                    className="rounded-lg border border-slate-300 bg-white p-2 text-slate-700 hover:bg-slate-50 disabled:opacity-50 min-h-[40px] min-w-[40px] flex items-center justify-center"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Unified Readiness & Memory Tip Banner */}
              {limitAssessment && (
                <div
                  className={`rounded-xl border px-4 py-3 text-xs leading-relaxed ${
                    limitAssessment.statusLabel === 'exceeds-single-pass' && !canUseStreamingSingleFile
                      ? 'border-amber-200 bg-amber-50 text-amber-900'
                      : limitAssessment.statusLabel !== 'optimal'
                        ? 'border-teal-200 bg-teal-50/70 text-teal-900'
                        : 'border-slate-200 bg-slate-50 text-slate-700'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 font-semibold">
                    <span>
                      {limitAssessment.statusLabel === 'optimal'
                        ? 'Ready to process cleanly'
                        : canUseStreamingSingleFile
                          ? processingMode === 'direct'
                            ? 'Memory-safe Complete Video (1 File) streaming ready'
                            : 'Large video — In Parts (Fast) active'
                          : 'Routing to In Parts (Fast) for safety'}
                    </span>
                    <span className="text-[11px] opacity-80 font-mono-tabular">
                      {limitAssessment.deviceTierLabel}
                    </span>
                  </div>
                  <p className="mt-1 opacity-90">
                    {limitAssessment.statusLabel === 'optimal'
                      ? 'This clip fits comfortably in your browser memory and keeps full original video quality.'
                      : canUseStreamingSingleFile
                        ? processingMode === 'direct'
                          ? 'Audio cleans in memory-safe segments (~3–4 min desktop / 90–120 s mobile) then muxes into one complete file with zero video re-encoding.'
                          : 'In Parts (Fast) exports sequential segments immediately with minimal disk staging. Switch to Complete Video (1 File) anytime if you want a single file.'
                        : 'Saving in sequential parts keeps memory flat and exports every segment straight to disk.'}
                  </p>
                  {memoryAdvice?.level === 'advise-close-tabs' &&
                  (limitAssessment.statusLabel !== 'optimal' ||
                    limitAssessment.estimatedPeakRamMb >= 160) ? (
                    <p className="mt-2 border-t border-slate-200/70 pt-2 text-[11px] text-slate-700">
                      Tip: Closing heavy extra tabs helps keep background processing smooth.
                    </p>
                  ) : (
                    <p className="mt-1.5 text-[11px] text-slate-500">
                      Runs locally in the background so this page stays responsive.
                    </p>
                  )}
                </div>
              )}

              {/* Before / After Preview Switcher */}
              {result && (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-slate-600">
                    {result.partsExported > 1
                      ? ws.previewLastPartLabel
                          .replace('{current}', String(result.partsExported))
                          .replace('{total}', String(result.partsExported))
                      : ws.compareSoundLabel}
                  </span>
                  <div
                    role="tablist"
                    aria-label={ws.compareSoundLabel}
                    className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 gap-1"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={previewMode === 'clean'}
                      onClick={() => setPreviewMode('clean')}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap min-h-[36px] ${
                        previewMode === 'clean'
                          ? 'bg-teal-700 text-white shadow-xs'
                          : 'text-slate-700 hover:text-slate-900'
                      }`}
                    >
                      {ws.cleanVoiceTab}
                    </button>
                    {sourceUrl && (
                      <button
                        type="button"
                        role="tab"
                        aria-selected={previewMode === 'original'}
                        onClick={() => setPreviewMode('original')}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap min-h-[36px] ${
                          previewMode === 'original'
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-700 hover:text-slate-900'
                        }`}
                      >
                        {ws.originalVideoTab}
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Video / Audio Player */}
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-[#0F172A]">
                {isAudioOnlyOutput && (cleanUrl || sourceUrl) ? (
                  <div className="flex flex-col items-center justify-center gap-4 p-8">
                    <FileAudio className="h-8 w-8 text-teal-400" aria-hidden="true" />
                    <p className="text-sm text-slate-200">
                      {previewMode === 'clean' ? 'Clean Voice Recording (WAV)' : 'Original Audio'}
                    </p>
                    <audio
                      key={activeVideoSrc ?? 'audio'}
                      src={activeVideoSrc ?? undefined}
                      controls
                      className="w-full max-w-md"
                    />
                  </div>
                ) : (
                  <video
                    key={activeVideoSrc ?? 'video'}
                    src={activeVideoSrc ?? undefined}
                    controls
                    playsInline
                    className="aspect-video w-full bg-black object-contain"
                  />
                )}
              </div>

              {/* Waveform Comparison */}
              {result && (
                <WaveformCompare
                  originalPeaks={result.waveformOriginal}
                  vocalPeaks={result.waveformVocals}
                  activeTrack="vocals"
                />
              )}

              {/* 3-Step Progress Card */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-900">
                    {progress
                      ? progress.stepLabel
                      : result
                        ? isAudioOnlyOutput
                          ? ws.doneCleanAudio
                          : ws.doneCleanVideo
                        : cleanupMode === 'noise'
                          ? ws.presetNoiseWind
                          : ws.presetRemoveMusic}
                  </span>
                  <div className="flex items-center gap-3">
                    {isProcessing && progress && inspection && progress.percent < 100 && (
                      <span className="text-[11px] text-slate-500">
                        {estimateProcessingRemainingLabel({
                          durationSec: inspection.durationSec,
                          width: inspection.width,
                          height: inspection.height,
                          processingMode,
                          useCustomModel: engineMode === 'onnx' || engineMode === 'spleeter',
                          isMobileDevice: inspection.isMobileDevice,
                          deviceMemoryGb: inspection.deviceMemoryGb,
                          hardwareConcurrency: inspection.hardwareConcurrency ?? null,
                          percent: progress.percent,
                          elapsedMs: Math.max(0, Date.now() - processStartMsRef.current),
                        })}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => setShowMiniGame((v) => !v)}
                      className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-teal-700 hover:text-teal-800"
                    >
                      <Gamepad2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {showMiniGame ? 'Hide Mini-Game' : 'Play Wave Catcher'}
                    </button>
                    <span className="font-mono-tabular font-semibold text-teal-700">
                      {progress ? `${progress.percent}%` : result ? '100%' : '0%'}
                    </span>
                  </div>
                </div>

                <div
                  role="progressbar"
                  aria-label="Music removal progress"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={progress ? progress.percent : result ? 100 : 0}
                  className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200"
                >
                  <div
                    className="h-full bg-teal-600 transition-all duration-200"
                    style={{ width: `${progress ? progress.percent : result ? 100 : 0}%` }}
                  />
                </div>

                {exportedPartNames.length > 0 && (
                  <p className="text-[11px] text-teal-800 font-mono-tabular">
                    Saved &amp; freed memory: {exportedPartNames.join(' · ')}
                  </p>
                )}

                {(showSlowOneShotSuggestion || isSwitchingMode) && (
                  <div
                    role="status"
                    data-testid="slow-oneshot-suggestion"
                    className="rounded-lg border border-amber-200 bg-amber-50/90 p-3 text-xs text-amber-950 space-y-2"
                  >
                    <p className="leading-relaxed font-medium">
                      {isSwitchingMode ? ws.switchingToInPartsLabel : ws.slowOneShotPrompt}
                    </p>
                    {!isSwitchingMode && (
                      <button
                        type="button"
                        onClick={() => void handleSwitchToInParts()}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-amber-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-800 min-h-[36px] transition-colors"
                      >
                        <Layers className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{ws.switchToInPartsButton}</span>
                      </button>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-3 gap-2 pt-1 text-[11px] text-slate-500">
                  <div
                    className={`truncate ${
                      (progress?.step ?? 0) >= 1 || result ? 'text-slate-900 font-medium' : ''
                    }`}
                  >
                    {ws.steps.readSound}
                  </div>
                  <div
                    className={`truncate text-center ${
                      (progress?.step ?? 0) >= 2 || result ? 'text-slate-900 font-medium' : ''
                    }`}
                  >
                    {cleanupMode === 'noise' ? ws.steps.removeNoise : ws.steps.removeMusic}
                  </div>
                  <div
                    className={`truncate text-end ${
                      (progress?.step ?? 0) >= 3 || result ? 'text-slate-900 font-medium' : ''
                    }`}
                  >
                    {isAudioOnlyOutput ? ws.steps.saveAudio : ws.steps.saveVideo}
                  </div>
                </div>
              </div>

              {showMiniGame && (
                <WaitingMiniGame
                  isProcessing={isProcessing}
                  onClose={() => setShowMiniGame(false)}
                />
              )}
            </section>

            {/* Right 5 Columns: Controls, Pre-Flight Checks, Primary CTA, Advanced Options */}
            <aside className="lg:col-span-5 space-y-5 rounded-2xl border border-slate-200 bg-white p-5 md:p-6 shadow-xs">
              <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                <div className="flex items-center gap-2">
                  <Sliders className="h-4 w-4 text-teal-700" aria-hidden="true" />
                  <h3 className="text-base font-bold text-slate-900">{ws.settingsHeading}</h3>
                </div>
                <span className="text-xs font-medium text-slate-500">{ws.privateOfflineTag}</span>
              </div>

              {/* 1. Cleanup Mode & Strength */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700">
                  {ws.cleanupModeLabel}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 rounded-xl border border-slate-200 bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => applyPreset('max')}
                    disabled={isProcessing}
                    className={`rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors min-h-[38px] ${
                      presetMode === 'max'
                        ? 'bg-teal-700 text-white shadow-xs'
                        : 'text-slate-700 hover:text-slate-900'
                    }`}
                  >
                    {ws.presetRemoveMusic}
                  </button>
                  <button
                    type="button"
                    onClick={() => applyPreset('noise')}
                    disabled={isProcessing}
                    className={`rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors min-h-[38px] ${
                      presetMode === 'noise'
                        ? 'bg-teal-700 text-white shadow-xs'
                        : 'text-slate-700 hover:text-slate-900'
                    }`}
                  >
                    {ws.presetNoiseWind}
                  </button>
                  <button
                    type="button"
                    onClick={() => applyPreset('balanced')}
                    disabled={isProcessing}
                    className={`rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors min-h-[38px] ${
                      presetMode === 'balanced'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-700 hover:text-slate-900'
                    }`}
                  >
                    {ws.presetNaturalTone}
                  </button>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {presetMode === 'max'
                    ? ws.presetRemoveMusicDesc
                    : presetMode === 'noise'
                      ? ws.presetNoiseWindDesc
                      : presetMode === 'balanced'
                        ? ws.presetNaturalToneDesc
                        : ws.presetCustomDesc}
                </p>
              </div>

              {/* 1B. Audio Cleaning Engine (Built-in DSP vs Dual-Stem Spleeter ONNX vs Custom .onnx) */}
              <div className="space-y-2.5">
                <label className="block text-xs font-semibold text-slate-700">
                  {ws.engineLabel}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 rounded-xl border border-slate-200 bg-slate-100 p-1">
                  <button
                    type="button"
                    aria-pressed={engineMode === 'dsp'}
                    onClick={() => setEngineMode('dsp')}
                    disabled={isProcessing}
                    className={`rounded-lg px-2 py-2 text-xs font-semibold transition-colors min-h-[38px] text-center leading-snug ${
                      engineMode === 'dsp'
                        ? 'bg-teal-700 text-white shadow-xs'
                        : 'text-slate-700 hover:text-slate-900'
                    }`}
                  >
                    {ws.engineBuiltIn}
                  </button>
                  <button
                    type="button"
                    aria-pressed={engineMode === 'spleeter'}
                    data-testid="engine-mode-spleeter"
                    onClick={() => setEngineMode('spleeter')}
                    disabled={isProcessing}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold transition-colors min-h-[38px] text-center leading-snug ${
                      engineMode === 'spleeter'
                        ? 'bg-teal-700 text-white shadow-xs'
                        : 'text-slate-700 hover:text-slate-900'
                    }`}
                  >
                    <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{renderBidiText(ws.engineSpleeter, isRtl)}</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={engineMode === 'onnx'}
                    onClick={() => setEngineMode('onnx')}
                    disabled={isProcessing}
                    className={`rounded-lg px-2 py-2 text-xs font-semibold transition-colors min-h-[38px] text-center leading-snug ${
                      engineMode === 'onnx'
                        ? 'bg-teal-700 text-white shadow-xs'
                        : 'text-slate-700 hover:text-slate-900'
                    }`}
                  >
                    {renderBidiText(ws.engineCustomOnnx, isRtl)}
                  </button>
                </div>

                {engineMode === 'spleeter' && (
                  <div
                    data-testid="spleeter-engine-card"
                    className="rounded-xl border border-teal-200 bg-teal-50/60 p-3.5 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-950">
                        <Cpu className="h-3.5 w-3.5 text-teal-700 shrink-0" aria-hidden="true" />
                        <span>{renderBidiText(ws.engineSpleeter, isRtl)}</span>
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                          spleeterCached
                            ? 'bg-teal-700/15 text-teal-900'
                            : 'bg-white border border-teal-200 text-teal-800'
                        }`}
                      >
                        {spleeterCached ? (
                          <Check className="h-3 w-3 shrink-0" aria-hidden="true" />
                        ) : (
                          <Download className="h-3 w-3 shrink-0" aria-hidden="true" />
                        )}
                        <span>
                          {renderBidiText(
                            spleeterCached
                              ? ws.engineSpleeterCachedBadge
                              : ws.engineSpleeterDownloadBadge,
                            isRtl
                          )}
                        </span>
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      {renderBidiText(ws.engineSpleeterDesc, isRtl)}
                    </p>
                    <label className="flex items-start gap-2 pt-0.5 text-xs font-medium text-slate-800 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={spleeterPostDenoise}
                        onChange={(e) => setSpleeterPostDenoise(e.target.checked)}
                        disabled={isProcessing}
                        className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-teal-700 shrink-0"
                      />
                      <span className="leading-snug">
                        {renderBidiText(ws.spleeterPostDenoiseCheckbox, isRtl)}
                      </span>
                    </label>
                  </div>
                )}

                {engineMode === 'onnx' && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                        <Cpu className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                        <span>{renderBidiText(ws.savedAiModels, isRtl)}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => onnxInputRef.current?.click()}
                        disabled={isProcessing}
                        className="text-xs font-semibold text-teal-700 hover:text-teal-800 whitespace-nowrap min-h-[32px]"
                      >
                        {renderBidiText(ws.importOnnxButton, isRtl)}
                      </button>
                    </div>

                    {cachedModels.length > 0 ? (
                      <select
                        aria-label={ws.savedAiModels}
                        value={selectedModelId}
                        onChange={(e) => setSelectedModelId(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
                      >
                        {cachedModels.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.name} ({formatBytes(m.sizeBytes)})
                          </option>
                        ))}
                      </select>
                    ) : (
                      <p className="text-xs text-slate-600 leading-relaxed">
                        No custom .onnx file added yet. Import a model file above, or switch back to
                        Built-in cleaning.
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* 2. Export Mode */}
              <div className="space-y-2.5">
                <label className="block text-xs font-semibold text-slate-700">
                  {ws.exportModeLabel}
                </label>
                <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-slate-200 bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => {
                      if (!singlePassBlocked) setProcessingMode('direct');
                    }}
                    disabled={isProcessing}
                    aria-disabled={singlePassBlocked}
                    aria-describedby={singlePassBlocked ? 'single-pass-blocked-note' : undefined}
                    className={`rounded-lg px-1.5 sm:px-2 py-2 text-[11px] sm:text-xs font-semibold transition-colors min-h-[38px] whitespace-normal sm:whitespace-nowrap text-center leading-snug ${
                      singlePassBlocked ? 'cursor-not-allowed opacity-45 ' : ''
                    }${
                      processingMode === 'direct'
                        ? 'bg-teal-700 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {renderBidiText(ws.exportModeCompleteVideo, isRtl)}
                  </button>
                  <button
                    type="button"
                    onClick={() => setProcessingMode('split')}
                    disabled={isProcessing}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-1.5 sm:px-2 py-2 text-[11px] sm:text-xs font-semibold transition-colors min-h-[38px] whitespace-normal sm:whitespace-nowrap text-center leading-snug ${
                      processingMode === 'split'
                        ? 'bg-teal-700 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Layers className="hidden sm:block h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{ws.exportModeInParts}</span>
                  </button>
                </div>

                {processingMode === 'direct' && needsStreamingForCompleteFile && !singlePassBlocked && (
                  <p className="text-xs leading-relaxed text-slate-600">
                    {ws.exportModeCompleteStreamingNote}
                  </p>
                )}

                {singlePassBlocked && (
                  <p
                    id="single-pass-blocked-note"
                    className="text-xs leading-relaxed text-amber-800"
                  >
                    {singleFileEligibility.fallbackReason ?? ws.exportModeFallbackDefaultNote}
                  </p>
                )}

                {processingMode === 'split' && inspection && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="part-count-select"
                        className="text-xs font-semibold text-slate-800"
                      >
                        {ws.partsNeededLabel}
                      </label>
                      <select
                        id="part-count-select"
                        value={effectivePartCount}
                        onChange={(e) => setPartCount(Number(e.target.value))}
                        disabled={isProcessing}
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
                      >
                        {Array.from(
                          { length: Math.max(minPartCount + 2, effectivePartCount) - minPartCount + 1 },
                          (_, i) => minPartCount + i
                        ).map((count) => (
                          <option key={count} value={count}>
                            {count} {count === 1 ? ws.partSingular : ws.partPlural} (
                            {formatDuration(inspection.durationSec / count)})
                          </option>
                        ))}
                      </select>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {splitPlan.length === 1
                        ? `1 ${ws.partSingular} (${formatDuration(splitPlan[0]?.durationSec ?? inspection.durationSec)})`
                        : `${splitPlan.length} ${ws.partPlural} (${formatDuration(splitPlan[0]?.durationSec ?? inspection.durationSec)}) -> ${outputFolderName ? `"${outputFolderName}"` : ws.downloadsFolderLabel}`}
                    </p>
                  </div>
                )}
              </div>

              {/* 2B. What to Keep */}
              <div className="space-y-2.5">
                <label className="block text-xs font-semibold text-slate-700">
                  {ws.whatToKeepLabel}
                </label>
                <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-slate-200 bg-slate-100 p-1">
                  <button
                    type="button"
                    aria-pressed={soundProfile === 'voice'}
                    onClick={() => setSoundProfile('voice')}
                    disabled={isProcessing}
                    className={`rounded-lg px-2 py-2 text-xs font-semibold transition-colors min-h-[38px] ${
                      soundProfile === 'voice'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {ws.voiceOnlyOption}
                  </button>
                  <button
                    type="button"
                    aria-pressed={soundProfile === 'voice-effects'}
                    onClick={() => setSoundProfile('voice-effects')}
                    disabled={isProcessing}
                    className={`rounded-lg px-2 py-2 text-xs font-semibold transition-colors min-h-[38px] ${
                      soundProfile === 'voice-effects'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {ws.voiceWithEffectsOption}
                  </button>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {soundProfile === 'voice' ? ws.voiceOnlyDesc : ws.voiceWithEffectsDesc}
                </p>
              </div>

              {/* 3. Pre-Flight Alerts */}
              {preflightAlerts.length > 0 && (
                <div className="space-y-2.5" aria-label="Pre-flight checks and tips">
                  {preflightAlerts.map((alert) => (
                    <div
                      key={alert.id}
                      className={`rounded-xl border p-3 text-xs space-y-2 ${
                        alert.severity === 'warning'
                          ? 'border-amber-200 bg-amber-50 text-amber-900'
                          : 'border-teal-200 bg-teal-50/70 text-teal-900'
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        {alert.severity === 'warning' ? (
                          <AlertTriangle
                            className="mt-0.5 h-3.5 w-3.5 text-amber-600 shrink-0"
                            aria-hidden="true"
                          />
                        ) : (
                          <Info
                            className="mt-0.5 h-3.5 w-3.5 text-teal-700 shrink-0"
                            aria-hidden="true"
                          />
                        )}
                        <div className="space-y-0.5">
                          <p className="font-semibold">{alert.title}</p>
                          <p className="opacity-90 leading-relaxed">{alert.message}</p>
                        </div>
                      </div>
                      {alert.action && (
                        <div className="ps-5">
                          <button
                            type="button"
                            onClick={() => handleRecoveryAction(alert.action!.id)}
                            disabled={isProcessing}
                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50 min-h-[32px]"
                          >
                            {alert.action.label}
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* 4. Primary Action Button + Cancel */}
              {sourceFile && (
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handleProcessVideo()}
                      disabled={isProcessing || isSwitchingMode}
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-teal-800 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 min-h-[48px]"
                    >
                      {isSwitchingMode ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
                          <span>{ws.switchingToInPartsLabel}</span>
                        </>
                      ) : isProcessing ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
                          <span>
                            {cleanupMode === 'noise' ? ws.processingNoise : ws.processingMusic}
                          </span>
                        </>
                      ) : processingMode === 'split' ? (
                        ws.startSplitParts.replace('{count}', String(splitPlan.length))
                      ) : result ? (
                        ws.startProcessAgain
                      ) : cleanupMode === 'noise' ? (
                        isAudioOnlyOutput ? ws.startRemoveNoiseAudio : ws.startRemoveNoiseVideo
                      ) : isAudioOnlyOutput ? (
                        ws.startRemoveMusicAudio
                      ) : (
                        ws.startRemoveMusicVideo
                      )}
                    </button>

                    {isProcessing && abortControllerRef.current && !isSwitchingMode && (
                      <button
                        type="button"
                        onClick={handleCancelProcessing}
                        className="rounded-xl border border-slate-300 bg-white px-4 py-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 min-h-[48px] whitespace-nowrap"
                      >
                        {ws.cancelButton}
                      </button>
                    )}
                  </div>

                  {(showSlowOneShotSuggestion || isSwitchingMode) && (
                    <div className="lg:hidden rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950 space-y-2">
                      <p className="leading-relaxed font-medium">
                        {isSwitchingMode ? ws.switchingToInPartsLabel : ws.slowOneShotPrompt}
                      </p>
                      {!isSwitchingMode && (
                        <button
                          type="button"
                          onClick={() => void handleSwitchToInParts()}
                          className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-700 px-3 py-2 text-xs font-semibold text-white hover:bg-amber-800 min-h-[38px]"
                        >
                          <Layers className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{ws.switchToInPartsButton}</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* 5. Guided Error Recovery Card */}
              {diagnosedError && renderErrorCard(diagnosedError)}

              {/* 6. Completed Export Actions */}
              {result && (cleanUrl || result.remuxStrategy === 'stream-copy') && (
                <div className="space-y-3 border-t border-slate-200 pt-4">
                  <div className="flex items-start gap-2.5 text-xs text-teal-800">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
                    <div className="space-y-1">
                      <p className="font-semibold text-slate-900">
                        {exportDeliveryNote ?? result.outputFileName}
                      </p>
                      <p className="text-slate-500 font-mono-tabular">
                        <bdi dir="ltr">
                          {formatBytes(resultBytesWritten || result.videoBlob.size)}
                        </bdi>{' '}
                        · <bdi dir="ltr">-{result.musicRemovedDb} dB</bdi> music ·{' '}
                        {result.remuxStrategy === 'stream-copy'
                          ? 'Original quality'
                          : result.remuxStrategy === 'split-parts'
                            ? `${result.partsExported} ${result.partsExported === 1 ? ws.partSingular : ws.partPlural}`
                            : 'Clean audio'}
                      </p>
                    </div>
                  </div>

                  {cleanUrl && (
                    <button
                      type="button"
                      onClick={() => triggerDownload(cleanUrl, result.outputFileName)}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 text-white px-4 py-2.5 text-sm font-semibold hover:bg-slate-800 min-h-[44px]"
                    >
                      <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>
                        {result.partsExported > 1 ? ws.downloadAgainLastPart : ws.downloadAgainVideo}
                      </span>
                    </button>
                  )}

                  {retainedOpfsJobId && (
                    <button
                      type="button"
                      onClick={() => void handleClearRetainedOpfsFile()}
                      className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 min-h-[40px]"
                    >
                      {ws.clearFinishedFile}
                    </button>
                  )}

                  {vocalsWavUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        triggerDownload(
                          vocalsWavUrl,
                          result.outputFileName.replace(/\.[^.]+$/, '_vocals.wav')
                        )
                      }
                      className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 min-h-[40px]"
                    >
                      {renderBidiText(ws.saveVoiceOnlyWav, isRtl)}
                    </button>
                  )}

                  <ShareButton locale={locale} route="studio" variant="card" />
                </div>
              )}

              {/* 7. Collapsible Advanced Options */}
              <div className="border-t border-slate-200 pt-3">
                <button
                  type="button"
                  aria-expanded={showAdvanced}
                  onClick={() => setShowAdvanced((v) => !v)}
                  className="flex w-full items-center justify-between text-xs font-semibold text-slate-600 hover:text-slate-900 py-1 min-h-[36px]"
                >
                  <span>{ws.advancedOptionsToggle}</span>
                  {showAdvanced ? (
                    <ChevronUp className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>

                {showAdvanced && (
                  <div className="mt-4 space-y-5">
                    {/* Fine-Tune Built-In DSP Audio Filters */}
                    <div
                      className={`space-y-3.5 ${engineMode !== 'dsp' ? 'opacity-50' : ''}`}
                    >
                      <div>
                        <div className="mb-1.5 flex items-center justify-between text-xs">
                          <label htmlFor="suppression-slider" className="font-medium text-slate-700">
                            {ws.sliderCenterVoice}
                          </label>
                          <span className="font-mono-tabular font-semibold text-teal-700">
                            {Math.round(suppressionStrength * 100)}%
                          </span>
                        </div>
                        <input
                          id="suppression-slider"
                          type="range"
                          min={20}
                          max={100}
                          value={Math.round(suppressionStrength * 100)}
                          onChange={(e) => {
                            setPresetMode('custom');
                            setSuppressionStrength(Number(e.target.value) / 100);
                          }}
                          disabled={isProcessing}
                          className="studio-slider w-full"
                        />
                      </div>

                      <div>
                        <div className="mb-1.5 flex items-center justify-between text-xs">
                          <label htmlFor="parallel-slider" className="font-medium text-slate-700">
                            {ws.sliderMusicBehindSpeech}
                          </label>
                          <span className="font-mono-tabular font-semibold text-teal-700">
                            {Math.round(parallelMusicRemoval * 100)}%
                          </span>
                        </div>
                        <input
                          id="parallel-slider"
                          type="range"
                          min={0}
                          max={100}
                          value={Math.round(parallelMusicRemoval * 100)}
                          onChange={(e) => {
                            setPresetMode('custom');
                            setParallelMusicRemoval(Number(e.target.value) / 100);
                          }}
                          disabled={isProcessing}
                          className="studio-slider w-full"
                        />
                      </div>

                      <div>
                        <div className="mb-1.5 flex items-center justify-between text-xs">
                          <label htmlFor="clarity-slider" className="font-medium text-slate-700">
                            {ws.sliderVoiceClarity}
                          </label>
                          <span className="font-mono-tabular font-semibold text-teal-700">
                            {Math.round(voiceClarity * 100)}%
                          </span>
                        </div>
                        <input
                          id="clarity-slider"
                          type="range"
                          min={0}
                          max={100}
                          value={Math.round(voiceClarity * 100)}
                          onChange={(e) => {
                            setPresetMode('custom');
                            setVoiceClarity(Number(e.target.value) / 100);
                          }}
                          disabled={isProcessing}
                          className="studio-slider w-full"
                        />
                      </div>

                      <div>
                        <div className="mb-1.5 flex items-center justify-between text-xs">
                          <label htmlFor="gate-slider" className="font-medium text-slate-700">
                            {ws.sliderSilenceBetweenWords}
                          </label>
                          <span className="font-mono-tabular font-semibold text-teal-700">
                            {Math.round(noiseGate * 100)}%
                          </span>
                        </div>
                        <input
                          id="gate-slider"
                          type="range"
                          min={0}
                          max={100}
                          value={Math.round(noiseGate * 100)}
                          onChange={(e) => {
                            setPresetMode('custom');
                            setNoiseGate(Number(e.target.value) / 100);
                          }}
                          disabled={isProcessing}
                          className="studio-slider w-full"
                        />
                      </div>
                    </div>

                    {logs.length > 0 && (
                      <div className="space-y-1.5">
                        <span className="block text-xs font-medium text-slate-500">
                          {ws.activityLogLabel.replace('{count}', String(logs.length))}
                        </span>
                        <pre className="max-h-44 overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-700 font-mono-tabular whitespace-pre-wrap">
                          {logs.join('\n')}
                        </pre>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </aside>
          </div>
        </div>
      )}
    </div>
  );
};
