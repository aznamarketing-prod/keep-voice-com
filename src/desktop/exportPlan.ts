import path from 'node:path';

export interface ExportableFile {
  path: string;
  content: string;
  executable?: boolean;
}

export interface ExportTarget<T extends ExportableFile> {
  targetPath: string;
  file: T;
}

export const DESKTOP_EXPORT_FOLDER = 'keep-voice-desktop';

/**
 * Validates every bundle path before anything is written: each one must be a
 * relative, forward-slash path under keep-voice-desktop/ that stays inside
 * outRoot, and no two may collide (case-insensitively, for Mac/Windows disks).
 */
export function planDesktopExport<T extends ExportableFile>(
  files: readonly T[],
  outRoot: string,
): ExportTarget<T>[] {
  const root = path.resolve(outRoot);
  const seen = new Set<string>();
  const targets: ExportTarget<T>[] = [];

  for (const file of files) {
    const rel = file.path;
    if (!rel) throw new Error('Desktop export: a file has an empty path.');
    if (rel.includes('\\')) throw new Error(`Desktop export: backslash in path "${rel}".`);
    if (path.posix.isAbsolute(rel) || path.win32.isAbsolute(rel)) {
      throw new Error(`Desktop export: absolute path "${rel}" is not allowed.`);
    }
    const segments = rel.split('/');
    if (segments.some((segment) => segment === '' || segment === '.' || segment === '..')) {
      throw new Error(`Desktop export: path "${rel}" contains an empty, "." or ".." segment.`);
    }
    if (segments[0] !== DESKTOP_EXPORT_FOLDER || segments.length < 2) {
      throw new Error(`Desktop export: path "${rel}" must be inside ${DESKTOP_EXPORT_FOLDER}/.`);
    }
    const targetPath = path.resolve(root, ...segments);
    const relative = path.relative(root, targetPath);
    if (relative.startsWith('..') || path.isAbsolute(relative)) {
      throw new Error(`Desktop export: path "${rel}" resolves outside the output folder.`);
    }
    const key = rel.toLowerCase();
    if (seen.has(key)) throw new Error(`Desktop export: duplicate path "${rel}".`);
    seen.add(key);
    targets.push({ targetPath, file });
  }

  return targets;
}
