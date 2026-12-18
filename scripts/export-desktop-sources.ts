import fs from 'node:fs';
import path from 'node:path';
import { getDesktopBundleFiles } from '../src/desktop/desktopPackageGenerator.ts';
import { DESKTOP_EXPORT_FOLDER, planDesktopExport } from '../src/desktop/exportPlan.ts';

const outRoot = path.resolve(process.argv[2] || '.');
// Validate every path first so a bad entry stops the export before any file is written.
const targets = planDesktopExport(getDesktopBundleFiles(), outRoot);

for (const { targetPath, file } of targets) {
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  fs.writeFileSync(targetPath, file.content, 'utf8');
  if (file.executable && process.platform !== 'win32') {
    fs.chmodSync(targetPath, 0o755);
  }
}

console.log(`Exported ${targets.length} desktop source files into ${path.join(outRoot, DESKTOP_EXPORT_FOLDER)}`);
