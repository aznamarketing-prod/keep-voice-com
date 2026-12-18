import { test } from 'vitest';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  getPathForRoute,
  PRIORITY_PAGE_IDS,
  resolveRouteFromLocation,
  USE_CASE_ORDER,
  USE_CASE_PAGES,
} from './useCases';
import { PRIORITY_PAGES } from './priorityPages';

test('resolveRouteFromLocation maps all 8 priority pages, 6 concentrated use cases, and legacy slugs accurately', () => {
  assert.equal(resolveRouteFromLocation('/'), 'studio');

  // 8 Priority SEO & localized routes
  assert.equal(resolveRouteFromLocation('/remove-music-keep-voice'), 'keep-voice');
  assert.equal(resolveRouteFromLocation('/mac'), 'mac');
  assert.equal(resolveRouteFromLocation('/windows'), 'windows');
  assert.equal(resolveRouteFromLocation('/voice-cleanup'), 'voice-cleanup');
  assert.equal(resolveRouteFromLocation('/ar'), 'ar');
  assert.equal(resolveRouteFromLocation('/de'), 'de');
  assert.equal(resolveRouteFromLocation('/de/hintergrundgeraeusche-entfernen'), 'de-noise');
  assert.equal(resolveRouteFromLocation('/fr'), 'fr');

  // 6 Concentrated use-case routes
  assert.equal(resolveRouteFromLocation('/for/islamic-studies'), 'religious-education');
  assert.equal(resolveRouteFromLocation('/for/families'), 'families');
  assert.equal(resolveRouteFromLocation('/for/hearing-and-focus'), 'accessibility');
  assert.equal(resolveRouteFromLocation('/for/creators'), 'creators');
  assert.equal(resolveRouteFromLocation('/for/teachers'), 'education');
  assert.equal(resolveRouteFromLocation('/for/study-and-transcription'), 'language-transcription');

  // Backward-compatible legacy slugs & hash routing
  assert.equal(resolveRouteFromLocation('/religious-education'), 'religious-education');
  assert.equal(resolveRouteFromLocation('/education'), 'education');
  assert.equal(resolveRouteFromLocation('/accessibility'), 'accessibility');
  assert.equal(resolveRouteFromLocation('/language-learning'), 'language-transcription');
  assert.equal(resolveRouteFromLocation('/transcription-research'), 'language-transcription');
  assert.equal(resolveRouteFromLocation('/events-archives'), 'creators');
  assert.equal(resolveRouteFromLocation('/', '#/ar'), 'ar');
  assert.equal(resolveRouteFromLocation('/unknown-page'), 'studio');

  // German legal statutory aliases & retired pricing/refund redirects
  assert.equal(resolveRouteFromLocation('/impressum'), 'imprint');
  assert.equal(resolveRouteFromLocation('/de/impressum'), 'imprint');
  assert.equal(resolveRouteFromLocation('/datenschutz'), 'privacy');
  assert.equal(resolveRouteFromLocation('/de/datenschutz'), 'privacy');
  assert.equal(resolveRouteFromLocation('/agb'), 'terms');
  assert.equal(resolveRouteFromLocation('/de/agb'), 'terms');
  assert.equal(resolveRouteFromLocation('/pricing'), 'support');
  assert.equal(resolveRouteFromLocation('/support'), 'support');
  assert.equal(resolveRouteFromLocation('/widerruf'), 'support');
  assert.equal(resolveRouteFromLocation('/de/widerruf'), 'support');

  // Canonical path helpers
  assert.equal(getPathForRoute('studio'), '/');
  assert.equal(getPathForRoute('support'), '/support');
  assert.equal(getPathForRoute('keep-voice'), '/remove-music-keep-voice');
  assert.equal(getPathForRoute('ar'), '/ar');
  assert.equal(getPathForRoute('de-noise'), '/de/hintergrundgeraeusche-entfernen');
  assert.equal(getPathForRoute('fr'), '/fr');
  assert.equal(getPathForRoute('religious-education'), '/for/islamic-studies');
});

test('all 6 concentrated use-case pages use bespoke illustrations and stay strictly on keep-voice.com brand', () => {
  assert.equal(USE_CASE_ORDER.length, 6);
  for (const id of USE_CASE_ORDER) {
    const page = USE_CASE_PAGES[id];
    assert.ok(page.illustrationSrc.startsWith('/illustrations/'));
    const image = readFileSync(`public${page.illustrationSrc}`);
    assert.ok(image.length > 0 && image.length < 100_000, `Missing or unoptimized illustration for ${id}`);
    assert.equal(image.readUInt16BE(0), 0xffd8, `Invalid JPEG for ${id}`);
    assert.equal(page.metrics.length, 3);
    assert.equal(page.pillars.length, 3);
    assert.ok(page.faqs.length >= 3);

    const serialized = JSON.stringify(page).toLowerCase();
    assert.equal(serialized.includes('church'), false, `Unexpected church reference in ${id}`);
    assert.equal(serialized.includes('vocalpure'), false, `Unexpected old brand name in ${id}`);
    assert.equal(serialized.includes('remove-music.com'), false, `Unexpected old domain in ${id}`);
  }
});

test('all 14 priority pages are complete, localized (including Arabic/Urdu/Persian RTL and 7 LTR locales), and clean of old branding', () => {
  assert.equal(PRIORITY_PAGE_IDS.length, 14);
  assert.equal(PRIORITY_PAGES.ar.dir, 'rtl');
  assert.equal(PRIORITY_PAGES.ur.dir, 'rtl');
  assert.equal(PRIORITY_PAGES.fa.dir, 'rtl');
  assert.equal(PRIORITY_PAGES.bn.lang, 'bn');
  assert.equal(PRIORITY_PAGES.ms.lang, 'ms');
  assert.equal(PRIORITY_PAGES.id.lang, 'id');
  assert.equal(PRIORITY_PAGES.tr.lang, 'tr');
  assert.equal(PRIORITY_PAGES.de.lang, 'de');
  assert.equal(PRIORITY_PAGES['de-noise'].lang, 'de');
  assert.equal(PRIORITY_PAGES.fr.lang, 'fr');

  for (const id of PRIORITY_PAGE_IDS) {
    const page = PRIORITY_PAGES[id];
    assert.equal(page.highlights.length, 3);
    assert.ok(page.comparisonRows.length >= 3);
    assert.ok(page.faqs.length >= 3);

    const serialized = JSON.stringify(page).toLowerCase();
    assert.equal(serialized.includes('church'), false, `Unexpected church reference in ${id}`);
    assert.equal(serialized.includes('vocalpure'), false, `Unexpected old brand name in ${id}`);
    assert.equal(serialized.includes('remove-music.com'), false, `Unexpected old domain in ${id}`);
  }
});
