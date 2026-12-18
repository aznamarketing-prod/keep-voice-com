import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Mail, MessageCircle, Send, Share2, X } from 'lucide-react';
import type { SiteLocale } from '../content/pricing';
import { LOCALE_REGISTRY } from '../content/pricing';
import { buildShareUrls, SHARE_LABELS_BY_LOCALE } from '../content/shareLabels';
import { getPathForRoute, type AppRouteId } from '../content/useCases';
import { SITE_ORIGIN } from '../seo/routeSeo';

export interface ShareButtonProps {
  locale?: SiteLocale;
  route?: AppRouteId;
  customTitle?: string;
  variant?: 'header' | 'inline' | 'card' | 'footer';
  className?: string;
}

function getLocaleDir(locale: SiteLocale): 'ltr' | 'rtl' {
  return LOCALE_REGISTRY.find((item) => item.locale === locale)?.dir ?? 'ltr';
}

const XMarkIcon: React.FC<{ className?: string }> = ({ className = 'h-3.5 w-3.5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const FacebookMarkIcon: React.FC<{ className?: string }> = ({ className = 'h-3.5 w-3.5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
    <path d="M13.5 21v-8.1h2.7l.4-3.15h-3.1V7.73c0-.91.25-1.53 1.56-1.53h1.67V3.38c-.29-.04-1.28-.13-2.43-.13-2.4 0-4.05 1.47-4.05 4.16v2.34H7.5v3.15h2.75V21h3.25z" />
  </svg>
);

export const ShareButton: React.FC<ShareButtonProps> = ({
  locale = 'en',
  route = 'studio',
  customTitle,
  variant = 'inline',
  className = '',
}) => {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const labels = SHARE_LABELS_BY_LOCALE[locale];
  const dir = getLocaleDir(locale);
  const sharePath = getPathForRoute(route);
  const shareUrl = `${SITE_ORIGIN}${sharePath === '/' ? '/' : sharePath}`;
  const shareTitle = customTitle ?? labels.defaultShareTitle;
  const shareText = labels.defaultShareText;

  const urls = buildShareUrls({
    url: shareUrl,
    text: shareText,
    subject: labels.emailSubject,
  });

  useEffect(() => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      setCanNativeShare(true);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('pointerdown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('pointerdown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const handleCopy = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2200);
      }
    } catch {
      // Clipboard blocked in restricted frames
    }
  };

  const handleNativeShare = async () => {
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: shareUrl,
        });
        setOpen(false);
      }
    } catch {
      // User dismissed share sheet or share unavailable
    }
  };

  if (variant === 'card') {
    return (
      <div
        dir={dir}
        lang={locale}
        className={`rounded-xl border border-teal-200/80 bg-teal-50/55 p-4 space-y-3 ${className}`}
      >
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-bold text-teal-900">
            <Share2 className="h-3.5 w-3.5 text-teal-700 shrink-0" aria-hidden="true" />
            <span>{labels.postExportTitle}</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">{labels.postExportBody}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canNativeShare && (
            <button
              type="button"
              onClick={() => void handleNativeShare()}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-800 transition-colors min-h-[36px]"
            >
              <Share2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{labels.nativeShare}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors min-h-[36px]"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-teal-700 shrink-0" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-slate-600 shrink-0" aria-hidden="true" />
            )}
            <span>{copied ? labels.copied : labels.copyLink}</span>
          </button>

          <a
            href={urls.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors min-h-[36px]"
          >
            <MessageCircle className="h-3.5 w-3.5 text-teal-700 shrink-0" aria-hidden="true" />
            <span>{labels.whatsapp}</span>
          </a>

          <a
            href={urls.telegram}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors min-h-[36px]"
          >
            <Send className="h-3.5 w-3.5 text-teal-700 shrink-0" aria-hidden="true" />
            <span>{labels.telegram}</span>
          </a>

          <a
            href={urls.twitter}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors min-h-[36px]"
          >
            <XMarkIcon className="h-3.5 w-3.5 text-slate-700 shrink-0" />
            <span>{labels.xLabel}</span>
          </a>

          <a
            href={urls.facebook}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors min-h-[36px]"
          >
            <FacebookMarkIcon className="h-3.5 w-3.5 text-slate-700 shrink-0" />
            <span>{labels.facebook}</span>
          </a>

          <a
            href={urls.email}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors min-h-[36px]"
          >
            <Mail className="h-3.5 w-3.5 text-slate-700 shrink-0" aria-hidden="true" />
            <span>{labels.email}</span>
          </a>
        </div>
      </div>
    );
  }

  const triggerClassName =
    variant === 'header'
      ? 'inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 sm:px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 min-h-[40px] whitespace-nowrap'
      : variant === 'footer'
        ? 'inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 min-h-[36px] whitespace-nowrap'
        : 'inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 hover:border-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 min-h-[44px] whitespace-nowrap';

  return (
    <div ref={containerRef} dir={dir} lang={locale} className={`relative inline-block ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={labels.menuTitle}
        className={triggerClassName}
      >
        <Share2 className="h-3.5 w-3.5 text-teal-700 shrink-0" aria-hidden="true" />
        <span className={variant === 'header' ? 'hidden sm:inline' : ''}>{labels.buttonLabel}</span>
      </button>

      {open && (
        <div
          role="menu"
          className={`absolute end-0 w-64 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl shadow-slate-900/12 z-50 ${
            variant === 'footer' ? 'bottom-full mb-2' : 'top-full mt-2'
          }`}
        >
          <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 border-b border-slate-100 mb-1">
            <span className="text-[11px] font-semibold text-slate-600 truncate">
              {labels.menuTitle}
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {canNativeShare && (
            <button
              role="menuitem"
              type="button"
              onClick={() => void handleNativeShare()}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-start text-xs font-semibold text-teal-800 bg-teal-50/70 hover:bg-teal-100/70 transition-colors mb-1 min-h-[38px]"
            >
              <Share2 className="h-3.5 w-3.5 text-teal-700 shrink-0" aria-hidden="true" />
              <span>{labels.nativeShare}</span>
            </button>
          )}

          <button
            role="menuitem"
            type="button"
            onClick={() => void handleCopy()}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-start text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors min-h-[38px]"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-teal-700 shrink-0" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-slate-500 shrink-0" aria-hidden="true" />
            )}
            <span>{copied ? labels.copied : labels.copyLink}</span>
          </button>

          <div className="my-1 border-t border-slate-100" />

          <a
            role="menuitem"
            href={urls.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-start text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors min-h-[36px]"
          >
            <MessageCircle className="h-3.5 w-3.5 text-teal-700 shrink-0" aria-hidden="true" />
            <span>{labels.whatsapp}</span>
          </a>

          <a
            role="menuitem"
            href={urls.telegram}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-start text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors min-h-[36px]"
          >
            <Send className="h-3.5 w-3.5 text-teal-700 shrink-0" aria-hidden="true" />
            <span>{labels.telegram}</span>
          </a>

          <a
            role="menuitem"
            href={urls.twitter}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-start text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors min-h-[36px]"
          >
            <XMarkIcon className="h-3.5 w-3.5 text-slate-700 shrink-0" />
            <span>{labels.xLabel}</span>
          </a>

          <a
            role="menuitem"
            href={urls.facebook}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-start text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors min-h-[36px]"
          >
            <FacebookMarkIcon className="h-3.5 w-3.5 text-slate-700 shrink-0" />
            <span>{labels.facebook}</span>
          </a>

          <a
            role="menuitem"
            href={urls.email}
            onClick={() => setOpen(false)}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-start text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors min-h-[36px]"
          >
            <Mail className="h-3.5 w-3.5 text-slate-700 shrink-0" aria-hidden="true" />
            <span>{labels.email}</span>
          </a>
        </div>
      )}
    </div>
  );
};
