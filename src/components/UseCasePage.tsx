import React, { useState } from 'react';
import { ArrowRight, Check, ChevronDown, Laptop, Lock, Play, Waves } from 'lucide-react';
import {
  getPathForRoute,
  USE_CASE_ORDER,
  USE_CASE_PAGES,
  type AppRouteId,
  type UseCaseId,
} from '../content/useCases';
import { ShareButton } from './ShareButton';

interface UseCasePageProps {
  useCaseId: UseCaseId;
  onNavigate: (route: AppRouteId) => void;
  onOpenDesktopApp: () => void;
}

export const UseCasePage: React.FC<UseCasePageProps> = ({
  useCaseId,
  onNavigate,
  onOpenDesktopApp,
}) => {
  const page = USE_CASE_PAGES[useCaseId];
  const [heroImgError, setHeroImgError] = useState(false);
  const currentIdx = USE_CASE_ORDER.indexOf(useCaseId);
  const rotatedIds = [
    ...USE_CASE_ORDER.slice(currentIdx + 1),
    ...USE_CASE_ORDER.slice(0, Math.max(0, currentIdx)),
  ].slice(0, 3);
  const otherUseCases = rotatedIds.map((id) => USE_CASE_PAGES[id]);

  const handleRouteAnchor =
    (target: AppRouteId) => (e: React.MouseEvent<HTMLAnchorElement>) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      onNavigate(target);
    };

  return (
    <div className="space-y-14 md:space-y-18 pb-10">
      {/* 1. Bright Editorial Hero: Proposition + Framed Faceless Illustration */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch pt-3">
        <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <p className="text-xs font-semibold text-teal-700 tracking-wide">{page.kicker}</p>
            <h1
              className="font-display font-extrabold tracking-tight text-slate-900 leading-[1.12] max-w-xl"
              style={{
                fontSize: 'clamp(2rem, 3.6vw, 3.1rem)',
                textWrap: 'balance',
              }}
            >
              {page.headline}
            </h1>
            <p className="text-base text-slate-600 leading-relaxed max-w-xl">
              {page.subheadline}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href={getPathForRoute('studio')}
              onClick={handleRouteAnchor('studio')}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 min-h-[46px] whitespace-nowrap"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              Test in Browser
            </a>
            <button
              type="button"
              onClick={onOpenDesktopApp}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 hover:border-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 min-h-[46px] whitespace-nowrap"
            >
              <Laptop className="h-4 w-4 text-teal-700" aria-hidden="true" />
              Mac &amp; Windows App
            </button>
            <ShareButton locale="en" route={useCaseId} variant="inline" />
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative h-full min-h-[240px] aspect-[16/9] lg:aspect-auto w-full overflow-hidden rounded-2xl border border-slate-200 bg-[#0F172A] shadow-lg shadow-slate-900/10">
            {!heroImgError ? (
              <img
                src={page.illustrationSrc}
                fetchPriority="high" width={1600} height={900}
                alt={page.illustrationAlt}
                referrerPolicy="no-referrer"
                onError={() => setHeroImgError(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-8 text-center">
                <Waves className="h-10 w-10 text-teal-400" aria-hidden="true" />
                <p className="text-sm font-medium text-slate-200">
                  {page.navLabel} · keep-voice.com
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. Proof & Guarantee Strip */}
      <section
        aria-label="Key guarantees"
        className="grid grid-cols-1 sm:grid-cols-3 gap-6 border-y border-slate-200 py-6"
      >
        {page.metrics.map((metric) => (
          <div key={metric.label} className="space-y-1">
            <div className="font-display text-xl md:text-2xl font-bold text-slate-900">
              {metric.value}
            </div>
            <p className="text-sm text-slate-600">{metric.label}</p>
          </div>
        ))}
      </section>

      {/* 3. Zero-Cloud Private Recordings Assurance */}
      <section className="rounded-2xl border border-teal-200/80 bg-teal-50/45 p-5 md:p-6 flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-700 text-white shrink-0">
          <Lock className="h-4 w-4" aria-hidden="true" />
        </div>
        <p className="text-sm text-slate-700 leading-relaxed">
          <strong className="font-semibold text-slate-900">
            Safe for private videos and confidential conversations:
          </strong>{' '}
          keep-voice.com processes audio 100% locally in your browser or on{' '}
          <a
            href={getPathForRoute('mac')}
            onClick={handleRouteAnchor('mac')}
            className="font-semibold text-teal-800 underline underline-offset-2 hover:text-teal-950"
          >
            macOS
          </a>{' '}
          and{' '}
          <a
            href={getPathForRoute('windows')}
            onClick={handleRouteAnchor('windows')}
            className="font-semibold text-teal-800 underline underline-offset-2 hover:text-teal-950"
          >
            Windows
          </a>
          . Zero bytes ever touch a cloud server—even if you turn off Wi-Fi before pressing start.
        </p>
      </section>

      {/* 4. Asymmetric Editorial Capability Grid (01 / 02 / 03) */}
      <section aria-labelledby="why-section-title" className="space-y-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-semibold text-teal-700">How It Helps</p>
          <h2
            id="why-section-title"
            className="font-display text-2xl md:text-3xl font-bold tracking-tight text-slate-900"
            style={{ textWrap: 'balance' }}
          >
            Built around how you actually work with video.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          <article className="md:col-span-7 rounded-2xl border border-slate-200 bg-slate-50/70 p-6 md:p-7 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <h3 className="font-display text-lg md:text-xl font-bold text-slate-900">
                <span className="font-mono-tabular text-teal-700 me-2">
                  {page.pillars[0].number}
                </span>
                {page.pillars[0].title}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {page.pillars[0].description}
              </p>
            </div>
            <p className="border-t border-slate-200 pt-4 text-xs font-medium text-slate-700">
              {page.pillars[0].outcome}
            </p>
          </article>

          <article className="md:col-span-5 rounded-2xl border border-slate-200 bg-slate-50/70 p-6 md:p-7 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <h3 className="font-display text-lg md:text-xl font-bold text-slate-900">
                <span className="font-mono-tabular text-teal-700 me-2">
                  {page.pillars[1].number}
                </span>
                {page.pillars[1].title}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {page.pillars[1].description}
              </p>
            </div>
            <p className="border-t border-slate-200 pt-4 text-xs font-medium text-slate-700">
              {page.pillars[1].outcome}
            </p>
          </article>

          <article className="md:col-span-12 rounded-2xl border border-slate-200 bg-white p-6 md:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 space-y-3">
              <h3 className="font-display text-lg md:text-xl font-bold text-slate-900">
                <span className="font-mono-tabular text-teal-700 me-2">
                  {page.pillars[2].number}
                </span>
                {page.pillars[2].title}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {page.pillars[2].description}
              </p>
              <p className="text-xs font-medium text-slate-700 pt-1">{page.pillars[2].outcome}</p>
            </div>

            <div className="lg:col-span-7 border-t lg:border-t-0 lg:border-s border-slate-200 pt-5 lg:pt-0 lg:ps-7 space-y-3">
              <p className="text-xs font-semibold text-slate-800">Simple Three-Step Workflow</p>
              <ol className="space-y-3">
                {page.workflowSteps.map((step, idx) => (
                  <li key={step} className="flex items-start gap-3 text-sm text-slate-700">
                    <span className="font-mono-tabular text-xs font-semibold text-teal-700 pt-0.5 shrink-0">
                      0{idx + 1}.
                    </span>
                    <span className="leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </article>
        </div>
      </section>

      {/* 5. Dark High-Contrast Desktop License Callout */}
      <section className="rounded-2xl bg-[#0F172A] p-6 md:p-9 text-white grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-4">
          <p className="text-xs font-semibold text-teal-400">
            Free Online · One-Time Desktop Option
          </p>
          <h2 className="font-display text-2xl font-bold tracking-tight text-white">
            {page.licenseHighlight.planName}
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed max-w-2xl">
            {page.licenseHighlight.summary}
          </p>
          <ul className="space-y-2.5 pt-1">
            {page.licenseHighlight.bullets.map((bullet) => (
              <li key={bullet} className="flex items-start gap-2.5 text-sm text-slate-200">
                <Check className="h-4 w-4 text-teal-400 mt-0.5 shrink-0" aria-hidden="true" />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-5 flex flex-col gap-3 border-t lg:border-t-0 lg:border-s border-white/10 pt-6 lg:pt-0 lg:ps-8">
          <a
            href={getPathForRoute('studio')}
            onClick={handleRouteAnchor('studio')}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-teal-500 px-5 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-teal-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300 min-h-[44px] whitespace-nowrap"
          >
            Open Browser Studio
            <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
          </a>
          <button
            type="button"
            onClick={onOpenDesktopApp}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300 min-h-[44px] whitespace-nowrap"
          >
            Download Mac &amp; Windows App
          </button>
          <p className="text-xs text-slate-400 text-center pt-1">
            Zero uploads · No account needed to try
          </p>
        </div>
      </section>

      {/* 6. SSR-Visible Frequently Asked Questions (100% Crawlable Without JS) */}
      <section aria-labelledby="faq-title" className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4 space-y-2">
          <p className="text-xs font-semibold text-teal-700">Common Questions</p>
          <h2
            id="faq-title"
            className="font-display text-2xl font-bold tracking-tight text-slate-900"
          >
            Clear answers before you start.
          </h2>
        </div>

        <div className="lg:col-span-8 divide-y divide-slate-200 border-y border-slate-200">
          {page.faqs.map((item, idx) => (
            <details key={item.question} open={idx === 0} className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-start text-sm md:text-base font-semibold text-slate-900 hover:text-teal-700 transition-colors min-h-[40px] [&::-webkit-details-marker]:hidden">
                <span>{item.question}</span>
                <ChevronDown
                  className="h-4 w-4 text-slate-500 shrink-0 transition-transform group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <p className="mt-2.5 text-sm text-slate-600 leading-relaxed pe-6">{item.answer}</p>
            </details>
          ))}
        </div>
      </section>

      {/* 7. Crawlable Cross-Navigation to Other Use Cases */}
      <section aria-labelledby="other-use-cases-title" className="space-y-5 pt-2">
        <h2
          id="other-use-cases-title"
          className="font-display text-lg font-bold text-slate-900"
        >
          Explore other ways people use keep-voice.com
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {otherUseCases.map((other) => (
            <a
              key={other.id}
              href={getPathForRoute(other.id)}
              onClick={handleRouteAnchor(other.id)}
              className="group text-start rounded-2xl border border-slate-200 bg-white overflow-hidden transition-all hover:border-teal-600/50 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 flex flex-col"
            >
              <div className="aspect-[16/9] w-full overflow-hidden bg-[#0F172A] border-b border-slate-200">
                <img
                  src={other.illustrationSrc}
                  alt={other.illustrationAlt}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-sm font-bold text-slate-900 group-hover:text-teal-700 transition-colors">
                    {other.navLabel}
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">{other.cardSummary}</p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700">
                  View page
                  <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                </span>
              </div>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
};
