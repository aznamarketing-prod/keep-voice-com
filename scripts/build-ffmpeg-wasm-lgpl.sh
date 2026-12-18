#!/usr/bin/env bash
# Reproducible LGPLv2.1 FFmpeg.wasm Core Builder for keep-voice.com (Wave 4 / PR 0C-browser)
#
# Builds a strict LGPLv2.1-only FFmpeg WebAssembly core (single-threaded, compatible with
# @ffmpeg/ffmpeg 0.12.x without COOP/COEP headers), zero GPL/nonfree codecs (--disable-gpl
# --disable-nonfree --disable-version3), and emits versioned filenames so the previous core URL
# can remain hosted on Cloudflare R2 as a rollback during staged rollout:
#   dist-wasm/ffmpeg-core-lgpl-v1.js
#   dist-wasm/ffmpeg-core-lgpl-v1.wasm
#   dist-wasm/ffmpeg-core-lgpl-v1.sha256
#   dist-wasm/ffmpeg-7.1.1.tar.xz
#
# Prerequisites:
#   - Emscripten SDK (emcc / emconfigure / emmake) active in PATH (recommended: emsdk 3.1.40+), OR
#     run inside `docker run --rm -v "$PWD:/src" -w /src emscripten/emsdk:3.1.40 bash scripts/build-ffmpeg-wasm-lgpl.sh`
#   - curl, tar, make, pkg-config, git
set -euo pipefail

CORE_VERSION="${CORE_VERSION:-lgpl-v1}"
FFMPEG_VERSION="${FFMPEG_VERSION:-7.1.1}"
LAME_VERSION="${LAME_VERSION:-3.100}"
OPUS_VERSION="${OPUS_VERSION:-1.5.2}"
OGG_VERSION="${OGG_VERSION:-1.3.5}"
VORBIS_VERSION="${VORBIS_VERSION:-1.3.7}"
FFMPEG_WASM_REPO="${FFMPEG_WASM_REPO:-https://github.com/ffmpegwasm/ffmpeg.wasm.git}"
FFMPEG_WASM_REF="${FFMPEG_WASM_REF:-v0.12.10}"

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
WORK_DIR="${WORK_DIR:-$ROOT_DIR/.tmp-wasm-lgpl-build}"
PREFIX="$WORK_DIR/prefix"
OUT_DIR="${OUT_DIR:-$ROOT_DIR/dist-wasm}"
NPROC="$(nproc 2>/dev/null || sysctl -n hw.ncpu 2>/dev/null || echo 4)"

if ! command -v emcc >/dev/null 2>&1; then
  echo "ERROR: emcc not found in PATH. Activate emsdk or run via emscripten/emsdk Docker image." >&2
  exit 1
fi

mkdir -p "$WORK_DIR" "$PREFIX/lib/pkgconfig" "$OUT_DIR"
export PKG_CONFIG_PATH="$PREFIX/lib/pkgconfig"
export EM_PKG_CONFIG_PATH="$PREFIX/lib/pkgconfig"
export CFLAGS="-O3 -I$PREFIX/include"
export LDFLAGS="-L$PREFIX/lib"

FFMPEG_SHA256="733984395e0dbbe5c046abda2dc49a5544e7e0e1e2366bba849222ae9e3a03b1"
LAME_SHA256="ddfe36cab873794038ae2c1210557ad34857a4b6bdc515785d1da9e175b1da1e"
OPUS_SHA256="65c1d2f78b9f2fb20082c38cbe47c951ad5839345876e46941612ee87f9a7ce1"
OGG_SHA256="0eb4b4b9420a0f51db142ba3f9c64b333f826532dc0f48c6410ae51f4799b664"
VORBIS_SHA256="0e982409a9c3fc82ee06e08205b1355e5c6aa4c36bca58146ef399621b0ce5ab"

verify_sha256() {
  local file="$1"
  local expected="$2"
  local actual
  if command -v sha256sum >/dev/null 2>&1; then
    actual="$(sha256sum "$file" | awk '{print $1}')"
  else
    actual="$(shasum -a 256 "$file" | awk '{print $1}')"
  fi
  if [ "$actual" != "$expected" ]; then
    echo "ERROR: SHA-256 mismatch for $file (expected $expected, got $actual)." >&2
    exit 1
  fi
}

echo "==> Building LGPLv2.1 FFmpeg.wasm core ($CORE_VERSION, FFmpeg $FFMPEG_VERSION)"

# 1. Download & verify matching FFmpeg source archive (also archived for LGPLv2.1 Section 6 distribution)
FFMPEG_TARBALL="$WORK_DIR/ffmpeg-${FFMPEG_VERSION}.tar.xz"
if [ ! -f "$FFMPEG_TARBALL" ]; then
  curl -fL "https://ffmpeg.org/releases/ffmpeg-${FFMPEG_VERSION}.tar.xz" -o "$FFMPEG_TARBALL"
fi
verify_sha256 "$FFMPEG_TARBALL" "$FFMPEG_SHA256"
cp "$FFMPEG_TARBALL" "$OUT_DIR/ffmpeg-${FFMPEG_VERSION}.tar.xz"

# 2. Build LGPL / BSD audio codec libraries (libmp3lame, libopus, libogg, libvorbis)
build_autotools_dep() {
  local name="$1"
  local url="$2"
  local dir="$3"
  local expected_sha="$4"
  shift 4
  if [ -f "$WORK_DIR/.done-$name" ]; then
    echo "    [skip] $name already built"
    return
  fi
  echo "==> Building $name..."
  local archive="$WORK_DIR/$(basename "$url")"
  [ -f "$archive" ] || curl -fL "$url" -o "$archive"
  verify_sha256 "$archive" "$expected_sha"
  rm -rf "$WORK_DIR/$dir"
  tar -xf "$archive" -C "$WORK_DIR"
  (
    cd "$WORK_DIR/$dir"
    emconfigure ./configure --prefix="$PREFIX" --host=x86-none-linux --disable-shared --enable-static "$@"
    emmake make -j"$NPROC"
    emmake make install
  )
  touch "$WORK_DIR/.done-$name"
}

build_autotools_dep "lame" \
  "https://downloads.sourceforge.net/project/lame/lame/${LAME_VERSION}/lame-${LAME_VERSION}.tar.gz" \
  "lame-${LAME_VERSION}" \
  "$LAME_SHA256" \
  --disable-frontend --disable-gtktest --disable-decoder

build_autotools_dep "opus" \
  "https://downloads.xiph.org/releases/opus/opus-${OPUS_VERSION}.tar.gz" \
  "opus-${OPUS_VERSION}" \
  "$OPUS_SHA256" \
  --disable-doc --disable-extra-programs --disable-rtcd --disable-intrinsics

build_autotools_dep "ogg" \
  "https://downloads.xiph.org/releases/ogg/libogg-${OGG_VERSION}.tar.gz" \
  "libogg-${OGG_VERSION}" \
  "$OGG_SHA256"

build_autotools_dep "vorbis" \
  "https://downloads.xiph.org/releases/vorbis/libvorbis-${VORBIS_VERSION}.tar.gz" \
  "libvorbis-${VORBIS_VERSION}" \
  "$VORBIS_SHA256" \
  --disable-oggtest

# 3. Configure and build FFmpeg with strict LGPLv2.1-only flags and full input codec coverage
# Covers: mp4/aac, mov/pcm, mkv/opus, webm/vorbis, avi/mp3, ac3, eac3, flac, alac
rm -rf "$WORK_DIR/ffmpeg-${FFMPEG_VERSION}"
tar -xf "$FFMPEG_TARBALL" -C "$WORK_DIR"

(
  cd "$WORK_DIR/ffmpeg-${FFMPEG_VERSION}"
  emconfigure ./configure \
    --prefix="$PREFIX" \
    --target-os=none \
    --arch=x86_32 \
    --enable-cross-compile \
    --disable-x86asm \
    --disable-inline-asm \
    --disable-stripping \
    --disable-programs \
    --disable-doc \
    --disable-debug \
    --disable-runtime-cpudetect \
    --disable-autodetect \
    --disable-pthreads \
    --disable-w32threads \
    --disable-os2threads \
    --disable-network \
    --disable-gpl \
    --disable-nonfree \
    --disable-version3 \
    --disable-encoders \
    --enable-encoder=aac,pcm_s16le,pcm_f32le,libmp3lame,libopus,libvorbis,flac \
    --enable-libmp3lame \
    --enable-libopus \
    --enable-libvorbis \
    --enable-demuxers \
    --enable-decoders \
    --enable-parsers \
    --enable-bsf=aac_adtstoasc,h264_mp4toannexb,hevc_mp4toannexb \
    --enable-muxer=mp4,mov,matroska,webm,wav,mp3,ogg,flac,ipod \
    --enable-filter=aresample,aformat,anull,volume,channelmap,pan \
    --nm=emnm \
    --ar=emar \
    --ranlib=emranlib \
    --cc=emcc \
    --cxx=em++ \
    --objcc=emcc \
    --dep-cc=emcc \
    --extra-cflags="-O3 -I$PREFIX/include" \
    --extra-ldflags="-L$PREFIX/lib"

  # Hard compliance gate on generated config.h BEFORE compiling
  if grep -Eq '#define CONFIG_GPL 1|#define CONFIG_NONFREE 1|#define CONFIG_GPLV3 1|#define CONFIG_LIBX264 1|#define CONFIG_LIBX265 1|#define CONFIG_LIBFDK_AAC 1' config.h; then
    echo "COMPLIANCE ERROR: GPL or nonfree feature enabled in FFmpeg config.h!" >&2
    grep -E 'CONFIG_(GPL|NONFREE|LIBX264|LIBX265|LIBFDK)' config.h >&2
    exit 1
  fi

  emmake make -j"$NPROC"
  emmake make install
)

# 4. Link @ffmpeg/core-compatible WASM wrapper from upstream ffmpeg.wasm bind sources
if [ ! -d "$WORK_DIR/ffmpeg.wasm" ]; then
  git clone --depth 1 --branch "$FFMPEG_WASM_REF" "$FFMPEG_WASM_REPO" "$WORK_DIR/ffmpeg.wasm"
fi

BIND_SRC="$WORK_DIR/ffmpeg.wasm/src/bind/ffmpeg"
if [ ! -d "$BIND_SRC" ]; then
  echo "ERROR: Expected @ffmpeg/core bind sources at $BIND_SRC" >&2
  exit 1
fi

echo "==> Linking versioned WASM module: ffmpeg-core-${CORE_VERSION}.{js,wasm}"
em++ -O3 \
  -I"$PREFIX/include" \
  -I"$WORK_DIR/ffmpeg-${FFMPEG_VERSION}" \
  -I"$WORK_DIR/ffmpeg-${FFMPEG_VERSION}/fftools" \
  -L"$PREFIX/lib" \
  "$BIND_SRC"/*.cpp \
  "$WORK_DIR/ffmpeg-${FFMPEG_VERSION}/fftools"/ffmpeg*.c \
  "$WORK_DIR/ffmpeg-${FFMPEG_VERSION}/fftools"/cmdutils.c \
  "$WORK_DIR/ffmpeg-${FFMPEG_VERSION}/fftools"/opt_common.c \
  -lavfilter -lavformat -lavcodec -lswresample -lswscale -lavutil \
  -lmp3lame -lopus -lvorbisenc -lvorbis -logg \
  -s MODULARIZE=1 \
  -s EXPORT_NAME=createFFmpegCore \
  -s EXPORT_ES6=1 \
  -s USE_ES6_IMPORT_META=0 \
  -s INITIAL_MEMORY=33554432 \
  -s ALLOW_MEMORY_GROWTH=1 \
  -s MAXIMUM_MEMORY=2147483648 \
  -s EXPORTED_RUNTIME_METHODS='["FS","WORKERFS","callMain","stringToUTF8","UTF8ToString"]' \
  -lworkerfs.js \
  -o "$OUT_DIR/ffmpeg-core-${CORE_VERSION}.js"

# 5. Post-link symbol & string audit: zero GPL encoder symbols in emitted JS/WASM
if strings "$OUT_DIR/ffmpeg-core-${CORE_VERSION}.wasm" | grep -Eqi 'libx264|libx265|libfdk_aac|--enable-gpl|--enable-nonfree'; then
  echo "COMPLIANCE ERROR: GPL or nonfree reference found inside ffmpeg-core-${CORE_VERSION}.wasm!" >&2
  exit 1
fi

(
  cd "$OUT_DIR"
  sha256sum "ffmpeg-core-${CORE_VERSION}.js" "ffmpeg-core-${CORE_VERSION}.wasm" "ffmpeg-${FFMPEG_VERSION}.tar.xz" > "ffmpeg-core-${CORE_VERSION}.sha256"
)

echo "==> SUCCESS: LGPLv2.1 FFmpeg.wasm core built at:"
ls -lh "$OUT_DIR/ffmpeg-core-${CORE_VERSION}.js" "$OUT_DIR/ffmpeg-core-${CORE_VERSION}.wasm" "$OUT_DIR/ffmpeg-${FFMPEG_VERSION}.tar.xz"
echo ""
echo "Next steps:"
echo "  1. Run codec matrix verification: node scripts/verify-wasm-codec-matrix.mjs"
echo "  2. Upload dist-wasm/ffmpeg-core-${CORE_VERSION}.{js,wasm} to R2 engines/ (keep legacy ffmpeg-core.{js,wasm} as short rollback)"
echo "  3. Upload dist-wasm/ffmpeg-${FFMPEG_VERSION}.tar.xz to R2 sources/"
echo "  4. Enable via VITE_FFMPEG_CORE_VERSION=${CORE_VERSION} plus VITE_FFMPEG_CORE_JS_SHA256 & VITE_FFMPEG_CORE_WASM_SHA256 from ffmpeg-core-${CORE_VERSION}.sha256 once codec matrix passes."
