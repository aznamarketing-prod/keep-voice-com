# Contributing to Keep Voice (`keep-voice.com`)

Keep Voice is free, open-source, local-first speech cleanup software licensed under the **GNU General Public License v3.0 or later (`GPL-3.0-or-later`)**.

## Developer Certificate of Origin (DCO)

By submitting a pull request, patch, or issue contribution, you certify that your contribution adheres to the [Developer Certificate of Origin (DCO 1.1)](https://developercertificate.org/) — meaning you authored the contribution or have the right to submit it under `GPL-3.0-or-later`.

Sign off all commits using `git commit -s` (`Signed-off-by: Your Name <you@users.noreply.github.com>`). Pull-request CI checks commit sign-offs automatically for contributor PRs (exempting `dependabot[bot]` and maintainer commits merged with owner sign-off).

## Licensing, Brand & Asset Policy

- **Application Code (`GPL-3.0-or-later`):** All new application code must be compatible with `GPL-3.0-or-later`. Dependencies licensed under `GPL-2.0-only` (without "or later") are rejected automatically by `scripts/audit-licenses.mjs`.
- **Trademarks (GPLv3 §7(e)):** Official trademarks and logos (`keep-voice.com`, `Keep Voice`, `AZNA Marketing`) are excluded under GNU GPLv3 Section 7(e); see [`NOTICE`](NOTICE).
- **FFmpeg Compliance:** Compliant LGPLv2.1+ or GPLv3-compatible FFmpeg configurations are permitted only with matching source archives and `-buildconf` records published alongside releases. Flags such as `--enable-nonfree` or non-free codecs (e.g., `libfdk_aac`) are strictly forbidden.
- **Neural Models & Pretrained Weights:**
  - `NonCommercial` (`CC-BY-NC`, `CC-BY-NC-SA`, or equivalent) checkpoints are **strictly rejected**.
  - Permitted weights under separate licenses such as `CC BY-SA 4.0` (e.g., Bandit v2) are loaded strictly as **independent runtime data assets** downloaded on user action and verified by SHA-256 — never statically embedded into application source or relicensed as `GPL-3.0-or-later` code.
  - PyTorch must **never** be bundled into PyInstaller desktop installers; use ONNX Runtime (`onnxruntime`) or NumPy DSP instead.
- **Desktop Distribution Note:** Because `GPL-3.0-or-later` conflicts with Apple App Store DRM terms, Keep Voice for macOS is distributed directly via `.dmg` installers and Homebrew Cask rather than the Mac App Store (macOS `.dmg` builds are currently ad-hoc signed, not yet Apple-notarized).
- **Privacy Invariant:** Media processing must remain 100% local on the user's device. Pull requests introducing cloud uploads, analytics trackers, user accounts, external font CDNs, or auto-updaters will not be merged.
- **Localization Reviews:** Native-speaker proofreading improvements across the 9 non-English web locales (`de`, `fr`, `ar`, `ur`, `fa`, `bn`, `ms`, `id`, `tr`) are especially welcome; keep all 10 dictionaries and CSS logical properties (`ps-*`, `text-start`) intact.

## Running Verification Locally (Bun + Node 22)

```bash
bun install --no-save
bun run test
node scripts/audit-licenses.mjs
bun run build
```
