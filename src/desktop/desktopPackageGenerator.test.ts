import { test } from 'vitest';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildDesktopBundleZip, getDesktopBundleFiles } from './desktopPackageGenerator';

test('admin zip keeps only clickable executables at top level and puts all support files in system/', () => {
  const files = getDesktopBundleFiles();
  assert.equal(files.length, 9);

  const topLevelFiles = files.filter((f) => f.path.split('/').length === 2);
  const nestedFiles = files.filter((f) => f.path.split('/').length > 2);

  assert.equal(topLevelFiles.length, 4);
  for (const f of topLevelFiles) {
    assert.ok(
      f.path.endsWith('.command') || f.path.endsWith('.bat'),
      `Expected only executables at top level, got ${f.path}`
    );
  }
  for (const f of nestedFiles) {
    assert.ok(
      f.path.startsWith('keep-voice-desktop/system/'),
      `Expected supporting file inside system/, got ${f.path}`
    );
  }
});

test('ground-up lightweight keep-voice.com desktop bundle uses multi-core NumPy DSP, Max Power mode, smooth monotonic progress, and zero PyTorch/Demucs bloat', () => {
  const files = getDesktopBundleFiles();
  const appFile = files.find((f) => f.id === 'app');
  const iconsFile = files.find((f) => f.id === 'icons');
  const macFile = files.find((f) => f.id === 'mac');
  const winFile = files.find((f) => f.id === 'win');
  const dmgFile = files.find((f) => f.id === 'dmg_builder');
  const exeFile = files.find((f) => f.id === 'exe_builder');
  const reqFile = files.find((f) => f.id === 'reqs');

  // Core lightweight engine & zero bloat assertions
  assert.ok(appFile && appFile.content.includes('estimate_global_track_profile'));
  assert.ok(appFile && appFile.content.includes('separate_vocals_chunk_numpy'));
  assert.ok(appFile && appFile.content.includes('global_profile=global_profile'));
  assert.ok(
    appFile &&
      appFile.content.includes('if global_profile and global_profile.get("post_speech_ref", 0.0) > 1e-4:') &&
      appFile.content.includes('effective_speech_ref = float(global_profile["post_speech_ref"])')
  );
  assert.ok(appFile && appFile.content.includes('process_wav_parallel'));
  assert.ok(appFile && appFile.content.includes('SmoothProgressTracker'));
  assert.ok(appFile && appFile.content.includes('resolve_worker_plan'));
  assert.ok(appFile && appFile.content.includes('POWER_MODE_OPTIONS'));
  assert.ok(appFile && appFile.content.includes('Max Power (Fastest speed)'));
  assert.equal(appFile?.content.includes('demucs'), false, 'Should remove Demucs bloat');
  assert.equal(appFile?.content.includes('import torch'), false, 'Should remove PyTorch bloat');

  // Brand, UX, Drag & Drop, Queue, Smart Naming, Safety
  assert.ok(appFile && appFile.content.includes('AlertDialog'));
  assert.ok(appFile && appFile.content.includes('build_unique_output_path'));
  assert.ok(appFile && appFile.content.includes('has_audio_stream'));
  assert.ok(appFile && appFile.content.includes('disk_usage'));
  assert.ok(appFile && appFile.content.includes('WM_DELETE_WINDOW'));
  assert.ok(appFile && appFile.content.includes('APP_NAME = "keep-voice.com"'));
  assert.ok(appFile && appFile.content.includes('#14B8A6'));
  assert.ok(appFile && appFile.content.includes('tkinterdnd2'));
  assert.ok(appFile && appFile.content.includes('parse_dropped_paths'));
  assert.ok(appFile && appFile.content.includes('expand_media_paths'));
  assert.ok(appFile && appFile.content.includes('QueueItem'));
  assert.ok(appFile && appFile.content.includes('NAMING_STYLE_OPTIONS'));
  assert.ok(appFile && appFile.content.includes('ORDER_STYLE_OPTIONS'));
  assert.ok(appFile && appFile.content.includes('format_output_stem'));
  assert.ok(appFile && appFile.content.includes('_run_batch_worker'));
  assert.equal(appFile?.content.toLowerCase().includes('church'), false);
  assert.equal(appFile?.content.toLowerCase().includes('remove-music.com'), false);

  // Requirements & installers: zero torch/demucs bloat
  assert.ok(reqFile && reqFile.content.includes('numpy') && reqFile.content.includes('tkinterdnd2'));
  assert.equal(reqFile?.content.includes('demucs'), false);

  assert.ok(iconsFile && iconsFile.content.includes('render_dmg_background_rgba'));
  assert.ok(
    macFile?.executable === true &&
      macFile.content.includes('system/app') &&
      macFile.content.includes('keep_voice_desktop.py') &&
      macFile.content.includes('.deps_v4_pinned_installed') &&
      macFile.content.includes('pip==24.3.1') &&
      macFile.content.includes('--only-binary=:all:') &&
      !macFile.content.includes('--require-hashes') &&
      !macFile.content.includes('brew install ffmpeg') &&
      !macFile.content.includes('torch')
  );
  assert.ok(
    winFile?.content.includes('KEEP_VOICE_FFMPEG_PATH') &&
      winFile.content.includes('system\\app') &&
      winFile.content.includes('keep_voice_desktop.py') &&
      winFile.content.includes('.deps_v4_pinned_installed') &&
      winFile.content.includes('pip==24.3.1') &&
      winFile.content.includes('--only-binary=:all:') &&
      !winFile.content.includes('--require-hashes') &&
      !winFile.content.includes('Gyan.FFmpeg') &&
      !winFile.content.includes('torch')
  );
  assert.ok(
    dmgFile?.executable === true &&
      dmgFile.content.includes('KeepVoice-Mac.dmg') &&
      dmgFile.content.includes('dmg_background.png') &&
      dmgFile.content.includes('--collect-all tkinterdnd2') &&
      dmgFile.content.includes('Contents/Resources/bin/ffmpeg') &&
      dmgFile.content.includes('Contents/Resources/THIRD_PARTY_NOTICES.md') &&
      dmgFile.content.includes('Contents/Resources/LICENSE') &&
      dmgFile.content.includes('Contents/Resources/NOTICE') &&
      dmgFile.content.includes('codesign --force --deep --sign -') &&
      dmgFile.content.includes('codesign --verify --deep --strict') &&
      dmgFile.content.includes('-buildconf') &&
      !dmgFile.content.includes('demucs')
  );
  assert.ok(
    exeFile?.content.includes('KeepVoice') &&
      exeFile.content.includes('--icon') &&
      exeFile.content.includes('pyinstaller') &&
      exeFile.content.includes('--onedir') &&
      !exeFile.content.includes('--onefile') &&
      exeFile.content.includes('--collect-all tkinterdnd2') &&
      exeFile.content.includes('KeepVoice-Windows\\THIRD_PARTY_NOTICES.md') &&
      exeFile.content.includes('KeepVoice-Windows\\LICENSE') &&
      exeFile.content.includes('-buildconf') &&
      exeFile.content.includes('libfdk') &&
      !exeFile.content.includes('demucs')
  );

  const zipBytes = buildDesktopBundleZip();
  assert.ok(zipBytes.length > 25_000, 'Expected full desktop zip package > 25 KB');
});

test('desktop app exposes always-visible Save Location, persisted settings, deterministic folder ingestion, atomic collision safety, preflight checks, and offline footer version link', () => {
  const files = getDesktopBundleFiles();
  const appFile = files.find((f) => f.id === 'app');
  assert.ok(appFile);
  const src = appFile.content;

  // Always-visible Save Location bar & Downloads/Keep Voice Cleaned default
  assert.ok(src.includes('DEFAULT_EXPORT_SUBFOLDER = "Keep Voice Cleaned"'));
  assert.ok(src.includes('def windows_known_downloads()'));
  assert.ok(src.includes('SHGetKnownFolderPath'));
  assert.ok(src.includes('def default_export_dir()'));
  assert.ok(src.includes('self.save_location_card = ctk.CTkFrame('));
  assert.ok(src.includes('self.reset_save_btn = ctk.CTkButton('));
  assert.ok(src.includes('def _reset_output_dir(self)'));
  assert.equal(src.includes('Same folder as original'), false);

  // Settings persistence & startup fallback
  assert.ok(src.includes('def get_user_config_dir()'));
  assert.ok(src.includes('def load_saved_output_dir('));
  assert.ok(src.includes('def save_output_dir_setting('));

  // Dual input (Add Files + Add Folder) & deterministic safe folder ingestion
  assert.ok(src.includes('text="Add Files..."'));
  assert.ok(src.includes('text="Add Folder..."'));
  assert.ok(src.includes('def _choose_input_folder(self)'));
  assert.ok(src.includes('os.walk(root, followlinks=False)'));
  assert.ok(src.includes('def is_generated_output_file('));
  assert.ok(src.includes('MAX_QUEUE_ITEMS = 2000'));
  assert.ok(src.includes('tk_splitlist=self.tk.splitlist'));

  // Mirrored folder batches, exclusive file creation, preflight checks, safe reveal
  assert.ok(src.includes('def resolve_item_output_dir('));
  assert.ok(src.includes(' - cleaned'));
  assert.ok(src.includes('open(candidate, "xb")'));
  assert.ok(src.includes('f"{stem} ({counter}){out_ext}"'));
  assert.ok(src.includes('def check_dir_writable('));
  assert.ok(src.includes('def preflight_batch_checks('));
  assert.ok(src.includes('def reveal_in_file_manager('));
  assert.ok(src.includes('["explorer", f"/select,{path}"]'));

  // Offline footer version + browser-only links (no network client / updater, zero license keys)
  assert.ok(src.includes('APP_VERSION = '));
  assert.ok(src.includes('text="Get latest version"'));
  assert.ok(src.includes('webbrowser.open(DOWNLOAD_PAGE_URL)'));
  assert.ok(src.includes('SUPPORT_PAGE_URL = "https://keep-voice.com/support"'));
  assert.ok(src.includes('LICENSES_PAGE_URL = "https://keep-voice.com/licenses"'));
  assert.ok(src.includes('GPL-3.0-or-later'));
  assert.equal(src.includes('verify_license_key'), false, 'Desktop app must have zero license-key gating');
  assert.equal(src.includes('VPPRO-'), false, 'Desktop app must have zero VPPRO key logic');
  assert.equal(src.includes('LICENSE_SALT'), false, 'Desktop app must have zero license salt');
  assert.equal(src.includes('Unlock Full App'), false, 'Desktop app must have zero paid unlock CTA');
  assert.equal(src.includes('urllib.request'), false);
  assert.equal(src.includes('import requests'), false);

  // LGPLv2.1 / GPLv3 compliance: replaceable FFmpeg env/sibling lookup + hardware H.264 fallback (zero nonfree)
  assert.ok(src.includes('KEEP_VOICE_FFMPEG_PATH'));
  assert.ok(src.includes('def select_hardware_h264_encoder('));
  assert.ok(src.includes('h264_videotoolbox'));
  assert.ok(src.includes('h264_mf'));
  assert.equal(/libx264|libx265|libfdk_aac/i.test(src), false, 'Desktop Python app must never invoke GPL/nonfree encoders');
  assert.equal(/\bfull-length\b/i.test(src), false, 'Desktop copy must avoid unbounded full-length claims');

  // Verify GitHub Actions desktop CI workflow enforces LGPLv2.1, universal macOS, and replaceable Windows binaries
  const ciYml = readFileSync('.github/workflows/build-and-publish-r2.yml', 'utf8');
  assert.equal(ciYml.includes('brew install ffmpeg'), false);
  assert.equal(ciYml.includes('choco install ffmpeg'), false);
  assert.equal(ciYml.includes('--onefile'), false, 'Windows CI must use --onedir so FFmpeg stays user-replaceable');
  assert.ok(ciYml.includes('--disable-gpl'));
  assert.ok(ciYml.includes('-buildconf'));
  assert.ok(ciYml.includes('lipo -create'));
  assert.ok(ciYml.includes('macos-15-intel'));
  assert.ok(ciYml.includes('win64-lgpl'));
  assert.ok(ciYml.includes('THIRD_PARTY_NOTICES.md'));
  assert.ok(ciYml.includes('codesign --verify --deep --strict'));

  // Wave 5 bounded-memory streaming invariants (flat RSS regardless of file duration)
  assert.ok(src.includes('FLOOR_BLOCK_SECONDS = 8.0 * 512.0 / 44100.0'));
  assert.ok(src.includes('FLOOR_HALF_WINDOW_SECONDS = 96.0 * 512.0 / 44100.0'));
  assert.ok(src.includes('MOD_HALF_WINDOW_SECONDS = 30.0 * 512.0 / 44100.0'));
  assert.ok(src.includes('VAD_LOOKAHEAD_SECONDS = 4.0 * 512.0 / 44100.0'));
  assert.ok(src.includes('VAD_HANGOVER_SECONDS = 16.0 * 512.0 / 44100.0'));
  assert.ok(src.includes('PRESCAN_BATCH_FRAMES = 512'));
  assert.ok(src.includes('def estimate_global_track_profile_wav('));
  assert.ok(src.includes('np.lib.stride_tricks.sliding_window_view'));
  assert.ok(src.includes('class _StreamingOverlapWavWriter:'));
  assert.ok(src.includes('in_flight_sem = threading.Semaphore(in_flight_limit)'));
  assert.ok(
    src.includes('writer.write_chunk(write_idx, seg)') && src.includes('in_flight_sem.release()'),
    'Semaphore must be released inside the ordered writer after writing and freeing each chunk'
  );
  assert.equal(
    src.includes('raw_bytes = wf.readframes(n_frames)'),
    false,
    'Desktop streaming DSP must never load the entire WAV into RAM'
  );
  assert.equal(
    src.includes('frame_indices = starts[:, None]'),
    false,
    'Desktop workers must use zero-copy sliding_window_view instead of giant int64 index matrices'
  );

  // Security hardening invariants (protocol whitelists, traversal/symlink guards, no curl|bash, exact Python pins)
  assert.ok(src.includes('_WINDOWS_RESERVED_STEMS'));
  assert.ok(src.includes('def _assert_no_symlink_components('));
  assert.ok(src.includes('def _safe_ffmpeg_path('));
  assert.ok(src.includes('"-protocol_whitelist",\n                "file",') || src.includes('"-protocol_whitelist",\n                "file"'));
  assert.ok(src.includes('"-protocol_whitelist",\n                    "file,pipe"') || src.includes('"-protocol_whitelist",\n                "file,pipe"'));
  const macCmd = files.find((f) => f.id === 'mac')?.content ?? '';
  const dmgCmd = files.find((f) => f.id === 'dmg_builder')?.content ?? '';
  const reqTxt = files.find((f) => f.id === 'reqs')?.content ?? '';
  assert.equal(/curl\s+.*\|\s*(bash|sh)/i.test(macCmd), false, 'Mac launcher must never pipe curl to bash');
  assert.ok(dmgCmd.includes('PYINSTALLER_EXTRA_ARGS=()'));
  assert.ok(reqTxt.includes('numpy==2.2.6'));
  assert.ok(reqTxt.includes('customtkinter==5.2.2'));
  assert.ok(reqTxt.includes('tkinterdnd2==0.4.3'));

  // 6 verified Latin-script desktop UI languages, persisted prefs, first-launch picker & live switcher
  assert.ok(src.includes('PREFS_PATH = Path.home() / ".keepvoice_prefs.json"'));
  assert.ok(src.includes('def load_user_prefs('));
  assert.ok(src.includes('def save_user_prefs('));
  assert.ok(src.includes('class LanguagePickerDialog('));
  assert.ok(src.includes('DESKTOP_UI_LANGUAGES: list[tuple[str, str]] = ['));
  assert.ok(src.includes('DESKTOP_TRANSLATIONS: dict[str, dict[str, str]] = {'));
  assert.ok(src.includes('def _apply_language(self, lang_code: str)'));
  assert.ok(src.includes('self.lang_menu = ctk.CTkOptionMenu('));
  for (const code of ['"en"', '"de"', '"fr"', '"ms"', '"id"', '"tr"']) {
    assert.ok(src.includes(`${code}: {`), `Missing DESKTOP_TRANSLATIONS entry for ${code}`);
  }
  assert.equal(src.includes('arabic_reshaper'), false, 'Do not bundle CustomTkinter RTL reshaper workarounds');
  assert.equal(src.includes('python-bidi'), false, 'Do not bundle CustomTkinter bidi workarounds');

  // Offline desktop path, library loading, config, and launcher safeguards
  assert.ok(src.includes('def _harden_windows_dll_search_order()'));
  assert.ok(src.includes('SetDefaultDllDirectories(0x00001000)'));
  assert.ok(src.includes('SetDllDirectoryW("")'));
  assert.ok(src.includes('ctypes.WinDLL("shell32", winmode=0x00000800)'));
  assert.ok(src.includes('ctypes.WinDLL("ole32", winmode=0x00000800)'));
  assert.ok(src.includes('def is_network_path('));
  assert.ok(src.includes('def reject_network_path('));
  assert.ok(src.includes('def is_link_or_junction('));
  assert.ok(src.includes('st_reparse_tag'));
  assert.equal(src.includes('0x0400'), false, 'Must not broadly block cloud-sync FILE_ATTRIBUTE_REPARSE_POINT');
  assert.ok(src.includes('def safe_rmtree('));
  assert.ok(src.includes('def read_json_file_bounded('));
  assert.ok(src.includes('def _assert_not_playlist_file('));
  assert.ok(src.includes('b"\\xef\\xbb\\xbf"'));
  assert.ok(src.includes('if path.is_file() and "," not in path_str:'));
  assert.ok(src.includes('subprocess.Popen(["xdg-open", str(path.parent if path.is_file() else path)])'));
  assert.equal(src.includes('["xdg-open", "--"'), false, 'Do not pass -- to Linux xdg-open');
  assert.ok(src.includes('timed_out = threading.Event()'));
  assert.equal(src.includes('shutil.rmtree(tmp_dir'), false, 'Use safe_rmtree instead of shutil.rmtree on temp dirs');
  assert.ok(src.includes('"network_path_blocked_title"'));
  assert.ok(src.includes('"network_path_blocked_body"'));
  const translationCount = (src.match(/"network_path_blocked_body":/g) ?? []).length;
  assert.equal(translationCount, 6, 'All 6 desktop UI languages must define network_path_blocked_body');
});

