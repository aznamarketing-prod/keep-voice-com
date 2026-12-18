export interface DesktopDownloadConfig {
  baseUrl: string;
  macFilename: string;
  windowsFilename: string;
  checksumsFilename: string;
  macDmgUrl: string;
  windowsExeUrl: string;
  checksumsUrl: string;
  kofiUrl: string;
  githubSponsorsUrl: string | null;
  repoUrl: string;
}

export const DEFAULT_R2_DOWNLOADS_BASE_URL = 'https://downloads.keep-voice.com';
export const DEFAULT_MAC_DMG_FILENAME = 'KeepVoice-Mac.dmg';
export const DEFAULT_WINDOWS_EXE_FILENAME = 'KeepVoice-Windows.exe';
export const DEFAULT_CHECKSUMS_FILENAME = 'SHA256SUMS.txt';
export const DEFAULT_KOFI_URL = 'https://ko-fi.com/aznamarketing';
export const DEFAULT_REPO_URL = 'https://github.com/aznamarketing-prod/keep-voice-com';

interface EnvLike {
  VITE_R2_DOWNLOADS_BASE_URL?: string | undefined;
  VITE_MAC_DMG_URL?: string | undefined;
  VITE_WINDOWS_EXE_URL?: string | undefined;
  VITE_KOFI_URL?: string | undefined;
  VITE_GITHUB_SPONSORS_URL?: string | undefined;
  VITE_REPO_URL?: string | undefined;
}

function sanitizeHttpUrl(raw: string | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    return trimmed.replace(/\/+$/, '');
  } catch {
    return null;
  }
}

function readImportMetaEnv(): EnvLike {
  try {
    return {
      VITE_R2_DOWNLOADS_BASE_URL: import.meta.env['VITE_R2_DOWNLOADS_BASE_URL'] as string | undefined,
      VITE_MAC_DMG_URL: import.meta.env['VITE_MAC_DMG_URL'] as string | undefined,
      VITE_WINDOWS_EXE_URL: import.meta.env['VITE_WINDOWS_EXE_URL'] as string | undefined,
      VITE_KOFI_URL: import.meta.env['VITE_KOFI_URL'] as string | undefined,
      VITE_GITHUB_SPONSORS_URL: import.meta.env['VITE_GITHUB_SPONSORS_URL'] as string | undefined,
      VITE_REPO_URL: import.meta.env['VITE_REPO_URL'] as string | undefined,
    };
  } catch {
    return {};
  }
}

export function getDesktopDownloadConfig(envOverride?: EnvLike): DesktopDownloadConfig {
  const env = envOverride ?? readImportMetaEnv();
  const baseUrl =
    sanitizeHttpUrl(env.VITE_R2_DOWNLOADS_BASE_URL) ?? DEFAULT_R2_DOWNLOADS_BASE_URL;

  const macDmgUrl =
    sanitizeHttpUrl(env.VITE_MAC_DMG_URL) ?? `${baseUrl}/${DEFAULT_MAC_DMG_FILENAME}`;

  const windowsExeUrl =
    sanitizeHttpUrl(env.VITE_WINDOWS_EXE_URL) ?? `${baseUrl}/${DEFAULT_WINDOWS_EXE_FILENAME}`;

  const checksumsUrl = `${baseUrl}/${DEFAULT_CHECKSUMS_FILENAME}`;
  const kofiUrl = sanitizeHttpUrl(env.VITE_KOFI_URL) ?? DEFAULT_KOFI_URL;
  const githubSponsorsUrl = sanitizeHttpUrl(env.VITE_GITHUB_SPONSORS_URL);
  const repoUrl = sanitizeHttpUrl(env.VITE_REPO_URL) ?? DEFAULT_REPO_URL;

  return {
    baseUrl,
    macFilename: DEFAULT_MAC_DMG_FILENAME,
    windowsFilename: DEFAULT_WINDOWS_EXE_FILENAME,
    checksumsFilename: DEFAULT_CHECKSUMS_FILENAME,
    macDmgUrl,
    windowsExeUrl,
    checksumsUrl,
    kofiUrl,
    githubSponsorsUrl,
    repoUrl,
  };
}
