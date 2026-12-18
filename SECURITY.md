# Security Policy

## Reporting a Vulnerability

If you discover a security vulnerability in **keep-voice.com** or the **Keep Voice Desktop App**, please report it privately so we can investigate and ship a fix before public disclosure:

- **Email:** `support@keep-voice.com`
- **GitHub:** Private Security Advisories in the `aznamarketing-prod/keep-voice-com` repository

Please avoid opening public GitHub issues with exploit details or proof-of-concept payloads for unpatched vulnerabilities.

## Security Architecture & Guarantees

1. **100% On-Device Processing:** All video and audio files are processed locally inside your browser (WebAssembly / Web Workers) or offline desktop app (FFmpeg + NumPy). Zero media bytes, filenames, transcripts, or outputs are transmitted to external servers.
2. **Engine Binary Integrity:** Browser WebAssembly engine payloads (`ffmpeg-core` and `onnxruntime-web`) are pinned by SHA-256 checksums and verified in the browser with `crypto.subtle.digest('SHA-256', ...)` before execution or caching.
3. **Verifiable Desktop Installers:** Release builds publish `SHA256SUMS.txt` alongside `KeepVoice-Mac.dmg` and `KeepVoice-Windows.exe`. Desktop installers contain zero telemetry and make zero network requests after installation.
4. **Input & Path Safety:** WAV headers, `.onnx` model dimensions/sizes, ZIP paths, FFmpeg protocol whitelists (`-protocol_whitelist`), and output filesystem paths are strictly validated against traversal, flag injection, and resource exhaustion.
