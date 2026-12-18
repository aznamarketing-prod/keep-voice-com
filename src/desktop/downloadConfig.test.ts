import { test } from 'vitest';
import assert from 'node:assert/strict';
import {
  DEFAULT_CHECKSUMS_FILENAME,
  DEFAULT_KOFI_URL,
  DEFAULT_MAC_DMG_FILENAME,
  DEFAULT_R2_DOWNLOADS_BASE_URL,
  DEFAULT_REPO_URL,
  DEFAULT_WINDOWS_EXE_FILENAME,
  getDesktopDownloadConfig,
} from './downloadConfig';

test('defaults to branded R2 domain, live Ko-fi URL, and omits GitHub Sponsors until configured', () => {
  const cfg = getDesktopDownloadConfig({});
  assert.equal(cfg.baseUrl, DEFAULT_R2_DOWNLOADS_BASE_URL);
  assert.equal(cfg.macFilename, DEFAULT_MAC_DMG_FILENAME);
  assert.equal(cfg.windowsFilename, DEFAULT_WINDOWS_EXE_FILENAME);
  assert.equal(cfg.checksumsFilename, DEFAULT_CHECKSUMS_FILENAME);
  assert.equal(cfg.macDmgUrl, 'https://downloads.keep-voice.com/KeepVoice-Mac.dmg');
  assert.equal(cfg.windowsExeUrl, 'https://downloads.keep-voice.com/KeepVoice-Windows.exe');
  assert.equal(cfg.checksumsUrl, 'https://downloads.keep-voice.com/SHA256SUMS.txt');
  assert.equal(cfg.kofiUrl, 'https://ko-fi.com/aznamarketing');
  assert.equal(cfg.kofiUrl, DEFAULT_KOFI_URL);
  assert.equal(cfg.githubSponsorsUrl, null);
  assert.equal(cfg.repoUrl, DEFAULT_REPO_URL);
});

test('allows overriding R2 base URL, Ko-fi URL, and optional GitHub Sponsors URL', () => {
  const cfg = getDesktopDownloadConfig({
    VITE_R2_DOWNLOADS_BASE_URL: 'https://cdn.keep-voice.com///',
    VITE_KOFI_URL: 'https://ko-fi.com/keepvoice/',
    VITE_GITHUB_SPONSORS_URL: 'https://github.com/sponsors/aznamarketing-prod/',
  });
  assert.equal(cfg.baseUrl, 'https://cdn.keep-voice.com');
  assert.equal(cfg.macDmgUrl, 'https://cdn.keep-voice.com/KeepVoice-Mac.dmg');
  assert.equal(cfg.windowsExeUrl, 'https://cdn.keep-voice.com/KeepVoice-Windows.exe');
  assert.equal(cfg.checksumsUrl, 'https://cdn.keep-voice.com/SHA256SUMS.txt');
  assert.equal(cfg.kofiUrl, 'https://ko-fi.com/keepvoice');
  assert.equal(cfg.githubSponsorsUrl, 'https://github.com/sponsors/aznamarketing-prod');
});

test('supports direct per-platform URL overrides and rejects unsafe protocols', () => {
  const cfg = getDesktopDownloadConfig({
    VITE_R2_DOWNLOADS_BASE_URL: 'javascript:alert(1)',
    VITE_MAC_DMG_URL: 'https://downloads.keep-voice.com/v2/KeepVoice-Mac.dmg',
    VITE_WINDOWS_EXE_URL: 'ftp://invalid.example.com/app.exe',
    VITE_KOFI_URL: 'data:text/html,evil',
    VITE_GITHUB_SPONSORS_URL: 'javascript:void(0)',
  });
  assert.equal(cfg.baseUrl, DEFAULT_R2_DOWNLOADS_BASE_URL);
  assert.equal(cfg.macDmgUrl, 'https://downloads.keep-voice.com/v2/KeepVoice-Mac.dmg');
  assert.equal(cfg.windowsExeUrl, 'https://downloads.keep-voice.com/KeepVoice-Windows.exe');
  assert.equal(cfg.kofiUrl, DEFAULT_KOFI_URL);
  assert.equal(cfg.githubSponsorsUrl, null);
});
