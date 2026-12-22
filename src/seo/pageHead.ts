import type { AppRouteId } from '../content/useCases';
import { getRouteSeoMeta, serializeJsonLd, SITE_BRAND } from './routeSeo';

export function pageHead(route: AppRouteId) {
  const info = getRouteSeoMeta(route);
  return {
    meta: [
      { title: info.title },
      { name: 'description', content: info.description },
      {
        name: 'robots',
        content: 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1',
      },
      { property: 'og:type', content: 'website' },
      { property: 'og:site_name', content: SITE_BRAND },
      { property: 'og:locale', content: info.ogLocale },
      ...info.ogLocaleAlternates.map((altLocale) => ({
        property: 'og:locale:alternate',
        content: altLocale,
      })),
      { property: 'og:url', content: info.canonicalUrl },
      { property: 'og:title', content: info.title },
      { property: 'og:description', content: info.description },
      { property: 'og:image', content: info.ogImage },
      ...(info.ogImageWidth && info.ogImageHeight
        ? [
            { property: 'og:image:width', content: info.ogImageWidth },
            { property: 'og:image:height', content: info.ogImageHeight },
          ]
        : []),
      { property: 'og:image:alt', content: info.ogImageAlt },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: info.title },
      { name: 'twitter:description', content: info.description },
      { name: 'twitter:image', content: info.ogImage },
      { name: 'twitter:image:alt', content: info.ogImageAlt },
    ],
    links: [
      { rel: 'canonical', href: info.canonicalUrl },
      ...info.hreflangAlternates.map((a) => ({
        rel: 'alternate',
        hrefLang: a.hreflang,
        href: a.href,
      })),
    ],
    scripts: [{ type: 'application/ld+json', children: serializeJsonLd(info.jsonLd) }],
  };
}
