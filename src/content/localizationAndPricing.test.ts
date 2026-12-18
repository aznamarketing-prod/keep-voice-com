import { describe, it } from 'vitest';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LEGAL_PAGES } from './legalPages';
import { ALL_SITE_LOCALES, SUPPORT_BY_LOCALE, type SiteLocale } from './pricing';
import { PRIORITY_PAGES } from './priorityPages';
import { buildShareUrls, SHARE_LABELS_BY_LOCALE } from './shareLabels';
import { SITE_CHROME } from './siteChrome';
import { STUDIO_WORKSPACE_BY_LOCALE } from './studioWorkspace';
import { OFFLINE_TRUST_BY_LOCALE } from './offlineTrust';
import { resolveRouteFromLocation, type AppRouteId } from './useCases';
import {
  ALL_INDEXABLE_ROUTES,
  generateSitemapXml,
  getRouteSeoMeta,
  SITE_ORIGIN,
} from '../seo/routeSeo';

const ALL_LOCALES: SiteLocale[] = ALL_SITE_LOCALES;

function collectStrings(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') {
    out.push(value);
  } else if (Array.isArray(value)) {
    for (const item of value) collectStrings(item, out);
  } else if (value && typeof value === 'object') {
    for (const v of Object.values(value)) collectStrings(v, out);
  }
  return out;
}

describe('Localization, Free Open-Source Parity, Content-Ban, Hreflang & RTL Logical-Property Guards', () => {
  it('has complete non-empty chrome, support, share, and studio dictionaries for all 10 locales with zero English leaks', () => {
    for (const locale of ALL_LOCALES) {
      const chromeStrings = collectStrings(SITE_CHROME[locale]);
      const supportStrings = collectStrings(SUPPORT_BY_LOCALE[locale]);
      const shareStrings = collectStrings(SHARE_LABELS_BY_LOCALE[locale]);
      const studioStrings = collectStrings(STUDIO_WORKSPACE_BY_LOCALE[locale]);
      assert.ok(chromeStrings.length > 25, `Unexpectedly short SITE_CHROME for ${locale}`);
      assert.ok(supportStrings.length > 15, `Unexpectedly short SUPPORT_BY_LOCALE for ${locale}`);
      assert.ok(shareStrings.length >= 14, `Unexpectedly short SHARE_LABELS_BY_LOCALE for ${locale}`);
      assert.ok(studioStrings.length >= 60, `Unexpectedly short STUDIO_WORKSPACE_BY_LOCALE for ${locale}`);

      for (const s of chromeStrings) {
        if (s === '') {
          // tryFreeLongSuffix is intentionally empty for compact non-EN/FR 1024px headers
          assert.equal(SITE_CHROME[locale].tryFreeLongSuffix, '');
          continue;
        }
        assert.ok(s.trim().length > 0, `Blank string in SITE_CHROME.${locale}`);
      }
      for (const s of [...supportStrings, ...shareStrings, ...studioStrings]) {
        assert.ok(s.trim().length > 0, `Blank string in localization dictionary for ${locale}`);
      }
    }

    assert.equal(SITE_CHROME.de.navVoiceCleanupRoute, 'de-noise');

    const englishOnlyChromePhrases = [
      'Use Cases',
      'Voice Cleanup',
      'Try Free',
      'Choose Video',
      'Install Offline App',
      'Install iOS',
      'Privacy Policy',
      'Terms of Use',
      'Languages & Support',
      'Apps & Guides',
      'Source Code',
      'Offline Mode',
    ];

    for (const locale of ALL_LOCALES) {
      assert.equal(
        SITE_CHROME[locale].tryFreeShort.includes('Gratis'),
        false,
        `Trial-implied "Gratis" wording found in SITE_CHROME.${locale}.tryFreeShort`
      );
      assert.equal(
        SITE_CHROME[locale].tryFreeShort.includes('Try Free'),
        false,
        `Trial-implied "Try Free" wording found in SITE_CHROME.${locale}.tryFreeShort`
      );
      assert.ok(
        SITE_CHROME[locale].studioHeaderAction.chooseVideo.trim().length > 0 &&
          SITE_CHROME[locale].studioHeaderAction.iosModalSteps.length === 3,
        `Incomplete studioHeaderAction dictionary for ${locale}`
      );
      assert.ok(
        SITE_CHROME[locale].footer.sourceCodeLabel.trim().length > 0,
        `Missing footer sourceCodeLabel for ${locale}`
      );
    }

    assert.equal(SITE_CHROME.de.tryFreeShort, 'Direkt testen');
    assert.equal(SITE_CHROME.de.studioHeaderAction.chooseVideo, 'Video wählen');
    assert.equal(SITE_CHROME.de.footer.sourceCodeLabel, 'Quellcode (GitHub)');

    for (const locale of ['de', 'ar', 'fr', 'ur', 'fa', 'bn', 'ms', 'id', 'tr'] as const) {
      const serialized = JSON.stringify(SITE_CHROME[locale]);
      for (const phrase of englishOnlyChromePhrases) {
        assert.equal(
          serialized.includes(phrase),
          false,
          `Untranslated English chrome phrase "${phrase}" leaked into SITE_CHROME.${locale}`
        );
      }
    }

    for (const page of Object.values(PRIORITY_PAGES)) {
      for (const cta of [page.primaryCta, page.secondaryCta]) {
        assert.equal(
          /Gratis testen|kostenlos testen|Try Free|Essayer gratuitement/i.test(cta),
          false,
          `Trial-implied CTA label "${cta}" found on priority page ${page.id}`
        );
      }
    }
  });

  it('enforces $0 / 0 € free-and-open-source JSON-LD Offer parity across all 10 locales', () => {
    const cases: Array<{ route: AppRouteId; locale: SiteLocale; currency: 'USD' | 'EUR' }> = [
      { route: 'studio', locale: 'en', currency: 'USD' },
      { route: 'support', locale: 'en', currency: 'USD' },
      { route: 'mac', locale: 'en', currency: 'USD' },
      { route: 'ar', locale: 'ar', currency: 'USD' },
      { route: 'ur', locale: 'ur', currency: 'USD' },
      { route: 'fa', locale: 'fa', currency: 'USD' },
      { route: 'bn', locale: 'bn', currency: 'USD' },
      { route: 'ms', locale: 'ms', currency: 'USD' },
      { route: 'id', locale: 'id', currency: 'USD' },
      { route: 'tr', locale: 'tr', currency: 'USD' },
      { route: 'de', locale: 'de', currency: 'EUR' },
      { route: 'de-noise', locale: 'de', currency: 'EUR' },
      { route: 'fr', locale: 'fr', currency: 'EUR' },
    ];

    for (const c of cases) {
      const meta = getRouteSeoMeta(c.route, SITE_ORIGIN);
      const graph = (meta.jsonLd as { '@graph': Array<Record<string, unknown>> })['@graph'];
      const appNode = graph.find(
        (n) => n['@type'] === 'WebApplication' || n['@type'] === 'SoftwareApplication'
      );
      assert.ok(appNode);
      assert.equal(appNode['isAccessibleForFree'], true);
      assert.equal(appNode['license'], 'https://www.gnu.org/licenses/gpl-3.0.html');

      const offers = (appNode['offers'] as Array<Record<string, unknown>> | undefined) ?? [];
      assert.equal(offers.length, 2, `Expected Browser + Desktop $0 offers on ${c.route}`);
      for (const offer of offers) {
        assert.equal(offer['price'], '0');
        assert.equal(offer['priceCurrency'], c.currency);
        assert.equal(offer['availability'], 'https://schema.org/InStock');
      }
    }
  });

  it('enforces scoped content bans (zero Paddle/$39/44 €, .zip/Unzip, unbounded lengths, unshipped features, and echo/Raumhall)', () => {
    const allCommercialScrubSurfaces = JSON.stringify([
      SUPPORT_BY_LOCALE,
      SITE_CHROME,
      PRIORITY_PAGES,
      LEGAL_PAGES,
      ALL_INDEXABLE_ROUTES.map((r) => getRouteSeoMeta(r, SITE_ORIGIN)),
    ]);
    for (const banned of [/Paddle\.com/i, /paddle\.net/i, /\$39\b/, /44\s*€/, /\$0\b/, /\b0\s*€/, /VPPRO-/i]) {
      assert.equal(
        banned.test(allCommercialScrubSurfaces),
        false,
        `Retired commercial/Paddle or numeric zero-price string matched ${banned}`
      );
    }

    const installerSurfaces = JSON.stringify([
      PRIORITY_PAGES.mac,
      PRIORITY_PAGES.windows,
      SUPPORT_BY_LOCALE,
      SITE_CHROME,
    ]);
    assert.equal(/\.zip\b/i.test(installerSurfaces), false, 'Stale .zip reference found');
    assert.equal(/\bUnzip\b/i.test(installerSurfaces), false, 'Stale Unzip reference found');

    const lengthSurfaces = JSON.stringify([
      SUPPORT_BY_LOCALE,
      PRIORITY_PAGES.mac,
      PRIORITY_PAGES.windows,
      PRIORITY_PAGES.de,
      PRIORITY_PAGES['de-noise'],
      PRIORITY_PAGES.fr,
      PRIORITY_PAGES.ar,
      LEGAL_PAGES.terms,
    ]);
    for (const banned of [/\bfull-length\b/i, /1[–-]3\s*hour/i, /1[–-]3\s*Stunden/i]) {
      assert.equal(banned.test(lengthSurfaces), false, `Unbounded length claim matched ${banned}`);
    }

    const unshippedSurfaces = JSON.stringify([
      SUPPORT_BY_LOCALE,
      SITE_CHROME,
      PRIORITY_PAGES.mac,
      PRIORITY_PAGES.windows,
      PRIORITY_PAGES.de,
      PRIORITY_PAGES['de-noise'],
      PRIORITY_PAGES.fr,
      PRIORITY_PAGES.ar,
    ]);
    for (const banned of [/3-stem/i, /whisper\.cpp/i, /offline subtitle/i, /\bUntertitel\b/i, /sous-titres/i]) {
      assert.equal(banned.test(unshippedSurfaces), false, `Unshipped feature matched ${banned}`);
    }

    // Scoped echo-claim ban across all user-facing copy and SEO surfaces
    const echoClaimSurfaces = JSON.stringify([
      PRIORITY_PAGES,
      ALL_INDEXABLE_ROUTES.map((r) => getRouteSeoMeta(r, SITE_ORIGIN)),
      SUPPORT_BY_LOCALE,
      SITE_CHROME,
      readFileSync('src/components/StudioView.tsx', 'utf8'),
    ]);
    for (const banned of [
      /\broom echo\b/i,
      /\becho removal\b/i,
      /\bNoise,\s*Echo\b/i,
      /\bRaumhall\b/i,
      /\bécho\b/i,
      /\bréverbération\b/i,
    ]) {
      assert.equal(banned.test(echoClaimSurfaces), false, `Unverified echo/reverb claim matched ${banned}`);
    }

    // Forbid retired hosted UVR/MDX/Deep Clean references across user-facing copy and UI
    const hostedModelBanSurfaces = [
      JSON.stringify([PRIORITY_PAGES, SUPPORT_BY_LOCALE, SITE_CHROME, LEGAL_PAGES]),
      readFileSync('src/components/StudioView.tsx', 'utf8'),
      readFileSync('src/audio/ffmpegPipeline.ts', 'utf8'),
    ].join('\n');
    for (const banned of [/UVR-MDX/i, /Deep Clean/i, /MDX_VOC_FT/i]) {
      assert.equal(banned.test(hostedModelBanSurfaces), false, `Retired hosted model reference matched ${banned}`);
    }

    // Verify RAM guidance & GPL-3.0-or-later license across all locales and Terms
    for (const locale of ALL_LOCALES) {
      const s = SUPPORT_BY_LOCALE[locale];
      assert.ok(s.desktopPlan.ramNote.includes('16'), `Missing 16 GB RAM note in ${locale}`);
      assert.ok(s.desktopPlan.licenseNote.includes('GPL-3.0-or-later'), `Missing GPL-3.0-or-later in ${locale}`);
    }
    const termsText = JSON.stringify(LEGAL_PAGES.terms);
    assert.ok(termsText.includes('16 GB RAM'));
    assert.ok(termsText.includes('GPL-3.0-or-later'));
    assert.ok(termsText.includes('auto-updater'));
  });

  it('verifies hreflang reciprocity and exact byte-for-byte public/sitemap.xml parity', () => {
    for (const route of ALL_INDEXABLE_ROUTES) {
      const meta = getRouteSeoMeta(route, SITE_ORIGIN);
      if (meta.hreflangAlternates.length === 0) continue;

      // Self-referencing check
      assert.ok(
        meta.hreflangAlternates.some((alt) => alt.href === meta.canonicalUrl),
        `Route ${route} hreflang must self-reference ${meta.canonicalUrl}`
      );

      // Reciprocity check across every alternate
      const expectedSet = JSON.stringify(meta.hreflangAlternates);
      for (const alt of meta.hreflangAlternates) {
        const pathname = alt.href.replace(SITE_ORIGIN, '') || '/';
        const targetRoute = resolveRouteFromLocation(pathname);
        const targetMeta = getRouteSeoMeta(targetRoute, SITE_ORIGIN);
        assert.equal(
          JSON.stringify(targetMeta.hreflangAlternates),
          expectedSet,
          `Non-reciprocal hreflang between ${route} and ${targetRoute}`
        );
      }
    }

    const diskSitemap = readFileSync('public/sitemap.xml', 'utf8');
    const generatedSitemap = generateSitemapXml(SITE_ORIGIN);
    assert.equal(diskSitemap, generatedSitemap, 'public/sitemap.xml drifted from generateSitemapXml()');
  });

  it('encodes all Share intent query params via encodeURIComponent for RTL and non-Latin locales', () => {
    for (const locale of ['ar', 'ur', 'fa', 'bn', 'tr'] as const) {
      const labels = SHARE_LABELS_BY_LOCALE[locale];
      const url = `${SITE_ORIGIN}/${locale}`;
      const built = buildShareUrls({
        url,
        text: labels.defaultShareText,
        subject: labels.emailSubject,
      });

      assert.ok(built.whatsapp.startsWith('https://wa.me/?text='));
      assert.ok(built.telegram.startsWith('https://t.me/share/url?url='));
      assert.ok(built.twitter.startsWith('https://x.com/intent/tweet?text='));
      assert.ok(built.facebook.startsWith('https://www.facebook.com/sharer/sharer.php?u='));
      assert.ok(built.email.startsWith('mailto:?subject='));

      for (const link of Object.values(built)) {
        assert.equal(/\s/.test(link), false, `Unencoded whitespace found in share URL for ${locale}`);
      }
      assert.equal(
        decodeURIComponent(built.twitter.split('&url=')[0]?.replace('https://x.com/intent/tweet?text=', '') ?? ''),
        labels.defaultShareText
      );
      assert.ok(built.facebook.includes(encodeURIComponent(url)));
    }
  });

  it('uses CSS logical properties (no physical directional utilities) in localized shell, studio, use-case & card components', () => {
    const filesToScan = [
      'src/components/SiteLayout.tsx',
      'src/components/PriorityPage.tsx',
      'src/components/PricingSection.tsx',
      'src/components/SupportPage.tsx',
      'src/components/UseCasePage.tsx',
      'src/components/HeroTryYourOwnCard.tsx',
      'src/components/DesktopProModal.tsx',
      'src/components/StudioView.tsx',
      'src/components/ShareButton.tsx',
      'src/components/OfflineTrustPanel.tsx',
      'src/components/PWAInstallButton.tsx',
    ];
    const physicalPatterns = [
      /\bleft-0\b/,
      /\bright-0\b/,
      /\bleft-4\b/,
      /\bright-4\b/,
      /\btext-left\b/,
      /\btext-right\b/,
      /\bpl-\d+\b/,
      /\bpr-\d+\b/,
      /\bml-\d+\b/,
      /\bmr-\d+\b/,
    ];

    for (const filePath of filesToScan) {
      const source = readFileSync(filePath, 'utf8');
      for (const pattern of physicalPatterns) {
        assert.equal(
          pattern.test(source),
          false,
          `Physical directional Tailwind class ${pattern} found in ${filePath}; use CSS logical properties for RTL.`
        );
      }
    }
  });

  it('provides complete non-obligatory 10-locale OfflineTrust copy and bundles local Naskh & Bengali fonts with zero external font/tracker requests', () => {
    const expectedEnglishNote: Record<Exclude<SiteLocale, 'en'>, string> = {
      de: 'Englisch',
      fr: 'en anglais',
      ar: 'بالإنجليزية',
      ur: 'انگریزی',
      fa: 'انگلیسی',
      bn: 'ইংরেজি',
      ms: 'Bahasa Inggeris',
      id: 'Inggris',
      tr: 'İngilizce',
    };

    for (const locale of ALL_LOCALES) {
      const entry = OFFLINE_TRUST_BY_LOCALE[locale];
      assert.ok(entry, `Missing OFFLINE_TRUST_BY_LOCALE entry for ${locale}`);
      const allStrings = collectStrings(entry);
      assert.ok(allStrings.every((s) => s.trim().length > 0), `Empty offlineTrust string in ${locale}`);
      assert.equal(entry.browserPath.steps.length, 3);
      assert.equal(entry.desktopPath.bullets.length, 3);
      if (locale !== 'en') {
        assert.ok(
          entry.desktopPath.ctaLabel.includes(expectedEnglishNote[locale]),
          `Desktop CTA in ${locale} must clarify English interface`
        );
      }
    }

    const stylesCss = readFileSync('src/styles.css', 'utf8');
    assert.ok(stylesCss.includes('@import "@fontsource-variable/noto-sans-arabic";'));
    assert.ok(stylesCss.includes('@import "@fontsource-variable/noto-sans-bengali";'));
    assert.ok(stylesCss.includes('letter-spacing: 0 !important;'));
    assert.equal(stylesCss.includes('Noto Nastaliq'), false, 'Do not use tall OS Nastaliq font');
    assert.equal(stylesCss.includes('fonts.googleapis.com'), false);
    assert.equal(stylesCss.includes('fonts.gstatic.com'), false);
  });
});
