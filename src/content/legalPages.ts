export type LegalPageId = 'terms' | 'privacy' | 'imprint' | 'licenses';

export const LEGAL_PAGE_IDS: LegalPageId[] = ['terms', 'privacy', 'imprint', 'licenses'];

export const LEGAL_PAGE_PATHS: Record<LegalPageId, string> = {
  terms: '/terms',
  privacy: '/privacy',
  imprint: '/imprint',
  licenses: '/licenses',
};

export interface LegalSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface LegalPageContent {
  id: LegalPageId;
  path: string;
  navLabel: string;
  kicker: string;
  title: string;
  subtitle: string;
  effectiveDate: string;
  sections: LegalSection[];
}

export const OPERATOR_DETAILS = {
  brand: 'keep-voice.com',
  owner: 'Imran Hussain',
  tradingAs: 'AZNA Marketing',
  legalForm: 'Einzelunternehmen (Sole Proprietorship)',
  street: 'Am Neuenberg 12',
  cityZip: '60435 Frankfurt am Main',
  country: 'Germany (Deutschland)',
  phone: '+49 1522 7690821',
  supportEmail: 'support@keep-voice.com',
  businessEmail: 'info@azna-marketing.com',
  vatId: 'DE 355042054',
  supervisoryAuthority:
    'Der Hessische Beauftragte für Datenschutz und Informationsfreiheit (HBDI), Gustav-Stresemann-Ring 1, 65189 Wiesbaden, Germany',
} as const;

export const LEGAL_PAGES: Record<LegalPageId, LegalPageContent> = {
  terms: {
    id: 'terms',
    path: '/terms',
    navLabel: 'Terms of Use',
    kicker: 'Legal · Terms & Open-Source License',
    title: 'Terms of Use',
    subtitle:
      'Clear terms for using the free, open-source keep-voice.com Browser Studio and Mac & Windows Desktop App. Operated by Imran Hussain, trading as AZNA Marketing.',
    effectiveDate: 'Effective December 2026',
    sections: [
      {
        heading: '1. Provider & Scope',
        paragraphs: [
          'These Terms of Use govern your access to and use of the website https://keep-voice.com ("Browser Studio") and the downloadable macOS and Windows desktop software ("Desktop App"), collectively referred to as "keep-voice.com".',
          'keep-voice.com is operated by Imran Hussain, trading as AZNA Marketing (Einzelunternehmen / Sole Proprietorship), Am Neuenberg 12, 60435 Frankfurt am Main, Germany ("we", "us"). Contact: support@keep-voice.com.',
        ],
      },
      {
        heading: '2. Free & Open-Source Software (GPL-3.0-or-later)',
        paragraphs: [
          'keep-voice.com provides free, open-source software for local, on-device audio processing—specifically reducing or removing background music and ambient noise while preserving spoken voice and original video picture quality.',
        ],
        bullets: [
          'Open-Source License: Both the Browser Studio and the Mac & Windows Desktop App are licensed under the GNU General Public License v3.0 or later (GPL-3.0-or-later). You may run, study, share, and modify the software in accordance with GPL-3.0-or-later (see /licenses and the root LICENSE file).',
          'Browser Studio (FREE): Runs directly inside your web browser with zero account required and zero watermarks. Longer files may automatically split into manageable segments depending on browser memory.',
          'Desktop App for Mac & Windows (FREE): Unrestricted standalone offline installers (KeepVoice-Mac.dmg and KeepVoice-Windows.exe) for long-video processing without browser splitting, batch folder queues, and multi-core speed. 16 GB RAM is recommended for videos longer than approximately one hour. Zero license keys, zero trial caps, zero telemetry, and no built-in auto-updater.',
        ],
      },
      {
        heading: '3. Voluntary Contributions (Ko-fi)',
        paragraphs: [
          'All features of keep-voice.com are completely free for everyone. Optional contributions made via external links to Ko-fi (https://ko-fi.com/aznamarketing) are strictly voluntary expressions of appreciation to help support hosting, domain costs, and ongoing open-source maintenance.',
          'Voluntary contributions carry zero counter-performance (no perks, no unlocked software features, no supporter badges or logos, no shout-outs, and no priority feature voting) and are not tax-deductible charitable donations. Any payment transaction on Ko-fi is governed solely by Ko-fi’s terms and privacy policy.',
        ],
      },
      {
        heading: '4. User Content, Privacy & Copyright Responsibility',
        paragraphs: [
          'keep-voice.com processes all video and audio files 100% locally on your own computer or mobile device. We never upload, receive, store, inspect, or host your media files.',
          'You are solely responsible for ensuring that you own the necessary rights, licenses, or lawful permissions to process and use any video or audio files you open with keep-voice.com, and that your use complies with applicable copyright and privacy laws.',
        ],
      },
      {
        heading: '5. Warranty & Limitation of Liability',
        paragraphs: [
          'Audio separation quality depends on the acoustic mix, compression, and recording conditions of each source file. As free and open-source software distributed under GPL-3.0-or-later, keep-voice.com is provided "as is" without warranty of any kind, to the extent permitted by applicable law.',
          'Under German law, we remain liable without limitation for damages caused by intent or gross negligence, for injury to life, body, or health, under mandatory provisions of the German Product Liability Act (Produkthaftungsgesetz), or where an explicit guarantee has been assumed.',
        ],
      },
      {
        heading: '6. Governing Law & Contact',
        paragraphs: [
          'These Terms are governed by the laws of the Federal Republic of Germany, excluding the UN Convention on Contracts for the International Sale of Goods (CISG). Mandatory statutory consumer protection provisions of your country of residence remain unaffected.',
          'For open-source licensing, technical questions, or legal inquiries, email support@keep-voice.com.',
        ],
      },
    ],
  },

  privacy: {
    id: 'privacy',
    path: '/privacy',
    navLabel: 'Privacy Policy',
    kicker: 'Legal · GDPR (DSGVO) & CCPA',
    title: 'Privacy Policy',
    subtitle:
      'keep-voice.com is engineered so your videos and conversations never leave your device. Here is an exact, plain-language account of what runs locally and what minimal technical connection data is processed.',
    effectiveDate: 'Last updated December 2026',
    sections: [
      {
        heading: '1. Data Controller (Verantwortlicher)',
        paragraphs: [
          'Imran Hussain, trading as AZNA Marketing (Einzelunternehmen), Am Neuenberg 12, 60435 Frankfurt am Main, Germany.',
          'Privacy & Support Contact: support@keep-voice.com or info@azna-marketing.com · Phone: +49 1522 7690821.',
        ],
      },
      {
        heading: '2. 100% On-Device Video & Audio Processing (Zero Cloud Uploads)',
        paragraphs: [
          'All audio and video files (MP4, MOV, MKV, WEBM, MP3, WAV) that you open in the keep-voice.com Browser Studio or the Mac & Windows Desktop App are processed exclusively inside your own device’s local memory and CPU.',
          'Zero bytes of your media files, audio tracks, filenames, transcripts, or exported outputs are uploaded to our servers or to any third-party AI or cloud provider. You can verify this at any time by switching off Wi-Fi after loading the page and running a clip offline.',
        ],
      },
      {
        heading: '3. Local Browser Storage (IndexedDB & localStorage)',
        paragraphs: [
          'To deliver offline functionality without any server account, the Browser Studio may store purely local data inside your browser:',
        ],
        bullets: [
          'Optional Local AI Model Cache (IndexedDB): If you select the optional AI Heavy Music (Deezer Spleeter 2-Stems INT8 ONNX) engine, the browser downloads the ~50 MB model weights once from our first-party CDN (downloads.keep-voice.com), verifies their SHA-256 checksums, and caches them in IndexedDB (kvl-models-v1) for offline reuse. Likewise, if you explicitly import your own local .onnx vocal model file from your computer, it is cached locally in IndexedDB and never uploaded to us.',
          'Functional Preferences (localStorage / sessionStorage): Stores basic user-selected settings (such as quality mode or output preferences) solely to provide the requested functionality (§ 25 Abs. 2 Nr. 2 TDDDG). No tracking identifiers are stored or transmitted.',
        ],
      },
      {
        heading: '4. Website Hosting & Installer Delivery (Cloudflare Pages & Cloudflare R2)',
        paragraphs: [
          'This website is hosted on Cloudflare Pages, and our desktop installers (KeepVoice-Mac.dmg and KeepVoice-Windows.exe), optional first-party ONNX runtime weights, and corresponding FFmpeg source archives are served via Cloudflare R2 (downloads.keep-voice.com), operated by Cloudflare, Inc., 101 Townsend St, San Francisco, CA 94107, USA (with EU presence via Cloudflare Germany GmbH).',
          'When you load a page or download an installer, Cloudflare processes technically necessary connection data (IP address, date and time, requested URL, HTTP status, browser type/OS) to deliver files securely, mitigate DDoS attacks, and maintain service stability. Legal basis: Art. 6(1)(f) GDPR (legitimate interest in secure, reliable website and installer delivery).',
          'Cloudflare is certified under the EU–US Data Privacy Framework (DPF) and bound by EU Standard Contractual Clauses (Art. 46 GDPR). Your media files are never part of these server logs.',
        ],
      },
      {
        heading: '5. Web Fonts (Self-Hosted Locally)',
        paragraphs: [
          'The fonts used on our web pages (DM Sans, Plus Jakarta Sans, JetBrains Mono) are self-hosted: the font files are delivered together with the website from the same hosting described in Section 4 and, where offline support is active, stored in your browser’s local cache.',
          'Loading these fonts creates zero connections to Google Fonts (fonts.googleapis.com / fonts.gstatic.com) and transmits no data to Google. The offline Desktop App does not load external web fonts.',
        ],
      },
      {
        heading: '6. External Voluntary Support Link (Ko-fi)',
        paragraphs: [
          'keep-voice.com does not embed any third-party payment widgets, donation scripts, or tracking pixels. Browsing keep-voice.com and cleaning audio initiates zero requests to Ko-fi or any payment processor.',
          'If you voluntarily choose to click our external support link (https://ko-fi.com/aznamarketing), your browser navigates directly to Ko-fi’s website (Ko-fi Labs Limited, UK). From that point onward, any personal or payment data you provide is processed independently by Ko-fi and its payment partners under Ko-fi’s Privacy Policy (https://more.ko-fi.com/privacy). We never see or store your payment card details.',
        ],
      },
      {
        heading: '7. Support Emails',
        paragraphs: [
          'If you email us at support@keep-voice.com (hosted via Apple iCloud+ Custom Email Domain / Apple Distribution International Ltd., Ireland) or info@azna-marketing.com, we process your email address and message contents solely to respond to your inquiry (Art. 6(1)(f) GDPR). Please do not send private video files or payment card details by email.',
        ],
      },
      {
        heading: '8. Cookies & Tracking',
        paragraphs: [
          'keep-voice.com does not set marketing, advertising, social-media, or cross-site tracking cookies, and does not create user profiles.',
          'Font loading makes no requests to fonts.googleapis.com or fonts.gstatic.com; no font-related data is sent to Google.',
        ],
      },
      {
        heading: '9. Your Rights (GDPR / DSGVO & CCPA)',
        paragraphs: [
          'Under the European General Data Protection Regulation (GDPR / DSGVO), you have the right to request access (Art. 15), rectification (Art. 16), erasure (Art. 17), restriction of processing (Art. 18), data portability (Art. 20), and to object to processing based on legitimate interests (Art. 21), as well as to withdraw any consent with future effect (Art. 7(3)).',
          'You also have the right to lodge a complaint with a data protection supervisory authority. For Hesse, Germany, the competent authority is: Der Hessische Beauftragte für Datenschutz und Informationsfreiheit (HBDI), Gustav-Stresemann-Ring 1, 65189 Wiesbaden, Germany.',
          'California Residents (CCPA / CPRA): We do not sell personal information and do not share personal information for cross-context behavioral advertising. To exercise any privacy right, contact support@keep-voice.com or info@azna-marketing.com.',
        ],
      },
      {
        heading: '10. Keep Voice Live Browser Extension (Chrome, Edge & Firefox)',
        paragraphs: [
          'In addition to the keep-voice.com website and desktop applications covered in Sections 1–9, the following privacy commitments apply specifically to the Keep Voice Live browser extension for Chrome (and Chromium browsers such as Brave, Vivaldi, and Arc), Microsoft Edge, and Mozilla Firefox 140+ Desktop:',
        ],
        bullets: [
          '100% Local Audio Processing: When activated, the extension captures the active tab’s audio stream locally (via tabCapture and offscreen APIs on Chrome/Edge, or active-tab media capture on Firefox) and processes it strictly in local browser memory using an AudioWorklet and a single-threaded DeepFilterNet3 WebAssembly worker. No audio is ever recorded, saved to disk, or sent to any server.',
          'Transient Tab Title: While filtering is active, the active tab’s title is held temporarily in ephemeral session memory (chrome.storage.session) solely to display the filtered tab name in the extension popup UI; it clears when turned off and never leaves the device.',
          'Local Preferences Only: Only the Music Side-Cut on/off preference is stored locally in chrome.storage.local (or browser.storage.local on Firefox). No browsing history, URLs, accounts, cookies, or analytics are collected.',
          'Minimal Permissions & Firefox Zero Data Collection: Keep Voice Live requests access strictly to the active tab when invoked (activeTab, tabCapture, offscreen, storage on Chromium/Edge; activeTab, scripting, storage on Firefox with zero data collection declared on Mozilla Add-ons). It requests zero <all_urls> or persistent host permissions.',
          'Chrome Web Store Limited Use: Keep Voice Live complies with the Chrome Web Store User Data Policy, including the Limited Use requirements, and never sells, shares, or transfers user data to third parties.',
          'Contact: For privacy questions or support regarding the Keep Voice Live browser extension, email support@keep-voice.com.',
        ],
      },
    ],
  },

  imprint: {
    id: 'imprint',
    path: '/imprint',
    navLabel: 'Imprint / Impressum',
    kicker: 'Legal · Angaben gemäß § 5 DDG',
    title: 'Imprint (Impressum)',
    subtitle:
      'keep-voice.com is an open-source project operated by AZNA Marketing. Statutory provider disclosures pursuant to § 5 DDG (Digitale-Dienste-Gesetz).',
    effectiveDate: 'Updated December 2026',
    sections: [
      {
        heading: 'Service Provider / Angaben gemäß § 5 DDG',
        paragraphs: [
          'Imran Hussain, handelnd unter AZNA Marketing (Einzelunternehmen / Sole Proprietorship)',
          'Am Neuenberg 12, 60435 Frankfurt am Main, Germany (Deutschland)',
        ],
      },
      {
        heading: 'Contact / Kontakt',
        paragraphs: [
          'Phone / Telefon: +49 1522 7690821',
          'Project & Technical Contact: support@keep-voice.com',
          'General Business Inquiries: info@azna-marketing.com',
        ],
      },
      {
        heading: 'VAT Identification Number / Umsatzsteuer-ID',
        paragraphs: [
          'Umsatzsteuer-Identifikationsnummer gemäß § 27a Umsatzsteuergesetz (VAT ID): DE 355042054',
        ],
      },
      {
        heading: 'Commercial Register / Handelsregister',
        paragraphs: [
          'Not registered in the commercial register (sole proprietorship / Nicht im Handelsregister eingetragen, Einzelunternehmen).',
        ],
      },
      {
        heading: 'Responsible for Editorial Content / Verantwortlich i.S.d. § 18 Abs. 2 MStV',
        paragraphs: [
          'Imran Hussain, Am Neuenberg 12, 60435 Frankfurt am Main, Germany',
        ],
      },
      {
        heading: 'Scope of Service / Leistungsumfang',
        paragraphs: [
          'Free, open-source (GPL-3.0-or-later) browser and offline desktop software for local, on-device music removal and voice cleanup. keep-voice.com does not upload, host, or store user video or audio files.',
        ],
      },
      {
        heading: 'Consumer Dispute Resolution / Verbraucherstreitbeilegung (§ 36 VSBG)',
        paragraphs: [
          'We are neither obligated nor willing to participate in dispute resolution proceedings before a consumer arbitration board (Wir sind weder verpflichtet noch bereit, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen).',
        ],
      },
    ],
  },

  licenses: {
    id: 'licenses',
    path: '/licenses',
    navLabel: 'Open-Source Licenses',
    kicker: 'Legal · GPL-3.0-or-later & Third-Party Notices',
    title: 'Open-Source Licenses & Notices',
    subtitle:
      'Keep Voice application license (GPL-3.0-or-later), FFmpeg corresponding source access, model asset policy, and complete third-party attributions for Browser Studio and the Mac & Windows Desktop App.',
    effectiveDate: 'Updated December 2026',
    sections: [
      {
        heading: '1. Keep Voice Application License (GPL-3.0-or-later)',
        paragraphs: [
          'Keep Voice (keep-voice.com Browser Studio and Mac & Windows Desktop App) is free, open-source software licensed under the GNU General Public License v3.0 or later (GPL-3.0-or-later).',
          'Because GPL-3.0-or-later conflicts with Apple App Store DRM terms, Keep Voice for macOS is distributed directly via .dmg installers and Homebrew Cask rather than the Mac App Store.',
        ],
        bullets: [
          'Full license text: https://www.gnu.org/licenses/gpl-3.0.html and LICENSE in the repository root',
          'Trademark exclusion (GNU GPLv3 §7(e)): In accordance with root NOTICE, permission is declined to use "keep-voice.com", "Keep Voice", "AZNA Marketing", or official Keep Voice logos for modified redistributions in a way that implies endorsement.',
          'Source repository: https://github.com/aznamarketing-prod/keep-voice-com',
          'Dependency compatibility: CI enforces zero GPL-2.0-only incompatibilities across runtime dependencies.',
        ],
      },
      {
        heading: '2. FFmpeg, Linked Audio Libraries & Patent Notice',
        paragraphs: [
          'keep-voice.com uses FFmpeg (https://ffmpeg.org) to demux, decode, and remux local audio and video streams without uploading user media. Desktop distributions currently bundle LGPLv2.1 FFmpeg (--disable-gpl --disable-nonfree --disable-version3) as standalone, user-replaceable binaries in bin/ (KEEP_VOICE_FFMPEG_PATH override supported). Under GPL-3.0-or-later, compliant GPLv3-compatible FFmpeg builds are also permitted with matching source archives; --enable-nonfree and non-free codecs such as libfdk_aac are strictly prohibited.',
          'Matching FFmpeg source code archives and build metadata corresponding to our distributed desktop binaries are hosted at https://downloads.keep-voice.com/sources/ and are also available upon written request to support@keep-voice.com.',
          'Software License vs. Codec Patents: Open-source software licenses (GPL/LGPL) govern copyright permissions for code redistribution, which are legally separate from third-party media codec patents (such as H.264/AVC or AAC). Keep Voice preserves original video streams untouched via stream copy (-c:v copy) wherever possible.',
        ],
        bullets: [
          'FFmpeg: GNU LGPLv2.1 / GPLv3-compatible (zero --enable-nonfree) — https://ffmpeg.org/legal.html',
          'libmp3lame (LAME MP3 encoder, linked in FFmpeg): GNU Lesser General Public License v2+ (LGPLv2+) — https://lame.sourceforge.io/',
          'libopus (Opus audio codec, linked in FFmpeg): 3-Clause BSD License — https://opus-codec.org/license/',
          'libvorbis & libogg (Vorbis / Ogg codecs, linked in FFmpeg): 3-Clause BSD License — https://xiph.org/licenses/bsd/',
          'Browser WebAssembly Core (@ffmpeg/core): Corresponding source code and license text are published at https://downloads.keep-voice.com/sources/ and https://github.com/ffmpegwasm/ffmpeg.wasm.',
          'Browser AAC Fallback Encoder (@mediabunny/aac-encoder v1.66.8): MPL-2.0 wrapper compiling unmodified FFmpeg (n9.1-dev, commit 60a2818f76dcd1fee3155b1791304af104a0fc1b) with only libavcodec and native aac enabled (--disable-all --disable-everything --disable-autodetect --enable-avcodec --enable-encoder=aac, zero GPL, zero version3, zero libfdk_aac) under GNU LGPL v2.1 or later; matching source archive mirrored at https://downloads.keep-voice.com/sources/ffmpeg-60a2818f76dc.tar.gz.',
        ],
      },
      {
        heading: '3. Optional Neural Models & Pretrained Weight Asset Policy',
        paragraphs: [
          'Keep Voice maintains strict licensing hygiene for any optional neural speech or separation model:',
        ],
        bullets: [
          'Zero NonCommercial (CC-BY-NC) Checkpoints: Models or weights carrying CC-BY-NC, CC-BY-NC-SA, or any NonCommercial restriction are strictly rejected—even for a free, donation-supported open-source app.',
          'Separate Runtime Data Asset Rule: Permitted pretrained weights under separate licenses such as MIT (Deezer Spleeter 2-Stems reshaped T = 128 INT8 ONNX via sherpa-onnx, Silero VAD), CC BY-SA 4.0 (e.g., Bandit v2 weights), or Apache-2.0 (DPDFNet2, sherpa-onnx export tooling) are kept strictly as independent runtime data assets downloaded on user action and verified by SHA-256—never relicensed as GPL-3.0-or-later source code.',
          'Zero PyTorch in Installers: Desktop installers never bundle multi-gigabyte PyTorch wheels and use lightweight ONNX Runtime / NumPy DSP instead.',
        ],
      },
      {
        heading: '4. ONNX Runtime & Deezer Spleeter 2-Stems (MIT License)',
        paragraphs: [
          'Optional browser-side neural music separation (AI Heavy Music) and user-supplied local .onnx files run on ONNX Runtime Web (Microsoft Corporation) with MIT-licensed Deezer Spleeter 2-Stems weights.',
        ],
        bullets: [
          'ONNX Runtime / onnxruntime-web: MIT License — https://github.com/microsoft/onnxruntime/blob/main/LICENSE',
          'Deezer Spleeter (2-Stems vocals + accompaniment weights, reshaped T = 128 INT8 ONNX via k2-fsa/sherpa-onnx): MIT License (Copyright (c) 2019 Deezer S.A.) — https://github.com/deezer/spleeter/blob/master/LICENSE',
        ],
      },
      {
        heading: '5. NumPy & Bundled Scientific Libraries (BSD-3-Clause)',
        paragraphs: [
          'The offline desktop vocal separation engine uses NumPy for vectorized FFT and signal processing. Binary distributions of NumPy include additional open-source libraries documented in NumPy’s LICENSE.txt.',
        ],
        bullets: [
          'NumPy: 3-Clause BSD License — https://numpy.org/doc/stable/license.html',
          'OpenBLAS & Reference LAPACK (bundled in binary NumPy wheels): 3-Clause BSD License',
          'Additional bundled wheel components (including zlib / libgcc / libgfortran runtime libraries where applicable): distributed under their respective permissive/runtime-exception licenses as enumerated in NumPy’s LICENSE.txt.',
        ],
      },
      {
        heading: '6. Python Runtime, Tcl/Tk & Desktop Packaging Stack',
        paragraphs: [
          'The offline macOS and Windows Desktop App bundles an embedded Python runtime and native GUI toolkit so users do not need to install developer tools.',
        ],
        bullets: [
          'Python 3.11: Python Software Foundation License Version 2 (PSF-2.0) — https://docs.python.org/3/license.html',
          'Tcl / Tk: Tcl/Tk BSD-Style License — https://www.tcl-lang.org/software/tcltk/license.html',
          'PyInstaller: GNU General Public License v2 with the PyInstaller Bootloader Exception — https://pyinstaller.org/en/stable/license.html',
          'CustomTkinter: MIT License — https://github.com/TomSchimansky/CustomTkinter/blob/master/LICENSE',
          'tkinterdnd2: MIT License (with underlying tkdnd Tcl extension under BSD/MIT-compatible terms) — https://github.com/Eliav2/tkinterdnd2',
        ],
      },
      {
        heading: '7. Web Frontend Libraries & Self-Hosted Fonts',
        paragraphs: [
          'The keep-voice.com web application is built with permissively licensed frontend libraries and strictly self-hosted fonts delivered directly from keep-voice.com with zero external Google Fonts requests.',
        ],
        bullets: [
          'React, TanStack Router / Start, Vite, Tailwind CSS: MIT License',
          'Mediabunny (mediabunny v1.66.8): Mozilla Public License 2.0 (MPL-2.0) — https://www.mozilla.org/en-US/MPL/2.0/',
          'Lucide Icons: ISC License — https://lucide.dev/license',
          'Plus Jakarta Sans, DM Sans, JetBrains Mono, Noto Sans Arabic, and Noto Sans Bengali (via @fontsource-variable/*): SIL Open Font License 1.1 (OFL-1.1) — https://scripts.sil.org/OFL',
        ],
      },
      {
        heading: '8. Corresponding Source Requests & Full Texts',
        paragraphs: [
          'Copies of LICENSE (GPL-3.0), NOTICE (GPLv3 §7(e) trademark exclusion), and THIRD_PARTY_NOTICES.md are included in the repository root and alongside desktop releases. To request a matching FFmpeg source archive or report any attribution oversight, email support@keep-voice.com.',
        ],
      },
    ],
  },
};
