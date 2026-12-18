const STATIC_ASSET_EXT_RE =
  /\.(?:wasm|mjs|js|css|map|png|jpg|jpeg|webp|svg|ico|woff2?|json|xml|txt)$/i;

const CROSS_ORIGIN_SHARE_PATHS = new Set(['/og-card.jpg', '/pwa-512x512.png']);

export const PERMISSIONS_POLICY_VALUE =
  'camera=(), microphone=(), geolocation=(), payment=(), usb=(), bluetooth=(), interest-cohort=()';

export function isProductionDomainHost(hostname: string): boolean {
  const normalized = hostname.trim().toLowerCase();
  return normalized === 'keep-voice.com' || normalized === 'www.keep-voice.com';
}

export function isStaticAssetPath(pathname: string): boolean {
  return STATIC_ASSET_EXT_RE.test(pathname) || pathname.includes('/__l5e/');
}

export function isHtmlCatchAllForMissingAsset(requestUrl: URL, response: Response): boolean {
  if (!isStaticAssetPath(requestUrl.pathname)) return false;
  if (response.status !== 200) return false;
  const contentType = (response.headers.get('content-type') ?? '').toLowerCase();
  return contentType.includes('text/html');
}

export function buildContentSecurityPolicy(hostname: string): string {
  const directives = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' blob:",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    "media-src 'self' blob:",
    "worker-src 'self' blob:",
    "connect-src 'self' https://downloads.keep-voice.com blob: data:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ];
  if (isProductionDomainHost(hostname)) {
    directives.push("frame-ancestors 'none'");
  }
  return directives.join('; ');
}

export function applySecurityHeaders(response: Response, requestUrl: URL): Response {
  const headers = new Headers(response.headers);
  const pathname = requestUrl.pathname;
  const contentType = (headers.get('content-type') ?? '').toLowerCase();
  const isProdHost = isProductionDomainHost(requestUrl.hostname);

  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('Permissions-Policy', PERMISSIONS_POLICY_VALUE);
  headers.set(
    'Cross-Origin-Resource-Policy',
    CROSS_ORIGIN_SHARE_PATHS.has(pathname) ? 'cross-origin' : 'same-origin'
  );

  if (contentType.includes('text/html')) {
    headers.set('Content-Security-Policy', buildContentSecurityPolicy(requestUrl.hostname));
    headers.set('Cross-Origin-Opener-Policy', 'same-origin');
  } else if (pathname.toLowerCase().endsWith('.svg') || contentType.includes('image/svg+xml')) {
    headers.set('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; sandbox");
  }

  if (isProdHost) {
    headers.set('X-Frame-Options', 'DENY');
    headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
