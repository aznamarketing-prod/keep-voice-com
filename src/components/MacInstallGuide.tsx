import React from 'react';
import { AlertTriangle, CheckCircle2, Lock, ShieldAlert } from 'lucide-react';
import { MAC_INSTALL_GUIDE_BY_LOCALE } from '../content/desktopDownloadUi';
import type { SiteLocale } from '../content/pricing';

interface MacInstallGuideProps {
  compact?: boolean;
  macFilename?: string;
  locale?: SiteLocale;
}

/**
 * Transparent macOS first-launch approval guide + visual System Settings illustration.
 * Explains that KeepVoice.app is not yet Apple-notarized ($99/year Apple Developer fee)
 * and walks users through System Settings -> Privacy & Security -> "Open Anyway".
 */
export const MacInstallGuide: React.FC<MacInstallGuideProps> = ({
  compact = false,
  macFilename = 'KeepVoice-Mac.dmg',
  locale = 'en',
}) => {
  const copy = MAC_INSTALL_GUIDE_BY_LOCALE[locale] ?? MAC_INSTALL_GUIDE_BY_LOCALE.en;
  const formatMacText = (text: string) => text.replace(/\{macFilename\}/g, macFilename);

  const settingsVisual = (
    <div
      dir={copy.dir}
      lang={locale}
      className="rounded-xl border border-slate-700/80 bg-[#111827] text-slate-100 shadow-lg overflow-hidden"
      role="img"
      aria-label={copy.visualAriaLabel}
    >
      {/* macOS Window Title Bar */}
      <div className="flex items-center justify-between border-b border-white/10 bg-[#1E293B] px-3.5 py-2 text-[11px] text-slate-300">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
        </div>
        <span className="font-semibold text-slate-100">{copy.windowTitle}</span>
        <span className="text-[10px] text-slate-400">{copy.windowPlatform}</span>
      </div>

      {/* Window Body: Sidebar + Security Pane */}
      <div className="grid grid-cols-1 sm:grid-cols-12">
        {/* Sidebar Mock */}
        <div className="sm:col-span-4 border-b sm:border-b-0 sm:border-e border-white/10 bg-white/[0.02] p-3 space-y-1.5 text-[11px]">
          <div className="rounded-md px-2.5 py-1.5 text-slate-400">{copy.sidebarGeneral}</div>
          <div className="rounded-md px-2.5 py-1.5 text-slate-400">{copy.sidebarAppearance}</div>
          <div className="flex items-center gap-2 rounded-md bg-teal-600/90 px-2.5 py-1.5 font-semibold text-white shadow-xs">
            <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{copy.sidebarPrivacySecurity}</span>
          </div>
          <div className="rounded-md px-2.5 py-1.5 text-slate-400">{copy.sidebarDesktopDock}</div>
        </div>

        {/* Detail Pane Mock */}
        <div className="sm:col-span-8 p-3.5 sm:p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-bold text-white">{copy.securityHeading}</p>
            <span className="text-[10px] font-medium text-teal-300">{copy.scrollHint}</span>
          </div>

          <div className="rounded-lg border border-white/10 bg-white/[0.04] p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-3 text-[11px] text-slate-300 pb-2 border-b border-white/10">
              <span>{copy.allowAppsLabel}</span>
              <span className="rounded bg-white/10 px-2 py-0.5 text-[10px] text-slate-200">
                {copy.allowAppsValue}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-0.5">
              <div className="space-y-0.5 text-[11px] leading-snug">
                <p className="font-semibold text-amber-200">{copy.blockedMessage}</p>
                <p className="text-[10px] text-slate-400">{copy.notNotarizedHint}</p>
              </div>
              <span className="inline-flex items-center justify-center rounded-md border border-teal-300 bg-teal-500 px-3 py-1.5 text-[11px] font-bold text-slate-950 shadow-sm ring-2 ring-teal-400/50 whitespace-nowrap shrink-0">
                {copy.openAnywayButton}
              </span>
            </div>
          </div>

          <p className="text-[10px] text-slate-400 leading-relaxed">{copy.visualFooterTip}</p>
        </div>
      </div>
    </div>
  );

  if (compact) {
    return (
      <div
        dir={copy.dir}
        lang={locale}
        className="space-y-3 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5"
      >
        <div className="flex items-start gap-2.5">
          <ShieldAlert className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1 text-xs text-slate-800 leading-relaxed">
            <p className="font-bold text-slate-900">{copy.compactTitle}</p>
            <p className="text-slate-700">{copy.compactBody}</p>
          </div>
        </div>
        {settingsVisual}
      </div>
    );
  }

  return (
    <section
      id="mac-first-launch"
      dir={copy.dir}
      lang={locale}
      aria-labelledby="mac-first-launch-heading"
      className="rounded-2xl border border-amber-200/90 bg-amber-50/55 p-6 md:p-8 space-y-6"
    >
      <div className="flex flex-col md:flex-row md:items-start gap-4">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 border border-amber-200 text-amber-800 shrink-0">
          <AlertTriangle className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="space-y-2 max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-amber-800">
            {copy.fullKicker}
          </p>
          <h2
            id="mac-first-launch-heading"
            className="font-display text-xl md:text-2xl font-bold tracking-tight text-slate-900"
          >
            {copy.fullHeading}
          </h2>
          <p className="text-sm text-slate-700 leading-relaxed">{copy.fullBody}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <ol className="lg:col-span-5 space-y-3 text-sm text-slate-800">
          {copy.steps.map((stepText, index) => (
            <li
              key={index}
              className="flex items-start gap-3 rounded-xl border border-slate-200/90 bg-white p-3.5"
            >
              <span className="font-mono-tabular text-xs font-bold text-teal-800 bg-teal-50 border border-teal-200 rounded-md px-2 py-0.5 shrink-0">
                0{index + 1}
              </span>
              <p className="text-xs sm:text-sm leading-relaxed">{formatMacText(stepText)}</p>
            </li>
          ))}
          <li className="flex items-center gap-2 px-1 text-xs font-medium text-teal-900">
            <CheckCircle2 className="h-4 w-4 text-teal-700 shrink-0" aria-hidden="true" />
            <span>{copy.oneTimeStepNote}</span>
          </li>
        </ol>

        <div className="lg:col-span-7">{settingsVisual}</div>
      </div>
    </section>
  );
};
