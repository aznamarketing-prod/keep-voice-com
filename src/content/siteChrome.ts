/**
 * Localized UI chrome dictionary for SiteLayout (header, dropdowns, mobile drawer,
 * offline indicator, and 5-column footer) across all 10 supported site locales.
 *
 * Top-bar labels and tryFreeLongSuffix are tuned so 1024px (lg) desktop
 * viewports stay on a single clean row without wrapping.
 */

import type { SiteLocale } from './pricing';
import type { AppRouteId, UseCaseId } from './useCases';

export interface SiteChromeContent {
  locale: SiteLocale;
  dir: 'ltr' | 'rtl';
  langCode: 'EN' | 'DE' | 'AR' | 'FR' | 'UR' | 'FA' | 'BN' | 'MS' | 'ID' | 'TR';
  primaryNavAria: string;
  mobileNavAria: string;
  chooseLanguageAria: string;
  openMenuAria: string;
  closeMenuAria: string;
  navStudio: string;
  navUseCases: string;
  navVoiceCleanup: string;
  navVoiceCleanupRoute: 'voice-cleanup' | 'de-noise';
  navMacWindows: string;
  navSupport: string;
  tryFreeShort: string;
  tryFreeLongSuffix: string;
  studioHeaderAction: {
    chooseVideo: string;
    installMobile: string;
    installDesktop: string;
    installIos: string;
    iosModalTitle: string;
    iosModalCloseAria: string;
    iosModalSteps: [string, string, string];
    iosModalConfirm: string;
  };
  guideItemTitle: string;
  guideItemDesc: string;
  useCases: Record<UseCaseId, { label: string; summary: string }>;
  desktopMenu: {
    macTitle: string;
    macDesc: string;
    windowsTitle: string;
    windowsDesc: string;
    downloadButton: string;
  };
  mobileMenu: {
    voiceCleanupLabel: string;
    macAppShort: string;
    windowsAppShort: string;
    downloadButton: string;
  };
  offlineBanner: string;
  footer: {
    brandBlurb: string;
    operatedByPrefix: string;
    operatedByLinkLabel: string;
    operatedByUrl: string;
    colUseCases: string;
    colApps: string;
    guideLinkLabel: string;
    voiceCleanupLinkLabel: string;
    macLinkLabel: string;
    windowsLinkLabel: string;
    extensionLinkLabel: string;
    supportLabel: string;
    sourceCodeLabel: string;
    downloadLinkLabel: string;
    colLanguages: string;
    colLegal: string;
    termsLabel: string;
    privacyLabel: string;
    imprintLabel: string;
    licensesLabel: string;
    copyrightLine: string;
    updatedMetaLine: string;
  };
}

export function getLocaleForRoute(route: AppRouteId): SiteLocale {
  if (route === 'ar') return 'ar';
  if (route === 'de' || route === 'de-noise') return 'de';
  if (route === 'fr') return 'fr';
  if (route === 'ur') return 'ur';
  if (route === 'fa') return 'fa';
  if (route === 'bn') return 'bn';
  if (route === 'ms') return 'ms';
  if (route === 'id') return 'id';
  if (route === 'tr') return 'tr';
  return 'en';
}

export const SITE_CHROME: Record<SiteLocale, SiteChromeContent> = {
  en: {
    locale: 'en',
    dir: 'ltr',
    langCode: 'EN',
    primaryNavAria: 'Primary navigation',
    mobileNavAria: 'Mobile navigation',
    chooseLanguageAria: 'Choose language',
    openMenuAria: 'Open menu',
    closeMenuAria: 'Close menu',
    navStudio: 'Studio',
    navUseCases: 'Use Cases',
    navVoiceCleanup: 'Voice Cleanup',
    navVoiceCleanupRoute: 'voice-cleanup',
    navMacWindows: 'Mac & Windows',
    navSupport: 'Support',
    tryFreeShort: 'Test Video',
    tryFreeLongSuffix: ' Online',
    studioHeaderAction: {
      chooseVideo: 'Choose Video',
      installMobile: 'Install App',
      installDesktop: 'Install Offline App',
      installIos: 'Install iOS',
      iosModalTitle: 'Install on iPhone or iPad',
      iosModalCloseAria: 'Close iOS install instructions',
      iosModalSteps: [
        '1. Tap the Share button in the Safari toolbar.',
        '2. Scroll down and tap Add to Home Screen.',
        '3. Launch keep-voice.com from your home screen to run offline.',
      ],
      iosModalConfirm: 'Got It',
    },
    guideItemTitle: 'Remove Music, Keep Voice Guide',
    guideItemDesc: 'Compare editors like CapCut & cloud upload tools.',
    useCases: {
      'religious-education': {
        label: 'Religious Education',
        summary: 'Clean lectures, youth programs, and private study circle recordings offline.',
      },
      families: {
        label: 'Families & Kids',
        summary: 'Turn loud cartoons, kids stories, and family clips into calm, voice-clear videos.',
      },
      accessibility: {
        label: 'Hearing & Focus',
        summary: 'Reduce sensory overload and make dialogue effortless for hearing-aid and ADHD viewers.',
      },
      creators: {
        label: 'Creators & Events',
        summary: 'Strip venue or licensed music from interviews, event speeches, and 4K footage locally.',
      },
      education: {
        label: 'Education',
        summary: 'Prepare focused classroom clips and student-safe recordings offline on school laptops.',
      },
      'language-transcription': {
        label: 'Study & Transcripts',
        summary: 'Isolate crisp native speech for flashcards, shadowing, subtitles, and private interviews.',
      },
    },
    desktopMenu: {
      macTitle: 'macOS App (.dmg · Silicon & Intel)',
      macDesc: 'Offline batch queue & Max Power mode',
      windowsTitle: 'Windows 10 & 11 App (.exe)',
      windowsDesc: 'Available today · No 500 MB caps',
      downloadButton: 'Download Mac & Windows App',
    },
    mobileMenu: {
      voiceCleanupLabel: 'Voice Cleanup (Noise & Wind)',
      macAppShort: 'Mac App (.dmg)',
      windowsAppShort: 'Windows App (.exe)',
      downloadButton: 'Download Mac & Windows App',
    },
    offlineBanner: 'Offline Mode · Works Without Internet',
    footer: {
      brandBlurb:
        'Remove background music from private videos and confidential conversations without uploading a single byte to the cloud. 100% on-device.',
      operatedByPrefix: 'Built & operated by',
      operatedByLinkLabel: 'AZNA Marketing — Custom Zero-Cloud Web Apps & Platforms ↗',
      operatedByUrl:
        'https://azna-marketing.com/en/custom-web-apps?ref=keep-voice&track=B&source=keepvoice-footer',
      colUseCases: 'Use Cases',
      colApps: 'Apps & Guides',
      guideLinkLabel: 'Remove Music, Keep Voice',
      voiceCleanupLinkLabel: 'Voice Cleanup (Noise & Wind)',
      macLinkLabel: 'macOS Offline App (.dmg)',
      windowsLinkLabel: 'Windows 10 & 11 App (.exe)',
      extensionLinkLabel: 'Browser Extension (Chrome & Firefox)',
      supportLabel: 'Support & Ko-fi',
      sourceCodeLabel: 'Source Code (GitHub)',
      downloadLinkLabel: 'Download Mac & Windows App',
      colLanguages: 'Languages & Support',
      colLegal: 'Legal',
      termsLabel: 'Terms of Use',
      privacyLabel: 'Privacy Policy',
      imprintLabel: 'Imprint / Impressum',
      licensesLabel: 'Open-Source Licenses',
      copyrightLine:
        '© 2026 keep-voice.com (AZNA Marketing) · Safe for private videos · 0 bytes uploaded',
      updatedMetaLine: 'Updated December 2026 · Free & open source (GPL-3.0-or-later)',
    },
  },

  de: {
    locale: 'de',
    dir: 'ltr',
    langCode: 'DE',
    primaryNavAria: 'Hauptnavigation',
    mobileNavAria: 'Mobile Navigation',
    chooseLanguageAria: 'Sprache wählen',
    openMenuAria: 'Menü öffnen',
    closeMenuAria: 'Menü schließen',
    navStudio: 'Studio',
    navUseCases: 'Anwendungen',
    navVoiceCleanup: 'Stimm-Reinigung',
    navVoiceCleanupRoute: 'de-noise',
    navMacWindows: 'Mac & Windows',
    navSupport: 'Unterstützen',
    tryFreeShort: 'Direkt testen',
    tryFreeLongSuffix: '',
    studioHeaderAction: {
      chooseVideo: 'Video wählen',
      installMobile: 'App laden',
      installDesktop: 'Offline-App laden',
      installIos: 'iOS-App',
      iosModalTitle: 'Auf iPhone oder iPad installieren',
      iosModalCloseAria: 'iOS-Installationsanleitung schließen',
      iosModalSteps: [
        '1. Tippen Sie in der Safari-Leiste auf das Teilen-Symbol.',
        '2. Scrollen Sie nach unten und wählen Sie „Zum Home-Bildschirm“.',
        '3. Starten Sie keep-voice.com vom Home-Bildschirm aus für den Offline-Betrieb.',
      ],
      iosModalConfirm: 'Verstanden',
    },
    guideItemTitle: 'Ratgeber: Musik entfernen, Stimme behalten',
    guideItemDesc: 'Vergleich mit Schnittprogrammen und Cloud-Diensten.',
    useCases: {
      'religious-education': {
        label: 'Vorträge & Unterricht',
        summary: 'Vorträge, Bildungsreihen und vertrauliche Aufnahmen lokal ohne Musik speichern.',
      },
      families: {
        label: 'Familie & Kinder',
        summary: 'Ruhigere Kinder- und Familienvideos mit klaren Stimmen – komplett ohne Upload.',
      },
      accessibility: {
        label: 'Hören & Fokus',
        summary: 'Klare Sprache ohne ablenkende Musik für Hörgeräte, Senioren und Fokus.',
      },
      creators: {
        label: 'Creator & Events',
        summary: 'Hintergrundmusik aus Interviews, Hochzeitsreden und 4K-Aufnahmen lokal entfernen.',
      },
      education: {
        label: 'Schule & Lehre',
        summary: 'Lernvideos direkt auf dem Schullaptop ohne Datei-Upload und ohne Konto vorbereiten.',
      },
      'language-transcription': {
        label: 'Sprachen & Transkripte',
        summary: 'Saubere Sprache für Hörverständnis, Karteikarten und genaue Transkriptionen.',
      },
    },
    desktopMenu: {
      macTitle: 'macOS-App (.dmg · Apple Silicon & Intel)',
      macDesc: 'Offline-Warteschlange & Maximalleistung',
      windowsTitle: 'Windows-10/11-App (.exe)',
      windowsDesc: 'Sofort verfügbar · Ohne 500-MB-Limit',
      downloadButton: 'Mac- & Windows-App laden',
    },
    mobileMenu: {
      voiceCleanupLabel: 'Hintergrundgeräusche & Wind entfernen',
      macAppShort: 'Mac-App (.dmg)',
      windowsAppShort: 'Windows-App (.exe)',
      downloadButton: 'Mac- & Windows-App laden',
    },
    offlineBanner: 'Offline-Modus · Funktioniert ohne Internet',
    footer: {
      brandBlurb:
        'Entfernen Sie Hintergrundmusik und konstante Störgeräusche aus privaten Videos und vertraulichen Gesprächen – 100 % lokal auf Ihrem Gerät, ohne Cloud-Upload.',
      operatedByPrefix: 'Entwickelt & betrieben von',
      operatedByLinkLabel: 'AZNA Marketing – Browser-Web-Apps & Plattformen ↗',
      operatedByUrl:
        'https://azna-marketing.com/individuelle-web-apps?ref=keep-voice&track=B&source=keepvoice-footer-de',
      colUseCases: 'Anwendungen',
      colApps: 'Apps & Ratgeber',
      guideLinkLabel: 'Musik entfernen, Stimme behalten',
      voiceCleanupLinkLabel: 'Hintergrundgeräusche entfernen',
      macLinkLabel: 'macOS Offline-App (.dmg)',
      windowsLinkLabel: 'Windows-10/11-App (.exe)',
      extensionLinkLabel: 'Browser-Erweiterung (Chrome & Firefox)',
      supportLabel: 'Unterstützen (Ko-fi)',
      sourceCodeLabel: 'Quellcode (GitHub)',
      downloadLinkLabel: 'Mac- & Windows-App laden',
      colLanguages: 'Sprachen & Support',
      colLegal: 'Rechtliches',
      termsLabel: 'Nutzungsbedingungen',
      privacyLabel: 'Datenschutzerklärung',
      imprintLabel: 'Impressum (§ 5 DDG)',
      licensesLabel: 'Open-Source-Lizenzen',
      copyrightLine:
        '© 2026 keep-voice.com (AZNA Marketing) · Sicher für private Videos · 0 Bytes Upload',
      updatedMetaLine: 'Stand: Dezember 2026 · Kostenlos & Open Source (GPL-3.0-or-later)',
    },
  },

  ar: {
    locale: 'ar',
    dir: 'rtl',
    langCode: 'AR',
    primaryNavAria: 'التنقل الرئيسي',
    mobileNavAria: 'قائمة الجوال',
    chooseLanguageAria: 'اختر اللغة',
    openMenuAria: 'فتح القائمة',
    closeMenuAria: 'إغلاق القائمة',
    navStudio: 'الاستوديو',
    navUseCases: 'الاستخدامات',
    navVoiceCleanup: 'تنقية الصوت',
    navVoiceCleanupRoute: 'voice-cleanup',
    navMacWindows: 'ماك وويندوز',
    navSupport: 'الدعم',
    tryFreeShort: 'جرّب الآن',
    tryFreeLongSuffix: '',
    studioHeaderAction: {
      chooseVideo: 'اختر فيديو',
      installMobile: 'تثبيت',
      installDesktop: 'تثبيت كتطبيق أوفلاين',
      installIos: 'تثبيت iOS',
      iosModalTitle: 'التثبيت على iPhone أو iPad',
      iosModalCloseAria: 'إغلاق تعليمات التثبيت على iOS',
      iosModalSteps: [
        '1. اضغط على زر المشاركة في شريط Safari.',
        '2. مرّر للأسفل واختر «إضافة إلى الشاشة الرئيسية».',
        '3. افتح keep-voice.com من شاشتك الرئيسية للعمل بدون إنترنت.',
      ],
      iosModalConfirm: 'فهمت',
    },
    guideItemTitle: 'دليل إزالة الموسيقى مع بقاء الصوت',
    guideItemDesc: 'مقارنة مع برامج المونتاج والمواقع السحابية.',
    useCases: {
      'religious-education': {
        label: 'الدروس والمحاضرات',
        summary: 'تنظيف المحاضرات والدروس الخاصة محلياً بدون رفع أي ملف.',
      },
      families: {
        label: 'العائلات والأطفال',
        summary: 'فيديوهات هادئة للأطفال والعائلة مع الحفاظ على وضوح الأصوات.',
      },
      accessibility: {
        label: 'السمع والتركيز',
        summary: 'توضيح الكلام بدون موسيقى مشتتة لمستخدمي السماعات وضعف التركيز.',
      },
      creators: {
        label: 'صنّاع المحتوى والفعاليات',
        summary: 'إزالة موسيقى القاعات من المقابلات واللقطات بدقة 4K محلياً.',
      },
      education: {
        label: 'التعليم والمدارس',
        summary: 'تجهيز مقاطع دراسية آمنة وواضحة على أجهزة المدرسة بدون حساب.',
      },
      'language-transcription': {
        label: 'تعلّم اللغات والتفريغ',
        summary: 'عزل النطق الطبيعي للبطاقات التعليمية وتفريغ المقابلات بدقة.',
      },
    },
    desktopMenu: {
      macTitle: 'برنامج ماك (.dmg · Apple Silicon وIntel)',
      macDesc: 'تنظيف مجلدات كاملة بدون إنترنت',
      windowsTitle: 'برنامج ويندوز 10 و11 (.exe)',
      windowsDesc: 'متاح اليوم · بدون حد 500 MB',
      downloadButton: 'تحميل برنامج ماك وويندوز',
    },
    mobileMenu: {
      voiceCleanupLabel: 'تنقية الصوت (الضوضاء والرياح)',
      macAppShort: 'برنامج ماك (.dmg)',
      windowsAppShort: 'برنامج ويندوز (.exe)',
      downloadButton: 'تحميل برنامج ماك وويندوز',
    },
    offlineBanner: 'وضع بدون إنترنت · يعمل محلياً بالكامل',
    footer: {
      brandBlurb:
        'احذف الموسيقى الخلفية والضوضاء الثابتة من فيديوهاتك الخاصة ومحادثاتك السرية بدون رفع بايت واحد إلى الإنترنت. يعمل 100% على جهازك.',
      operatedByPrefix: 'تطوير وتشغيل',
      operatedByLinkLabel: 'AZNA Marketing — تطبيقات ومنصات ويب مخصّصة ↗',
      operatedByUrl:
        'https://azna-marketing.com/ar/custom-platforms?ref=keep-voice&track=B&source=keepvoice-footer-ar',
      colUseCases: 'الاستخدامات',
      colApps: 'البرامج والأدلة',
      guideLinkLabel: 'دليل إزالة الموسيقى وبقاء الصوت',
      voiceCleanupLinkLabel: 'تنقية الصوت (الضوضاء والرياح)',
      macLinkLabel: 'برنامج ماك بدون إنترنت (.dmg)',
      windowsLinkLabel: 'برنامج ويندوز 10 و11 (.exe)',
      extensionLinkLabel: 'إضافة المتصفح (Chrome وFirefox)',
      supportLabel: 'ادعم المشروع (Ko-fi)',
      sourceCodeLabel: 'الكود المصدري (GitHub)',
      downloadLinkLabel: 'تحميل برنامج ماك وويندوز',
      colLanguages: 'اللغات والدعم',
      colLegal: 'البيانات القانونية',
      termsLabel: 'شروط الاستخدام',
      privacyLabel: 'سياسة الخصوصية',
      imprintLabel: 'البيانات القانونية (Imprint)',
      licensesLabel: 'تراخيص المصادر المفتوحة',
      copyrightLine:
        '© 2026 keep-voice.com (AZNA Marketing) · آمن للفيديوهات الخاصة · 0 بايت مرفوع',
      updatedMetaLine: 'آخر تحديث: ديسمبر 2026 · مجاني ومفتوح المصدر (GPL-3.0-or-later)',
    },
  },

  fr: {
    locale: 'fr',
    dir: 'ltr',
    langCode: 'FR',
    primaryNavAria: 'Navigation principale',
    mobileNavAria: 'Navigation mobile',
    chooseLanguageAria: 'Choisir la langue',
    openMenuAria: 'Ouvrir le menu',
    closeMenuAria: 'Fermer le menu',
    navStudio: 'Studio',
    navUseCases: 'Usages',
    navVoiceCleanup: 'Nettoyage vocal',
    navVoiceCleanupRoute: 'voice-cleanup',
    navMacWindows: 'Mac & Windows',
    navSupport: 'Soutenir',
    tryFreeShort: 'Tester',
    tryFreeLongSuffix: ' une vidéo',
    studioHeaderAction: {
      chooseVideo: 'Choisir une vidéo',
      installMobile: 'Installer',
      installDesktop: 'Installer l’app hors ligne',
      installIos: 'Installer iOS',
      iosModalTitle: 'Installer sur iPhone ou iPad',
      iosModalCloseAria: 'Fermer les instructions iOS',
      iosModalSteps: [
        '1. Touchez le bouton Partager dans la barre Safari.',
        '2. Faites défiler et touchez « Sur l’écran d’accueil ».',
        '3. Lancez keep-voice.com depuis votre écran d’accueil pour l’utiliser hors ligne.',
      ],
      iosModalConfirm: 'Compris',
    },
    guideItemTitle: 'Guide : retirer la musique, garder la voix',
    guideItemDesc: 'Comparatif avec les logiciels de montage et outils cloud.',
    useCases: {
      'religious-education': {
        label: 'Conférences & cours',
        summary: 'Nettoyez conférences et enregistrements privés hors ligne sans aucun envoi.',
      },
      families: {
        label: 'Familles & enfants',
        summary: 'Des dessins animés et vidéos de famille plus calmes, voix claires conservées.',
      },
      accessibility: {
        label: 'Audition & focus',
        summary: 'Des dialogues limpides sans musique distrayante pour appareils auditifs et TDAH.',
      },
      creators: {
        label: 'Créateurs & événements',
        summary: 'Retirez la musique de salle sur interviews et vidéos 4K localement.',
      },
      education: {
        label: 'Enseignement',
        summary: 'Préparez vos vidéos de cours en classe hors ligne, sans compte ni cloud.',
      },
      'language-transcription': {
        label: 'Langues & transcriptions',
        summary: 'Isolez une parole nette pour l’apprentissage et des transcriptions fiables.',
      },
    },
    desktopMenu: {
      macTitle: 'App macOS (.dmg · Apple Silicon & Intel)',
      macDesc: 'File d’attente par dossier & puissance maximale',
      windowsTitle: 'App Windows 10 & 11 (.exe)',
      windowsDesc: 'Disponible aujourd’hui · Sans limite 500 Mo',
      downloadButton: 'Télécharger l’app Mac & Windows',
    },
    mobileMenu: {
      voiceCleanupLabel: 'Nettoyage vocal (Bruit & vent)',
      macAppShort: 'App Mac (.dmg)',
      windowsAppShort: 'App Windows (.exe)',
      downloadButton: 'Télécharger l’app Mac & Windows',
    },
    offlineBanner: 'Mode hors ligne · Fonctionne sans Internet',
    footer: {
      brandBlurb:
        'Supprimez la musique de fond et les bruits constants de vos vidéos privées et échanges confidentiels sans jamais envoyer un octet vers le cloud. 100 % local.',
      operatedByPrefix: 'Conçu et exploité par',
      operatedByLinkLabel:
        'AZNA Marketing — Applications et plateformes web sur mesure sans cloud ↗',
      operatedByUrl:
        'https://azna-marketing.com/en/custom-web-apps?ref=keep-voice&track=B&source=keepvoice-footer',
      colUseCases: 'Usages',
      colApps: 'Apps & guides',
      guideLinkLabel: 'Retirer la musique, garder la voix',
      voiceCleanupLinkLabel: 'Nettoyage vocal (Bruit & vent)',
      macLinkLabel: 'App hors ligne macOS (.dmg)',
      windowsLinkLabel: 'App Windows 10 & 11 (.exe)',
      extensionLinkLabel: 'Extension navigateur (Chrome & Firefox)',
      supportLabel: 'Soutenir (Ko-fi)',
      sourceCodeLabel: 'Code source (GitHub)',
      downloadLinkLabel: 'Télécharger l’app Mac & Windows',
      colLanguages: 'Langues & support',
      colLegal: 'Mentions légales',
      termsLabel: 'Conditions d’utilisation',
      privacyLabel: 'Politique de confidentialité',
      imprintLabel: 'Mentions légales (Imprint)',
      licensesLabel: 'Licences open source',
      copyrightLine:
        '© 2026 keep-voice.com (AZNA Marketing) · Sûr pour vos vidéos privées · 0 octet envoyé',
      updatedMetaLine: 'Mis à jour en décembre 2026 · Gratuit & open source (GPL-3.0-or-later)',
    },
  },

  ur: {
    locale: 'ur',
    dir: 'rtl',
    langCode: 'UR',
    primaryNavAria: 'بنیادی نیویگیشن',
    mobileNavAria: 'موبائل نیویگیشن',
    chooseLanguageAria: 'زبان منتخب کریں',
    openMenuAria: 'مینو کھولیں',
    closeMenuAria: 'مینو بند کریں',
    navStudio: 'اسٹوڈیو',
    navUseCases: 'استعمال کے مواقع',
    navVoiceCleanup: 'آواز کی صفائی',
    navVoiceCleanupRoute: 'voice-cleanup',
    navMacWindows: 'Mac اور Windows',
    navSupport: 'معاونت',
    tryFreeShort: 'ابھی آزمائیں',
    tryFreeLongSuffix: '',
    studioHeaderAction: {
      chooseVideo: 'ویڈیو منتخب کریں',
      installMobile: 'انسٹال کریں',
      installDesktop: 'آف لائن ایپ انسٹال کریں',
      installIos: 'iOS انسٹال',
      iosModalTitle: 'iPhone یا iPad پر انسٹال کریں',
      iosModalCloseAria: 'iOS انسٹال ہدایات بند کریں',
      iosModalSteps: [
        '1۔ Safari بار میں Share بٹن پر ٹیپ کریں۔',
        '2۔ نیچے اسکرول کر کے Add to Home Screen پر ٹیپ کریں۔',
        '3۔ آف لائن چلانے کے لیے ہوم اسکرین سے keep-voice.com کھولیں۔',
      ],
      iosModalConfirm: 'سمجھ گیا',
    },
    guideItemTitle: 'موسیقی ہٹائیں، آواز رکھیں گائیڈ',
    guideItemDesc: 'CapCut جیسے ایڈیٹرز اور کلاؤڈ اپ لوڈ ٹولز کا موازنہ کریں۔',
    useCases: {
      'religious-education': {
        label: 'دینی تعلیم',
        summary: 'لیکچرز، نوجوانوں کے پروگراموں اور نجی مطالعاتی حلقے کی ریکارڈنگز کو آف لائن صاف کریں۔',
      },
      families: {
        label: 'خاندان اور بچے',
        summary: 'شور والے کارٹونز، بچوں کی کہانیوں اور خاندانی کلپس کو پُرسکون اور صاف آواز والی ویڈیوز میں بدلیں۔',
      },
      accessibility: {
        label: 'سماعت اور توجہ',
        summary: 'سماعتی آلات استعمال کرنے والوں اور ADHD ناظرین کے لیے حسّی بوجھ کم کریں اور مکالمے کو آسان بنائیں۔',
      },
      creators: {
        label: 'تخلیق کار اور تقریبات',
        summary: 'انٹرویوز، تقریبات کی تقاریر اور 4K فوٹیج سے مقام کی یا لائسنس یافتہ موسیقی مقامی طور پر ہٹائیں۔',
      },
      education: {
        label: 'تعلیم',
        summary: 'اسکول کے لیپ ٹاپس پر توجہ مرکوز رکھنے والے کلاس روم کلپس اور طلبہ کے لیے محفوظ ریکارڈنگز آف لائن تیار کریں۔',
      },
      'language-transcription': {
        label: 'مطالعہ اور ٹرانسکرپٹس',
        summary: 'فلیش کارڈز، شیڈوئنگ، سب ٹائٹلز اور نجی انٹرویوز کے لیے مادری زبان کی صاف گفتگو الگ کریں۔',
      },
    },
    desktopMenu: {
      macTitle: 'macOS ایپ (.dmg · Silicon اور Intel)',
      macDesc: 'آف لائن بیچ قطار اور Max Power موڈ (انگریزی ایپ)',
      windowsTitle: 'Windows 10 اور 11 ایپ (.exe)',
      windowsDesc: 'آج دستیاب · براؤزر کی کوئی حد نہیں (انگریزی ایپ)',
      downloadButton: 'Mac اور Windows ایپ ڈاؤن لوڈ کریں (انگریزی)',
    },
    mobileMenu: {
      voiceCleanupLabel: 'آواز کی صفائی (شور اور ہوا)',
      macAppShort: 'Mac ایپ (.dmg)',
      windowsAppShort: 'Windows ایپ (.exe)',
      downloadButton: 'Mac اور Windows ایپ ڈاؤن لوڈ کریں (انگریزی)',
    },
    offlineBanner: 'آف لائن موڈ · انٹرنیٹ کے بغیر چلتا ہے',
    footer: {
      brandBlurb:
        'نجی ویڈیوز اور رازدارانہ گفتگو سے پس منظر کی موسیقی ہٹائیں، کلاؤڈ پر ایک بائٹ بھی اپ لوڈ کیے بغیر۔ 100% آپ کے آلے پر۔',
      operatedByPrefix: 'تیاری اور انتظام',
      operatedByLinkLabel: 'AZNA Marketing — مخصوص زیرو کلاؤڈ ویب ایپس اور پلیٹ فارمز ↗',
      operatedByUrl:
        'https://azna-marketing.com/en/custom-web-apps?ref=keep-voice&track=B&source=keepvoice-footer',
      colUseCases: 'استعمال کے مواقع',
      colApps: 'ایپس اور گائیڈز',
      guideLinkLabel: 'موسیقی ہٹائیں، آواز رکھیں',
      voiceCleanupLinkLabel: 'آواز کی صفائی (شور اور ہوا)',
      macLinkLabel: 'macOS آف لائن ایپ (.dmg · انگریزی)',
      windowsLinkLabel: 'Windows 10 اور 11 ایپ (.exe · انگریزی)',
      extensionLinkLabel: 'براؤزر ایکسٹینشن (Chrome اور Firefox)',
      supportLabel: 'معاونت اور Ko-fi',
      sourceCodeLabel: 'سورس کوڈ (GitHub)',
      downloadLinkLabel: 'Mac اور Windows ایپ ڈاؤن لوڈ کریں (انگریزی)',
      colLanguages: 'زبانیں اور معاونت',
      colLegal: 'قانونی',
      termsLabel: 'شرائطِ استعمال',
      privacyLabel: 'پرائیویسی پالیسی',
      imprintLabel: 'Imprint / Impressum',
      licensesLabel: 'اوپن سورس لائسنسز',
      copyrightLine: '© 2026 keep-voice.com (AZNA Marketing) · نجی ویڈیوز کے لیے محفوظ · 0 بائٹس اپ لوڈ',
      updatedMetaLine: 'دسمبر 2026 کو اپ ڈیٹ کیا گیا · مفت اور اوپن سورس (GPL-3.0-or-later)',
    },
  },

  fa: {
    locale: 'fa',
    dir: 'rtl',
    langCode: 'FA',
    primaryNavAria: 'ناوبری اصلی',
    mobileNavAria: 'ناوبری موبایل',
    chooseLanguageAria: 'انتخاب زبان',
    openMenuAria: 'باز کردن منو',
    closeMenuAria: 'بستن منو',
    navStudio: 'استودیو',
    navUseCases: 'کاربردها',
    navVoiceCleanup: 'پاک‌سازی صدا',
    navVoiceCleanupRoute: 'voice-cleanup',
    navMacWindows: 'Mac و Windows',
    navSupport: 'پشتیبانی',
    tryFreeShort: 'اکنون امتحان کنید',
    tryFreeLongSuffix: '',
    studioHeaderAction: {
      chooseVideo: 'انتخاب ویدیو',
      installMobile: 'نصب برنامه',
      installDesktop: 'نصب برنامه آفلاین',
      installIos: 'نصب iOS',
      iosModalTitle: 'نصب روی iPhone یا iPad',
      iosModalCloseAria: 'بستن راهنمای نصب iOS',
      iosModalSteps: [
        '۱. روی دکمه Share در نوار Safari بزنید.',
        '۲. به پایین بروید و Add to Home Screen را انتخاب کنید.',
        '۳. برای اجرای آفلاین، keep-voice.com را از صفحه اصلی باز کنید.',
      ],
      iosModalConfirm: 'متوجه شدم',
    },
    guideItemTitle: 'راهنمای حذف موسیقی، حفظ صدا',
    guideItemDesc: 'ویرایشگرهایی مانند CapCut و ابزارهای آپلود ابری را مقایسه کنید.',
    useCases: {
      'religious-education': {
        label: 'آموزش دینی',
        summary: 'سخنرانی‌ها، برنامه‌های جوانان و ضبط‌های حلقه‌های مطالعه خصوصی را به‌صورت آفلاین پاک‌سازی کنید.',
      },
      families: {
        label: 'خانواده و کودکان',
        summary: 'کارتون‌های پرسروصدا، قصه‌های کودکان و کلیپ‌های خانوادگی را به ویدیوهایی آرام با صدای شفاف تبدیل کنید.',
      },
      accessibility: {
        label: 'شنوایی و تمرکز',
        summary: 'فشار حسی را کاهش دهید و گفتگوها را برای کاربران سمعک و بینندگان ADHD آسان‌تر کنید.',
      },
      creators: {
        label: 'تولیدکنندگان و رویدادها',
        summary: 'موسیقی محل یا موسیقی دارای مجوز را از مصاحبه‌ها، سخنرانی‌های رویداد و تصاویر 4K به‌صورت محلی حذف کنید.',
      },
      education: {
        label: 'آموزش',
        summary: 'کلیپ‌های متمرکز کلاسی و ضبط‌های امن برای دانش‌آموزان را به‌صورت آفلاین روی لپ‌تاپ‌های مدرسه آماده کنید.',
      },
      'language-transcription': {
        label: 'مطالعه و رونوشت‌ها',
        summary: 'گفتار شفاف زبان‌آموزان بومی را برای فلش‌کارت، شدوینگ، زیرنویس و مصاحبه‌های خصوصی جدا کنید.',
      },
    },
    desktopMenu: {
      macTitle: 'برنامه macOS (.dmg · Silicon و Intel)',
      macDesc: 'صف دسته‌ای آفلاین و حالت Max Power (برنامه انگلیسی)',
      windowsTitle: 'برنامه Windows 10 و 11 (.exe)',
      windowsDesc: 'هم‌اکنون در دسترس · بدون محدودیت مرورگر (برنامه انگلیسی)',
      downloadButton: 'دانلود برنامه Mac و Windows (انگلیسی)',
    },
    mobileMenu: {
      voiceCleanupLabel: 'پاک‌سازی صدا (نویز و باد)',
      macAppShort: 'برنامه Mac (.dmg)',
      windowsAppShort: 'برنامه Windows (.exe)',
      downloadButton: 'دانلود برنامه Mac و Windows (انگلیسی)',
    },
    offlineBanner: 'حالت آفلاین · بدون نیاز به اینترنت',
    footer: {
      brandBlurb:
        'موسیقی پس‌زمینه را از ویدیوهای خصوصی و گفتگوهای محرمانه حذف کنید، بدون آپلود حتی یک بایت به فضای ابری. ۱۰۰٪ روی دستگاه شما.',
      operatedByPrefix: 'طراحی و اجرا توسط',
      operatedByLinkLabel: 'AZNA Marketing — وب‌اپلیکیشن‌ها و پلتفرم‌های سفارشی بدون ابر ↗',
      operatedByUrl:
        'https://azna-marketing.com/en/custom-web-apps?ref=keep-voice&track=B&source=keepvoice-footer',
      colUseCases: 'کاربردها',
      colApps: 'برنامه‌ها و راهنماها',
      guideLinkLabel: 'حذف موسیقی، حفظ صدا',
      voiceCleanupLinkLabel: 'پاک‌سازی صدا (نویز و باد)',
      macLinkLabel: 'برنامه آفلاین macOS (.dmg · انگلیسی)',
      windowsLinkLabel: 'برنامه Windows 10 و 11 (.exe · انگلیسی)',
      extensionLinkLabel: 'افزونه مرورگر (Chrome و Firefox)',
      supportLabel: 'پشتیبانی و Ko-fi',
      sourceCodeLabel: 'کد منبع (GitHub)',
      downloadLinkLabel: 'دانلود برنامه Mac و Windows (انگلیسی)',
      colLanguages: 'زبان‌ها و پشتیبانی',
      colLegal: 'حقوقی',
      termsLabel: 'شرایط استفاده',
      privacyLabel: 'سیاست حریم خصوصی',
      imprintLabel: 'Imprint / Impressum',
      licensesLabel: 'مجوزهای متن‌باز',
      copyrightLine: '© 2026 keep-voice.com (AZNA Marketing) · امن برای ویدیوهای خصوصی · ۰ بایت آپلود شد',
      updatedMetaLine: 'به‌روزرسانی دسامبر 2026 · رایگان و متن‌باز (GPL-3.0-or-later)',
    },
  },

  bn: {
    locale: 'bn',
    dir: 'ltr',
    langCode: 'BN',
    primaryNavAria: 'প্রধান নেভিগেশন',
    mobileNavAria: 'মোবাইল নেভিগেশন',
    chooseLanguageAria: 'ভাষা বেছে নিন',
    openMenuAria: 'মেনু খুলুন',
    closeMenuAria: 'মেনু বন্ধ করুন',
    navStudio: 'স্টুডিও',
    navUseCases: 'ব্যবহারের ক্ষেত্র',
    navVoiceCleanup: 'ভয়েস ক্লিনআপ',
    navVoiceCleanupRoute: 'voice-cleanup',
    navMacWindows: 'Mac ও Windows',
    navSupport: 'সহায়তা',
    tryFreeShort: 'এখনই পরীক্ষা করুন',
    tryFreeLongSuffix: '',
    studioHeaderAction: {
      chooseVideo: 'ভিডিও বাছুন',
      installMobile: 'অ্যাপ নিন',
      installDesktop: 'অফলাইন অ্যাপ ইনস্টল',
      installIos: 'iOS ইনস্টল',
      iosModalTitle: 'iPhone বা iPad-এ ইনস্টল করুন',
      iosModalCloseAria: 'iOS ইনস্টল নির্দেশাবলি বন্ধ করুন',
      iosModalSteps: [
        '১. Safari টুলবারে Share বোতামে ট্যাপ করুন।',
        '২. নিচে স্ক্রল করে Add to Home Screen-এ ট্যাপ করুন।',
        '৩. অফলাইনে চালাতে হোম স্ক্রিন থেকে keep-voice.com খুলুন।',
      ],
      iosModalConfirm: 'বুঝেছি',
    },
    guideItemTitle: 'মিউজিক সরান, ভয়েস রাখুন গাইড',
    guideItemDesc: 'CapCut-এর মতো এডিটর এবং ক্লাউড আপলোড টুলের সঙ্গে তুলনা করুন।',
    useCases: {
      'religious-education': {
        label: 'ধর্মীয় শিক্ষা',
        summary: 'লেকচার, তরুণদের কর্মসূচি এবং ব্যক্তিগত অধ্যয়ন চক্রের রেকর্ডিং অফলাইনে পরিষ্কার করুন।',
      },
      families: {
        label: 'পরিবার ও শিশু',
        summary: 'উচ্চ শব্দের কার্টুন, শিশুদের গল্প এবং পারিবারিক ক্লিপকে শান্ত, স্পষ্ট কণ্ঠের ভিডিওতে রূপান্তর করুন।',
      },
      accessibility: {
        label: 'শ্রবণ ও মনোযোগ',
        summary: 'শ্রবণযন্ত্র ব্যবহারকারী ও ADHD দর্শকদের জন্য ইন্দ্রিয়ের চাপ কমান এবং সংলাপ সহজে বোধগম্য করুন।',
      },
      creators: {
        label: 'ক্রিয়েটর ও ইভেন্ট',
        summary: 'সাক্ষাৎকার, ইভেন্টের বক্তৃতা এবং 4K ফুটেজ থেকে ভেন্যুর বা লাইসেন্সকৃত মিউজিক লোকালি সরিয়ে ফেলুন।',
      },
      education: {
        label: 'শিক্ষা',
        summary: 'স্কুলের ল্যাপটপে অফলাইনে মনোযোগী ক্লাসরুম ক্লিপ ও শিক্ষার্থীদের জন্য নিরাপদ রেকর্ডিং প্রস্তুত করুন।',
      },
      'language-transcription': {
        label: 'অধ্যয়ন ও ট্রান্সক্রিপ্ট',
        summary: 'ফ্ল্যাশকার্ড, শ্যাডোইং, সাবটাইটেল এবং ব্যক্তিগত সাক্ষাৎকারের জন্য মাতৃভাষীর স্পষ্ট বক্তব্য আলাদা করুন।',
      },
    },
    desktopMenu: {
      macTitle: 'macOS অ্যাপ (.dmg · Silicon ও Intel)',
      macDesc: 'অফলাইন ব্যাচ কিউ ও Max Power মোড (ইংরেজি অ্যাপ)',
      windowsTitle: 'Windows 10 ও 11 অ্যাপ (.exe)',
      windowsDesc: 'আজই উপলব্ধ · ব্রাউজারের কোনো সীমা নেই (ইংরেজি অ্যাপ)',
      downloadButton: 'Mac ও Windows অ্যাপ ডাউনলোড করুন (ইংরেজি)',
    },
    mobileMenu: {
      voiceCleanupLabel: 'ভয়েস ক্লিনআপ (নয়েজ ও বাতাস)',
      macAppShort: 'Mac অ্যাপ (.dmg)',
      windowsAppShort: 'Windows অ্যাপ (.exe)',
      downloadButton: 'Mac ও Windows অ্যাপ ডাউনলোড করুন (ইংরেজি)',
    },
    offlineBanner: 'অফলাইন মোড · ইন্টারনেট ছাড়াই কাজ করে',
    footer: {
      brandBlurb:
        'ক্লাউডে একটি বাইটও আপলোড না করেই ব্যক্তিগত ভিডিও ও গোপনীয় কথোপকথন থেকে ব্যাকগ্রাউন্ড মিউজিক সরান। ১০০% ডিভাইসে।',
      operatedByPrefix: 'নির্মাণ ও পরিচালনায়',
      operatedByLinkLabel: 'AZNA Marketing — কাস্টম জিরো-ক্লাউড ওয়েব অ্যাপ ও প্ল্যাটফর্ম ↗',
      operatedByUrl:
        'https://azna-marketing.com/en/custom-web-apps?ref=keep-voice&track=B&source=keepvoice-footer',
      colUseCases: 'ব্যবহারের ক্ষেত্র',
      colApps: 'অ্যাপ ও গাইড',
      guideLinkLabel: 'মিউজিক সরান, ভয়েস রাখুন',
      voiceCleanupLinkLabel: 'ভয়েস ক্লিনআপ (নয়েজ ও বাতাস)',
      macLinkLabel: 'macOS অফলাইন অ্যাপ (.dmg · ইংরেজি)',
      windowsLinkLabel: 'Windows 10 ও 11 অ্যাপ (.exe · ইংরেজি)',
      extensionLinkLabel: 'ব্রাউজার এক্সটেনশন (Chrome ও Firefox)',
      supportLabel: 'সহায়তা ও Ko-fi',
      sourceCodeLabel: 'সোর্স কোড (GitHub)',
      downloadLinkLabel: 'Mac ও Windows অ্যাপ ডাউনলোড করুন (ইংরেজি)',
      colLanguages: 'ভাষা ও সহায়তা',
      colLegal: 'আইনি',
      termsLabel: 'ব্যবহারের শর্তাবলি',
      privacyLabel: 'গোপনীয়তা নীতি',
      imprintLabel: 'Imprint / Impressum',
      licensesLabel: 'ওপেন-সোর্স লাইসেন্স',
      copyrightLine: '© 2026 keep-voice.com (AZNA Marketing) · ব্যক্তিগত ভিডিওর জন্য নিরাপদ · ০ বাইট আপলোড হয়েছে',
      updatedMetaLine: 'ডিসেম্বর 2026-এ হালনাগাদ · বিনামূল্যে ও ওপেন সোর্স (GPL-3.0-or-later)',
    },
  },

  ms: {
    locale: 'ms',
    dir: 'ltr',
    langCode: 'MS',
    primaryNavAria: 'Navigasi utama',
    mobileNavAria: 'Navigasi mudah alih',
    chooseLanguageAria: 'Pilih bahasa',
    openMenuAria: 'Buka menu',
    closeMenuAria: 'Tutup menu',
    navStudio: 'Studio',
    navUseCases: 'Kegunaan',
    navVoiceCleanup: 'Pembersihan Suara',
    navVoiceCleanupRoute: 'voice-cleanup',
    navMacWindows: 'Mac & Windows',
    navSupport: 'Sokongan',
    tryFreeShort: 'Cuba Sekarang',
    tryFreeLongSuffix: '',
    studioHeaderAction: {
      chooseVideo: 'Pilih Video',
      installMobile: 'Pasang Apl',
      installDesktop: 'Pasang Apl Luar Talian',
      installIos: 'Pasang iOS',
      iosModalTitle: 'Pasang pada iPhone atau iPad',
      iosModalCloseAria: 'Tutup arahan pemasangan iOS',
      iosModalSteps: [
        '1. Ketik butang Kongsi dalam bar alat Safari.',
        '2. Tatal ke bawah dan ketik Tambah ke Skrin Utama.',
        '3. Lancarkan keep-voice.com dari skrin utama anda untuk dijalankan secara luar talian.',
      ],
      iosModalConfirm: 'Faham',
    },
    guideItemTitle: 'Panduan Buang Muzik, Kekalkan Suara',
    guideItemDesc: 'Bandingkan editor seperti CapCut dan alat muat naik awan.',
    useCases: {
      'religious-education': {
        label: 'Pendidikan Agama',
        summary: 'Bersihkan kuliah, program belia, dan rakaman halaqah belajar peribadi secara luar talian.',
      },
      families: {
        label: 'Keluarga & Kanak-kanak',
        summary: 'Tukar kartun yang bising, cerita kanak-kanak, dan klip keluarga kepada video yang tenang dengan suara jelas.',
      },
      accessibility: {
        label: 'Pendengaran & Fokus',
        summary: 'Kurangkan beban deria dan permudahkan dialog untuk pengguna alat bantu pendengaran dan penonton ADHD.',
      },
      creators: {
        label: 'Pencipta & Acara',
        summary: 'Buang muzik tempat atau muzik berlesen daripada temu bual, ucapan acara, dan rakaman 4K secara setempat.',
      },
      education: {
        label: 'Pendidikan',
        summary: 'Sediakan klip bilik darjah yang fokus dan rakaman selamat untuk pelajar secara luar talian pada komputer riba sekolah.',
      },
      'language-transcription': {
        label: 'Belajar & Transkrip',
        summary: 'Asingkan pertuturan penutur asli yang jelas untuk kad imbas, shadowing, sari kata, dan temu bual peribadi.',
      },
    },
    desktopMenu: {
      macTitle: 'Aplikasi macOS (.dmg · Silicon & Intel)',
      macDesc: 'Baris gilir kelompok luar talian & mod Max Power',
      windowsTitle: 'Aplikasi Windows 10 & 11 (.exe)',
      windowsDesc: 'Tersedia hari ini · Tiada had pelayar',
      downloadButton: 'Muat Turun Aplikasi Mac & Windows',
    },
    mobileMenu: {
      voiceCleanupLabel: 'Pembersihan Suara (Hingar & Angin)',
      macAppShort: 'Aplikasi Mac (.dmg)',
      windowsAppShort: 'Aplikasi Windows (.exe)',
      downloadButton: 'Muat Turun Aplikasi Mac & Windows',
    },
    offlineBanner: 'Mod Luar Talian · Berfungsi Tanpa Internet',
    footer: {
      brandBlurb:
        'Buang muzik latar daripada video peribadi dan perbualan sulit tanpa memuat naik satu bait pun ke awan. 100% pada peranti.',
      operatedByPrefix: 'Dibina & dikendalikan oleh',
      operatedByLinkLabel: 'AZNA Marketing — Aplikasi & Platform Web Tersuai Tanpa Awan ↗',
      operatedByUrl:
        'https://azna-marketing.com/en/custom-web-apps?ref=keep-voice&track=B&source=keepvoice-footer',
      colUseCases: 'Kegunaan',
      colApps: 'Aplikasi & Panduan',
      guideLinkLabel: 'Buang Muzik, Kekalkan Suara',
      voiceCleanupLinkLabel: 'Pembersihan Suara (Hingar & Angin)',
      macLinkLabel: 'Aplikasi Luar Talian macOS (.dmg)',
      windowsLinkLabel: 'Aplikasi Windows 10 & 11 (.exe)',
      extensionLinkLabel: 'Sambungan Pelayar (Chrome & Firefox)',
      supportLabel: 'Sokongan & Ko-fi',
      sourceCodeLabel: 'Kod Sumber (GitHub)',
      downloadLinkLabel: 'Muat Turun Aplikasi Mac & Windows',
      colLanguages: 'Bahasa & Sokongan',
      colLegal: 'Undang-undang',
      termsLabel: 'Terma Penggunaan',
      privacyLabel: 'Dasar Privasi',
      imprintLabel: 'Imprint / Impressum',
      licensesLabel: 'Lesen Sumber Terbuka',
      copyrightLine: '© 2026 keep-voice.com (AZNA Marketing) · Selamat untuk video peribadi · 0 bait dimuat naik',
      updatedMetaLine: 'Dikemas kini Disember 2026 · Percuma & sumber terbuka (GPL-3.0-or-later)',
    },
  },

  id: {
    locale: 'id',
    dir: 'ltr',
    langCode: 'ID',
    primaryNavAria: 'Navigasi utama',
    mobileNavAria: 'Navigasi seluler',
    chooseLanguageAria: 'Pilih bahasa',
    openMenuAria: 'Buka menu',
    closeMenuAria: 'Tutup menu',
    navStudio: 'Studio',
    navUseCases: 'Kasus Penggunaan',
    navVoiceCleanup: 'Pembersihan Suara',
    navVoiceCleanupRoute: 'voice-cleanup',
    navMacWindows: 'Mac & Windows',
    navSupport: 'Dukungan',
    tryFreeShort: 'Coba Sekarang',
    tryFreeLongSuffix: '',
    studioHeaderAction: {
      chooseVideo: 'Pilih Video',
      installMobile: 'Pasang',
      installDesktop: 'Pasang Aplikasi Offline',
      installIos: 'Pasang iOS',
      iosModalTitle: 'Pasang di iPhone atau iPad',
      iosModalCloseAria: 'Tutup petunjuk pemasangan iOS',
      iosModalSteps: [
        '1. Ketuk tombol Bagikan di bilah alat Safari.',
        '2. Gulir ke bawah lalu ketuk Tambahkan ke Layar Utama.',
        '3. Buka keep-voice.com dari layar utama Anda untuk digunakan offline.',
      ],
      iosModalConfirm: 'Mengerti',
    },
    guideItemTitle: 'Panduan Hapus Musik, Pertahankan Suara',
    guideItemDesc: 'Bandingkan editor seperti CapCut dan alat unggah cloud.',
    useCases: {
      'religious-education': {
        label: 'Pendidikan Agama',
        summary: 'Bersihkan ceramah, program remaja, dan rekaman lingkar belajar pribadi secara offline.',
      },
      families: {
        label: 'Keluarga & Anak',
        summary: 'Ubah kartun yang bising, cerita anak, dan klip keluarga menjadi video yang tenang dengan suara jernih.',
      },
      accessibility: {
        label: 'Pendengaran & Fokus',
        summary: 'Kurangi beban sensorik dan permudah dialog bagi pengguna alat bantu dengar dan penonton dengan ADHD.',
      },
      creators: {
        label: 'Kreator & Acara',
        summary: 'Hapus musik tempat atau musik berlisensi dari wawancara, pidato acara, dan rekaman 4K secara lokal.',
      },
      education: {
        label: 'Pendidikan',
        summary: 'Siapkan klip kelas yang fokus dan rekaman aman untuk siswa secara offline di laptop sekolah.',
      },
      'language-transcription': {
        label: 'Belajar & Transkrip',
        summary: 'Pisahkan ucapan penutur asli yang jernih untuk kartu belajar, shadowing, subtitle, dan wawancara pribadi.',
      },
    },
    desktopMenu: {
      macTitle: 'Aplikasi macOS (.dmg · Silicon & Intel)',
      macDesc: 'Antrean batch offline & mode Max Power',
      windowsTitle: 'Aplikasi Windows 10 & 11 (.exe)',
      windowsDesc: 'Tersedia hari ini · Tanpa batasan browser',
      downloadButton: 'Unduh Aplikasi Mac & Windows',
    },
    mobileMenu: {
      voiceCleanupLabel: 'Pembersihan Suara (Derau & Angin)',
      macAppShort: 'Aplikasi Mac (.dmg)',
      windowsAppShort: 'Aplikasi Windows (.exe)',
      downloadButton: 'Unduh Aplikasi Mac & Windows',
    },
    offlineBanner: 'Mode Offline · Berfungsi Tanpa Internet',
    footer: {
      brandBlurb:
        'Hapus musik latar dari video pribadi dan percakapan rahasia tanpa mengunggah satu byte pun ke cloud. 100% di perangkat.',
      operatedByPrefix: 'Dibangun & dioperasikan oleh',
      operatedByLinkLabel: 'AZNA Marketing — Aplikasi & Platform Web Kustom Tanpa Cloud ↗',
      operatedByUrl:
        'https://azna-marketing.com/en/custom-web-apps?ref=keep-voice&track=B&source=keepvoice-footer',
      colUseCases: 'Kasus Penggunaan',
      colApps: 'Aplikasi & Panduan',
      guideLinkLabel: 'Hapus Musik, Pertahankan Suara',
      voiceCleanupLinkLabel: 'Pembersihan Suara (Derau & Angin)',
      macLinkLabel: 'Aplikasi Offline macOS (.dmg)',
      windowsLinkLabel: 'Aplikasi Windows 10 & 11 (.exe)',
      extensionLinkLabel: 'Ekstensi Browser (Chrome & Firefox)',
      supportLabel: 'Dukungan & Ko-fi',
      sourceCodeLabel: 'Kode Sumber (GitHub)',
      downloadLinkLabel: 'Unduh Aplikasi Mac & Windows',
      colLanguages: 'Bahasa & Dukungan',
      colLegal: 'Hukum',
      termsLabel: 'Ketentuan Penggunaan',
      privacyLabel: 'Kebijakan Privasi',
      imprintLabel: 'Imprint / Impressum',
      licensesLabel: 'Lisensi Sumber Terbuka',
      copyrightLine: '© 2026 keep-voice.com (AZNA Marketing) · Aman untuk video pribadi · 0 byte diunggah',
      updatedMetaLine: 'Diperbarui Desember 2026 · Gratis & sumber terbuka (GPL-3.0-or-later)',
    },
  },

  tr: {
    locale: 'tr',
    dir: 'ltr',
    langCode: 'TR',
    primaryNavAria: 'Ana gezinme',
    mobileNavAria: 'Mobil gezinme',
    chooseLanguageAria: 'Dil seçin',
    openMenuAria: 'Menüyü aç',
    closeMenuAria: 'Menüyü kapat',
    navStudio: 'Stüdyo',
    navUseCases: 'Kullanım Alanları',
    navVoiceCleanup: 'Ses Temizleme',
    navVoiceCleanupRoute: 'voice-cleanup',
    navMacWindows: 'Mac ve Windows',
    navSupport: 'Destek',
    tryFreeShort: 'Şimdi Dene',
    tryFreeLongSuffix: '',
    studioHeaderAction: {
      chooseVideo: 'Video Seç',
      installMobile: 'Yükle',
      installDesktop: 'Çevrimdışı Uygulama',
      installIos: 'iOS Yükle',
      iosModalTitle: "iPhone veya iPad'e Yükle",
      iosModalCloseAria: 'iOS yükleme talimatlarını kapat',
      iosModalSteps: [
        '1. Safari araç çubuğundaki Paylaş düğmesine dokunun.',
        '2. Aşağı kaydırıp Ana Ekrana Ekle seçeneğine dokunun.',
        '3. Çevrimdışı çalıştırmak için ana ekranınızdan keep-voice.com uygulamasını açın.',
      ],
      iosModalConfirm: 'Anladım',
    },
    guideItemTitle: 'Müziği Kaldır, Sesi Koru Rehberi',
    guideItemDesc: 'CapCut gibi editörleri ve bulut yükleme araçlarını karşılaştırın.',
    useCases: {
      'religious-education': {
        label: 'Dini Eğitim',
        summary: 'Dersleri, gençlik programlarını ve özel çalışma halkası kayıtlarını çevrimdışı temizleyin.',
      },
      families: {
        label: 'Aileler ve Çocuklar',
        summary: 'Gürültülü çizgi filmleri, çocuk hikâyelerini ve aile kliplerini sakin, sesi net videolara dönüştürün.',
      },
      accessibility: {
        label: 'İşitme ve Odaklanma',
        summary: "Duyusal yüklenmeyi azaltın; işitme cihazı kullananlar ve DEHB'li izleyiciler için diyalogları kolaylaştırın.",
      },
      creators: {
        label: 'İçerik Üreticileri ve Etkinlikler',
        summary: 'Röportajlardan, etkinlik konuşmalarından ve 4K görüntülerden mekân veya lisanslı müziği yerel olarak çıkarın.',
      },
      education: {
        label: 'Eğitim',
        summary: 'Odaklı sınıf kliplerini ve öğrenci için güvenli kayıtları okul dizüstü bilgisayarlarında çevrimdışı hazırlayın.',
      },
      'language-transcription': {
        label: 'Çalışma ve Transkriptler',
        summary: 'Kartlar, gölgeleme, altyazılar ve özel röportajlar için net ana dil konuşmasını ayırın.',
      },
    },
    desktopMenu: {
      macTitle: 'macOS Uygulaması (.dmg · Silicon ve Intel)',
      macDesc: 'Çevrimdışı toplu kuyruk ve Max Power modu',
      windowsTitle: 'Windows 10 ve 11 Uygulaması (.exe)',
      windowsDesc: 'Bugün kullanıma hazır · Tarayıcı sınırı yok',
      downloadButton: 'Mac ve Windows Uygulamasını İndir',
    },
    mobileMenu: {
      voiceCleanupLabel: 'Ses Temizleme (Gürültü ve Rüzgâr)',
      macAppShort: 'Mac Uygulaması (.dmg)',
      windowsAppShort: 'Windows Uygulaması (.exe)',
      downloadButton: 'Mac ve Windows Uygulamasını İndir',
    },
    offlineBanner: 'Çevrimdışı Mod · İnternet Olmadan Çalışır',
    footer: {
      brandBlurb:
        'Özel videolardan ve gizli konuşmalardan arka plan müziğini, buluta tek bir bayt bile yüklemeden kaldırın. %100 cihaz üzerinde.',
      operatedByPrefix: 'Geliştiren ve işleten:',
      operatedByLinkLabel: 'AZNA Marketing — Özel Bulutsuz Web Uygulamaları ve Platformlar ↗',
      operatedByUrl:
        'https://azna-marketing.com/en/custom-web-apps?ref=keep-voice&track=B&source=keepvoice-footer',
      colUseCases: 'Kullanım Alanları',
      colApps: 'Uygulamalar ve Rehberler',
      guideLinkLabel: 'Müziği Kaldır, Sesi Koru',
      voiceCleanupLinkLabel: 'Ses Temizleme (Gürültü ve Rüzgâr)',
      macLinkLabel: 'macOS Çevrimdışı Uygulaması (.dmg)',
      windowsLinkLabel: 'Windows 10 ve 11 Uygulaması (.exe)',
      extensionLinkLabel: 'Tarayıcı Uzantısı (Chrome ve Firefox)',
      supportLabel: 'Destek ve Ko-fi',
      sourceCodeLabel: 'Kaynak Kod (GitHub)',
      downloadLinkLabel: 'Mac ve Windows Uygulamasını İndir',
      colLanguages: 'Diller ve Destek',
      colLegal: 'Yasal',
      termsLabel: 'Kullanım Koşulları',
      privacyLabel: 'Gizlilik Politikası',
      imprintLabel: 'Künye / Impressum',
      licensesLabel: 'Açık Kaynak Lisansları',
      copyrightLine: '© 2026 keep-voice.com (AZNA Marketing) · Özel videolar için güvenli · 0 bayt yüklendi',
      updatedMetaLine: "Aralık 2026'da güncellendi · Ücretsiz ve açık kaynak (GPL-3.0-or-later)",
    },
  },
};
