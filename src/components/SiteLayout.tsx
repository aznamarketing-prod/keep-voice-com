/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ClientOnly, Link, Outlet, useNavigate, useRouterState, useHydrated } from '@tanstack/react-router';
import { ChevronDown, Globe, Laptop, Menu, WifiOff, X } from 'lucide-react';
const DesktopProModal = React.lazy(() => import('./DesktopProModal').then(m => ({default: m.DesktopProModal})));
import { PWAInstallButton } from './PWAInstallButton';
import { getDesktopDownloadConfig } from '../desktop/downloadConfig';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import {
  getPathForRoute,
  isUseCaseId,
  resolveRouteFromLocation,
  USE_CASE_ORDER,
  type AppRouteId,
} from '../content/useCases';
import { getLocaleForRoute, SITE_CHROME } from '../content/siteChrome';
import {
  ALL_SITE_LOCALES,
  LOCALE_REGISTRY,
  type SiteLocale,
} from '../content/pricing';
import { EXTENSION_COPY_BY_LOCALE } from '../content/extension';
import { ExtensionStoreBadges } from './ExtensionStoreBadges';
import { renderBidiText } from './PricingSection';
import { ShareButton } from './ShareButton';
import { initializeOfflineApp } from '../lib/pwa';
import { pickOutputFolder } from '../storage/folderExport';
import {
  listCachedModels,
  purgeLegacyHostedModels,
  type CachedOnnxModel,
} from '../storage/localVault';

type OpenDropdown = 'use-cases' | 'desktop' | 'lang' | null;

import type { StudioViewProps } from "./StudioView";
const STUDIO_LOCALE_STORAGE_KEY = 'keepvoice_ui_locale';

function resolveQueryLocale(searchStr: string | undefined): SiteLocale | null {
  if (!searchStr) return null;
  const normalized = searchStr.startsWith('?') ? searchStr : `?${searchStr}`;
  const candidate = new URLSearchParams(normalized).get('lang');
  if (candidate && ALL_SITE_LOCALES.includes(candidate as SiteLocale)) {
    return candidate as SiteLocale;
  }
  return null;
}

type StudioControls = StudioViewProps & {
  onNavigate: (route: AppRouteId) => void;
  onOpenDesktopApp: () => void;
  onSelectLocale: (locale: SiteLocale) => void;
};
export const StudioContext = createContext<StudioControls | null>(null);
export function useStudioContext() { const controls = useContext(StudioContext); if (!controls) throw new Error("Missing studio controls"); return controls; }
export default function SiteLayout() {
  useEffect(() => { void initializeOfflineApp(); }, []);
  const pathname = useRouterState({select: state => state.location.pathname});
  const searchStr = useRouterState({select: state => state.location.searchStr});
  const hydrated = useHydrated();
  useEffect(() => {setMobileMenuOpen(false); setOpenDropdown(null);}, [pathname]);
  const activeRoute = resolveRouteFromLocation(pathname);
  const routeLocale = getLocaleForRoute(activeRoute);
  const queryLocale = useMemo(() => resolveQueryLocale(searchStr), [searchStr]);
  const supportsInPlaceLocale =
    activeRoute === 'studio' ||
    activeRoute === 'mac' ||
    activeRoute === 'windows' ||
    activeRoute === 'extension';
  const downloadConfig = useMemo(() => getDesktopDownloadConfig(), []);
  const [preferredStudioLocale, setPreferredStudioLocale] = useState<SiteLocale>(
    () => queryLocale ?? 'en'
  );

  useEffect(() => {
    if (queryLocale) {
      setPreferredStudioLocale(queryLocale);
      try {
        localStorage.setItem(STUDIO_LOCALE_STORAGE_KEY, queryLocale);
      } catch {
        // Storage unavailable
      }
      return;
    }
    try {
      const saved = localStorage.getItem(STUDIO_LOCALE_STORAGE_KEY) as SiteLocale | null;
      if (saved && ALL_SITE_LOCALES.includes(saved)) {
        setPreferredStudioLocale(saved);
      }
    } catch {
      // Storage unavailable
    }
  }, [queryLocale]);

  useEffect(() => {
    if (
      !supportsInPlaceLocale &&
      (LOCALE_REGISTRY.some((item) => item.route === activeRoute) || activeRoute === 'de-noise')
    ) {
      setPreferredStudioLocale(routeLocale);
      try {
        localStorage.setItem(STUDIO_LOCALE_STORAGE_KEY, routeLocale);
      } catch {
        // Storage unavailable
      }
    }
  }, [activeRoute, routeLocale, supportsInPlaceLocale]);

  const handleSelectLanguage = useCallback((selectedLocale: SiteLocale) => {
    setPreferredStudioLocale(selectedLocale);
    setOpenDropdown(null);
    setMobileMenuOpen(false);
    try {
      localStorage.setItem(STUDIO_LOCALE_STORAGE_KEY, selectedLocale);
    } catch {
      // Storage unavailable
    }
  }, []);

  const effectiveLocale = supportsInPlaceLocale ? preferredStudioLocale : routeLocale;
  const chrome = SITE_CHROME[effectiveLocale];
  const isRtl = chrome.dir === 'rtl';
  const t = (text: string) => (isRtl ? renderBidiText(text, true) : text);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.lang = effectiveLocale;
    document.documentElement.dir = chrome.dir;
  }, [effectiveLocale, chrome.dir]);

  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<OpenDropdown>(null);
  const headerRef = useRef<HTMLElement | null>(null);
  const navRef = useRef<HTMLElement | null>(null);
  const langDropdownRef = useRef<HTMLDivElement | null>(null);

  const [cachedModels, setCachedModels] = useState<CachedOnnxModel[]>([]);
  const [outputFolderHandle, setOutputFolderHandle] =
    useState<FileSystemDirectoryHandle | null>(null);
  const [outputFolderName, setOutputFolderName] = useState<string | null>(null);
  const [autoExportEnabled, setAutoExportEnabled] = useState(true);
  const [folderPickerNotice, setFolderPickerNotice] = useState<string | null>(null);
  const [desktopProOpen, setDesktopProOpen] = useState(false);

  const isOnline = useOnlineStatus();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const refreshModels = useCallback(async () => {
    try {
      await purgeLegacyHostedModels();
      const models = await listCachedModels();
      setCachedModels(models);
    } catch {
      // IndexedDB may be unavailable in restricted frames
    }
  }, []);

  useEffect(() => {
    void refreshModels();
  }, [refreshModels]);

  useEffect(() => {
    if (!openDropdown && !mobileMenuOpen) return;
    const handleOutside = (event: PointerEvent) => {
      const target = event.target as Node;
      if (
        openDropdown &&
        !(navRef.current && navRef.current.contains(target)) &&
        !(langDropdownRef.current && langDropdownRef.current.contains(target))
      ) {
        setOpenDropdown(null);
      }
      if (mobileMenuOpen && headerRef.current && !headerRef.current.contains(target)) {
        setMobileMenuOpen(false);
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenDropdown(null);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('pointerdown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [openDropdown, mobileMenuOpen]);

  const navigateTo = useCallback((nextRoute: AppRouteId) => {
    setMobileMenuOpen(false);
    setOpenDropdown(null);
    void navigate({to: getPathForRoute(nextRoute)});
  }, [navigate]);

  const handlePickOutputFolder = async () => {
    setFolderPickerNotice(null);
    const res = await pickOutputFolder();
    if (res.status === 'selected' && res.handle) {
      setOutputFolderHandle(res.handle);
      setOutputFolderName(res.folderName ?? res.handle.name);
      setAutoExportEnabled(true);
    } else if (res.message) {
      setFolderPickerNotice(res.message);
    }
  };

  const handleClearOutputFolder = () => {
    setOutputFolderHandle(null);
    setOutputFolderName(null);
    setFolderPickerNotice(null);
  };

  const handleSelectVideoFromHeader = () => {
    if (activeRoute !== 'studio') {
      navigateTo('studio');
      setTimeout(() => fileInputRef.current?.click(), 80);
      return;
    }
    fileInputRef.current?.click();
  };

  const useCasesActive = isUseCaseId(activeRoute) || activeRoute === 'keep-voice';
  const voiceCleanupActive = activeRoute === 'voice-cleanup' || activeRoute === 'de-noise';
  const desktopActive = activeRoute === 'mac' || activeRoute === 'windows';
  const langActive = effectiveLocale !== 'en';

  return (
    <div dir={chrome.dir} lang={effectiveLocale} className="min-h-screen bg-white text-slate-900 flex flex-col">
      {hydrated && <span hidden data-testid="app-hydrated" />}
      {/* Top Bar: Clean 3-Zone Bright Editorial Header */}
      <header
        ref={headerRef}
        className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur-md"
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-1.5 sm:gap-4 lg:gap-6 px-2.5 sm:px-4 md:px-6 h-16">
          {/* Zone 1: Brand Mark & Wordmark */}
          <Link
            to={getPathForRoute('studio')}
            className="inline-flex items-center gap-1.5 sm:gap-2.5 font-display text-[13px] sm:text-base md:text-lg font-extrabold tracking-tight text-slate-900 hover:text-teal-700 transition-colors whitespace-nowrap min-w-0 shrink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 rounded-md"
          >
            <img
              src="/icon.svg"
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="h-6 w-6 sm:h-7 sm:w-7 rounded-lg shrink-0"
            />
            <span dir="ltr" className="truncate">
              keep-voice<span className="hidden sm:inline">.com</span>
            </span>
          </Link>

          {/* Zone 2: 5 Clean Single-Line Navigation Links */}
          <nav
            ref={navRef}
            aria-label={chrome.primaryNavAria}
            className="hidden lg:flex items-center gap-4 xl:gap-5 text-sm font-semibold"
          >
            <Link
              to={getPathForRoute('studio')}
              aria-current={activeRoute === 'studio' ? 'page' : undefined}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors rounded-sm ${
                activeRoute === 'studio'
                  ? 'text-teal-700 underline decoration-teal-600 decoration-2 underline-offset-8'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {chrome.navStudio}
            </Link>

            {/* Use Cases Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenDropdown((v) => (v === 'use-cases' ? null : 'use-cases'))}
                aria-expanded={openDropdown === 'use-cases'}
                aria-haspopup="menu"
                className={`inline-flex items-center gap-1 py-1 whitespace-nowrap shrink-0 transition-colors rounded-sm ${
                  useCasesActive || openDropdown === 'use-cases'
                    ? 'text-teal-700 underline decoration-teal-600 decoration-2 underline-offset-8'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>{chrome.navUseCases}</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${
                    openDropdown === 'use-cases' ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {openDropdown === 'use-cases' && (
                <div
                  role="menu"
                  className="absolute start-0 mt-3 w-[340px] rounded-2xl border border-slate-200 bg-white p-2 shadow-xl shadow-slate-900/10 z-50"
                >
                  {USE_CASE_ORDER.map((id) => {
                    const uc = chrome.useCases[id];
                    const isCurrent = activeRoute === id;
                    return (
                      <Link
                        key={id}
                        role="menuitem"
                        to={getPathForRoute(id)}
                        className={`block w-full rounded-xl px-3 py-2 text-start transition-colors ${
                          isCurrent
                            ? 'bg-teal-50 text-teal-800'
                            : 'text-slate-800 hover:bg-slate-50'
                        }`}
                      >
                        <div className="text-xs font-bold">{t(uc.label)}</div>
                        <div className="text-[11px] font-normal text-slate-500 line-clamp-1 mt-0.5">
                          {t(uc.summary)}
                        </div>
                      </Link>
                    );
                  })}
                  <div className="my-1.5 border-t border-slate-100" />
                  <Link
                    role="menuitem"
                    to={getPathForRoute('keep-voice')}
                    className={`block w-full rounded-xl px-3 py-2 text-start transition-colors ${
                      activeRoute === 'keep-voice'
                        ? 'bg-teal-50 text-teal-800'
                        : 'text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-xs font-bold">{t(chrome.guideItemTitle)}</div>
                    <div className="text-[11px] font-normal text-slate-500 line-clamp-1 mt-0.5">
                      {t(chrome.guideItemDesc)}
                    </div>
                  </Link>
                </div>
              )}
            </div>

            <Link
              to={getPathForRoute(chrome.navVoiceCleanupRoute)}
              aria-current={voiceCleanupActive ? 'page' : undefined}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors rounded-sm ${
                voiceCleanupActive
                  ? 'text-teal-700 underline decoration-teal-600 decoration-2 underline-offset-8'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {chrome.navVoiceCleanup}
            </Link>

            <Link
              to={getPathForRoute('support')}
              aria-current={activeRoute === 'support' ? 'page' : undefined}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors rounded-sm ${
                activeRoute === 'support'
                  ? 'text-teal-700 underline decoration-teal-600 decoration-2 underline-offset-8'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {chrome.navSupport}
            </Link>

            {/* Mac & Windows Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenDropdown((v) => (v === 'desktop' ? null : 'desktop'))}
                aria-expanded={openDropdown === 'desktop'}
                aria-haspopup="menu"
                className={`inline-flex items-center gap-1 py-1 whitespace-nowrap shrink-0 transition-colors rounded-sm ${
                  desktopActive || openDropdown === 'desktop'
                    ? 'text-teal-700 underline decoration-teal-600 decoration-2 underline-offset-8'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Laptop className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{chrome.navMacWindows}</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${
                    openDropdown === 'desktop' ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {openDropdown === 'desktop' && (
                <div
                  role="menu"
                  className="absolute end-0 mt-3 w-[280px] rounded-2xl border border-slate-200 bg-white p-2 shadow-xl shadow-slate-900/10 z-50"
                >
                  <Link
                    role="menuitem"
                    to={getPathForRoute('mac')}
                    className={`block w-full rounded-xl px-3 py-2 text-start transition-colors ${
                      activeRoute === 'mac'
                        ? 'bg-teal-50 text-teal-800'
                        : 'text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-xs font-bold">{t(chrome.desktopMenu.macTitle)}</div>
                    <div className="text-[11px] font-normal text-slate-500 mt-0.5">
                      {t(chrome.desktopMenu.macDesc)}
                    </div>
                  </Link>
                  <Link
                    role="menuitem"
                    to={getPathForRoute('windows')}
                    className={`block w-full rounded-xl px-3 py-2 text-start transition-colors ${
                      activeRoute === 'windows'
                        ? 'bg-teal-50 text-teal-800'
                        : 'text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-xs font-bold">{t(chrome.desktopMenu.windowsTitle)}</div>
                    <div className="text-[11px] font-normal text-slate-500 mt-0.5">
                      {t(chrome.desktopMenu.windowsDesc)}
                    </div>
                  </Link>
                  <div className="my-1.5 border-t border-slate-100" />
                  <button
                    role="menuitem"
                    type="button"
                    onClick={() => {
                      setOpenDropdown(null);
                      setDesktopProOpen(true);
                    }}
                    className="w-full rounded-xl bg-teal-700 px-3 py-2 text-center text-xs font-semibold text-white hover:bg-teal-800 transition-colors"
                  >
                    {chrome.desktopMenu.downloadButton}
                  </button>
                </div>
              )}
            </div>

          </nav>

          {/* Zone 3: Language Switcher (always visible) + Share + Primary Action (+ Mobile Menu Button on < lg) */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <div ref={langDropdownRef} className="relative">
              <button
                type="button"
                onClick={() => setOpenDropdown((v) => (v === 'lang' ? null : 'lang'))}
                aria-expanded={openDropdown === 'lang'}
                aria-haspopup="menu"
                aria-label={chrome.chooseLanguageAria}
                data-testid="header-language-switcher"
                className={`inline-flex items-center gap-1 rounded-lg border px-1.5 sm:px-2.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors min-h-[40px] touch-manipulation ${
                  langActive || openDropdown === 'lang'
                    ? 'border-teal-300 bg-teal-50 text-teal-800'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Globe className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span dir="ltr">{chrome.langCode}</span>
                <ChevronDown
                  className={`hidden sm:block h-3.5 w-3.5 transition-transform ${
                    openDropdown === 'lang' ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {openDropdown === 'lang' && (
                <div
                  role="menu"
                  className="fixed top-[60px] inset-x-3 mx-auto w-[min(18rem,calc(100vw-1.5rem))] sm:mx-0 sm:inset-x-auto sm:absolute sm:top-full sm:mt-2 sm:end-0 sm:w-72 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl shadow-slate-900/10 z-50 grid grid-cols-2 gap-1"
                >
                  {LOCALE_REGISTRY.map((item) => {
                    const itemClass = `flex items-center justify-between gap-1.5 rounded-xl px-2.5 py-2 text-start text-xs font-semibold transition-colors min-h-[38px] ${
                      effectiveLocale === item.locale
                        ? 'bg-teal-50 text-teal-800'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`;
                    if (supportsInPlaceLocale) {
                      return (
                        <button
                          key={item.locale}
                          type="button"
                          role="menuitem"
                          dir={item.dir}
                          lang={item.locale}
                          onClick={() => handleSelectLanguage(item.locale)}
                          className={itemClass}
                        >
                          <span className="truncate">{item.nativeName}</span>
                          <span dir="ltr" className="text-[10px] font-mono-tabular text-slate-400 shrink-0">
                            {item.langCode}
                          </span>
                        </button>
                      );
                    }
                    return (
                      <Link
                        key={item.locale}
                        role="menuitem"
                        to={getPathForRoute(item.route)}
                        hrefLang={item.locale}
                        dir={item.dir}
                        lang={item.locale}
                        onClick={() => handleSelectLanguage(item.locale)}
                        className={itemClass}
                      >
                        <span className="truncate">{item.nativeName}</span>
                        <span dir="ltr" className="text-[10px] font-mono-tabular text-slate-400 shrink-0">
                          {item.langCode}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

            <ShareButton locale={effectiveLocale} route={activeRoute} variant="header" />

            {activeRoute === 'studio' ? (
              <PWAInstallButton
                locale={effectiveLocale}
                onFallbackSelectVideo={handleSelectVideoFromHeader}
              />
            ) : (
              <Link
                to={getPathForRoute('studio')}
                onClick={() => {
                  if (routeLocale !== 'en' || effectiveLocale !== 'en') {
                    handleSelectLanguage(effectiveLocale);
                  }
                }}
                className="inline-flex items-center justify-center rounded-lg bg-teal-700 px-2.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-white transition-colors hover:bg-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 whitespace-nowrap shrink-0 min-h-[40px] leading-relaxed"
              >
                <span>
                  {chrome.tryFreeShort}
                  {chrome.tryFreeLongSuffix && (
                    <span className="hidden xl:inline">{chrome.tryFreeLongSuffix}</span>
                  )}
                </span>
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? chrome.closeMenuAria : chrome.openMenuAria}
              className="lg:hidden inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white p-2 text-slate-700 hover:bg-slate-50 min-h-[40px] min-w-[40px] touch-manipulation"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label={chrome.mobileNavAria}
            className="lg:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1 shadow-lg max-h-[calc(100dvh-4rem)] overflow-y-auto"
          >
            <Link
              to={getPathForRoute('studio')}
              className={`flex w-full items-center rounded-lg px-3 py-2.5 text-sm font-semibold min-h-[44px] ${
                activeRoute === 'studio'
                  ? 'bg-teal-50 text-teal-800'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              {chrome.navStudio}
            </Link>
            {USE_CASE_ORDER.map((id) => (
              <Link
                key={id}
                to={getPathForRoute(id)}
                className={`flex w-full items-center rounded-lg px-3 py-2.5 text-sm font-medium min-h-[44px] ${
                  activeRoute === id
                    ? 'bg-teal-50 text-teal-800 font-semibold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {chrome.useCases[id].label}
              </Link>
            ))}
            <div className="my-2 border-t border-slate-100" />
            <Link
              to={getPathForRoute(chrome.navVoiceCleanupRoute)}
              className="flex w-full items-center rounded-lg px-3 py-2.5 text-sm font-semibold text-teal-800 hover:bg-teal-50 min-h-[44px]"
            >
              {t(chrome.mobileMenu.voiceCleanupLabel)}
            </Link>
            <Link
              to={getPathForRoute('support')}
              className={`flex w-full items-center rounded-lg px-3 py-2.5 text-sm font-semibold min-h-[44px] ${
                activeRoute === 'support'
                  ? 'bg-teal-50 text-teal-800'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              {chrome.navSupport}
            </Link>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <Link
                to={getPathForRoute('mac')}
                className="flex items-center justify-center rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 min-h-[40px]"
              >
                {t(chrome.mobileMenu.macAppShort)}
              </Link>
              <Link
                to={getPathForRoute('windows')}
                className="flex items-center justify-center rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 min-h-[40px]"
              >
                {t(chrome.mobileMenu.windowsAppShort)}
              </Link>
              {LOCALE_REGISTRY.map((item) =>
                supportsInPlaceLocale ? (
                  <button
                    key={item.locale}
                    type="button"
                    dir={item.dir}
                    lang={item.locale}
                    onClick={() => {
                      handleSelectLanguage(item.locale);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex items-center justify-center gap-1 rounded-lg border px-2.5 py-2 text-xs font-semibold min-h-[40px] ${
                      effectiveLocale === item.locale
                        ? 'border-teal-600 bg-teal-50 text-teal-800'
                        : 'border-slate-200 text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <span className="truncate">{item.nativeName}</span>
                    <span dir="ltr" className="text-[10px] text-slate-400">
                      ({item.langCode})
                    </span>
                  </button>
                ) : (
                  <Link
                    key={item.locale}
                    to={getPathForRoute(item.route)}
                    hrefLang={item.locale}
                    dir={item.dir}
                    lang={item.locale}
                    onClick={() => handleSelectLanguage(item.locale)}
                    className={`flex items-center justify-center gap-1 rounded-lg border px-2.5 py-2 text-xs font-semibold min-h-[40px] ${
                      effectiveLocale === item.locale
                        ? 'border-teal-600 bg-teal-50 text-teal-800'
                        : 'border-slate-200 text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <span className="truncate">{item.nativeName}</span>
                    <span dir="ltr" className="text-[10px] text-slate-400">
                      ({item.langCode})
                    </span>
                  </Link>
                )
              )}
            </div>
            <div className="pt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setDesktopProOpen(true);
                }}
                className="flex-1 flex items-center justify-center rounded-lg bg-teal-700 px-3 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 min-h-[44px]"
              >
                {chrome.mobileMenu.downloadButton}
              </button>
              <ShareButton
                locale={effectiveLocale}
                route={activeRoute}
                variant="inline"
                menuPlacement="top"
              />
            </div>
          </nav>
        )}
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 md:px-6 md:py-10">
        <StudioContext.Provider value={{fileInputRef, cachedModels, onModelsChanged: refreshModels,
          outputFolderHandle, outputFolderName, autoExportEnabled, folderPickerNotice, isOnline,
          locale: effectiveLocale,
          onPickOutputFolder: handlePickOutputFolder, onClearOutputFolder: handleClearOutputFolder,
          onToggleAutoExport: setAutoExportEnabled, onOpenDesktopPro: () => setDesktopProOpen(true),
          onNavigate: navigateTo, onOpenDesktopApp: () => setDesktopProOpen(true),
          onSelectLocale: handleSelectLanguage}}>
          <Outlet />
        </StudioContext.Provider>
      </main>

      {/* Quiet Offline Indicator when browser loses connectivity */}
      {!isOnline && (
        <div
          role="status"
          className="fixed bottom-4 start-4 z-40 inline-flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-900 shadow-lg"
        >
          <WifiOff className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
          {chrome.offlineBanner}
        </div>
      )}

      {/* Clean Light Editorial Footer (100% Crawlable Internal Links) */}
      <footer className="border-t border-slate-200 bg-slate-50/80 py-10 px-4 text-xs text-slate-600">
        <div className="mx-auto max-w-6xl space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8">
            <div className="sm:col-span-2 lg:col-span-3 space-y-2.5">
              <Link
                to={getPathForRoute('studio')}
                className="inline-flex items-center gap-2 font-display text-base font-extrabold text-slate-900 hover:text-teal-700 transition-colors"
              >
                <img
                  src="/icon.svg"
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  className="h-6 w-6 rounded-md"
                />
                <span dir="ltr">keep-voice.com</span>
              </Link>
              <p className="text-xs text-slate-600 leading-relaxed max-w-xs">
                {t(chrome.footer.brandBlurb)}
              </p>
              <p className="text-[11px] text-slate-500 pt-1 leading-relaxed">
                {chrome.footer.operatedByPrefix}{' '}
                <a
                  href={chrome.footer.operatedByUrl}
                  target="_blank"
                  rel="noopener"
                  className="font-semibold text-slate-700 hover:text-teal-700 transition-colors"
                >
                  {chrome.footer.operatedByLinkLabel}
                </a>
              </p>
            </div>

            <div className="lg:col-span-3 space-y-2.5">
              <p className="font-semibold text-slate-900">{chrome.footer.colUseCases}</p>
              <ul className="space-y-2">
                {USE_CASE_ORDER.map((id) => (
                  <li key={id}>
                    <Link
                      to={getPathForRoute(id)}
                      className="text-slate-600 hover:text-teal-700 transition-colors"
                    >
                      {chrome.useCases[id].label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-2 space-y-2.5">
              <p className="font-semibold text-slate-900">{chrome.footer.colApps}</p>
              <ul className="space-y-2">
                <li>
                  <Link
                    to={getPathForRoute('keep-voice')}
                    className="text-slate-600 hover:text-teal-700 transition-colors"
                  >
                    {chrome.footer.guideLinkLabel}
                  </Link>
                </li>
                <li>
                  <Link
                    to={getPathForRoute(chrome.navVoiceCleanupRoute)}
                    className="text-slate-600 hover:text-teal-700 transition-colors"
                  >
                    {t(chrome.footer.voiceCleanupLinkLabel)}
                  </Link>
                </li>
                <li>
                  <Link
                    to={getPathForRoute('mac')}
                    className="text-slate-600 hover:text-teal-700 transition-colors"
                  >
                    {t(chrome.footer.macLinkLabel)}
                  </Link>
                </li>
                <li>
                  <Link
                    to={getPathForRoute('windows')}
                    className="text-slate-600 hover:text-teal-700 transition-colors"
                  >
                    {t(chrome.footer.windowsLinkLabel)}
                  </Link>
                </li>
                <li>
                  <Link
                    to={getPathForRoute('extension')}
                    className="text-slate-600 hover:text-teal-700 transition-colors"
                  >
                    {t(chrome.footer.extensionLinkLabel)}
                  </Link>
                </li>
                <li>
                  <Link
                    to={getPathForRoute('support')}
                    className="text-slate-600 hover:text-teal-700 transition-colors"
                  >
                    {chrome.footer.supportLabel}
                  </Link>
                </li>
                <li>
                  <a
                    href={downloadConfig.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-600 hover:text-teal-700 transition-colors"
                  >
                    {chrome.footer.sourceCodeLabel}
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setDesktopProOpen(true)}
                    className="font-semibold text-teal-700 hover:text-teal-800 underline underline-offset-2 text-start"
                  >
                    {chrome.footer.downloadLinkLabel}
                  </button>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-2 space-y-2.5">
              <p className="font-semibold text-slate-900">{chrome.footer.colLanguages}</p>
              <ul className="grid grid-cols-2 gap-x-2 gap-y-2">
                {LOCALE_REGISTRY.map((item) => (
                  <li key={item.locale}>
                    <Link
                      to={getPathForRoute(item.route)}
                      hrefLang={item.locale}
                      dir={item.dir}
                      lang={item.locale}
                      onClick={() => handleSelectLanguage(item.locale)}
                      className={`transition-colors ${
                        effectiveLocale === item.locale
                          ? 'font-semibold text-teal-800'
                          : 'text-slate-600 hover:text-teal-700'
                      }`}
                    >
                      {item.nativeName}
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="pt-1 space-y-2">
                <a
                  href="mailto:support@keep-voice.com"
                  dir="ltr"
                  className="block text-teal-700 hover:text-teal-800 underline underline-offset-2"
                >
                  support@keep-voice.com
                </a>
                <ShareButton locale={effectiveLocale} route={activeRoute} variant="footer" />
              </div>
            </div>

            <div className="lg:col-span-2 space-y-2.5">
              <p className="font-semibold text-slate-900">{chrome.footer.colLegal}</p>
              <ul className="space-y-2">
                <li>
                  <Link
                    to={getPathForRoute('terms')}
                    className="text-slate-600 hover:text-teal-700 transition-colors"
                  >
                    {chrome.footer.termsLabel}
                  </Link>
                </li>
                <li>
                  <Link
                    to={getPathForRoute('privacy')}
                    className="text-slate-600 hover:text-teal-700 transition-colors"
                  >
                    {chrome.footer.privacyLabel}
                  </Link>
                </li>
                <li>
                  <Link
                    to={getPathForRoute('imprint')}
                    className="text-slate-600 hover:text-teal-700 transition-colors"
                  >
                    {chrome.footer.imprintLabel}
                  </Link>
                </li>
                <li>
                  <Link
                    to={getPathForRoute('licenses')}
                    className="text-slate-600 hover:text-teal-700 transition-colors"
                  >
                    {chrome.footer.licensesLabel}
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="space-y-1">
              <p className="font-semibold text-slate-900">
                {t(EXTENSION_COPY_BY_LOCALE[effectiveLocale].heroBanner.footerHeading)}
              </p>
              <Link
                to={getPathForRoute('extension')}
                className="text-teal-700 hover:text-teal-800 underline underline-offset-2"
              >
                {t(EXTENSION_COPY_BY_LOCALE[effectiveLocale].heroBanner.learnMoreLabel)}
              </Link>
            </div>
            <ExtensionStoreBadges locale={effectiveLocale} size="sm" tone="dark" />
          </div>

          <div className="border-t border-slate-200 pt-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-slate-500">
            <span>{t(chrome.footer.copyrightLine)}</span>
            <span>{t(chrome.footer.updatedMetaLine)}</span>
          </div>
        </div>
      </footer>

      <ClientOnly>
        <Suspense fallback={null}>
          {desktopProOpen && (
            <DesktopProModal
              open={desktopProOpen}
              onClose={() => setDesktopProOpen(false)}
              locale={effectiveLocale}
              onSelectLocale={handleSelectLanguage}
            />
          )}
        </Suspense>
      </ClientOnly>
    </div>
  );
}
