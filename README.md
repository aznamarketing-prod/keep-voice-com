# Keep Voice (`keep-voice.com`)

**100% local, on-device speech cleanup & background music removal** — directly in your browser or with the standalone Mac & Windows Desktop App.

Keep Voice reduces background music and steady ambient noise while keeping spoken dialogue and original video frames intact, without uploading a single byte to any server.

- **License:** [`GPL-3.0-or-later`](LICENSE) (see [`NOTICE`](NOTICE) for GNU GPLv3 Section 7(e) trademark exclusions and [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) for third-party & FFmpeg notices)
- **Live Web App:** https://keep-voice.com
- **Security Policy:** [`SECURITY.md`](SECURITY.md)
- **Contributing & DCO:** [`CONTRIBUTING.md`](CONTRIBUTING.md)

---

## Core Architecture & Privacy Guarantees

- **Zero Cloud Uploads:** All demuxing, stem separation, DSP noise cleanup, and muxing run strictly on your device via WebAssembly (`FFmpeg` + `onnxruntime-web`), Web Workers, Web Audio, or native desktop binaries (`FFmpeg` + `NumPy`).
- **Stream-Copy Video Preservation:** Original video streams are preserved untouched via `-c:v copy` wherever possible, without server transcoding or watermarks.
- **No Accounts, No Keys, No Telemetry:** Free and open source with zero license keys, zero feature gates, and zero third-party analytics or payment scripts.
- **Self-Hosted Web Stack:** Built with TanStack Start, React 19, Vite, Tailwind CSS v4, and self-hosted `@fontsource-variable/*` fonts with zero requests to Google Fonts.
- **Ten Supported Web Locales:** English, German, Arabic (RTL), French, Urdu (RTL), Persian (RTL), Bengali, Malay, Indonesian, and Turkish. Native-speaker proofreading pull requests for non-English translations are always welcome.

---

## Local Development & Verification

This repository uses **Bun (`1.4.5`)** with a single lockfile (`bun.lock`) and **Node.js `22`**. Keep CI, local verification, and Cloudflare Pages aligned on this toolchain.

```sh
# 1. Install dependencies from bun.lock
bun install

# 2. Start local dev server
bun run dev

# 3. Run unit, localization, SEO, and security-bounds tests
bun run test

# 4. Run GPL-3.0-or-later, Mediabunny, and FFmpeg compliance audit
node scripts/audit-licenses.mjs

# 5. Build production SSR & client bundle
bun run build
```

---

## Desktop Installers & Verification (`Mac & Windows`)

Standalone desktop builds are distributed directly from https://downloads.keep-voice.com rather than app stores (GPLv3 is incompatible with Mac App Store DRM terms; macOS builds are currently ad-hoc signed, not Apple-notarized):

- **macOS (`.dmg`, Apple Silicon & Intel):** `KeepVoice-Mac.dmg`
- **Windows 10/11 (`.exe`):** `KeepVoice-Windows.exe`
- **Checksums:** `https://downloads.keep-voice.com/SHA256SUMS.txt`
- **Corresponding FFmpeg Source Archives:** `https://downloads.keep-voice.com/sources/`

Verify downloaded installers cleanly:

```sh
# macOS / Linux
shasum -a 256 KeepVoice-Mac.dmg

# Windows PowerShell
Get-FileHash .\KeepVoice-Windows.exe -Algorithm SHA256
```

---

## License, Trademarks & Notices

- **Software Source Code:** Licensed under **GNU General Public License v3.0 or later (`GPL-3.0-or-later`)**. See [`LICENSE`](LICENSE).
- **Trademarks & Brand Identity (GPLv3 §7(e)):** Under Section 7(e) of GNU GPLv3, no license is granted to use `"keep-voice.com"`, `"Keep Voice"`, `"AZNA Marketing"`, or official Keep Voice brand icons in modified distributions in a way that implies official endorsement. See [`NOTICE`](NOTICE).
- **FFmpeg & Third-Party Components:** Desktop builds currently bundle standalone, user-replaceable LGPL FFmpeg binaries (`--disable-gpl --disable-nonfree`), and Browser fallback AAC encoding compiles unmodified LGPL-2.1-or-later FFmpeg (`60a2818f76dc`). See [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) and [`https://keep-voice.com/licenses`](https://keep-voice.com/licenses).
