#!/usr/bin/env python3
"""
Standalone Golden Output, Seam Continuity, Writer-Released Backpressure,
and Flat Peak RSS Verification Harness for keep-voice.com Desktop DSP (Wave 5 / Phase 1).

Usage:
  1. Export desktop sources first:
       npx tsx scripts/export-desktop-sources.ts .tmp-desktop-export
  2. Run fast golden + backpressure + RSS suite:
       python3 scripts/test-desktop-dsp.py .tmp-desktop-export/keep-voice-desktop/system/app/keep_voice_desktop.py
  3. Run full 2-hour flat-RSS scaling gate (< 1 GiB):
       python3 scripts/test-desktop-dsp.py --rss-2h .tmp-desktop-export/keep-voice-desktop/system/app/keep_voice_desktop.py
"""

from __future__ import annotations

import argparse
import importlib.util
import math
import os
import resource
import sys
import tempfile
import threading
import time
import types
import wave
from pathlib import Path

import numpy as np


def _install_headless_gui_stubs() -> None:
    """Allow importing keep_voice_desktop.py on headless CI servers without Tk/CustomTkinter."""
    if "tkinter" not in sys.modules:
        tk_mod = types.ModuleType("tkinter")
        tk_mod.filedialog = types.ModuleType("tkinter.filedialog")
        sys.modules["tkinter"] = tk_mod
        sys.modules["tkinter.filedialog"] = tk_mod.filedialog

    if "customtkinter" not in sys.modules:
        ctk_mod = types.ModuleType("customtkinter")

        class _DummyWidget:
            pass

        ctk_mod.CTk = _DummyWidget
        ctk_mod.CTkToplevel = _DummyWidget
        ctk_mod.CTkFrame = _DummyWidget
        ctk_mod.CTkButton = _DummyWidget
        ctk_mod.CTkLabel = _DummyWidget
        ctk_mod.CTkFont = _DummyWidget
        sys.modules["customtkinter"] = ctk_mod


def load_desktop_module(py_path: Path):
    _install_headless_gui_stubs()
    spec = importlib.util.spec_from_file_location("keep_voice_desktop_test_mod", str(py_path))
    if spec is None or spec.loader is None:
        raise RuntimeError(f"Could not load module from {py_path}")
    mod = importlib.util.module_from_spec(spec)
    sys.modules[spec.name] = mod
    spec.loader.exec_module(mod)
    return mod


def get_peak_rss_mib() -> float:
    """Return process peak RSS in MiB (macOS reports bytes, Linux reports KiB)."""
    ru = resource.getrusage(resource.RUSAGE_SELF).ru_maxrss
    if sys.platform == "darwin":
        return ru / (1024.0 * 1024.0)
    return ru / 1024.0


def generate_synthetic_speech_music_wav(
    dst_path: Path,
    duration_sec: float,
    sample_rate: int = 44100,
    seed: int = 42,
) -> None:
    """
    Stream-write a realistic stereo WAV containing center-panned speech-like formant bursts
    plus stereo-widened harmonic background music (written in 10s blocks so fixture creation
    itself does not inflate process peak RSS).
    """
    rng = np.random.default_rng(seed)
    total_samples = int(duration_sec * sample_rate)
    block_samples = sample_rate * 10

    with wave.open(str(dst_path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sample_rate)

        written = 0
        while written < total_samples:
            n = min(block_samples, total_samples - written)
            t = (np.arange(written, written + n, dtype=np.float32)) / float(sample_rate)

            # Center-panned speech-like cadence: active for 2.2s every 3.5s, modulated at 4 Hz
            cycle = np.mod(t, 3.5)
            speech_env = ((cycle < 2.2).astype(np.float32)) * (
                0.55 + 0.45 * np.sin(2.0 * np.pi * 4.2 * t)
            )
            speech = speech_env * (
                0.28 * np.sin(2.0 * np.pi * 240.0 * t)
                + 0.22 * np.sin(2.0 * np.pi * 680.0 * t)
                + 0.14 * np.sin(2.0 * np.pi * 1650.0 * t)
            )

            # Stereo background music bed (pan-offset chords + subtle noise)
            music_l = 0.16 * np.sin(2.0 * np.pi * 130.8 * t) + 0.12 * np.sin(2.0 * np.pi * 329.6 * t + 0.8)
            music_r = 0.16 * np.sin(2.0 * np.pi * 130.8 * t + 1.4) + 0.12 * np.sin(2.0 * np.pi * 392.0 * t)
            noise = rng.normal(0.0, 0.008, size=n).astype(np.float32)

            left = np.clip(speech + music_l + noise, -0.98, 0.98)
            right = np.clip(speech + music_r - noise, -0.98, 0.98)

            stereo_i16 = np.empty(n * 2, dtype=np.int16)
            stereo_i16[0::2] = np.round(left * 32767.0).astype(np.int16)
            stereo_i16[1::2] = np.round(right * 32767.0).astype(np.int16)
            wf.writeframes(stereo_i16.tobytes())
            written += n


def read_wav_mono_float32(path: Path) -> np.ndarray:
    with wave.open(str(path), "rb") as wf:
        ch = wf.getnchannels()
        raw = wf.readframes(wf.getnframes())
    pcm = np.frombuffer(raw, dtype=np.int16)
    if ch >= 2:
        return pcm.reshape(-1, ch)[:, 0].astype(np.float32) / 32768.0
    return pcm.astype(np.float32) / 32768.0


def compute_snr_db(ref: np.ndarray, test: np.ndarray) -> float:
    n = min(len(ref), len(test))
    diff = ref[:n].astype(np.float64) - test[:n].astype(np.float64)
    sig_pow = float(np.mean(ref[:n].astype(np.float64) ** 2)) + 1e-12
    err_pow = float(np.mean(diff ** 2))
    if err_pow <= 1e-18:
        return 120.0
    return 10.0 * math.log10(sig_pow / err_pow)


def test_golden_and_seam_continuity(mod, tmp_dir: Path) -> None:
    print("[1/3] Running Golden Equivalence (>60 dB SNR) & Seam Continuity check...")
    src_wav = tmp_dir / "golden_60s.wav"
    out_w1 = tmp_dir / "golden_w1.wav"
    out_w4 = tmp_dir / "golden_w4.wav"
    generate_synthetic_speech_music_wav(src_wav, duration_sec=60.0)

    # Verify streaming WAV pre-scan matches in-memory pre-scan
    with wave.open(str(src_wav), "rb") as wf:
        raw = wf.readframes(wf.getnframes())
    l_all, r_all = mod._decode_pcm_i16_stereo(raw, 2)
    prof_mem = mod.estimate_global_track_profile(l_all, r_all, sample_rate=44100, strength_mode="max")
    prof_wav = mod.estimate_global_track_profile_wav(src_wav, strength_mode="max")
    assert prof_mem["is_mono"] == prof_wav["is_mono"], "is_mono mismatch between WAV and memory prescan"
    assert abs(prof_mem["raw_speech_ref"] - prof_wav["raw_speech_ref"]) < 1e-3, "raw_speech_ref drift"
    assert abs(prof_mem["post_speech_ref"] - prof_wav["post_speech_ref"]) < 1e-3, "post_speech_ref drift"

    # Run streaming pipeline with 1 worker vs 4 workers
    mod.process_wav_parallel(src_wav, out_w1, strength_mode="max", workers=1)
    mod.process_wav_parallel(src_wav, out_w4, strength_mode="max", workers=4)

    y1 = read_wav_mono_float32(out_w1)
    y4 = read_wav_mono_float32(out_w4)
    assert len(y1) == len(l_all), f"Output length mismatch: {len(y1)} vs {len(l_all)}"
    assert len(y4) == len(l_all), f"Multi-worker length mismatch: {len(y4)} vs {len(l_all)}"

    snr_workers = compute_snr_db(y1, y4)
    assert snr_workers >= 60.0, f"Expected SNR >= 60 dB between 1-worker and 4-worker, got {snr_workers:.2f} dB"

    # Check boundary seam around first chunk handoff (22.5s..24.0s) for zero click spikes
    seam_idx = int((mod.CHUNK_DURATION_SEC - mod.CHUNK_OVERLAP_SEC) * 44100)
    seam_window = y4[seam_idx - 2048 : seam_idx + 2048]
    max_step = float(np.max(np.abs(np.diff(seam_window))))
    assert max_step < 0.25, f"Detected discontinuity click across chunk seam: max_step={max_step:.4f}"

    print(f"      PASS: 1w vs 4w SNR = {snr_workers:.2f} dB (>= 60 dB), seam max_step = {max_step:.4f}")


def test_writer_released_backpressure_under_jitter(mod, tmp_dir: Path) -> None:
    print("[2/3] Running Writer-Released Semaphore Backpressure test (chunk-0 jitter)...")
    src_wav = tmp_dir / "jitter_140s.wav"
    dst_wav = tmp_dir / "jitter_out.wav"
    # 140s => 7 chunks (step = 22.5s); with workers=2, in_flight_limit = 3
    generate_synthetic_speech_music_wav(src_wav, duration_sec=140.0)

    orig_fn = mod.separate_vocals_chunk_numpy
    lock = threading.Lock()
    call_order: list[int] = []
    chunk0_done = threading.Event()
    calls_before_chunk0_finished = 0

    def wrapped_chunk(*args, **kwargs):
        nonlocal calls_before_chunk0_finished
        with lock:
            call_idx = len(call_order)
            call_order.append(call_idx)
            if not chunk0_done.is_set():
                calls_before_chunk0_finished = len(call_order)
        if call_idx == 0:
            time.sleep(0.35)
        res = orig_fn(*args, **kwargs)
        if call_idx == 0:
            chunk0_done.set()
        return res

    mod.separate_vocals_chunk_numpy = wrapped_chunk
    try:
        mod.process_wav_parallel(src_wav, dst_wav, strength_mode="max", workers=2)
    finally:
        mod.separate_vocals_chunk_numpy = orig_fn

    # With workers=2 -> in_flight_limit=3: while chunk 0 is stalled, at most 3 chunks (0, 1, 2)
    # may ever enter workers; chunk 3 MUST stay blocked until chunk 0 is written and freed!
    assert calls_before_chunk0_finished <= 3, (
        f"Backpressure violation: {calls_before_chunk0_finished} chunks entered workers before "
        "chunk 0 was written (expected <= 3)"
    )
    print(f"      PASS: chunks submitted while chunk-0 stalled = {calls_before_chunk0_finished} (limit = 3)")


def test_flat_rss_scaling(mod, tmp_dir: Path, run_two_hour: bool) -> None:
    durations = [300.0, 1200.0, 7200.0] if run_two_hour else [120.0, 300.0]
    label = "5-min / 20-min / 2-hour" if run_two_hour else "2-min / 5-min (use --rss-2h for 2-hour gate)"
    print(f"[3/3] Running Flat Peak RSS scaling test ({label})...")

    rss_by_dur: list[tuple[float, float]] = []
    for dur in durations:
        src = tmp_dir / f"rss_{int(dur)}s.wav"
        dst = tmp_dir / f"rss_{int(dur)}s_out.wav"
        generate_synthetic_speech_music_wav(src, duration_sec=dur)
        t0 = time.monotonic()
        mod.process_wav_parallel(src, dst, strength_mode="max", workers=min(4, os.cpu_count() or 2))
        elapsed = time.monotonic() - t0
        rss_mib = get_peak_rss_mib()
        rss_by_dur.append((dur, rss_mib))
        print(f"      duration={int(dur)}s | elapsed={elapsed:.1f}s | peak_rss={rss_mib:.1f} MiB")
        src.unlink(missing_ok=True)
        dst.unlink(missing_ok=True)

    max_rss = max(r for _, r in rss_by_dur)
    assert max_rss < 1024.0, f"Peak RSS exceeded 1 GiB gate: {max_rss:.1f} MiB"
    if len(rss_by_dur) >= 2:
        rss_growth = rss_by_dur[-1][1] - rss_by_dur[0][1]
        assert rss_growth < 256.0, f"Peak RSS grew too much with duration: +{rss_growth:.1f} MiB"
    print(f"      PASS: Peak RSS remained flat at {max_rss:.1f} MiB (< 1024 MiB gate)")


def main() -> int:
    parser = argparse.ArgumentParser(description="Verify keep-voice.com desktop streaming DSP invariants")
    parser.add_argument("desktop_py", type=Path, help="Path to exported keep_voice_desktop.py")
    parser.add_argument("--rss-2h", action="store_true", help="Run full 2-hour flat-RSS scaling gate")
    args = parser.parse_args()

    if not args.desktop_py.exists():
        print(f"ERROR: Desktop Python source not found at {args.desktop_py}", file=sys.stderr)
        return 1

    mod = load_desktop_module(args.desktop_py)
    with tempfile.TemporaryDirectory(prefix="keep_voice_dsp_test_") as tmp:
        tmp_dir = Path(tmp)
        test_golden_and_seam_continuity(mod, tmp_dir)
        test_writer_released_backpressure_under_jitter(mod, tmp_dir)
        test_flat_rss_scaling(mod, tmp_dir, run_two_hour=args.rss_2h)

    print("\nALL DESKTOP DSP STREAMING CHECKS PASSED.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
