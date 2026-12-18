import React, { useMemo } from 'react';
import {
  ArrowLeft,
  Code2,
  ExternalLink,
  FileText,
  Heart,
  Server,
  ShieldCheck,
} from 'lucide-react';
import { PricingSection } from './PricingSection';
import { ShareButton } from './ShareButton';
import { getPathForRoute, type AppRouteId } from '../content/useCases';
import { getDesktopDownloadConfig } from '../desktop/downloadConfig';

interface SupportPageProps {
  onNavigate: (route: AppRouteId) => void;
  onOpenDesktopApp: () => void;
}

const INFRASTRUCTURE_COSTS: Array<{ item: string; detail: string; annualEstimate: string }> = [
  {
    item: 'Offline installer hosting & Cloudflare R2 bandwidth',
    detail: 'Serves direct .dmg, .exe, and matching FFmpeg source archives worldwide.',
    annualEstimate: 'Usage-based',
  },
  {
    item: 'Domain registration & DNS (keep-voice.com)',
    detail: 'Annual domain renewal and privacy-clean static site delivery.',
    annualEstimate: '~$15–$25 / year',
  },
  {
    item: 'Audio quality benchmarking & testing',
    detail: 'Evaluating open-source vocal separation and noise models across real speech clips.',
    annualEstimate: 'Ongoing',
  },
  {
    item: 'Open-source maintenance & releases',
    detail: 'Maintaining browser WASM, desktop builds, and cross-platform compatibility.',
    annualEstimate: 'Ongoing',
  },
];

const SUPPORT_FAQS: Array<{ question: string; answer: string }> = [
  {
    question: 'Is Keep Voice really 100% free in both the browser and the desktop app?',
    answer:
      'Yes. Both the Browser Studio and the macOS (.dmg) and Windows (.exe) desktop apps are free and open source under GPL-3.0-or-later. There are no license keys, no 15-second trial limits, no watermarks, and no feature gates.',
  },
  {
    question: 'Do Ko-fi contributions unlock extra features, badges, or perks?',
    answer:
      'No. Every feature is unlocked for everyone whether you contribute or not. Ko-fi tips are strictly voluntary expressions of appreciation with zero perks, zero supporter shout-outs, zero logos, and zero priority feature voting.',
  },
  {
    question: 'Are Ko-fi contributions tax-deductible charity donations?',
    answer:
      'No. Keep Voice is maintained by AZNA Marketing (a sole proprietorship in Germany), not a registered charity. Voluntary contributions help cover infrastructure and development costs and do not come with a donation receipt.',
  },
  {
    question: 'Does keep-voice.com embed Ko-fi payment widgets or trackers?',
    answer:
      'No. Browsing keep-voice.com and cleaning audio makes zero requests to Ko-fi or any third-party payment script. Clicking the Ko-fi link simply opens https://ko-fi.com/aznamarketing in a new browser tab under Ko-fi’s own privacy policy.',
  },
  {
    question: 'How else can I support Keep Voice without paying?',
    answer:
      'Sharing Keep Voice with teachers, families, editors, or researchers who need private offline speech cleanup, reporting reproducible bugs, or contributing patches under GPL-3.0-or-later helps tremendously.',
  },
];

export const SupportPage: React.FC<SupportPageProps> = ({ onNavigate, onOpenDesktopApp }) => {
  const downloadConfig = useMemo(() => getDesktopDownloadConfig(), []);

  const handleNav = (route: AppRouteId) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(route);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-10 py-2">
      {/* Header */}
      <div className="space-y-3 border-b border-slate-200 pb-6">
        <a
          href={getPathForRoute('studio')}
          onClick={handleNav('studio')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:text-teal-800 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to keep-voice.com Studio
        </a>

        <div className="max-w-3xl space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-teal-700">
            Free &amp; Open Source · GPL-3.0-or-later
          </p>
          <h1
            className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900"
            style={{ textWrap: 'balance' }}
          >
            Free for everyone. Supported voluntarily on Ko-fi.
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Every feature of keep-voice.com — Browser Studio, long-video desktop processing, and
            batch folder queues on Mac &amp; Windows — is free and open source with zero accounts,
            zero keys, and zero cloud uploads.
          </p>
        </div>

        {/* Direct External Ko-fi CTA (Plain Link, Zero Widgets) */}
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <a
            href={downloadConfig.kofiUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 min-h-[44px] whitespace-nowrap"
          >
            <Heart className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Support Keep Voice on Ko-fi</span>
            <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
          </a>

          {downloadConfig.githubSponsorsUrl && (
            <a
              href={downloadConfig.githubSponsorsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 min-h-[44px] whitespace-nowrap"
            >
              <span>GitHub Sponsors</span>
              <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
            </a>
          )}

          <a
            href={downloadConfig.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 min-h-[44px] whitespace-nowrap"
          >
            <Code2 className="h-4 w-4 text-teal-700 shrink-0" aria-hidden="true" />
            <span>View Source on GitHub</span>
            <ExternalLink className="h-3.5 w-3.5 text-slate-400 shrink-0" aria-hidden="true" />
          </a>

          <ShareButton locale="en" route="support" variant="inline" />
        </div>
      </div>

      {/* Free Browser + Free Desktop Availability Cards */}
      <PricingSection
        locale="en"
        studioHref={getPathForRoute('studio')}
        onNavigateStudio={handleNav('studio')}
        onOpenDesktopApp={onOpenDesktopApp}
        hideHeader
      />

      {/* Transparent Annual Infrastructure Costs */}
      <section aria-labelledby="support-costs-heading" className="space-y-4">
        <div className="max-w-2xl space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-teal-700">
            <Server className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Where Contributions Go</span>
          </div>
          <h2
            id="support-costs-heading"
            className="font-display text-2xl font-bold tracking-tight text-slate-900"
          >
            Concrete infrastructure &amp; maintenance costs
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Because media processing runs 100% on your own hardware, Keep Voice has zero GPU cloud
            bills. Voluntary Ko-fi tips go directly toward keeping downloads fast, reliable, and
            openly maintained.
          </p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <ul className="divide-y divide-slate-200">
            {INFRASTRUCTURE_COSTS.map((row) => (
              <li
                key={row.item}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="space-y-0.5">
                  <p className="text-sm font-semibold text-slate-900">{row.item}</p>
                  <p className="text-xs text-slate-600 leading-relaxed">{row.detail}</p>
                </div>
                <span className="font-mono-tabular text-xs font-semibold text-teal-800 shrink-0">
                  {row.annualEstimate}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Strict Zero-Perk & Open-Source Commitment */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-slate-900">
              <ShieldCheck className="h-4 w-4 text-teal-700 shrink-0" aria-hidden="true" />
              <h3>Strictly Voluntary · Zero Perks</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Contributions are purely voluntary appreciation tips with zero counter-performance:
              no unlocked software features, no supporter logos, no shout-outs, and no priority
              voting. Every user receives the exact same unrestricted software.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-slate-900">
              <FileText className="h-4 w-4 text-teal-700 shrink-0" aria-hidden="true" />
              <h3>Open-Source &amp; Privacy Guarantees</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Published under GPL-3.0-or-later with replaceable desktop FFmpeg binaries, matched
              source archives, and zero third-party payment scripts on keep-voice.com. Review our{' '}
              <a
                href={getPathForRoute('licenses')}
                onClick={handleNav('licenses')}
                className="font-semibold text-teal-700 hover:text-teal-800 underline underline-offset-2"
              >
                Open-Source Licenses
              </a>
              .
            </p>
          </div>
        </div>
      </section>

      {/* Native Accessible FAQ */}
      <section aria-labelledby="support-faq-heading" className="space-y-4">
        <h2
          id="support-faq-heading"
          className="font-display text-2xl font-bold tracking-tight text-slate-900"
        >
          Common Questions
        </h2>
        <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
          {SUPPORT_FAQS.map((item) => (
            <details key={item.question} className="group p-5">
              <summary className="cursor-pointer list-none font-semibold text-sm text-slate-900 flex items-center justify-between gap-4">
                <span>{item.question}</span>
                <span
                  aria-hidden="true"
                  className="text-slate-400 transition-transform group-open:rotate-45 text-lg leading-none"
                >
                  +
                </span>
              </summary>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed">{item.answer}</p>
            </details>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-slate-600">
          <a
            href={getPathForRoute('terms')}
            onClick={handleNav('terms')}
            className="font-semibold text-teal-700 hover:text-teal-800 underline underline-offset-2"
          >
            Terms of Use
          </a>
          <a
            href={getPathForRoute('privacy')}
            onClick={handleNav('privacy')}
            className="font-semibold text-teal-700 hover:text-teal-800 underline underline-offset-2"
          >
            Privacy Policy
          </a>
          <a
            href={getPathForRoute('imprint')}
            onClick={handleNav('imprint')}
            className="font-semibold text-teal-700 hover:text-teal-800 underline underline-offset-2"
          >
            Imprint / Impressum
          </a>
          <a
            href={getPathForRoute('licenses')}
            onClick={handleNav('licenses')}
            className="font-semibold text-teal-700 hover:text-teal-800 underline underline-offset-2"
          >
            Open-Source Licenses
          </a>
        </div>
      </section>
    </div>
  );
};
