import { describe, expect, it } from 'vitest';
import {
  applySecurityHeaders,
  applySecurityHeadersWithNonce,
  buildContentSecurityPolicy,
  generateCspNonce,
  injectCspNonceIntoHtml,
  isHtmlCatchAllForMissingAsset,
  isPreviewOrLocalHost,
  isProductionDomainHost,
  isStaticAssetPath,
} from './securityHeaders';

describe('securityHeaders', () => {
  it('enforces framing and HSTS by default outside local and preview hosts', () => {
    expect(isProductionDomainHost('keep-voice.com')).toBe(true);
    expect(isProductionDomainHost('www.keep-voice.com')).toBe(true);
    expect(isProductionDomainHost('preview.lovable.app')).toBe(false);
    expect(isProductionDomainHost('localhost')).toBe(false);

    expect(isPreviewOrLocalHost('localhost')).toBe(true);
    expect(isPreviewOrLocalHost('127.0.0.1')).toBe(true);
    expect(isPreviewOrLocalHost('preview.lovable.app')).toBe(true);
    expect(isPreviewOrLocalHost('ais-dev-example.europe-west2.run.app')).toBe(true);
    expect(isPreviewOrLocalHost('keep-voice.com')).toBe(false);
    expect(isPreviewOrLocalHost('keep-voice-com.pages.dev')).toBe(false);
    expect(isPreviewOrLocalHost('keep-voice.workers.dev')).toBe(false);

    const prodCsp = buildContentSecurityPolicy('keep-voice.com', 'abc123==');
    const pagesCsp = buildContentSecurityPolicy('keep-voice-com.pages.dev');
    const previewCsp = buildContentSecurityPolicy('localhost');

    expect(prodCsp).toContain("script-src 'self' 'nonce-abc123==' 'wasm-unsafe-eval' blob:");
    expect(prodCsp).not.toMatch(/script-src[^;]*'unsafe-inline'/);
    expect(prodCsp).toContain("frame-ancestors 'none'");
    expect(prodCsp).toContain("connect-src 'self' https://downloads.keep-voice.com blob: data:");
    expect(pagesCsp).toContain("frame-ancestors 'none'");
    expect(pagesCsp).not.toMatch(/script-src[^;]*'unsafe-inline'/);
    expect(previewCsp).not.toContain('frame-ancestors');
    expect(previewCsp).not.toMatch(/script-src[^;]*'unsafe-inline'/);
  });

  it('applies per-request CSP nonces to HTML responses and preserves existing nonce attributes', async () => {
    const nonceA = generateCspNonce();
    const nonceB = generateCspNonce();
    expect(nonceA).not.toBe(nonceB);
    expect(nonceA.length).toBeGreaterThanOrEqual(16);

    const injected = injectCspNonceIntoHtml(
      '<html><head><title>Test</title></head><body><script>init()</script><script nonce="kept" src="/a.js"></script><script type="module" src="/b.js"></script></body></html>',
      'testNonce=='
    );
    expect(injected).toContain('<meta property="csp-nonce" content="testNonce==" />');
    expect(injected).toContain('<script nonce="testNonce==">init()</script>');
    expect(injected).toContain('<script nonce="kept" src="/a.js"></script>');
    expect(injected).toContain('<script nonce="testNonce==" type="module" src="/b.js"></script>');

    const htmlRes = new Response('<html><head></head><body><script>1</script></body></html>', {
      status: 200,
      headers: { 'content-type': 'text/html; charset=utf-8' },
    });
    const out = await applySecurityHeadersWithNonce(htmlRes, new URL('https://keep-voice.com/'));
    const csp = out.headers.get('Content-Security-Policy') ?? '';
    const match = csp.match(/'nonce-([^']+)'/);
    expect(match).not.toBeNull();
    const body = await out.text();
    expect(body).toContain(`<script nonce="${match?.[1]}">1</script>`);
    expect(body).toContain(`<meta property="csp-nonce" content="${match?.[1]}" />`);
  });

  it('applies HTML security headers on production and alternate HTTPS hosts while preserving preview framing', () => {
    const makeHtml = () =>
      new Response('<html></html>', {
        status: 200,
        headers: { 'content-type': 'text/html; charset=utf-8' },
      });

    const prodOut = applySecurityHeaders(makeHtml(), new URL('https://keep-voice.com/'));
    expect(prodOut.headers.get('X-Content-Type-Options')).toBe('nosniff');
    expect(prodOut.headers.get('Referrer-Policy')).toBe('strict-origin-when-cross-origin');
    expect(prodOut.headers.get('Cross-Origin-Opener-Policy')).toBe('same-origin');
    expect(prodOut.headers.get('Cross-Origin-Resource-Policy')).toBe('same-origin');
    expect(prodOut.headers.get('X-Frame-Options')).toBe('DENY');
    expect(prodOut.headers.get('Strict-Transport-Security')).toContain('max-age=31536000');
    expect(prodOut.headers.get('Content-Security-Policy')).toContain("frame-ancestors 'none'");

    const altHostOut = applySecurityHeaders(
      makeHtml(),
      new URL('https://keep-voice-com.pages.dev/')
    );
    expect(altHostOut.headers.get('X-Frame-Options')).toBe('DENY');
    expect(altHostOut.headers.get('Strict-Transport-Security')).toContain('max-age=31536000');
    expect(altHostOut.headers.get('Content-Security-Policy')).toContain("frame-ancestors 'none'");

    const previewOut = applySecurityHeaders(makeHtml(), new URL('http://localhost:3000/'));
    expect(previewOut.headers.get('X-Frame-Options')).toBeNull();
    expect(previewOut.headers.get('Strict-Transport-Security')).toBeNull();
    expect(previewOut.headers.get('Content-Security-Policy')).not.toContain('frame-ancestors');
  });

  it('allows cross-origin CORP only for social/PWA share images and sandboxes SVGs', () => {
    const ogRes = applySecurityHeaders(
      new Response(new Uint8Array([1]), {
        status: 200,
        headers: { 'content-type': 'image/jpeg' },
      }),
      new URL('https://keep-voice.com/og-card.jpg')
    );
    expect(ogRes.headers.get('Cross-Origin-Resource-Policy')).toBe('cross-origin');

    const svgRes = applySecurityHeaders(
      new Response('<svg></svg>', {
        status: 200,
        headers: { 'content-type': 'image/svg+xml' },
      }),
      new URL('https://keep-voice.com/icon.svg')
    );
    expect(svgRes.headers.get('Content-Security-Policy')).toBe(
      "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; sandbox"
    );
    expect(svgRes.headers.get('Cross-Origin-Resource-Policy')).toBe('same-origin');
  });

  it('detects SPA HTML 200 catch-all responses for missing static assets', () => {
    expect(isStaticAssetPath('/assets/missing.js')).toBe(true);
    expect(isStaticAssetPath('/ffmpeg-core.wasm')).toBe(true);
    expect(isStaticAssetPath('/pricing')).toBe(false);

    const html200 = new Response('<html></html>', {
      status: 200,
      headers: { 'content-type': 'text/html; charset=utf-8' },
    });
    expect(
      isHtmlCatchAllForMissingAsset(new URL('https://keep-voice.com/assets/nope.wasm'), html200)
    ).toBe(true);
    expect(
      isHtmlCatchAllForMissingAsset(new URL('https://keep-voice.com/pricing'), html200)
    ).toBe(false);
  });
});
