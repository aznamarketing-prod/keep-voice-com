import React, { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ExternalLink,
  Keyboard,
  Lock,
  Power,
  ShieldCheck,
} from 'lucide-react';
import { EXTENSION_COPY_BY_LOCALE, EXTENSION_LINKS } from '../content/extension';
import type { SiteLocale } from '../content/pricing';
import { getPathForRoute, type AppRouteId } from '../content/useCases';
import { ExtensionStoreBadges } from './ExtensionStoreBadges';
import { renderBidiText } from './PricingSection';

export interface ExtensionPageProps {
  locale: SiteLocale;
  onNavigate: (route: AppRouteId) => void;
}

export const ExtensionPage: React.FC<ExtensionPageProps> = ({ locale, onNavigate }) => {
  const copy = EXTENSION_COPY_BY_LOCALE[locale];
  const isRtl = copy.dir === 'rtl';
  const t = (text: string) => (isRtl ? renderBidiText(text, true) : text);

  // Interactive visual preview state matching the real extension controls
  const [isFilteringOn, setIsFilteringOn] = useState(true);
  const [isBypassed, setIsBypassed] = useState(false);
  const [sideCutEnabled, setSideCutEnabled] = useState(true);
  const [levelerEnabled, setLevelerEnabled] = useState(true);

  const handleInternalLink =
    (route: AppRouteId) => (e: React.MouseEvent<HTMLAnchorElement>) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      onNavigate(route);
    };

  return (
    <div dir={copy.dir} lang={locale} className="space-y-16 md:space-y-20 pb-8">
      {/* 1. Hero Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch pt-2">
        <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
          <div className="space-y-4">
            <p className="text-xs font-semibold tracking-wide text-teal-700">
              {t(copy.kicker)}
            </p>
            <h1
              className={`font-display font-extrabold ltr:tracking-tight rtl:tracking-normal text-slate-900 ${
                locale === 'ur' || locale === 'ar' || locale === 'fa'
                  ? 'leading-[1.38]'
                  : locale === 'bn'
                    ? 'leading-[1.35]'
                    : 'leading-[1.08]'
              }`}
              style={{ fontSize: 'clamp(2.2rem, 4.2vw, 3.4rem)', textWrap: 'balance' }}
            >
              {t(copy.headlinePrimary)}{' '}
              <span className="text-teal-700">{t(copy.headlineAccent)}</span>
            </h1>
            <p className="text-base md:text-lg text-slate-600 leading-relaxed max-w-2xl">
              {t(copy.subheadline)}
            </p>
          </div>

          <div className="space-y-3">
            <ExtensionStoreBadges locale={locale} size="md" tone="dark" />
            <p className="text-xs text-slate-500">{t(copy.metaLine)}</p>
          </div>

          <div className="flex flex-wrap items-center gap-5 pt-1 text-xs font-semibold">
            <a
              href={EXTENSION_LINKS.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-slate-700 hover:text-teal-700 underline underline-offset-4 transition-colors"
            >
              <span>{t(copy.sourceCodeCta)}</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </a>
            <a
              href={getPathForRoute('studio')}
              onClick={handleInternalLink('studio')}
              className="inline-flex items-center gap-1.5 text-teal-700 hover:text-teal-800 underline underline-offset-4 transition-colors"
            >
              <span>{t(copy.backToStudioLabel)}</span>
              <ArrowRight
                className={`h-3.5 w-3.5 shrink-0 ${isRtl ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </a>
          </div>
        </div>

        {/* High-contrast Interactive Popup Controls Preview */}
        <div className="lg:col-span-5 flex flex-col justify-center">
          <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-6 text-white shadow-xl shadow-slate-900/15 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <p className="text-[11px] font-semibold text-teal-400">
                  {t(copy.preview.label)}
                </p>
                <p className="font-display text-base font-semibold text-white truncate">
                  {t(copy.preview.tabTitle)}
                </p>
                <p className="text-xs text-slate-400">
                  {isFilteringOn && !isBypassed
                    ? t(copy.preview.statusActive)
                    : t(copy.preview.statusIdle)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsFilteringOn((prev) => !prev);
                  setIsBypassed(false);
                }}
                aria-pressed={isFilteringOn}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[40px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${
                  isFilteringOn
                    ? 'bg-teal-500 text-slate-950 hover:bg-teal-400'
                    : 'bg-slate-800 text-slate-200 border border-slate-700 hover:bg-slate-700'
                }`}
              >
                <Power className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{isFilteringOn ? t(copy.preview.powerOn) : t(copy.preview.powerOff)}</span>
              </button>
            </div>

            <div className="border-t border-white/10 pt-4 space-y-3">
              {/* Instant Bypass A/B Toggle */}
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-medium text-slate-200">
                  {t(copy.preview.bypassLabel)}
                </span>
                <div className="inline-flex rounded-lg bg-slate-800/90 p-0.5 border border-white/10">
                  <button
                    type="button"
                    onClick={() => setIsBypassed(false)}
                    disabled={!isFilteringOn}
                    className={`rounded-md px-2.5 py-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap disabled:opacity-40 ${
                      isFilteringOn && !isBypassed
                        ? 'bg-teal-500 text-slate-950'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {t(copy.preview.bypassOff)}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsBypassed(true)}
                    disabled={!isFilteringOn}
                    className={`rounded-md px-2.5 py-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap disabled:opacity-40 ${
                      !isFilteringOn || isBypassed
                        ? 'bg-slate-200 text-slate-950'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {t(copy.preview.bypassOn)}
                  </button>
                </div>
              </div>

              {/* Music Side-Cut Toggle */}
              <button
                type="button"
                onClick={() => setSideCutEnabled((v) => !v)}
                aria-pressed={sideCutEnabled}
                className="w-full flex items-center justify-between gap-3 rounded-xl bg-white/5 hover:bg-white/10 px-3.5 py-2.5 text-start transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
              >
                <span className="space-y-0.5 min-w-0">
                  <span className="block text-xs font-semibold text-white">
                    {t(copy.preview.sideCutLabel)}
                  </span>
                  <span className="block text-[11px] text-slate-400">
                    {t(copy.preview.sideCutHint)}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors ${
                    sideCutEnabled ? 'bg-teal-500' : 'bg-slate-600'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 rounded-full bg-white shadow transform transition-transform mt-0.5 ${
                      sideCutEnabled ? 'ms-[18px]' : 'ms-0.5'
                    }`}
                  />
                </span>
              </button>

              {/* Gentle Voice Leveler Toggle */}
              <button
                type="button"
                onClick={() => setLevelerEnabled((v) => !v)}
                aria-pressed={levelerEnabled}
                className="w-full flex items-center justify-between gap-3 rounded-xl bg-white/5 hover:bg-white/10 px-3.5 py-2.5 text-start transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
              >
                <span className="space-y-0.5 min-w-0">
                  <span className="block text-xs font-semibold text-white">
                    {t(copy.preview.levelerLabel)}
                  </span>
                  <span className="block text-[11px] text-slate-400">
                    {t(copy.preview.levelerHint)}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors ${
                    levelerEnabled ? 'bg-teal-500' : 'bg-slate-600'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 rounded-full bg-white shadow transform transition-transform mt-0.5 ${
                      levelerEnabled ? 'ms-[18px]' : 'ms-0.5'
                    }`}
                  />
                </span>
              </button>
            </div>

            <div className="border-t border-white/10 pt-3.5 space-y-1.5 text-[11px] text-slate-300">
              <div className="flex items-center gap-2">
                <Keyboard className="h-3.5 w-3.5 text-teal-400 shrink-0" aria-hidden="true" />
                <span>{t(copy.preview.shortcutNote)}</span>
              </div>
              <p className="text-slate-400">{t(copy.preview.disclaimer)}</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Where It Works & Supported Browsers */}
      <section className="space-y-8 border-t border-slate-200 pt-12">
        <div className="max-w-2xl space-y-2">
          <h2 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-slate-900">
            {t(copy.whereItWorksHeading)}
          </h2>
          <p className="text-sm md:text-base text-slate-600 leading-relaxed">
            {t(copy.whereItWorksIntro)}
          </p>
        </div>

        <p className="text-sm font-medium text-slate-700 leading-relaxed">
          {copy.useCases.map((item, idx) => (
            <React.Fragment key={item}>
              {idx > 0 && (
                <span className="mx-2.5 text-slate-300" aria-hidden="true">
                  ·
                </span>
              )}
              <span>{t(item)}</span>
            </React.Fragment>
          ))}
        </p>

        <div className="space-y-3 pt-2">
          <h3 className="font-display text-lg font-bold text-slate-900">
            {t(copy.browsersHeading)}
          </h3>
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-start text-sm border-collapse">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700">
                <tr>
                  <th className="py-3 px-4 text-start">{t(copy.browsersColBrowser)}</th>
                  <th className="py-3 px-4 text-start">{t(copy.browsersColAvailability)}</th>
                  <th className="py-3 px-4 text-start">{t(copy.browsersColNotes)}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {copy.browserRows.map((row) => (
                  <tr key={row.browser} className="align-top">
                    <td className="py-3.5 px-4 font-semibold text-slate-900">{t(row.browser)}</td>
                    <td className="py-3.5 px-4 text-teal-800 font-medium">{t(row.availability)}</td>
                    <td className="py-3.5 px-4 text-slate-600 leading-relaxed">{t(row.notes)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 3. Core Features (Numbered Editorial Grid) */}
      <section className="space-y-8 border-t border-slate-200 pt-12">
        <div className="max-w-2xl space-y-2">
          <h2 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-slate-900">
            {t(copy.featuresHeading)}
          </h2>
          <p className="text-sm md:text-base text-slate-600 leading-relaxed">
            {t(copy.featuresIntro)}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-8">
          {copy.features.map((feat) => (
            <div key={feat.number} className="border-t border-slate-200 pt-5 space-y-2">
              <span className="block text-xs font-mono-tabular font-semibold text-teal-700">
                {feat.number}
              </span>
              <h3 className="font-display text-base font-bold text-slate-900">
                {t(feat.title)}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">{t(feat.description)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Local Processing, Open Source & Minimal Permissions */}
      <section className="space-y-8 border-t border-slate-200 pt-12">
        <div className="max-w-2xl space-y-2">
          <h2 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-slate-900">
            {t(copy.trustHeading)}
          </h2>
          <p className="text-sm md:text-base text-slate-600 leading-relaxed">
            {t(copy.trustIntro)}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {copy.trustCards.map((card) => (
            <div
              key={card.title}
              className="rounded-xl border border-slate-200 bg-slate-50/60 p-5 space-y-2"
            >
              <h3 className="font-display text-sm font-bold text-slate-900">{t(card.title)}</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{t(card.body)}</p>
            </div>
          ))}
        </div>

        <div className="space-y-4 pt-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-teal-700 shrink-0" aria-hidden="true" />
            <h3 className="font-display text-lg font-bold text-slate-900">
              {t(copy.permissionsHeading)}
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-1.5">
              <p className="text-sm font-bold text-slate-900">{t(copy.chromiumPermTitle)}</p>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {t(copy.chromiumPermBody)}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-1.5">
              <p className="text-sm font-bold text-slate-900">{t(copy.firefoxPermTitle)}</p>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {t(copy.firefoxPermBody)}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Honest Limitations */}
      <section className="rounded-2xl border border-slate-200 bg-slate-50/80 p-6 md:p-8 space-y-3">
        <div className="flex items-center gap-2">
          <Lock className="h-4 w-4 text-slate-700 shrink-0" aria-hidden="true" />
          <h2 className="font-display text-lg font-bold text-slate-900">
            {t(copy.limitationsHeading)}
          </h2>
        </div>
        <p className="text-sm text-slate-600">{t(copy.limitationsIntro)}</p>
        <ul className="space-y-2 ps-5 list-disc text-sm text-slate-700 leading-relaxed">
          {copy.limitations.map((item) => (
            <li key={item}>{t(item)}</li>
          ))}
        </ul>
      </section>

      {/* 6. FAQs (Native <details> for SSR Crawlability & Accessibility) */}
      <section className="space-y-6 border-t border-slate-200 pt-12">
        <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
          {t(copy.faqHeading)}
        </h2>
        <div className="divide-y divide-slate-200 border-y border-slate-200">
          {copy.faqs.map((faq) => (
            <details key={faq.question} className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-sm sm:text-base font-semibold text-slate-900 hover:text-teal-700 transition-colors">
                <span>{t(faq.question)}</span>
                <ChevronDown
                  className="h-4 w-4 shrink-0 text-slate-500 transition-transform duration-150 group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <p className="mt-2.5 text-sm text-slate-600 leading-relaxed max-w-3xl">
                {t(faq.answer)}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* 7. Closing Official Links & Store Badges */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <h2 className="font-display text-xl font-bold text-slate-900">
            {t(copy.linksHeading)}
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">{t(copy.linksBody)}</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1 text-xs font-semibold">
            <a
              href={getPathForRoute('privacy')}
              onClick={handleInternalLink('privacy')}
              className="text-teal-700 hover:text-teal-800 underline underline-offset-4"
            >
              {t(copy.privacyLinkLabel)}
            </a>
            <a
              href={EXTENSION_LINKS.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-700 hover:text-teal-700 underline underline-offset-4"
            >
              {t(copy.sourceLinkLabel)}
            </a>
            <a
              href={`mailto:${EXTENSION_LINKS.supportEmail}`}
              dir="ltr"
              className="text-slate-700 hover:text-teal-700 underline underline-offset-4"
            >
              {copy.supportLinkLabel}
            </a>
            <a
              href={EXTENSION_LINKS.kofiUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-700 hover:text-teal-700 underline underline-offset-4"
            >
              {t(copy.kofiLinkLabel)}
            </a>
          </div>
        </div>

        <ExtensionStoreBadges locale={locale} size="md" tone="dark" className="shrink-0" />
      </section>
    </div>
  );
};
