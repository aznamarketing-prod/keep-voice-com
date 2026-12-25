/**
 * Single Source of Truth for keep-voice.com SEO, GEO, OpenGraph, Twitter Cards,
 * Canonical URLs, Hreflang Alternates, JSON-LD Entities, robots.txt, and XML Sitemap.
 *
 * Enforces 100% fact & entity parity between visible SSR HTML, JSON-LD, and XML sitemaps.
 */

import { LEGAL_PAGE_IDS } from '../content/legalPages';
import {
  ALL_SITE_LOCALES,
  getSupportForLocale,
  LOCALE_REGISTRY,
  type SiteLocale,
} from '../content/pricing';
import { PRIORITY_PAGES } from '../content/priorityPages';
import {
  getPathForRoute,
  isPriorityPageId,
  isUseCaseId,
  PRIORITY_PAGE_IDS,
  USE_CASE_ORDER,
  USE_CASE_PAGES,
  type AppRouteId,
} from '../content/useCases';

export const SITE_ORIGIN = 'https://keep-voice.com';
export const SITE_BRAND = 'keep-voice.com';
export const LAST_MODIFIED_ISO = '2026-12-17';
export const LAST_UPDATED_LABEL = 'Updated December 2026';

export const ALL_INDEXABLE_ROUTES: AppRouteId[] = [
  'studio',
  'extension',
  'support',
  ...PRIORITY_PAGE_IDS,
  ...USE_CASE_ORDER,
  ...LEGAL_PAGE_IDS,
];

export interface HreflangLink {
  hreflang: string;
  href: string;
}

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export interface RouteSeoMeta {
  route: AppRouteId;
  canonicalPath: string;
  canonicalUrl: string;
  lang: SiteLocale;
  dir: 'ltr' | 'rtl';
  ogLocale: string;
  ogLocaleAlternates: string[];
  title: string;
  description: string;
  ogImage: string;
  ogImageWidth?: string | undefined;
  ogImageHeight?: string | undefined;
  ogImageAlt: string;
  hreflangAlternates: HreflangLink[];
  breadcrumbs: BreadcrumbItem[];
  dateModified: string;
  jsonLd: Record<string, unknown>;
}

const ROUTE_SEO_OVERRIDES: Record<
  AppRouteId,
  {
    title: string;
    description: string;
    ogImage?: string | undefined;
    crumbName: string;
    parentCrumb?: { name: string; path: string };
  }
> = {
  studio: {
    title: 'keep-voice.com – Remove Music, Keep Voice (Zero Cloud)',
    description:
      'Free, open-source speech cleanup that removes background music from videos 100% on-device with zero cloud uploads—safe for private videos and conversations.',
    crumbName: 'Home',
  },
  extension: {
    title: 'Keep Voice Live – Chrome & Firefox Extension | keep-voice.com',
    description:
      'Free, open-source Chrome and Firefox extension that reduces background music, crowd noise, and room hum in live browser tabs 100% locally with zero uploads.',
    crumbName: 'Browser Extension',
  },
  support: {
    title: 'Support Keep Voice – Free & Open Source (Ko-fi) | keep-voice.com',
    description:
      'Keep Voice is 100% free and open source (GPL-3.0-or-later) for Browser, Mac, and Windows. Optional Ko-fi tips help cover signing and hosting with zero perks.',
    crumbName: 'Support',
  },
  'keep-voice': {
    title: 'Remove Music Keep Voice in Video – Offline | keep-voice.com',
    description:
      'Remove background music from video and keep voices natural with zero cloud uploads. Free, open-source sharp MP4 output on browser, Mac, and Windows.',
    crumbName: 'Remove Music, Keep Voice',
  },
  mac: {
    title: 'Free Offline Video Music Remover for Mac – keep-voice.com',
    description:
      'Free, open-source macOS app to remove background music from private videos, 4K lectures, and batch folders 100% offline on Apple Silicon and Intel.',
    crumbName: 'macOS Offline App',
  },
  windows: {
    title: 'Free Offline Video Music Remover for Windows – keep-voice.com',
    description:
      'Free, open-source Windows 10 and 11 app to remove background music from MP4 and MOV videos 100% offline with zero cloud uploads and batch folder queues.',
    crumbName: 'Windows Offline App',
  },
  'voice-cleanup': {
    title: 'Offline Voice Cleanup – Noise, Hum & Wind | keep-voice.com',
    description:
      'Clean steady background noise, hum, and wind from confidential interviews, family clips, and meetings 100% locally. Free and open source with zero uploads.',
    crumbName: 'Voice Cleanup',
  },
  ar: {
    title: 'إزالة الموسيقى من الفيديو بدون رفع | keep-voice.com',
    description:
      'احذف الموسيقى الخلفية من الفيديو واحتفظ بالصوت واضحاً 100% على جهازك بدون رفع للسحابة. مجاني ومفتوح المصدر للفيديوهات الخاصة والمحاضرات بجودة MP4 الأصلية.',
    crumbName: 'العربية',
  },
  de: {
    title: 'Musik & Geräusche offline aus Video entfernen | keep-voice.com',
    description:
      'Hintergrundmusik und Störgeräusche lokal auf Ihrem Gerät ohne Datei-Upload aus Videos entfernen. Kostenlos & Open Source für Browser, Mac & Windows.',
    crumbName: 'Deutsch',
  },
  'de-noise': {
    title: 'Hintergrundgeräusche offline aus Video entfernen | keep-voice.com',
    description:
      'Hintergrundgeräusche, Wind, Brummen und Musik lokal auf Ihrem Gerät ohne Datei-Upload aus Videos entfernen. Kostenlos & Open Source ohne Konto.',
    crumbName: 'Hintergrundgeräusche entfernen',
    parentCrumb: { name: 'Deutsch', path: '/de' },
  },
  fr: {
    title: 'Supprimer la musique d’une vidéo hors ligne | keep-voice.com',
    description:
      'Retirez la musique de fond et les bruits constants de vos vidéos localement sans envoi de fichier. Gratuit et open source sur navigateur, Mac & Windows.',
    crumbName: 'Français',
  },
  ur: {
    title: 'ویڈیو سے موسیقی آف لائن ہٹائیں (مفت) | keep-voice.com',
    description:
      'ویڈیو سے پس منظر کی موسیقی ہٹائیں اور آوازیں 100% آلے پر، کلاؤڈ پر صفر اپ لوڈ کے ساتھ صاف رکھیں۔ مفت، اوپن سورس اور بے نقصان MP4 تصویری معیار۔',
    crumbName: 'اردو',
  },
  fa: {
    title: 'حذف موسیقی از ویدیو به‌صورت آفلاین (رایگان) | keep-voice.com',
    description:
      'موسیقی پس‌زمینه را از ویدیو حذف کنید و صداها را ۱۰۰٪ روی دستگاه و با صفر آپلود ابری شفاف نگه دارید. رایگان، متن‌باز و با کیفیت تصویر MP4 بدون افت.',
    crumbName: 'فارسی',
  },
  bn: {
    title: 'অফলাইনে ভিডিও থেকে মিউজিক সরান (বিনামূল্যে) | keep-voice.com',
    description:
      'ক্লাউডে শূন্য আপলোডে ১০০% ডিভাইসে ভিডিও থেকে ব্যাকগ্রাউন্ড মিউজিক সরান এবং কণ্ঠ স্পষ্ট রাখুন। বিনামূল্যে, ওপেন সোর্স এবং ক্ষতিহীন MP4 ছবির মান।',
    crumbName: 'বাংলা',
  },
  ms: {
    title: 'Buang Muzik Video Luar Talian (Percuma) | keep-voice.com',
    description:
      'Buang muzik latar daripada video dan kekalkan suara jelas 100% pada peranti tanpa muat naik awan. Percuma, sumber terbuka, kualiti MP4 asal.',
    crumbName: 'Bahasa Melayu',
  },
  id: {
    title: 'Hapus Musik Video Secara Offline (Gratis) | keep-voice.com',
    description:
      'Hapus musik latar dari video dan jaga suara jernih 100% di perangkat tanpa unggahan cloud. Gratis, sumber terbuka, kualitas MP4 asli.',
    crumbName: 'Bahasa Indonesia',
  },
  tr: {
    title: 'Çevrimdışı Videodan Müzik Kaldır (Ücretsiz) | keep-voice.com',
    description:
      'Videodan arka plan müziğini kaldırın ve sesleri %100 cihaz üzerinde, sıfır bulut yüklemesiyle net tutun. Ücretsiz, açık kaynak ve kayıpsız MP4 görüntü kalitesi.',
    crumbName: 'Türkçe',
  },
  'religious-education': {
    title: 'Music-Free Videos for Islamic Studies – keep-voice.com',
    description:
      'Remove background music from lectures, youth lessons, and private study circle recordings 100% offline. Zero cloud uploads, original video sharpness kept.',
    crumbName: 'Religious Education',
    parentCrumb: { name: 'Remove Music, Keep Voice', path: '/remove-music-keep-voice' },
  },
  families: {
    title: 'Calm, Music-Free Videos for Families & Kids – keep-voice.com',
    description:
      'Remove loud background music from kids videos and private family recordings directly on your device—children’s clips never touch a cloud server.',
    crumbName: 'Families & Kids',
    parentCrumb: { name: 'Remove Music, Keep Voice', path: '/remove-music-keep-voice' },
  },
  accessibility: {
    title: 'Clear Dialogue for Hearing & Focus – keep-voice.com',
    description:
      'Strip distracting background music from videos for hearing-aid, APD, and sensory-sensitive listeners. Local on-device processing with zero file uploads.',
    crumbName: 'Hearing & Focus',
    parentCrumb: { name: 'Remove Music, Keep Voice', path: '/remove-music-keep-voice' },
  },
  creators: {
    title: 'Remove Copyright Music From Video & Archives | keep-voice.com',
    description:
      'Clean copyrighted background music from vlogs, wedding speeches, and client footage offline—keeping spoken voices clear and original 4K video sharp.',
    crumbName: 'Creators & Events',
    parentCrumb: { name: 'Remove Music, Keep Voice', path: '/remove-music-keep-voice' },
  },
  education: {
    title: 'Offline Music Remover for Teachers & Schools – keep-voice.com',
    description:
      'Prepare distraction-free classroom videos and student recordings offline. Local on-device processing with zero media uploads and no student accounts.',
    crumbName: 'Education',
    parentCrumb: { name: 'Remove Music, Keep Voice', path: '/remove-music-keep-voice' },
  },
  'language-transcription': {
    title: 'Clean Speech for Language Study & Transcripts | keep-voice.com',
    description:
      'Isolate natural dialogue from foreign clips and confidential interviews completely offline for sharper listening practice and cleaner transcripts.',
    crumbName: 'Study & Transcripts',
    parentCrumb: { name: 'Remove Music, Keep Voice', path: '/remove-music-keep-voice' },
  },
  terms: {
    title: 'Terms of Use & GPLv3 License – keep-voice.com',
    description:
      'Terms of Use and GPL-3.0-or-later open-source license terms for keep-voice.com Browser Studio and offline Mac & Windows Desktop App. Operated by AZNA Marketing.',
    crumbName: 'Terms of Use',
  },
  privacy: {
    title: 'Privacy Policy (GDPR & Zero Cloud) – keep-voice.com',
    description:
      'How keep-voice.com protects your privacy: 100% local on-device media processing with zero cloud uploads, Cloudflare hosting, external Ko-fi link, and GDPR rights.',
    crumbName: 'Privacy Policy',
  },
  imprint: {
    title: 'Imprint / Impressum (§ 5 DDG) – keep-voice.com',
    description:
      'Statutory legal imprint (Impressum gemäß § 5 DDG) for keep-voice.com, operated by Imran Hussain trading as AZNA Marketing in Frankfurt am Main, Germany.',
    crumbName: 'Imprint / Impressum',
  },
  licenses: {
    title: 'Open-Source Licenses & Notices – keep-voice.com',
    description:
      'GPL-3.0-or-later license, FFmpeg source archives, model asset policy, and third-party attributions for keep-voice.com Browser Studio and Desktop App.',
    crumbName: 'Open-Source Licenses',
  },
};

const LOCALE_HUB_ROUTES = new Set<AppRouteId>(LOCALE_REGISTRY.map((item) => item.route));

function buildHreflangAlternates(route: AppRouteId, origin: string): HreflangLink[] {
  // Bidirectional, self-referencing hreflang cluster across all 10 language home hubs
  if (LOCALE_HUB_ROUTES.has(route)) {
    return [
      ...LOCALE_REGISTRY.map((item) => ({
        hreflang: item.locale,
        href: `${origin}${getPathForRoute(item.route)}`,
      })),
      { hreflang: 'x-default', href: `${origin}/` },
    ];
  }
  // Bidirectional, self-referencing hreflang cluster for EN / DE background-noise cleanup
  if (route === 'voice-cleanup' || route === 'de-noise') {
    return [
      { hreflang: 'en', href: `${origin}/voice-cleanup` },
      { hreflang: 'de', href: `${origin}/de/hintergrundgeraeusche-entfernen` },
      { hreflang: 'x-default', href: `${origin}/voice-cleanup` },
    ];
  }
  return [];
}

export function getRouteSeoMeta(route: AppRouteId, origin = SITE_ORIGIN): RouteSeoMeta {
  const cleanOrigin = origin.replace(/\/+$/, '');
  const canonicalPath = getPathForRoute(route);
  const canonicalUrl = `${cleanOrigin}${canonicalPath === '/' ? '/' : canonicalPath}`;
  const override = ROUTE_SEO_OVERRIDES[route];

  let lang: SiteLocale = 'en';
  let dir: 'ltr' | 'rtl' = 'ltr';
  if (isPriorityPageId(route)) {
    lang = PRIORITY_PAGES[route].lang;
    dir = PRIORITY_PAGES[route].dir;
  }

  const localeMeta = LOCALE_REGISTRY.find((item) => item.locale === lang);
  const ogLocale = localeMeta?.ogLocale ?? 'en_US';
  const ogLocaleAlternates = LOCALE_HUB_ROUTES.has(route)
    ? LOCALE_REGISTRY.filter((item) => item.ogLocale !== ogLocale).map((item) => item.ogLocale)
    : [];

  const useCasePage = isUseCaseId(route) ? USE_CASE_PAGES[route] : undefined;
  const ogImagePath = override.ogImage ?? (useCasePage ? useCasePage.illustrationSrc : '/og-card.jpg');
  const ogImage = `${cleanOrigin}${ogImagePath}`;
  const ogImageWidth = ogImagePath === '/og-card.jpg' ? '1200' : useCasePage ? '1600' : undefined;
  const ogImageHeight = ogImagePath === '/og-card.jpg' ? '630' : useCasePage ? '900' : undefined;
  const ogImageAlt = useCasePage
    ? useCasePage.illustrationAlt
    : `${override.title} — Remove Music. Keep Voice. 100% On-Device.`;

  const breadcrumbs: BreadcrumbItem[] = [{ name: 'keep-voice.com', path: '/' }];
  if (override.parentCrumb) {
    breadcrumbs.push(override.parentCrumb);
  }
  if (route !== 'studio') {
    breadcrumbs.push({ name: override.crumbName, path: canonicalPath });
  }

  const hreflangAlternates = buildHreflangAlternates(route, cleanOrigin);
  const supportOffer = getSupportForLocale(lang);

  const offers: Record<string, unknown>[] = [
    {
      '@type': 'Offer',
      name: supportOffer.browserOfferName,
      price: '0',
      priceCurrency: supportOffer.currency,
      availability: 'https://schema.org/InStock',
    },
    {
      '@type': 'Offer',
      name: supportOffer.desktopOfferName,
      price: '0',
      priceCurrency: supportOffer.currency,
      availability: 'https://schema.org/InStock',
    },
  ];

  const softwareApp: Record<string, unknown> = {
    '@type':
      route === 'mac' || route === 'windows' || route === 'extension'
        ? 'SoftwareApplication'
        : 'WebApplication',
    '@id': `${cleanOrigin}/#app`,
    name: route === 'extension' ? 'Keep Voice Live' : SITE_BRAND,
    url: canonicalUrl,
    applicationCategory: 'MultimediaApplication',
    operatingSystem:
      route === 'mac'
        ? 'macOS (Apple Silicon and Intel)'
        : route === 'windows'
          ? 'Windows 10, Windows 11'
          : route === 'extension'
            ? 'Chrome, Brave, Vivaldi, Arc, Edge, Opera, Firefox 140+ Desktop'
            : 'Web Browser, macOS, Windows 10, Windows 11',
    inLanguage: lang,
    description: override.description,
    dateModified: LAST_MODIFIED_ISO,
    isAccessibleForFree: true,
    license: 'https://www.gnu.org/licenses/gpl-3.0.html',
    offers,
    featureList: [
      '100% free and open source under GPL-3.0-or-later',
      '100% on-device audio processing with zero cloud uploads',
      'Safe for private family videos and confidential conversations',
      'Returns finished MP4 video with original 4K/1080p picture sharpness preserved',
      'Unrestricted offline desktop apps for macOS (.dmg) and Windows 10 & 11 (.exe)',
      'Drag-and-drop batch queue with automatic output file ordering',
    ],
  };

  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${cleanOrigin}/#organization`,
        name: SITE_BRAND,
        url: `${cleanOrigin}/`,
        logo: {
          '@type': 'ImageObject',
          url: `${cleanOrigin}/pwa-512x512.png`,
        },
        description:
          'Free, open-source, privacy-first, 100% on-device video music removal and voice cleanup studio for Browser, macOS, and Windows.',
      },
      {
        '@type': 'WebSite',
        '@id': `${cleanOrigin}/#website`,
        url: `${cleanOrigin}/`,
        name: SITE_BRAND,
        inLanguage: ALL_SITE_LOCALES,
        publisher: { '@id': `${cleanOrigin}/#organization` },
      },
      {
        '@type': 'WebPage',
        '@id': `${canonicalUrl}#webpage`,
        url: canonicalUrl,
        name: override.title,
        description: override.description,
        inLanguage: lang,
        dateModified: LAST_MODIFIED_ISO,
        isPartOf: { '@id': `${cleanOrigin}/#website` },
        about: { '@id': `${cleanOrigin}/#app` },
      },
      softwareApp,
      {
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbs.map((crumb, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: crumb.name,
          item: `${cleanOrigin}${crumb.path === '/' ? '/' : crumb.path}`,
        })),
      },
    ],
  };

  return {
    route,
    canonicalPath,
    canonicalUrl,
    lang,
    dir,
    ogLocale,
    ogLocaleAlternates,
    title: override.title,
    description: override.description,
    ogImage,
    ogImageWidth,
    ogImageHeight,
    ogImageAlt,
    hreflangAlternates,
    breadcrumbs,
    dateModified: LAST_MODIFIED_ISO,
    jsonLd,
  };
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

export function renderSeoHeadTags(route: AppRouteId, origin = SITE_ORIGIN): string {
  const meta = getRouteSeoMeta(route, origin);
  const lines: string[] = [
    `<title>${escapeHtmlAttr(meta.title)}</title>`,
    `<meta name="description" content="${escapeHtmlAttr(meta.description)}" />`,
    `<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1" />`,
    `<link rel="canonical" href="${escapeHtmlAttr(meta.canonicalUrl)}" />`,
  ];

  for (const alt of meta.hreflangAlternates) {
    lines.push(
      `<link rel="alternate" hreflang="${escapeHtmlAttr(alt.hreflang)}" href="${escapeHtmlAttr(alt.href)}" />`
    );
  }

  lines.push(
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${SITE_BRAND}" />`,
    `<meta property="og:locale" content="${meta.ogLocale}" />`,
    ...meta.ogLocaleAlternates.map(
      (altLocale) => `<meta property="og:locale:alternate" content="${altLocale}" />`
    ),
    `<meta property="og:url" content="${escapeHtmlAttr(meta.canonicalUrl)}" />`,
    `<meta property="og:title" content="${escapeHtmlAttr(meta.title)}" />`,
    `<meta property="og:description" content="${escapeHtmlAttr(meta.description)}" />`,
    `<meta property="og:image" content="${escapeHtmlAttr(meta.ogImage)}" />`,
    ...(meta.ogImageWidth && meta.ogImageHeight
      ? [
          `<meta property="og:image:width" content="${meta.ogImageWidth}" />`,
          `<meta property="og:image:height" content="${meta.ogImageHeight}" />`,
        ]
      : []),
    `<meta property="og:image:alt" content="${escapeHtmlAttr(meta.ogImageAlt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtmlAttr(meta.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtmlAttr(meta.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtmlAttr(meta.ogImage)}" />`,
    `<meta name="twitter:image:alt" content="${escapeHtmlAttr(meta.ogImageAlt)}" />`,
    `<script id="kv-jsonld" type="application/ld+json">${serializeJsonLd(meta.jsonLd)}</script>`
  );

  return lines.join('\n    ');
}

export function generateSitemapXml(origin = SITE_ORIGIN): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  const urlEntries = ALL_INDEXABLE_ROUTES.map((route) => {
    const meta = getRouteSeoMeta(route, cleanOrigin);
    const priority =
      route === 'studio'
        ? '1.0'
        : isPriorityPageId(route)
          ? '0.9'
          : isUseCaseId(route)
            ? '0.8'
            : '0.7';

    const hreflangXml = meta.hreflangAlternates
      .map(
        (alt) =>
          `    <xhtml:link rel="alternate" hreflang="${alt.hreflang}" href="${alt.href}" />`
      )
      .join('\n');

    return [
      '  <url>',
      `    <loc>${meta.canonicalUrl}</loc>`,
      `    <lastmod>${LAST_MODIFIED_ISO}</lastmod>`,
      `    <priority>${priority}</priority>`,
      ...(hreflangXml ? [hreflangXml] : []),
      '  </url>',
    ].join('\n');
  }).join('\n');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
    '        xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    urlEntries,
    '</urlset>',
    '',
  ].join('\n');
}

export function generateRobotsTxt(origin = SITE_ORIGIN): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  return `# keep-voice.com robots.txt — Segmented Search, Live AI Retrieval & Training Policies

# Search Engines & Live AI Retrieval Bots (Explicitly Allowed)
User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: Claude-SearchBot
Allow: /

User-agent: Claude-User
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Perplexity-User
Allow: /

# Default rule for all other well-behaved crawlers
User-agent: *
Allow: /
Disallow: /assets/aistudio/

Sitemap: ${cleanOrigin}/sitemap.xml
`;
}

/**
 * Keeps document head metadata synchronized during client-side SPA navigation.
 */
export function syncClientDocumentSeo(route: AppRouteId): void {
  if (typeof document === 'undefined') return;
  const origin =
    typeof window !== 'undefined' && window.location.origin.startsWith('http')
      ? window.location.origin
      : SITE_ORIGIN;
  const meta = getRouteSeoMeta(route, origin);

  document.title = meta.title;
  document.documentElement.lang = meta.lang;
  document.documentElement.dir = meta.dir;

  const setMeta = (attr: 'name' | 'property', key: string, content: string) => {
    let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attr, key);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  };

  setMeta('name', 'description', meta.description);
  setMeta('property', 'og:title', meta.title);
  setMeta('property', 'og:description', meta.description);
  setMeta('property', 'og:url', meta.canonicalUrl);
  setMeta('property', 'og:locale', meta.ogLocale);
  setMeta('property', 'og:image', meta.ogImage);
  if (meta.ogImageWidth && meta.ogImageHeight) {
    setMeta('property', 'og:image:width', meta.ogImageWidth);
    setMeta('property', 'og:image:height', meta.ogImageHeight);
  }
  setMeta('property', 'og:image:alt', meta.ogImageAlt);
  setMeta('name', 'twitter:title', meta.title);
  setMeta('name', 'twitter:description', meta.description);
  setMeta('name', 'twitter:image', meta.ogImage);
  setMeta('name', 'twitter:image:alt', meta.ogImageAlt);

  let canonical = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  }
  canonical.href = meta.canonicalUrl;

  // Sync hreflang alternates
  document.head
    .querySelectorAll('link[rel="alternate"][hreflang]')
    .forEach((node) => node.remove());
  for (const alt of meta.hreflangAlternates) {
    const link = document.createElement('link');
    link.rel = 'alternate';
    link.hreflang = alt.hreflang;
    link.href = alt.href;
    document.head.appendChild(link);
  }

  // Sync JSON-LD script
  let ld = document.getElementById('kv-jsonld') as HTMLScriptElement | null;
  if (!ld) {
    ld = document.createElement('script');
    ld.id = 'kv-jsonld';
    ld.type = 'application/ld+json';
    document.head.appendChild(ld);
  }
  ld.textContent = JSON.stringify(meta.jsonLd);
}
