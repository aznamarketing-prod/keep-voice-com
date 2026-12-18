import React, { useEffect, useState } from 'react';
import { Check, CheckCircle2, Laptop, Loader2, ShieldCheck, WifiOff } from 'lucide-react';
import { getOfflineTrustForLocale } from '../content/offlineTrust';
import type { SiteLocale } from '../content/pricing';
import { checkAirplaneModeEngineReady, preCacheAirplaneModeEngine } from '../storage/localVault';
import { renderBidiText } from './PricingSection';

interface OfflineTrustPanelProps {
  locale?: SiteLocale;
  onOpenDesktopApp: () => void;
}

type PrepareStatus = 'idle' | 'preparing' | 'ready' | 'offline-error' | 'generic-error';

export const OfflineTrustPanel: React.FC<OfflineTrustPanelProps> = ({
  locale = 'en',
  onOpenDesktopApp,
}) => {
  const copy = getOfflineTrustForLocale(locale);
  const isRtl = copy.dir === 'rtl';
  const [status, setStatus] = useState<PrepareStatus>('idle');

  useEffect(() => {
    let cancelled = false;
    void checkAirplaneModeEngineReady().then((ready) => {
      if (!cancelled && ready) {
        setStatus('ready');
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const handlePrepareOffline = async () => {
    if (status === 'preparing') return;
    setStatus('preparing');
    const pathname = typeof window !== 'undefined' ? window.location.pathname : undefined;
    const outcome = await preCacheAirplaneModeEngine(pathname);
    if (outcome.ok) {
      setStatus('ready');
    } else if (outcome.offline) {
      setStatus('offline-error');
    } else {
      setStatus('generic-error');
    }
  };

  return (
    <section
      id="offline-verify"
      aria-labelledby={`offline-verify-heading-${locale}`}
      dir={copy.dir}
      lang={copy.locale}
      className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 md:p-8 space-y-6"
    >
      <div className="max-w-3xl space-y-2.5">
        <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-teal-700">
          <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{renderBidiText(copy.kicker, isRtl)}</span>
        </p>
        <h2
          id={`offline-verify-heading-${locale}`}
          className="font-display text-xl md:text-2xl font-bold ltr:tracking-tight rtl:tracking-normal leading-snug text-slate-900"
          style={{ textWrap: 'balance' }}
        >
          {renderBidiText(copy.headline, isRtl)}
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          {renderBidiText(copy.reassurance, isRtl)}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* Path 1: Browser Airplane-Mode Verification Test */}
        <article className="rounded-xl border border-slate-200 bg-white p-5 md:p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="space-y-1.5">
              <p className="inline-flex items-center gap-2 text-xs font-semibold text-teal-700">
                <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{renderBidiText(copy.browserPath.badge, isRtl)}</span>
              </p>
              <h3 className="font-display text-lg font-bold ltr:tracking-tight rtl:tracking-normal leading-snug text-slate-900">
                {renderBidiText(copy.browserPath.title, isRtl)}
              </h3>
            </div>

            <ol className="space-y-2.5 border-t border-slate-100 pt-4 text-sm text-slate-700">
              {copy.browserPath.steps.map((step, idx) => (
                <li key={step} className="flex items-start gap-2.5">
                  <span className="font-mono-tabular text-xs font-bold text-teal-700 pt-0.5 shrink-0">
                    {`0${idx + 1}.`}
                  </span>
                  <span className="leading-relaxed">{renderBidiText(step, isRtl)}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="space-y-2 pt-1">
            <button
              type="button"
              onClick={() => void handlePrepareOffline()}
              disabled={status === 'preparing'}
              className={`inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 min-h-[44px] whitespace-normal sm:whitespace-nowrap text-center leading-relaxed ${
                status === 'ready'
                  ? 'border border-emerald-200 bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
                  : 'bg-teal-700 text-white hover:bg-teal-800 disabled:opacity-70'
              }`}
            >
              {status === 'preparing' ? (
                <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
              ) : status === 'ready' ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" aria-hidden="true" />
              ) : (
                <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>
                {renderBidiText(
                  status === 'preparing'
                    ? copy.browserPath.ctaPreparing
                    : status === 'ready'
                      ? copy.browserPath.ctaReady
                      : copy.browserPath.ctaIdle,
                  isRtl
                )}
              </span>
            </button>

            {status === 'ready' && (
              <p className="text-xs text-emerald-800 leading-relaxed">
                {renderBidiText(copy.browserPath.statusReadyDetail, isRtl)}
              </p>
            )}
            {status === 'offline-error' && (
              <p role="status" className="text-xs text-amber-800 leading-relaxed">
                {renderBidiText(copy.browserPath.statusOfflineError, isRtl)}
              </p>
            )}
            {status === 'generic-error' && (
              <p role="status" className="text-xs text-rose-700 leading-relaxed">
                {renderBidiText(copy.browserPath.statusGenericError, isRtl)}
              </p>
            )}
          </div>
        </article>

        {/* Path 2: Standalone Offline Desktop App */}
        <article className="rounded-xl border border-slate-800 bg-[#0F172A] p-5 md:p-6 text-white flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="space-y-1.5">
              <p className="inline-flex items-center gap-2 text-xs font-semibold text-teal-400">
                <Laptop className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{renderBidiText(copy.desktopPath.badge, isRtl)}</span>
              </p>
              <h3 className="font-display text-lg font-bold ltr:tracking-tight rtl:tracking-normal leading-snug text-white">
                {renderBidiText(copy.desktopPath.title, isRtl)}
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {renderBidiText(copy.desktopPath.body, isRtl)}
              </p>
            </div>

            <ul className="space-y-2 border-t border-white/10 pt-4 text-sm text-slate-100">
              {copy.desktopPath.bullets.map((bullet) => (
                <li key={bullet} className="flex items-start gap-2.5">
                  <Check className="h-4 w-4 text-teal-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <span className="leading-relaxed">{renderBidiText(bullet, isRtl)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-1">
            <button
              type="button"
              onClick={onOpenDesktopApp}
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-teal-500 px-5 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-teal-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 min-h-[44px] whitespace-normal sm:whitespace-nowrap text-center leading-relaxed"
            >
              <Laptop className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{renderBidiText(copy.desktopPath.ctaLabel, isRtl)}</span>
            </button>
          </div>
        </article>
      </div>
    </section>
  );
};
