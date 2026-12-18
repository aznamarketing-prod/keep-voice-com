import React, { useState } from 'react';
import { ArrowRight, Lock, Upload } from 'lucide-react';
import { renderBidiText } from './PricingSection';

export interface HeroTryYourOwnLabels {
  kicker: string;
  headline: string;
  dropTitle: string;
  dropSubtitle: string;
  actionLabel: string;
  steps: [
    { num: string; label: string },
    { num: string; label: string },
    { num: string; label: string },
  ];
  privacyFooter: string;
  caption: string;
}

const DEFAULT_EN_LABELS: HeroTryYourOwnLabels = {
  kicker: 'Try it on your own video · Zero uploads',
  headline: 'Test it directly on your own clip—no account, no uploads, instant preview.',
  dropTitle: 'Drop your video or audio file here',
  dropSubtitle: 'MP4 · MOV · MKV · WEBM · MP3 · WAV',
  actionLabel: 'Choose a file from your device',
  steps: [
    { num: '01', label: 'Pick your file' },
    { num: '02', label: 'Cleaned locally' },
    { num: '03', label: 'Save sharp MP4' },
  ],
  privacyFooter: '0 bytes uploaded · Runs in your browser',
  caption: 'Works even with Wi-Fi turned off · No sign-up · No watermark',
};

interface HeroTryYourOwnCardProps {
  dir?: 'ltr' | 'rtl';
  labels?: HeroTryYourOwnLabels;
  /** When on the Studio homepage, opens the file picker immediately */
  onChooseFile?: () => void;
  /** When on the Studio homepage, loads a dropped file directly into Studio */
  onDropFile?: (file: File) => void;
  /** When on a landing/priority page, navigates to the Studio cleanly as a crawlable <a> link */
  studioHref?: string;
  onNavigateStudio?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}

export const HeroTryYourOwnCard: React.FC<HeroTryYourOwnCardProps> = ({
  dir = 'ltr',
  labels = DEFAULT_EN_LABELS,
  onChooseFile,
  onDropFile,
  studioHref = '/',
  onNavigateStudio,
}) => {
  const [isCardDragging, setIsCardDragging] = useState(false);
  const isDirectDropMode = Boolean(onChooseFile);

  const handleDragOver = (e: React.DragEvent) => {
    if (!onDropFile) return;
    e.preventDefault();
    e.stopPropagation();
    setIsCardDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    if (!onDropFile) return;
    e.preventDefault();
    e.stopPropagation();
    setIsCardDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    if (!onDropFile) return;
    e.preventDefault();
    e.stopPropagation();
    setIsCardDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      onDropFile(file);
    }
  };

  const stageInner = (
    <>
      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-500/15 text-teal-300 border border-teal-400/25">
        <Upload className="h-5 w-5" aria-hidden="true" />
      </span>
      <div className="space-y-1">
        <p className="font-display text-base font-semibold text-white">{labels.dropTitle}</p>
        <p className="text-xs text-slate-400">{labels.dropSubtitle}</p>
      </div>
      <span className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-500 px-5 py-2.5 text-xs sm:text-sm font-semibold text-slate-950 transition-colors group-hover:bg-teal-400 min-h-[40px] whitespace-normal sm:whitespace-nowrap text-center leading-relaxed">
        <span>{labels.actionLabel}</span>
        <ArrowRight
          className={`h-4 w-4 shrink-0 ${dir === 'rtl' ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </span>
    </>
  );

  return (
    <div dir={dir} className="space-y-2.5">
      <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-5 sm:p-6 text-white shadow-xl shadow-slate-900/15">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-teal-400">{labels.kicker}</p>
          <p className="font-display text-base sm:text-lg font-semibold leading-snug text-slate-50">
            {labels.headline}
          </p>
        </div>

        {/* Interactive Dropzone (on Studio) or Crawlable Link Stage (on Priority Pages) */}
        <div className="mt-5">
          {isDirectDropMode ? (
            <button
              type="button"
              onClick={onChooseFile}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`group w-full rounded-xl border-2 border-dashed px-5 py-7 flex flex-col items-center justify-center text-center gap-3.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${
                isCardDragging
                  ? 'border-teal-400 bg-teal-950/40'
                  : 'border-slate-700 bg-[#0B1220] hover:border-teal-500/70 hover:bg-slate-900/90'
              }`}
            >
              {stageInner}
            </button>
          ) : (
            <a
              href={studioHref}
              onClick={onNavigateStudio}
              className="group w-full rounded-xl border-2 border-dashed border-slate-700 bg-[#0B1220] hover:border-teal-500/70 hover:bg-slate-900/90 px-5 py-7 flex flex-col items-center justify-center text-center gap-3.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
            >
              {stageInner}
            </a>
          )}
        </div>

        {/* Quiet 3-Step On-Device Flow */}
        <div className="mt-5 grid grid-cols-3 gap-2 border-t border-white/10 pt-4">
          {labels.steps.map((step) => (
            <div key={step.num} className="space-y-0.5">
              <span className="block text-[11px] font-mono-tabular font-semibold text-teal-400">
                {step.num}
              </span>
              <span className="block text-xs font-medium text-slate-200 leading-snug">
                {renderBidiText(step.label, dir === 'rtl')}
              </span>
            </div>
          ))}
        </div>

        {/* Zero-Cloud Trust Strip */}
        <div className="mt-4 flex items-center gap-2 border-t border-white/10 pt-3.5 text-xs text-slate-300">
          <Lock className="h-3.5 w-3.5 text-teal-400 shrink-0" aria-hidden="true" />
          <span>{labels.privacyFooter}</span>
        </div>
      </div>

      <p className="text-center text-xs text-slate-500">{labels.caption}</p>
    </div>
  );
};
