import { describe, it } from 'vitest';
import assert from 'node:assert/strict';
import {
  ALL_INDEXABLE_ROUTES,
  generateRobotsTxt,
  generateSitemapXml,
  getRouteSeoMeta,
  renderSeoHeadTags,
  serializeJsonLd,
  SITE_ORIGIN,
} from './routeSeo';
import { renderRouteToHtml } from '../test/source-render';

describe('keep-voice.com SEO & GEO Metadata Integrity', () => {
  it('defines unique canonical URLs, clean titles, OG image metadata, and valid JSON-LD for all 27 indexable routes', () => {
    assert.equal(ALL_INDEXABLE_ROUTES.length, 27);
    const seenCanonicals = new Set<string>();
    const seenTitles = new Set<string>();

    for (const route of ALL_INDEXABLE_ROUTES) {
      const meta = getRouteSeoMeta(route, SITE_ORIGIN);
      assert.ok(meta.canonicalUrl.startsWith(SITE_ORIGIN), `Canonical URL missing origin for ${route}`);
      assert.ok(!seenCanonicals.has(meta.canonicalUrl), `Duplicate canonical URL for ${route}`);
      seenCanonicals.add(meta.canonicalUrl);

      assert.ok(meta.title.length >= 25 && meta.title.length <= 68, `Title out of target length for ${route}: ${meta.title.length}`);
      assert.ok(!seenTitles.has(meta.title), `Duplicate title for ${route}`);
      seenTitles.add(meta.title);

      assert.ok(
        meta.description.length >= 100 && meta.description.length <= 175,
        `Description out of target length for ${route}: ${meta.description.length}`
      );
      assert.ok(meta.ogImage.startsWith(SITE_ORIGIN));
      assert.ok(meta.ogImageWidth && meta.ogImageHeight);
      assert.ok(meta.ogImageAlt.length > 10);

      const graph = (meta.jsonLd as { '@graph': Array<{ '@type': string }> })['@graph'];
      const types = graph.map((node) => node['@type']);
      assert.ok(types.includes('Organization'), `Missing Organization schema on ${route}`);
      assert.ok(types.includes('WebSite'), `Missing WebSite schema on ${route}`);
      assert.ok(types.includes('WebPage'), `Missing WebPage schema on ${route}`);
      assert.ok(types.includes('BreadcrumbList'), `Missing BreadcrumbList schema on ${route}`);
      assert.ok(
        types.includes('WebApplication') || types.includes('SoftwareApplication'),
        `Missing app schema on ${route}`
      );
      // Module 4.3: Deliberately omit FAQPage JSON-LD while rendering FAQs natively in SSR HTML
      assert.ok(!types.includes('FAQPage'), `FAQPage JSON-LD should be omitted on ${route}`);
    }
  });

  it('provides bidirectional self-referencing hreflang links on all 10 language hubs and EN/DE noise pages', () => {
    const expectedHubLangs = ['en', 'de', 'fr', 'ar', 'ur', 'fa', 'bn', 'ms', 'id', 'tr', 'x-default'];
    for (const route of ['studio', 'de', 'fr', 'ar', 'ur', 'fa', 'bn', 'ms', 'id', 'tr'] as const) {
      const meta = getRouteSeoMeta(route, SITE_ORIGIN);
      const langs = meta.hreflangAlternates.map((h) => h.hreflang);
      assert.deepEqual(langs, expectedHubLangs);

      const headTags = renderSeoHeadTags(route, SITE_ORIGIN);
      assert.ok(headTags.includes('rel="canonical"'));
      for (const code of expectedHubLangs) {
        assert.ok(headTags.includes(`hreflang="${code}"`), `Missing hreflang=${code} on ${route}`);
      }
      assert.ok(headTags.includes('property="og:image:width" content="1200"'));
      assert.ok(headTags.includes('property="og:image:height" content="630"'));
      assert.ok(headTags.includes('/og-card.jpg'));
    }

    for (const route of ['voice-cleanup', 'de-noise'] as const) {
      const meta = getRouteSeoMeta(route, SITE_ORIGIN);
      const langs = meta.hreflangAlternates.map((h) => h.hreflang);
      assert.deepEqual(langs, ['en', 'de', 'x-default']);
    }
  });

  it('escapes HTML-significant characters when serializing JSON-LD', () => {
    const serialized = serializeJsonLd({
      name: 'Test </script> & line\u2028sep\u2029',
    });
    assert.equal(serialized.includes('</script>'), false);
    assert.ok(serialized.includes('\\u003c/script\\u003e'));
    assert.ok(serialized.includes('\\u0026'));
    assert.ok(serialized.includes('\\u2028'));
    assert.ok(serialized.includes('\\u2029'));
    assert.equal(JSON.parse(serialized).name, 'Test </script> & line\u2028sep\u2029');
  });

  it('generates a bot-segmented robots.txt allowing Googlebot, Bingbot, and live AI search crawlers', () => {
    const robots = generateRobotsTxt(SITE_ORIGIN);
    for (const bot of [
      'Googlebot',
      'Bingbot',
      'OAI-SearchBot',
      'ChatGPT-User',
      'Claude-SearchBot',
      'Claude-User',
      'PerplexityBot',
      'Perplexity-User',
    ]) {
      assert.ok(robots.includes(`User-agent: ${bot}`), `robots.txt missing ${bot}`);
    }
    assert.ok(robots.includes(`Sitemap: ${SITE_ORIGIN}/sitemap.xml`));
  });

  it('generates a clean 1:1 XML sitemap containing all 27 canonical indexable URLs (excluding retired /pricing and /refund)', () => {
    const xml = generateSitemapXml(SITE_ORIGIN);
    const locMatches = xml.match(/<loc>[^<]+<\/loc>/g) ?? [];
    assert.equal(locMatches.length, 27);
    assert.ok(xml.includes('<loc>https://keep-voice.com/</loc>'));
    assert.ok(xml.includes('<loc>https://keep-voice.com/extension</loc>'));
    assert.ok(xml.includes('<loc>https://keep-voice.com/support</loc>'));
    assert.equal(xml.includes('<loc>https://keep-voice.com/pricing</loc>'), false);
    assert.equal(xml.includes('<loc>https://keep-voice.com/refund</loc>'), false);
    assert.ok(xml.includes('<loc>https://keep-voice.com/ar</loc>'));
    assert.ok(xml.includes('<loc>https://keep-voice.com/ur</loc>'));
    assert.ok(xml.includes('<loc>https://keep-voice.com/fa</loc>'));
    assert.ok(xml.includes('<loc>https://keep-voice.com/bn</loc>'));
    assert.ok(xml.includes('<loc>https://keep-voice.com/ms</loc>'));
    assert.ok(xml.includes('<loc>https://keep-voice.com/id</loc>'));
    assert.ok(xml.includes('<loc>https://keep-voice.com/tr</loc>'));
    assert.ok(xml.includes('<loc>https://keep-voice.com/de</loc>'));
    assert.ok(xml.includes('<loc>https://keep-voice.com/de/hintergrundgeraeusche-entfernen</loc>'));
    assert.ok(xml.includes('<loc>https://keep-voice.com/fr</loc>'));
    assert.ok(xml.includes('<loc>https://keep-voice.com/for/islamic-studies</loc>'));
    assert.ok(xml.includes('<loc>https://keep-voice.com/terms</loc>'));
    assert.ok(xml.includes('<loc>https://keep-voice.com/privacy</loc>'));
    assert.ok(xml.includes('<loc>https://keep-voice.com/imprint</loc>'));
    assert.ok(xml.includes('<loc>https://keep-voice.com/licenses</loc>'));
    assert.ok(xml.includes('xmlns:xhtml="http://www.w3.org/1999/xhtml"'));
  });
});

describe('Module 1.1 HTML-First SSR Rendering Parity', () => {
  it('renders full homepage copy, zero-cloud privacy USP, comparison table, native FAQs, and crawlable links in SSR HTML', () => {
    const ssr = renderRouteToHtml('studio', SITE_ORIGIN);
    assert.equal(ssr.lang, 'en');
    assert.equal(ssr.dir, 'ltr');
    assert.ok(ssr.headTags.includes('application/ld+json'));
    assert.ok(ssr.html.includes('private videos'));
    assert.ok(ssr.html.includes('confidential conversations'));
    assert.ok(ssr.html.includes('Airplane-Mode Test'));
    assert.ok(ssr.html.includes('Prepare for Airplane Mode'));
    assert.ok(ssr.html.includes('<table'), 'Comparison table must be in SSR HTML');
    assert.ok(ssr.html.includes('<details'), 'FAQ answers must be natively rendered in SSR HTML');
    assert.ok(ssr.html.includes('href="/for/islamic-studies"'), 'Internal links must use crawlable <a href>');
    assert.ok(ssr.html.includes('href="/mac"'), 'Mac link must use crawlable <a href>');
    assert.ok(ssr.html.includes('href="/windows"'), 'Windows link must use crawlable <a href>');
    assert.equal(ssr.html.includes('$39'), false, 'Homepage must not display retired $39 price');
    assert.equal(ssr.html.includes('Paddle'), false, 'Homepage must not mention Paddle');
  });

  it('renders Arabic RTL priority hub with full localized SSR HTML and free open-source copy', () => {
    const ssr = renderRouteToHtml('ar', SITE_ORIGIN);
    assert.equal(ssr.lang, 'ar');
    assert.equal(ssr.dir, 'rtl');
    assert.ok(ssr.headTags.includes('https://keep-voice.com/ar'));
    assert.ok(ssr.html.includes('إزالة الموسيقى'));
    assert.ok(ssr.html.includes('مصمم لخصوصية الفيديوهات العائلية والمحادثات الخاصة'));
    assert.ok(ssr.html.includes('جرّب على ملفك'));
    assert.ok(ssr.html.includes('مجاناً'));
    assert.equal(ssr.html.includes('$0'), false);
    assert.ok(ssr.html.includes('GPL-3.0-or-later'));
    assert.equal(ssr.html.includes('$39'), false);
    assert.ok(!ssr.html.includes('Play live audio demo'));
    assert.ok(ssr.html.includes('<details'));
  });

  it('renders German noise-cleanup and French launch hubs with localized free-and-open-source cards in SSR HTML', () => {
    const deNoise = renderRouteToHtml('de-noise', SITE_ORIGIN);
    assert.equal(deNoise.lang, 'de');
    assert.equal(deNoise.dir, 'ltr');
    assert.ok(deNoise.html.includes('Kostenlos'));
    assert.equal(deNoise.html.includes('0 €'), false);
    assert.ok(deNoise.html.includes('GPL-3.0-or-later'));
    assert.ok(deNoise.html.includes('DSGVO'));
    assert.equal(deNoise.html.includes('44 €'), false);
    assert.ok(!/\becho\b/i.test(deNoise.html));
    assert.ok(!/\bRaumhall\b/i.test(deNoise.html));

    const fr = renderRouteToHtml('fr', SITE_ORIGIN);
    assert.equal(fr.lang, 'fr');
    assert.equal(fr.dir, 'ltr');
    assert.ok(fr.html.includes('Gratuit'));
    assert.equal(fr.html.includes('0 €'), false);
    assert.ok(fr.html.includes('GPL-3.0-or-later'));
    assert.ok(fr.html.includes('RGPD'));
    assert.equal(fr.html.includes('44 €'), false);
    assert.ok(fr.html.includes('Tester sur votre fichier'));

    const de = renderRouteToHtml('de', SITE_ORIGIN);
    assert.equal(de.lang, 'de');
    assert.ok(de.html.includes('Direkt im Browser starten'));
    assert.ok(de.html.includes('Eigene Datei testen'));
    assert.equal(de.html.includes('Gratis testen'), false);
    assert.equal(de.html.includes('kostenlos testen'), false);
  });

  it('renders Urdu (RTL), Persian (RTL), Bengali, Malay, Indonesian, and Turkish hubs with localized SSR HTML and ShareButton', () => {
    const studioSsr = renderRouteToHtml('studio', SITE_ORIGIN);
    assert.ok(studioSsr.html.includes('id="offline-verify"'), 'Missing OfflineTrustPanel on Studio SSR');
    assert.ok(studioSsr.html.includes('Prepare for Airplane Mode'), 'Missing Studio Airplane-Mode CTA');

    for (const check of [
      { route: 'ur', dir: 'rtl', marker: 'مفت', shareLabel: 'شیئر کریں', offlineBtn: 'ایئرپلین موڈ تیار کریں' },
      { route: 'fa', dir: 'rtl', marker: 'رایگان', shareLabel: 'اشتراک‌گذاری', offlineBtn: 'آماده‌سازی برای حالت هواپیما' },
      { route: 'bn', dir: 'ltr', marker: 'বিনামূল্যে', shareLabel: 'শেয়ার করুন', offlineBtn: 'এয়ারপ্লেন মোডের জন্য প্রস্তুত করুন' },
      { route: 'ms', dir: 'ltr', marker: 'PERCUMA', shareLabel: 'Kongsi', offlineBtn: 'Sediakan untuk Mod Pesawat' },
      { route: 'id', dir: 'ltr', marker: 'GRATIS', shareLabel: 'Bagikan', offlineBtn: 'Siapkan untuk Mode Pesawat' },
      { route: 'tr', dir: 'ltr', marker: 'ÜCRETSİZ', shareLabel: 'Paylaş', offlineBtn: 'Uçak Modu için Hazırla' },
    ] as const) {
      const ssr = renderRouteToHtml(check.route, SITE_ORIGIN);
      assert.equal(ssr.lang, check.route);
      assert.equal(ssr.dir, check.dir);
      assert.ok(ssr.headTags.includes(`https://keep-voice.com/${check.route}`));
      assert.ok(ssr.html.includes(check.marker), `Missing localized marker on /${check.route}`);
      assert.ok(ssr.html.includes(check.shareLabel), `Missing ShareButton label on /${check.route}`);
      assert.ok(ssr.html.includes('id="offline-verify"'), `Missing OfflineTrustPanel on /${check.route}`);
      assert.ok(ssr.html.includes(check.offlineBtn), `Missing OfflineTrust CTA on /${check.route}`);
      assert.ok(
        ssr.html.includes('16 GB RAM') || ssr.html.includes('RAM 16 GB'),
        `Missing normalized ASCII 16 GB RAM / RAM 16 GB on /${check.route}`
      );
      assert.equal(ssr.html.includes('۱۶'), false);
      assert.equal(ssr.html.includes('১৬'), false);
      assert.ok(ssr.html.includes('GPL-3.0-or-later'));
      assert.equal(ssr.html.includes('$0'), false);
      assert.equal(ssr.html.includes('$39'), false);
      assert.equal(ssr.html.includes('Paddle'), false);
      assert.ok(ssr.html.includes('<details'));
    }
  });

  it('renders Terms, Privacy, Imprint, Support, and Licenses pages with zero Paddle and live Ko-fi link', () => {
    const terms = renderRouteToHtml('terms', SITE_ORIGIN);
    assert.ok(terms.html.includes('AZNA Marketing'));
    assert.ok(terms.html.includes('GPL-3.0-or-later'));
    assert.equal(terms.html.includes('Paddle'), false);

    const privacy = renderRouteToHtml('privacy', SITE_ORIGIN);
    assert.ok(privacy.html.includes('Cloudflare'));
    assert.ok(privacy.html.includes('https://ko-fi.com/aznamarketing'));
    assert.ok(privacy.html.includes('HBDI'));
    assert.ok(privacy.html.includes('Keep Voice Live Browser Extension (Chrome, Edge &amp; Firefox)'));
    assert.ok(privacy.html.includes('DeepFilterNet3 WebAssembly worker'));
    assert.ok(privacy.html.includes('chrome.storage.session'));
    assert.ok(privacy.html.includes('chrome.storage.local'));
    assert.ok(privacy.html.includes('Mozilla Add-ons'));
    assert.ok(privacy.html.includes('Chrome Web Store User Data Policy'));
    assert.ok(privacy.html.includes('Limited Use'));
    assert.ok(privacy.html.includes('support@keep-voice.com'));
    assert.equal(privacy.html.includes('Paddle'), false);

    const ext = renderRouteToHtml('extension', SITE_ORIGIN);
    assert.ok(
      ext.html.includes(
        'https://chromewebstore.google.com/detail/keep-voice-live/pobcgppncbkapdiidacppffbommfmnfi'
      )
    );
    assert.ok(
      ext.html.includes('https://addons.mozilla.org/en-GB/firefox/addon/keep-voice-live/')
    );
    assert.ok(ext.html.includes('v1.0.1'));
    assert.ok(ext.html.includes('DeepFilterNet3 48 kHz WebAssembly'));
    assert.ok(ext.html.includes('Alt+Shift+V'));
    assert.ok(ext.html.includes('DRM-protected streams'));
    assert.ok(ext.html.includes('GPL-3.0-or-later'));

    const imprint = renderRouteToHtml('imprint', SITE_ORIGIN);
    assert.ok(imprint.html.includes('Imran Hussain'));
    assert.ok(imprint.html.includes('Am Neuenberg 12'));
    assert.ok(imprint.html.includes('DE 355042054'));
    assert.ok(imprint.html.includes('§ 5 DDG'));
    assert.equal(imprint.html.includes('Paddle'), false);

    const support = renderRouteToHtml('support', SITE_ORIGIN);
    assert.ok(support.html.includes('FREE'));
    assert.equal(support.html.includes('$0'), false);
    assert.ok(support.html.includes('https://ko-fi.com/aznamarketing'));
    assert.ok(support.html.includes('GPL-3.0-or-later'));
    assert.ok(support.html.includes('Zero Perks'));
    assert.equal(support.html.includes('$39'), false);
    assert.equal(support.html.includes('Paddle'), false);
    assert.equal(/notarization/i.test(support.html), false, 'Support page must not claim active macOS notarization');
    assert.equal(support.html.includes('GitHub Sponsors'), false, 'GitHub Sponsors must stay omitted until VITE_GITHUB_SPONSORS_URL is set');

    const mac = renderRouteToHtml('mac', SITE_ORIGIN);
    assert.ok(mac.html.includes('Not yet Apple-notarized'));
    assert.ok(mac.html.includes('$99/year'));
    assert.ok(mac.html.includes('Open Anyway'));
    assert.ok(mac.html.includes('Privacy &amp; Security'));

    const licenses = renderRouteToHtml('licenses', SITE_ORIGIN);
    for (const notice of [
      'GPL-3.0-or-later',
      'GPLv3 §7(e)',
      'NOTICE',
      'LGPLv2.1',
      'CC-BY-NC',
      'CC BY-SA 4.0',
      'libmp3lame',
      'libopus',
      'libvorbis',
      'ONNX Runtime',
      'OpenBLAS',
      'LAPACK',
      'Python 3.11',
      'Tcl / Tk',
      'PyInstaller',
      'CustomTkinter',
      'tkinterdnd2',
      'Noto Sans Arabic',
      'Noto Sans Bengali',
      'SIL Open Font License',
    ]) {
      assert.ok(licenses.html.includes(notice), `/licenses SSR HTML missing required attribution: ${notice}`);
    }
    assert.ok(licenses.html.includes('https://github.com/aznamarketing-prod/keep-voice-com'));
  });
});
