const STATIC_ASSET_EXT_RE =
  /\.(?:wasm|mjs|js|css|map|png|jpg|jpeg|webp|svg|ico|woff2?|json|xml|txt)$/i;

const CROSS_ORIGIN_SHARE_PATHS = new Set(['/og-card.jpg', '/pwa-512x512.png']);

export const PERMISSIONS_POLICY_VALUE =
  'camera=(), microphone=(), geolocation=(), payment=(), usb=(), bluetooth=(), interest-cohort=()';

const AI_STUDIO_PREVIEW_HOST_RE = /^ais-(?:dev|pre)-[a-z0-9-]+\.[a-z0-9-]+\.run\.app$/;

export function isProductionDomainHost(hostname: string): boolean {
  const normalized = hostname.trim().toLowerCase();
  return normalized === 'keep-voice.com' || normalized === 'www.keep-voice.com';
}

export function isPreviewOrLocalHost(hostname: string): boolean {
  const normalized = hostname.trim().toLowerCase();
  if (
    normalized === 'localhost' ||
    normalized === '127.0.0.1' ||
    normalized === '::1' ||
    normalized === '[::1]' ||
    normalized.endsWith('.localhost')
  ) {
    return true;
  }
  if (normalized.endsWith('.lovable.app') || normalized.endsWith('.lovableproject.com')) {
    return true;
  }
  return AI_STUDIO_PREVIEW_HOST_RE.test(normalized);
}

export function shouldEnforceFramingProtection(hostname: string): boolean {
  return !isPreviewOrLocalHost(hostname);
}

export function shouldEnforceHsts(hostname: string, protocol?: string): boolean {
  if (isPreviewOrLocalHost(hostname)) return false;
  return protocol === undefined || protocol === 'https:';
}

export function generateCspNonce(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function injectCspNonceIntoHtml(html: string, nonce: string): string {
  const safeNonce = nonce.replace(/[^A-Za-z0-9+/=]/g, '');
  let updated = html.replace(
    /<script(?=\s|>)(?![^>]*\bnonce\s*=)([^>]*)>/gi,
    `<script nonce="${safeNonce}"$1>`
  );
  if (!/<meta\s+[^>]*property=["']csp-nonce["']/i.test(updated)) {
    updated = updated.replace(
      /<head(?:\s[^>]*)?>/i,
      (match) => `${match}<meta property="csp-nonce" content="${safeNonce}" />`
    );
  }
  return updated;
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

export function buildContentSecurityPolicy(hostname: string, nonce?: string): string {
  const scriptSrc = nonce
    ? `script-src 'self' 'nonce-${nonce.replace(/[^A-Za-z0-9+/=]/g, '')}' 'wasm-unsafe-eval' blob:`
    : "script-src 'self' 'wasm-unsafe-eval' blob:";
  const directives = [
    "default-src 'self'",
    scriptSrc,
    // Inline style attributes are used by runtime UI primitives.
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
  if (shouldEnforceFramingProtection(hostname)) {
    directives.push("frame-ancestors 'none'");
  }
  return directives.join('; ');
}

function buildHeaders(
  responseHeaders: Headers,
  requestUrl: URL,
  nonce?: string
): Headers {
  const headers = new Headers(responseHeaders);
  const pathname = requestUrl.pathname;
  const contentType = (headers.get('content-type') ?? '').toLowerCase();

  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('Permissions-Policy', PERMISSIONS_POLICY_VALUE);
  headers.set(
    'Cross-Origin-Resource-Policy',
    CROSS_ORIGIN_SHARE_PATHS.has(pathname) ? 'cross-origin' : 'same-origin'
  );

  if (contentType.includes('text/html')) {
    headers.set('Content-Security-Policy', buildContentSecurityPolicy(requestUrl.hostname, nonce));
    headers.set('Cross-Origin-Opener-Policy', 'same-origin');
  } else if (pathname.toLowerCase().endsWith('.svg') || contentType.includes('image/svg+xml')) {
    headers.set(
      'Content-Security-Policy',
      "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; sandbox"
    );
  }

  if (shouldEnforceFramingProtection(requestUrl.hostname)) {
    headers.set('X-Frame-Options', 'DENY');
  }
  if (shouldEnforceHsts(requestUrl.hostname, requestUrl.protocol)) {
    headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  }

  return headers;
}

export function applySecurityHeaders(
  response: Response,
  requestUrl: URL,
  options?: { nonce?: string }
): Response {
  const headers = buildHeaders(response.headers, requestUrl, options?.nonce);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export async function applySecurityHeadersWithNonce(
  response: Response,
  requestUrl: URL
): Promise<Response> {
  const contentType = (response.headers.get('content-type') ?? '').toLowerCase();
  const isHtmlWithBody =
    contentType.includes('text/html') &&
    response.body !== null &&
    response.status !== 204 &&
    response.status !== 304;

  if (!isHtmlWithBody) {
    return applySecurityHeaders(response, requestUrl);
  }

  const nonce = generateCspNonce();
  const html = await response.text();
  const noncedHtml = injectCspNonceIntoHtml(html, nonce);
  const headers = buildHeaders(response.headers, requestUrl, nonce);
  headers.delete('content-length');

  return new Response(noncedHtml, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
