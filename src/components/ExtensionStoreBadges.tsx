import React from 'react';
import { ArrowRight } from 'lucide-react';
import { EXTENSION_COPY_BY_LOCALE, EXTENSION_LINKS } from '../content/extension';
import type { SiteLocale } from '../content/pricing';
import { renderBidiText } from './PricingSection';

function ChromeIcon({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="24" cy="24" r="22" fill="#FFFFFF" />
      <path
        fill="#EA4335"
        d="M24 2a22 22 0 0 1 19.05 11H24a11 11 0 0 0-9.53 5.5L8.27 7.77A21.93 21.93 0 0 1 24 2Z"
      />
      <path
        fill="#FBBC05"
        d="M43.05 13A22 22 0 0 1 24 46l9.53-16.5A11 11 0 0 0 24 13h19.05Z"
      />
      <path
        fill="#34A853"
        d="M24 46A22 22 0 0 1 8.27 7.77l6.2 10.73A11 11 0 0 0 33.53 29.5L24 46Z"
      />
      <circle cx="24" cy="24" r="10.5" fill="#FFFFFF" />
      <circle cx="24" cy="24" r="8.2" fill="#4285F4" />
    </svg>
  );
}

function FirefoxIcon({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id="ff-globe" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#6E78FF" />
          <stop offset="55%" stopColor="#3B42C4" />
          <stop offset="100%" stopColor="#261B6B" />
        </radialGradient>
        <linearGradient id="ff-flame" x1="15%" y1="10%" x2="88%" y2="88%">
          <stop offset="0%" stopColor="#FFD23F" />
          <stop offset="45%" stopColor="#FF7A1A" />
          <stop offset="100%" stopColor="#E11D48" />
        </linearGradient>
      </defs>
      <circle cx="24" cy="24" r="15.5" fill="url(#ff-globe)" />
      <path
        fill="url(#ff-flame)"
        d="M39.9 12.1c1.7 3.1 2.7 6.6 2.7 10.4 0 11.4-9.2 20.6-20.6 20.6-11.2 0-20.3-8.9-20.6-20-.1-5.6 2-10.7 5.5-14.5-.2 2.4.4 4.8 1.8 6.8-.5-4.3 1.4-8.8 5.2-11.4-1.3 2.5-1.3 5.5-.1 8 1.4-2.8 4.4-4.7 7.8-4.8-1.5 1.1-2.5 2.7-2.8 4.5 2.1-.6 4.4-.2 6.1 1.1-2.3.7-4.1 2.3-4.9 4.5-1.3 3.4-.3 7.3 2.5 9.6 3.5 2.9 8.7 2.8 12.1-.2 3.3-2.9 4.3-7.6 2.7-11.6-.9-2.2-2.4-4-4.3-5.2 2.5.4 5 1.5 7.3 2.2Z"
      />
      <circle cx="24" cy="24.5" r="7.5" fill="url(#ff-globe)" opacity="0.92" />
      <path
        fill="#FFD23F"
        d="M17.2 28.4c2.4 3.4 7.2 4.6 11.1 2.7 2.7-1.3 4.6-3.7 5.2-6.5.2 5.4-3.7 10.5-9.4 11.2-5 .6-9.8-2.3-11.6-6.9 1.3.5 3.1.2 4.7-.5Z"
        opacity="0.9"
      />
    </svg>
  );
}

export interface ExtensionStoreBadgesProps {
  locale: SiteLocale;
  size?: 'sm' | 'md';
  tone?: 'dark' | 'light';
  className?: string;
}

export const ExtensionStoreBadges: React.FC<ExtensionStoreBadgesProps> = ({
  locale,
  size = 'md',
  tone = 'dark',
  className = '',
}) => {
  const copy = EXTENSION_COPY_BY_LOCALE[locale];
  const isRtl = copy.dir === 'rtl';
  const t = (text: string) => (isRtl ? renderBidiText(text, true) : text);

  const baseButton =
    size === 'sm'
      ? 'inline-flex items-center gap-2.5 rounded-xl px-3 py-2 min-h-[44px] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 hover:-translate-y-0.5'
      : 'inline-flex items-center gap-3 rounded-xl px-4 py-2.5 min-h-[52px] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 hover:-translate-y-0.5';

  const toneClasses =
    tone === 'dark'
      ? 'bg-slate-900 text-white border border-slate-900 hover:bg-slate-800 shadow-sm'
      : 'bg-white text-slate-900 border border-slate-300 hover:border-slate-400 hover:bg-slate-50 shadow-sm';

  const leadColor = tone === 'dark' ? 'text-slate-300' : 'text-slate-500';
  const iconSize = size === 'sm' ? 'h-5 w-5 shrink-0' : 'h-7 w-7 shrink-0';
  const leadSize = size === 'sm' ? 'text-[10px] leading-tight' : 'text-[11px] leading-tight';
  const nameSize =
    size === 'sm'
      ? 'text-xs font-display font-bold leading-tight whitespace-nowrap'
      : 'text-sm font-display font-bold leading-tight whitespace-nowrap';

  return (
    <div dir={copy.dir} className={`flex flex-wrap items-center gap-2.5 ${className}`}>
      <a
        href={EXTENSION_LINKS.chromeWebStoreUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={copy.badges.chromeAria}
        data-testid="badge-chrome-web-store"
        className={`${baseButton} ${toneClasses}`}
      >
        <ChromeIcon className={iconSize} />
        <span className="flex flex-col items-start text-start min-w-0">
          <span className={`${leadSize} ${leadColor}`}>{t(copy.badges.chromeLeadIn)}</span>
          <span dir="ltr" className={nameSize}>
            {copy.badges.chromeStoreName}
          </span>
        </span>
      </a>

      <a
        href={EXTENSION_LINKS.firefoxAddonsUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={copy.badges.firefoxAria}
        data-testid="badge-firefox-addons"
        className={`${baseButton} ${toneClasses}`}
      >
        <FirefoxIcon className={iconSize} />
        <span className="flex flex-col items-start text-start min-w-0">
          <span className={`${leadSize} ${leadColor}`}>{t(copy.badges.firefoxLeadIn)}</span>
          <span dir="ltr" className={nameSize}>
            {copy.badges.firefoxStoreName}
          </span>
        </span>
      </a>
    </div>
  );
};

export interface ExtensionHeroPromoBannerProps {
  locale: SiteLocale;
  extensionHref: string;
  onNavigateExtension?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}

export const ExtensionHeroPromoBanner: React.FC<ExtensionHeroPromoBannerProps> = ({
  locale,
  extensionHref,
  onNavigateExtension,
}) => {
  const copy = EXTENSION_COPY_BY_LOCALE[locale];
  const isRtl = copy.dir === 'rtl';
  const t = (text: string) => (isRtl ? renderBidiText(text, true) : text);

  return (
    <div
      dir={copy.dir}
      data-testid="hero-extension-banner"
      className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 space-y-3"
    >
      <div className="space-y-1">
        <p className="text-xs font-semibold text-teal-700">{t(copy.heroBanner.kicker)}</p>
        <p className="text-xs text-slate-600 leading-relaxed">{t(copy.heroBanner.body)}</p>
      </div>

      <ExtensionStoreBadges locale={locale} size="sm" tone="dark" />

      <a
        href={extensionHref}
        onClick={onNavigateExtension}
        className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800 underline underline-offset-4 transition-colors"
      >
        <span>{t(copy.heroBanner.learnMoreLabel)}</span>
        <ArrowRight
          className={`h-3.5 w-3.5 shrink-0 ${isRtl ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </a>
    </div>
  );
};
