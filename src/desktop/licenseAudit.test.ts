import { describe, it, expect } from 'vitest';
import {
  isGpl2OnlyLicense,
  isNonCommercialLicense,
  runLicenseAudit,
} from '../../scripts/audit-licenses.mjs';

describe('GPL-3.0-or-later & FFmpeg license compliance audit', () => {
  it('detects GPL-2.0-only incompatibilities while permitting GPL-2.0-or-later and dual OR licenses', () => {
    expect(isGpl2OnlyLicense('GPL-2.0-only')).toBe(true);
    expect(isGpl2OnlyLicense('GPL-2.0')).toBe(true);
    expect(isGpl2OnlyLicense('GPLv2')).toBe(true);
    expect(isGpl2OnlyLicense('GPL-2.0-or-later')).toBe(false);
    expect(isGpl2OnlyLicense('GPL-3.0-or-later')).toBe(false);
    expect(isGpl2OnlyLicense('MIT')).toBe(false);
    expect(isGpl2OnlyLicense('(MIT OR GPL-2.0-only)')).toBe(false);
  });

  it('rejects NonCommercial model and package licenses', () => {
    expect(isNonCommercialLicense('CC-BY-NC-4.0')).toBe(true);
    expect(isNonCommercialLicense('CC-BY-NC-SA-4.0')).toBe(true);
    expect(isNonCommercialLicense('NonCommercial')).toBe(true);
    expect(isNonCommercialLicense('CC-BY-SA-4.0')).toBe(false);
    expect(isNonCommercialLicense('Apache-2.0')).toBe(false);
  });

  it('passes against the current keep-voice-com workspace', () => {
    const result = runLicenseAudit();
    expect(result.errors).toEqual([]);
    expect(result.ok).toBe(true);
    expect(result.checked.licenseFile).toBe(true);
    expect(result.checked.npmPackages).toBeGreaterThan(10);
    expect(result.checked.workflowChecked).toBe(true);
  });

  it('keeps mediabunny packages pinned, AAC worker self-hosted, and FFmpeg 60a2818f76dc archived in CI', async () => {
    const fs = await import('node:fs');
    const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
    expect(pkg.dependencies.mediabunny).toBe('1.66.8');
    expect(pkg.dependencies['@mediabunny/aac-encoder']).toBe('1.66.8');
    expect(fs.existsSync('public/engines/mediabunny-aac-encoder.worker.js')).toBe(true);

    const workflow = fs.readFileSync('.github/workflows/build-and-publish-r2.yml', 'utf8');
    expect(workflow).toContain("FFMPEG_MEDIABUNNY_AAC_COMMIT: '60a2818f76dcd1fee3155b1791304af104a0fc1b'");
    expect(workflow).toContain('sources/ffmpeg-60a2818f76dc.tar.gz');
  });
});
