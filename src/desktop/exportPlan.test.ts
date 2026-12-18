import { expect, test } from 'vitest';
import path from 'node:path';
import { getDesktopBundleFiles } from './desktopPackageGenerator';
import { planDesktopExport } from './exportPlan';

const root = path.resolve('/tmp/kv-export-root');
const ok = { path: 'keep-voice-desktop/a.txt', content: 'a' };

test('the real desktop bundle stays inside the output folder', () => {
  const targets = planDesktopExport(getDesktopBundleFiles(), root);
  expect(targets).toHaveLength(9);
  for (const target of targets) {
    expect(target.targetPath.startsWith(path.join(root, 'keep-voice-desktop') + path.sep)).toBe(true);
  }
});

test.each([
  ['parent traversal', 'keep-voice-desktop/../x'],
  ['leading traversal', '../x'],
  ['absolute path', '/abs/file.txt'],
  ['windows absolute path', 'C:/abs/file.txt'],
  ['backslash', 'keep-voice-desktop\\x'],
  ['outside the desktop folder', 'other/file.txt'],
  ['empty path', ''],
])('rejects %s', (_label, badPath) => {
  expect(() => planDesktopExport([ok, { path: badPath, content: 'x' }], root)).toThrow(/Desktop export/);
});

test('rejects duplicate paths, ignoring case', () => {
  expect(() =>
    planDesktopExport([ok, { path: 'keep-voice-desktop/A.txt', content: 'b' }], root),
  ).toThrow(/duplicate/);
});
