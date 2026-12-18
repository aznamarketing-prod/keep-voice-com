import React, { useMemo } from 'react';
import { Check, Download, ExternalLink, Heart, Laptop, Play, ShieldCheck } from 'lucide-react';
import { getSupportForLocale, type SiteLocale } from '../content/pricing';
import { getDesktopDownloadConfig } from '../desktop/downloadConfig';

interface PricingSectionProps {
  locale?: SiteLocale;
  onPrimaryStudioAction?: () => void;
  studioHref?: string;
  onNavigateStudio?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
  onOpenDesktopApp: () => void;
  hideHeader?: boolean;
}

const LTR_TOKEN_PATTERN =
  /(keep-voice\.com|Keep Voice|GPL-3\.0-or-later|GPL-3\.0|Ko-fi|AZNA Marketing|16 GB RAM|RAM 16 GB|~?\d+\s?MB|01_|02_|\.dmg|\.exe|\.onnx|\.mp4|100%|\bMac\b|\bWindows(?:\s+\d+)?\b|\bCPU\b|\bONNX\b|\bMP4\b|\bMOV\b|\bMKV\b|\bWEBM\b|\bMP3\b|\bWAV\b|\bAAC\b|\b1080p\b|\b720p\b|\b4K\b|\bHD\b|\$\d+)/g;

export function renderBidiText(text: string, isRtl: boolean): React.ReactNode {
  if (!isRtl) return text;
  const parts = text.split(LTR_TOKEN_PATTERN);
  return parts.map((part, idx) =>
    idx % 2 === 1 ? (
      <bdi key={`${idx}-${part}`} dir="ltr">
        {part}
      </bdi>
    ) : (
      part
    )
  );
}

export const PricingSection: React.FC<PricingSectionProps> = ({
  locale = 'en',
  onPrimaryStudioAction,
  studioHref = '/',
  onNavigateStudio,
  onOpenDesktopApp,
  hideHeader = false,
}) => {
  const offer = getSupportForLocale(locale);
  const downloadConfig = useMemo(() => getDesktopDownloadConfig(), []);
  const isRtl = offer.dir === 'rtl';

  return (
    <section
      aria-labelledby={hideHeader ? undefined : `support-heading-${locale}`}
      aria-label={hideHeader ? offer.sectionKicker : undefined}
      dir={offer.dir}
      lang={offer.locale}
      className="space-y-6"
    >
      {!hideHeader && (
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-semibold tracking-wide text-teal-700">
            {renderBidiText(offer.sectionKicker, isRtl)}
          </p>
          <h2
            id={`support-heading-${locale}`}
            className="font-display text-2xl md:text-3xl font-bold ltr:tracking-tight rtl:tracking-normal leading-snug text-slate-900"
            style={{ textWrap: 'balance' }}
          >
            {renderBidiText(offer.sectionHeadline, isRtl)}
          </h2>
          <p className="text-sm md:text-base text-slate-600 leading-relaxed">
            {renderBidiText(offer.sectionSubheadline, isRtl)}
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        {/* Card 1: Free Browser Studio */}
        <article className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 md:p-7 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="space-y-1.5">
              <h3 className="font-display text-lg font-bold text-slate-900">
                {renderBidiText(offer.browserPlan.name, isRtl)}
              </h3>
              <div className="flex items-baseline gap-2">
                <span className="font-mono-tabular text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900">
                  <bdi dir={offer.dir}>{offer.browserPlan.priceLabel}</bdi>
                </span>
              </div>
              <p className="text-xs text-slate-600">
                {renderBidiText(offer.browserPlan.subtitleNote, isRtl)}
              </p>
            </div>

            <ul className="space-y-2.5 border-t border-slate-200 pt-4 text-sm text-slate-700">
              {offer.browserPlan.bullets.map((bullet) => (
                <li key={bullet} className="flex items-start gap-2.5">
                  <Check className="h-4 w-4 text-teal-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <span className="leading-relaxed">{renderBidiText(bullet, isRtl)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-2">
            {onPrimaryStudioAction ? (
              <button
                type="button"
                onClick={onPrimaryStudioAction}
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 min-h-[44px] whitespace-normal sm:whitespace-nowrap text-center leading-relaxed"
              >
                <Play className="h-4 w-4 text-teal-700 shrink-0" aria-hidden="true" />
                <span>{offer.browserPlan.ctaLabel}</span>
              </button>
            ) : (
              <a
                href={studioHref}
                onClick={onNavigateStudio}
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 min-h-[44px] whitespace-normal sm:whitespace-nowrap text-center leading-relaxed"
              >
                <Play className="h-4 w-4 text-teal-700 shrink-0" aria-hidden="true" />
                <span>{offer.browserPlan.ctaLabel}</span>
              </a>
            )}
          </div>
        </article>

        {/* Card 2: Free Unrestricted Offline Desktop App */}
        <article className="rounded-2xl border border-slate-800 bg-[#0F172A] p-6 md:p-7 text-white flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-teal-400">
                <Laptop className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{renderBidiText(offer.desktopPlan.name, isRtl)}</span>
              </div>
              <div className="flex items-baseline gap-2.5">
                <span className="font-mono-tabular text-3xl md:text-4xl font-extrabold tracking-tight text-white">
                  <bdi dir={offer.dir}>{offer.desktopPlan.priceLabel}</bdi>
                </span>
              </div>
              <p className="text-xs font-medium text-teal-300 leading-relaxed">
                {renderBidiText(offer.desktopPlan.licenseNote, isRtl)}
              </p>
              <p className="text-xs text-slate-300 leading-relaxed">
                {renderBidiText(offer.desktopPlan.subtitleNote, isRtl)}
              </p>
            </div>

            <ul className="space-y-2.5 border-t border-white/10 pt-4 text-sm text-slate-100">
              {offer.desktopPlan.bullets.map((bullet) => (
                <li key={bullet} className="flex items-start gap-2.5">
                  <Check className="h-4 w-4 text-teal-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <span className="leading-relaxed">{renderBidiText(bullet, isRtl)}</span>
                </li>
              ))}
            </ul>

            <p className="text-xs text-slate-400 leading-relaxed">
              {renderBidiText(offer.desktopPlan.ramNote, isRtl)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onOpenDesktopApp}
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-teal-500 px-5 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-teal-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 min-h-[44px] whitespace-normal sm:whitespace-nowrap text-center leading-relaxed"
            >
              <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{renderBidiText(offer.desktopPlan.ctaDownloadLabel, isRtl)}</span>
            </button>
            <a
              href={downloadConfig.kofiUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-xs font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 min-h-[44px] whitespace-normal sm:whitespace-nowrap text-center leading-relaxed"
            >
              <Heart className="h-3.5 w-3.5 text-teal-300 shrink-0" aria-hidden="true" />
              <span>{renderBidiText(offer.desktopPlan.ctaSupportLabel, isRtl)}</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </article>
      </div>

      {/* Quiet Voluntary Ko-fi Support Bar (Zero Perks / Zero Embedded Widgets) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <p className="text-sm font-bold text-slate-900">
            {renderBidiText(offer.supportBanner.title, isRtl)}
          </p>
          <p className="text-xs text-slate-600 leading-relaxed">
            {renderBidiText(offer.supportBanner.body, isRtl)}
          </p>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            {renderBidiText(offer.supportBanner.zeroPerkNote, isRtl)}
          </p>
        </div>
        <a
          href={downloadConfig.kofiUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 min-h-[44px] whitespace-normal sm:whitespace-nowrap shrink-0 leading-relaxed"
        >
          <Heart className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{renderBidiText(offer.supportBanner.kofiCta, isRtl)}</span>
          <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        </a>
      </div>

      <p className="flex items-start gap-2 text-xs text-slate-500 leading-relaxed">
        <ShieldCheck className="h-4 w-4 text-teal-700 shrink-0 mt-0.5" aria-hidden="true" />
        <span>{renderBidiText(offer.guaranteeLine, isRtl)}</span>
      </p>
    </section>
  );
};
