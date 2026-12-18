# Developer & AI Agent Guidelines

## Architecture & Technology Stack
- **Framework:** TanStack Start v1 (React 19) + Nitro + `@lovable.dev/vite-tanstack-config` with Vite. Keep `vite.config.ts` intact and do NOT add an Express or Node HTTP server (`server.ts`) or hardcode `--port 3000` in `package.json`.
- **Routing:** File-based routing strictly under `src/routes/`.
  - Keep `SiteLayout` as the owner of shared navigation, header, and footer chrome.
  - Content dictionaries and page configs belong in `src/content/`, never `src/routes/`.
  - Never install or import `react-router-dom`, `BrowserRouter`, or an `App.tsx` switcher.
- **Styling & Self-Hosted Typography:** Tailwind CSS v4 configured via `src/styles.css`. All fonts must remain strictly self-hosted via `@fontsource-variable/*` packages (bundled in Workbox precache `woff2`). Never add links to `fonts.googleapis.com` or external font CDNs.
- **Localization & RTL:** All 10 supported web locales (`en`, `de`, `fr`, `ar`, `ur`, `fa`, `bn`, `ms`, `id`, `tr`) must keep complete dictionaries and use CSS logical properties (`ps-*`, `pe-*`, `ms-*`, `me-*`, `text-start`, `inset-inline-*`) instead of physical directional classes.
- **SEO Parity:** `public/sitemap.xml` must stay byte-for-byte in sync with `generateSitemapXml()` in `src/seo/routeSeo.ts`.
- **PWA Offline Worker:** Offline service workers register only through `src/lib/pwa.ts` using `vite-plugin-pwa` with `NetworkFirst` HTML caching.

## Audio Processing, Memory & Privacy Constraints
- All audio extraction, stem separation, and DSP must run 100% client-side in the browser (Web Workers, WebAssembly FFmpeg / ONNX Runtime Web, Web Audio API) or in the standalone desktop app.
- Load FFmpeg/ONNX processing only from browser user interactions; never upload user audio, video, filenames, or imported `.onnx` models to any server.
- Keep export history and optional local models device-local in `localStorage`, OPFS, and `IndexedDB`.
- **Planner Memory Invariants:** Memory constants (`AUDIO_ENGINE_BYTES` in `src/audio/videoPlanner.ts`) must mirror allocations in `separateVocalsDsp` and update in the same commit; single-pass blocking must compare engine peak against engine budget only.
- **Desktop Packaging & Config:** Desktop installer/repo/support URLs come strictly from `src/desktop/downloadConfig.ts` (`VITE_*` overrides), and desktop export paths must be validated by `src/desktop/exportPlan.ts` before any write.

## Licensing & Release Compliance (`GPL-3.0-or-later`)
- Keep root `LICENSE` (GNU GPL v3 verbatim), `NOTICE` (GNU GPLv3 Section 7(e) trademark exclusion), and `THIRD_PARTY_NOTICES.md` aligned with `scripts/audit-licenses.mjs`.
- Desktop installers currently ship standalone user-replaceable LGPL FFmpeg (`bin/ffmpeg`, zero `--enable-nonfree`, zero `libfdk_aac`, zero bundled PyTorch); tagged release builds publish `SHA256SUMS.txt` and corresponding FFmpeg source archives via `.github/workflows/build-and-publish-r2.yml` gated behind the `release` GitHub Environment.

## Unified Toolchain & PR Workflow
- **Single Package Manager & Lockfile:** Use **Bun (`1.4.5`)** with `bun.lock` and **Node.js `22`**:
  ```bash
  bun install --no-save
  bun run test
  node scripts/audit-licenses.mjs
  bun run build
  ```
- **Single Source of Truth:** Push feature branches and open pull requests directly against `aznamarketing-prod/keep-voice-com` (`main` is protected). Include `Signed-off-by` (`git commit -s`) for DCO 1.1 compliance.
- **Changelog Hygiene:** Record notable public release or architecture changes cleanly in `AI_STUDIO_CHANGELOG.md` without exposing credentials, tokens, or unshipped internal drafts.
