/**
 * Generates the keep-voice.com Desktop Studio codebase (lightweight ground-up native engine),
 * clean top-level Mac/Windows executables, pure-Python branded icon & DMG artwork generator,
 * and lightweight standalone .dmg / .exe builders (~50 MB, zero PyTorch/Demucs bloat).
 *
 * Engine highlights:
 * - Vectorized multi-core NumPy spectral vocal isolation (matching the proven smooth web studio)
 * - Balanced (keep computer smooth) vs Max Power (full CPU speed) modes
 * - Strictly monotonic progress + EMA-smoothed time remaining (never jumps back and forth)
 * - Native Mac/Windows drag-and-drop (tkinterdnd2), sequential batch queue, smart output naming
 */

import { buildZipArchive, type ZipEntryInput } from './zipBuilder.ts';

export interface DesktopBundleFile {
  id:
    | 'mac'
    | 'win'
    | 'dmg_builder'
    | 'exe_builder'
    | 'app'
    | 'icons'
    | 'reqs'
    | 'gh_workflow'
    | 'readme';
  path: string;
  label: string;
  platform: 'all' | 'mac' | 'windows';
  executable?: boolean;
  content: string;
}

export const MAKE_ICONS_PY = `#!/usr/bin/env python3
"""
Pure-Python stdlib generator for keep-voice.com app icons (.png, .ico, .iconset)
and the macOS .dmg installer window backdrop (dmg_background.png).
Zero third-party dependencies required.
"""

from __future__ import annotations

import math
import struct
import subprocess
import sys
import zlib
from pathlib import Path


def _clamp(v: float, lo: float = 0.0, hi: float = 1.0) -> float:
    return lo if v < lo else (hi if v > hi else v)


def _smoothstep(edge0: float, edge1: float, x: float) -> float:
    t = _clamp((x - edge0) / (edge1 - edge0))
    return t * t * (3.0 - 2.0 * t)


def _sdf_rounded_box(px: float, py: float, cx: float, cy: float, hw: float, hh: float, r: float) -> float:
    qx = abs(px - cx) - (hw - r)
    qy = abs(py - cy) - (hh - r)
    outside = math.hypot(max(qx, 0.0), max(qy, 0.0))
    inside = min(max(qx, qy), 0.0)
    return outside + inside - r


def _sdf_segment(px: float, py: float, ax: float, ay: float, bx: float, by: float) -> float:
    pax, pay = px - ax, py - ay
    bax, bay = bx - ax, by - ay
    denom = bax * bax + bay * bay
    h = _clamp((pax * bax + pay * bay) / denom) if denom > 0 else 0.0
    return math.hypot(pax - bax * h, pay - bay * h)


def _blend(dst: tuple[float, float, float, float], src: tuple[float, float, float, float]) -> tuple[float, float, float, float]:
    sr, sg, sb, sa = src
    dr, dg, db, da = dst
    out_a = sa + da * (1.0 - sa)
    if out_a <= 1e-6:
        return (0.0, 0.0, 0.0, 0.0)
    out_r = (sr * sa + dr * da * (1.0 - sa)) / out_a
    out_g = (sg * sa + dg * da * (1.0 - sa)) / out_a
    out_b = (sb * sa + db * da * (1.0 - sa)) / out_a
    return (out_r, out_g, out_b, out_a)


def _write_png(path: Path, width: int, height: int, rgba_bytes: bytes) -> None:
    def chunk(tag: bytes, data: bytes) -> bytes:
        crc = zlib.crc32(tag + data) & 0xFFFFFFFF
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", crc)

    raw = bytearray()
    stride = width * 4
    for y in range(height):
        raw.append(0)
        start = y * stride
        raw.extend(rgba_bytes[start : start + stride])

    ihdr = struct.pack(">IIBBBBB", width, height, 8, 6, 0, 0, 0)
    png = (
        b"\\x89PNG\\r\\n\\x1a\\n"
        + chunk(b"IHDR", ihdr)
        + chunk(b"IDAT", zlib.compress(bytes(raw), level=6))
        + chunk(b"IEND", b"")
    )
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(png)


def render_app_icon_rgba(size: int, maskable: bool = False) -> bytes:
    """Render sleek slate-navy rounded tile with muted music bars & glowing Studio Teal vocal waveform."""
    out = bytearray(size * size * 4)
    scale = 512.0 / float(size)
    bars_muted = [
        (104.0, 256.0, 12.0, 30.0, 12.0, 0.44),
        (148.0, 256.0, 12.0, 60.0, 12.0, 0.54),
        (364.0, 256.0, 12.0, 60.0, 12.0, 0.54),
        (408.0, 256.0, 12.0, 30.0, 12.0, 0.44),
    ]
    bars_voice = [
        (198.0, 256.0, 14.0, 100.0, 14.0),
        (256.0, 256.0, 14.0, 146.0, 14.0),
        (314.0, 256.0, 14.0, 100.0, 14.0),
    ]
    aa = max(1.2, scale * 1.15)

    for y in range(size):
        py = (y + 0.5) * scale
        row_off = y * size * 4
        for x in range(size):
            px = (x + 0.5) * scale

            if maskable:
                tile_a = 1.0
            else:
                d_tile = _sdf_rounded_box(px, py, 256.0, 256.0, 248.0, 248.0, 112.0)
                tile_a = 1.0 - _smoothstep(-aa, aa, d_tile)

            if tile_a <= 0.002:
                continue

            grad = _clamp((px + py) / 1024.0)
            br = (24.0 * (1.0 - grad) + 12.0 * grad) / 255.0
            bg = (34.0 * (1.0 - grad) + 18.0 * grad) / 255.0
            bb = (48.0 * (1.0 - grad) + 28.0 * grad) / 255.0
            col = (br, bg, bb, tile_a)

            d_rim = abs(_sdf_rounded_box(px, py, 256.0, 256.0, 224.0, 224.0, 92.0)) - 1.8
            rim_a = (1.0 - _smoothstep(-aa, aa, d_rim)) * (0.36 * (1.0 - grad) + 0.09) * tile_a
            if rim_a > 0.002:
                col = _blend(col, (20.0 / 255.0, 184.0 / 255.0, 166.0 / 255.0, rim_a))

            dist_c = math.hypot(px - 256.0, py - 256.0)
            if dist_c < 185.0:
                glow = (1.0 - dist_c / 185.0) ** 2 * 0.16 * tile_a
                col = _blend(col, (20.0 / 255.0, 184.0 / 255.0, 166.0 / 255.0, glow))

            for cx, cy, hw, hh, r, alpha in bars_muted:
                d = _sdf_rounded_box(px, py, cx, cy, hw, hh, r)
                a = (1.0 - _smoothstep(-aa, aa, d)) * alpha * tile_a
                if a > 0.002:
                    col = _blend(col, (100.0 / 255.0, 116.0 / 255.0, 139.0 / 255.0, a))

            d_slash = _sdf_segment(px, py, 94.0, 346.0, 162.0, 166.0) - 4.0
            slash_a = (1.0 - _smoothstep(-aa, aa, d_slash)) * 0.28 * tile_a
            if slash_a > 0.002:
                col = _blend(col, (148.0 / 255.0, 163.0 / 255.0, 184.0 / 255.0, slash_a))

            for cx, cy, hw, hh, r in bars_voice:
                d = _sdf_rounded_box(px, py, cx, cy, hw, hh, r)
                a = (1.0 - _smoothstep(-aa, aa, d)) * tile_a
                if a > 0.002:
                    vg = _clamp((py - 110.0) / 292.0)
                    vr = (94.0 * (1.0 - vg) + 13.0 * vg) / 255.0
                    vgr = (234.0 * (1.0 - vg) + 148.0 * vg) / 255.0
                    vb = (212.0 * (1.0 - vg) + 136.0 * vg) / 255.0
                    col = _blend(col, (vr, vgr, vb, a))

            idx = row_off + x * 4
            out[idx] = int(_clamp(col[0]) * 255.0 + 0.5)
            out[idx + 1] = int(_clamp(col[1]) * 255.0 + 0.5)
            out[idx + 2] = int(_clamp(col[2]) * 255.0 + 0.5)
            out[idx + 3] = int(_clamp(col[3]) * 255.0 + 0.5)

    return bytes(out)


def render_dmg_background_rgba(width: int = 660, height: int = 400) -> bytes:
    """Render sleek slate-navy macOS DMG installer backdrop with drop slots & Studio Teal arrow."""
    out = bytearray(width * height * 4)
    aa = 1.25
    for y in range(height):
        py = y + 0.5
        row_off = y * width * 4
        for x in range(width):
            px = x + 0.5
            gy = py / height
            r = (18.0 * (1.0 - gy) + 11.0 * gy) / 255.0
            g = (25.0 * (1.0 - gy) + 16.0 * gy) / 255.0
            b = (42.0 * (1.0 - gy) + 27.0 * gy) / 255.0
            col = (r, g, b, 1.0)

            if py < 3.0:
                col = _blend(col, (20.0 / 255.0, 184.0 / 255.0, 166.0 / 255.0, 0.65))

            for cx in (180.0, 480.0):
                d_well = _sdf_rounded_box(px, py, cx, 195.0, 74.0, 74.0, 22.0)
                if d_well < 2.0:
                    fill_a = (1.0 - _smoothstep(-aa, aa, d_well)) * 0.045
                    if fill_a > 0.001:
                        col = _blend(col, (1.0, 1.0, 1.0, fill_a))
                    ring_a = (1.0 - _smoothstep(-aa, aa, abs(d_well) - 1.0)) * 0.14
                    if ring_a > 0.001:
                        col = _blend(col, (148.0 / 255.0, 163.0 / 255.0, 184.0 / 255.0, ring_a))

            for i in range(9):
                bx = 274.0 + i * 14.0
                bh = 5.0 + (1.0 - abs(i - 4) / 4.5) * 14.0
                d_bar = _sdf_rounded_box(px, py, bx, 336.0, 2.2, bh, 2.2)
                ba = (1.0 - _smoothstep(-aa, aa, d_bar)) * (0.50 if 3 <= i <= 5 else 0.18)
                if ba > 0.002:
                    col = _blend(col, (20.0 / 255.0, 184.0 / 255.0, 166.0 / 255.0, ba))

            d_shaft = _sdf_segment(px, py, 286.0, 195.0, 368.0, 195.0) - 3.2
            d_head1 = _sdf_segment(px, py, 348.0, 175.0, 370.0, 195.0) - 3.2
            d_head2 = _sdf_segment(px, py, 348.0, 215.0, 370.0, 195.0) - 3.2
            d_arrow = min(d_shaft, d_head1, d_head2)
            arrow_a = 1.0 - _smoothstep(-aa, aa, d_arrow)
            if arrow_a > 0.002:
                col = _blend(col, (20.0 / 255.0, 184.0 / 255.0, 166.0 / 255.0, arrow_a * 0.94))

            idx = row_off + x * 4
            out[idx] = int(_clamp(col[0]) * 255.0 + 0.5)
            out[idx + 1] = int(_clamp(col[1]) * 255.0 + 0.5)
            out[idx + 2] = int(_clamp(col[2]) * 255.0 + 0.5)
            out[idx + 3] = 255
    return bytes(out)


def write_ico_from_png(png_bytes: bytes, ico_path: Path) -> None:
    header = struct.pack("<HHH", 0, 1, 1)
    entry = struct.pack("<BBBBHHII", 0, 0, 0, 0, 1, 32, len(png_bytes), 22)
    ico_path.parent.mkdir(parents=True, exist_ok=True)
    ico_path.write_bytes(header + entry + png_bytes)


def generate_all_assets(out_dir: Path, build_icns: bool = True) -> None:
    out_dir.mkdir(parents=True, exist_ok=True)

    png_256_path = out_dir / "app_icon.png"
    _write_png(png_256_path, 256, 256, render_app_icon_rgba(256))
    write_ico_from_png(png_256_path.read_bytes(), out_dir / "app_icon.ico")

    _write_png(out_dir / "dmg_background.png", 660, 400, render_dmg_background_rgba(660, 400))

    if build_icns and sys.platform == "darwin":
        iconset = out_dir / "app_icon.iconset"
        iconset.mkdir(parents=True, exist_ok=True)
        cache: dict[int, bytes] = {}
        for name, px in (
            ("icon_16x16.png", 16),
            ("icon_16x16@2x.png", 32),
            ("icon_32x32.png", 32),
            ("icon_32x32@2x.png", 64),
            ("icon_128x128.png", 128),
            ("icon_128x128@2x.png", 256),
            ("icon_256x256.png", 256),
            ("icon_256x256@2x.png", 512),
            ("icon_512x512.png", 512),
        ):
            if px not in cache:
                cache[px] = render_app_icon_rgba(px)
            _write_png(iconset / name, px, px, cache[px])
        subprocess.run(
            ["iconutil", "-c", "icns", str(iconset), "-o", str(out_dir / "app_icon.icns")],
            check=False,
        )


if __name__ == "__main__":
    target = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parent / "icons"
    generate_all_assets(target)
`;

export const VOCALPURE_DESKTOP_PY = `#!/usr/bin/env python3
"""
keep-voice.com Desktop — Fast Offline Video Music Remover (Mac & Windows)
Ground-up lightweight native engine powered by multi-core vectorized NumPy spectral
vocal isolation + lossless FFmpeg video remuxing (zero PyTorch/Demucs bloat,
zero model downloads, zero A/V drift).

Features:
- Balanced vs Max Power CPU modes
- Strictly monotonic progress + smooth gliding time estimates (never jumps back)
- Native Mac & Windows drag-and-drop (single files, batches, folders)
- Action-first flow + sequential multi-video queue
- Collapsible Advanced Settings with smart output naming & optional order numbering
"""

from __future__ import annotations

import ctypes
import hashlib
import json
import math
import os
import platform
import re
import shutil
import stat
import subprocess
import sys
import tempfile
import threading
import time
import tkinter as tk
import wave
import webbrowser
from concurrent.futures import ThreadPoolExecutor, as_completed
from dataclasses import dataclass
from pathlib import Path
from tkinter import filedialog
from urllib.parse import unquote, urlsplit


def _harden_windows_dll_search_order() -> None:
    """Keep app dir and System32 searchable while excluding cwd and PATH."""
    if sys.platform != "win32":
        return
    try:
        kernel32 = ctypes.WinDLL("kernel32", winmode=0x00000800)  # type: ignore[attr-defined]
        kernel32.SetDefaultDllDirectories(0x00001000)  # LOAD_LIBRARY_SEARCH_DEFAULT_DIRS
        kernel32.SetDllDirectoryW("")
    except Exception:
        pass


_harden_windows_dll_search_order()

import customtkinter as ctk
import numpy as np

try:
    from tkinterdnd2 import DND_FILES, TkinterDnD

    class _BaseCTk(ctk.CTk, TkinterDnD.DnDWrapper):
        def __init__(self, *args, **kwargs) -> None:
            super().__init__(*args, **kwargs)
            self.TkdndVersion = TkinterDnD._require(self)

    HAS_DND = True
except Exception:
    _BaseCTk = ctk.CTk  # type: ignore[misc, assignment]
    DND_FILES = None
    HAS_DND = False

APP_NAME = "keep-voice.com"
APP_VERSION = "1.1.0"
DOWNLOAD_PAGE_URL = (
    "https://keep-voice.com/mac"
    if sys.platform == "darwin"
    else ("https://keep-voice.com/windows" if sys.platform == "win32" else "https://keep-voice.com/")
)
SUPPORT_PAGE_URL = "https://keep-voice.com/support"
LICENSES_PAGE_URL = "https://keep-voice.com/licenses"
PREVIEW_LIMIT_SECONDS = 15
MAX_QUEUE_ITEMS = 2000
MAX_VISIBLE_QUEUE_ROWS = 100
MAX_CONFIG_FILE_BYTES = 64 * 1024
PLAYLIST_SNIFF_BYTES = 4096
DEFAULT_EXPORT_SUBFOLDER = "Keep Voice Cleaned"
CONFIG_DIR = Path.home() / ".keep-voice"

CHUNK_DURATION_SEC = 24.0
CHUNK_OVERLAP_SEC = 1.5
TARGET_SAMPLE_RATE = 44100

# Frozen time-in-seconds DSP window constants (invariant to chunk length and sample rate;
# exact match to 44.1 kHz / 512-sample hop baseline: 8, 96, 30, 4, 16, 96 STFT frames).
FLOOR_BLOCK_SECONDS = 8.0 * 512.0 / 44100.0
FLOOR_HALF_WINDOW_SECONDS = 96.0 * 512.0 / 44100.0
MOD_HALF_WINDOW_SECONDS = 30.0 * 512.0 / 44100.0
VAD_LOOKAHEAD_SECONDS = 4.0 * 512.0 / 44100.0
VAD_HANGOVER_SECONDS = 16.0 * 512.0 / 44100.0
MIN_FULL_WINDOW_SECONDS = 96.0 * 512.0 / 44100.0
PRESCAN_BATCH_FRAMES = 512

SUPPORTED_MEDIA_EXTS = {
    ".mp4",
    ".mov",
    ".mkv",
    ".avi",
    ".webm",
    ".m4v",
    ".wav",
    ".mp3",
    ".m4a",
    ".flac",
    ".aac",
}

AUDIO_ONLY_EXTS = {".wav", ".mp3", ".m4a", ".flac", ".aac"}

VOICE_STYLE_OPTIONS = {
    "Maximum Music Removal": "max",
    "Keep Natural Voice Tone": "natural",
}

POWER_MODE_OPTIONS = {
    "Balanced (Keep computer smooth)": "balanced",
    "Max Power (Fastest speed)": "max",
}

NAMING_STYLE_OPTIONS = {
    "Original name + _no_music": "suffix_no_music",
    "Original name (clean)": "suffix_clean",
    "Original name only": "original_only",
    "Custom name": "custom_base",
}

ORDER_STYLE_OPTIONS = {
    "None": "none",
    "01_ at start (best for sorting)": "prefix_padded",
    "1 - at start": "prefix_dash",
    "Part 1 at end": "suffix_part",
}

PREFS_PATH = Path.home() / ".keepvoice_prefs.json"

DESKTOP_UI_LANGUAGES: list[tuple[str, str]] = [
    ("en", "English"),
    ("de", "Deutsch"),
    ("fr", "Français"),
    ("ms", "Bahasa Melayu"),
    ("id", "Bahasa Indonesia"),
    ("tr", "Türkçe"),
]
DESKTOP_LANG_LABEL_TO_CODE: dict[str, str] = {label: code for code, label in DESKTOP_UI_LANGUAGES}
DESKTOP_LANG_CODE_TO_LABEL: dict[str, str] = {code: label for code, label in DESKTOP_UI_LANGUAGES}

DESKTOP_TRANSLATIONS: dict[str, dict[str, str]] = {
    "en": {
        "window_title": "keep-voice.com — Free & Open-Source Offline Video Music Remover",
        "header_subtitle": "  ·  Free & Open Source (GPL-3.0-or-later)  ·  100% Offline",
        "support_btn": "Support (Ko-fi)",
        "picker_title": "Choose Language — keep-voice.com",
        "picker_heading": "Choose your desktop app language",
        "picker_sub": "Works 100% offline. You can change languages anytime from the top header.",
        "picker_btn": "Continue",
        "drop_title": "Drop videos or a folder here to remove music",
        "drop_hint_dnd": "Drag and drop files or an entire folder here, or use Add Files / Add Folder below.",
        "drop_hint_nodnd": "Choose files or a folder (MP4, MOV, MKV, WEBM, MP3, WAV) to clean in sorted order.",
        "add_files_btn": "Add Files...",
        "add_folder_btn": "Add Folder...",
        "stop_btn": "Stop",
        "cleaning_btn": "Cleaning...",
        "remove_music_single": "Remove Music",
        "remove_music_multi": "Remove Music ({count} Files)",
        "single_sub_tpl": "{size}  ·  Length {dur}  ·  Drop more files or a folder anytime",
        "multi_count_tpl": "{count} files queued in sorted order",
        "multi_sub_tpl": "{size} total{dur_part}  ·  Runs sequentially one after another",
        "save_location_lbl": "Save Location",
        "badge_default": "· Default",
        "badge_custom": "· Custom",
        "change_btn": "Change",
        "reset_to_tpl": "↺ Reset to {short}",
        "save_hint_default": "Cleaned files save here automatically. Folder batches mirror subfolders inside <Folder> - cleaned.",
        "default_folder_tpl": "Default folder: {path}",
        "queue_hdr_tpl": "Queue ({count} {noun} · {dur} total)",
        "video_singular": "video",
        "video_plural": "videos",
        "clear_all_btn": "Clear All",
        "status_waiting": "Waiting",
        "status_cleaning": "Cleaning",
        "status_saved": "Saved",
        "status_error": "Error",
        "status_stopped": "Stopped",
        "waiting_video": "Waiting for a video",
        "ready_tpl": "Ready — click Remove Music to clean {count} {noun}",
        "file_singular": "file",
        "file_plural": "files",
        "preparing": "Preparing...",
        "estimating_time": "Estimating time...",
        "stopping": "Stopping...",
        "stopped": "Stopped",
        "could_not_finish": "Could not finish",
        "step1": "1. Read Sound",
        "step2": "2. Remove Music",
        "step3": "3. Save Video",
        "prog_reading": "Reading sound...",
        "prog_removing": "Removing background music...",
        "prog_saving": "Saving clean file...",
        "file_of_tpl": "File {idx} of {total} · ",
        "done_single_tpl": "Done — Saved {name}",
        "done_all_tpl": "Done — Saved all {count} clean files",
        "done_partial_tpl": "Finished {saved} of {total} files ({skipped} skipped)",
        "saved_to_tpl": "Saved to: {path}",
        "play_clean_btn": "Play Clean File",
        "open_folder_btn": "Open Save Folder",
        "footer_meta": "v{ver} · 100% offline · Original files are never modified.",
        "licenses_btn": "Licenses",
        "latest_version_btn": "Get latest version",
        "details_btn": "Details",
        "hide_btn": "Hide",
        "settings_title": "Settings",
        "voice_style_lbl": "Voice Style",
        "voice_opt_max": "Maximum Music Removal",
        "voice_opt_natural": "Keep Natural Voice Tone",
        "speed_power_lbl": "Speed & Power",
        "power_opt_balanced": "Balanced (Keep computer smooth)",
        "power_opt_max": "Max Power (Fastest speed)",
        "hint_balanced": "Uses half your computer's speed so other apps stay smooth.",
        "hint_max": "Uses full computer power for maximum speed on long videos and batches.",
        "adv_closed": "Advanced Settings (Output Naming & Order)  ▸",
        "adv_open": "Advanced Settings (Output Naming & Order)  ▾",
        "naming_lbl": "Output File Naming",
        "naming_no_music": "Original name + _no_music",
        "naming_clean": "Original name (clean)",
        "naming_orig": "Original name only",
        "naming_custom": "Custom name",
        "base_name_lbl": "Base Name",
        "order_lbl": "Order Numbering (Optional)",
        "order_none": "None",
        "order_padded": "01_ at start (best for sorting)",
        "order_dash": "1 - at start",
        "order_part": "Part 1 at end",
        "start_num_lbl": "Start numbering at",
        "preview_tpl": "Preview: {name}",
        "oss_title": "Free & Open Source · GPL-3.0-or-later",
        "oss_body": "Long videos and folder batches run unrestricted offline with zero keys, zero uploads, and zero telemetry.",
        "quick_test_btn": "15-Second Quick Test",
        "network_path_blocked_title": "Network Path Blocked",
        "network_path_blocked_body": "Network-share and remote paths are blocked in offline mode. Copy the files to a local drive and try again.",
    },
    "de": {
        "window_title": "keep-voice.com — Kostenloser Offline-Musikentferner für Videos",
        "header_subtitle": "  ·  Kostenlos & Open Source (GPL-3.0-or-later)  ·  100 % Offline",
        "support_btn": "Unterstützen (Ko-fi)",
        "picker_title": "Sprache wählen — keep-voice.com",
        "picker_heading": "Sprache der Desktop-App wählen",
        "picker_sub": "Arbeitet 100 % offline. Sie können die Sprache jederzeit oben rechts wechseln.",
        "picker_btn": "Weiter",
        "drop_title": "Videos oder einen Ordner hier ablegen, um Musik zu entfernen",
        "drop_hint_dnd": "Dateien oder ganze Ordner hierher ziehen – oder Dateien / Ordner hinzufügen wählen.",
        "drop_hint_nodnd": "Dateien oder Ordner (MP4, MOV, MKV, WEBM, MP3, WAV) zur sortierten Bereinigung wählen.",
        "add_files_btn": "Dateien wählen...",
        "add_folder_btn": "Ordner wählen...",
        "stop_btn": "Stopp",
        "cleaning_btn": "Bereinige...",
        "remove_music_single": "Musik entfernen",
        "remove_music_multi": "Musik entfernen ({count} Dateien)",
        "single_sub_tpl": "{size}  ·  Dauer {dur}  ·  Weitere Dateien oder Ordner jederzeit ablegen",
        "multi_count_tpl": "{count} Dateien in sortierter Reihenfolge",
        "multi_sub_tpl": "{size} gesamt{dur_part}  ·  Läuft nacheinander durch",
        "save_location_lbl": "Speicherort",
        "badge_default": "· Standard",
        "badge_custom": "· Eigener Ordner",
        "change_btn": "Ändern",
        "reset_to_tpl": "↺ Zurück auf {short}",
        "save_hint_default": "Bereinigte Dateien werden hier gespeichert. Ordner-Stapel spiegeln Unterordner unter <Ordner> - cleaned.",
        "default_folder_tpl": "Standardordner: {path}",
        "queue_hdr_tpl": "Warteschlange ({count} {noun} · {dur} gesamt)",
        "video_singular": "Video",
        "video_plural": "Videos",
        "clear_all_btn": "Alle leeren",
        "status_waiting": "Wartet",
        "status_cleaning": "Läuft",
        "status_saved": "Gespeichert",
        "status_error": "Fehler",
        "status_stopped": "Gestoppt",
        "waiting_video": "Warte auf ein Video",
        "ready_tpl": "Bereit — auf Musik entfernen klicken ({count} {noun})",
        "file_singular": "Datei",
        "file_plural": "Dateien",
        "preparing": "Vorbereiten...",
        "estimating_time": "Restzeit wird geschätzt...",
        "stopping": "Wird gestoppt...",
        "stopped": "Gestoppt",
        "could_not_finish": "Konnte nicht abgeschlossen werden",
        "step1": "1. Ton lesen",
        "step2": "2. Musik entfernen",
        "step3": "3. Video speichern",
        "prog_reading": "Tonspur wird gelesen...",
        "prog_removing": "Hintergrundmusik wird entfernt...",
        "prog_saving": "Saubere Datei wird gespeichert...",
        "file_of_tpl": "Datei {idx} von {total} · ",
        "done_single_tpl": "Fertig — Gespeichert: {name}",
        "done_all_tpl": "Fertig — Alle {count} sauberen Dateien gespeichert",
        "done_partial_tpl": "{saved} von {total} Dateien fertig ({skipped} übersprungen)",
        "saved_to_tpl": "Gespeichert unter: {path}",
        "play_clean_btn": "Datei abspielen",
        "open_folder_btn": "Speicherordner öffnen",
        "footer_meta": "v{ver} · 100 % offline · Originale bleiben unverändert.",
        "licenses_btn": "Lizenzen",
        "latest_version_btn": "Neueste Version",
        "details_btn": "Details",
        "hide_btn": "Ausblenden",
        "settings_title": "Einstellungen",
        "voice_style_lbl": "Stimmprofil",
        "voice_opt_max": "Maximale Musikentfernung",
        "voice_opt_natural": "Natürlichen Stimmklang behalten",
        "speed_power_lbl": "Tempo & Leistung",
        "power_opt_balanced": "Ausgewogen (System flüssig halten)",
        "power_opt_max": "Max Power (Maximales Tempo)",
        "hint_balanced": "Nutzt die halbe CPU-Leistung, damit andere Apps flüssig bleiben.",
        "hint_max": "Nutzt volle CPU-Leistung für maximale Geschwindigkeit bei langen Videos.",
        "adv_closed": "Erweiterte Einstellungen (Benennung & Reihenfolge)  ▸",
        "adv_open": "Erweiterte Einstellungen (Benennung & Reihenfolge)  ▾",
        "naming_lbl": "Ausgabedateiname",
        "naming_no_music": "Originalname + _no_music",
        "naming_clean": "Originalname (clean)",
        "naming_orig": "Nur Originalname",
        "naming_custom": "Eigener Basisname",
        "base_name_lbl": "Basisname",
        "order_lbl": "Nummerierung (Optional)",
        "order_none": "Keine",
        "order_padded": "01_ am Anfang (ideal zum Sortieren)",
        "order_dash": "1 - am Anfang",
        "order_part": "Teil 1 am Ende",
        "start_num_lbl": "Startnummer",
        "preview_tpl": "Vorschau: {name}",
        "oss_title": "Kostenlos & Open Source · GPL-3.0-or-later",
        "oss_body": "Lange Videos und Ordner-Stapel laufen uneingeschränkt offline ohne Schlüssel, Uploads oder Telemetrie.",
        "quick_test_btn": "15-Sekunden-Schnelltest",
        "network_path_blocked_title": "Netzwerkpfad blockiert",
        "network_path_blocked_body": "Netzwerkfreigaben und entfernte Pfade sind im Offline-Modus blockiert. Bitte kopieren Sie die Dateien auf ein lokales Laufwerk.",
    },
    "fr": {
        "window_title": "keep-voice.com — Suppresseur de musique hors ligne (Open Source)",
        "header_subtitle": "  ·  Gratuit & Open Source (GPL-3.0-or-later)  ·  100 % Hors ligne",
        "support_btn": "Soutenir (Ko-fi)",
        "picker_title": "Choisir la langue — keep-voice.com",
        "picker_heading": "Choisissez la langue de l’application",
        "picker_sub": "100 % hors ligne. Vous pouvez changer de langue à tout moment dans l’en-tête.",
        "picker_btn": "Continuer",
        "drop_title": "Déposez des vidéos ou un dossier ici pour retirer la musique",
        "drop_hint_dnd": "Glissez-déposez des fichiers ou un dossier complet, ou utilisez Ajouter fichiers / dossier.",
        "drop_hint_nodnd": "Choisissez des fichiers ou un dossier (MP4, MOV, MKV, WEBM, MP3, WAV) à nettoyer.",
        "add_files_btn": "Ajouter fichiers...",
        "add_folder_btn": "Ajouter dossier...",
        "stop_btn": "Arrêter",
        "cleaning_btn": "Nettoyage...",
        "remove_music_single": "Retirer la musique",
        "remove_music_multi": "Retirer la musique ({count} fichiers)",
        "single_sub_tpl": "{size}  ·  Durée {dur}  ·  Déposez d’autres fichiers à tout moment",
        "multi_count_tpl": "{count} fichiers en file ordonnée",
        "multi_sub_tpl": "{size} au total{dur_part}  ·  Traitement séquentiel l’un après l’autre",
        "save_location_lbl": "Dossier de sortie",
        "badge_default": "· Par défaut",
        "badge_custom": "· Personnalisé",
        "change_btn": "Changer",
        "reset_to_tpl": "↺ Rétablir {short}",
        "save_hint_default": "Les fichiers nettoyés sont enregistrés ici automatiquement (sous-dossiers dans <Dossier> - cleaned).",
        "default_folder_tpl": "Dossier par défaut : {path}",
        "queue_hdr_tpl": "File ({count} {noun} · {dur} au total)",
        "video_singular": "vidéo",
        "video_plural": "vidéos",
        "clear_all_btn": "Tout vider",
        "status_waiting": "En attente",
        "status_cleaning": "En cours",
        "status_saved": "Enregistré",
        "status_error": "Erreur",
        "status_stopped": "Arrêté",
        "waiting_video": "En attente d’une vidéo",
        "ready_tpl": "Prêt — cliquez sur Retirer la musique ({count} {noun})",
        "file_singular": "fichier",
        "file_plural": "fichiers",
        "preparing": "Préparation...",
        "estimating_time": "Estimation du temps...",
        "stopping": "Arrêt...",
        "stopped": "Arrêté",
        "could_not_finish": "Impossible de terminer",
        "step1": "1. Lecture son",
        "step2": "2. Retrait musique",
        "step3": "3. Enregistrement",
        "prog_reading": "Lecture de la piste audio...",
        "prog_removing": "Suppression de la musique...",
        "prog_saving": "Enregistrement du fichier net...",
        "file_of_tpl": "Fichier {idx} sur {total} · ",
        "done_single_tpl": "Terminé — {name} enregistré",
        "done_all_tpl": "Terminé — {count} fichiers enregistrés",
        "done_partial_tpl": "{saved} sur {total} fichiers traités ({skipped} ignorés)",
        "saved_to_tpl": "Enregistré dans : {path}",
        "play_clean_btn": "Lire le fichier net",
        "open_folder_btn": "Ouvrir le dossier",
        "footer_meta": "v{ver} · 100 % hors ligne · Les originaux restent intacts.",
        "licenses_btn": "Licences",
        "latest_version_btn": "Dernière version",
        "details_btn": "Détails",
        "hide_btn": "Masquer",
        "settings_title": "Paramètres",
        "voice_style_lbl": "Style vocal",
        "voice_opt_max": "Suppression maximale de la musique",
        "voice_opt_natural": "Préserver le timbre naturel de la voix",
        "speed_power_lbl": "Vitesse & puissance",
        "power_opt_balanced": "Équilibré (PC fluide)",
        "power_opt_max": "Puissance max (Vitesse maximale)",
        "hint_balanced": "Utilise la moitié du processeur pour garder les autres apps fluides.",
        "hint_max": "Utilise toute la puissance CPU pour les longues vidéos et lots.",
        "adv_closed": "Options avancées (Nommage & ordre)  ▸",
        "adv_open": "Options avancées (Nommage & ordre)  ▾",
        "naming_lbl": "Nom des fichiers de sortie",
        "naming_no_music": "Nom d’origine + _no_music",
        "naming_clean": "Nom d’origine (clean)",
        "naming_orig": "Nom d’origine uniquement",
        "naming_custom": "Nom personnalisé",
        "base_name_lbl": "Nom de base",
        "order_lbl": "Numérotation (Optionnelle)",
        "order_none": "Aucune",
        "order_padded": "01_ au début (idéal pour trier)",
        "order_dash": "1 - au début",
        "order_part": "Part 1 à la fin",
        "start_num_lbl": "Commencer à",
        "preview_tpl": "Aperçu : {name}",
        "oss_title": "Gratuit & Open Source · GPL-3.0-or-later",
        "oss_body": "Les longues vidéos et dossiers complets fonctionnent hors ligne sans clé ni télémétrie.",
        "quick_test_btn": "Test rapide 15 secondes",
        "network_path_blocked_title": "Chemin réseau bloqué",
        "network_path_blocked_body": "Les partages réseau et chemins distants sont bloqués en mode hors ligne. Copiez les fichiers sur un disque local.",
    },
    "ms": {
        "window_title": "keep-voice.com — Pembuang Muzik Video Luar Talian (Sumber Terbuka)",
        "header_subtitle": "  ·  Percuma & Sumber Terbuka (GPL-3.0-or-later)  ·  100% Luar Talian",
        "support_btn": "Sokong (Ko-fi)",
        "picker_title": "Pilih Bahasa — keep-voice.com",
        "picker_heading": "Pilih bahasa aplikasi desktop anda",
        "picker_sub": "Berfungsi 100% luar talian. Anda boleh tukar bahasa bila-bila masa di bahagian atas.",
        "picker_btn": "Teruskan",
        "drop_title": "Lepaskan video atau folder di sini untuk membuang muzik",
        "drop_hint_dnd": "Seret dan lepaskan fail atau keseluruhan folder di sini, atau klik Tambah Fail / Tambah Folder.",
        "drop_hint_nodnd": "Pilih fail atau folder (MP4, MOV, MKV, WEBM, MP3, WAV) untuk dibersihkan mengikut urutan.",
        "add_files_btn": "Tambah Fail...",
        "add_folder_btn": "Tambah Folder...",
        "stop_btn": "Henti",
        "cleaning_btn": "Membersihkan...",
        "remove_music_single": "Buang Muzik",
        "remove_music_multi": "Buang Muzik ({count} Fail)",
        "single_sub_tpl": "{size}  ·  Tempoh {dur}  ·  Lepaskan lagi fail atau folder bila-bila masa",
        "multi_count_tpl": "{count} fail dalam baris gilir teratur",
        "multi_sub_tpl": "{size} jumlah{dur_part}  ·  Dijalankan satu demi satu",
        "save_location_lbl": "Lokasi Simpan",
        "badge_default": "· Lalai",
        "badge_custom": "· Tersuai",
        "change_btn": "Tukar",
        "reset_to_tpl": "↺ Tetap Semula ke {short}",
        "save_hint_default": "Fail bersih disimpan di sini secara automatik (subfolder dalam <Folder> - cleaned).",
        "default_folder_tpl": "Folder lalai: {path}",
        "queue_hdr_tpl": "Baris Gilir ({count} {noun} · {dur} jumlah)",
        "video_singular": "video",
        "video_plural": "video",
        "clear_all_btn": "Kosongkan",
        "status_waiting": "Menunggu",
        "status_cleaning": "Membersihkan",
        "status_saved": "Disimpan",
        "status_error": "Ralat",
        "status_stopped": "Dihenti",
        "waiting_video": "Menunggu video",
        "ready_tpl": "Sedia — klik Buang Muzik untuk {count} {noun}",
        "file_singular": "fail",
        "file_plural": "fail",
        "preparing": "Menyediakan...",
        "estimating_time": "Mengira baki masa...",
        "stopping": "Menghentikan...",
        "stopped": "Dihentikan",
        "could_not_finish": "Tidak dapat disiapkan",
        "step1": "1. Baca Bunyi",
        "step2": "2. Buang Muzik",
        "step3": "3. Simpan Video",
        "prog_reading": "Membaca trek bunyi...",
        "prog_removing": "Membuang muzik latar...",
        "prog_saving": "Menyimpan fail bersih...",
        "file_of_tpl": "Fail {idx} daripada {total} · ",
        "done_single_tpl": "Selesai — {name} disimpan",
        "done_all_tpl": "Selesai — Semua {count} fail bersih disimpan",
        "done_partial_tpl": "Siap {saved} daripada {total} fail ({skipped} dilangkau)",
        "saved_to_tpl": "Disimpan ke: {path}",
        "play_clean_btn": "Main Fail Bersih",
        "open_folder_btn": "Buka Folder Simpan",
        "footer_meta": "v{ver} · 100% luar talian · Fail asal tidak diubah.",
        "licenses_btn": "Lesen",
        "latest_version_btn": "Versi terkini",
        "details_btn": "Butiran",
        "hide_btn": "Sembunyi",
        "settings_title": "Tetapan",
        "voice_style_lbl": "Gaya Suara",
        "voice_opt_max": "Pembuangan Muzik Maksimum",
        "voice_opt_natural": "Kekalkan Nada Suara Semula Jadi",
        "speed_power_lbl": "Kelajuan & Kuasa",
        "power_opt_balanced": "Seimbang (Komputer kekal lancar)",
        "power_opt_max": "Kuasa Maksimum (Paling pantas)",
        "hint_balanced": "Menggunakan separuh kuasa CPU supaya aplikasi lain kekal lancar.",
        "hint_max": "Menggunakan kuasa CPU penuh untuk video panjang dan kelompok besar.",
        "adv_closed": "Tetapan Lanjutan (Penamaan & Urutan)  ▸",
        "adv_open": "Tetapan Lanjutan (Penamaan & Urutan)  ▾",
        "naming_lbl": "Penamaan Fail Output",
        "naming_no_music": "Nama asal + _no_music",
        "naming_clean": "Nama asal (clean)",
        "naming_orig": "Nama asal sahaja",
        "naming_custom": "Nama tersuai",
        "base_name_lbl": "Nama Asas",
        "order_lbl": "Penomboran Urutan (Pilihan)",
        "order_none": "Tiada",
        "order_padded": "01_ di mula (terbaik untuk susunan)",
        "order_dash": "1 - di mula",
        "order_part": "Part 1 di hujung",
        "start_num_lbl": "Mula nombor pada",
        "preview_tpl": "Pratonton: {name}",
        "oss_title": "Percuma & Sumber Terbuka · GPL-3.0-or-later",
        "oss_body": "Video panjang dan kelompok folder berjalan tanpa had secara luar talian tanpa kunci lesen.",
        "quick_test_btn": "Ujian Pantas 15 Saat",
        "network_path_blocked_title": "Laluan Rangkaian Disekat",
        "network_path_blocked_body": "Perkongsian rangkaian dan laluan jauh disekat dalam mod luar talian. Salin fail ke pemacu setempat dan cuba lagi.",
    },
    "id": {
        "window_title": "keep-voice.com — Penghapus Musik Video Offline (Sumber Terbuka)",
        "header_subtitle": "  ·  Gratis & Sumber Terbuka (GPL-3.0-or-later)  ·  100% Offline",
        "support_btn": "Dukung (Ko-fi)",
        "picker_title": "Pilih Bahasa — keep-voice.com",
        "picker_heading": "Pilih bahasa aplikasi desktop Anda",
        "picker_sub": "Berjalan 100% offline. Anda bisa mengganti bahasa kapan saja dari bilah atas.",
        "picker_btn": "Lanjutkan",
        "drop_title": "Jatuhkan video atau folder di sini untuk menghapus musik",
        "drop_hint_dnd": "Seret dan jatuhkan file atau seluruh folder di sini, atau pakai Tambah File / Tambah Folder.",
        "drop_hint_nodnd": "Pilih file atau folder (MP4, MOV, MKV, WEBM, MP3, WAV) untuk dibersihkan berurutan.",
        "add_files_btn": "Tambah File...",
        "add_folder_btn": "Tambah Folder...",
        "stop_btn": "Berhenti",
        "cleaning_btn": "Membersihkan...",
        "remove_music_single": "Hapus Musik",
        "remove_music_multi": "Hapus Musik ({count} File)",
        "single_sub_tpl": "{size}  ·  Durasi {dur}  ·  Jatuhkan file atau folder lain kapan saja",
        "multi_count_tpl": "{count} file di antrean berurutan",
        "multi_sub_tpl": "Total {size}{dur_part}  ·  Diproses satu per satu secara berurutan",
        "save_location_lbl": "Lokasi Simpan",
        "badge_default": "· Bawaan",
        "badge_custom": "· Kustom",
        "change_btn": "Ubah",
        "reset_to_tpl": "↺ Kembali ke {short}",
        "save_hint_default": "File bersih disimpan otomatis di sini (subfolder folder di dalam <Folder> - cleaned).",
        "default_folder_tpl": "Folder bawaan: {path}",
        "queue_hdr_tpl": "Antrean ({count} {noun} · total {dur})",
        "video_singular": "video",
        "video_plural": "video",
        "clear_all_btn": "Bersihkan",
        "status_waiting": "Menunggu",
        "status_cleaning": "Memproses",
        "status_saved": "Tersimpan",
        "status_error": "Gagal",
        "status_stopped": "Dihentikan",
        "waiting_video": "Menunggu video",
        "ready_tpl": "Siap — klik Hapus Musik untuk {count} {noun}",
        "file_singular": "file",
        "file_plural": "file",
        "preparing": "Menyiapkan...",
        "estimating_time": "Menghitung sisa waktu...",
        "stopping": "Menghentikan...",
        "stopped": "Dihentikan",
        "could_not_finish": "Tidak dapat diselesaikan",
        "step1": "1. Baca Suara",
        "step2": "2. Hapus Musik",
        "step3": "3. Simpan Video",
        "prog_reading": "Membaca jalur audio...",
        "prog_removing": "Menghapus musik latar...",
        "prog_saving": "Menyimpan file bersih...",
        "file_of_tpl": "File {idx} dari {total} · ",
        "done_single_tpl": "Selesai — {name} tersimpan",
        "done_all_tpl": "Selesai — Semua {count} file bersih tersimpan",
        "done_partial_tpl": "Selesai {saved} dari {total} file ({skipped} dilewati)",
        "saved_to_tpl": "Disimpan ke: {path}",
        "play_clean_btn": "Putar File Bersih",
        "open_folder_btn": "Buka Folder Simpan",
        "footer_meta": "v{ver} · 100% offline · File asli tidak pernah diubah.",
        "licenses_btn": "Lisensi",
        "latest_version_btn": "Versi terbaru",
        "details_btn": "Detail",
        "hide_btn": "Sembunyikan",
        "settings_title": "Pengaturan",
        "voice_style_lbl": "Gaya Suara",
        "voice_opt_max": "Penghapusan Musik Maksimal",
        "voice_opt_natural": "Jaga Nada Suara Alami",
        "speed_power_lbl": "Kecepatan & Daya",
        "power_opt_balanced": "Seimbang (Komputer tetap lancar)",
        "power_opt_max": "Daya Penuh (Tercepat)",
        "hint_balanced": "Memakai separuh tenaga komputer agar aplikasi lain tetap lancar.",
        "hint_max": "Memakai seluruh tenaga CPU untuk kecepatan tertinggi pada video panjang.",
        "adv_closed": "Pengaturan Lanjutan (Penamaan & Urutan)  ▸",
        "adv_open": "Pengaturan Lanjutan (Penamaan & Urutan)  ▾",
        "naming_lbl": "Penamaan File Hasil",
        "naming_no_music": "Nama asli + _no_music",
        "naming_clean": "Nama asli (clean)",
        "naming_orig": "Nama asli saja",
        "naming_custom": "Nama kustom",
        "base_name_lbl": "Nama Dasar",
        "order_lbl": "Penomoran Urutan (Opsional)",
        "order_none": "Tidak ada",
        "order_padded": "01_ di awal (terbaik untuk urut)",
        "order_dash": "1 - di awal",
        "order_part": "Part 1 di akhir",
        "start_num_lbl": "Mulai nomor dari",
        "preview_tpl": "Pratinjau: {name}",
        "oss_title": "Gratis & Sumber Terbuka · GPL-3.0-or-later",
        "oss_body": "Video panjang dan folder penuh berjalan bebas offline tanpa kunci lisensi atau unggahan.",
        "quick_test_btn": "Tes Cepat 15 Detik",
        "network_path_blocked_title": "Jalur Jaringan Diblokir",
        "network_path_blocked_body": "Berbagi jaringan dan jalur jarak jauh diblokir dalam mode offline. Salin file ke drive lokal lalu coba lagi.",
    },
    "tr": {
        "window_title": "keep-voice.com — Ücretsiz Çevrimdışı Video Müzik Kaldırıcı",
        "header_subtitle": "  ·  Ücretsiz ve Açık Kaynak (GPL-3.0-or-later)  ·  %100 Çevrimdışı",
        "support_btn": "Destek Ol (Ko-fi)",
        "picker_title": "Dil Seçin — keep-voice.com",
        "picker_heading": "Masaüstü uygulama dilini seçin",
        "picker_sub": "%100 çevrimdışı çalışır. Üst başlıktan dili dilediğiniz zaman değiştirebilirsiniz.",
        "picker_btn": "Devam Et",
        "drop_title": "Müziği kaldırmak için videoları veya klasörü buraya bırakın",
        "drop_hint_dnd": "Dosyaları veya tüm klasörü buraya sürükleyip bırakın ya da Dosya / Klasör Ekle düğmelerini kullanın.",
        "drop_hint_nodnd": "Sırayla temizlemek için dosya veya klasör (MP4, MOV, MKV, WEBM, MP3, WAV) seçin.",
        "add_files_btn": "Dosya Ekle...",
        "add_folder_btn": "Klasör Ekle...",
        "stop_btn": "Durdur",
        "cleaning_btn": "Temizleniyor...",
        "remove_music_single": "Müziği Kaldır",
        "remove_music_multi": "Müziği Kaldır ({count} Dosya)",
        "single_sub_tpl": "{size}  ·  Süre {dur}  ·  İstediğiniz zaman başka dosya bırakın",
        "multi_count_tpl": "Sıralı kuyrukta {count} dosya",
        "multi_sub_tpl": "Toplam {size}{dur_part}  ·  Art arda sırayla işlenir",
        "save_location_lbl": "Kayıt Konumu",
        "badge_default": "· Varsayılan",
        "badge_custom": "· Özel",
        "change_btn": "Değiştir",
        "reset_to_tpl": "↺ Sıfırla ({short})",
        "save_hint_default": "Temiz dosyalar buraya kaydedilir. Klasör toplu işlemlerinde alt klasörler korunur.",
        "default_folder_tpl": "Varsayılan klasör: {path}",
        "queue_hdr_tpl": "Kuyruk ({count} {noun} · toplam {dur})",
        "video_singular": "video",
        "video_plural": "video",
        "clear_all_btn": "Tümünü Temizle",
        "status_waiting": "Bekliyor",
        "status_cleaning": "Temizleniyor",
        "status_saved": "Kaydedildi",
        "status_error": "Hata",
        "status_stopped": "Durduruldu",
        "waiting_video": "Video bekleniyor",
        "ready_tpl": "Hazır — {count} {noun} için Müziği Kaldır düğmesine tıklayın",
        "file_singular": "dosya",
        "file_plural": "dosya",
        "preparing": "Hazırlanıyor...",
        "estimating_time": "Kalan süre hesaplanıyor...",
        "stopping": "Durduruluyor...",
        "stopped": "Durduruldu",
        "could_not_finish": "Tamamlanamadı",
        "step1": "1. Sesi Oku",
        "step2": "2. Müziği Kaldır",
        "step3": "3. Videoyu Kaydet",
        "prog_reading": "Ses izi okunuyor...",
        "prog_removing": "Arka plan müziği kaldırılıyor...",
        "prog_saving": "Temiz dosya kaydediliyor...",
        "file_of_tpl": "{total} dosyadan {idx}. · ",
        "done_single_tpl": "Tamamlandı — {name} kaydedildi",
        "done_all_tpl": "Tamamlandı — {count} temiz dosya kaydedildi",
        "done_partial_tpl": "{total} dosyadan {saved} tanesi tamamlandı ({skipped} atlandı)",
        "saved_to_tpl": "Kaydedildi: {path}",
        "play_clean_btn": "Temiz Dosyayı Oynat",
        "open_folder_btn": "Kayıt Klasörünü Aç",
        "footer_meta": "v{ver} · %100 çevrimdışı · Orijinal dosyalara dokunulmaz.",
        "licenses_btn": "Lisanslar",
        "latest_version_btn": "En son sürüm",
        "details_btn": "Ayrıntılar",
        "hide_btn": "Gizle",
        "settings_title": "Ayarlar",
        "voice_style_lbl": "Ses Stili",
        "voice_opt_max": "Maksimum Müzik Kaldırma",
        "voice_opt_natural": "Doğal Ses Tonunu Koru",
        "speed_power_lbl": "Hız ve Güç",
        "power_opt_balanced": "Dengeli (Bilgisayarı akıcı tut)",
        "power_opt_max": "Tam Güç (En hızlı işlem)",
        "hint_balanced": "Diğer uygulamaların akıcı kalması için işlemci gücünün yarısını kullanır.",
        "hint_max": "Uzun videolar ve toplu kuyruklar için tüm işlemci gücünü kullanır.",
        "adv_closed": "Gelişmiş Ayarlar (Adlandırma ve Sıralama)  ▸",
        "adv_open": "Gelişmiş Ayarlar (Adlandırma ve Sıralama)  ▾",
        "naming_lbl": "Çıktı Dosya Adlandırması",
        "naming_no_music": "Orijinal ad + _no_music",
        "naming_clean": "Orijinal ad (clean)",
        "naming_orig": "Yalnızca orijinal ad",
        "naming_custom": "Özel ad",
        "base_name_lbl": "Temel Ad",
        "order_lbl": "Sıra Numaralandırma (İsteğe Bağlı)",
        "order_none": "Yok",
        "order_padded": "Başta 01_ (sıralama için en iyisi)",
        "order_dash": "Başta 1 -",
        "order_part": "Sonda Part 1",
        "start_num_lbl": "Başlangıç numarası",
        "preview_tpl": "Önizleme: {name}",
        "oss_title": "Ücretsiz ve Açık Kaynak · GPL-3.0-or-later",
        "oss_body": "Uzun videolar ve tüm klasörler lisans anahtarı veya yükleme olmadan çevrimdışı çalışır.",
        "quick_test_btn": "15 Saniyelik Hızlı Test",
        "network_path_blocked_title": "Ağ Yolu Engellendi",
        "network_path_blocked_body": "Ağ paylaşımları ve uzak yollar çevrimdışı modda engellenir. Dosyaları yerel bir sürücüye kopyalayıp tekrar deneyin.",
    },
}


@dataclass
class QueueItem:
    path: Path
    size_bytes: int
    duration_sec: float
    status: str = "Waiting"  # Waiting | Cleaning | Saved | Error | Stopped
    output_path: Path | None = None
    error_note: str = ""
    batch_root: Path | None = None


def resolve_worker_plan(power_mode: str, cpu_cores: int) -> tuple[int, int]:
    """
    Return (dsp_workers, ffmpeg_threads) tailored to Balanced vs Max Power mode.
    Balanced keeps half the machine responsive for browsing/calls; Max Power uses full cores.
    """
    cores = max(1, int(cpu_cores or 4))
    if power_mode == "max":
        dsp_workers = max(1, cores)
        ffmpeg_threads = 0  # 0 = FFmpeg auto-uses all available cores
        return dsp_workers, ffmpeg_threads
    dsp_workers = max(1, min(6, cores // 2))
    ffmpeg_threads = max(1, min(4, cores // 2))
    return dsp_workers, ffmpeg_threads


def compute_vocal_band_weights(freqs: np.ndarray, voice_clarity: float) -> np.ndarray:
    """Match the proven smooth speech formant weighting from keep-voice.com web studio."""
    if voice_clarity <= 0.01:
        return np.ones_like(freqs, dtype=np.float32)

    low_cutoff = 80.0 + voice_clarity * 55.0
    t_low = np.clip(freqs / max(low_cutoff, 1.0), 0.0, 1.0)
    low_gain = np.where(
        freqs < low_cutoff,
        (1.0 - voice_clarity * 0.94) + voice_clarity * 0.94 * (t_low ** 3),
        1.0,
    )

    high_cutoff = 8600.0 - voice_clarity * 2200.0
    t_high = np.clip((freqs - high_cutoff) / 5500.0, 0.0, 1.0)
    high_gain = np.where(
        freqs > high_cutoff,
        1.0 - voice_clarity * 0.65 * np.sqrt(t_high),
        1.0,
    )

    return np.clip(low_gain * high_gain, 0.03, 1.0).astype(np.float32)


def _decode_pcm_i16_stereo(raw_bytes: bytes, n_channels: int) -> tuple[np.ndarray, np.ndarray]:
    """Decode raw 16-bit PCM bytes into normalized float32 stereo channels."""
    pcm_i16 = np.frombuffer(raw_bytes, dtype=np.int16)
    if n_channels >= 2:
        stereo = pcm_i16.reshape(-1, n_channels)
        left = stereo[:, 0].astype(np.float32) / 32768.0
        right = stereo[:, 1].astype(np.float32) / 32768.0
        return left, right
    mono = pcm_i16.astype(np.float32) / 32768.0
    return mono, mono


def _compute_prescan_batch(
    left_batch: np.ndarray,
    right_batch: np.ndarray,
    window: np.ndarray,
    band_weight: np.ndarray,
    speech_core: np.ndarray,
    is_mono: bool,
    alpha: float,
    exponent: float,
) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    """Compute masked magnitude, raw speech score, and side penalty for one <=512-frame batch."""
    mid_frames = (0.5 * (left_batch + right_batch)).astype(np.float32, copy=False) * window[None, :]
    mid_spec = np.fft.rfft(mid_frames, axis=1).astype(np.complex64)
    m_sq = (mid_spec.real ** 2) + (mid_spec.imag ** 2)
    del mid_frames, mid_spec

    if not is_mono:
        side_frames = (0.5 * (left_batch - right_batch)).astype(np.float32, copy=False) * window[None, :]
        side_spec = np.fft.rfft(side_frames, axis=1).astype(np.complex64)
        s_sq = (side_spec.real ** 2) + (side_spec.imag ** 2)
        del side_frames, side_spec
        total_side_energy = np.sum(s_sq, axis=1)
        ratio = m_sq / (m_sq + alpha * s_sq + 1e-12)
        pow_ratio = np.power(ratio, exponent, dtype=np.float32)
        spatial_mask = np.where(s_sq <= m_sq * 0.05, np.maximum(0.9, pow_ratio), pow_ratio)
        del s_sq, ratio, pow_ratio
    else:
        spatial_mask = np.ones((left_batch.shape[0], m_sq.shape[1]), dtype=np.float32)
        total_side_energy = np.zeros(left_batch.shape[0], dtype=np.float32)

    masked_mag = np.sqrt(m_sq + 1e-18).astype(np.float32) * (spatial_mask * band_weight[None, :])
    del m_sq, spatial_mask

    speech_band_energy = np.sum((masked_mag[:, speech_core]) ** 2, axis=1)
    if is_mono:
        side_penalty = np.ones(left_batch.shape[0], dtype=np.float32)
    else:
        side_penalty = (1.0 / (1.0 + 0.28 * (total_side_energy / (speech_band_energy + 1e-9)))).astype(
            np.float32
        )
    raw_scores = (np.sqrt(speech_band_energy) * side_penalty).astype(np.float32)
    return masked_mag, raw_scores, side_penalty


def _run_batched_prescan(
    length: int,
    sample_rate: int,
    strength_mode: str,
    detect_mono_fn,
    read_batch_fn,
    batch_frames: int = PRESCAN_BATCH_FRAMES,
) -> dict:
    """
    Bounded-memory whole-track pre-scan operating in batches of <= 512 STFT frames (<15 MB peak).
    Locks speech reference loudness and background music spectrum across the entire recording
    without loading the full WAV or building a large int64 index matrix in RAM.
    """
    fft_size = 2048
    half_bins = fft_size // 2 + 1
    if length < fft_size:
        return {
            "is_mono": False,
            "raw_speech_ref": 0.0,
            "post_speech_ref": 0.0,
            "music_floor": np.zeros(half_bins, dtype=np.float32),
        }

    if strength_mode == "natural":
        suppression_strength = 0.76
        voice_clarity = 0.68
        parallel_music = 0.62
    else:
        suppression_strength = 0.94
        voice_clarity = 0.88
        parallel_music = 0.90

    base_stride = 2048
    max_frames = 18000
    stride = max(base_stride, int(math.ceil((length - fft_size) / max_frames)))
    starts = np.arange(0, max(1, length - fft_size + 1), stride, dtype=np.int64)
    n_starts = len(starts)
    if n_starts < 8:
        return {
            "is_mono": False,
            "raw_speech_ref": 0.0,
            "post_speech_ref": 0.0,
            "music_floor": np.zeros(half_bins, dtype=np.float32),
        }

    window = (0.5 * (1.0 - np.cos(2.0 * np.pi * np.arange(fft_size, dtype=np.float32) / fft_size))).astype(
        np.float32
    )
    freqs = np.fft.rfftfreq(fft_size, d=1.0 / float(sample_rate)).astype(np.float32)
    band_weight = compute_vocal_band_weights(freqs, voice_clarity)
    speech_core = (freqs >= 200.0) & (freqs <= 4200.0)
    alpha = 1.6 + suppression_strength * 5.4
    exponent = 1.05 + suppression_strength * 1.15
    is_mono = bool(detect_mono_fn())

    raw_scores = np.empty(n_starts, dtype=np.float32)
    side_penalty = np.empty(n_starts, dtype=np.float32)
    safe_batch = max(16, min(int(batch_frames), PRESCAN_BATCH_FRAMES))

    # Pass 1: stream sparse frames in <=512-frame batches to score raw speech activity
    for b0 in range(0, n_starts, safe_batch):
        b1 = min(n_starts, b0 + safe_batch)
        left_b, right_b = read_batch_fn(starts[b0:b1], fft_size)
        _, rs, sp = _compute_prescan_batch(
            left_b, right_b, window, band_weight, speech_core, is_mono, alpha, exponent
        )
        raw_scores[b0:b1] = rs
        side_penalty[b0:b1] = sp
        del left_b, right_b, rs, sp

    sorted_raw = np.sort(raw_scores)
    quiet_cutoff = float(sorted_raw[min(len(sorted_raw) - 1, int(len(sorted_raw) * 0.30))])
    raw_speech_ref = float(sorted_raw[min(len(sorted_raw) - 1, int(len(sorted_raw) * 0.92))])
    max_pause = min(quiet_cutoff * 1.15, raw_speech_ref * 0.42)
    quiet_starts = starts[raw_scores <= max_pause]

    # Pass 2: stream only quiet-pause frames in <=512-frame batches to estimate music floor
    if len(quiet_starts) > 0:
        floor_accum = np.zeros(half_bins, dtype=np.float64)
        for b0 in range(0, len(quiet_starts), safe_batch):
            b1 = min(len(quiet_starts), b0 + safe_batch)
            left_b, right_b = read_batch_fn(quiet_starts[b0:b1], fft_size)
            masked_mag, _, _ = _compute_prescan_batch(
                left_b, right_b, window, band_weight, speech_core, is_mono, alpha, exponent
            )
            floor_accum += np.sum(masked_mag, axis=0, dtype=np.float64)
            del left_b, right_b, masked_mag
        music_floor = (floor_accum / float(len(quiet_starts))).astype(np.float32)
    else:
        music_floor = np.zeros(half_bins, dtype=np.float32)

    # Pass 3: stream sparse frames in <=512-frame batches to compute post-subtraction speech ref
    vad_sub_factor = 0.85 + parallel_music * 0.55
    floor_core = (music_floor[speech_core] * 0.85 * vad_sub_factor).astype(np.float32)
    post_scores = np.empty(n_starts, dtype=np.float32)
    for b0 in range(0, n_starts, safe_batch):
        b1 = min(n_starts, b0 + safe_batch)
        left_b, right_b = read_batch_fn(starts[b0:b1], fft_size)
        masked_mag, _, _ = _compute_prescan_batch(
            left_b, right_b, window, band_weight, speech_core, is_mono, alpha, exponent
        )
        clean_core = np.maximum(0.0, masked_mag[:, speech_core] - floor_core[None, :])
        post_scores[b0:b1] = np.sqrt(np.sum(clean_core ** 2, axis=1)) * side_penalty[b0:b1]
        del left_b, right_b, masked_mag, clean_core

    sorted_post = np.sort(post_scores)
    post_speech_ref = float(sorted_post[min(len(sorted_post) - 1, int(len(sorted_post) * 0.92))])

    return {
        "is_mono": is_mono,
        "raw_speech_ref": raw_speech_ref,
        "post_speech_ref": post_speech_ref,
        "music_floor": music_floor,
    }


def estimate_global_track_profile_wav(
    src_wav: Path,
    strength_mode: str = "max",
    batch_frames: int = PRESCAN_BATCH_FRAMES,
) -> dict:
    """Stream sparse STFT frames directly from a WAV file via wave.setpos() (<15 MB peak RAM)."""
    with wave.open(str(src_wav), "rb") as wf:
        n_channels = wf.getnchannels()
        sampwidth = wf.getsampwidth()
        sample_rate = wf.getframerate()
        n_frames = wf.getnframes()
        if sampwidth != 2:
            raise RuntimeError("Unexpected audio format during cleanup.")

        def _detect_mono() -> bool:
            if n_channels < 2:
                return True
            probe_windows = min(64, max(1, n_frames // 2048))
            probe_step = max(2048, n_frames // max(1, probe_windows))
            mid_e = 0.0
            side_e = 0.0
            for pos in range(0, max(1, n_frames - 256), probe_step):
                wf.setpos(int(pos))
                raw = wf.readframes(min(256, n_frames - pos))
                if not raw:
                    continue
                l_arr, r_arr = _decode_pcm_i16_stereo(raw, n_channels)
                m = 0.5 * (l_arr + r_arr)
                s = 0.5 * (l_arr - r_arr)
                mid_e += float(np.sum(m ** 2))
                side_e += float(np.sum(s ** 2))
            return side_e < mid_e * 1e-5

        def _read_batch(batch_starts: np.ndarray, fft_size: int) -> tuple[np.ndarray, np.ndarray]:
            count = len(batch_starts)
            left_b = np.zeros((count, fft_size), dtype=np.float32)
            right_b = np.zeros((count, fft_size), dtype=np.float32)
            for idx, pos in enumerate(batch_starts):
                wf.setpos(int(pos))
                raw = wf.readframes(fft_size)
                l_arr, r_arr = _decode_pcm_i16_stereo(raw, n_channels)
                got = min(fft_size, len(l_arr))
                if got > 0:
                    left_b[idx, :got] = l_arr[:got]
                    right_b[idx, :got] = r_arr[:got]
            return left_b, right_b

        return _run_batched_prescan(
            length=n_frames,
            sample_rate=sample_rate,
            strength_mode=strength_mode,
            detect_mono_fn=_detect_mono,
            read_batch_fn=_read_batch,
            batch_frames=batch_frames,
        )


def estimate_global_track_profile(
    left_all: np.ndarray,
    right_all: np.ndarray,
    sample_rate: int = TARGET_SAMPLE_RATE,
    strength_mode: str = "max",
    batch_frames: int = PRESCAN_BATCH_FRAMES,
) -> dict:
    """
    Fast whole-track pre-scan before parallel chunk processing (in-memory array entry point,
    strictly batched to <=512 frames per pass).
    """
    length = min(len(left_all), len(right_all))

    def _detect_mono() -> bool:
        step = max(1, length // 8192)
        mid_sample = 0.5 * (left_all[:length:step] + right_all[:length:step])
        side_sample = 0.5 * (left_all[:length:step] - right_all[:length:step])
        return float(np.sum(side_sample ** 2)) < float(np.sum(mid_sample ** 2)) * 1e-5

    def _read_batch(batch_starts: np.ndarray, fft_size: int) -> tuple[np.ndarray, np.ndarray]:
        count = len(batch_starts)
        left_b = np.empty((count, fft_size), dtype=np.float32)
        right_b = np.empty((count, fft_size), dtype=np.float32)
        for idx, pos in enumerate(batch_starts):
            p = int(pos)
            left_b[idx] = left_all[p : p + fft_size]
            right_b[idx] = right_all[p : p + fft_size]
        return left_b, right_b

    return _run_batched_prescan(
        length=length,
        sample_rate=sample_rate,
        strength_mode=strength_mode,
        detect_mono_fn=_detect_mono,
        read_batch_fn=_read_batch,
        batch_frames=batch_frames,
    )


def separate_vocals_chunk_numpy(
    left: np.ndarray,
    right: np.ndarray,
    sample_rate: int = TARGET_SAMPLE_RATE,
    strength_mode: str = "max",
    global_profile: dict | None = None,
) -> np.ndarray:
    """
    Vectorized 3-stage STFT vocal isolation matching the browser engine:
      1. Temporally smoothed Mid-Side spatial coherence mask + natural speech bandpass
      2. Global + local sliding spectral floor estimation (stationary & parallel music removal)
      3. Post-subtraction speech-modulation VAD + 2D smoothed Wiener filter + deep -60 dB silence floor
    Uses zero-copy sliding_window_view framing and fixed time-in-seconds window constants so
    output stays consistent regardless of chunk length.
    Returns mono-centered float32 array of exact same length as input (zero drift).
    """
    length = min(len(left), len(right))
    if length == 0:
        return np.zeros(0, dtype=np.float32)

    if strength_mode == "natural":
        suppression_strength = 0.76
        voice_clarity = 0.68
        parallel_music = 0.62
        noise_gate = 0.55
    else:
        suppression_strength = 0.94
        voice_clarity = 0.88
        parallel_music = 0.90
        noise_gate = 0.85

    fft_size = 2048
    hop_size = 512
    half_bins = fft_size // 2 + 1
    frames_per_sec = float(sample_rate) / float(hop_size)
    window = (0.5 * (1.0 - np.cos(2.0 * np.pi * np.arange(fft_size, dtype=np.float32) / fft_size))).astype(
        np.float32
    )

    freqs = np.fft.rfftfreq(fft_size, d=1.0 / float(sample_rate)).astype(np.float32)
    band_weight = compute_vocal_band_weights(freqs, voice_clarity)
    speech_core = (freqs >= 200.0) & (freqs <= 4200.0)

    mid_sig = (0.5 * (left[:length] + right[:length])).astype(np.float32, copy=False)
    side_sig = (0.5 * (left[:length] - right[:length])).astype(np.float32, copy=False)

    step = max(1, length // 4096)
    mid_e = float(np.sum(mid_sig[::step] ** 2))
    side_e = float(np.sum(side_sig[::step] ** 2))
    is_mono = (side_e < mid_e * 1e-5) if global_profile is None else bool(global_profile.get("is_mono", False))

    num_frames = max(1, int(math.ceil(length / hop_size)))
    padded_len = (num_frames - 1) * hop_size + fft_size
    pad_amount = max(0, padded_len - length)

    mid_padded = np.pad(mid_sig, (0, pad_amount), mode="constant")
    del mid_sig
    mid_view = np.lib.stride_tricks.sliding_window_view(mid_padded, fft_size)[::hop_size]
    mid_spec = np.fft.rfft(mid_view * window[None, :], axis=1).astype(np.complex64)
    del mid_view, mid_padded
    m_sq = (mid_spec.real ** 2) + (mid_spec.imag ** 2)

    alpha = 1.6 + suppression_strength * 5.4
    exponent = 1.05 + suppression_strength * 1.15

    if not is_mono:
        side_padded = np.pad(side_sig, (0, pad_amount), mode="constant")
        del side_sig
        side_view = np.lib.stride_tricks.sliding_window_view(side_padded, fft_size)[::hop_size]
        side_spec = np.fft.rfft(side_view * window[None, :], axis=1).astype(np.complex64)
        del side_view, side_padded
        s_sq = (side_spec.real ** 2) + (side_spec.imag ** 2)
        del side_spec
        total_side_energy = np.sum(s_sq, axis=1)

        ratio = m_sq / (m_sq + alpha * s_sq + 1e-12)
        pow_ratio = np.power(ratio, exponent, dtype=np.float32)
        raw_spatial = np.where(s_sq <= m_sq * 0.05, np.maximum(0.9, pow_ratio), pow_ratio)
        del s_sq, ratio, pow_ratio

        if num_frames >= 3:
            spatial_mask = raw_spatial.copy()
            spatial_mask[1:-1] = (
                0.20 * raw_spatial[:-2] + 0.60 * raw_spatial[1:-1] + 0.20 * raw_spatial[2:]
            )
            spatial_mask[0] = 0.72 * raw_spatial[0] + 0.28 * raw_spatial[1]
            spatial_mask[-1] = 0.72 * raw_spatial[-1] + 0.28 * raw_spatial[-2]
            del raw_spatial
        else:
            spatial_mask = raw_spatial
    else:
        del side_sig
        spatial_mask = np.ones((num_frames, half_bins), dtype=np.float32)
        total_side_energy = np.zeros(num_frames, dtype=np.float32)

    del m_sq
    mid_masked = mid_spec * (spatial_mask * band_weight[None, :])
    del mid_spec, spatial_mask
    masked_sq = (mid_masked.real ** 2) + (mid_masked.imag ** 2)
    masked_mag = np.sqrt(masked_sq + 1e-18).astype(np.float32)

    speech_band_energy = np.sum(masked_sq[:, speech_core], axis=1)
    del masked_sq
    if is_mono:
        side_penalty = np.ones(num_frames, dtype=np.float32)
    else:
        side_penalty = (1.0 / (1.0 + 0.28 * (total_side_energy / (speech_band_energy + 1e-9)))).astype(
            np.float32
        )
    frame_speech_score = np.sqrt(speech_band_energy) * side_penalty

    # PASS 2: Global + local sliding spectral floor estimation (frozen time-in-seconds windows)
    sorted_scores = np.sort(frame_speech_score)
    quiet_cutoff = float(sorted_scores[min(len(sorted_scores) - 1, int(len(sorted_scores) * 0.30))])
    local_raw_speech_ref = float(sorted_scores[min(len(sorted_scores) - 1, int(len(sorted_scores) * 0.92))])
    if local_raw_speech_ref <= 1e-9:
        local_raw_speech_ref = float(sorted_scores[-1]) if len(sorted_scores) else 1e-6
    if global_profile and float(global_profile.get("raw_speech_ref", 0.0)) > 1e-6:
        speech_ref = float(global_profile["raw_speech_ref"])
    else:
        speech_ref = local_raw_speech_ref
    max_pause_score = min(quiet_cutoff * 1.15, speech_ref * 0.42)

    quiet_mask = frame_speech_score <= max_pause_score
    if np.any(quiet_mask):
        global_music_floor = np.mean(masked_mag[quiet_mask], axis=0).astype(np.float32)
    else:
        global_music_floor = np.zeros(half_bins, dtype=np.float32)

    if global_profile is not None:
        ref_floor = global_profile.get("music_floor")
        if ref_floor is not None and len(ref_floor) == half_bins:
            global_music_floor = np.maximum(global_music_floor, ref_floor)

    block_size = max(1, int(round(FLOOR_BLOCK_SECONDS * frames_per_sec)))
    num_blocks = max(1, int(math.ceil(num_frames / block_size)))
    half_block_win = max(6, int(math.ceil((FLOOR_HALF_WINDOW_SECONDS * frames_per_sec) / block_size)))
    local_floor_blocks = np.zeros((num_blocks, half_bins), dtype=np.float32)
    min_full_frames = max(1, int(round(MIN_FULL_WINDOW_SECONDS * frames_per_sec)))
    has_full_window = num_frames >= min_full_frames

    if parallel_music > 0.02 and num_frames > 16:
        block_avg = np.zeros((num_blocks, half_bins), dtype=np.float32)
        for b in range(num_blocks):
            f_start = b * block_size
            f_end = min(num_frames, f_start + block_size)
            block_avg[b] = np.mean(masked_mag[f_start:f_end], axis=0)

        for b in range(num_blocks):
            b0 = max(0, b - half_block_win)
            b1 = min(num_blocks, b + half_block_win + 1)
            win_slice = block_avg[b0:b1]
            p_low = np.percentile(win_slice, 15, axis=0)
            p_high = np.percentile(win_slice, 85, axis=0)
            floor_ratio = p_high / np.maximum(p_low, 1e-9)
            if not has_full_window:
                music_conf = np.clip((floor_ratio - 1.2) / 0.85, 0.0, 1.0)
            else:
                music_conf = np.where(floor_ratio >= 1.25, 1.0, 0.92)
            local_floor_blocks[b] = (p_low * music_conf).astype(np.float32)
        del block_avg

    # Post-subtraction speech score + speech-cadence modulation VAD
    block_ids = np.minimum(num_blocks - 1, np.arange(num_frames) // block_size)
    est_music = np.maximum(local_floor_blocks[block_ids], global_music_floor[None, :] * 0.85)
    del local_floor_blocks
    vad_sub_factor = 0.85 + parallel_music * 0.55

    core_mag = masked_mag[:, speech_core]
    if parallel_music > 0.02:
        clean_core = np.maximum(0.0, core_mag - est_music[:, speech_core] * vad_sub_factor)
    else:
        clean_core = core_mag

    post_sub_score = np.sqrt(np.sum(clean_core ** 2, axis=1)) * side_penalty
    frame_flux = np.zeros(num_frames, dtype=np.float32)
    if num_frames > 1:
        diff_sum = np.sum(np.abs(clean_core[1:] - clean_core[:-1]), axis=1)
        mag_sum = np.sum(clean_core[1:], axis=1)
        frame_flux[1:] = np.where(mag_sum > 1e-9, diff_sum / (mag_sum + 1e-9), 0.0)
    del clean_core

    if has_full_window:
        mod_half_win = max(1, int(round(MOD_HALF_WINDOW_SECONDS * frames_per_sec)))
        pref_sum = np.concatenate(([0.0], np.cumsum(post_sub_score, dtype=np.float64)))
        pref_sq = np.concatenate(([0.0], np.cumsum(post_sub_score.astype(np.float64) ** 2, dtype=np.float64)))
        pref_flux = np.concatenate(([0.0], np.cumsum(frame_flux, dtype=np.float64)))
        idx_arr = np.arange(num_frames)
        w_start = np.maximum(0, idx_arr - mod_half_win)
        w_end = np.minimum(num_frames, idx_arr + mod_half_win + 1)
        w_len = np.maximum(1, w_end - w_start).astype(np.float64)

        mean = (pref_sum[w_end] - pref_sum[w_start]) / w_len
        mean_sq = (pref_sq[w_end] - pref_sq[w_start]) / w_len
        var = np.maximum(0.0, mean_sq - mean * mean)
        cv = np.sqrt(var) / (mean + 1e-9)
        avg_flux = (pref_flux[w_end] - pref_flux[w_start]) / w_len

        mod_comp = np.clip((cv - 0.12) / 0.24, 0.0, 1.0)
        flux_comp = np.clip((avg_flux - 0.08) / 0.18, 0.0, 1.0)
        speech_likeness = np.clip(0.18 + 0.82 * np.maximum(mod_comp, flux_comp), 0.18, 1.0).astype(np.float32)
        vad_score = post_sub_score * speech_likeness
    else:
        vad_score = post_sub_score

    # Smooth VAD envelope with ~46ms lookahead + ~185ms hangover + S-curve release + deep -60 dB silence floor
    sorted_vad = np.sort(vad_score)
    local_post_ref = float(sorted_vad[min(len(sorted_vad) - 1, int(len(sorted_vad) * 0.92))])
    if global_profile and global_profile.get("post_speech_ref", 0.0) > 1e-4:
        # Do not allow music in dialogue-free chunks to invent a high speech threshold
        effective_speech_ref = float(global_profile["post_speech_ref"])
    else:
        effective_speech_ref = max(local_post_ref, 1e-4)

    gate_thresh = effective_speech_ref * (0.03 + noise_gate * 0.09)
    min_floor_gain = 1.0 if noise_gate <= 0.01 else float(10.0 ** (-(1.0 + noise_gate * 2.35)))
    if gate_thresh > 1e-9:
        raw_vad = np.clip(
            (vad_score - gate_thresh * 0.35) / (gate_thresh * 0.85 + 1e-9), 0.0, 1.0
        ).astype(np.float32)
    else:
        raw_vad = np.ones(num_frames, dtype=np.float32)

    lookahead = max(1, int(round(VAD_LOOKAHEAD_SECONDS * frames_per_sec)))
    ahead_max = raw_vad.copy()
    for shift in range(1, lookahead + 1):
        if shift < num_frames:
            ahead_max[:-shift] = np.maximum(ahead_max[:-shift], raw_vad[shift:])
    pre_opened = 0.2 * raw_vad + 0.8 * ahead_max

    vad_gain = np.empty(num_frames, dtype=np.float32)
    hangover_limit = max(1, int(round(VAD_HANGOVER_SECONDS * frames_per_sec)))
    env = float(pre_opened[0]) if num_frames > 0 else 0.0
    hangover = 0
    for f_idx in range(num_frames):
        target = float(pre_opened[f_idx])
        if target >= env:
            env += (target - env) * 0.65
            if target > 0.35:
                hangover = hangover_limit
        elif hangover > 0:
            hangover -= 1
            env = max(target, env * 0.985)
        else:
            env = target + (env - target) * 0.84
        shaped = env * env * (3.0 - 2.0 * env)
        vad_gain[f_idx] = min_floor_gain + (1.0 - min_floor_gain) * shaped

    # PASS 3: 2D Spectrally- & Temporally-Smoothed Wiener Filter + Overlap-Add Synthesis
    over_sub = 1.0 + parallel_music * 1.45
    if parallel_music > 0.02:
        sub_floor = over_sub * est_music
        clean_mag = np.maximum(0.0, masked_mag - sub_floor)
        wiener = (clean_mag ** 2) / ((clean_mag ** 2) + (sub_floor ** 2) + 1e-12)
        del clean_mag

        speech_active = (vad_gain > 0.55)[:, None] & speech_core[None, :] & (masked_mag > sub_floor * 0.35)
        raw_spectral = np.where(
            masked_mag > 1e-12,
            np.maximum(np.where(speech_active, 0.08, 0.0), wiener),
            1.0,
        ).astype(np.float32)
        del sub_floor, wiener, speech_active

        freq_smoothed = raw_spectral.copy()
        freq_smoothed[:, 1:-1] = (
            0.2 * raw_spectral[:, :-2] + 0.6 * raw_spectral[:, 1:-1] + 0.2 * raw_spectral[:, 2:]
        )
        freq_smoothed[:, 0] = 0.8 * raw_spectral[:, 0] + 0.2 * raw_spectral[:, 1]
        freq_smoothed[:, -1] = 0.8 * raw_spectral[:, -1] + 0.2 * raw_spectral[:, -2]
        del raw_spectral

        if num_frames >= 3:
            spectral_gain = freq_smoothed.copy()
            spectral_gain[1:-1] = (
                0.24 * freq_smoothed[:-2] + 0.52 * freq_smoothed[1:-1] + 0.24 * freq_smoothed[2:]
            )
            del freq_smoothed
        else:
            spectral_gain = freq_smoothed
    else:
        spectral_gain = np.ones((num_frames, half_bins), dtype=np.float32)

    del est_music, masked_mag
    final_gain = np.clip(np.maximum(min_floor_gain, spectral_gain * vad_gain[:, None]), 0.0, 1.0).astype(
        np.float32
    )
    del spectral_gain
    synth_spec = mid_masked * final_gain
    del mid_masked, final_gain
    synth_frames = np.fft.irfft(synth_spec, n=fft_size, axis=1).astype(np.float32) * window[None, :]
    del synth_spec

    out_vocals = np.zeros(padded_len, dtype=np.float32)
    norm_weight = np.zeros(padded_len, dtype=np.float32)
    win_sq = window * window
    for f_idx in range(num_frames):
        s = f_idx * hop_size
        e = s + fft_size
        out_vocals[s:e] += synth_frames[f_idx]
        norm_weight[s:e] += win_sq
    del synth_frames

    denom = np.maximum(norm_weight[:length], 0.08)
    result = np.clip(out_vocals[:length] / denom, -1.0, 1.0).astype(np.float32)
    del out_vocals, norm_weight, denom
    return result


class _StreamingOverlapWavWriter:
    """
    Incremental raised-cosine overlap-add writer that flushes finalized PCM directly to a
    wave.Wave_write handle, holding only a single overlap tail (~264 KB) in memory regardless
    of total track duration.
    """

    def __init__(
        self,
        wf: wave.Wave_write,
        ranges: list[tuple[int, int]],
        overlap_samples: int,
    ) -> None:
        self._wf = wf
        self._ranges = ranges
        self._total_chunks = len(ranges)
        self._overlap_samples = overlap_samples
        self._tail_out = np.zeros(0, dtype=np.float32)
        self._tail_weight = np.zeros(0, dtype=np.float32)
        self._tail_start = 0

    def write_chunk(self, idx: int, seg: np.ndarray) -> None:
        s, e = self._ranges[idx]
        seg_len = len(seg)
        w = np.ones(seg_len, dtype=np.float32)
        if idx > 0 and self._overlap_samples > 0:
            fade_len = min(self._overlap_samples, seg_len // 2)
            ramp = 0.5 * (1.0 - np.cos(np.pi * np.linspace(0.0, 1.0, fade_len, dtype=np.float32)))
            w[:fade_len] = ramp
        if idx < self._total_chunks - 1 and self._overlap_samples > 0:
            fade_len = min(self._overlap_samples, seg_len // 2)
            ramp = 0.5 * (1.0 + np.cos(np.pi * np.linspace(0.0, 1.0, fade_len, dtype=np.float32)))
            w[-fade_len:] = ramp

        span_len = max(len(self._tail_out), (s - self._tail_start) + seg_len)
        buf_out = np.zeros(span_len, dtype=np.float32)
        buf_w = np.zeros(span_len, dtype=np.float32)
        if len(self._tail_out) > 0:
            buf_out[: len(self._tail_out)] = self._tail_out
            buf_w[: len(self._tail_weight)] = self._tail_weight

        offset = s - self._tail_start
        buf_out[offset : offset + seg_len] += seg * w
        buf_w[offset : offset + seg_len] += w

        if idx < self._total_chunks - 1:
            next_start = self._ranges[idx + 1][0]
            flush_count = max(0, min(span_len, next_start - self._tail_start))
        else:
            flush_count = span_len

        if flush_count > 0:
            finalized = np.clip(
                buf_out[:flush_count] / np.maximum(buf_w[:flush_count], 1e-6),
                -1.0,
                1.0,
            )
            mono_i16 = np.round(finalized * 32767.0).astype(np.int16)
            stereo_i16 = np.empty(flush_count * 2, dtype=np.int16)
            stereo_i16[0::2] = mono_i16
            stereo_i16[1::2] = mono_i16
            self._wf.writeframes(stereo_i16.tobytes())
            del finalized, mono_i16, stereo_i16

        self._tail_out = buf_out[flush_count:].copy()
        self._tail_weight = buf_w[flush_count:].copy()
        self._tail_start += flush_count
        del w, buf_out, buf_w


def process_wav_parallel(
    src_wav: Path,
    dst_wav: Path,
    strength_mode: str,
    workers: int,
    on_chunk_done=None,
    cancel_check=None,
) -> None:
    """
    Bounded-memory streaming multi-core WAV processor.
    Streams 24-second overlapping chunks incrementally from src_wav through a semaphore-gated
    ThreadPoolExecutor into an ordered raised-cosine overlap-add writer writing directly to
    dst_wav. Semaphore permits are released ONLY inside the ordered writer after each chunk
    is flushed to disk and freed, keeping peak RSS flat regardless of file duration.
    """
    with wave.open(str(src_wav), "rb") as wf:
        n_channels = wf.getnchannels()
        sampwidth = wf.getsampwidth()
        sample_rate = wf.getframerate()
        total_samples = wf.getnframes()

    if sampwidth != 2:
        raise RuntimeError("Unexpected audio format during cleanup.")
    if total_samples == 0:
        raise RuntimeError("This file appears to have no audio.")

    chunk_samples = max(sample_rate * 4, int(CHUNK_DURATION_SEC * sample_rate))
    overlap_samples = min(chunk_samples // 4, int(CHUNK_OVERLAP_SEC * sample_rate))
    step_samples = max(sample_rate, chunk_samples - overlap_samples)

    ranges: list[tuple[int, int]] = []
    pos = 0
    while pos < total_samples:
        end = min(total_samples, pos + chunk_samples)
        ranges.append((pos, end))
        if end >= total_samples:
            break
        pos += step_samples

    total_chunks = len(ranges)
    global_profile = (
        estimate_global_track_profile_wav(
            src_wav,
            strength_mode=strength_mode,
        )
        if total_chunks > 1
        else None
    )

    if workers <= 1 or total_chunks == 1:
        with wave.open(str(src_wav), "rb") as src_wf, wave.open(str(dst_wav), "wb") as dst_wf:
            dst_wf.setnchannels(2)
            dst_wf.setsampwidth(2)
            dst_wf.setframerate(sample_rate)
            writer = _StreamingOverlapWavWriter(dst_wf, ranges, overlap_samples)
            for idx, (s, e) in enumerate(ranges):
                if cancel_check and cancel_check():
                    raise RuntimeError("Cancelled")
                src_wf.setpos(int(s))
                raw_bytes = src_wf.readframes(e - s)
                left_c, right_c = _decode_pcm_i16_stereo(raw_bytes, n_channels)
                del raw_bytes
                cleaned = separate_vocals_chunk_numpy(
                    left_c,
                    right_c,
                    sample_rate=sample_rate,
                    strength_mode=strength_mode,
                    global_profile=global_profile,
                )
                del left_c, right_c
                writer.write_chunk(idx, cleaned)
                del cleaned
                if on_chunk_done:
                    on_chunk_done(idx + 1, total_chunks)
        return

    max_workers = max(1, min(int(workers), total_chunks))
    in_flight_limit = max(2, max_workers + 1)
    in_flight_sem = threading.Semaphore(in_flight_limit)
    stop_event = threading.Event()
    cond = threading.Condition()
    ready_chunks: dict[int, np.ndarray] = {}
    worker_errors: list[BaseException] = []

    def _run_chunk(idx: int, left_c: np.ndarray, right_c: np.ndarray) -> None:
        try:
            if stop_event.is_set() or (cancel_check and cancel_check()):
                stop_event.set()
                with cond:
                    cond.notify_all()
                return
            cleaned = separate_vocals_chunk_numpy(
                left_c,
                right_c,
                sample_rate=sample_rate,
                strength_mode=strength_mode,
                global_profile=global_profile,
            )
            del left_c, right_c
            with cond:
                ready_chunks[idx] = cleaned
                cond.notify_all()
        except BaseException as exc:  # noqa: BLE001
            stop_event.set()
            with cond:
                worker_errors.append(exc)
                cond.notify_all()

    with ThreadPoolExecutor(max_workers=max_workers) as pool:
        def _producer() -> None:
            try:
                with wave.open(str(src_wav), "rb") as src_wf:
                    for idx, (s, e) in enumerate(ranges):
                        while not in_flight_sem.acquire(timeout=0.05):
                            if stop_event.is_set() or (cancel_check and cancel_check()):
                                stop_event.set()
                                with cond:
                                    cond.notify_all()
                                return
                        if stop_event.is_set() or (cancel_check and cancel_check()):
                            in_flight_sem.release()
                            stop_event.set()
                            with cond:
                                cond.notify_all()
                            return
                        src_wf.setpos(int(s))
                        raw_bytes = src_wf.readframes(e - s)
                        left_c, right_c = _decode_pcm_i16_stereo(raw_bytes, n_channels)
                        del raw_bytes
                        pool.submit(_run_chunk, idx, left_c, right_c)
            except BaseException as exc:  # noqa: BLE001
                stop_event.set()
                with cond:
                    worker_errors.append(exc)
                    cond.notify_all()

        producer_thread = threading.Thread(target=_producer, daemon=True)
        producer_thread.start()

        try:
            with wave.open(str(dst_wav), "wb") as dst_wf:
                dst_wf.setnchannels(2)
                dst_wf.setsampwidth(2)
                dst_wf.setframerate(sample_rate)
                writer = _StreamingOverlapWavWriter(dst_wf, ranges, overlap_samples)

                for write_idx in range(total_chunks):
                    with cond:
                        while write_idx not in ready_chunks:
                            if worker_errors:
                                raise worker_errors[0]
                            if stop_event.is_set() or (cancel_check and cancel_check()):
                                stop_event.set()
                                raise RuntimeError("Cancelled")
                            cond.wait(timeout=0.05)
                        seg = ready_chunks.pop(write_idx)

                    writer.write_chunk(write_idx, seg)
                    del seg
                    # Release backpressure permit ONLY after chunk is written to disk and freed
                    in_flight_sem.release()

                    if on_chunk_done:
                        on_chunk_done(write_idx + 1, total_chunks)
        except BaseException:
            stop_event.set()
            with cond:
                ready_chunks.clear()
                cond.notify_all()
            raise
        finally:
            stop_event.set()
            producer_thread.join(timeout=5.0)


class SmoothProgressTracker:
    """
    Guarantees strictly monotonic progress (never jumps backward) and a smooth,
    EMA-filtered minute/second countdown that never whipsaws back and forth.
    """

    def __init__(self, start_ts: float | None = None) -> None:
        self.start_ts = start_ts if start_ts is not None else time.monotonic()
        self.max_fraction = 0.0
        self.last_frac = 0.0
        self.last_ts = self.start_ts
        self.ema_rate: float | None = None
        self.smoothed_remaining: float | None = None
        self.last_eta_emit_ts = 0.0
        self.last_eta_text = "Estimating time..."

    def update(self, raw_fraction: float, now_ts: float | None = None) -> tuple[float, str]:
        now = now_ts if now_ts is not None else time.monotonic()
        clamped = max(0.0, min(1.0, float(raw_fraction)))
        frac = max(self.max_fraction, clamped)
        self.max_fraction = frac

        if frac >= 0.995:
            self.last_eta_text = ""
            return frac, ""

        elapsed = max(0.0, now - self.start_ts)
        df = frac - self.last_frac
        dt = now - self.last_ts

        if df > 0.002 and dt > 0.05:
            inst_rate = df / dt
            if self.ema_rate is None:
                self.ema_rate = inst_rate
            else:
                self.ema_rate = 0.25 * inst_rate + 0.75 * self.ema_rate
            self.last_frac = frac
            self.last_ts = now

        if frac < 0.05 or elapsed < 1.2 or not self.ema_rate or self.ema_rate <= 1e-6:
            return frac, "Estimating time..."

        avg_rate = frac / max(elapsed, 0.1)
        blended_rate = 0.45 * avg_rate + 0.55 * self.ema_rate
        raw_rem = max(0.0, (1.0 - frac) / max(blended_rate, 1e-6))

        if self.smoothed_remaining is None:
            self.smoothed_remaining = raw_rem
        elif raw_rem < self.smoothed_remaining:
            self.smoothed_remaining = 0.35 * raw_rem + 0.65 * self.smoothed_remaining
        else:
            self.smoothed_remaining = 0.10 * raw_rem + 0.90 * self.smoothed_remaining

        if self.last_eta_emit_ts == 0.0 or (now - self.last_eta_emit_ts) >= 1.2:
            self.last_eta_text = format_friendly_time_left(self.smoothed_remaining)
            self.last_eta_emit_ts = now

        return frac, self.last_eta_text


def format_friendly_time_left(seconds_left: float) -> str:
    if seconds_left <= 10:
        return "Almost done"
    if seconds_left < 50:
        return "Less than 1 min left"
    total_mins = max(1, int(round(seconds_left / 60.0)))
    if total_mins < 60:
        return f"About {total_mins} min left"
    hours, mins = divmod(total_mins, 60)
    if mins == 0:
        return f"About {hours} hr left"
    return f"About {hours} hr {mins} min left"


def get_bundle_root() -> Path:
    if getattr(sys, "frozen", False):
        meipass = getattr(sys, "_MEIPASS", None)
        if meipass:
            return Path(meipass)
        return Path(sys.executable).resolve().parent
    return Path(__file__).resolve().parent


def find_app_icon_png() -> Path | None:
    bundle_root = get_bundle_root()
    for candidate in (
        bundle_root / "icons" / "app_icon.png",
        bundle_root / "app_icon.png",
        bundle_root.parent / "Resources" / "icons" / "app_icon.png",
        bundle_root.parent / "icons" / "app_icon.png",
    ):
        if candidate.exists():
            return candidate
    return None


def get_user_config_dir() -> Path:
    """Return the local OS user-config folder for persisting app preferences."""
    if sys.platform == "darwin":
        return Path.home() / "Library" / "Application Support" / "Keep Voice"
    if sys.platform == "win32":
        appdata = os.environ.get("APPDATA")
        base = Path(appdata) if appdata else (Path.home() / "AppData" / "Roaming")
        return base / "Keep Voice"
    xdg = os.environ.get("XDG_CONFIG_HOME")
    base = Path(xdg) if xdg else (Path.home() / ".config")
    return base / "keep-voice"


def get_settings_file() -> Path:
    return get_user_config_dir() / "settings.json"


_REPARSE_LINK_TAGS = frozenset(
    {
        getattr(stat, "IO_REPARSE_TAG_SYMLINK", 0xA000000C),
        getattr(stat, "IO_REPARSE_TAG_MOUNT_POINT", 0xA0000003),
    }
)

_PLAYLIST_HEADER_PREFIXES = (
    b"#extm3u",
    b"ffconcat version",
    b"<mpd",
    b"[playlist]",
)


def is_network_path(raw: str | os.PathLike[str]) -> bool:
    """Return True for UNC, device, double-slash, or non-local file:// paths."""
    text = os.fspath(raw) if not isinstance(raw, str) else raw
    s = text.strip()
    if not s:
        return False
    bs2 = chr(92) * 2
    if s.lower().startswith("file:"):
        parsed = urlsplit(s)
        host = (parsed.netloc or "").strip().lower()
        if host and host != "localhost":
            return True
        decoded = unquote(parsed.path or "")
        if decoded.startswith("//") or decoded.startswith(bs2):
            return True
        return False
    return s.startswith(bs2) or s.startswith("//")


def reject_network_path(raw: str | os.PathLike[str], label: str = "path") -> None:
    """Raise RuntimeError if raw refers to a network share or remote URI."""
    if is_network_path(raw):
        raise RuntimeError(
            f"Network share paths are blocked in offline mode ({label}). Copy files to a local drive first."
        )


def is_link_or_junction(path: Path) -> bool:
    """Return True for symlinks and NTFS mount-point junctions only.
    Cloud-synced local folders (OneDrive, Dropbox, iCloud) remain allowed."""
    try:
        st = os.lstat(path)
    except OSError:
        return False
    if stat.S_ISLNK(st.st_mode):
        return True
    reparse_tag = getattr(st, "st_reparse_tag", 0)
    return reparse_tag in _REPARSE_LINK_TAGS


def safe_rmtree(target: Path) -> None:
    """Remove a directory tree bottom-up without traversing symlinks or NTFS junctions."""
    if is_network_path(target):
        return
    try:
        if is_link_or_junction(target):
            try:
                os.unlink(target)
            except OSError:
                try:
                    os.rmdir(target)
                except OSError:
                    pass
            return
        if not target.exists():
            return
        if not target.is_dir():
            try:
                os.unlink(target)
            except OSError:
                pass
            return
    except OSError:
        return

    try:
        with os.scandir(target) as it:
            entries = list(it)
    except OSError:
        return

    for entry in entries:
        child = Path(entry.path)
        if is_link_or_junction(child):
            try:
                os.unlink(child)
            except OSError:
                try:
                    os.rmdir(child)
                except OSError:
                    pass
        elif entry.is_dir(follow_symlinks=False):
            safe_rmtree(child)
        else:
            try:
                os.unlink(child)
            except OSError:
                pass
    try:
        os.rmdir(target)
    except OSError:
        pass


def read_json_file_bounded(path: Path, max_bytes: int = MAX_CONFIG_FILE_BYTES) -> dict | None:
    """Read a local JSON config file up to max_bytes, rejecting links and network paths."""
    if is_network_path(path):
        return None
    try:
        st = os.lstat(path)
        if stat.S_ISLNK(st.st_mode) or getattr(st, "st_reparse_tag", 0) in _REPARSE_LINK_TAGS:
            return None
        if not stat.S_ISREG(st.st_mode) or st.st_size > max_bytes:
            return None
        with open(path, "rb") as fh:
            raw = fh.read(max_bytes + 1)
        if len(raw) > max_bytes:
            return None
        loaded = json.loads(raw.decode("utf-8"))
        return loaded if isinstance(loaded, dict) else None
    except Exception:
        return None


def _assert_not_playlist_file(path: Path) -> None:
    """Reject playlist/manifest headers disguised under media extensions."""
    try:
        with open(path, "rb") as fh:
            head = fh.read(PLAYLIST_SNIFF_BYTES)
    except OSError:
        return
    if head.startswith(b"\\xef\\xbb\\xbf"):
        head = head[3:]
    stripped = head.lstrip().lower()
    if any(stripped.startswith(prefix) for prefix in _PLAYLIST_HEADER_PREFIXES):
        raise RuntimeError(f"Unsupported playlist/manifest file rejected: {path.name}")
    if stripped.startswith(b"<?xml") and b"<mpd" in stripped:
        raise RuntimeError(f"Unsupported playlist/manifest file rejected: {path.name}")


def windows_known_downloads() -> Path | None:
    """Ask Windows for the redirected Known Folder Downloads path via SHGetKnownFolderPath."""
    if sys.platform != "win32":
        return None
    try:
        import uuid

        class GUID(ctypes.Structure):
            _fields_ = [
                ("Data1", ctypes.c_ulong),
                ("Data2", ctypes.c_ushort),
                ("Data3", ctypes.c_ushort),
                ("Data4", ctypes.c_ubyte * 8),
            ]

            def __init__(self, uuid_str: str) -> None:
                u = uuid.UUID(uuid_str)
                super().__init__(
                    u.time_low,
                    u.time_mid,
                    u.time_hi_version,
                    (ctypes.c_ubyte * 8)(*u.bytes[8:]),
                )

        shell32 = ctypes.WinDLL("shell32", winmode=0x00000800)  # type: ignore[attr-defined]
        ole32 = ctypes.WinDLL("ole32", winmode=0x00000800)  # type: ignore[attr-defined]
        folder_id = GUID("{374DE290-123F-4565-9164-39C4925E467B}")
        p_path = ctypes.c_wchar_p()
        hr = shell32.SHGetKnownFolderPath(
            ctypes.byref(folder_id), 0, None, ctypes.byref(p_path)
        )
        if hr == 0 and p_path.value:
            resolved = Path(p_path.value)
            ole32.CoTaskMemFree(p_path)
            if not is_network_path(resolved):
                return resolved
    except Exception:
        pass
    return None


def default_export_dir() -> Path:
    """Default export folder: <OS Downloads>/Keep Voice Cleaned."""
    base = (
        (windows_known_downloads() if sys.platform == "win32" else None)
        or (Path.home() / "Downloads")
    )
    parent = base if base.exists() else Path.home()
    return parent / DEFAULT_EXPORT_SUBFOLDER


def check_dir_writable(target_dir: Path, create_if_missing: bool = True) -> tuple[bool, str]:
    """Confirm target_dir is writable by creating and deleting a temporary probe file."""
    if is_network_path(target_dir):
        return False, "Network-share paths are blocked in offline mode."
    try:
        if create_if_missing:
            target_dir.mkdir(parents=True, exist_ok=True)
        elif not target_dir.is_dir():
            return False, "Folder does not exist."
        fd, tmp_name = tempfile.mkstemp(prefix=".keep_voice_write_check_", dir=str(target_dir))
        os.close(fd)
        try:
            os.unlink(tmp_name)
        except OSError:
            pass
        return True, ""
    except OSError as exc:
        return False, str(exc)


def load_saved_output_dir(settings_file: Path | None = None) -> tuple[Path | None, str | None]:
    """
    Load persisted custom output folder from local settings.json.
    Returns (path_or_none, fallback_notice_or_none).
    If the saved folder no longer exists or is not writable, falls back to None with a notice.
    """
    sf = settings_file or get_settings_file()
    data = read_json_file_bounded(sf)
    if not data:
        return None, None
    try:
        raw_dir = data.get("output_dir")
        if not raw_dir or not isinstance(raw_dir, str):
            return None, None
        if is_network_path(raw_dir):
            return (
                None,
                "Previous save folder used a network share, which is blocked in offline mode. Switched back to default.",
            )
        candidate = Path(raw_dir)
        if not candidate.exists() or not candidate.is_dir():
            return (
                None,
                f"Previous save folder was not found ({candidate}). Switched back to default.",
            )
        writable, _ = check_dir_writable(candidate, create_if_missing=False)
        if not writable:
            return (
                None,
                f"Previous save folder is not writable ({candidate}). Switched back to default.",
            )
        return candidate, None
    except Exception:
        return None, None


def save_output_dir_setting(output_dir: Path | None, settings_file: Path | None = None) -> None:
    """Persist the user's chosen output folder locally (None = default Downloads subfolder)."""
    if output_dir is not None and is_network_path(output_dir):
        return
    sf = settings_file or get_settings_file()
    try:
        sf.parent.mkdir(parents=True, exist_ok=True)
        data = read_json_file_bounded(sf) or {}
        data["output_dir"] = str(output_dir) if output_dir is not None else None
        sf.write_text(json.dumps(data, indent=2), encoding="utf-8")
    except OSError:
        pass


def load_user_prefs(prefs_path: Path | None = None) -> dict:
    """Load persisted desktop UI preferences (e.g. chosen language) offline."""
    target = prefs_path or PREFS_PATH
    return read_json_file_bounded(target) or {}


def save_user_prefs(updates: dict, prefs_path: Path | None = None) -> None:
    """Persist desktop UI preferences locally in ~/.keepvoice_prefs.json."""
    target = prefs_path or PREFS_PATH
    try:
        data = load_user_prefs(target)
        data.update(updates)
        target.write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding="utf-8")
    except OSError:
        pass


_GENERATED_OUTPUT_RE = re.compile(
    r"(?:_no_music|\\s*\\(clean\\)|_preview_\\d+s_clean)(?:_Part_\\d+)?(?:\\s*\\(\\d+\\)|_\\d+)?$",
    re.IGNORECASE,
)


def is_generated_output_file(path: Path) -> bool:
    """Return True if path looks like a cleaned file already produced by keep-voice.com."""
    return bool(_GENERATED_OUTPUT_RE.search(path.stem))


def parse_dropped_paths(
    raw_data: str,
    tk_splitlist=None,
    blocked_out: list[str] | None = None,
) -> list[Path]:
    """
    Parse macOS / Windows TkDnD drop strings safely (uses root.tk.splitlist when
    available, with a brace-aware fallback; handles spaces, umlauts, emojis, and local file:// URIs).
    """
    if not raw_data:
        return []
    tokens: list[str] = []
    if tk_splitlist is not None:
        try:
            tokens = [str(t) for t in tk_splitlist(raw_data)]
        except Exception:
            tokens = []
    if not tokens:
        i = 0
        n = len(raw_data)
        while i < n:
            while i < n and raw_data[i].isspace():
                i += 1
            if i >= n:
                break
            if raw_data[i] == "{":
                i += 1
                start = i
                depth = 1
                while i < n and depth > 0:
                    if raw_data[i] == "{":
                        depth += 1
                    elif raw_data[i] == "}":
                        depth -= 1
                        if depth == 0:
                            break
                    i += 1
                tokens.append(raw_data[start:i])
                if i < n and raw_data[i] == "}":
                    i += 1
            else:
                start = i
                while i < n and not raw_data[i].isspace():
                    i += 1
                tokens.append(raw_data[start:i])

    paths: list[Path] = []
    seen: set[str] = set()
    for tok in tokens:
        cleaned = tok.strip().strip('"').strip("'")
        if not cleaned:
            continue
        if is_network_path(cleaned):
            if blocked_out is not None:
                blocked_out.append(cleaned)
            continue
        if cleaned.lower().startswith("file:"):
            parsed = urlsplit(cleaned)
            cleaned = unquote(parsed.path or "")
            if is_network_path(cleaned):
                if blocked_out is not None:
                    blocked_out.append(tok)
                continue
            if platform.system() == "Windows" and re.match(r"^/[A-Za-z]:", cleaned):
                cleaned = cleaned[1:]
        if not cleaned or is_network_path(cleaned):
            if cleaned and blocked_out is not None:
                blocked_out.append(cleaned)
            continue
        p = Path(cleaned)
        key = str(p)
        if key not in seen:
            seen.add(key)
            paths.append(p)
    return paths


def collect_media(
    root: Path,
    limit: int = MAX_QUEUE_ITEMS,
    skip_dirs: set[Path] | None = None,
) -> tuple[list[Path], bool]:
    """
    Deterministically walk a folder without following symlinks or junctions, skipping hidden/._ files,
    already-cleaned outputs, and mirrored ' - cleaned' output folders.
    Returns (files, truncated).
    """
    if is_network_path(root) or is_link_or_junction(root):
        return [], False
    found: list[Path] = []
    skip_resolved: set[str] = set()
    if skip_dirs:
        for sd in skip_dirs:
            if is_network_path(sd):
                continue
            try:
                skip_resolved.add(str(sd.resolve(strict=False)))
            except OSError:
                pass

    for dirpath, dirnames, filenames in os.walk(root, followlinks=False):
        dp = Path(dirpath)
        kept_dirs: list[str] = []
        for d in sorted(dirnames, key=lambda s: (s.lower(), s)):
            if d.startswith(".") or d.lower().endswith(" - cleaned"):
                continue
            cand_dir = dp / d
            if is_link_or_junction(cand_dir):
                continue
            try:
                if str(cand_dir.resolve(strict=False)) in skip_resolved:
                    continue
            except OSError:
                pass
            kept_dirs.append(d)
        dirnames[:] = kept_dirs

        for name in sorted(filenames, key=lambda s: (s.lower(), s)):
            if name.startswith((".", "._")):
                continue
            p = dp / name
            if p.suffix.lower() not in SUPPORTED_MEDIA_EXTS:
                continue
            if is_generated_output_file(p):
                continue
            if is_link_or_junction(p) or not p.is_file():
                continue
            if len(found) >= limit:
                return found, True
            found.append(p)
    return found, False


def collect_media_entries(
    raw_paths: list[Path],
    limit: int = MAX_QUEUE_ITEMS,
    skip_dirs: set[Path] | None = None,
) -> tuple[list[tuple[Path, Path | None]], bool]:
    """
    Expand files and folders into (media_path, batch_root) tuples in deterministic order.
    Individual files carry batch_root=None; files inside a folder carry batch_root=folder.
    """
    out: list[tuple[Path, Path | None]] = []
    seen: set[str] = set()
    truncated = False
    for p in raw_paths:
        remaining = limit - len(out)
        if remaining <= 0:
            truncated = True
            break
        if is_network_path(p) or is_link_or_junction(p):
            continue
        if p.is_dir():
            folder_files, folder_trunc = collect_media(p, limit=remaining, skip_dirs=skip_dirs)
            for child in folder_files:
                if is_network_path(child) or is_link_or_junction(child):
                    continue
                key = str(child.resolve())
                if key not in seen:
                    seen.add(key)
                    out.append((child, p))
            if folder_trunc:
                truncated = True
        elif p.is_file() and p.suffix.lower() in SUPPORTED_MEDIA_EXTS:
            if p.name.startswith((".", "._")):
                continue
            key = str(p.resolve())
            if key not in seen:
                seen.add(key)
                out.append((p, None))
    return out, truncated


def expand_media_paths(raw_paths: list[Path], limit: int = MAX_QUEUE_ITEMS) -> list[Path]:
    """Collect valid media files from dropped files or folders in deterministic sorted order."""
    entries, _ = collect_media_entries(raw_paths, limit=limit)
    return [p for p, _ in entries]


_WINDOWS_RESERVED_STEMS = frozenset(
    {"CON", "PRN", "AUX", "NUL", *(f"COM{i}" for i in range(1, 10)), *(f"LPT{i}" for i in range(1, 10))}
)


def _assert_no_symlink_components(path: Path, boundary: Path | None = None) -> None:
    """Reject network paths, symlinked/junction leaf files/dirs, and link traversal inside a root boundary."""
    reject_network_path(path, label=path.name)
    if is_link_or_junction(path):
        raise RuntimeError(f"Refusing to follow symbolic link or junction: {path.name}")
    if boundary is not None:
        reject_network_path(boundary, label=boundary.name)
        boundary_resolved = boundary.resolve(strict=False)
        target_resolved = path.resolve(strict=False)
        try:
            target_resolved.relative_to(boundary_resolved)
        except ValueError as exc:
            raise RuntimeError(f"Refusing path outside allowed folder: {path.name}") from exc
        cur = boundary
        try:
            rel_parts = path.relative_to(boundary).parts
        except ValueError:
            rel_parts = ()
        for part in rel_parts:
            cur = cur / part
            if is_link_or_junction(cur):
                raise RuntimeError(f"Refusing to traverse symbolic link or junction: {part}")


def _safe_ffmpeg_path(path: Path) -> str:
    """Format a resolved local filesystem path safely for FFmpeg/FFprobe arguments."""
    reject_network_path(path, label=path.name)
    resolved = path.resolve(strict=False)
    reject_network_path(resolved, label=path.name)
    if platform.system() == "Windows":
        return str(resolved)
    return f"file:{resolved}"


def sanitize_filename_part(text: str) -> str:
    cleaned = re.sub(r"[\\x00-\\x1f\\x7f]+", "", text or "")
    cleaned = re.sub(r'[\\\\/:*?"<>|]+', "_", cleaned.strip())
    cleaned = re.sub(r"\\s+", " ", cleaned).strip(" .-")
    if cleaned.upper() in _WINDOWS_RESERVED_STEMS:
        cleaned = f"{cleaned}_file"
    return cleaned


def resolve_item_output_dir(base_dest: Path, item: QueueItem) -> Path:
    """
    For individual files, save directly in base_dest.
    For folder batches, mirror folder structure under <base_dest>/<FolderName> - cleaned/<rel_parent>.
    """
    if item.batch_root is None:
        return base_dest
    folder_label = sanitize_filename_part(item.batch_root.name) or "Folder"
    mirrored_root = base_dest / f"{folder_label} - cleaned"
    try:
        rel_parent = item.path.parent.relative_to(item.batch_root)
    except ValueError:
        return mirrored_root
    safe_parts = [sanitize_filename_part(part) or "folder" for part in rel_parent.parts if part not in ("", ".", "..")]
    out_dir = mirrored_root.joinpath(*safe_parts) if safe_parts else mirrored_root
    _assert_no_symlink_components(out_dir, boundary=base_dest)
    return out_dir


def format_output_stem(
    original_stem: str,
    naming_style: str,
    order_style: str,
    order_number: int,
    total_items: int,
    custom_base: str = "",
    preview_only: bool = False,
) -> str:
    """
    Build clean, human-friendly output filename stem with optional order indicators.
    Auto-pads numeric prefixes (01_, 02_, or 001_ for 100+ videos) so Finder/Explorer sort cleanly.
    """
    safe_orig = sanitize_filename_part(original_stem) or "video"
    safe_custom = sanitize_filename_part(custom_base)

    if naming_style == "custom_base" and safe_custom:
        base = safe_custom
    elif naming_style == "suffix_clean":
        base = f"{safe_orig} (clean)"
    elif naming_style == "original_only":
        base = safe_orig
    else:
        base = f"{safe_orig}_no_music"

    if preview_only:
        base = f"{safe_orig}_preview_{PREVIEW_LIMIT_SECONDS}s_clean"

    max_num = max(order_number, order_number + max(0, total_items - 1))
    pad_width = max(2, len(str(max_num)))
    padded = str(order_number).zfill(pad_width)

    if order_style == "prefix_padded":
        return f"{padded}_{base}"
    if order_style == "prefix_dash":
        return f"{order_number} - {base}"
    if order_style == "suffix_part":
        return f"{base}_Part_{order_number}"

    if naming_style == "custom_base" and safe_custom and total_items > 1 and not preview_only:
        return f"{base}_{padded}"
    return base


def build_unique_output_path(
    dest_dir: Path,
    stem: str,
    out_ext: str,
    src_path: Path | None = None,
    reserve: bool = True,
) -> Path:
    """
    Ensure we NEVER overwrite an existing file or the original source video.
    Uses atomic exclusive file creation (open(..., "xb")) and falls back to 'name (2).ext'.
    """
    reject_network_path(dest_dir, label=dest_dir.name)
    dest_dir.mkdir(parents=True, exist_ok=True)
    dest_resolved = dest_dir.resolve(strict=False)
    stem = sanitize_filename_part(stem) or "video"
    raw_ext = re.sub(r"[^a-zA-Z0-9]", "", (out_ext or "").lstrip(".")) or "mp4"
    out_ext = f".{raw_ext.lower()}"
    src_resolved = src_path.resolve(strict=False) if src_path is not None else None
    counter = 1
    while True:
        filename = f"{stem}{out_ext}" if counter == 1 else f"{stem} ({counter}){out_ext}"
        candidate = dest_dir / filename
        cand_resolved = candidate.resolve(strict=False)
        if cand_resolved.parent != dest_resolved:
            raise RuntimeError("Refusing to write output file outside chosen folder.")
        same_as_src = (
            src_resolved is not None and cand_resolved == src_resolved
        )
        if not same_as_src:
            if reserve:
                try:
                    with open(candidate, "xb"):
                        pass
                    return candidate
                except FileExistsError:
                    pass
            elif not candidate.exists():
                return candidate
        counter += 1


def find_ffmpeg_binary(name: str = "ffmpeg") -> str:
    exe_name = f"{name}.exe" if platform.system() == "Windows" else name
    env_var = "KEEP_VOICE_FFMPEG_PATH" if name == "ffmpeg" else "KEEP_VOICE_FFPROBE_PATH"
    override = os.environ.get(env_var, "").strip()
    if override and not is_network_path(override) and Path(override).is_file():
        return override

    # LGPLv2.1 Section 6 replaceability: prefer standalone external bin/ alongside the app binary
    app_exe_dir = Path(sys.executable).resolve().parent
    bundle_root = get_bundle_root()
    for candidate_path in (
        app_exe_dir / "bin" / exe_name,
        app_exe_dir / exe_name,
        app_exe_dir.parent / "Resources" / "bin" / exe_name,
        bundle_root / "bin" / exe_name,
        bundle_root / exe_name,
        bundle_root.parent / "Resources" / "bin" / exe_name,
    ):
        if candidate_path.is_file():
            return str(candidate_path)

    found = shutil.which(name)
    if found and not is_network_path(found):
        return found
    for candidate in (
        f"/opt/homebrew/bin/{name}",
        f"/usr/local/bin/{name}",
        f"C:\\\\ffmpeg\\\\bin\\\\{name}.exe",
    ):
        if Path(candidate).is_file():
            return candidate
    return name


def select_hardware_h264_encoder(ffmpeg_bin: str) -> list[str] | None:
    """
    Selects an LGPLv2.1-compatible OS hardware H.264 encoder when lossless stream copy
    is rejected by the MP4 muxer. Never uses GPL or nonfree software video encoders.
    """
    sys_name = platform.system()
    if sys_name == "Darwin":
        encoder_name = "h264_videotoolbox"
        encoder_args = ["-c:v", "h264_videotoolbox", "-q:v", "65", "-pix_fmt", "yuv420p"]
    elif sys_name == "Windows":
        encoder_name = "h264_mf"
        encoder_args = ["-c:v", "h264_mf", "-b:v", "8000k", "-pix_fmt", "yuv420p"]
    else:
        return None

    try:
        res = subprocess.run(
            [ffmpeg_bin, "-hide_banner", "-encoders"],
            capture_output=True,
            text=True,
            timeout=10,
        )
        if res.returncode == 0 and encoder_name in (res.stdout or ""):
            return encoder_args
    except Exception:
        pass
    return None


def probe_duration_seconds(ffprobe_bin: str, video_path: Path) -> float:
    try:
        _assert_no_symlink_components(video_path)
        _assert_not_playlist_file(video_path)
        res = subprocess.run(
            [
                ffprobe_bin,
                "-v",
                "error",
                "-protocol_whitelist",
                "file",
                "-show_entries",
                "format=duration",
                "-of",
                "default=noprint_wrappers=1:nokey=1",
                "--",
                _safe_ffmpeg_path(video_path),
            ],
            capture_output=True,
            text=True,
            timeout=10,
        )
        val = float((res.stdout or "0").strip())
        return val if val > 0 else 0.0
    except Exception:
        return 0.0


def has_audio_stream(ffprobe_bin: str, video_path: Path) -> bool:
    try:
        _assert_no_symlink_components(video_path)
        _assert_not_playlist_file(video_path)
    except RuntimeError:
        return False
    try:
        res = subprocess.run(
            [
                ffprobe_bin,
                "-v",
                "error",
                "-protocol_whitelist",
                "file",
                "-select_streams",
                "a:0",
                "-show_entries",
                "stream=codec_type",
                "-of",
                "default=noprint_wrappers=1:nokey=1",
                "--",
                _safe_ffmpeg_path(video_path),
            ],
            capture_output=True,
            text=True,
            timeout=10,
        )
        if res.returncode != 0:
            return True
        return "audio" in (res.stdout or "").lower()
    except Exception:
        return True


def check_free_disk_space(
    dest_dir: Path, tmp_root: Path, src_bytes: int, clip_duration_sec: float
) -> None:
    dur = clip_duration_sec if clip_duration_sec > 0 else 120.0
    est_wav_bytes = int(dur * TARGET_SAMPLE_RATE * 2 * 2)
    needed_tmp = est_wav_bytes * 2 + 64 * 1024 * 1024
    needed_dest = src_bytes + 64 * 1024 * 1024
    try:
        tmp_free = shutil.disk_usage(tmp_root).free
        if tmp_free < needed_tmp:
            raise RuntimeError(
                "Not enough temporary disk space to clean this video. Please free up space and try again."
            )
    except OSError:
        pass
    try:
        dest_free = shutil.disk_usage(dest_dir).free
        if dest_free < needed_dest:
            raise RuntimeError(
                "Not enough free space in your save folder. Please pick another folder or free up space."
            )
    except OSError:
        pass


def preflight_batch_checks(
    dest_dir: Path,
    items: list[QueueItem],
    preview_only: bool,
    tmp_root: Path | None = None,
) -> tuple[bool, str]:
    """
    Verify target save folder is writable (create & delete temp file) and has enough
    free disk space for the batch before starting processing.
    """
    writable, err = check_dir_writable(dest_dir, create_if_missing=True)
    if not writable:
        return (
            False,
            f"Cannot write to your save folder:\\n{dest_dir}\\n\\n{err}\\n\\nPlease choose a different Save Location.",
        )

    if preview_only and items:
        needed_dest = min(items[0].size_bytes, 32 * 1024 * 1024) + 64 * 1024 * 1024
    else:
        needed_dest = sum(max(0, it.size_bytes) for it in items) + 64 * 1024 * 1024

    try:
        dest_free = shutil.disk_usage(dest_dir).free
        if dest_free < needed_dest:
            return (
                False,
                f"Not enough free space in your save folder ({dest_dir}).\\n"
                f"Estimated needed: {format_size(needed_dest)} · Available: {format_size(dest_free)}.\\n\\n"
                "Please pick another folder or free up disk space.",
            )
    except OSError:
        pass

    if items:
        tmp_dir = tmp_root or Path(tempfile.gettempdir())
        max_dur = max(
            (
                min(PREVIEW_LIMIT_SECONDS, it.duration_sec or PREVIEW_LIMIT_SECONDS)
                if preview_only
                else (it.duration_sec or 120.0)
            )
            for it in items
        )
        est_wav_bytes = int(max_dur * TARGET_SAMPLE_RATE * 2 * 2)
        needed_tmp = est_wav_bytes * 2 + 64 * 1024 * 1024
        try:
            tmp_free = shutil.disk_usage(tmp_dir).free
            if tmp_free < needed_tmp:
                return (
                    False,
                    f"Not enough temporary disk space ({format_size(tmp_free)} available, "
                    f"need about {format_size(needed_tmp)}). Please free up space and try again.",
                )
        except OSError:
            pass

    return True, ""


def reveal_in_file_manager(path: Path) -> None:
    """Reveal a local file or open a local folder in Finder / File Explorer using safe list arguments."""
    if is_network_path(path):
        return
    path = path.resolve(strict=False)
    if is_network_path(path) or not path.exists():
        return
    if sys.platform == "darwin":
        if path.is_file():
            subprocess.Popen(["open", "-R", "--", str(path)])
        else:
            subprocess.Popen(["open", "--", str(path)])
    elif sys.platform == "win32":
        path_str = str(path)
        if path.is_file() and "," not in path_str:
            subprocess.Popen(["explorer", f"/select,{path}"])
        elif path.is_file():
            subprocess.Popen(["explorer", str(path.parent)])
        else:
            subprocess.Popen(["explorer", path_str])
    else:
        subprocess.Popen(["xdg-open", str(path.parent if path.is_file() else path)])


def format_size(num_bytes: int) -> str:
    val = float(num_bytes)
    for unit in ("B", "KB", "MB", "GB"):
        if val < 1024 or unit == "GB":
            return f"{val:.1f} {unit}" if unit != "B" else f"{int(val)} B"
        val /= 1024
    return f"{val:.1f} GB"


def format_duration(sec: float) -> str:
    if sec <= 0:
        return "--:--"
    total = int(round(sec))
    h, rem = divmod(total, 3600)
    m, s = divmod(rem, 60)
    return f"{h}:{m:02d}:{s:02d}" if h > 0 else f"{m:02d}:{s:02d}"


def truncate_middle(text: str, max_len: int = 40) -> str:
    if len(text) <= max_len:
        return text
    keep = (max_len - 3) // 2
    return f"{text[:keep]}...{text[-keep:]}"


class AlertDialog(ctk.CTkToplevel):
    """Branded dark dialog replacing default system alert popups."""

    def __init__(self, master: ctk.CTk, title: str, message: str, is_error: bool = False):
        super().__init__(master)
        self.title(title)
        self.geometry("440x220")
        self.resizable(False, False)
        self.configure(fg_color="#13161B")
        self.transient(master)
        self.grab_set()

        frame = ctk.CTkFrame(self, fg_color="transparent")
        frame.pack(fill="both", expand=True, padx=24, pady=20)

        accent = "#F87171" if is_error else "#14B8A6"
        ctk.CTkLabel(
            frame,
            text=title,
            font=("SF Pro Display", 16, "bold"),
            text_color=accent,
            anchor="w",
        ).pack(fill="x")

        ctk.CTkLabel(
            frame,
            text=message,
            font=("SF Pro Text", 13),
            text_color="#E2E8F0",
            wraplength=390,
            justify="left",
            anchor="w",
        ).pack(fill="x", pady=(10, 16))

        ctk.CTkButton(
            frame,
            text="OK",
            height=38,
            fg_color="#14B8A6",
            hover_color="#0D9488",
            text_color="#042F2E",
            font=("SF Pro Text", 13, "bold"),
            command=self.destroy,
        ).pack(fill="x", side="bottom")


class LanguagePickerDialog(ctk.CTkToplevel):
    """First-launch offline language selector persisted in ~/.keepvoice_prefs.json."""

    def __init__(self, master: ctk.CTk, initial_lang: str, on_confirm) -> None:
        super().__init__(master)
        self._on_confirm = on_confirm
        self._selected = initial_lang if initial_lang in DESKTOP_LANG_CODE_TO_LABEL else "en"
        t = DESKTOP_TRANSLATIONS[self._selected]

        self.title(t["picker_title"])
        self.geometry("460x420")
        self.resizable(False, False)
        self.configure(fg_color="#13161B")
        self.transient(master)
        self.grab_set()
        self.protocol("WM_DELETE_WINDOW", self._confirm)

        frame = ctk.CTkFrame(self, fg_color="transparent")
        frame.pack(fill="both", expand=True, padx=24, pady=22)

        self._heading_lbl = ctk.CTkLabel(
            frame,
            text=t["picker_heading"],
            font=("SF Pro Display", 17, "bold"),
            text_color="#F8FAFC",
            anchor="w",
        )
        self._heading_lbl.pack(fill="x")

        self._sub_lbl = ctk.CTkLabel(
            frame,
            text=t["picker_sub"],
            font=("SF Pro Text", 12),
            text_color="#94A3B8",
            wraplength=410,
            justify="left",
            anchor="w",
        )
        self._sub_lbl.pack(fill="x", pady=(6, 14))

        self._btn_by_code: dict[str, ctk.CTkButton] = {}
        grid = ctk.CTkFrame(frame, fg_color="transparent")
        grid.pack(fill="both", expand=True)
        grid.grid_columnconfigure((0, 1), weight=1, uniform="lang_cols")

        for idx, (code, label) in enumerate(DESKTOP_UI_LANGUAGES):
            btn = ctk.CTkButton(
                grid,
                text=f"{label}  ({code.upper()})",
                height=44,
                corner_radius=8,
                border_width=1,
                font=("SF Pro Text", 13, "bold"),
                command=lambda c=code: self._pick(c),
            )
            btn.grid(row=idx // 2, column=idx % 2, padx=5, pady=5, sticky="ew")
            self._btn_by_code[code] = btn

        self._confirm_btn = ctk.CTkButton(
            frame,
            text=t["picker_btn"],
            height=42,
            fg_color="#14B8A6",
            hover_color="#0D9488",
            text_color="#042F2E",
            font=("SF Pro Text", 13, "bold"),
            command=self._confirm,
        )
        self._confirm_btn.pack(fill="x", side="bottom", pady=(12, 0))
        self._sync_selection()

    def _pick(self, code: str) -> None:
        self._selected = code
        self._sync_selection()

    def _sync_selection(self) -> None:
        t = DESKTOP_TRANSLATIONS.get(self._selected, DESKTOP_TRANSLATIONS["en"])
        self.title(t["picker_title"])
        self._heading_lbl.configure(text=t["picker_heading"])
        self._sub_lbl.configure(text=t["picker_sub"])
        self._confirm_btn.configure(text=t["picker_btn"])
        for code, btn in self._btn_by_code.items():
            if code == self._selected:
                btn.configure(
                    fg_color="#0F2D2B",
                    hover_color="#134E4A",
                    border_color="#14B8A6",
                    text_color="#5EEAD4",
                )
            else:
                btn.configure(
                    fg_color="#1A1E25",
                    hover_color="#262C36",
                    border_color="#2E3644",
                    text_color="#E2E8F0",
                )

    def _confirm(self) -> None:
        save_user_prefs({"language": self._selected})
        cb = self._on_confirm
        chosen = self._selected
        self.destroy()
        cb(chosen)


class KeepVoiceDesktopApp(_BaseCTk):
    def __init__(self) -> None:
        super().__init__()
        ctk.set_appearance_mode("dark")
        ctk.set_default_color_theme("blue")

        prefs = load_user_prefs()
        saved_lang = prefs.get("language")
        self._needs_lang_picker = saved_lang not in DESKTOP_LANG_CODE_TO_LABEL
        self.current_lang: str = saved_lang if saved_lang in DESKTOP_LANG_CODE_TO_LABEL else "en"

        self.title("keep-voice.com — Free & Open-Source Offline Video Music Remover")
        self.geometry("1100x730")
        self.minsize(960, 650)
        self.configure(fg_color="#0B0D10")

        self._app_icon: tk.PhotoImage | None = None
        self._apply_window_icon()

        self.ffmpeg_bin = find_ffmpeg_binary("ffmpeg")
        self.ffprobe_bin = find_ffmpeg_binary("ffprobe")
        self.cpu_cores: int = os.cpu_count() or 4

        self.queue: list[QueueItem] = []
        self.default_output_dir: Path = default_export_dir()
        saved_dir, fallback_notice = load_saved_output_dir()
        self.output_dir: Path | None = saved_dir
        self.save_location_notice: str | None = fallback_notice
        self.last_output_file: Path | None = None
        self.last_output_dir: Path | None = None
        self.last_saved_count: int = 0

        self.is_running = False
        self.cancel_requested = False
        self.active_proc: subprocess.Popen | None = None
        self.current_tmp_dir: Path | None = None
        self.details_visible = False
        self.advanced_visible = False
        self.log_lines: list[str] = []

        self._voice_label_to_key: dict[str, str] = dict(VOICE_STYLE_OPTIONS)
        self._power_label_to_key: dict[str, str] = dict(POWER_MODE_OPTIONS)
        self._naming_label_to_key: dict[str, str] = dict(NAMING_STYLE_OPTIONS)
        self._order_label_to_key: dict[str, str] = dict(ORDER_STYLE_OPTIONS)

        self._build_ui()
        self._setup_drag_and_drop()
        self._apply_language(self.current_lang)
        self.protocol("WM_DELETE_WINDOW", self._on_close)
        if self._needs_lang_picker:
            self.after(150, self._open_language_picker)

    def get_effective_output_dir(self, create: bool = False) -> Path:
        target = self.output_dir or self.default_output_dir
        if create:
            target.mkdir(parents=True, exist_ok=True)
        return target

    def _apply_window_icon(self) -> None:
        icon_png = find_app_icon_png()
        if icon_png is None:
            return
        try:
            self._app_icon = tk.PhotoImage(file=str(icon_png))
            self.iconphoto(True, self._app_icon)
        except Exception:
            pass

    def _show_alert(self, title: str, message: str, is_error: bool = False) -> None:
        AlertDialog(self, title, message, is_error=is_error)

    def _setup_drag_and_drop(self) -> None:
        if not HAS_DND or DND_FILES is None:
            return
        for widget in (self, self.drop_box, self.left_card):
            try:
                widget.drop_target_register(DND_FILES)  # type: ignore[attr-defined]
                widget.dnd_bind("<<DropEnter>>", self._on_dnd_enter)  # type: ignore[attr-defined]
                widget.dnd_bind("<<DropLeave>>", self._on_dnd_leave)  # type: ignore[attr-defined]
                widget.dnd_bind("<<Drop>>", self._on_dnd_drop)  # type: ignore[attr-defined]
            except Exception:
                pass

    def _on_dnd_enter(self, _event=None):
        if not self.is_running:
            self.drop_box.configure(border_color="#14B8A6", fg_color="#0D1C1E")
        return "copy"

    def _on_dnd_leave(self, _event=None):
        self.drop_box.configure(border_color="#222934", fg_color="#0B0D10")
        return "copy"

    def _on_dnd_drop(self, event):
        self.drop_box.configure(border_color="#222934", fg_color="#0B0D10")
        if self.is_running:
            self._show_alert(APP_NAME, "Please wait for the current batch to finish before dropping more files.")
            return "copy"
        raw = getattr(event, "data", "") or ""
        blocked_network: list[str] = []
        dropped = parse_dropped_paths(
            raw, tk_splitlist=self.tk.splitlist, blocked_out=blocked_network
        )
        if blocked_network:
            self._show_alert(
                self._tr("network_path_blocked_title"),
                self._tr("network_path_blocked_body"),
                is_error=True,
            )
            if not dropped:
                return "copy"
        remaining = max(0, MAX_QUEUE_ITEMS - len(self.queue))
        if remaining <= 0:
            self._show_alert(
                "Queue Limit Reached",
                f"The queue already holds the maximum of {MAX_QUEUE_ITEMS:,} files. Clean or clear the current queue first.",
            )
            return "copy"
        skip_dirs = {self.get_effective_output_dir(create=False), self.default_output_dir}
        entries, truncated = collect_media_entries(dropped, limit=remaining, skip_dirs=skip_dirs)
        if not entries:
            self._show_alert(
                APP_NAME,
                "No supported new video or audio files were found (MP4, MOV, MKV, WEBM, MP3, WAV).",
            )
            return "copy"
        self._enqueue_entries(entries, replace=False, truncated=truncated)
        return "copy"

    def _build_ui(self) -> None:
        header = ctk.CTkFrame(self, fg_color="#13161B", corner_radius=0, height=62)
        header.pack(fill="x", side="top")
        header.pack_propagate(False)

        header_inner = ctk.CTkFrame(header, fg_color="transparent")
        header_inner.pack(fill="both", expand=True, padx=24)

        self.support_btn = ctk.CTkButton(
            header_inner,
            text="Support (Ko-fi)",
            width=136,
            height=34,
            fg_color="#1F242D",
            hover_color="#2B323F",
            border_width=1,
            border_color="#334155",
            font=("SF Pro Text", 12, "bold"),
            command=self._open_support_page,
        )
        self.support_btn.pack(side="right", pady=14)

        self.lang_var = ctk.StringVar(value=DESKTOP_LANG_CODE_TO_LABEL[self.current_lang])
        self.lang_menu = ctk.CTkOptionMenu(
            header_inner,
            variable=self.lang_var,
            values=[lbl for _, lbl in DESKTOP_UI_LANGUAGES],
            width=148,
            height=34,
            dynamic_resizing=False,
            fg_color="#1A1E25",
            button_color="#232B38",
            button_hover_color="#2F394A",
            font=("SF Pro Text", 12, "bold"),
            command=self._on_header_language_changed,
        )
        self.lang_menu.pack(side="right", padx=(0, 8), pady=14)

        ctk.CTkLabel(
            header_inner,
            text="keep-voice.com",
            font=("SF Pro Display", 19, "bold"),
            text_color="#F3F4F6",
        ).pack(side="left")

        self.header_subtitle_lbl = ctk.CTkLabel(
            header_inner,
            text="  ·  Free & Open Source (GPL-3.0-or-later)  ·  100% Offline",
            font=("SF Pro Text", 12),
            text_color="#94A3B8",
        )
        self.header_subtitle_lbl.pack(side="left")

        body = ctk.CTkFrame(self, fg_color="transparent")
        body.pack(fill="both", expand=True, padx=24, pady=18)
        body.grid_columnconfigure(0, weight=7, uniform="cols")
        body.grid_columnconfigure(1, weight=5, uniform="cols")
        body.grid_rowconfigure(0, weight=1)

        # LEFT CARD
        self.left_card = ctk.CTkFrame(
            body, fg_color="#13161B", corner_radius=12, border_width=1, border_color="#202630"
        )
        self.left_card.grid(row=0, column=0, sticky="nsew", padx=(0, 10))

        left_pad = ctk.CTkFrame(self.left_card, fg_color="transparent")
        left_pad.pack(fill="both", expand=True, padx=20, pady=18)

        # 1. Interactive Drop Zone & Dual Input Action Strip (Add Files + Add Folder)
        self.drop_box = ctk.CTkFrame(
            left_pad, fg_color="#0B0D10", corner_radius=10, border_width=1, border_color="#222934"
        )
        self.drop_box.pack(fill="x")

        drop_inner = ctk.CTkFrame(self.drop_box, fg_color="transparent")
        drop_inner.pack(fill="x", padx=18, pady=14)

        self.hero_title = ctk.CTkLabel(
            drop_inner,
            text="Drop videos or a folder here to remove music",
            font=("SF Pro Display", 17, "bold"),
            text_color="#F3F4F6",
            anchor="w",
        )
        self.hero_title.pack(fill="x")

        dnd_hint = (
            "Drag and drop files or an entire folder here, or use Add Files / Add Folder below."
            if HAS_DND
            else "Choose files or a folder (MP4, MOV, MKV, WEBM, MP3, WAV) to clean in sorted order."
        )
        self.hero_subtitle = ctk.CTkLabel(
            drop_inner,
            text=dnd_hint,
            font=("SF Pro Text", 12),
            text_color="#94A3B8",
            anchor="w",
        )
        self.hero_subtitle.pack(fill="x", pady=(4, 12))

        self.action_strip = ctk.CTkFrame(drop_inner, fg_color="transparent")
        self.action_strip.pack(fill="x")

        self.main_action_btn = ctk.CTkButton(
            self.action_strip,
            text="Add Files...",
            height=40,
            fg_color="#14B8A6",
            hover_color="#0D9488",
            text_color="#042F2E",
            font=("SF Pro Text", 13, "bold"),
            command=self._handle_main_action,
        )
        self.main_action_btn.pack(side="left")

        self.add_files_btn = ctk.CTkButton(
            self.action_strip,
            text="Add Files...",
            width=102,
            height=40,
            fg_color="#1A1E25",
            hover_color="#262C36",
            border_width=1,
            border_color="#2E3644",
            font=("SF Pro Text", 12, "bold"),
            command=lambda: self._pick_videos(replace=False),
        )

        self.add_folder_btn = ctk.CTkButton(
            self.action_strip,
            text="Add Folder...",
            width=114,
            height=40,
            fg_color="#1A1E25",
            hover_color="#262C36",
            border_width=1,
            border_color="#2E3644",
            font=("SF Pro Text", 12, "bold"),
            command=self._choose_input_folder,
        )

        self.stop_btn = ctk.CTkButton(
            self.action_strip,
            text="Stop",
            width=88,
            height=40,
            fg_color="#2B161B",
            hover_color="#3F1E25",
            text_color="#FDA4AF",
            font=("SF Pro Text", 12, "bold"),
            command=self._cancel_job,
        )

        # 2. Prominent Always-Visible Save Location Bar (Directly above Queue & Progress)
        self.save_location_card = ctk.CTkFrame(
            left_pad, fg_color="#0E1116", corner_radius=10, border_width=1, border_color="#222934"
        )
        self.save_location_card.pack(fill="x", pady=(12, 0))

        save_inner = ctk.CTkFrame(self.save_location_card, fg_color="transparent")
        save_inner.pack(fill="x", padx=14, pady=10)

        save_top = ctk.CTkFrame(save_inner, fg_color="transparent")
        save_top.pack(fill="x")

        self.save_title_lbl = ctk.CTkLabel(
            save_top,
            text="Save Location",
            font=("SF Pro Text", 12, "bold"),
            text_color="#CBD5E1",
            anchor="w",
        )
        self.save_title_lbl.pack(side="left")

        self.save_mode_badge = ctk.CTkLabel(
            save_top,
            text="· Default",
            font=("SF Pro Text", 11, "bold"),
            text_color="#14B8A6",
            anchor="w",
        )
        self.save_mode_badge.pack(side="left", padx=(6, 0))

        self.change_save_btn = ctk.CTkButton(
            save_top,
            text="Change",
            width=76,
            height=26,
            fg_color="#1A1E25",
            hover_color="#262C36",
            border_width=1,
            border_color="#2E3644",
            font=("SF Pro Text", 11, "bold"),
            command=self._choose_output_dir,
        )
        self.change_save_btn.pack(side="right")

        self.reset_save_btn = ctk.CTkButton(
            save_top,
            text="↺ Reset",
            height=26,
            fg_color="transparent",
            hover_color="#1E2530",
            border_width=1,
            border_color="#2E3644",
            text_color="#94A3B8",
            font=("SF Pro Text", 11),
            command=self._reset_output_dir,
        )

        self.save_path_label = ctk.CTkLabel(
            save_inner,
            text=str(self.get_effective_output_dir(create=False)),
            font=("Courier New", 11),
            text_color="#E2E8F0",
            anchor="w",
            justify="left",
            wraplength=540,
        )
        self.save_path_label.pack(fill="x", pady=(6, 2))

        self.save_hint_label = ctk.CTkLabel(
            save_inner,
            text="Cleaned files save here automatically. Folder batches mirror subfolders inside <Folder> - cleaned.",
            font=("SF Pro Text", 11),
            text_color="#94A3B8",
            anchor="w",
            justify="left",
            wraplength=540,
        )
        self.save_hint_label.pack(fill="x")

        # 3. Sequential Queue Section
        self.queue_section = ctk.CTkFrame(left_pad, fg_color="transparent")

        queue_hdr = ctk.CTkFrame(self.queue_section, fg_color="transparent")
        queue_hdr.pack(fill="x", pady=(12, 6))

        self.queue_count_lbl = ctk.CTkLabel(
            queue_hdr,
            text="Queue",
            font=("SF Pro Text", 12, "bold"),
            text_color="#CBD5E1",
            anchor="w",
        )
        self.queue_count_lbl.pack(side="left")

        self.clear_queue_btn = ctk.CTkButton(
            queue_hdr,
            text="Clear All",
            width=70,
            height=24,
            fg_color="transparent",
            hover_color="#1E2530",
            text_color="#94A3B8",
            font=("SF Pro Text", 11),
            command=self._clear_queue,
        )
        self.clear_queue_btn.pack(side="right")

        self.queue_list_frame = ctk.CTkScrollableFrame(
            self.queue_section,
            height=124,
            fg_color="#0B0D10",
            border_width=1,
            border_color="#202630",
            corner_radius=10,
        )
        self.queue_list_frame.pack(fill="x")

        # 4. Clean 3-Step Progress Card (single smooth % + single smooth ETA)
        self.prog_box = ctk.CTkFrame(
            left_pad, fg_color="#0E1116", corner_radius=10, border_width=1, border_color="#222934"
        )
        self.prog_box.pack(fill="x", pady=(12, 0))
        prog_inner = ctk.CTkFrame(self.prog_box, fg_color="transparent")
        prog_inner.pack(fill="x", padx=16, pady=14)

        prog_top = ctk.CTkFrame(prog_inner, fg_color="transparent")
        prog_top.pack(fill="x")

        self.step_label = ctk.CTkLabel(
            prog_top,
            text="Waiting for a video",
            font=("SF Pro Text", 13, "bold"),
            text_color="#E2E8F0",
            anchor="w",
        )
        self.step_label.pack(side="left")

        self.percent_label = ctk.CTkLabel(
            prog_top,
            text="0%",
            font=("SF Pro Text", 13, "bold"),
            text_color="#14B8A6",
        )
        self.percent_label.pack(side="right")

        self.eta_label = ctk.CTkLabel(
            prog_top,
            text="",
            font=("SF Pro Text", 12),
            text_color="#94A3B8",
        )
        self.eta_label.pack(side="right", padx=(0, 10))

        self.progress_bar = ctk.CTkProgressBar(
            prog_inner, height=10, fg_color="#1E2530", progress_color="#14B8A6"
        )
        self.progress_bar.pack(fill="x", pady=(10, 8))
        self.progress_bar.set(0)

        steps_row = ctk.CTkFrame(prog_inner, fg_color="transparent")
        steps_row.pack(fill="x")
        steps_row.grid_columnconfigure((0, 1, 2), weight=1, uniform="steps")

        self.step1_lbl = ctk.CTkLabel(
            steps_row, text="1. Read Sound", font=("SF Pro Text", 11), text_color="#64748B", anchor="w"
        )
        self.step1_lbl.grid(row=0, column=0, sticky="w")
        self.step2_lbl = ctk.CTkLabel(
            steps_row, text="2. Remove Music", font=("SF Pro Text", 11), text_color="#64748B"
        )
        self.step2_lbl.grid(row=0, column=1)
        self.step3_lbl = ctk.CTkLabel(
            steps_row, text="3. Save Video", font=("SF Pro Text", 11), text_color="#64748B", anchor="e"
        )
        self.step3_lbl.grid(row=0, column=2, sticky="e")

        self.result_actions = ctk.CTkFrame(prog_inner, fg_color="transparent")

        self.saved_path_label = ctk.CTkLabel(
            self.result_actions,
            text="",
            font=("Courier New", 11),
            text_color="#34D399",
            anchor="w",
            justify="left",
            wraplength=540,
        )
        self.saved_path_label.pack(fill="x", pady=(0, 8))

        result_btns = ctk.CTkFrame(self.result_actions, fg_color="transparent")
        result_btns.pack(fill="x")

        self.play_output_btn = ctk.CTkButton(
            result_btns,
            text="Play Clean File",
            width=142,
            height=36,
            fg_color="#10B981",
            hover_color="#059669",
            text_color="#05130E",
            font=("SF Pro Text", 12, "bold"),
            command=self._open_last_output,
        )
        self.play_output_btn.pack(side="left")

        self.open_folder_btn = ctk.CTkButton(
            result_btns,
            text="Open Save Folder",
            width=142,
            height=36,
            fg_color="#1A1E25",
            hover_color="#262C36",
            border_width=1,
            border_color="#2E3644",
            font=("SF Pro Text", 12, "bold"),
            command=self._reveal_last_output,
        )
        self.open_folder_btn.pack(side="left", padx=(10, 0))

        footer_left = ctk.CTkFrame(left_pad, fg_color="transparent")
        footer_left.pack(fill="x", side="bottom", pady=(10, 0))

        self.footer_meta_lbl = ctk.CTkLabel(
            footer_left,
            text=f"v{APP_VERSION} · 100% offline · Original files are never modified.",
            font=("SF Pro Text", 11),
            text_color="#64748B",
            anchor="w",
        )
        self.footer_meta_lbl.pack(side="left")

        self.details_btn = ctk.CTkButton(
            footer_left,
            text="Details",
            width=54,
            height=24,
            fg_color="transparent",
            hover_color="#1E2530",
            text_color="#64748B",
            font=("SF Pro Text", 11),
            command=self._toggle_details,
        )
        self.details_btn.pack(side="right")

        self.latest_version_btn = ctk.CTkButton(
            footer_left,
            text="Get latest version",
            width=116,
            height=24,
            fg_color="transparent",
            hover_color="#1E2530",
            text_color="#14B8A6",
            font=("SF Pro Text", 11),
            command=self._open_download_page,
        )
        self.latest_version_btn.pack(side="right", padx=(0, 6))

        self.licenses_btn = ctk.CTkButton(
            footer_left,
            text="Licenses",
            width=64,
            height=24,
            fg_color="transparent",
            hover_color="#1E2530",
            text_color="#94A3B8",
            font=("SF Pro Text", 11),
            command=self._open_licenses_page,
        )
        self.licenses_btn.pack(side="right", padx=(0, 4))

        self.log_box = ctk.CTkTextbox(
            left_pad,
            height=84,
            fg_color="#0B0D10",
            border_width=1,
            border_color="#202630",
            text_color="#94A3B8",
            font=("Courier New", 11),
            wrap="word",
        )

        # RIGHT CARD: Clean Voice Style + Speed & Power Mode + Collapsible Advanced Settings
        right_card = ctk.CTkFrame(
            body, fg_color="#13161B", corner_radius=12, border_width=1, border_color="#202630"
        )
        right_card.grid(row=0, column=1, sticky="nsew", padx=(10, 0))

        right_scroll = ctk.CTkScrollableFrame(right_card, fg_color="transparent")
        right_scroll.pack(fill="both", expand=True, padx=14, pady=14)

        self.settings_heading_lbl = ctk.CTkLabel(
            right_scroll,
            text="Settings",
            font=("SF Pro Display", 16, "bold"),
            text_color="#F3F4F6",
            anchor="w",
        )
        self.settings_heading_lbl.pack(fill="x", pady=(0, 12))

        self.voice_style_lbl = ctk.CTkLabel(
            right_scroll,
            text="Voice Style",
            font=("SF Pro Text", 12, "bold"),
            text_color="#CBD5E1",
            anchor="w",
        )
        self.voice_style_lbl.pack(fill="x")

        self.strength_var = ctk.StringVar(value=list(VOICE_STYLE_OPTIONS.keys())[0])
        self.voice_style_menu = ctk.CTkOptionMenu(
            right_scroll,
            variable=self.strength_var,
            values=list(VOICE_STYLE_OPTIONS.keys()),
            height=36,
            dynamic_resizing=False,
            fg_color="#0B0D10",
            button_color="#1E2530",
            button_hover_color="#2A3342",
        )
        self.voice_style_menu.pack(fill="x", pady=(6, 12))

        self.power_mode_lbl = ctk.CTkLabel(
            right_scroll,
            text="Speed & Power",
            font=("SF Pro Text", 12, "bold"),
            text_color="#CBD5E1",
            anchor="w",
        )
        self.power_mode_lbl.pack(fill="x")

        self.power_var = ctk.StringVar(value=list(POWER_MODE_OPTIONS.keys())[0])
        self.power_mode_menu = ctk.CTkOptionMenu(
            right_scroll,
            variable=self.power_var,
            values=list(POWER_MODE_OPTIONS.keys()),
            height=36,
            dynamic_resizing=False,
            fg_color="#0B0D10",
            button_color="#1E2530",
            button_hover_color="#2A3342",
            command=lambda _v: self._update_power_hint(),
        )
        self.power_mode_menu.pack(fill="x", pady=(6, 4))

        self.power_hint_lbl = ctk.CTkLabel(
            right_scroll,
            text="Uses half your computer's speed so other apps stay smooth.",
            font=("SF Pro Text", 11),
            text_color="#94A3B8",
            wraplength=290,
            justify="left",
            anchor="w",
        )
        self.power_hint_lbl.pack(fill="x", pady=(0, 14))

        # Collapsible Advanced Settings (Smart Output Naming & Order)
        self.adv_box = ctk.CTkFrame(
            right_scroll, fg_color="#0E1116", corner_radius=10, border_width=1, border_color="#222934"
        )
        self.adv_box.pack(fill="x", pady=(0, 14))

        self.adv_toggle_btn = ctk.CTkButton(
            self.adv_box,
            text="Advanced Settings (Output Naming & Order)  ▸",
            height=36,
            anchor="w",
            fg_color="transparent",
            hover_color="#171C24",
            text_color="#CBD5E1",
            font=("SF Pro Text", 12, "bold"),
            command=self._toggle_advanced,
        )
        self.adv_toggle_btn.pack(fill="x", padx=8, pady=4)

        self.adv_content = ctk.CTkFrame(self.adv_box, fg_color="transparent")

        self.naming_lbl = ctk.CTkLabel(
            self.adv_content,
            text="Output File Naming",
            font=("SF Pro Text", 11, "bold"),
            text_color="#94A3B8",
            anchor="w",
        )
        self.naming_lbl.pack(fill="x", pady=(2, 4))

        self.naming_style_var = ctk.StringVar(value=list(NAMING_STYLE_OPTIONS.keys())[0])
        self.naming_menu = ctk.CTkOptionMenu(
            self.adv_content,
            variable=self.naming_style_var,
            values=list(NAMING_STYLE_OPTIONS.keys()),
            height=34,
            dynamic_resizing=False,
            fg_color="#0B0D10",
            button_color="#1E2530",
            button_hover_color="#2A3342",
            command=lambda _v: self._on_naming_changed(),
        )
        self.naming_menu.pack(fill="x", pady=(0, 8))

        self.custom_name_frame = ctk.CTkFrame(self.adv_content, fg_color="transparent")
        self.base_name_lbl = ctk.CTkLabel(
            self.custom_name_frame,
            text="Base Name",
            font=("SF Pro Text", 11),
            text_color="#94A3B8",
            anchor="w",
        )
        self.base_name_lbl.pack(fill="x", pady=(0, 3))
        self.custom_name_var = ctk.StringVar(value="Lesson")
        self.custom_name_var.trace_add("write", lambda *_: self._refresh_naming_preview())
        ctk.CTkEntry(
            self.custom_name_frame,
            textvariable=self.custom_name_var,
            height=32,
            fg_color="#0B0D10",
            border_color="#2A3240",
            text_color="#F3F4F6",
            font=("SF Pro Text", 12),
        ).pack(fill="x", pady=(0, 8))

        self.order_lbl = ctk.CTkLabel(
            self.adv_content,
            text="Order Numbering (Optional)",
            font=("SF Pro Text", 11, "bold"),
            text_color="#94A3B8",
            anchor="w",
        )
        self.order_lbl.pack(fill="x", pady=(2, 4))

        self.order_style_var = ctk.StringVar(value=list(ORDER_STYLE_OPTIONS.keys())[0])
        self.order_menu = ctk.CTkOptionMenu(
            self.adv_content,
            variable=self.order_style_var,
            values=list(ORDER_STYLE_OPTIONS.keys()),
            height=34,
            dynamic_resizing=False,
            fg_color="#0B0D10",
            button_color="#1E2530",
            button_hover_color="#2A3342",
            command=lambda _v: self._on_naming_changed(),
        )
        self.order_menu.pack(fill="x", pady=(0, 8))

        start_row = ctk.CTkFrame(self.adv_content, fg_color="transparent")
        start_row.pack(fill="x", pady=(0, 8))
        self.start_num_lbl = ctk.CTkLabel(
            start_row,
            text="Start numbering at",
            font=("SF Pro Text", 11),
            text_color="#94A3B8",
            anchor="w",
        )
        self.start_num_lbl.pack(side="left")
        self.start_num_var = ctk.StringVar(value="1")
        self.start_num_var.trace_add("write", lambda *_: self._on_start_num_changed())
        ctk.CTkEntry(
            start_row,
            textvariable=self.start_num_var,
            width=62,
            height=28,
            fg_color="#0B0D10",
            border_color="#2A3240",
            text_color="#F3F4F6",
            font=("Courier New", 12),
        ).pack(side="right")

        self.naming_preview_lbl = ctk.CTkLabel(
            self.adv_content,
            text="Preview: My_Video_no_music.mp4",
            font=("Courier New", 11),
            text_color="#14B8A6",
            anchor="w",
            wraplength=290,
            justify="left",
        )
        self.naming_preview_lbl.pack(fill="x", pady=(2, 4))

        # Open-Source Info Card + Quick 15-Second Sample Action
        self.oss_card = ctk.CTkFrame(
            right_scroll, fg_color="#0E1116", corner_radius=10, border_width=1, border_color="#222934"
        )
        self.oss_card.pack(fill="x", pady=(0, 12))
        oss_inner = ctk.CTkFrame(self.oss_card, fg_color="transparent")
        oss_inner.pack(fill="x", padx=14, pady=12)

        self.oss_title_lbl = ctk.CTkLabel(
            oss_inner,
            text="Free & Open Source · GPL-3.0-or-later",
            font=("SF Pro Text", 13, "bold"),
            text_color="#34D399",
            anchor="w",
        )
        self.oss_title_lbl.pack(fill="x")

        self.oss_body_lbl = ctk.CTkLabel(
            oss_inner,
            text="Long videos and folder batches run unrestricted offline with zero keys, zero uploads, and zero telemetry.",
            font=("SF Pro Text", 11),
            text_color="#94A3B8",
            wraplength=290,
            justify="left",
            anchor="w",
        )
        self.oss_body_lbl.pack(fill="x", pady=(4, 0))

        self.secondary_btn = ctk.CTkButton(
            right_scroll,
            text="15-Second Quick Test",
            height=38,
            fg_color="#1A1E25",
            hover_color="#262C36",
            border_width=1,
            border_color="#2E3644",
            font=("SF Pro Text", 12, "bold"),
            command=self._handle_secondary_click,
        )
        self.secondary_btn.pack(fill="x")

    def _tr(self, key: str) -> str:
        t = DESKTOP_TRANSLATIONS.get(self.current_lang, DESKTOP_TRANSLATIONS["en"])
        return t.get(key, DESKTOP_TRANSLATIONS["en"].get(key, key))

    def _get_voice_style_key(self) -> str:
        return self._voice_label_to_key.get(self.strength_var.get(), "max")

    def _get_power_mode_key(self) -> str:
        return self._power_label_to_key.get(self.power_var.get(), "balanced")

    def _get_naming_style_key(self) -> str:
        return self._naming_label_to_key.get(self.naming_style_var.get(), "suffix_no_music")

    def _get_order_style_key(self) -> str:
        return self._order_label_to_key.get(self.order_style_var.get(), "none")

    def _on_header_language_changed(self, chosen_label: str) -> None:
        code = DESKTOP_LANG_LABEL_TO_CODE.get(chosen_label, "en")
        save_user_prefs({"language": code})
        self._apply_language(code)

    def _open_language_picker(self) -> None:
        LanguagePickerDialog(self, self.current_lang, self._on_picker_confirmed)

    def _on_picker_confirmed(self, code: str) -> None:
        self._apply_language(code)

    def _apply_language(self, lang_code: str) -> None:
        if lang_code not in DESKTOP_TRANSLATIONS:
            lang_code = "en"
        voice_key = self._get_voice_style_key()
        power_key = self._get_power_mode_key()
        naming_key = self._get_naming_style_key()
        order_key = self._get_order_style_key()

        self.current_lang = lang_code
        self.lang_var.set(DESKTOP_LANG_CODE_TO_LABEL[lang_code])

        self.title(self._tr("window_title"))
        self.header_subtitle_lbl.configure(text=self._tr("header_subtitle"))
        self.support_btn.configure(text=self._tr("support_btn"))
        self.save_title_lbl.configure(text=self._tr("save_location_lbl"))
        self.change_save_btn.configure(text=self._tr("change_btn"))
        self.clear_queue_btn.configure(text=self._tr("clear_all_btn"))
        self.add_files_btn.configure(text=self._tr("add_files_btn"))
        self.add_folder_btn.configure(text=self._tr("add_folder_btn"))
        self.stop_btn.configure(text=self._tr("stop_btn"))
        self.step1_lbl.configure(text=self._tr("step1"))
        self.step2_lbl.configure(text=self._tr("step2"))
        self.step3_lbl.configure(text=self._tr("step3"))
        self.play_output_btn.configure(text=self._tr("play_clean_btn"))
        self.open_folder_btn.configure(text=self._tr("open_folder_btn"))
        self.footer_meta_lbl.configure(text=self._tr("footer_meta").format(ver=APP_VERSION))
        self.licenses_btn.configure(text=self._tr("licenses_btn"))
        self.latest_version_btn.configure(text=self._tr("latest_version_btn"))
        self.details_btn.configure(
            text=self._tr("hide_btn") if self.details_visible else self._tr("details_btn")
        )
        self.settings_heading_lbl.configure(text=self._tr("settings_title"))
        self.voice_style_lbl.configure(text=self._tr("voice_style_lbl"))
        self.power_mode_lbl.configure(text=self._tr("speed_power_lbl"))
        self.adv_toggle_btn.configure(
            text=self._tr("adv_open") if self.advanced_visible else self._tr("adv_closed")
        )
        self.naming_lbl.configure(text=self._tr("naming_lbl"))
        self.base_name_lbl.configure(text=self._tr("base_name_lbl"))
        self.order_lbl.configure(text=self._tr("order_lbl"))
        self.start_num_lbl.configure(text=self._tr("start_num_lbl"))
        self.oss_title_lbl.configure(text=self._tr("oss_title"))
        self.oss_body_lbl.configure(text=self._tr("oss_body"))

        voice_opts = [
            (self._tr("voice_opt_max"), "max"),
            (self._tr("voice_opt_natural"), "natural"),
        ]
        self._voice_label_to_key = {lbl: k for lbl, k in voice_opts}
        self.voice_style_menu.configure(values=[lbl for lbl, _ in voice_opts])
        self.strength_var.set(next((lbl for lbl, k in voice_opts if k == voice_key), voice_opts[0][0]))

        power_opts = [
            (self._tr("power_opt_balanced"), "balanced"),
            (self._tr("power_opt_max"), "max"),
        ]
        self._power_label_to_key = {lbl: k for lbl, k in power_opts}
        self.power_mode_menu.configure(values=[lbl for lbl, _ in power_opts])
        self.power_var.set(next((lbl for lbl, k in power_opts if k == power_key), power_opts[0][0]))

        naming_opts = [
            (self._tr("naming_no_music"), "suffix_no_music"),
            (self._tr("naming_clean"), "suffix_clean"),
            (self._tr("naming_orig"), "original_only"),
            (self._tr("naming_custom"), "custom_base"),
        ]
        self._naming_label_to_key = {lbl: k for lbl, k in naming_opts}
        self.naming_menu.configure(values=[lbl for lbl, _ in naming_opts])
        self.naming_style_var.set(
            next((lbl for lbl, k in naming_opts if k == naming_key), naming_opts[0][0])
        )

        order_opts = [
            (self._tr("order_none"), "none"),
            (self._tr("order_padded"), "prefix_padded"),
            (self._tr("order_dash"), "prefix_dash"),
            (self._tr("order_part"), "suffix_part"),
        ]
        self._order_label_to_key = {lbl: k for lbl, k in order_opts}
        self.order_menu.configure(values=[lbl for lbl, _ in order_opts])
        self.order_style_var.set(
            next((lbl for lbl, k in order_opts if k == order_key), order_opts[0][0])
        )

        self._update_power_hint()
        if not self.is_running:
            if not self.queue:
                self.step_label.configure(text=self._tr("waiting_video"))
            else:
                noun = self._tr("file_singular") if len(self.queue) == 1 else self._tr("file_plural")
                self.step_label.configure(
                    text=self._tr("ready_tpl").format(count=f"{len(self.queue):,}", noun=noun)
                )
        self._refresh_workspace_ui()

    def _update_power_hint(self) -> None:
        mode = self._get_power_mode_key()
        if mode == "max":
            self.power_hint_lbl.configure(text=self._tr("hint_max"))
        else:
            self.power_hint_lbl.configure(text=self._tr("hint_balanced"))

    def _toggle_advanced(self) -> None:
        self.advanced_visible = not self.advanced_visible
        if self.advanced_visible:
            self.adv_content.pack(fill="x", padx=12, pady=(0, 12))
            self.adv_toggle_btn.configure(text=self._tr("adv_open"))
            self._on_naming_changed()
        else:
            self.adv_content.pack_forget()
            self.adv_toggle_btn.configure(text=self._tr("adv_closed"))

    def _open_download_page(self) -> None:
        try:
            webbrowser.open(DOWNLOAD_PAGE_URL)
        except Exception:
            pass

    def _open_support_page(self) -> None:
        try:
            webbrowser.open(SUPPORT_PAGE_URL)
        except Exception:
            pass

    def _open_licenses_page(self) -> None:
        try:
            webbrowser.open(LICENSES_PAGE_URL)
        except Exception:
            pass

    def _refresh_save_location_ui(self) -> None:
        effective = self.get_effective_output_dir(create=False)
        self.save_path_label.configure(text=str(effective))
        btn_state = "disabled" if self.is_running else "normal"
        self.change_save_btn.configure(state=btn_state)
        self.reset_save_btn.configure(state=btn_state)

        if self.output_dir is not None:
            self.save_mode_badge.configure(text=self._tr("badge_custom"), text_color="#FBBF24")
            default_short = f"{self.default_output_dir.parent.name}/{self.default_output_dir.name}"
            self.reset_save_btn.configure(
                text=self._tr("reset_to_tpl").format(short=truncate_middle(default_short, 32))
            )
            if not self.reset_save_btn.winfo_ismapped():
                self.reset_save_btn.pack(side="right", padx=(0, 8))
            self.save_hint_label.configure(
                text=self._tr("default_folder_tpl").format(path=self.default_output_dir),
                text_color="#94A3B8",
            )
        else:
            self.save_mode_badge.configure(text=self._tr("badge_default"), text_color="#14B8A6")
            self.reset_save_btn.pack_forget()
            if self.save_location_notice:
                self.save_hint_label.configure(
                    text=self.save_location_notice,
                    text_color="#FBBF24",
                )
            else:
                self.save_hint_label.configure(
                    text=self._tr("save_hint_default"),
                    text_color="#94A3B8",
                )

    def _on_naming_changed(self) -> None:
        style_key = self._get_naming_style_key()
        if style_key == "custom_base":
            self.custom_name_frame.pack(fill="x", before=self.order_lbl)
        else:
            self.custom_name_frame.pack_forget()
        self._refresh_naming_preview()

    def _on_start_num_changed(self) -> None:
        self._refresh_naming_preview()
        if self.queue and not self.is_running:
            self._refresh_queue_list_ui()

    def _get_start_number(self) -> int:
        try:
            n = int(self.start_num_var.get().strip())
            return max(1, min(9999, n))
        except Exception:
            return 1

    def _refresh_naming_preview(self) -> None:
        style_key = self._get_naming_style_key()
        order_key = self._get_order_style_key()
        start_num = self._get_start_number()
        sample_stem = self.queue[0].path.stem if self.queue else "My_Lesson"
        sample_ext = (
            ".wav"
            if self.queue and self.queue[0].path.suffix.lower() in AUDIO_ONLY_EXTS
            else ".mp4"
        )
        total = max(1, len(self.queue))
        preview_stem = format_output_stem(
            original_stem=sample_stem,
            naming_style=style_key,
            order_style=order_key,
            order_number=start_num,
            total_items=total,
            custom_base=self.custom_name_var.get(),
            preview_only=False,
        )
        self.naming_preview_lbl.configure(
            text=self._tr("preview_tpl").format(name=truncate_middle(preview_stem + sample_ext, 38))
        )

    def _toggle_details(self) -> None:
        self.details_visible = not self.details_visible
        if self.details_visible:
            self.log_box.pack(fill="x", pady=(8, 0))
            self.details_btn.configure(text=self._tr("hide_btn"))
        else:
            self.log_box.pack_forget()
            self.details_btn.configure(text=self._tr("details_btn"))

    def _log(self, msg: str) -> None:
        clean = msg.rstrip()
        if not clean:
            return
        if len(clean) > 1024:
            clean = clean[:1024] + "..."
        self.log_lines.append(clean)
        if len(self.log_lines) > 160:
            self.log_lines = self.log_lines[-160:]

        def append() -> None:
            self.log_box.configure(state="normal")
            self.log_box.insert("end", clean + "\\n")
            self.log_box.see("end")
            self.log_box.configure(state="disabled")

        self.after(0, append)

    def _set_progress(
        self, fraction: float, label: str, step: int = 0, eta_text: str = ""
    ) -> None:
        clamped = max(0.0, min(1.0, fraction))

        def update() -> None:
            self.progress_bar.set(clamped)
            self.percent_label.configure(text=f"{int(round(clamped * 100))}%")
            self.eta_label.configure(text=eta_text)
            self.step_label.configure(text=label)
            self.step1_lbl.configure(text_color="#E2E8F0" if step >= 1 else "#64748B")
            self.step2_lbl.configure(text_color="#E2E8F0" if step >= 2 else "#64748B")
            self.step3_lbl.configure(text_color="#34D399" if step >= 3 else "#64748B")

        self.after(0, update)

    def _refresh_queue_list_ui(self) -> None:
        for child in self.queue_list_frame.winfo_children():
            child.destroy()

        if not self.queue:
            self.queue_section.pack_forget()
            return

        if not self.queue_section.winfo_ismapped():
            self.queue_section.pack(fill="x", before=self.prog_box)

        total_dur = sum(item.duration_sec for item in self.queue)
        noun = self._tr("video_singular") if len(self.queue) == 1 else self._tr("video_plural")
        self.queue_count_lbl.configure(
            text=self._tr("queue_hdr_tpl").format(
                count=len(self.queue), noun=noun, dur=format_duration(total_dur)
            )
        )
        self.clear_queue_btn.configure(state="disabled" if self.is_running else "normal")

        start_num = self._get_start_number()
        status_colors = {
            "Waiting": "#94A3B8",
            "Cleaning": "#14B8A6",
            "Saved": "#34D399",
            "Error": "#F87171",
            "Stopped": "#FBBF24",
        }
        status_labels = {
            "Waiting": self._tr("status_waiting"),
            "Cleaning": self._tr("status_cleaning"),
            "Saved": self._tr("status_saved"),
            "Error": self._tr("status_error"),
            "Stopped": self._tr("status_stopped"),
        }

        visible_items = self.queue[:MAX_VISIBLE_QUEUE_ROWS]
        for idx, item in enumerate(visible_items):
            row = ctk.CTkFrame(
                self.queue_list_frame, fg_color="#13161B", corner_radius=7, height=36
            )
            row.pack(fill="x", padx=4, pady=3)

            ctk.CTkLabel(
                row,
                text=f"{start_num + idx:02d}",
                width=28,
                font=("Courier New", 11, "bold"),
                text_color="#14B8A6",
            ).pack(side="left", padx=(8, 4), pady=6)

            if item.batch_root is not None:
                try:
                    display_name = str(item.path.relative_to(item.batch_root))
                except ValueError:
                    display_name = item.path.name
            else:
                display_name = item.path.name

            ctk.CTkLabel(
                row,
                text=f"{truncate_middle(display_name, 34)}  ({format_duration(item.duration_sec)})",
                font=("SF Pro Text", 12),
                text_color="#E2E8F0",
                anchor="w",
            ).pack(side="left", fill="x", expand=True, padx=(2, 6))

            if not self.is_running:
                ctk.CTkButton(
                    row,
                    text="×",
                    width=24,
                    height=24,
                    fg_color="transparent",
                    hover_color="#2B161B",
                    text_color="#94A3B8",
                    font=("SF Pro Text", 13),
                    command=lambda i=idx: self._remove_queue_item(i),
                ).pack(side="right", padx=(2, 6))

                if idx < len(self.queue) - 1:
                    ctk.CTkButton(
                        row,
                        text="↓",
                        width=24,
                        height=24,
                        fg_color="transparent",
                        hover_color="#1E2530",
                        text_color="#94A3B8",
                        font=("SF Pro Text", 11),
                        command=lambda i=idx: self._move_queue_item(i, 1),
                    ).pack(side="right", padx=1)

                if idx > 0:
                    ctk.CTkButton(
                        row,
                        text="↑",
                        width=24,
                        height=24,
                        fg_color="transparent",
                        hover_color="#1E2530",
                        text_color="#94A3B8",
                        font=("SF Pro Text", 11),
                        command=lambda i=idx: self._move_queue_item(i, -1),
                    ).pack(side="right", padx=1)

            ctk.CTkLabel(
                row,
                text=status_labels.get(item.status, item.status),
                font=("SF Pro Text", 11, "bold"),
                text_color=status_colors.get(item.status, "#94A3B8"),
            ).pack(side="right", padx=(4, 8))

        hidden_count = len(self.queue) - len(visible_items)
        if hidden_count > 0:
            ctk.CTkLabel(
                self.queue_list_frame,
                text=f"... +{hidden_count:,} ({len(self.queue):,})",
                font=("SF Pro Text", 11),
                text_color="#94A3B8",
                anchor="w",
            ).pack(fill="x", padx=10, pady=(4, 6))

    def _refresh_workspace_ui(self) -> None:
        self.secondary_btn.configure(
            text=self._tr("quick_test_btn"),
            state="disabled" if (self.is_running or not self.queue) else "normal",
        )

        self.add_files_btn.pack_forget()
        self.add_folder_btn.pack_forget()
        self.stop_btn.pack_forget()

        if not self.queue:
            self.hero_title.configure(text=self._tr("drop_title"))
            self.hero_subtitle.configure(
                text=self._tr("drop_hint_dnd") if HAS_DND else self._tr("drop_hint_nodnd")
            )
            self.main_action_btn.configure(text=self._tr("add_files_btn"), state="normal")
            self.add_folder_btn.configure(state="normal")
            self.add_folder_btn.pack(side="left", padx=(10, 0))
        else:
            count = len(self.queue)
            if count == 1:
                only = self.queue[0]
                self.hero_title.configure(text=truncate_middle(only.path.name, 44))
                self.hero_subtitle.configure(
                    text=self._tr("single_sub_tpl").format(
                        size=format_size(only.size_bytes), dur=format_duration(only.duration_sec)
                    )
                )
            else:
                total_size = sum(i.size_bytes for i in self.queue)
                total_dur = sum(i.duration_sec for i in self.queue)
                dur_part = f"  ·  {format_duration(total_dur)}" if total_dur > 0 else ""
                self.hero_title.configure(
                    text=self._tr("multi_count_tpl").format(count=f"{count:,}")
                )
                self.hero_subtitle.configure(
                    text=self._tr("multi_sub_tpl").format(
                        size=format_size(total_size), dur_part=dur_part
                    )
                )

            if self.is_running:
                self.main_action_btn.configure(text=self._tr("cleaning_btn"), state="disabled")
                self.stop_btn.pack(side="left", padx=(10, 0))
            else:
                cta_label = (
                    self._tr("remove_music_single")
                    if count == 1
                    else self._tr("remove_music_multi").format(count=f"{count:,}")
                )
                self.main_action_btn.configure(text=cta_label, state="normal")
                self.add_files_btn.configure(state="normal")
                self.add_files_btn.pack(side="left", padx=(10, 0))
                self.add_folder_btn.configure(state="normal")
                self.add_folder_btn.pack(side="left", padx=(8, 0))

        self._refresh_save_location_ui()
        self._refresh_queue_list_ui()
        self._refresh_naming_preview()

    def _handle_main_action(self) -> None:
        if self.is_running:
            return
        if not self.queue:
            self._pick_videos(replace=False)
            return
        self._start_job(preview_only=False)

    def _handle_secondary_click(self) -> None:
        if self.is_running or not self.queue:
            return
        self._start_job(preview_only=True)

    def _pick_videos(self, replace: bool = False) -> None:
        if self.is_running:
            return
        selected = filedialog.askopenfilenames(
            title="Choose Videos or Audio Files",
            filetypes=[
                ("Video & Audio Files", "*.mp4 *.mov *.mkv *.avi *.webm *.m4v *.wav *.mp3 *.m4a *.flac *.aac"),
                ("All Files", "*.*"),
            ],
        )
        if not selected:
            return
        local_selected = [s for s in selected if not is_network_path(s)]
        if len(local_selected) != len(selected):
            self._show_alert(
                self._tr("network_path_blocked_title"),
                self._tr("network_path_blocked_body"),
                is_error=True,
            )
            if not local_selected:
                return
        remaining = MAX_QUEUE_ITEMS if replace else max(0, MAX_QUEUE_ITEMS - len(self.queue))
        if remaining <= 0:
            self._show_alert(
                "Queue Limit Reached",
                f"The queue already holds the maximum of {MAX_QUEUE_ITEMS:,} files. Clean or clear the current queue first.",
            )
            return
        entries, truncated = collect_media_entries([Path(s) for s in local_selected], limit=remaining)
        if not entries:
            return
        self._enqueue_entries(entries, replace=replace, truncated=truncated)

    def _choose_input_folder(self) -> None:
        if self.is_running:
            return
        chosen = filedialog.askdirectory(title="Choose Folder of Videos/Audios")
        if not chosen:
            return
        if is_network_path(chosen):
            self._show_alert(
                self._tr("network_path_blocked_title"),
                self._tr("network_path_blocked_body"),
                is_error=True,
            )
            return
        remaining = max(0, MAX_QUEUE_ITEMS - len(self.queue))
        if remaining <= 0:
            self._show_alert(
                "Queue Limit Reached",
                f"The queue already holds the maximum of {MAX_QUEUE_ITEMS:,} files. Clean or clear the current queue first.",
            )
            return
        folder = Path(chosen)
        skip_dirs = {self.get_effective_output_dir(create=False), self.default_output_dir}
        entries, truncated = collect_media_entries([folder], limit=remaining, skip_dirs=skip_dirs)
        if not entries:
            self._show_alert(
                APP_NAME,
                f"No supported new video or audio files were found in:\\n{folder}",
            )
            return
        self._enqueue_entries(entries, replace=False, truncated=truncated)

    def _enqueue_files(self, paths: list[Path], replace: bool = False) -> None:
        self._enqueue_entries([(p, None) for p in paths], replace=replace, truncated=False)

    def _enqueue_entries(
        self,
        entries: list[tuple[Path, Path | None]],
        replace: bool = False,
        truncated: bool = False,
    ) -> None:
        if replace:
            self.queue = []

        existing = {str(item.path.resolve()) for item in self.queue}
        probe_eagerly = len(entries) <= 25
        hit_cap = truncated
        added = 0
        for p, batch_root in entries:
            if len(self.queue) >= MAX_QUEUE_ITEMS:
                hit_cap = True
                break
            resolved = str(p.resolve())
            if resolved in existing:
                continue
            try:
                size_bytes = p.stat().st_size
            except OSError:
                continue
            if size_bytes <= 0:
                continue
            dur = probe_duration_seconds(self.ffprobe_bin, p) if probe_eagerly else 0.0
            self.queue.append(
                QueueItem(path=p, size_bytes=size_bytes, duration_sec=dur, batch_root=batch_root)
            )
            existing.add(resolved)
            added += 1

        self.result_actions.pack_forget()
        if self.queue:
            noun = self._tr("file_singular") if len(self.queue) == 1 else self._tr("file_plural")
            self._set_progress(
                0.0,
                self._tr("ready_tpl").format(count=f"{len(self.queue):,}", noun=noun),
                step=0,
                eta_text="",
            )
        self._refresh_workspace_ui()

        if hit_cap:
            self._show_alert(
                "Queue Truncated",
                f"Queue capped at {MAX_QUEUE_ITEMS:,} files. Added the first {added:,} files in sorted order; process this batch first, then add the rest.",
            )

    def _remove_queue_item(self, idx: int) -> None:
        if self.is_running or idx < 0 or idx >= len(self.queue):
            return
        self.queue.pop(idx)
        if not self.queue:
            self._set_progress(0.0, self._tr("waiting_video"), step=0, eta_text="")
        self._refresh_workspace_ui()

    def _move_queue_item(self, idx: int, delta: int) -> None:
        if self.is_running:
            return
        target = idx + delta
        if target < 0 or target >= len(self.queue):
            return
        self.queue[idx], self.queue[target] = self.queue[target], self.queue[idx]
        self._refresh_workspace_ui()

    def _clear_queue(self) -> None:
        if self.is_running:
            return
        self.queue = []
        self.result_actions.pack_forget()
        self._set_progress(0.0, self._tr("waiting_video"), step=0, eta_text="")
        self._refresh_workspace_ui()

    def _choose_output_dir(self) -> None:
        if self.is_running:
            return
        chosen = filedialog.askdirectory(title="Choose Output Folder")
        if not chosen:
            return
        if is_network_path(chosen):
            self._show_alert(
                self._tr("network_path_blocked_title"),
                self._tr("network_path_blocked_body"),
                is_error=True,
            )
            return
        candidate = Path(chosen)
        writable, err = check_dir_writable(candidate, create_if_missing=False)
        if not writable:
            self._show_alert(
                "Folder Not Writable",
                f"Cannot save files to:\\n{candidate}\\n\\n{err}\\n\\nPlease choose a writable folder.",
                is_error=True,
            )
            return
        self.output_dir = candidate
        self.save_location_notice = None
        save_output_dir_setting(self.output_dir)
        self._refresh_save_location_ui()

    def _reset_output_dir(self) -> None:
        if self.is_running:
            return
        self.output_dir = None
        self.save_location_notice = None
        save_output_dir_setting(None)
        self._refresh_save_location_ui()

    def _start_job(self, preview_only: bool) -> None:
        if self.is_running or not self.queue:
            return

        items_to_run = self.queue[:1] if preview_only else list(self.queue)
        base_dest = self.get_effective_output_dir(create=False)
        ok_preflight, preflight_err = preflight_batch_checks(base_dest, items_to_run, preview_only)
        if not ok_preflight:
            self._show_alert("Cannot Start Cleaning", preflight_err, is_error=True)
            return

        for item in items_to_run:
            item.status = "Waiting"
            item.error_note = ""

        self.is_running = True
        self.cancel_requested = False
        self.last_saved_count = 0
        self.result_actions.pack_forget()
        self._refresh_workspace_ui()

        strength_mode = self._get_voice_style_key()
        power_mode = self._get_power_mode_key()
        naming_style = self._get_naming_style_key()
        order_style = self._get_order_style_key()
        custom_base = self.custom_name_var.get()
        start_num = self._get_start_number()

        self._set_progress(0.02, self._tr("preparing"), step=1, eta_text=self._tr("estimating_time"))

        threading.Thread(
            target=self._run_batch_worker,
            args=(
                items_to_run,
                base_dest,
                strength_mode,
                power_mode,
                preview_only,
                naming_style,
                order_style,
                custom_base,
                start_num,
            ),
            daemon=True,
        ).start()

    def _cancel_job(self) -> None:
        self.cancel_requested = True
        if self.active_proc and self.active_proc.poll() is None:
            try:
                self.active_proc.terminate()
            except Exception:
                pass
        self._set_progress(0.0, self._tr("stopping"), step=0, eta_text="")

    def _run_ffmpeg(
        self, cmd: list[str], power_mode: str, timeout_sec: float = 900.0
    ) -> int:
        creationflags = 0
        if platform.system() == "Windows":
            creationflags = subprocess.CREATE_NO_WINDOW  # type: ignore[attr-defined]
            if power_mode == "balanced":
                creationflags |= getattr(subprocess, "BELOW_NORMAL_PRIORITY_CLASS", 0)

        run_cmd = cmd
        if platform.system() == "Darwin" and power_mode == "balanced" and shutil.which("nice"):
            run_cmd = ["nice", "-n", "5", *cmd]

        proc = subprocess.Popen(
            run_cmd,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            text=True,
            encoding="utf-8",
            errors="replace",
            creationflags=creationflags,
        )
        self.active_proc = proc
        timed_out = threading.Event()

        def _on_timeout() -> None:
            timed_out.set()
            if proc.poll() is None:
                try:
                    proc.terminate()
                    proc.wait(timeout=2.0)
                except Exception:
                    try:
                        proc.kill()
                    except Exception:
                        pass

        effective_timeout = max(60.0, min(14400.0, float(timeout_sec)))
        timer = threading.Timer(effective_timeout, _on_timeout)
        timer.daemon = True
        timer.start()
        try:
            assert proc.stdout is not None
            for line in proc.stdout:
                if self.cancel_requested or timed_out.is_set():
                    if proc.poll() is None:
                        proc.terminate()
                    break
                clean = line.strip()
                if clean:
                    self._log(clean)
            proc.wait()
        finally:
            timer.cancel()
            self.active_proc = None
        if timed_out.is_set():
            raise RuntimeError("Processing timed out before finishing this media file.")
        return proc.returncode

    def _process_single_item(
        self,
        item: QueueItem,
        item_idx: int,
        total_items: int,
        base_dest: Path,
        strength_mode: str,
        power_mode: str,
        preview_only: bool,
        naming_style: str,
        order_style: str,
        custom_base: str,
        start_num: int,
        tracker: SmoothProgressTracker,
        weight_start: float,
        weight_span: float,
    ) -> Path:
        src = item.path
        _assert_no_symlink_components(src)
        if not src.exists():
            raise RuntimeError(f"Could not find {src.name}.")
        _assert_not_playlist_file(src)
        if not has_audio_stream(self.ffprobe_bin, src):
            raise RuntimeError("This file has no audio track.")
        if item.duration_sec <= 0:
            item.duration_sec = probe_duration_seconds(self.ffprobe_bin, src)

        dest_dir = resolve_item_output_dir(base_dest, item)
        dest_dir.mkdir(parents=True, exist_ok=True)
        clip_dur = (
            min(PREVIEW_LIMIT_SECONDS, item.duration_sec or PREVIEW_LIMIT_SECONDS)
            if preview_only
            else (item.duration_sec or 120.0)
        )
        ffmpeg_timeout_sec = max(300.0, min(14400.0, clip_dur * 4.0 + 180.0))
        check_free_disk_space(dest_dir, Path(tempfile.gettempdir()), item.size_bytes, clip_dur)

        dsp_workers, ffmpeg_threads = resolve_worker_plan(power_mode, self.cpu_cores)
        item_prefix = (
            self._tr("file_of_tpl").format(idx=item_idx + 1, total=total_items)
            if total_items > 1
            else ""
        )

        tmp_dir = Path(tempfile.mkdtemp(prefix="keep_voice_"))
        self.current_tmp_dir = tmp_dir
        reserved_out_path: Path | None = None
        try:
            extracted_wav = tmp_dir / "source.wav"
            cleaned_wav = tmp_dir / "vocals_clean.wav"

            # Step 1: Read Sound (0% -> 10% of item)
            frac, eta = tracker.update(weight_start + weight_span * 0.03)
            self._set_progress(frac, f"{item_prefix}{self._tr('prog_reading')}", step=1, eta_text=eta)

            extract_cmd = [
                self.ffmpeg_bin,
                "-nostdin",
                "-y",
                "-threads",
                str(ffmpeg_threads),
                "-protocol_whitelist",
                "file,pipe",
            ]
            if preview_only:
                extract_cmd += ["-ss", "0", "-t", str(PREVIEW_LIMIT_SECONDS)]
            extract_cmd += [
                "-i",
                _safe_ffmpeg_path(src),
                "-vn",
                "-ac",
                "2",
                "-ar",
                str(TARGET_SAMPLE_RATE),
                "-c:a",
                "pcm_s16le",
                _safe_ffmpeg_path(extracted_wav),
            ]
            if self._run_ffmpeg(extract_cmd, power_mode, timeout_sec=ffmpeg_timeout_sec) != 0 or not extracted_wav.exists():
                if self.cancel_requested:
                    raise RuntimeError("Cancelled")
                raise RuntimeError("Could not read the audio track from this file.")

            # Step 2: Fast Multi-Core Vectorized Music Removal (10% -> 92% of item)
            frac, eta = tracker.update(weight_start + weight_span * 0.10)
            self._set_progress(frac, f"{item_prefix}{self._tr('prog_removing')}", step=2, eta_text=eta)

            def _on_chunk(done: int, total: int) -> None:
                item_frac = 0.10 + 0.82 * (done / max(1, total))
                g_frac, g_eta = tracker.update(weight_start + weight_span * item_frac)
                self._set_progress(
                    g_frac,
                    f"{item_prefix}{self._tr('prog_removing')}",
                    step=2,
                    eta_text=g_eta,
                )

            process_wav_parallel(
                src_wav=extracted_wav,
                dst_wav=cleaned_wav,
                strength_mode=strength_mode,
                workers=dsp_workers,
                on_chunk_done=_on_chunk,
                cancel_check=lambda: self.cancel_requested,
            )

            if self.cancel_requested:
                raise RuntimeError("Cancelled")

            # Step 3: Save Clean Video (92% -> 100% of item)
            frac, eta = tracker.update(weight_start + weight_span * 0.94)
            self._set_progress(frac, f"{item_prefix}{self._tr('prog_saving')}", step=3, eta_text=eta)

            is_audio_only = src.suffix.lower() in AUDIO_ONLY_EXTS
            out_ext = ".wav" if is_audio_only else ".mp4"
            out_stem = format_output_stem(
                original_stem=src.stem,
                naming_style=naming_style,
                order_style=order_style,
                order_number=start_num + item_idx,
                total_items=total_items,
                custom_base=custom_base,
                preview_only=preview_only,
            )
            out_path = build_unique_output_path(
                dest_dir, out_stem, out_ext, src_path=src, reserve=True
            )
            reserved_out_path = out_path

            if is_audio_only:
                shutil.copy2(cleaned_wav, out_path)
            else:
                remux_cmd = [
                    self.ffmpeg_bin,
                    "-nostdin",
                    "-y",
                    "-threads",
                    str(ffmpeg_threads),
                    "-protocol_whitelist",
                    "file,pipe",
                ]
                if preview_only:
                    remux_cmd += ["-ss", "0", "-t", str(PREVIEW_LIMIT_SECONDS)]
                remux_cmd += [
                    "-i",
                    _safe_ffmpeg_path(src),
                    "-i",
                    _safe_ffmpeg_path(cleaned_wav),
                    "-map",
                    "0:v:0",
                    "-map",
                    "1:a:0",
                    "-c:v",
                    "copy",
                    "-c:a",
                    "aac",
                    "-b:a",
                    "192k",
                    "-avoid_negative_ts",
                    "make_zero",
                    "-movflags",
                    "+faststart",
                    "-shortest",
                    _safe_ffmpeg_path(out_path),
                ]
                if self._run_ffmpeg(remux_cmd, power_mode, timeout_sec=ffmpeg_timeout_sec) != 0:
                    if self.cancel_requested:
                        raise RuntimeError("Cancelled")
                    hw_video_args = select_hardware_h264_encoder(self.ffmpeg_bin)
                    if not hw_video_args:
                        raise RuntimeError(
                            "This video's picture stream could not be stream-copied directly into MP4 without re-encoding, and no platform hardware H.264 encoder is available. Convert or remux the source file into a standard H.264 MP4 container and try again."
                        )
                    fallback_cmd = [
                        self.ffmpeg_bin,
                        "-nostdin",
                        "-y",
                        "-threads",
                        str(ffmpeg_threads),
                        "-protocol_whitelist",
                        "file,pipe",
                    ]
                    if preview_only:
                        fallback_cmd += ["-ss", "0", "-t", str(PREVIEW_LIMIT_SECONDS)]
                    fallback_cmd += [
                        "-i",
                        _safe_ffmpeg_path(src),
                        "-i",
                        _safe_ffmpeg_path(cleaned_wav),
                        "-map",
                        "0:v:0",
                        "-map",
                        "1:a:0",
                        *hw_video_args,
                        "-c:a",
                        "aac",
                        "-b:a",
                        "192k",
                        "-avoid_negative_ts",
                        "make_zero",
                        "-movflags",
                        "+faststart",
                        "-shortest",
                        _safe_ffmpeg_path(out_path),
                    ]
                    if self._run_ffmpeg(fallback_cmd, power_mode, timeout_sec=ffmpeg_timeout_sec) != 0:
                        raise RuntimeError(
                            "Could not save the finished MP4 video. Try remuxing the source file into a standard H.264 MP4 container and run again."
                        )

            reserved_out_path = None
            return out_path
        except Exception:
            if reserved_out_path is not None:
                try:
                    reserved_out_path.unlink(missing_ok=True)
                except OSError:
                    pass
            raise
        finally:
            self.current_tmp_dir = None
            safe_rmtree(tmp_dir)

    def _run_batch_worker(
        self,
        items: list[QueueItem],
        base_dest: Path,
        strength_mode: str,
        power_mode: str,
        preview_only: bool,
        naming_style: str,
        order_style: str,
        custom_base: str,
        start_num: int,
    ) -> None:
        saved_count = 0
        failed_notes: list[str] = []
        total_items = len(items)
        tracker = SmoothProgressTracker()

        durations = [
            max(10.0, min(PREVIEW_LIMIT_SECONDS, it.duration_sec or PREVIEW_LIMIT_SECONDS))
            if preview_only
            else max(15.0, it.duration_sec or 60.0)
            for it in items
        ]
        total_weight = sum(durations) or float(total_items)
        cursor = 0.0

        try:
            for idx, item in enumerate(items):
                span = durations[idx] / total_weight
                if self.cancel_requested:
                    item.status = "Stopped"
                    self.after(0, self._refresh_queue_list_ui)
                    break

                item.status = "Cleaning"
                self.after(0, self._refresh_queue_list_ui)
                try:
                    out_path = self._process_single_item(
                        item=item,
                        item_idx=idx,
                        total_items=total_items,
                        base_dest=base_dest,
                        strength_mode=strength_mode,
                        power_mode=power_mode,
                        preview_only=preview_only,
                        naming_style=naming_style,
                        order_style=order_style,
                        custom_base=custom_base,
                        start_num=start_num,
                        tracker=tracker,
                        weight_start=cursor,
                        weight_span=span,
                    )
                    item.status = "Saved"
                    item.output_path = out_path
                    self.last_output_file = out_path
                    self.last_output_dir = out_path.parent
                    saved_count += 1
                except Exception as exc:
                    if self.cancel_requested:
                        item.status = "Stopped"
                        self.after(0, self._refresh_queue_list_ui)
                        break
                    item.status = "Error"
                    item.error_note = str(exc)
                    failed_notes.append(f"{item.path.name}: {exc}")
                    self._log(f"Error on {item.path.name}: {exc}")

                cursor += span
                self.after(0, self._refresh_queue_list_ui)

            self.last_saved_count = saved_count
            if saved_count > 1:
                batch_roots = {it.batch_root for it in items if it.status == "Saved"}
                if len(batch_roots) == 1:
                    only_root = next(iter(batch_roots))
                    if only_root is not None:
                        folder_label = sanitize_filename_part(only_root.name) or "Folder"
                        self.last_output_dir = base_dest / f"{folder_label} - cleaned"
                    else:
                        self.last_output_dir = base_dest
                else:
                    self.last_output_dir = base_dest

            if self.cancel_requested:
                self._set_progress(0.0, self._tr("stopped"), step=0, eta_text="")
            elif saved_count > 0:
                if total_items == 1 and self.last_output_file:
                    done_msg = self._tr("done_single_tpl").format(
                        name=truncate_middle(self.last_output_file.name, 34)
                    )
                    saved_path_text = self._tr("saved_to_tpl").format(path=self.last_output_file)
                elif failed_notes:
                    done_msg = self._tr("done_partial_tpl").format(
                        saved=f"{saved_count:,}",
                        total=f"{total_items:,}",
                        skipped=len(failed_notes),
                    )
                    saved_path_text = self._tr("saved_to_tpl").format(
                        path=self.last_output_dir or base_dest
                    )
                else:
                    done_msg = self._tr("done_all_tpl").format(count=f"{saved_count:,}")
                    saved_path_text = self._tr("saved_to_tpl").format(
                        path=self.last_output_dir or base_dest
                    )
                self._set_progress(1.0, done_msg, step=3, eta_text="")
                self.after(0, lambda sp=saved_path_text: self._on_job_success(sp))
                if failed_notes:
                    summary = "\\n".join(failed_notes[:3])
                    self.after(
                        0,
                        lambda s=summary: self._show_alert(
                            "Completed with Skipped Files", s, is_error=True
                        ),
                    )
            else:
                first_err = failed_notes[0] if failed_notes else self._tr("could_not_finish")
                self._set_progress(0.0, self._tr("could_not_finish"), step=0, eta_text="")
                self.after(
                    0, lambda m=first_err: self._show_alert(self._tr("could_not_finish"), m, is_error=True)
                )
        finally:
            self.after(0, self._on_job_finished)

    def _on_job_success(self, saved_path_text: str = "") -> None:
        self.saved_path_label.configure(text=saved_path_text)
        self.result_actions.pack(fill="x", pady=(10, 0))

    def _on_job_finished(self) -> None:
        self.is_running = False
        self._refresh_workspace_ui()

    def _on_close(self) -> None:
        self.cancel_requested = True
        if self.active_proc and self.active_proc.poll() is None:
            try:
                self.active_proc.terminate()
                self.active_proc.wait(timeout=1.0)
            except Exception:
                try:
                    self.active_proc.kill()
                except Exception:
                    pass
        if self.current_tmp_dir and self.current_tmp_dir.exists():
            safe_rmtree(self.current_tmp_dir)
        self.destroy()

    def _open_last_output(self) -> None:
        if not self.last_output_file:
            return
        if is_network_path(self.last_output_file):
            self._show_alert(
                self._tr("network_path_blocked_title"),
                self._tr("network_path_blocked_body"),
                is_error=True,
            )
            return
        target = self.last_output_file.resolve(strict=False)
        if is_network_path(target) or not target.exists():
            return
        if sys.platform == "darwin":
            subprocess.Popen(["open", "--", str(target)])
        elif sys.platform == "win32":
            os.startfile(str(target))  # type: ignore[attr-defined]
        else:
            subprocess.Popen(["xdg-open", str(target)])

    def _reveal_last_output(self) -> None:
        if self.last_saved_count == 1 and self.last_output_file and self.last_output_file.exists():
            reveal_in_file_manager(self.last_output_file)
            return
        target = self.last_output_dir or self.last_output_file or self.get_effective_output_dir(create=False)
        if target and target.exists():
            reveal_in_file_manager(target)


if __name__ == "__main__":
    app = KeepVoiceDesktopApp()
    app.mainloop()
`;

export const MAC_INSTALLER_COMMAND = `#!/bin/bash
set -e
ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
APP_DIR="$ROOT_DIR/system/app"
VENV_DIR="$ROOT_DIR/system/.venv"
cd "$ROOT_DIR"

echo "Starting keep-voice.com for Mac..."

if ! command -v brew >/dev/null 2>&1; then
  if [ -x /opt/homebrew/bin/brew ]; then
    eval "$(/opt/homebrew/bin/brew shellenv)"
  elif [ -x /usr/local/bin/brew ]; then
    eval "$(/usr/local/bin/brew shellenv)"
  else
    echo "Homebrew or Python 3.11 is required to run from source on macOS."
    echo "Install Homebrew from https://brew.sh (or install Python 3.11 from python.org) and re-run."
    echo "Or download the standalone KeepVoice-Mac.dmg installer from https://keep-voice.com/mac."
    exit 1
  fi
fi

if [ -x "$ROOT_DIR/bin/ffmpeg" ]; then
  export KEEP_VOICE_FFMPEG_PATH="$ROOT_DIR/bin/ffmpeg"
  export KEEP_VOICE_FFPROBE_PATH="$ROOT_DIR/bin/ffprobe"
elif ! command -v ffmpeg >/dev/null 2>&1; then
  echo "LGPLv2.1 FFmpeg binary not found in $ROOT_DIR/bin or PATH."
  echo "Place an LGPLv2.1 build of ffmpeg and ffprobe in $ROOT_DIR/bin and run again."
  exit 1
fi

if ! brew list python@3.11 >/dev/null 2>&1; then
  brew install python@3.11 python-tk@3.11
fi

PY_BIN="$(brew --prefix python@3.11)/bin/python3.11"

if [ ! -d "$VENV_DIR" ]; then
  "$PY_BIN" -m venv "$VENV_DIR"
fi

source "$VENV_DIR/bin/activate"

if [ ! -f "$VENV_DIR/.deps_v4_pinned_installed" ]; then
  python -m pip install "pip==24.3.1" "setuptools==75.8.0" "wheel==0.45.1"
  python -m pip install --only-binary=:all: -r "$APP_DIR/requirements.txt"
  touch "$VENV_DIR/.deps_v4_pinned_installed"
fi

if [ ! -f "$APP_DIR/icons/app_icon.png" ]; then
  python "$APP_DIR/make_icons.py" "$APP_DIR/icons"
fi

python "$APP_DIR/keep_voice_desktop.py"
`;

export const WINDOWS_INSTALLER_BAT = `@echo off
setlocal enabledelayedexpansion
set "ROOT_DIR=%~dp0"
set "APP_DIR=%ROOT_DIR%system\\app"
set "VENV_DIR=%ROOT_DIR%system\\.venv"
cd /d "%ROOT_DIR%"

echo Starting keep-voice.com for Windows...

where py >nul 2>nul
if %errorlevel% neq 0 (
  winget install --id Python.Python.3.11 -e --accept-package-agreements --accept-source-agreements
)

if exist "%ROOT_DIR%bin\\ffmpeg.exe" (
  set "KEEP_VOICE_FFMPEG_PATH=%ROOT_DIR%bin\\ffmpeg.exe"
  set "KEEP_VOICE_FFPROBE_PATH=%ROOT_DIR%bin\\ffprobe.exe"
) else (
  where ffmpeg >nul 2>nul
  if %errorlevel% neq 0 (
    echo LGPLv2.1 FFmpeg was not found in "%ROOT_DIR%bin" or PATH.
    echo Download an LGPL build (e.g. BtbN win64-lgpl) and place ffmpeg.exe and ffprobe.exe in "%ROOT_DIR%bin".
    pause
    exit /b 1
  )
)

if not exist "%VENV_DIR%" (
  py -3.11 -m venv "%VENV_DIR%"
  if errorlevel 1 (
    python -m venv "%VENV_DIR%"
  )
)

call "%VENV_DIR%\\Scripts\\activate.bat"

if not exist "%VENV_DIR%\\.deps_v4_pinned_installed" (
  python -m pip install "pip==24.3.1" "setuptools==75.8.0" "wheel==0.45.1"
  python -m pip install --only-binary=:all: -r "%APP_DIR%\\requirements.txt"
  type nul > "%VENV_DIR%\\.deps_v4_pinned_installed"
)

if not exist "%APP_DIR%\\icons\\app_icon.png" (
  python "%APP_DIR%\\make_icons.py" "%APP_DIR%\\icons"
)

python "%APP_DIR%\\keep_voice_desktop.py"
pause
`;

export const MAC_BUILD_DMG_COMMAND = `#!/bin/bash
set -e
ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
APP_DIR="$ROOT_DIR/system/app"
VENV_DIR="$ROOT_DIR/system/.venv"
BUILD_DIR="$ROOT_DIR/system/build_work"
cd "$ROOT_DIR"

echo "======================================================"
echo "  Building Lightweight KeepVoice-Mac.dmg Installer"
echo "======================================================"

if [ ! -x "$VENV_DIR/bin/python" ]; then
  echo "Please run Start_keep-voice_Mac.command once first."
  exit 1
fi

source "$VENV_DIR/bin/activate"
python -m pip install --quiet "pyinstaller==6.22.3"

mkdir -p "$BUILD_DIR/bin" "$BUILD_DIR/icons"
python "$APP_DIR/make_icons.py" "$BUILD_DIR/icons"

FFMPEG_SRC="\${KEEP_VOICE_FFMPEG_PATH:-$(command -v ffmpeg)}"
FFPROBE_SRC="\${KEEP_VOICE_FFPROBE_PATH:-$(command -v ffprobe)}"

# LGPLv2.1 hard compliance check before packaging
BUILDCONF="$("$FFMPEG_SRC" -hide_banner -buildconf 2>&1 || true)"
if echo "$BUILDCONF" | grep -Eqi -- '--enable-gpl|--enable-nonfree|libx264|libx265|libfdk'; then
  echo "ERROR: Refusing to package GPL/nonfree FFmpeg binary. Provide an LGPLv2.1 build."
  exit 1
fi

cp "$FFMPEG_SRC" "$BUILD_DIR/bin/ffmpeg"
cp "$FFPROBE_SRC" "$BUILD_DIR/bin/ffprobe"
chmod +x "$BUILD_DIR/bin/ffmpeg" "$BUILD_DIR/bin/ffprobe"

PYINSTALLER_EXTRA_ARGS=()
if [ -f "$BUILD_DIR/icons/app_icon.icns" ]; then
  PYINSTALLER_EXTRA_ARGS+=("--icon" "$BUILD_DIR/icons/app_icon.icns")
fi

if [ -n "\${PYINSTALLER_TARGET_ARCH:-}" ]; then
  PYINSTALLER_EXTRA_ARGS+=("--target-arch" "\${PYINSTALLER_TARGET_ARCH}")
fi

# Build .app bundle (--onedir) and place FFmpeg as standalone user-replaceable binaries in Resources/bin
pyinstaller --noconfirm --clean --windowed \\
  --name "KeepVoice" \\
  --distpath "$BUILD_DIR/dist" \\
  --workpath "$BUILD_DIR/work" \\
  --specpath "$BUILD_DIR" \\
  "\${PYINSTALLER_EXTRA_ARGS[@]}" \\
  --add-data "$BUILD_DIR/icons:icons" \\
  --collect-all customtkinter \\
  --collect-all tkinterdnd2 \\
  "$APP_DIR/keep_voice_desktop.py"

mkdir -p "$BUILD_DIR/dist/KeepVoice.app/Contents/Resources/bin"
cp "$BUILD_DIR/bin/ffmpeg" "$BUILD_DIR/dist/KeepVoice.app/Contents/Resources/bin/ffmpeg"
cp "$BUILD_DIR/bin/ffprobe" "$BUILD_DIR/dist/KeepVoice.app/Contents/Resources/bin/ffprobe"
chmod +x "$BUILD_DIR/dist/KeepVoice.app/Contents/Resources/bin/ffmpeg" "$BUILD_DIR/dist/KeepVoice.app/Contents/Resources/bin/ffprobe"
if [ -f "$ROOT_DIR/../THIRD_PARTY_NOTICES.md" ]; then
  cp "$ROOT_DIR/../THIRD_PARTY_NOTICES.md" "$BUILD_DIR/dist/KeepVoice.app/Contents/Resources/THIRD_PARTY_NOTICES.md"
fi
if [ -f "$ROOT_DIR/../LICENSE" ]; then
  cp "$ROOT_DIR/../LICENSE" "$BUILD_DIR/dist/KeepVoice.app/Contents/Resources/LICENSE"
fi
if [ -f "$ROOT_DIR/../NOTICE" ]; then
  cp "$ROOT_DIR/../NOTICE" "$BUILD_DIR/dist/KeepVoice.app/Contents/Resources/NOTICE"
fi

# Ad-hoc signature (codesign -s -) verifies local bundle integrity only, not Developer ID notarization.
if command -v codesign >/dev/null 2>&1; then
  codesign --force --sign - "$BUILD_DIR/dist/KeepVoice.app/Contents/Resources/bin/ffmpeg"
  codesign --force --sign - "$BUILD_DIR/dist/KeepVoice.app/Contents/Resources/bin/ffprobe"
  codesign --force --deep --sign - "$BUILD_DIR/dist/KeepVoice.app"
  codesign --verify --deep --strict --verbose=2 "$BUILD_DIR/dist/KeepVoice.app"
fi

STAGE_DIR="$BUILD_DIR/dmg_stage"
RW_DMG="$BUILD_DIR/KeepVoice-temp.dmg"
FINAL_DMG="$ROOT_DIR/KeepVoice-Mac.dmg"

rm -rf "$STAGE_DIR" "$RW_DMG" "$FINAL_DMG"
mkdir -p "$STAGE_DIR/.background"
ditto "$BUILD_DIR/dist/KeepVoice.app" "$STAGE_DIR/KeepVoice.app"
ln -s /Applications "$STAGE_DIR/Applications"
cp "$BUILD_DIR/icons/dmg_background.png" "$STAGE_DIR/.background/dmg_background.png"
if [ -f "$BUILD_DIR/icons/app_icon.icns" ]; then
  cp "$BUILD_DIR/icons/app_icon.icns" "$STAGE_DIR/.VolumeIcon.icns"
fi

hdiutil create -volname "keep-voice.com" -srcfolder "$STAGE_DIR" -fs HFS+ -format UDRW "$RW_DMG"

MOUNT_DIR="/Volumes/keep-voice.com"
hdiutil attach -readwrite -noverify -noautoopen "$RW_DMG" >/dev/null
sleep 1

osascript <<EOF || true
tell application "Finder"
  tell disk "keep-voice.com"
    open
    set current view of container window to icon view
    set toolbar visible of container window to false
    set statusbar visible of container window to false
    set bounds of container window to {180, 140, 840, 540}
    set viewOptions to the icon view options of container window
    set arrangement of viewOptions to not arranged
    set icon size of viewOptions to 96
    set background picture of viewOptions to file ".background:dmg_background.png"
    set position of item "KeepVoice.app" of container window to {180, 195}
    set position of item "Applications" of container window to {480, 195}
    close
    open
    update without registering applications
    delay 1
  end tell
end tell
EOF

if command -v SetFile >/dev/null 2>&1 && [ -f "$MOUNT_DIR/.VolumeIcon.icns" ]; then
  SetFile -a C "$MOUNT_DIR" || true
fi

sync
hdiutil detach "$MOUNT_DIR" -force >/dev/null || true
hdiutil convert "$RW_DMG" -format UDZO -imagekey zlib-level=9 -o "$FINAL_DMG"
rm -f "$RW_DMG"
echo "Created lightweight standalone branded installer: $FINAL_DMG"
`;

export const WINDOWS_BUILD_EXE_BAT = `@echo off
setlocal
set "ROOT_DIR=%~dp0"
set "APP_DIR=%ROOT_DIR%system\\app"
set "VENV_DIR=%ROOT_DIR%system\\.venv"
set "BUILD_DIR=%ROOT_DIR%system\\build_work"
cd /d "%ROOT_DIR%"

echo ======================================================
echo   Building Lightweight KeepVoice-Windows (LGPL Onedir)
echo ======================================================

call "%VENV_DIR%\\Scripts\\activate.bat"
python -m pip install --quiet "pyinstaller==6.22.3"

mkdir "%BUILD_DIR%\\bin" 2>nul
mkdir "%BUILD_DIR%\\icons" 2>nul
python "%APP_DIR%\\make_icons.py" "%BUILD_DIR%\\icons"

if defined KEEP_VOICE_FFMPEG_PATH (
  copy /Y "%KEEP_VOICE_FFMPEG_PATH%" "%BUILD_DIR%\\bin\\ffmpeg.exe" >nul
) else (
  for /f "delims=" %%F in ('where ffmpeg') do copy /Y "%%F" "%BUILD_DIR%\\bin\\ffmpeg.exe" >nul
)
if defined KEEP_VOICE_FFPROBE_PATH (
  copy /Y "%KEEP_VOICE_FFPROBE_PATH%" "%BUILD_DIR%\\bin\\ffprobe.exe" >nul
) else (
  for /f "delims=" %%F in ('where ffprobe') do copy /Y "%%F" "%BUILD_DIR%\\bin\\ffprobe.exe" >nul
)

"%BUILD_DIR%\\bin\\ffmpeg.exe" -hide_banner -buildconf | findstr /I /C:"--enable-gpl" /C:"--enable-nonfree" /C:"libx264" /C:"libx265" /C:"libfdk" >nul
if %errorlevel% equ 0 (
  echo ERROR: Refusing to package GPL or nonfree FFmpeg binary. Use an LGPLv2.1 build.
  exit /b 1
)

REM LGPLv2.1 Section 6: Use --onedir so ffmpeg.exe/ffprobe.exe remain standalone user-replaceable files in bin\\
pyinstaller --noconfirm --clean --windowed --onedir ^
  --name "KeepVoice-Windows" ^
  --distpath "%ROOT_DIR%" ^
  --workpath "%BUILD_DIR%\\work" ^
  --specpath "%BUILD_DIR%" ^
  --icon "%BUILD_DIR%\\icons\\app_icon.ico" ^
  --add-data "%BUILD_DIR%\\icons;icons" ^
  --collect-all customtkinter ^
  --collect-all tkinterdnd2 ^
  "%APP_DIR%\\keep_voice_desktop.py"

mkdir "%ROOT_DIR%KeepVoice-Windows\\bin" 2>nul
copy /Y "%BUILD_DIR%\\bin\\ffmpeg.exe" "%ROOT_DIR%KeepVoice-Windows\\bin\\ffmpeg.exe" >nul
copy /Y "%BUILD_DIR%\\bin\\ffprobe.exe" "%ROOT_DIR%KeepVoice-Windows\\bin\\ffprobe.exe" >nul
if exist "%ROOT_DIR%..\\THIRD_PARTY_NOTICES.md" copy /Y "%ROOT_DIR%..\\THIRD_PARTY_NOTICES.md" "%ROOT_DIR%KeepVoice-Windows\\THIRD_PARTY_NOTICES.md" >nul
if exist "%ROOT_DIR%..\\LICENSE" copy /Y "%ROOT_DIR%..\\LICENSE" "%ROOT_DIR%KeepVoice-Windows\\LICENSE" >nul

echo Created replaceable LGPL Windows app directory: %ROOT_DIR%KeepVoice-Windows\\KeepVoice-Windows.exe
pause
`;

export const GITHUB_RELEASE_WORKFLOW_YML = `# Canonical LGPLv2.1 desktop release pipeline lives in .github/workflows/build-and-publish-r2.yml.
# Both macOS (universal arm64 + x86_64) and Windows (--onedir + installer) enforce:
#   1. LGPLv2.1-only FFmpeg (--disable-gpl --disable-nonfree, zero libx264/libx265)
#   2. Hard CI check on \`ffmpeg -buildconf\` before packaging or upload
#   3. Standalone user-replaceable ffmpeg/ffprobe binaries in bin/ alongside THIRD_PARTY_NOTICES.md
#   4. Matching FFmpeg source tarballs uploaded to Cloudflare R2 sources/
`;

export const DESKTOP_REQUIREMENTS_TXT = `numpy==2.2.6
customtkinter==5.2.2
tkinterdnd2==0.4.3
`;

export const DESKTOP_README_TXT = `keep-voice.com for Mac & Windows (Fast Lightweight Edition)
===========================================================

Top-level executables (everything else lives cleanly inside the "system" folder):
1. Running right away on your computer:
   - Mac: Double-click "Start_keep-voice_Mac.command"
     (First time only: Right-click -> Open -> Open)
   - Windows: Double-click "Start_keep-voice_Windows.bat"

2. Highlights inside the Desktop App:
   - Ultra-fast multi-core offline vocal isolation (same smooth voice quality as the web app,
     with zero heavy downloads and full original 4K/1080p video clarity)
   - Balanced Mode (keeps your Mac/PC responsive) or Max Power Mode (uses full CPU speed)
   - Drag and drop one or multiple videos (or folders) straight onto the window
   - Sequential batch queue with reorder arrows, smooth monotonic progress, and gliding time estimate
   - Always-visible Save Location bar (defaults to Downloads/Keep Voice Cleaned, persists custom choice)
   - Add Files, Add Folder, and Drag & Drop with subfolder mirroring (<Folder> - cleaned)
   - Advanced Settings: smart output naming with optional order numbering

3. Building lightweight standalone installers for customers:
   - Mac: Double-click "Build_Mac_DMG.command" -> creates "KeepVoice-Mac.dmg"
   - Windows: Double-click "Build_Windows_EXE.bat" -> creates "KeepVoice.exe"
`;

export function getDesktopBundleFiles(): DesktopBundleFile[] {
  return [
    {
      id: 'mac',
      path: 'keep-voice-desktop/Start_keep-voice_Mac.command',
      label: 'Start_keep-voice_Mac.command',
      platform: 'mac',
      executable: true,
      content: MAC_INSTALLER_COMMAND,
    },
    {
      id: 'win',
      path: 'keep-voice-desktop/Start_keep-voice_Windows.bat',
      label: 'Start_keep-voice_Windows.bat',
      platform: 'windows',
      executable: false,
      content: WINDOWS_INSTALLER_BAT,
    },
    {
      id: 'dmg_builder',
      path: 'keep-voice-desktop/Build_Mac_DMG.command',
      label: 'Build_Mac_DMG.command',
      platform: 'mac',
      executable: true,
      content: MAC_BUILD_DMG_COMMAND,
    },
    {
      id: 'exe_builder',
      path: 'keep-voice-desktop/Build_Windows_EXE.bat',
      label: 'Build_Windows_EXE.bat',
      platform: 'windows',
      executable: false,
      content: WINDOWS_BUILD_EXE_BAT,
    },
    {
      id: 'app',
      path: 'keep-voice-desktop/system/app/keep_voice_desktop.py',
      label: 'system/app/keep_voice_desktop.py',
      platform: 'all',
      executable: false,
      content: VOCALPURE_DESKTOP_PY,
    },
    {
      id: 'icons',
      path: 'keep-voice-desktop/system/app/make_icons.py',
      label: 'system/app/make_icons.py',
      platform: 'all',
      executable: false,
      content: MAKE_ICONS_PY,
    },
    {
      id: 'reqs',
      path: 'keep-voice-desktop/system/app/requirements.txt',
      label: 'system/app/requirements.txt',
      platform: 'all',
      executable: false,
      content: DESKTOP_REQUIREMENTS_TXT,
    },
    {
      id: 'gh_workflow',
      path: 'keep-voice-desktop/system/ci/build-desktop-installers.yml',
      label: 'system/ci/build-desktop-installers.yml',
      platform: 'all',
      executable: false,
      content: GITHUB_RELEASE_WORKFLOW_YML,
    },
    {
      id: 'readme',
      path: 'keep-voice-desktop/system/docs/README.txt',
      label: 'system/docs/README.txt',
      platform: 'all',
      executable: false,
      content: DESKTOP_README_TXT,
    },
  ];
}

export function buildDesktopBundleZip(): Uint8Array {
  const entries: ZipEntryInput[] = getDesktopBundleFiles().map((f) => ({
    path: f.path,
    content: f.content,
    executable: f.executable,
  }));
  return buildZipArchive(entries);
}
