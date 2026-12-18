# Release & Change Log (`keep-voice.com`)

## v1.0.0 — Clean Public Open-Source Release Baseline (2026-12-17)

- **Repository & Licensing Foundation:** Prepared `aznamarketing-prod/keep-voice-com` as a clean single-source-of-truth `GPL-3.0-or-later` open-source repository with root `LICENSE`, root `NOTICE` (GNU GPLv3 Section 7(e) trademark notice), `THIRD_PARTY_NOTICES.md`, `CONTRIBUTING.md` (DCO 1.1), and `SECURITY.md`.
- **Single Toolchain & CI Hardening:** Standardized local verification, Cloudflare Pages builds, and GitHub Actions onto Bun `1.4.5` (`bun.lock`) + Node.js `22`; added read-only `pull_request` CI (`ci.yml`) running tests, license compliance audit, production SSR build, and DCO `Signed-off-by` verification (with `dependabot[bot]` and owner exemptions); protected CI/licensing configs with `.github/CODEOWNERS`; and isolated R2 release publishing behind the protected `release` GitHub Environment paired with `v*` release tags.
- **Localized Web App & Source Visibility:** Added a localized Source Code (GitHub) link across all 10 supported web locales (`en`, `de`, `fr`, `ar`, `ur`, `fa`, `bn`, `ms`, `id`, `tr`) in the shared site footer, aligned macOS distribution wording cleanly, and linked root `NOTICE` from `/licenses`.
