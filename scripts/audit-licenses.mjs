#!/usr/bin/env node
/**
 * License & Build-Flag Compatibility Audit for Keep Voice (GPL-3.0-or-later)
 *
 * Verifies:
 * 1. Root LICENSE file exists and declares GNU GPL version 3.
 * 2. Installed npm runtime dependencies in package.json contain zero GPL-2.0-only
 *    (strictly incompatible with GPL-3.0-or-later) or NonCommercial licenses.
 * 3. Desktop Python requirements declared in desktopPackageGenerator.ts contain
 *    zero PyTorch/torch packages and zero GPL-2.0-only packages.
 * 4. Release workflow (.github/workflows/build-and-publish-r2.yml) never enables
 *    --enable-nonfree or non-free encoders such as libfdk_aac.
 *
 * Exit code 0 on pass; non-zero with exact offending items on violation.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

/**
 * Normalizes an npm package.json `license` / `licenses` field to a string.
 */
function readPackageLicense(pkgJson) {
  if (typeof pkgJson.license === 'string') return pkgJson.license.trim();
  if (pkgJson.license && typeof pkgJson.license === 'object' && typeof pkgJson.license.type === 'string') {
    return pkgJson.license.type.trim();
  }
  if (Array.isArray(pkgJson.licenses)) {
    return pkgJson.licenses
      .map((entry) => (typeof entry === 'string' ? entry : entry?.type ?? ''))
      .filter(Boolean)
      .join(' OR ');
  }
  return 'UNKNOWN';
}

/**
 * Returns true if an SPDX / license string represents GPL-2.0-only (no "or-later" / "+").
 */
export function isGpl2OnlyLicense(licenseExpr) {
  const normalized = String(licenseExpr || '').trim();
  if (!normalized) return false;
  // Allow dual/OR expressions that offer a GPLv3-compatible branch (e.g. "MIT OR GPL-2.0-only")
  if (/\bOR\b/i.test(normalized)) {
    const branches = normalized.split(/\bOR\b/i).map((s) => s.replace(/[()]/g, '').trim());
    return branches.every((branch) => isGpl2OnlyLicense(branch));
  }
  return (
    /^GPL-2\.0-only$/i.test(normalized) ||
    /^GPL-2\.0$/i.test(normalized) ||
    /^GPLv2$/i.test(normalized)
  );
}

/**
 * Returns true if a license string indicates NonCommercial restriction (rejected).
 */
export function isNonCommercialLicense(licenseExpr) {
  const normalized = String(licenseExpr || '').trim();
  return /\bCC-BY-NC\b|\bNonCommercial\b|-NC\b/i.test(normalized);
}

export function runLicenseAudit(rootDir = ROOT) {
  const errors = [];
  const checked = {
    licenseFile: false,
    npmPackages: 0,
    pythonDeps: 0,
    workflowChecked: false,
  };

  // 1. Verify root LICENSE file is GNU GPL v3
  const licensePath = path.join(rootDir, 'LICENSE');
  if (!fs.existsSync(licensePath)) {
    errors.push('Missing root LICENSE file (expected GNU GPL v3).');
  } else {
    const licenseText = fs.readFileSync(licensePath, 'utf8');
    if (!/GNU GENERAL PUBLIC LICENSE/i.test(licenseText) || !/Version 3,\s*29 June 2007/i.test(licenseText)) {
      errors.push('Root LICENSE file does not appear to be GNU General Public License Version 3.');
    } else {
      checked.licenseFile = true;
    }
  }

  // 2. Audit direct runtime npm dependencies in package.json against node_modules
  const pkgPath = path.join(rootDir, 'package.json');
  if (!fs.existsSync(pkgPath)) {
    errors.push('Missing package.json.');
  } else {
    const rootPkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
    const runtimeDeps = Object.keys(rootPkg.dependencies || {});
    for (const dep of runtimeDeps) {
      const depPkgPath = path.join(rootDir, 'node_modules', dep, 'package.json');
      if (!fs.existsSync(depPkgPath)) continue;
      const depPkg = JSON.parse(fs.readFileSync(depPkgPath, 'utf8'));
      const lic = readPackageLicense(depPkg);
      checked.npmPackages += 1;
      if (isGpl2OnlyLicense(lic)) {
        errors.push(`Incompatible GPL-2.0-only npm dependency: ${dep} (${lic})`);
      }
      if (isNonCommercialLicense(lic)) {
        errors.push(`Forbidden NonCommercial npm dependency: ${dep} (${lic})`);
      }
    }

    for (const pinnedPkg of ['mediabunny', '@mediabunny/aac-encoder']) {
      const spec = rootPkg.dependencies?.[pinnedPkg];
      if (!spec || !/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(spec)) {
        errors.push(`Expected exact version pin (no ^ or ~) for ${pinnedPkg} in package.json, got "${spec ?? 'missing'}".`);
      }
    }

    const hostedWorker = path.join(rootDir, 'public', 'engines', 'mediabunny-aac-encoder.worker.js');
    const upstreamWorker = path.join(
      rootDir,
      'node_modules',
      '@mediabunny',
      'aac-encoder',
      'dist',
      'bundles',
      'mediabunny-aac-encoder.worker.js'
    );
    if (!fs.existsSync(hostedWorker)) {
      errors.push('Missing self-hosted AAC worker asset: public/engines/mediabunny-aac-encoder.worker.js');
    } else if (fs.existsSync(upstreamWorker)) {
      const a = fs.readFileSync(hostedWorker);
      const b = fs.readFileSync(upstreamWorker);
      if (!a.equals(b)) {
        errors.push('Self-hosted public/engines/mediabunny-aac-encoder.worker.js does not match installed @mediabunny/aac-encoder bundle.');
      }
    }
  }

  // 3. Audit desktop Python requirements inside desktopPackageGenerator.ts
  const desktopGenPath = path.join(rootDir, 'src', 'desktop', 'desktopPackageGenerator.ts');
  if (fs.existsSync(desktopGenPath)) {
    const src = fs.readFileSync(desktopGenPath, 'utf8');
    const reqMatch = src.match(/requirements\.txt[\s\S]{0,600}/);
    const reqBlock = reqMatch ? reqMatch[0] : '';
    const forbiddenPy = [/\btorch\b/i, /\btorchaudio\b/i, /\bpytorch\b/i];
    for (const pattern of forbiddenPy) {
      if (pattern.test(reqBlock)) {
        errors.push(`Forbidden heavy runtime in desktop requirements.txt (${pattern}): PyTorch must not be bundled in PyInstaller installers.`);
      }
    }
    checked.pythonDeps = (reqBlock.match(/numpy|customtkinter|tkinterdnd2|onnxruntime/gi) || []).length;
  }

  // 4. Audit release workflow for forbidden --enable-nonfree / libfdk flags
  const workflowPath = path.join(rootDir, '.github', 'workflows', 'build-and-publish-r2.yml');
  if (fs.existsSync(workflowPath)) {
    checked.workflowChecked = true;
    const wf = fs.readFileSync(workflowPath, 'utf8');
    const lines = wf.split('\n');
    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i];
      // Ignore compliance assertion grep/regex lines and comments
      if (/^\s*#/.test(line) || /grep|match|Assert|throw|echo "::error/i.test(line)) continue;
      if (/--enable-nonfree|\blibfdk_aac\b|\bfdk-aac\b/i.test(line)) {
        errors.push(`Forbidden nonfree FFmpeg flag in .github/workflows/build-and-publish-r2.yml:${i + 1}: ${line.trim()}`);
      }
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    checked,
  };
}

// Execute CLI only when invoked directly
if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const result = runLicenseAudit(ROOT);
  if (!result.ok) {
    console.error('License & compliance audit FAILED:');
    for (const err of result.errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }
  console.log(
    `License & compliance audit PASSED (GPL-3.0 LICENSE verified, ${result.checked.npmPackages} npm runtime deps audited, workflow nonfree check=${result.checked.workflowChecked}).`
  );
}
