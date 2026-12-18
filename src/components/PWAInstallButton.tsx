import React, { useState } from 'react';
import { Download, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import type { SiteLocale } from '../content/pricing';
import { SITE_CHROME } from '../content/siteChrome';

interface PWAInstallButtonProps {
  locale?: SiteLocale;
  onFallbackSelectVideo?: () => void;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  locale = 'en',
  onFallbackSelectVideo,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const chrome = SITE_CHROME[locale];
  const labels = chrome.studioHeaderAction;

  if (isInstalled) {
    return onFallbackSelectVideo ? (
      <button
        type="button"
        onClick={onFallbackSelectVideo}
        className="inline-flex items-center gap-1.5 sm:gap-2 rounded-lg bg-teal-700 px-2 sm:px-4 py-2 text-[11px] sm:text-sm font-semibold text-white transition-colors hover:bg-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 whitespace-nowrap shrink-0 min-h-[40px] touch-manipulation leading-relaxed"
      >
        {labels.chooseVideo}
      </button>
    ) : null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="inline-flex items-center gap-1.5 sm:gap-2 rounded-lg bg-teal-700 px-2 sm:px-4 py-2 text-[11px] sm:text-sm font-semibold text-white transition-colors hover:bg-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 whitespace-nowrap shrink-0 min-h-[40px] touch-manipulation leading-relaxed"
      >
        <Download className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
        <span className="sm:hidden">{labels.installMobile}</span>
        <span className="hidden sm:inline">{labels.installDesktop}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex items-center gap-1.5 sm:gap-2 rounded-lg border border-slate-300 bg-white px-2 sm:px-4 py-2 text-[11px] sm:text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 whitespace-nowrap shrink-0 min-h-[40px] touch-manipulation leading-relaxed"
        >
          {labels.installIos}
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            dir={chrome.dir}
            lang={locale}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          >
            <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl text-start">
              <div className="flex items-start justify-between gap-4">
                <h2 id="ios-install-title" className="text-lg font-bold text-slate-900 leading-relaxed">
                  {labels.iosModalTitle}
                </h2>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label={labels.iosModalCloseAria}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 min-h-[36px] min-w-[36px] flex items-center justify-center"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <ol className="mt-4 space-y-2 text-sm text-slate-600 leading-relaxed">
                {labels.iosModalSteps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-6 w-full rounded-xl bg-teal-700 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 min-h-[44px]"
              >
                {labels.iosModalConfirm}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return onFallbackSelectVideo ? (
    <button
      type="button"
      onClick={onFallbackSelectVideo}
      className="inline-flex items-center gap-1.5 sm:gap-2 rounded-lg bg-teal-700 px-2 sm:px-4 py-2 text-[11px] sm:text-sm font-semibold text-white transition-colors hover:bg-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 whitespace-nowrap shrink-0 min-h-[40px] touch-manipulation leading-relaxed"
    >
      {labels.chooseVideo}
    </button>
  ) : null;
};
