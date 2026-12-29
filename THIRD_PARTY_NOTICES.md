# Open-Source License & Third-Party Notices — keep-voice.com

## 1. Keep Voice Application License

Keep Voice (`keep-voice.com` Browser Studio and Mac & Windows Desktop App) is free, open-source software licensed under the **GNU General Public License v3.0 or later (`GPL-3.0-or-later`)**.

- Full license text: `LICENSE` in the repository root and https://www.gnu.org/licenses/gpl-3.0.html
- Additional terms & trademark exclusion (GPLv3 §7(e)): `NOTICE` in the repository root (`keep-voice.com`, `Keep Voice`, and `AZNA Marketing` trademarks are excluded from the code license)
- Source repository: https://github.com/aznamarketing-prod/keep-voice-com
- All media processing runs 100% locally on the user's device. There are no license keys, no trials, no feature gates, no accounts, and no telemetry.
- **Distribution Note:** Because `GPL-3.0-or-later` is incompatible with Apple App Store DRM terms, Keep Voice for macOS is distributed directly via `.dmg` installers and Homebrew Cask rather than the Mac App Store.

## 2. FFmpeg, Linked Audio Libraries & Patent Notice

- **FFmpeg** — Compliant LGPLv2.1+ or GPLv3-compatible builds (`--disable-nonfree` enforced on every release; non-free codecs such as `libfdk_aac` are strictly forbidden).
  - Homepage: https://ffmpeg.org
  - Current macOS & Windows desktop releases build/bundle LGPLv2.1 FFmpeg (`--disable-gpl --disable-nonfree --disable-version3`) and ship `ffmpeg` and `ffprobe` as standalone, user-replaceable executables inside the app's `bin/` directory (`KEEP_VOICE_FFMPEG_PATH` override supported).
  - Under Keep Voice's `GPL-3.0-or-later` posture, future compliant GPLv3 FFmpeg builds (`--enable-gpl --enable-version3`, zero `--enable-nonfree`) are also permitted provided exact `-buildconf` output and matching source archives are published alongside the release.
  - **Corresponding Source Code:** Matching FFmpeg source tarballs and build metadata are mirrored at https://downloads.keep-voice.com/sources/ and available on request via `support@keep-voice.com`.
  - **Software License vs. Codec Patent Distinction:** Open-source copyright licenses (GPL/LGPL) grant copyright permissions for software redistribution, which are legally separate from third-party codec patents (such as H.264/AVC or AAC). Browser and Desktop defaults preserve original video streams untouched via stream copy (`-c:v copy`) wherever possible.
- **libmp3lame (LAME)** — GNU Lesser General Public License v2+ (LGPLv2+) — https://lame.sourceforge.io/
- **libopus** — 3-Clause BSD License — https://opus-codec.org/license/
- **libvorbis & libogg** — 3-Clause BSD License — https://xiph.org/licenses/bsd/
- **Browser WebAssembly Core (`@ffmpeg/core`)**: Corresponding source code and license notices for the hosted browser WebAssembly core are available at https://downloads.keep-voice.com/sources/ and https://github.com/ffmpegwasm/ffmpeg.wasm.
- **Browser AAC Fallback Encoder (`@mediabunny/aac-encoder` v1.66.8)**: Wrapper licensed under Mozilla Public License 2.0 (`MPL-2.0`); its WebAssembly worker compiles **unmodified FFmpeg (`n9.1-dev`, commit `60a2818f76dcd1fee3155b1791304af104a0fc1b`)** with only `libavcodec` and the native `aac` encoder enabled (`--disable-all --disable-everything --disable-autodetect --enable-avcodec --enable-encoder=aac`, zero GPL, zero version3, zero `libfdk_aac`) under **GNU LGPL v2.1 or later (`LGPL-2.1-or-later`)**. Self-hosted worker bundle (`mediabunny-aac-encoder.worker.js`) is served from `'self'`, and the matching FFmpeg `60a2818f76dc` source tarball is mirrored at https://downloads.keep-voice.com/sources/ffmpeg-60a2818f76dc.tar.gz.

## 3. Optional Neural Models & Pretrained Weight Assets

Keep Voice enforces a strict **commercial-safe, open-source-compatible model policy**:

- **Zero `NonCommercial` (`CC-BY-NC`) Checkpoints:** Pretrained weights licensed under `CC-BY-NC`, `CC-BY-NC-SA`, or any non-commercial restriction are **strictly rejected** and never bundled or downloaded by Keep Voice (even for a free, donation-supported app).
- **Separate Runtime Data Asset Rule:** Openly licensed pretrained weights such as **Deezer Spleeter 2-Stems** (MIT License, reshaped `T = 128` INT8 ONNX via `k2-fsa/sherpa-onnx` Apache-2.0 tooling), **Bandit v2** (Apache-2.0 inference code + `CC BY-SA 4.0` weights), **Silero VAD v6.3** (MIT), **DPDFNet2** (Apache-2.0), or **DeepFilterNet** (MIT / Apache-2.0) are loaded strictly as independent runtime data assets (verified by SHA-256 on user-initiated download) with their own attribution files and are never relicensed as `GPL-3.0-or-later` application code.
- **No Bundled PyTorch:** Desktop installers use lightweight `onnxruntime` / NumPy DSP and never bundle multi-gigabyte PyTorch wheels.

## 4. ONNX Runtime & Deezer Spleeter 2-Stems

- **ONNX Runtime / onnxruntime-web** — MIT License
  - Copyright (c) Microsoft Corporation
  - https://github.com/microsoft/onnxruntime/blob/main/LICENSE
- **Deezer Spleeter (2-Stems `vocals` + `accompaniment` weights, reshaped `T = 128` INT8 ONNX via `k2-fsa/sherpa-onnx`)** — MIT License
  - Copyright (c) 2019 Deezer S.A.
  - https://github.com/deezer/spleeter/blob/master/LICENSE

## 5. NumPy & Bundled Scientific Libraries

- **NumPy** — 3-Clause BSD License — https://numpy.org/doc/stable/license.html
- **Bundled libraries referenced in NumPy's `LICENSE.txt`**:
  - **OpenBLAS** — 3-Clause BSD License
  - **Reference LAPACK** — 3-Clause BSD License
  - **Runtime wheel components** (zlib, libgcc/libgfortran runtime libraries under the GCC Runtime Library Exception) as listed in the bundled NumPy `LICENSE.txt`.

## 6. Python Runtime, Tcl/Tk & Desktop GUI / Packaging Stack

- **Python 3.11** — Python Software Foundation License Version 2 (PSF-2.0) — https://docs.python.org/3/license.html
- **Tcl / Tk** — Tcl/Tk BSD-Style License — https://www.tcl-lang.org/software/tcltk/license.html
- **PyInstaller** — GNU General Public License v2 with the PyInstaller Bootloader Exception — https://pyinstaller.org/en/stable/license.html
- **CustomTkinter** — MIT License — https://github.com/TomSchimansky/CustomTkinter/blob/master/LICENSE
- **tkinterdnd2** — MIT License (with underlying tkdnd Tcl extension) — https://github.com/Eliav2/tkinterdnd2

## 7. Web Frontend, Container Remuxing & Self-Hosted Typography

- **React, TanStack Router / Start, Vite, Tailwind CSS** — MIT License
- **Mediabunny (`mediabunny` v1.66.8)** — Mozilla Public License 2.0 (`MPL-2.0`) — https://mediabunny.dev / https://www.mozilla.org/en-US/MPL/2.0/
- **Lucide Icons** — ISC License — https://lucide.dev/license
- **Plus Jakarta Sans, DM Sans, JetBrains Mono, Noto Sans Arabic, and Noto Sans Bengali** (self-hosted via `@fontsource-variable/*`) — SIL Open Font License 1.1 (OFL-1.1) — https://scripts.sil.org/OFL

## Contact

For corresponding source requests or attribution inquiries, email `support@keep-voice.com`.
