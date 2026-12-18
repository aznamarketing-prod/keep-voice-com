import React from 'react';
import { ArrowLeft, Mail, ShieldCheck } from 'lucide-react';
import {
  LEGAL_PAGES,
  LEGAL_PAGE_IDS,
  OPERATOR_DETAILS,
  type LegalPageId,
} from '../content/legalPages';
import { getPathForRoute, type AppRouteId } from '../content/useCases';

interface LegalPageProps {
  pageId: LegalPageId;
  onNavigate: (route: AppRouteId) => void;
}

export const LegalPage: React.FC<LegalPageProps> = ({ pageId, onNavigate }) => {
  const page = LEGAL_PAGES[pageId];

  const handleNav = (route: AppRouteId) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(route);
  };

  return (
    <article className="mx-auto max-w-3xl space-y-8 py-2">
      {/* Breadcrumb & Back link */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <a
          href={getPathForRoute('studio')}
          onClick={handleNav('studio')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:text-teal-800 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to keep-voice.com Studio
        </a>
        <span className="text-xs font-medium text-slate-500">{page.effectiveDate}</span>
      </div>

      {/* Header */}
      <header className="space-y-3 border-b border-slate-200 pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-teal-700">
          {page.kicker}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
          {page.title}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 leading-relaxed">{page.subtitle}</p>

        {/* Legal sibling navigation */}
        <nav aria-label="Legal pages" className="flex flex-wrap gap-2 pt-2">
          {LEGAL_PAGE_IDS.map((id) => {
            const item = LEGAL_PAGES[id];
            const active = id === pageId;
            return (
              <a
                key={id}
                href={item.path}
                onClick={handleNav(id)}
                aria-current={active ? 'page' : undefined}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:text-slate-900'
                }`}
              >
                {item.navLabel}
              </a>
            );
          })}
        </nav>
      </header>

      {/* Sections */}
      <div className="space-y-7">
        {page.sections.map((section) => (
          <section key={section.heading} className="space-y-2.5">
            <h2 className="font-display text-lg font-bold tracking-tight text-slate-900">
              {section.heading}
            </h2>
            {section.paragraphs.map((paragraph, idx) => (
              <p key={idx} className="text-sm text-slate-700 leading-relaxed">
                {paragraph}
              </p>
            ))}
            {section.bullets && section.bullets.length > 0 && (
              <ul className="space-y-2 pl-5 list-disc text-sm text-slate-700 leading-relaxed pt-0.5">
                {section.bullets.map((bullet, idx) => (
                  <li key={idx}>{bullet}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      {/* Calm Contact & Zero-Cloud Footer Card */}
      <aside className="rounded-2xl border border-slate-200 bg-slate-50 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900">
            <ShieldCheck className="h-4 w-4 text-teal-700" aria-hidden="true" />
            <span>
              {OPERATOR_DETAILS.brand} · Operated by {OPERATOR_DETAILS.tradingAs}
            </span>
          </div>
          <p className="text-xs text-slate-600">
            Questions about licensing, privacy, or open-source notices? Reach us directly anytime.
          </p>
        </div>
        <a
          href={`mailto:${OPERATOR_DETAILS.supportEmail}`}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
        >
          <Mail className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
          {OPERATOR_DETAILS.supportEmail}
        </a>
      </aside>
    </article>
  );
};
