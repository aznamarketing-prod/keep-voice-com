import React, { useEffect, useMemo, useState } from 'react';
import { Download, ExternalLink, Heart, Laptop, ShieldCheck, X } from 'lucide-react';
import type { SiteLocale } from '../content/pricing';
import { getDesktopDownloadConfig } from '../desktop/downloadConfig';
import { MacInstallGuide } from './MacInstallGuide';

interface DesktopProModalProps {
  open: boolean;
  onClose: () => void;
  locale?: SiteLocale;
}

type OsTab = 'mac' | 'windows';

export const DesktopProModal: React.FC<DesktopProModalProps> = ({ open, onClose }) => {
  const downloadConfig = useMemo(() => getDesktopDownloadConfig(), []);

  const [osTab, setOsTab] = useState<OsTab>('mac');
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

  const isMac = osTab === 'mac';
  const primaryHref = isMac ? downloadConfig.macDmgUrl : downloadConfig.windowsExeUrl;
  const primaryFilename = isMac ? downloadConfig.macFilename : downloadConfig.windowsFilename;
  const primaryLabel = isMac ? 'Download for Mac (.dmg)' : 'Download for Windows (.exe)';
  const secondaryHref = isMac ? downloadConfig.windowsExeUrl : downloadConfig.macDmgUrl;
  const secondaryFilename = isMac ? downloadConfig.windowsFilename : downloadConfig.macFilename;
  const secondaryLabel = isMac ? 'Windows (.exe)' : 'macOS (.dmg)';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="desktop-pro-title"
        className="relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <img
              src="/icon.svg"
              alt="keep-voice.com app icon"
              referrerPolicy="no-referrer"
              className="h-10 w-10 rounded-xl border border-slate-200 shrink-0 shadow-xs"
            />
            <div className="space-y-0.5">
              <h2 id="desktop-pro-title" className="text-lg font-bold tracking-tight text-slate-900">
                keep-voice.com for Mac &amp; Windows
              </h2>
              <p className="text-xs text-slate-500">
                100% free &amp; open source (GPL-3.0-or-later) · Offline studio · Original 4K clarity
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Desktop App dialog"
            className="rounded-lg border border-slate-200 bg-slate-50 p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 min-h-[36px] min-w-[36px] flex items-center justify-center transition-colors"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5 space-y-5 sm:space-y-6">
          {/* Plain-English Comparison */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-b border-slate-200 pb-5">
            <div className="space-y-1.5 rounded-xl bg-slate-50 border border-slate-200/80 p-3.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Browser Studio (This Website)
              </h3>
              <ul className="space-y-1 text-xs text-slate-600 leading-relaxed list-disc ps-4">
                <li>Works right here with nothing to install and zero cloud uploads.</li>
                <li>Great for short clips; large videos automatically split into safe parts.</li>
              </ul>
            </div>

            <div className="space-y-1.5 rounded-xl bg-teal-50/60 border border-teal-200/80 p-3.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-teal-800">
                Desktop App (Free · Unrestricted)
              </h3>
              <ul className="space-y-1 text-xs text-slate-700 leading-relaxed list-disc ps-4">
                <li>
                  Long videos in one lossless 4K/HD file without browser splitting (16 GB RAM
                  recommended over ~1 hour).
                </li>
                <li>
                  Drag-and-drop folder batch queue, Balanced / Max Power CPU modes, and zero
                  license keys or trial limits.
                </li>
              </ul>
            </div>
          </div>

          {/* Direct Cloudflare R2 Installer Downloads + OS Steps */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-900">Direct Offline Installer</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Standalone {isMac ? 'macOS disk image (.dmg)' : 'Windows installer (.exe)'} with
                  everything bundled inside—works 100% offline with zero network calls or
                  auto-updater.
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
              <span>All builds are verified against GPL/LGPL source compliance in CI.</span>
              <a
                href={downloadConfig.checksumsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-teal-800 hover:text-teal-900 underline underline-offset-2"
              >
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Verify SHA-256 checksums ({downloadConfig.checksumsFilename})</span>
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
                  macOS (Silicon &amp; Intel)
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
                  Windows 10 &amp; 11
                </button>
              </div>

              {isMac ? (
                <div className="space-y-4">
                  <ol className="space-y-1.5 text-xs text-slate-700 list-decimal ps-5 leading-relaxed">
                    <li>
                      Open <strong className="text-teal-800">{downloadConfig.macFilename}</strong>{' '}
                      and drag <strong className="text-slate-900">KeepVoice.app</strong> into your{' '}
                      <strong className="text-slate-900">Applications</strong> folder.
                    </li>
                    <li>
                      Double-click <strong className="text-slate-900">KeepVoice</strong> once, then
                      open <strong className="text-slate-900">System Settings → Privacy &amp; Security</strong>{' '}
                      and click <strong className="text-slate-900">Open Anyway</strong> (see visual
                      guide below).
                    </li>
                    <li>
                      Drop any video or entire folder to export long clean MP4 and WAV files
                      immediately—no activation key required (16 GB RAM recommended over ~1 hour).
                    </li>
                  </ol>

                  <MacInstallGuide compact macFilename={downloadConfig.macFilename} />

                  {/* Branded macOS DMG Installer Visual Preview */}
                  <div className="rounded-xl border border-slate-800 bg-[#0F172A] p-3.5 text-slate-100 shadow-md">
                    <div className="flex items-center justify-between text-[11px] text-slate-400 pb-2.5 border-b border-white/10">
                      <div className="flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-white/20" aria-hidden="true" />
                        <span className="h-2.5 w-2.5 rounded-full bg-white/20" aria-hidden="true" />
                        <span className="h-2.5 w-2.5 rounded-full bg-white/20" aria-hidden="true" />
                      </div>
                      <span className="font-semibold text-slate-200">
                        {downloadConfig.macFilename}
                      </span>
                      <span>Offline Installer</span>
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
                        <span className="text-[10px] text-slate-400">Drag to install</span>
                      </div>

                      <div className="flex flex-col items-center gap-2">
                        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-2.5 flex items-center justify-center h-[68px] w-[68px]">
                          <Laptop className="h-8 w-8 text-slate-300" aria-hidden="true" />
                        </div>
                        <span className="text-[11px] font-medium text-slate-300">Applications</span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <ol className="space-y-1.5 text-xs text-slate-700 list-decimal ps-5 leading-relaxed">
                  <li>
                    Double-click{' '}
                    <strong className="text-teal-800">{downloadConfig.windowsFilename}</strong> to
                    install the standalone offline app—no extra downloads or developer tools
                    required.
                  </li>
                  <li>
                    If Windows SmartScreen prompts on first launch, click <strong>More info</strong>{' '}
                    → <strong>Run anyway</strong>.
                  </li>
                  <li>
                    Drop single videos or whole folders to clean locally with zero limits and no
                    activation key required (16 GB RAM recommended over ~1 hour).
                  </li>
                </ol>
              )}
            </div>
          </div>

          {/* Voluntary Ko-fi Support Strip + Open-Source Attribution */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3.5">
            <div className="space-y-0.5 text-xs text-slate-700">
              <p className="inline-flex items-center gap-1.5 font-semibold text-slate-900">
                <ShieldCheck className="h-4 w-4 text-teal-700 shrink-0" aria-hidden="true" />
                <span>Free &amp; open source under GPL-3.0-or-later</span>
              </p>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Optional Ko-fi tips help cover installer hosting, domain costs, and ongoing audio
                testing — strictly voluntary with zero perks or locked features.
              </p>
            </div>
            <a
              href={downloadConfig.kofiUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50 px-3.5 py-2 text-xs font-semibold text-teal-800 hover:bg-teal-100 transition-colors whitespace-nowrap shrink-0"
            >
              <Heart className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Support on Ko-fi</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
