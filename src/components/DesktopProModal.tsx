import React, { useEffect, useMemo, useState } from 'react';
import { Download, ExternalLink, Globe, Heart, Laptop, ShieldCheck, X } from 'lucide-react';
import { DESKTOP_MODAL_COPY_BY_LOCALE } from '../content/desktopDownloadUi';
import { LOCALE_REGISTRY, type SiteLocale } from '../content/pricing';
import { getDesktopDownloadConfig } from '../desktop/downloadConfig';
import { MacInstallGuide } from './MacInstallGuide';

interface DesktopProModalProps {
  open: boolean;
  onClose: () => void;
  locale?: SiteLocale;
  onSelectLocale?: (locale: SiteLocale) => void;
}

type OsTab = 'mac' | 'windows';

export const DesktopProModal: React.FC<DesktopProModalProps> = ({
  open,
  onClose,
  locale = 'en',
  onSelectLocale,
}) => {
  const downloadConfig = useMemo(() => getDesktopDownloadConfig(), []);
  const [modalLocale, setModalLocale] = useState<SiteLocale>(locale);
  const [osTab, setOsTab] = useState<OsTab>('mac');

  useEffect(() => {
    setModalLocale(locale);
  }, [locale]);

  useEffect(() => {
    if (typeof navigator !== 'undefined' && /win/i.test(navigator.platform || navigator.userAgent)) {
      setOsTab('windows');
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const copy = DESKTOP_MODAL_COPY_BY_LOCALE[modalLocale] ?? DESKTOP_MODAL_COPY_BY_LOCALE.en;
  const isMac = osTab === 'mac';
  const primaryHref = isMac ? downloadConfig.macDmgUrl : downloadConfig.windowsExeUrl;
  const primaryFilename = isMac ? downloadConfig.macFilename : downloadConfig.windowsFilename;
  const primaryLabel = isMac ? copy.downloadMacButton : copy.downloadWindowsButton;
  const secondaryHref = isMac ? downloadConfig.windowsExeUrl : downloadConfig.macDmgUrl;
  const secondaryFilename = isMac ? downloadConfig.windowsFilename : downloadConfig.macFilename;
  const secondaryLabel = isMac ? copy.secondaryWindowsButton : copy.secondaryMacButton;

  const formatFilename = (tpl: string) =>
    tpl
      .replace(/\{macFilename\}/g, downloadConfig.macFilename)
      .replace(/\{windowsFilename\}/g, downloadConfig.windowsFilename)
      .replace(/\{file\}/g, downloadConfig.checksumsFilename);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        dir={copy.dir}
        lang={modalLocale}
        aria-modal="true"
        aria-labelledby="desktop-pro-title"
        className="relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl"
      >
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <img
              src="/icon.svg"
              alt="keep-voice.com"
              referrerPolicy="no-referrer"
              className="h-10 w-10 rounded-xl border border-slate-200 shrink-0 shadow-xs"
            />
            <div className="space-y-0.5 min-w-0">
              <h2 id="desktop-pro-title" className="text-lg font-bold tracking-tight text-slate-900">
                {copy.title}
              </h2>
              <p className="text-xs text-slate-500">{copy.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 min-h-[36px]">
              <Globe className="h-3.5 w-3.5 text-teal-700 shrink-0" aria-hidden="true" />
              <span className="sr-only">{copy.languageSelectLabel}</span>
              <select
                aria-label={copy.languageSelectLabel}
                value={modalLocale}
                onChange={(e) => {
                  const next = e.target.value as SiteLocale;
                  setModalLocale(next);
                  onSelectLocale?.(next);
                }}
                className="bg-transparent text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer"
              >
                {LOCALE_REGISTRY.map((item) => (
                  <option key={item.locale} value={item.locale}>
                    {item.nativeName} ({item.langCode})
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={onClose}
              aria-label={copy.closeAria}
              className="rounded-lg border border-slate-200 bg-slate-50 p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 min-h-[36px] min-w-[36px] flex items-center justify-center transition-colors"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5 space-y-5 sm:space-y-6">
          {/* Plain-Language Comparison */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-b border-slate-200 pb-5">
            <div className="space-y-1.5 rounded-xl bg-slate-50 border border-slate-200/80 p-3.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {copy.browserCardTitle}
              </h3>
              <ul className="space-y-1 text-xs text-slate-600 leading-relaxed list-disc ps-4">
                <li>{copy.browserBullets[0]}</li>
                <li>{copy.browserBullets[1]}</li>
              </ul>
            </div>

            <div className="space-y-1.5 rounded-xl bg-teal-50/60 border border-teal-200/80 p-3.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-teal-800">
                {copy.desktopCardTitle}
              </h3>
              <ul className="space-y-1 text-xs text-slate-700 leading-relaxed list-disc ps-4">
                <li>{copy.desktopBullets[0]}</li>
                <li>{copy.desktopBullets[1]}</li>
              </ul>
              <p className="text-[11px] font-medium text-teal-900 pt-0.5">
                {copy.desktopAppLanguagesNote}
              </p>
            </div>
          </div>

          {/* Direct Cloudflare R2 Installer Downloads + OS Steps */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-900">{copy.directInstallerHeading}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {isMac ? copy.directInstallerBodyMac : copy.directInstallerBodyWindows}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <a
                  href={primaryHref}
                  download={primaryFilename}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800 shadow-sm min-h-[44px] whitespace-nowrap transition-colors"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  {primaryLabel}
                </a>
                <a
                  href={secondaryHref}
                  download={secondaryFilename}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 min-h-[44px] whitespace-nowrap transition-colors"
                >
                  <Download className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                  {secondaryLabel}
                </a>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
              <span>{copy.ciComplianceNote}</span>
              <a
                href={downloadConfig.checksumsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-teal-800 hover:text-teal-900 underline underline-offset-2"
              >
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{formatFilename(copy.verifyChecksumsLabel)}</span>
                <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
              </a>
            </div>

            {/* OS Setup Guide Tabs */}
            <div className="space-y-3 pt-1">
              <div className="grid grid-cols-2 sm:inline-flex rounded-xl border border-slate-200 bg-white p-1 gap-1 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setOsTab('mac')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap truncate transition-colors ${
                    isMac
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {copy.osTabMac}
                </button>
                <button
                  type="button"
                  onClick={() => setOsTab('windows')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap truncate transition-colors ${
                    !isMac
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {copy.osTabWindows}
                </button>
              </div>

              {isMac ? (
                <div className="space-y-4">
                  <ol className="space-y-1.5 text-xs text-slate-700 list-decimal ps-5 leading-relaxed">
                    <li>{formatFilename(copy.macSteps.step1)}</li>
                    <li>{formatFilename(copy.macSteps.step2)}</li>
                    <li>{formatFilename(copy.macSteps.step3)}</li>
                  </ol>

                  <MacInstallGuide
                    compact
                    macFilename={downloadConfig.macFilename}
                    locale={modalLocale}
                  />

                  {/* Branded macOS DMG Installer Visual Preview */}
                  <div
                    dir="ltr"
                    className="rounded-xl border border-slate-800 bg-[#0F172A] p-3.5 text-slate-100 shadow-md"
                  >
                    <div className="flex items-center justify-between text-[11px] text-slate-400 pb-2.5 border-b border-white/10">
                      <div className="flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-white/20" aria-hidden="true" />
                        <span className="h-2.5 w-2.5 rounded-full bg-white/20" aria-hidden="true" />
                        <span className="h-2.5 w-2.5 rounded-full bg-white/20" aria-hidden="true" />
                      </div>
                      <span className="font-semibold text-slate-200">
                        {downloadConfig.macFilename}
                      </span>
                      <span>{copy.dmgPreview.offlineInstallerLabel}</span>
                    </div>
                    <div className="flex items-center justify-center gap-8 sm:gap-12 py-5">
                      <div className="flex flex-col items-center gap-2">
                        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-2.5">
                          <img
                            src="/icon.svg"
                            alt="KeepVoice.app icon"
                            referrerPolicy="no-referrer"
                            className="h-12 w-12 rounded-xl"
                          />
                        </div>
                        <span className="text-[11px] font-medium text-slate-100">
                          KeepVoice.app
                        </span>
                      </div>

                      <div
                        className="flex flex-col items-center gap-1 text-teal-400"
                        aria-hidden="true"
                      >
                        <svg width="42" height="18" viewBox="0 0 42 18" fill="none">
                          <path
                            d="M2 9H38M38 9L30 2M38 9L30 16"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        <span className="text-[10px] text-slate-400">
                          {copy.dmgPreview.dragToInstallLabel}
                        </span>
                      </div>

                      <div className="flex flex-col items-center gap-2">
                        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-2.5 flex items-center justify-center h-[68px] w-[68px]">
                          <Laptop className="h-8 w-8 text-slate-300" aria-hidden="true" />
                        </div>
                        <span className="text-[11px] font-medium text-slate-300">
                          {copy.dmgPreview.applicationsLabel}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <ol className="space-y-1.5 text-xs text-slate-700 list-decimal ps-5 leading-relaxed">
                  <li>{formatFilename(copy.windowsSteps.step1)}</li>
                  <li>{formatFilename(copy.windowsSteps.step2)}</li>
                  <li>{formatFilename(copy.windowsSteps.step3)}</li>
                </ol>
              )}
            </div>
          </div>

          {/* Voluntary Ko-fi Support Strip + Open-Source Attribution */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3.5">
            <div className="space-y-0.5 text-xs text-slate-700">
              <p className="inline-flex items-center gap-1.5 font-semibold text-slate-900">
                <ShieldCheck className="h-4 w-4 text-teal-700 shrink-0" aria-hidden="true" />
                <span>{copy.kofiFooterTitle}</span>
              </p>
              <p className="text-[11px] text-slate-500 leading-relaxed">{copy.kofiFooterBody}</p>
            </div>
            <a
              href={downloadConfig.kofiUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50 px-3.5 py-2 text-xs font-semibold text-teal-800 hover:bg-teal-100 transition-colors whitespace-nowrap shrink-0"
            >
              <Heart className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{copy.kofiButton}</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
