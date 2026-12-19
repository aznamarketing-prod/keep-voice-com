/**
 * Priority SEO, OS-specific, Product B (Voice Cleanup), and Localized (AR / DE) landing pages
 * driven directly by the Dec 2026 Semrush + Google/YouTube Autocomplete research report.
 */

import type { SiteLocale } from './pricing';
import type { PriorityPageId } from './useCases';

export interface PriorityComparisonRow {
  feature: string;
  keepVoice: string;
  others: string;
}

export interface PriorityHighlightCard {
  title: string;
  body: string;
}

export interface PriorityFaq {
  question: string;
  answer: string;
}

export interface PriorityPageContent {
  id: PriorityPageId;
  lang: SiteLocale;
  dir: 'ltr' | 'rtl';
  pageTitle: string;
  kicker: string;
  headlinePrimary: string;
  headlineAccent: string;
  subheadline: string;
  primaryCta: string;
  primaryAction: 'studio' | 'desktop';
  secondaryCta: string;
  secondaryAction: 'studio' | 'desktop';
  microTrust: string;
  proofItems: [string, string, string, string];
  sectionHeading: string;
  sectionSubheading: string;
  highlights: [PriorityHighlightCard, PriorityHighlightCard, PriorityHighlightCard];
  comparisonTitle: string;
  comparisonLeftCol: string;
  comparisonRightCol: string;
  comparisonRows: PriorityComparisonRow[];
  faqHeading: string;
  faqs: PriorityFaq[];
  ctaBannerTitle: string;
  ctaBannerBody: string;
}

export const PRIORITY_PAGES: Record<PriorityPageId, PriorityPageContent> = {
  'keep-voice': {
    id: 'keep-voice',
    lang: 'en',
    dir: 'ltr',
    pageTitle: 'Remove Music from Video, Keep Voice Clear — keep-voice.com',
    kicker: 'Targeted Voice Isolation · No Upload · No Watermark',
    headlinePrimary: 'Only the music goes.',
    headlineAccent: 'Every spoken word stays.',
    subheadline:
      'Strip background music from MP4, MOV, MKV, or audio files while keeping natural human voices and your original video quality untouched. Free in your browser—no sign-up needed.',
    primaryCta: 'Test in Browser',
    primaryAction: 'studio',
    secondaryCta: 'Download Mac & Windows App',
    secondaryAction: 'desktop',
    microTrust: 'Works on your device · Nothing uploaded · Returns finished MP4 + clean WAV',
    proofItems: [
      'Nothing leaves your computer',
      'Original 4K / HD video untouched',
      'No account or watermark',
      'Free & open source on Mac & Windows',
    ],
    sectionHeading: 'Can video editors like CapCut, Premiere, or DaVinci do this alone?',
    sectionSubheading:
      'Most people try inside their editor first. Here is what usually happens—and when a dedicated one-click voice cleaner saves hours.',
    highlights: [
      {
        title: 'Why standard EQ & noise tools fall short',
        body: 'Basic editor filters slice out entire frequency bands, leaving voices thin or muffled while piano, guitar, and beats still bleed through behind every sentence.',
      },
      {
        title: 'Keep dialogue smooth, never choppy',
        body: 'keep-voice.com tracks voice energy smoothly across pauses and quiet syllables so narration stays natural instead of cutting in and out abruptly.',
      },
      {
        title: 'Ready-to-watch MP4, not just an audio stem',
        body: 'Most online removers only give you an MP3 or WAV and force you to re-sync it in an editor. keep-voice.com hands back your finished video with the original picture untouched.',
      },
    ],
    comparisonTitle: 'keep-voice.com vs. Cloud Upload Tools',
    comparisonLeftCol: 'keep-voice.com',
    comparisonRightCol: 'Typical Cloud Sites',
    comparisonRows: [
      {
        feature: 'Privacy & Uploads',
        keepVoice: '100% on-device — zero files ever uploaded',
        others: 'Uploaded to remote servers (stored up to 24h+)',
      },
      {
        feature: 'Returned File',
        keepVoice: 'Finished MP4 video (lossless picture) + optional WAV',
        others: 'Often audio-only stems or downscaled 720p watermarked video',
      },
      {
        feature: 'Free Trial & Sign-Up',
        keepVoice: 'Free in browser with no account and no watermark',
        others: 'Account required to download, or 4–10 min caps',
      },
      {
        feature: 'Price for Long Videos',
        keepVoice: 'FREE & open source (GPL-3.0-or-later) on Browser, Mac & Windows',
        others: '$10–$24/month recurring subscription or non-refundable minute credits',
      },
    ],
    faqHeading: 'Common questions about keeping voice clear',
    faqs: [
      {
        question: 'Can it remove background music from a video and keep the voice natural?',
        answer:
          'Yes. Choose Maximum Removal for loud songs under speech, or Keep Natural Tone when you want extra warmth around soft dialogue.',
      },
      {
        question: 'Can CapCut or Premiere Pro remove background music without affecting speech?',
        answer:
          'Editors are great for trimming and leveling, but their built-in vocal tools often require paid pro tiers or leave musical bleed. Cleaning the clip first in keep-voice.com gives your editor a clean track in one step.',
      },
      {
        question: 'Is there a watermark or account wall on the free browser version?',
        answer:
          'No. You can clean clips directly in your browser with no sign-up and zero watermarks. Large files split safely into automatic parts in the browser, or run as one file in the desktop app.',
      },
    ],
    ctaBannerTitle: 'Hear the difference on your own clip in seconds.',
    ctaBannerBody:
      'Open the browser studio for free right now, or grab the lightweight Mac & Windows app for unlimited batch folders.',
  },

  mac: {
    id: 'mac',
    lang: 'en',
    dir: 'ltr',
    pageTitle: 'Offline Video Music Remover for Mac (Apple Silicon & Intel) — keep-voice.com',
    kicker: 'Native macOS Desktop App · Apple Silicon & Intel',
    headlinePrimary: 'The music remover for Mac',
    headlineAccent: 'that works completely offline.',
    subheadline:
      'Process long lectures, 4K MOVs, and whole folders right on your Mac with Balanced or Max Power speed. Small native .dmg download, zero gigabyte model bloat, and 100% free & open source under GPL-3.0-or-later.',
    primaryCta: 'Download for Mac (.dmg)',
    primaryAction: 'desktop',
    secondaryCta: 'Test in Browser First',
    secondaryAction: 'studio',
    microTrust: '100% free & unrestricted · Apple Silicon & Intel · Zero keys or telemetry',
    proofItems: [
      'Small native .dmg setup (no 1.5 GB bloat)',
      'Balanced or Max Power CPU mode',
      'Drag & drop batch queue + smart naming',
      '100% offline — zero network calls after install',
    ],
    sectionHeading: 'Built to feel fast and native on macOS.',
    sectionSubheading:
      'No browser tab memory caps, no 500 MB upload limits, and no monthly creator subscription.',
    highlights: [
      {
        title: 'Balanced vs. Max Power Speed',
        body: 'Keep Balanced mode on so your Mac stays quiet and responsive while you work, or switch to Max Power when you want every CPU core finishing a long batch as fast as possible.',
      },
      {
        title: 'Drag & Drop Whole Folders',
        body: 'Drop one video or twenty episodes onto the window. Reorder them, pick optional 01_, 02_ prefixes in Advanced Settings, and let the queue clean them back-to-back.',
      },
      {
        title: 'Original 4K Sharpness, Never Overwritten',
        body: 'Your original MOV or MP4 is strictly read-only. keep-voice.com copies the original video stream without re-compression and saves a clean copy to your chosen folder.',
      },
    ],
    comparisonTitle: 'Browser Studio vs. Mac Desktop App',
    comparisonLeftCol: 'Mac Desktop App (.dmg)',
    comparisonRightCol: 'Free Browser Studio',
    comparisonRows: [
      {
        feature: 'Long & 4K Videos',
        keepVoice: 'Processed in one single lossless file (no splitting; 16 GB RAM recommended over ~1 hour)',
        others: 'Automatically splits large files into safe browser parts',
      },
      {
        feature: 'Multi-Video Batch Queue',
        keepVoice: 'Drag & drop whole folders with 01_, 02_ smart naming',
        others: 'One video at a time',
      },
      {
        feature: 'CPU Power Control',
        keepVoice: 'Balanced (smooth multitasking) or Max Power mode',
        others: 'Single-tab browser speed',
      },
      {
        feature: 'Price & License',
        keepVoice: 'FREE & open source (GPL-3.0-or-later) · Unlimited personal computers',
        others: 'FREE anytime · No install',
      },
    ],
    faqHeading: 'Mac Desktop App Questions',
    faqs: [
      {
        question: 'Does it work on both Apple Silicon (M1/M2/M3/M4) and Intel Macs?',
        answer:
          'Yes. The lightweight multi-core engine scales cleanly across Apple Silicon and Intel processors without requiring gigabyte neural model downloads. For videos over ~1 hour, 16 GB RAM is recommended.',
      },
      {
        question: 'Are there any trial caps, license keys, or feature limits?',
        answer:
          'No. Every feature — long-video processing, batch folder queues, and Balanced/Max Power modes — works completely unrestricted out of the box with zero license keys.',
      },
      {
        question: 'Why does macOS say “KeepVoice.app” was blocked or cannot be verified?',
        answer:
          'Apple charges $99/year for the Apple Developer Program needed for macOS notarization, which we have not enrolled in yet while starting out 100% free. Because KeepVoice.app is currently an unsigned open-source build, macOS asks for one-time approval: drag KeepVoice.app to Applications, try opening it once, then go to System Settings → Privacy & Security → Security and click Open Anyway.',
      },
      {
        question: 'How is Keep Voice sustained if both the browser and Mac apps are free?',
        answer:
          'Keep Voice is published under GPL-3.0-or-later and sustained by purely voluntary Ko-fi contributions that help cover offline installer bandwidth, domain renewal, and ongoing audio testing — with zero perks or locked features.',
      },
    ],
    ctaBannerTitle: 'Ready for unrestricted offline cleaning on Mac?',
    ctaBannerBody:
      'Download the free macOS .dmg installer, drag KeepVoice.app into Applications, and clean long videos or whole folders completely offline.',
  },

  windows: {
    id: 'windows',
    lang: 'en',
    dir: 'ltr',
    pageTitle: 'Offline Video Music Remover for Windows 10 & 11 — keep-voice.com',
    kicker: 'Available Today for Windows 10 & 11 · 100% Offline',
    headlinePrimary: 'Remove background music on Windows',
    headlineAccent: 'without uploading a single byte.',
    subheadline:
      'While other tools still list Windows as “coming soon,” keep-voice.com runs natively on Windows 10 and 11 today—handling long lectures, 4K MP4s, and whole batch folders offline.',
    primaryCta: 'Download for Windows (.exe)',
    primaryAction: 'desktop',
    secondaryCta: 'Test in Browser First',
    secondaryAction: 'studio',
    microTrust: 'Windows 10 & 11 (.exe) · 100% free & open source (GPL-3.0-or-later) · Zero keys or subscriptions',
    proofItems: [
      'Native Windows 10 & 11 .exe installer',
      'No 500 MB upload cap or cloud waits',
      'Drag & drop batch folders + numbering',
      'Balanced or Max Power multi-core mode',
    ],
    sectionHeading: 'Fast local processing built for Windows PCs.',
    sectionSubheading:
      'Clean single clips or whole folders straight from your hard drive—with smooth, non-jumping minute countdowns.',
    highlights: [
      {
        title: 'Available Now—No “Coming Soon” Waitlist',
        body: 'Run the native Windows .exe installer. Setup finishes in seconds without gigabyte downloads, then runs 100% offline with zero internet required.',
      },
      {
        title: 'Multi-Core Speed Without Freezing Your PC',
        body: 'Choose Balanced mode to run at gentle background priority while you browse or edit, or switch to Max Power to clean long videos at full multi-core speed.',
      },
      {
        title: 'Batch Queue & Smart File Naming',
        body: 'Drop a folder of lessons, cartoons, or interviews, pick custom naming with optional 01_, 02_ sorting, and save clean copies automatically.',
      },
    ],
    comparisonTitle: 'keep-voice.com Windows App vs. Cloud Alternatives',
    comparisonLeftCol: 'keep-voice.com (Windows .exe)',
    comparisonRightCol: 'Cloud Web Converters',
    comparisonRows: [
      {
        feature: 'Native Windows Desktop App',
        keepVoice: 'Available now for Windows 10 & 11 (.exe)',
        others: 'Often Mac-only, web-only, or “coming soon”',
      },
      {
        feature: 'Large 4K & Long MP4 Files',
        keepVoice: 'Cleaned locally in one piece—zero upload time (16 GB RAM recommended over ~1 hour)',
        others: 'Slow uploads, 100–500 MB limits, or failed exports',
      },
      {
        feature: 'Cost Over 12 Months',
        keepVoice: 'FREE & open source (GPL-3.0-or-later) · Unlimited PCs · Zero keys',
        others: '$120–$280+/year in recurring subscriptions',
      },
    ],
    faqHeading: 'Windows App Questions',
    faqs: [
      {
        question: 'Does the Windows app work on standard laptops without a dedicated gaming GPU?',
        answer:
          'Yes. The rebuilt multi-core engine runs fast on standard Windows CPUs—no expensive graphics card or massive AI download required. For videos longer than ~1 hour, 16 GB RAM is recommended.',
      },
      {
        question: 'Will it overwrite my original MP4 or MOV files?',
        answer:
          'Never. Your original files are only read. Clean versions are saved as new files and automatically numbered if a matching name already exists.',
      },
      {
        question: 'Do I need a license key or account to export full videos on Windows?',
        answer:
          'No. The Windows .exe installer is 100% free, open source (GPL-3.0-or-later), and unrestricted for single files and batch folders with zero network calls after install.',
      },
    ],
    ctaBannerTitle: 'Clean long videos locally on Windows.',
    ctaBannerBody:
      'Download the free Windows .exe installer and clean long lectures or entire folders completely offline.',
  },

  'voice-cleanup': {
    id: 'voice-cleanup',
    lang: 'en',
    dir: 'ltr',
    pageTitle: 'Offline Background Noise, Hum & Wind Remover — Voice Cleanup | keep-voice.com',
    kicker: 'Voice Cleanup · Music + Steady Background Noise + Wind',
    headlinePrimary: 'Make any voice sound like',
    headlineAccent: 'it was recorded in a quiet room.',
    subheadline:
      'An offline alternative to cloud voice enhancers—strip background music, air-conditioner hum, fan noise, and outdoor wind from videos and interviews without daily hour caps or cloud uploads.',
    primaryCta: 'Clean Noise & Wind Now',
    primaryAction: 'studio',
    secondaryCta: 'Download Desktop App',
    secondaryAction: 'desktop',
    microTrust: '100% offline in your browser, Mac & Windows · Adjustable strength · Zero upload',
    proofItems: [
      'No 1-hour daily cloud caps',
      'Natural strength control (no robotic voice)',
      'No media files uploaded to cloud servers',
      '100% free & open source (no $35/mo fee)',
    ],
    sectionHeading: 'One clean offline workflow for noisy real-world recordings.',
    sectionSubheading:
      'Built for podcasters, interviewers, teachers, and teams who prefer not to upload sensitive audio to cloud enhancers.',
    highlights: [
      {
        title: 'Background Music + Environmental Noise Together',
        body: 'First lift out competing café or venue music, then quiet steady room hum, fan noise, traffic, and outdoor wind—without stripping the natural warmth out of the speaker’s voice.',
      },
      {
        title: 'Adjustable Strength—Zero “Robotic Studio” Artifacts',
        body: 'Cloud tools often push enhancement too hard and burn credits before you can dial it back. Preview locally and tune clarity smoothly so speech still sounds unmistakably human.',
      },
      {
        title: 'Designed for Confidential & Sensitive Recordings',
        body: 'Because audio and video frames stay on your device during cleanup rather than being sent to external AI enhancers, you can work offline on client interviews, HR meetings, and research recordings (always verify internal NDA or GDPR rules with your organization).',
      },
    ],
    comparisonTitle: 'Offline Voice Cleanup vs. Cloud Enhancers',
    comparisonLeftCol: 'keep-voice.com Voice Cleanup',
    comparisonRightCol: 'Adobe Podcast / Descript Cloud',
    comparisonRows: [
      {
        feature: 'Media Privacy & Uploads',
        keepVoice: '100% offline on your own Mac or Windows PC (zero media uploads)',
        others: 'Cloud-only uploads to external servers',
      },
      {
        feature: 'Daily / File Length Caps',
        keepVoice: 'Unlimited local hours and multi-file batch queues',
        others: '30-min file caps or 1–4 hour daily limits',
      },
      {
        feature: 'Preview & Freedom',
        keepVoice: '100% free & unrestricted — compare Original vs. Clean locally anytime',
        others: 'Credits deducted before dialing in strength',
      },
      {
        feature: 'Price & License',
        keepVoice: 'FREE & Open Source (GPL-3.0-or-later) in browser and on desktop',
        others: 'Ongoing $15–$35/month subscription',
      },
    ],
    faqHeading: 'Voice Cleanup Questions',
    faqs: [
      {
        question: 'Can it clean both background music and background noise in one place?',
        answer:
          'Yes. Drop any video or audio file right on this page to run the Noise & Wind Cleanup preset directly in your browser with zero uploads, or switch between Remove Music, Noise & Wind, and Natural Tone in one click.',
      },
      {
        question: 'Why choose an offline alternative to Adobe Podcast or Descript Studio Sound?',
        answer:
          'No cloud upload delays, no daily hour limits, full confidentiality for private recordings, and 100% free open-source software instead of monthly billing.',
      },
      {
        question: 'Will it make voices sound metallic or artificial?',
        answer:
          'No. Natural speech flow is our first priority—you can always compare Original vs. Clean Voice side by side and adjust strength cleanly.',
      },
    ],
    ctaBannerTitle: 'Start cleaning voices privately today.',
    ctaBannerBody:
      'Use the free browser music remover right now, or download the Mac & Windows desktop app built for unlimited offline audio cleanup.',
  },

  ar: {
    id: 'ar',
    lang: 'ar',
    dir: 'rtl',
    pageTitle: 'إزالة الموسيقى من الفيديو مع الحفاظ على الصوت مجاناً — keep-voice.com',
    kicker: 'يعمل على جهازك بالكامل · بدون رفع ملفات · بدون علامة مائية',
    headlinePrimary: 'إزالة الموسيقى من الفيديو…',
    headlineAccent: 'والصوت يبقى واضحاً وطبيعياً.',
    subheadline:
      'احذف الموسيقى الخلفية من الدروس والمحاضرات والوثائقيات وفيديوهات الأطفال مع الحفاظ على كلام المتحدث واضحاً وجودة الفيديو الأصلية كما هي. مجاناً في المتصفح أو عبر برنامج خفيف للكمبيوتر.',
    primaryCta: 'جرّبه الآن في المتصفح',
    primaryAction: 'studio',
    secondaryCta: 'تحميل برنامج الكمبيوتر (ماك وويندوز)',
    secondaryAction: 'desktop',
    microTrust: 'بدون تسجيل حساب · ملفاتك لا تغادر جهازك أبداً · يدعم MP4 وMOV وMP3',
    proofItems: [
      'بدون رفع الفيديو للإنترنت',
      'بدون علامة مائية أو تسجيل',
      'جودة الفيديو الأصلية محفوظة',
      'مجاني ومفتوح المصدر (GPL-3.0-or-later)',
    ],
    sectionHeading: 'مصمم للعائلات والمعلمين والمحاضرات الطويلة.',
    sectionSubheading:
      'سواء كنت تريد تنظيف مقطع قصير بدون برامج، أو مجلد كامل من الكرتون والمحاضرات على الكمبيوتر.',
    highlights: [
      {
        title: 'حذف الموسيقى من الفيديو بدون برامج (في المتصفح)',
        body: 'اختر الفيديو مباشرة من جهازك ليتم فصل الصوت وإزالة الموسيقى محلياً داخل المتصفح، مع تقسيم تلقائي آمن للفيديوهات الطويلة.',
      },
      {
        title: 'برنامج خفيف للكمبيوتر (.dmg لماك و.exe لويندوز)',
        body: 'للفيديوهات الطويلة بدقة 4K أو تنظيف عشرات الحلقات دفعة واحدة، اسحب المجلد كاملاً للبرنامج وسيقوم بتنظيفها بالترتيب بدون إنترنت.',
      },
      {
        title: 'خصوصية تامة للفيديوهات العائلية والدروس الخاصة',
        body: 'لأن المعالجة تتم على جهازك فقط، لا يتم رفع أي فيديو أو صوت إلى أي خادم خارجي — مناسب للدروس النسائية والمدارس والمكتبات العائلية.',
      },
    ],
    comparisonTitle: 'لماذا يختار المستخدمون keep-voice.com؟',
    comparisonLeftCol: 'keep-voice.com',
    comparisonRightCol: 'المواقع السحابية وبوتات تيليجرام',
    comparisonRows: [
      {
        feature: 'الخصوصية ورفع الملفات',
        keepVoice: 'يعمل 100% على جهازك بدون رفع أي ملف',
        others: 'يرفع فيديوهاتك لخوادم خارجية أو بوتات تيليجرام (بحد 20 MB غالباً)',
      },
      {
        feature: 'الناتج النهائي',
        keepVoice: 'فيديو MP4 جاهز للمشاهدة بنفس الجودة الأصلية مع ملف WAV صافي',
        others: 'غالباً ملف صوتي فقط أو فيديو مضغوط بعلامة مائية',
      },
      {
        feature: 'الفيديوهات الطويلة والكمبيوتر',
        keepVoice: 'مجاني بالكامل ومفتوح المصدر (مجاناً · GPL-3.0-or-later) بدون مفاتيح أو حدود',
        others: 'اشتراك شهري متكرر أو رصيد دقائق ينتهي',
      },
    ],
    faqHeading: 'الأسئلة الشائعة',
    faqs: [
      {
        question: 'هل يمكن حذف الموسيقى من الفيديو بدون تحميل برامج؟',
        answer:
          'نعم، يمكنك استخدام الأداة المجانية مباشرة في المتصفح بدون تثبيت أي برنامج وبدون إنشاء حساب، وستحصل على الفيديو نظيفاً بدون علامة مائية.',
      },
      {
        question: 'هل يوجد برنامج حذف الموسيقى من الفيديو للكمبيوتر (ماك وويندوز)؟',
        answer:
          'نعم، نوفر برنامجاً خفيفاً ومجانياً بالكامل بملف .dmg لماك وملف .exe لويندوز 10 و11 يعمل بدون إنترنت وبدون مفاتيح تفعيل. يُوصى بذاكرة 16 GB RAM للفيديوهات التي تتجاوز ساعة تقريباً.',
      },
      {
        question: 'هل البرنامج مجاني حقاً؟ وكيف يمكن دعم المشروع؟',
        answer:
          'نعم، جميع الميزات مجانية بالكامل ومفتوحة المصدر برخصة GPL-3.0-or-later على المتصفح وماك وويندوز. يمكنك دعم استمرار الاستضافة وتطوير المشروع اختيارياً عبر Ko-fi بدون أي امتيازات أو قيود.',
      },
      {
        question: 'هل يعمل على أفلام الكرتون والمحاضرات مع بقاء الصوت طبيعياً؟',
        answer:
          'نعم، يحافظ على وضوح صوت المتحدث وتزامن الكلام مع الصورة دون تقطيع مزعج، ولا يغادر ملفك جهازك في أي وقت.',
      },
    ],
    ctaBannerTitle: 'جرّب إزالة الموسيقى الآن مجاناً.',
    ctaBannerBody:
      'ابدأ فوراً من المتصفح لمقاطعك القصيرة، أو حمّل برنامج ماك وويندوز لتنظيف السلاسل والمحاضرات الطويلة بضغطة زر.',
  },

  de: {
    id: 'de',
    lang: 'de',
    dir: 'ltr',
    pageTitle: 'Musik & Hintergrundgeräusche aus Video entfernen (100 % lokal) – keep-voice.com',
    kicker: 'Lokale Medienverarbeitung · Kein Datei-Upload · Kein Abo',
    headlinePrimary: 'Musik & Störgeräusche raus.',
    headlineAccent: 'Klare Stimmen bleiben.',
    subheadline:
      'Entfernen Sie Hintergrundmusik und störende Geräusche direkt auf Ihrem Gerät – ohne Upload, ohne Registrierung, ohne Wasserzeichen und in voller Original-Videoqualität.',
    primaryCta: 'Direkt im Browser starten',
    primaryAction: 'studio',
    secondaryCta: 'Mac- & Windows-App laden',
    secondaryAction: 'desktop',
    microTrust: 'Kein Cloud-Upload Ihrer Videodateien · Original-MP4 bleibt scharf · Kostenlos & Open Source',
    proofItems: [
      'Kein Upload (100 % lokal)',
      'Kein Konto & kein Wasserzeichen',
      'Original-Videoqualität erhalten',
      'Mac & Windows App · Kostenlos & Open Source',
    ],
    sectionHeading: 'Gemacht für Unterricht, Podcasts, Interviews und Familienvideos.',
    sectionSubheading:
      'Im Browser sofort startklar für kurze Clips – oder als schlanke Desktop-App für lange Aufnahmen und ganze Ordner.',
    highlights: [
      {
        title: 'Natürliche Sprache statt abgehackter Stimme',
        body: 'Stimmen fließen ruhig und lippensynchron weiter – ohne blechernen Klang oder abgehackte Übergänge zwischen den Sätzen.',
      },
      {
        title: 'Datensparsame Verarbeitung direkt auf Ihrem Gerät',
        body: 'Ihre Video- und Audiodateien werden lokal auf Ihrem Gerät verarbeitet und nicht auf unsere Server hochgeladen. Details zur Web-Bereitstellung (Cloudflare) und zur DSGVO finden Sie in unserer Datenschutzerklärung; prüfen Sie bei schulischer oder dienstlicher Nutzung ggf. Ihre internen Vorgaben.',
      },
      {
        title: 'Ausbalancierter Modus oder Maximalleistung auf Mac & Windows',
        body: 'Ziehen Sie ganze Ordner per Drag-and-Drop in die Warteschlange, wählen Sie automatische Nummerierung (01_, 02_) und lassen Sie die App lokal durcharbeiten.',
      },
    ],
    comparisonTitle: 'keep-voice.com im Vergleich zu Cloud-Anbietern',
    comparisonLeftCol: 'keep-voice.com',
    comparisonRightCol: 'Cloud-Upload-Dienste',
    comparisonRows: [
      {
        feature: 'Dateischutz & Upload',
        keepVoice: 'Video- & Audiodateien bleiben lokal – kein Datei-Upload auf unsere Server',
        others: 'Upload auf fremde Server erforderlich',
      },
      {
        feature: 'Ergebnisdatei',
        keepVoice: 'Fertiges MP4-Video in Originalqualität + sauberes WAV',
        others: 'Oft nur Audio-Datei oder Wasserzeichen im Gratis-Tarif',
      },
      {
        feature: 'Preis & Lizenz für lange Videos',
        keepVoice: 'Kostenlos & Open Source (GPL-3.0-or-later) · .dmg & .exe ohne Lizenzschlüssel',
        others: '10–35 € monatliches Abo oder verfallende Minutenpakete',
      },
    ],
    faqHeading: 'Häufige Fragen',
    faqs: [
      {
        question: 'Werden meine Videos auf einen Server hochgeladen?',
        answer:
          'Nein. Sowohl die Browser-Version als auch die Mac- und Windows-App verarbeiten Bild und Ton lokal auf Ihrem eigenen Gerät – es werden keine Mediendateien hochgeladen. Beim Website-Aufruf verarbeitet Cloudflare lediglich technisch notwendige Verbindungsdaten (siehe Datenschutzerklärung); ob intern weitere Prüfungen nötig sind, klärt Ihre Einrichtung.',
      },
      {
        question: 'Bleibt die Bildqualität meiner MP4- oder 4K-Videos erhalten?',
        answer:
          'Ja. Die Videospur wird unverändert übernommen – nur die Tonspur wird bereinigt und synchron wieder eingesetzt. Für Videos über ca. 1 Stunde empfehlen wir 16 GB RAM.',
      },
      {
        question: 'Ist die Desktop-App wirklich kostenlos und ohne Zeitlimit?',
        answer:
          'Ja. Die Mac- (.dmg) und Windows-App (.exe) ist unter GPL-3.0-or-later vollständig kostenlos und ohne Lizenzschlüssel nutzbar. Wer die Hosting- und Signierungskosten mittragen möchte, kann das Projekt freiwillig über Ko-fi unterstützen.',
      },
    ],
    ctaBannerTitle: 'Jetzt direkt im Browser ausprobieren.',
    ctaBannerBody:
      'Kein Konto, kein Upload – oder laden Sie die schlanke Desktop-App für Mac (.dmg) und Windows (.exe) herunter.',
  },

  'de-noise': {
    id: 'de-noise',
    lang: 'de',
    dir: 'ltr',
    pageTitle: 'Hintergrundgeräusche aus Video entfernen (100 % lokal) – keep-voice.com',
    kicker: 'Stimm-Reinigung · Hintergrundgeräusche, Wind, Brummen & Musik',
    headlinePrimary: 'Störgeräusche, Wind & Brummen raus.',
    headlineAccent: 'Klare Sprache bleibt natürlich.',
    subheadline:
      'Entfernen Sie Hintergrundgeräusche, Wind, Lüfterbrummen und störende Hintergrundmusik direkt auf Ihrem Gerät – 100 % lokal ohne Cloud-Upload, ohne Konto und ohne monatliches Abo.',
    primaryCta: 'Geräusche direkt entfernen',
    primaryAction: 'studio',
    secondaryCta: 'Mac- & Windows-App laden',
    secondaryAction: 'desktop',
    microTrust: 'Lokal im Browser, Mac (.dmg) & Windows (.exe) · Kein Datei-Upload · Ohne Konto',
    proofItems: [
      'Ohne tägliche Cloud-Stundenlimits',
      'Einstellbare Stärke (kein Roboterklang)',
      'Kein Server-Upload von Mediendateien',
      'Kostenlos & Open Source statt Abo',
    ],
    sectionHeading: 'Ein ruhiger Offline-Workflow für echte Alltagsaufnahmen.',
    sectionSubheading:
      'Für Interviews, Podcasts, Unterricht, Familienvideos und vertrauliche Gespräche, die auf dem eigenen Gerät bleiben sollen.',
    highlights: [
      {
        title: 'Wind, Brummen, Lüfter & Musik in einem Werkzeug',
        body: 'Dämpfen Sie störende Hintergrundmusik im Café sowie gleichmäßiges Rauschen, Klimaanlagen-Brummen und Windgeräusche – ohne die natürliche Wärme der Stimme zu verlieren.',
      },
      {
        title: 'Einstellbare Stärke – natürlich statt künstlich',
        body: 'Cloud-Tools übertreiben oft und verbrauchen Guthaben, bevor man nachregeln kann. Hier vergleichen Sie Original und bereinigte Stimme direkt lokal und dosieren die Stärke präzise.',
      },
      {
        title: 'Datensparsam ohne Datei-Upload für sensible Aufnahmen',
        body: 'Audio- und Videodaten werden direkt auf Ihrem Rechner verarbeitet und nicht an externe KI-Server übertragen. Hinweise zum Web-Hosting (Cloudflare) und zur DSGVO stehen in unserer Datenschutzerklärung; institutionelle Vorgaben klären Sie bei Bedarf mit Ihrem Datenschutzbeauftragten.',
      },
    ],
    comparisonTitle: 'Lokale Stimm-Reinigung vs. Cloud-Audio-Enhancer',
    comparisonLeftCol: 'keep-voice.com (100 % lokal)',
    comparisonRightCol: 'Cloud-Enhancer (Abo)',
    comparisonRows: [
      {
        feature: 'Mediendateien & Datenschutz (DSGVO-Kontext)',
        keepVoice: 'Kein Cloud-Upload von Mediendateien (Offline-App ohne Netzaufrufe)',
        others: 'Upload auf externe Server erforderlich',
      },
      {
        feature: 'Tages- & Dateilimits',
        keepVoice: 'Keine täglichen Stundenlimits · Ordner-Warteschlange in der Desktop-App',
        others: 'Oft 30-Min.-Dateilimits oder 1–4 Std. Tageskontingent',
      },
      {
        feature: 'Qualität frei prüfen',
        keepVoice: 'Unbegrenzt kostenlos im Browser & in der Desktop-App',
        others: 'Minuten-Guthaben wird oft schon beim Testen abgezogen',
      },
      {
        feature: 'Preismodell',
        keepVoice: 'Kostenlos & Open Source (GPL-3.0-or-later) im Browser & auf dem Desktop',
        others: '15–35 € monatliches Abo',
      },
    ],
    faqHeading: 'Häufige Fragen zur Stimm-Reinigung',
    faqs: [
      {
        question: 'Welche Störgeräusche kann keep-voice.com aus Videos entfernen?',
        answer:
          'Die Voreinstellung für Störgeräusche und Wind reduziert konstantes Hintergrundrauschen, tieffrequentes Brummen, Lüftergeräusche, Wind und begleitende Hintergrundmusik – direkt auf Ihrem Gerät.',
      },
      {
        question: 'Werden bei vertraulichen Interviews oder im Unterricht Dateien hochgeladen (DSGVO)?',
        answer:
          'Nein. Ihre Video- und Audiodateien werden ausschließlich lokal in Ihrem Browser oder in der Offline-Desktop-App verarbeitet. Technische Hinweise zur Web-Auslieferung über Cloudflare finden Sie in der Datenschutzerklärung; ob im Einzelfall interne Freigaben nötig sind, entscheidet Ihre Organisation bzw. Ihr Datenschutzbeauftragter.',
      },
      {
        question: 'Wie funktioniert die Desktop-App für lange Videos auf Mac und Windows?',
        answer:
          'Die kostenlose Open-Source-App für macOS (.dmg) und Windows (.exe) verarbeitet lange Videos am Stück ohne Browser-Aufteilung sowie ganze Ordner per Warteschlange – ganz ohne Lizenzschlüssel. Für Videos über ca. 1 Stunde empfehlen wir 16 GB RAM.',
      },
    ],
    ctaBannerTitle: 'Störgeräusche jetzt privat und lokal entfernen.',
    ctaBannerBody:
      'Starten Sie sofort kostenlos im Browser oben auf dieser Seite – oder laden Sie die Desktop-App für Mac (.dmg) und Windows (.exe).',
  },

  fr: {
    id: 'fr',
    lang: 'fr',
    dir: 'ltr',
    pageTitle: 'Supprimer la musique d’une vidéo, garder la voix (100 % local) – keep-voice.com',
    kicker: 'Traitement local des médias · Zéro envoi de fichier · Sans abonnement',
    headlinePrimary: 'Supprimer la musique d’une vidéo,',
    headlineAccent: 'garder la voix intacte.',
    subheadline:
      'Retirez la musique de fond, le vent et les bruits constants de vos vidéos MP4, MOV ou MKV directement sur votre appareil – sans envoi vers un serveur, sans compte, sans filigrane et en qualité vidéo d’origine.',
    primaryCta: 'Tester dans le navigateur',
    primaryAction: 'studio',
    secondaryCta: 'Télécharger l’app Mac & Windows',
    secondaryAction: 'desktop',
    microTrust: 'Aucun fichier envoyé vers le cloud · Vidéo MP4 4K/HD intacte · Gratuit & open source',
    proofItems: [
      'Zéro envoi de fichiers (traitement local)',
      'Sans compte ni filigrane',
      'Qualité vidéo 4K / HD préservée',
      'App Mac & Windows · Gratuit & open source',
    ],
    sectionHeading: 'Conçu pour les cours, podcasts, interviews et vidéos de famille.',
    sectionSubheading:
      'Immédiat et gratuit dans le navigateur pour vos clips courts – ou via l’app hors ligne pour les longues vidéos et dossiers complets.',
    highlights: [
      {
        title: 'Une voix naturelle, jamais robotique ni hachée',
        body: 'Le traitement suit la voix avec douceur pendant les pauses et les syllabes faibles, tout en gardant une synchronisation labiale parfaite sur votre vidéo MP4.',
      },
      {
        title: 'Minimisation des données (approche RGPD)',
        body: 'Vos fichiers vidéo et audio sont traités localement sur votre ordinateur sans transfert vers nos serveurs (voir notre politique de confidentialité pour les données de connexion Cloudflare ; vérifiez les règles de votre établissement si besoin).',
      },
      {
        title: 'Modes Équilibré ou Puissance maximale sur Mac & Windows',
        body: 'Glissez-déposez un dossier entier dans la file d’attente, activez la numérotation automatique (01_, 02_) et traitez vos vidéos localement sans connexion Internet.',
      },
    ],
    comparisonTitle: 'keep-voice.com face aux outils cloud par abonnement',
    comparisonLeftCol: 'keep-voice.com',
    comparisonRightCol: 'Sites cloud par abonnement',
    comparisonRows: [
      {
        feature: 'Confidentialité des fichiers',
        keepVoice: 'Traitement local sur votre appareil – zéro transfert de fichier',
        others: 'Envoi obligatoire vers des serveurs externes',
      },
      {
        feature: 'Fichier obtenu',
        keepVoice: 'Vidéo MP4 prête à lire en qualité d’origine + piste voix WAV',
        others: 'Souvent audio seul ou vidéo 720p avec filigrane en version gratuite',
      },
      {
        feature: 'Tarif pour les vidéos longues',
        keepVoice: 'Gratuit & open source (GPL-3.0-or-later) · .dmg & .exe sans clé',
        others: '10 à 35 €/mois en abonnement ou crédits de minutes qui expirent',
      },
    ],
    faqHeading: 'Questions fréquentes',
    faqs: [
      {
        question: 'Mes vidéos sont-elles envoyées sur un serveur en ligne ?',
        answer:
          'Jamais. Le Studio navigateur comme l’app Desktop Mac (.dmg) et Windows (.exe) traitent l’image et le son 100 % localement sur votre ordinateur, même sans connexion Internet une fois chargé.',
      },
      {
        question: 'La qualité d’image de mes vidéos MP4 ou 4K reste-t-elle intacte ?',
        answer:
          'Oui. La piste vidéo est copiée sans ré-encodage : seule la piste audio est nettoyée puis replacée de façon synchrone. Pour les vidéos dépassant ~1 heure, 16 Go de RAM sont conseillés.',
      },
      {
        question: 'L’application Desktop est-elle vraiment gratuite et sans clé ?',
        answer:
          'Oui. Le Studio navigateur et l’app Desktop Mac (.dmg) & Windows (.exe) sont 100 % gratuits et open source sous GPL-3.0-or-later, sans clé de licence ni essai limité. Un soutien volontaire sur Ko-fi reste entièrement optionnel.',
      },
    ],
    ctaBannerTitle: 'Testez directement sur votre propre vidéo.',
    ctaBannerBody:
      'Aucun compte, aucun envoi – commencez gratuitement dans le navigateur ou téléchargez l’app Mac (.dmg) et Windows (.exe).',
  },

  ur: {
    id: 'ur',
    lang: 'ur',
    dir: 'rtl',
    pageTitle: 'ویڈیو سے موسیقی ہٹائیں، آواز رکھیں مفت — keep-voice.com',
    kicker: '100% آلے پر · کلاؤڈ پر صفر اپ لوڈ · بغیر واٹر مارک',
    headlinePrimary: 'ویڈیو سے موسیقی ہٹائیں…',
    headlineAccent: 'ہر آواز کو قدرتی اور صاف رکھیں۔',
    subheadline:
      'لیکچرز، اسباق، دستاویزی فلموں، کارٹونز اور خاندانی کلپس سے پس منظر کی موسیقی ہٹائیں، جبکہ بولے گئے الفاظ صاف اور ویڈیو کا اصل معیار برقرار رہے۔ اپنے براؤزر میں یا ہلکی پھلکی ڈیسک ٹاپ ایپ کے ساتھ مفت۔',
    primaryCta: 'براؤزر میں ابھی آزمائیں',
    primaryAction: 'studio',
    secondaryCta: 'ڈیسک ٹاپ ایپ ڈاؤن لوڈ کریں (.dmg / .exe · انگریزی)',
    secondaryAction: 'desktop',
    microTrust:
      'اکاؤنٹ کی ضرورت نہیں · فائلیں کبھی آپ کے آلے سے باہر نہیں جاتیں · MP4، MOV، MKV، MP3 اور WAV کی معاونت',
    proofItems: [
      'انٹرنیٹ پر صفر ویڈیو اپ لوڈ',
      'نہ واٹر مارک، نہ سائن اپ',
      'اصل 4K / HD تصویر بغیر چھیڑے',
      'مفت اور اوپن سورس (GPL-3.0-or-later)',
    ],
    sectionHeading: 'خاندانوں، اساتذہ اور لمبے لیکچرز کے لیے بنایا گیا۔',
    sectionSubheading:
      'کوئی مختصر کلپ براہِ راست اپنے براؤزر میں صاف کریں، یا Mac اور Windows پر لیکچرز کے پورے فولڈرز آف لائن پروسیس کریں۔',
    highlights: [
      {
        title: 'موسیقی اپنے براؤزر میں ہی ہٹائیں — انسٹال کے بغیر',
        body: 'اپنے آلے پر کوئی بھی ویڈیو منتخب کریں اور براؤزر میں مقامی طور پر گفتگو الگ کریں، مکمل بے نقصان تصویر اور لمبی ویڈیوز کے لیے محفوظ اسٹریمنگ یا حصہ بہ حصہ ایکسپورٹ کے ساتھ۔',
      },
      {
        title: 'ہلکی پھلکی ڈیسک ٹاپ ایپ (Mac کے لیے .dmg اور Windows کے لیے .exe · انگریزی)',
        body: 'کئی گھنٹوں کے 4K لیکچرز یا درجنوں اقساط ایک ساتھ صاف کرنے کے لیے پورا فولڈر ڈیسک ٹاپ قطار میں ڈالیں اور سب کچھ آف لائن پروسیس کریں۔',
      },
      {
        title: 'خاندانی اور نجی مطالعاتی ریکارڈنگز کے لیے مکمل رازداری',
        body: 'چونکہ 100% پروسیسنگ آپ کے اپنے ہارڈ ویئر پر مقامی طور پر چلتی ہے، اس لیے صرف خواتین کی کلاسیں، اسکول کی ریکارڈنگز اور خاندانی کلپس کبھی کسی بیرونی سرور تک نہیں پہنچتے۔',
      },
    ],
    comparisonTitle: 'لوگ keep-voice.com کیوں منتخب کرتے ہیں',
    comparisonLeftCol: 'keep-voice.com',
    comparisonRightCol: 'کلاؤڈ ویب سائٹس اور اپ لوڈ بوٹس',
    comparisonRows: [
      {
        feature: 'رازداری اور فائل اپ لوڈز',
        keepVoice: '100% آلے پر — 0 بائٹس اپ لوڈ (ایک بائٹ بھی نہیں)',
        others: 'آپ کی نجی ویڈیوز دور دراز سرورز پر اپ لوڈ کرتی ہیں (اکثر 20 MB کی حد کے ساتھ)',
      },
      {
        feature: 'آؤٹ پٹ کا معیار',
        keepVoice: 'اصل تصویری معیار میں دیکھنے کے لیے تیار MP4 + صاف WAV',
        others: 'اکثر صرف آڈیو اسٹیمز یا واٹر مارک والی کمپریسڈ 720p ویڈیو',
      },
      {
        feature: 'لمبی ویڈیوز اور لاگت',
        keepVoice: 'مکمل طور پر مفت اور اوپن سورس (GPL-3.0-or-later)، نہ کیز نہ حدود',
        others: 'بار بار کی ماہانہ سبسکرپشنز یا ختم ہونے والے منٹ کریڈٹس',
      },
    ],
    faqHeading: 'اکثر پوچھے جانے والے سوالات',
    faqs: [
      {
        question: 'کیا میں سافٹ ویئر انسٹال کیے بغیر ویڈیو سے موسیقی ہٹا سکتا ہوں؟',
        answer:
          'جی ہاں۔ مفت براؤزر اسٹوڈیو براہِ راست بغیر انسٹالیشن اور بغیر سائن اپ استعمال کریں، اور اپنی صاف ویڈیو بغیر واٹر مارک واپس حاصل کریں۔',
      },
      {
        question: 'کیا Mac اور Windows کے لیے ڈیسک ٹاپ ایپ موجود ہے؟',
        answer:
          'جی ہاں۔ ہم ایک مفت، اوپن سورس انگریزی ڈیسک ٹاپ ایپ فراہم کرتے ہیں (Mac کے لیے .dmg اور Windows 10 اور 11 کے لیے .exe) جو ایکٹیویشن کیز کے بغیر آف لائن چلتی ہے۔ ~1 گھنٹے سے لمبی ویڈیوز کے لیے 16 GB RAM تجویز کی جاتی ہے۔',
      },
      {
        question: 'کیا یہ واقعی مفت ہے، اور میں پروجیکٹ کی معاونت کیسے کر سکتا ہوں؟',
        answer:
          'جی ہاں۔ براؤزر، Mac اور Windows پر ہر فیچر GPL-3.0-or-later کے تحت مفت اور اوپن سورس ہے۔ آپ چاہیں تو مراعات یا فیچر لاک کے بغیر Ko-fi کے ذریعے ہوسٹنگ اور دیکھ بھال کی اختیاری معاونت کر سکتے ہیں۔',
      },
      {
        question: 'کیا یہ کارٹونز اور لیکچرز پر آوازوں کو قدرتی رکھتے ہوئے کام کرتا ہے؟',
        answer:
          'جی ہاں۔ آوازیں ہموار اور ہونٹوں کے ساتھ ہم آہنگ رہتی ہیں، جملوں کے درمیان اچانک کٹاؤ نہیں ہوتا، اور آپ کی فائلیں کبھی آپ کے آلے سے باہر نہیں جاتیں۔',
      },
    ],
    ctaBannerTitle: 'پس منظر کی موسیقی ابھی مفت ہٹا کر دیکھیں۔',
    ctaBannerBody:
      'فوراً اپنے براؤزر میں شروع کریں، یا پورے فولڈر کی بیچ قطاروں کے لیے انگریزی Mac اور Windows ڈیسک ٹاپ ایپ ڈاؤن لوڈ کریں۔',
  },

  fa: {
    id: 'fa',
    lang: 'fa',
    dir: 'rtl',
    pageTitle: 'حذف موسیقی از ویدیو، حفظ صدا رایگان — keep-voice.com',
    kicker: '۱۰۰٪ روی دستگاه · صفر آپلود ابری · بدون واترمارک',
    headlinePrimary: 'حذف موسیقی از ویدیو…',
    headlineAccent: 'هر صدا را طبیعی و شفاف نگه دارید.',
    subheadline:
      'موسیقی پس‌زمینه را از سخنرانی‌ها، درس‌ها، مستندها، کارتون‌ها و کلیپ‌های خانوادگی حذف کنید، در حالی که کلمات گفته‌شده شفاف و کیفیت اصلی ویدیو دست‌نخورده می‌ماند. رایگان مستقیم در مرورگر یا با برنامه دسکتاپ سبک.',
    primaryCta: 'امتحان در مرورگر',
    primaryAction: 'studio',
    secondaryCta: 'دانلود برنامه دسکتاپ (.dmg / .exe · انگلیسی)',
    secondaryAction: 'desktop',
    microTrust:
      'بدون نیاز به حساب کاربری · فایل‌ها هرگز دستگاه شما را ترک نمی‌کنند · پشتیبانی از MP4، MOV، MKV، MP3 و WAV',
    proofItems: [
      'صفر آپلود ویدیو در اینترنت',
      'بدون واترمارک یا ثبت‌نام',
      'تصویر اصلی 4K / HD دست‌نخورده',
      'رایگان و متن‌باز (GPL-3.0-or-later)',
    ],
    sectionHeading: 'ساخته‌شده برای خانواده‌ها، معلمان و سخنرانی‌های طولانی.',
    sectionSubheading:
      'یک کلیپ کوتاه را مستقیم در مرورگر پاک‌سازی کنید، یا پوشه‌های کامل سخنرانی را به‌صورت آفلاین روی Mac و Windows پردازش کنید.',
    highlights: [
      {
        title: 'حذف موسیقی مستقیم در مرورگر — بدون نصب',
        body: 'هر ویدیویی را روی دستگاه خود انتخاب کنید تا گفتار به‌صورت محلی در مرورگر جدا شود، با تصویر کامل بدون افت کیفیت و پخش جریانی امن یا خروجی بخش‌به‌بخش برای ویدیوهای طولانی.',
      },
      {
        title: 'برنامه دسکتاپ سبک (.dmg برای Mac و .exe برای Windows · انگلیسی)',
        body: 'برای سخنرانی‌های ساعت‌ها 4K یا پاک‌سازی ده‌ها قسمت به‌طور همزمان، کل پوشه را در صف دسکتاپ بیندازید و همه‌چیز را آفلاین پردازش کنید.',
      },
      {
        title: 'حریم خصوصی کامل برای ضبط‌های خانوادگی و مطالعه خصوصی',
        body: 'چون ۱۰۰٪ پردازش به‌صورت محلی روی سخت‌افزار خودتان اجرا می‌شود، کلاس‌های ویژه بانوان، ضبط‌های مدرسه و کلیپ‌های خانوادگی هرگز به سرور خارجی نمی‌رسند.',
      },
    ],
    comparisonTitle: 'چرا مردم keep-voice.com را انتخاب می‌کنند',
    comparisonLeftCol: 'keep-voice.com',
    comparisonRightCol: 'وب‌سایت‌های ابری و ربات‌های آپلود',
    comparisonRows: [
      {
        feature: 'حریم خصوصی و آپلود فایل',
        keepVoice: '۱۰۰٪ روی دستگاه — ۰ بایت آپلود (حتی یک بایت هم ارسال نمی‌شود)',
        others: 'ویدیوهای خصوصی شما را روی سرورهای راه دور آپلود می‌کنند (اغلب با محدودیت ۲۰ مگابایت)',
      },
      {
        feature: 'کیفیت خروجی',
        keepVoice: 'MP4 آماده تماشا با کیفیت اصلی تصویر + WAV پاک',
        others: 'اغلب فقط استم‌های صوتی یا ویدیوی فشرده 720p همراه با واترمارک',
      },
      {
        feature: 'ویدیوهای طولانی و هزینه',
        keepVoice: 'کاملاً رایگان و متن‌باز (GPL-3.0-or-later) بدون کلید یا محدودیت',
        others: 'اشتراک‌های ماهانه تکراری یا اعتبار دقیقه‌ای منقضی‌شونده',
      },
    ],
    faqHeading: 'پرسش‌های متداول',
    faqs: [
      {
        question: 'آیا می‌توانم بدون نصب نرم‌افزار موسیقی را از ویدیو حذف کنم؟',
        answer:
          'بله. استودیوی مرورگر رایگان را مستقیم و بدون نصب و بدون ثبت‌نام استفاده کنید و ویدیوی پاک‌شده را بدون واترمارک دریافت کنید.',
      },
      {
        question: 'آیا برنامه دسکتاپ برای Mac و Windows وجود دارد؟',
        answer:
          'بله. ما یک برنامه دسکتاپ انگلیسی رایگان و متن‌باز ارائه می‌دهیم (.dmg برای Mac و .exe برای Windows 10 و 11) که بدون کلید فعال‌سازی و آفلاین اجرا می‌شود. برای ویدیوهای بیش از ~1 ساعت، 16 GB RAM توصیه می‌شود.',
      },
      {
        question: 'آیا واقعاً رایگان است و چگونه می‌توانم از پروژه حمایت کنم؟',
        answer:
          'بله. همه امکانات در مرورگر، Mac و Windows تحت GPL-3.0-or-later رایگان و متن‌باز است. می‌توانید به‌صورت اختیاری از طریق Ko-fi از میزبانی و نگهداری حمایت کنید، بدون امتیاز ویژه یا قفل امکانات.',
      },
      {
        question: 'آیا روی کارتون‌ها و سخنرانی‌ها با حفظ طبیعی بودن صداها کار می‌کند؟',
        answer:
          'بله. صداها نرم و هماهنگ با حرکت لب می‌مانند، بدون بریدگی ناگهانی میان جمله‌ها، و فایل‌های شما هرگز دستگاهتان را ترک نمی‌کنند.',
      },
    ],
    ctaBannerTitle: 'همین حالا حذف رایگان موسیقی پس‌زمینه را امتحان کنید.',
    ctaBannerBody:
      'فوراً در مرورگر خود شروع کنید، یا برنامه دسکتاپ انگلیسی Mac و Windows را برای صف‌های دسته‌ای کل پوشه دانلود کنید.',
  },

  bn: {
    id: 'bn',
    lang: 'bn',
    dir: 'ltr',
    pageTitle: 'ভিডিও থেকে মিউজিক সরান, ভয়েস রাখুন বিনামূল্যে — keep-voice.com',
    kicker: '১০০% ডিভাইসে · ক্লাউডে শূন্য আপলোড · ওয়াটারমার্ক নেই',
    headlinePrimary: 'ভিডিও থেকে মিউজিক সরান…',
    headlineAccent: 'প্রতিটি কণ্ঠ রাখুন স্বাভাবিক ও স্পষ্ট।',
    subheadline:
      'লেকচার, পাঠ, ডকুমেন্টারি, কার্টুন ও পারিবারিক ক্লিপ থেকে ব্যাকগ্রাউন্ড মিউজিক সরান, কথা স্পষ্ট এবং মূল ভিডিওর মান অক্ষুণ্ন রেখে। সরাসরি আপনার ব্রাউজারে অথবা হালকা ডেস্কটপ অ্যাপে বিনামূল্যে।',
    primaryCta: 'ব্রাউজারে এখনই পরীক্ষা করুন',
    primaryAction: 'studio',
    secondaryCta: 'ডেস্কটপ অ্যাপ ডাউনলোড করুন (.dmg / .exe · ইংরেজি)',
    secondaryAction: 'desktop',
    microTrust:
      'অ্যাকাউন্ট লাগে না · ফাইল কখনো আপনার ডিভাইস ছাড়ে না · MP4, MOV, MKV, MP3 ও WAV সমর্থিত',
    proofItems: [
      'ইন্টারনেটে শূন্য ভিডিও আপলোড',
      'ওয়াটারমার্ক বা সাইন-আপ নেই',
      'মূল 4K / HD ছবি অপরিবর্তিত',
      'বিনামূল্যে ও ওপেন সোর্স (GPL-3.0-or-later)',
    ],
    sectionHeading: 'পরিবার, শিক্ষক এবং দীর্ঘ লেকচারের জন্য তৈরি।',
    sectionSubheading:
      'ব্রাউজারেই দ্রুত একটি ক্লিপ পরিষ্কার করুন, অথবা Mac ও Windows-এ অফলাইনে পুরো লেকচার ফোল্ডার প্রসেস করুন।',
    highlights: [
      {
        title: 'সরাসরি ব্রাউজারে মিউজিক সরান — ইনস্টল ছাড়াই',
        body: 'আপনার ডিভাইসের যেকোনো ভিডিও বেছে নিয়ে ব্রাউজারেই লোকালি কথা আলাদা করুন, পূর্ণ ক্ষতিহীন ছবিসহ এবং দীর্ঘ ভিডিওর জন্য নিরাপদ স্ট্রিমিং বা অংশ অনুযায়ী এক্সপোর্টসহ।',
      },
      {
        title: 'হালকা ডেস্কটপ অ্যাপ (Mac-এর জন্য .dmg ও Windows-এর জন্য .exe · ইংরেজি)',
        body: 'কয়েক ঘণ্টার 4K লেকচার বা একসঙ্গে ডজন ডজন পর্ব পরিষ্কার করতে পুরো ফোল্ডার ডেস্কটপ কিউতে ফেলুন এবং সবকিছু অফলাইনে প্রসেস করুন।',
      },
      {
        title: 'পারিবারিক ও ব্যক্তিগত অধ্যয়নের রেকর্ডিংয়ের জন্য সম্পূর্ণ গোপনীয়তা',
        body: 'যেহেতু ১০০% প্রসেসিং আপনার নিজের হার্ডওয়্যারে লোকালি চলে, তাই শুধু নারীদের ক্লাস, স্কুলের রেকর্ডিং এবং পারিবারিক ক্লিপ কখনো কোনো বাইরের সার্ভারে পৌঁছায় না।',
      },
    ],
    comparisonTitle: 'কেন মানুষ keep-voice.com বেছে নেয়',
    comparisonLeftCol: 'keep-voice.com',
    comparisonRightCol: 'ক্লাউড ওয়েবসাইট ও আপলোড বট',
    comparisonRows: [
      {
        feature: 'গোপনীয়তা ও ফাইল আপলোড',
        keepVoice: '১০০% ডিভাইসে — কখনো ০ বাইটও আপলোড হয় না',
        others: 'আপনার ব্যক্তিগত ভিডিও দূরবর্তী সার্ভারে আপলোড করে (প্রায়ই ২০ MB সীমাসহ)',
      },
      {
        feature: 'আউটপুটের মান',
        keepVoice: 'মূল ছবির মানে দেখার জন্য প্রস্তুত MP4 + পরিষ্কার WAV',
        others: 'প্রায়ই শুধু অডিও স্টেম বা ওয়াটারমার্কসহ সংকুচিত 720p ভিডিও',
      },
      {
        feature: 'দীর্ঘ ভিডিও ও খরচ',
        keepVoice: 'সম্পূর্ণ বিনামূল্যে ও ওপেন সোর্স (GPL-3.0-or-later), কোনো কী বা সীমা নেই',
        others: 'পুনরাবৃত্ত মাসিক সাবস্ক্রিপশন বা মেয়াদোত্তীর্ণ মিনিট ক্রেডিট',
      },
    ],
    faqHeading: 'সচরাচর জিজ্ঞাসিত প্রশ্ন',
    faqs: [
      {
        question: 'সফটওয়্যার ইনস্টল না করে কি ভিডিও থেকে মিউজিক সরানো যায়?',
        answer:
          'হ্যাঁ। কোনো ইনস্টলেশন ও সাইন-আপ ছাড়াই বিনামূল্যের ব্রাউজার স্টুডিও সরাসরি ব্যবহার করুন এবং ওয়াটারমার্ক ছাড়া পরিষ্কার ভিডিও ফিরে পান।',
      },
      {
        question: 'Mac ও Windows-এর জন্য কি ডেস্কটপ অ্যাপ আছে?',
        answer:
          'হ্যাঁ। আমরা একটি বিনামূল্যের, ওপেন-সোর্স ইংরেজি ডেস্কটপ অ্যাপ দিই (Mac-এর জন্য .dmg এবং Windows 10 ও 11-এর জন্য .exe), যা অ্যাক্টিভেশন কী ছাড়াই অফলাইনে চলে। ~1 ঘণ্টার বেশি ভিডিওর জন্য 16 GB RAM সুপারিশ করা হয়।',
      },
      {
        question: 'এটি কি সত্যিই বিনামূল্যে, আর আমি প্রকল্পটিকে কীভাবে সমর্থন করতে পারি?',
        answer:
          'হ্যাঁ। ব্রাউজার, Mac ও Windows-এ প্রতিটি ফিচার GPL-3.0-or-later-এর অধীনে বিনামূল্যে ও ওপেন সোর্স। চাইলে কোনো বিশেষ সুবিধা বা ফিচার লক ছাড়াই Ko-fi-র মাধ্যমে হোস্টিং ও রক্ষণাবেক্ষণে ঐচ্ছিকভাবে সহায়তা করতে পারেন।',
      },
      {
        question: 'কার্টুন ও লেকচারে কি কণ্ঠ স্বাভাবিক রেখে কাজ করে?',
        answer:
          'হ্যাঁ। কণ্ঠ মসৃণ ও ঠোঁটের সঙ্গে সিঙ্কে থাকে, বাক্যের মাঝে হঠাৎ কাটা পড়ে না, এবং আপনার ফাইল কখনো আপনার ডিভাইস ছাড়ে না।',
      },
    ],
    ctaBannerTitle: 'এখনই বিনামূল্যে ব্যাকগ্রাউন্ড মিউজিক সরিয়ে দেখুন।',
    ctaBannerBody:
      'এখনই আপনার ব্রাউজারে শুরু করুন, অথবা পুরো ফোল্ডারের ব্যাচ কিউয়ের জন্য ইংরেজি Mac ও Windows ডেস্কটপ অ্যাপ ডাউনলোড করুন।',
  },

  ms: {
    id: 'ms',
    lang: 'ms',
    dir: 'ltr',
    pageTitle: 'Buang Muzik daripada Video, Kekalkan Suara Percuma — keep-voice.com',
    kicker: '100% pada Peranti · Sifar Muat Naik Awan · Tanpa Tera Air',
    headlinePrimary: 'Buang Muzik daripada Video…',
    headlineAccent: 'Kekalkan Setiap Suara Semula Jadi & Jelas.',
    subheadline:
      'Buang muzik latar daripada kuliah, pelajaran, dokumentari, kartun, dan klip keluarga sambil memastikan kata-kata yang dituturkan jelas dan kualiti video asal kekal utuh. Percuma terus dalam pelayar anda atau dengan aplikasi desktop yang ringan.',
    primaryCta: 'Uji dalam Pelayar',
    primaryAction: 'studio',
    secondaryCta: 'Muat Turun Aplikasi Desktop (.dmg / .exe)',
    secondaryAction: 'desktop',
    microTrust:
      'Tiada akaun diperlukan · Fail tidak pernah meninggalkan peranti anda · Menyokong MP4, MOV, MKV, MP3 & WAV',
    proofItems: [
      'Sifar muat naik video ke internet',
      'Tiada tera air atau pendaftaran',
      'Gambar 4K / HD asal tidak disentuh',
      'Percuma & sumber terbuka (GPL-3.0-or-later)',
    ],
    sectionHeading: 'Dibina untuk keluarga, guru, dan kuliah panjang.',
    sectionSubheading:
      'Bersihkan klip ringkas terus dalam pelayar anda, atau proses keseluruhan folder kuliah secara luar talian pada Mac & Windows.',
    highlights: [
      {
        title: 'Buang muzik terus dalam pelayar anda — tanpa pemasangan',
        body: 'Pilih mana-mana video pada peranti anda untuk mengasingkan pertuturan secara setempat dalam pelayar, dengan gambar penuh tanpa kehilangan kualiti serta penstriman selamat atau eksport bahagian demi bahagian untuk video panjang.',
      },
      {
        title: 'Aplikasi Desktop Ringan (.dmg untuk Mac & .exe untuk Windows)',
        body: 'Untuk kuliah 4K berjam-jam atau membersihkan berpuluh-puluh episod sekaligus, letakkan seluruh folder ke dalam baris gilir desktop dan proses semuanya secara luar talian.',
      },
      {
        title: 'Privasi sepenuhnya untuk rakaman keluarga & belajar peribadi',
        body: 'Oleh sebab 100% pemprosesan berjalan secara setempat pada perkakasan anda sendiri, kelas khas wanita, rakaman sekolah, dan klip keluarga tidak pernah menyentuh pelayan luaran.',
      },
    ],
    comparisonTitle: 'Mengapa orang memilih keep-voice.com',
    comparisonLeftCol: 'keep-voice.com',
    comparisonRightCol: 'Laman Web Awan & Bot Muat Naik',
    comparisonRows: [
      {
        feature: 'Privasi & Muat Naik Fail',
        keepVoice: '100% pada peranti — 0 bait dimuat naik',
        others: 'Memuat naik video peribadi anda ke pelayan jauh (selalunya dengan had 20 MB)',
      },
      {
        feature: 'Kualiti Output',
        keepVoice: 'MP4 sedia ditonton dalam kualiti gambar asal + WAV bersih',
        others: 'Selalunya hanya stem audio atau video 720p termampat bertera air',
      },
      {
        feature: 'Video Panjang & Kos',
        keepVoice: 'Sepenuhnya percuma & sumber terbuka (GPL-3.0-or-later) tanpa kunci atau had',
        others: 'Langganan bulanan berulang atau kredit minit yang tamat tempoh',
      },
    ],
    faqHeading: 'Soalan Lazim',
    faqs: [
      {
        question: 'Bolehkah saya membuang muzik daripada video tanpa memasang perisian?',
        answer:
          'Boleh. Gunakan Studio Pelayar percuma terus tanpa pemasangan dan tanpa pendaftaran, dan dapatkan video bersih anda tanpa tera air.',
      },
      {
        question: 'Adakah terdapat aplikasi desktop untuk Mac dan Windows?',
        answer:
          'Ada. Kami menyediakan aplikasi desktop percuma dan sumber terbuka (.dmg untuk Mac dan .exe untuk Windows 10 & 11) yang berjalan luar talian dalam Bahasa Melayu dan bahasa lain tanpa kunci pengaktifan. RAM 16 GB disyorkan untuk video lebih daripada ~1 jam.',
      },
      {
        question: 'Adakah benar-benar percuma, dan bagaimana saya boleh menyokong projek ini?',
        answer:
          'Ya. Setiap ciri percuma dan sumber terbuka di bawah GPL-3.0-or-later pada Pelayar, Mac, dan Windows. Anda boleh menyokong pengehosan dan penyelenggaraan secara pilihan melalui Ko-fi tanpa keistimewaan atau kunci ciri.',
      },
      {
        question: 'Adakah ia berfungsi pada kartun dan kuliah sambil mengekalkan suara semula jadi?',
        answer:
          'Ya. Suara kekal lancar dan selari dengan gerak bibir tanpa pemotongan mengejut antara ayat, dan fail anda tidak pernah meninggalkan peranti anda.',
      },
    ],
    ctaBannerTitle: 'Cuba buang muzik latar secara percuma sekarang.',
    ctaBannerBody:
      'Mulakan serta-merta dalam pelayar anda, atau muat turun aplikasi desktop Mac & Windows untuk baris gilir kelompok seluruh folder.',
  },

  id: {
    id: 'id',
    lang: 'id',
    dir: 'ltr',
    pageTitle: 'Hapus Musik dari Video, Pertahankan Suara Gratis — keep-voice.com',
    kicker: '100% di Perangkat · Nol Unggahan Cloud · Tanpa Watermark',
    headlinePrimary: 'Hapus Musik dari Video…',
    headlineAccent: 'Pertahankan Setiap Suara Alami & Jernih.',
    subheadline:
      'Hapus musik latar dari kuliah, pelajaran, dokumenter, kartun, dan klip keluarga sambil menjaga ucapan tetap jernih dan kualitas video asli tetap utuh. Gratis langsung di browser Anda atau dengan aplikasi desktop yang ringan.',
    primaryCta: 'Uji di Browser',
    primaryAction: 'studio',
    secondaryCta: 'Unduh Aplikasi Desktop (.dmg / .exe)',
    secondaryAction: 'desktop',
    microTrust:
      'Tanpa akun · File tidak pernah meninggalkan perangkat Anda · Mendukung MP4, MOV, MKV, MP3 & WAV',
    proofItems: [
      'Nol unggahan video ke internet',
      'Tanpa watermark atau pendaftaran',
      'Gambar 4K / HD asli tidak diubah',
      'Gratis & sumber terbuka (GPL-3.0-or-later)',
    ],
    sectionHeading: 'Dibuat untuk keluarga, guru, dan kuliah panjang.',
    sectionSubheading:
      'Bersihkan klip singkat langsung di browser Anda, atau proses seluruh folder kuliah secara offline di Mac & Windows.',
    highlights: [
      {
        title: 'Hapus musik langsung di browser Anda — tanpa instalasi',
        body: 'Pilih video apa pun di perangkat Anda untuk memisahkan ucapan secara lokal di browser, dengan gambar penuh tanpa kehilangan kualitas serta streaming aman atau ekspor bagian demi bagian untuk video panjang.',
      },
      {
        title: 'Aplikasi Desktop Ringan (.dmg untuk Mac & .exe untuk Windows)',
        body: 'Untuk kuliah 4K berjam-jam atau membersihkan puluhan episode sekaligus, letakkan seluruh folder ke antrean desktop dan proses semuanya secara offline.',
      },
      {
        title: 'Privasi penuh untuk rekaman keluarga & belajar pribadi',
        body: 'Karena 100% pemrosesan berjalan lokal di perangkat keras Anda sendiri, kelas khusus perempuan, rekaman sekolah, dan klip keluarga tidak pernah menyentuh server eksternal.',
      },
    ],
    comparisonTitle: 'Mengapa orang memilih keep-voice.com',
    comparisonLeftCol: 'keep-voice.com',
    comparisonRightCol: 'Situs Cloud & Bot Unggah',
    comparisonRows: [
      {
        feature: 'Privasi & Unggahan File',
        keepVoice: '100% di perangkat — 0 byte diunggah (tidak pernah keluar perangkat)',
        others: 'Mengunggah video pribadi Anda ke server jarak jauh (sering dengan batas 20 MB)',
      },
      {
        feature: 'Kualitas Hasil',
        keepVoice: 'MP4 siap tonton dengan kualitas gambar asli + WAV bersih',
        others: 'Sering hanya stem audio atau video 720p terkompresi dengan watermark',
      },
      {
        feature: 'Video Panjang & Biaya',
        keepVoice: 'Sepenuhnya gratis & sumber terbuka (GPL-3.0-or-later) tanpa kunci atau batasan',
        others: 'Langganan bulanan berulang atau kredit menit yang kedaluwarsa',
      },
    ],
    faqHeading: 'Pertanyaan yang Sering Diajukan',
    faqs: [
      {
        question: 'Bisakah saya menghapus musik dari video tanpa menginstal perangkat lunak?',
        answer:
          'Ya. Gunakan Studio Browser gratis langsung tanpa instalasi dan tanpa pendaftaran, lalu dapatkan video bersih tanpa watermark.',
      },
      {
        question: 'Apakah ada aplikasi desktop untuk Mac dan Windows?',
        answer:
          'Ya. Kami menyediakan aplikasi desktop gratis bersumber terbuka (.dmg untuk Mac dan .exe untuk Windows 10 & 11) yang berjalan offline dalam Bahasa Indonesia dan bahasa lainnya tanpa kunci aktivasi. RAM 16 GB disarankan untuk video lebih dari ~1 jam.',
      },
      {
        question: 'Apakah benar-benar gratis, dan bagaimana saya bisa mendukung proyek ini?',
        answer:
          'Ya. Setiap fitur gratis dan bersumber terbuka di bawah GPL-3.0-or-later di Browser, Mac, dan Windows. Anda dapat mendukung hosting dan pemeliharaan secara opsional melalui Ko-fi tanpa keistimewaan atau penguncian fitur.',
      },
      {
        question: 'Apakah berfungsi pada kartun dan kuliah dengan suara tetap alami?',
        answer:
          'Ya. Suara tetap halus dan sinkron dengan gerak bibir tanpa pemotongan mendadak antarkalimat, dan file Anda tidak pernah meninggalkan perangkat Anda.',
      },
    ],
    ctaBannerTitle: 'Coba hapus musik latar secara gratis sekarang juga.',
    ctaBannerBody:
      'Mulai langsung di browser Anda, atau unduh aplikasi desktop Mac & Windows untuk antrean batch seluruh folder.',
  },

  tr: {
    id: 'tr',
    lang: 'tr',
    dir: 'ltr',
    pageTitle: 'Videodan Müziği Kaldır, Sesi Koru Ücretsiz — keep-voice.com',
    kicker: '%100 Cihaz Üzerinde · Sıfır Bulut Yüklemesi · Filigran Yok',
    headlinePrimary: 'Videodan Müziği Kaldırın…',
    headlineAccent: 'Her Sesi Doğal ve Net Tutun.',
    subheadline:
      'Derslerden, eğitimlerden, belgesellerden, çizgi filmlerden ve aile kliplerinden arka plan müziğini çıkarın; konuşulan sözler net ve özgün video kalitesi bozulmadan kalsın. Tarayıcınızda veya hafif masaüstü uygulamasıyla ücretsiz.',
    primaryCta: 'Tarayıcıda Şimdi Dene',
    primaryAction: 'studio',
    secondaryCta: 'Masaüstü Uygulamasını İndir (.dmg / .exe)',
    secondaryAction: 'desktop',
    microTrust:
      'Hesap gerekmez · Dosyalar cihazınızdan çıkmaz · MP4, MOV, MKV, MP3 ve WAV desteklenir',
    proofItems: [
      'İnternete sıfır video yüklemesi',
      'Filigran veya kayıt yok',
      'Orijinal 4K / HD görüntü dokunulmadan kalır',
      'Ücretsiz ve açık kaynak (GPL-3.0-or-later)',
    ],
    sectionHeading: 'Aileler, öğretmenler ve uzun dersler için tasarlandı.',
    sectionSubheading:
      "Hızlı bir klibi doğrudan tarayıcınızda temizleyin veya Mac ve Windows'ta tüm ders klasörlerini çevrimdışı işleyin.",
    highlights: [
      {
        title: 'Müziği doğrudan tarayıcınızda kaldırın — kurulum yok',
        body: 'Cihazınızdaki herhangi bir videoyu seçin, konuşmayı tarayıcınızda yerel olarak ayırın; tam kayıpsız görüntü ve uzun videolar için güvenli akış veya parça parça dışa aktarma ile.',
      },
      {
        title: 'Hafif Masaüstü Uygulaması (Mac için .dmg ve Windows için .exe)',
        body: 'Saatler süren 4K dersler veya düzinelerce bölümü aynı anda temizlemek için tüm klasörü masaüstü kuyruğuna bırakın ve her şeyi çevrimdışı işleyin.',
      },
      {
        title: 'Aile ve özel çalışma kayıtları için tam gizlilik',
        body: "İşlemenin %100'ü kendi donanımınızda yerel olarak çalıştığı için, yalnızca kadınlara özel dersler, okul kayıtları ve aile klipleri hiçbir harici sunucuya ulaşmaz.",
      },
    ],
    comparisonTitle: "İnsanlar neden keep-voice.com'u seçiyor",
    comparisonLeftCol: 'keep-voice.com',
    comparisonRightCol: 'Bulut Siteleri ve Yükleme Botları',
    comparisonRows: [
      {
        feature: 'Gizlilik ve Dosya Yüklemeleri',
        keepVoice: '%100 cihaz üzerinde — tek bir bayt bile yüklenmez',
        others: 'Özel videolarınızı uzak sunuculara yükler (çoğunlukla 20 MB sınırıyla)',
      },
      {
        feature: 'Çıktı Kalitesi',
        keepVoice: 'Orijinal görüntü kalitesinde izlemeye hazır MP4 + temiz WAV',
        others: 'Çoğunlukla yalnızca ses kanalları veya sıkıştırılmış, filigranlı 720p video',
      },
      {
        feature: 'Uzun Videolar ve Maliyet',
        keepVoice: 'Tamamen ücretsiz ve açık kaynak (GPL-3.0-or-later); anahtar veya sınır yok',
        others: 'Yinelenen aylık abonelikler veya süresi dolan dakika kredileri',
      },
    ],
    faqHeading: 'Sık Sorulan Sorular',
    faqs: [
      {
        question: 'Yazılım kurmadan videodan müziği kaldırabilir miyim?',
        answer:
          'Evet. Ücretsiz Tarayıcı Stüdyosunu kurulum ve kayıt olmadan doğrudan kullanın ve temizlenmiş videonuzu filigransız geri alın.',
      },
      {
        question: 'Mac ve Windows için masaüstü uygulaması var mı?',
        answer:
          'Evet. Etkinleştirme anahtarı olmadan Türkçe ve diğer dillerde çevrimdışı çalışan ücretsiz, açık kaynaklı masaüstü uygulamamız mevcuttur (Mac için .dmg, Windows 10 ve 11 için .exe). ~1 saatten uzun videolar için 16 GB RAM önerilir.',
      },
      {
        question: 'Gerçekten ücretsiz mi ve projeyi nasıl destekleyebilirim?',
        answer:
          "Evet. Tarayıcıda, Mac'te ve Windows'ta her özellik GPL-3.0-or-later altında ücretsiz ve açık kaynaktır. İsteğe bağlı olarak barındırma ve bakımı Ko-fi üzerinden, ayrıcalık veya özellik kilidi olmadan destekleyebilirsiniz.",
      },
      {
        question: 'Çizgi filmlerde ve derslerde sesleri doğal tutarak çalışıyor mu?',
        answer:
          'Evet. Sesler pürüzsüz ve dudak senkronunda kalır, cümleler arasında ani kesilme olmaz ve dosyalarınız cihazınızdan asla çıkmaz.',
      },
    ],
    ctaBannerTitle: 'Arka plan müziğini şimdi ücretsiz kaldırmayı deneyin.',
    ctaBannerBody:
      'Hemen tarayıcınızda başlayın veya tüm klasörlük toplu kuyruklar için Mac ve Windows masaüstü uygulamasını indirin.',
  },
};

