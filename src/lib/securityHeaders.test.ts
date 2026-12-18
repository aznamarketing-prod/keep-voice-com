import { describe, expect, it } from 'vitest';
import {
  applySecurityHeaders,
  buildContentSecurityPolicy,
  isHtmlCatchAllForMissingAsset,
  isProductionDomainHost,
  isStaticAssetPath,
} from './securityHeaders';

describe('securityHeaders', () => {
  it('enforces strict framing and HSTS only on production keep-voice.com hosts', () => {
    expect(isProductionDomainHost('keep-voice.com')).toBe(true);
    expect(isProductionDomainHost('www.keep-voice.com')).toBe(true);
    expect(isProductionDomainHost('preview.lovable.app')).toBe(false);
    expect(isProductionDomainHost('localhost')).toBe(false);

    const prodCsp = buildContentSecurityPolicy('keep-voice.com');
    const previewCsp = buildContentSecurityPolicy('localhost');

    expect(prodCsp).toContain("frame-ancestors 'none'");
    expect(prodCsp).toContain("connect-src 'self' https://downloads.keep-voice.com blob: data:");
    expect(previewCsp).not.toContain('frame-ancestors');
  });

  it('applies HTML security headers on production and preserves preview framing', () => {
    const htmlRes = new Response('<html></html>', {
      status: 200,
      headers: { 'content-type': 'text/html; charset=utf-8' },
    });

    const prodOut = applySecurityHeaders(htmlRes, new URL('https://keep-voice.com/'));
    expect(prodOut.headers.get('X-Content-Type-Options')).toBe('nosniff');
    expect(prodOut.headers.get('Referrer-Policy')).toBe('strict-origin-when-cross-origin');
    expect(prodOut.headers.get('Cross-Origin-Opener-Policy')).toBe('same-origin');
    expect(prodOut.headers.get('Cross-Origin-Resource-Policy')).toBe('same-origin');
    expect(prodOut.headers.get('X-Frame-Options')).toBe('DENY');
    expect(prodOut.headers.get('Strict-Transport-Security')).toContain('max-age=31536000');
    expect(prodOut.headers.get('Content-Security-Policy')).toContain("frame-ancestors 'none'");

    const previewOut = applySecurityHeaders(htmlRes, new URL('http://localhost:3000/'));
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
      "default-src 'none'; style-src 'unsafe-inline'; sandbox"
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
