/**
 * Complete 10-language dictionaries for Website Desktop Download UI:
 * - DesktopProModal (macOS + Windows download dialog)
 * - MacInstallGuide (compact + full first-launch Gatekeeper guide)
 * - Localized /mac and /windows PriorityPage landing pages
 */

import type { SiteLocale } from './pricing';
import { PRIORITY_PAGES, type PriorityPageContent } from './priorityPages';
import type { PriorityPageId } from './useCases';

export interface DesktopModalCopy {
  locale: SiteLocale;
  dir: 'ltr' | 'rtl';
  title: string;
  subtitle: string;
  languageSelectLabel: string;
  desktopAppLanguagesNote: string;
  closeAria: string;
  browserCardTitle: string;
  browserBullets: [string, string];
  desktopCardTitle: string;
  desktopBullets: [string, string];
  directInstallerHeading: string;
  directInstallerBodyMac: string;
  directInstallerBodyWindows: string;
  downloadMacButton: string;
  downloadWindowsButton: string;
  secondaryMacButton: string;
  secondaryWindowsButton: string;
  ciComplianceNote: string;
  verifyChecksumsLabel: string;
  osTabMac: string;
  osTabWindows: string;
  macSteps: {
    step1: string;
    step2: string;
    step3: string;
  };
  windowsSteps: {
    step1: string;
    step2: string;
    step3: string;
  };
  dmgPreview: {
    offlineInstallerLabel: string;
    dragToInstallLabel: string;
    applicationsLabel: string;
  };
  kofiFooterTitle: string;
  kofiFooterBody: string;
  kofiButton: string;
}

export interface MacInstallGuideCopy {
  locale: SiteLocale;
  dir: 'ltr' | 'rtl';
  visualAriaLabel: string;
  windowTitle: string;
  windowPlatform: string;
  sidebarGeneral: string;
  sidebarAppearance: string;
  sidebarPrivacySecurity: string;
  sidebarDesktopDock: string;
  securityHeading: string;
  scrollHint: string;
  allowAppsLabel: string;
  allowAppsValue: string;
  blockedMessage: string;
  notNotarizedHint: string;
  openAnywayButton: string;
  visualFooterTip: string;
  compactTitle: string;
  compactBody: string;
  fullKicker: string;
  fullHeading: string;
  fullBody: string;
  steps: [string, string, string];
  oneTimeStepNote: string;
}

export const DOWNLOAD_PAGE_SWITCHER_LABEL: Record<SiteLocale, string> = {
  en: 'Page Language',
  de: 'Seitensprache',
  fr: 'Langue de la page',
  ar: 'لغة الصفحة',
  ur: 'صفحہ کی زبان',
  fa: 'زبان صفحه',
  bn: 'পাতার ভাষা',
  ms: 'Bahasa Halaman',
  id: 'Bahasa Halaman',
  tr: 'Sayfa Dili',
};

export const DESKTOP_MODAL_COPY_BY_LOCALE: Record<SiteLocale, DesktopModalCopy> = {
  en: {
    locale: 'en',
    dir: 'ltr',
    title: 'keep-voice.com for Mac & Windows',
    subtitle: '100% free & open source (GPL-3.0-or-later) · Offline studio · Original 4K clarity',
    languageSelectLabel: 'Language',
    desktopAppLanguagesNote: 'Desktop app interface supports EN, DE, FR, MS, ID & TR.',
    closeAria: 'Close Desktop App dialog',
    browserCardTitle: 'Browser Studio (This Website)',
    browserBullets: [
      'Works right here with nothing to install and zero cloud uploads.',
      'Great for short clips; large videos automatically split into safe parts.',
    ],
    desktopCardTitle: 'Desktop App (Free · Unrestricted)',
    desktopBullets: [
      'Long videos in one lossless 4K/HD file without browser splitting (16 GB RAM recommended over ~1 hour).',
      'Drag-and-drop folder batch queue, Balanced / Max Power CPU modes, and zero license keys or trial limits.',
    ],
    directInstallerHeading: 'Direct Offline Installer',
    directInstallerBodyMac:
      'Standalone macOS disk image (.dmg) with everything bundled inside—works 100% offline with zero network calls or auto-updater.',
    directInstallerBodyWindows:
      'Standalone Windows installer (.exe) with everything bundled inside—works 100% offline with zero network calls or auto-updater.',
    downloadMacButton: 'Download for Mac (.dmg)',
    downloadWindowsButton: 'Download for Windows (.exe)',
    secondaryMacButton: 'macOS (.dmg)',
    secondaryWindowsButton: 'Windows (.exe)',
    ciComplianceNote: 'All builds are verified against GPL/LGPL source compliance in CI.',
    verifyChecksumsLabel: 'Verify SHA-256 checksums ({file})',
    osTabMac: 'macOS (Silicon & Intel)',
    osTabWindows: 'Windows 10 & 11',
    macSteps: {
      step1: 'Open {macFilename} and drag KeepVoice.app into your Applications folder.',
      step2:
        'Double-click KeepVoice once, then open System Settings → Privacy & Security and click Open Anyway (see visual guide below).',
      step3:
        'Drop any video or entire folder to export long clean MP4 and WAV files immediately—no activation key required (16 GB RAM recommended over ~1 hour).',
    },
    windowsSteps: {
      step1:
        'Double-click {windowsFilename} to install the standalone offline app—no extra downloads or developer tools required.',
      step2: 'If Windows SmartScreen prompts on first launch, click More info → Run anyway.',
      step3:
        'Drop single videos or whole folders to clean locally with zero limits and no activation key required (16 GB RAM recommended over ~1 hour).',
    },
    dmgPreview: {
      offlineInstallerLabel: 'Offline Installer',
      dragToInstallLabel: 'Drag to install',
      applicationsLabel: 'Applications',
    },
    kofiFooterTitle: 'Free & open source under GPL-3.0-or-later',
    kofiFooterBody:
      'Optional Ko-fi tips help cover installer hosting, domain costs, and ongoing audio testing — strictly voluntary with zero perks or locked features.',
    kofiButton: 'Support on Ko-fi',
  },

  de: {
    locale: 'de',
    dir: 'ltr',
    title: 'keep-voice.com für Mac & Windows',
    subtitle: '100 % kostenlos & Open Source (GPL-3.0-or-later) · Offline-Studio · Originale 4K-Schärfe',
    languageSelectLabel: 'Sprache',
    desktopAppLanguagesNote: 'Die Desktop-App bietet EN, DE, FR, MS, ID & TR direkt in der Oberfläche.',
    closeAria: 'Desktop-App-Dialog schließen',
    browserCardTitle: 'Browser-Studio (Diese Website)',
    browserBullets: [
      'Läuft direkt hier im Browser – ohne Installation und ohne Cloud-Upload.',
      'Ideal für kurze Clips; sehr große Videos werden automatisch in sichere Teile aufgeteilt.',
    ],
    desktopCardTitle: 'Desktop-App (Kostenlos · Ohne Limits)',
    desktopBullets: [
      'Lange Videos in einer verlustfreien 4K/HD-Datei ohne Browser-Aufteilung (16 GB RAM ab ~1 Stunde empfohlen).',
      'Ordner-Warteschlange per Drag & Drop, Balanced / Max Power CPU-Modi und null Lizenzschlüssel oder Testlimits.',
    ],
    directInstallerHeading: 'Direkter Offline-Installer',
    directInstallerBodyMac:
      'Eigenständiges macOS-Image (.dmg) mit allen Komponenten – arbeitet zu 100 % offline ohne Netzwerkaufrufe oder Auto-Updater.',
    directInstallerBodyWindows:
      'Eigenständiger Windows-Installer (.exe) mit allen Komponenten – arbeitet zu 100 % offline ohne Netzwerkaufrufe oder Auto-Updater.',
    downloadMacButton: 'Für Mac laden (.dmg)',
    downloadWindowsButton: 'Für Windows laden (.exe)',
    secondaryMacButton: 'macOS (.dmg)',
    secondaryWindowsButton: 'Windows (.exe)',
    ciComplianceNote: 'Alle Builds werden in der CI auf GPL/LGPL-Quellcode-Konformität geprüft.',
    verifyChecksumsLabel: 'SHA-256-Prüfsummen prüfen ({file})',
    osTabMac: 'macOS (Silicon & Intel)',
    osTabWindows: 'Windows 10 & 11',
    macSteps: {
      step1: 'Öffnen Sie {macFilename} und ziehen Sie KeepVoice.app in Ihren Programme-Ordner.',
      step2:
        'Starten Sie KeepVoice einmal per Doppelklick, öffnen Sie Systemeinstellungen → Datenschutz & Sicherheit und klicken Sie auf „Dennoch öffnen“ (siehe Bild unten).',
      step3:
        'Legen Sie beliebige Videos oder ganze Ordner ab, um sofort saubere MP4- und WAV-Dateien zu exportieren – ohne Aktivierungsschlüssel (16 GB RAM ab ~1 Stunde empfohlen).',
    },
    windowsSteps: {
      step1:
        'Doppelklicken Sie auf {windowsFilename}, um die eigenständige Offline-App zu installieren – keine Zusatzdownloads nötig.',
      step2:
        'Falls Windows SmartScreen beim ersten Start erscheint, klicken Sie auf „Weitere Informationen“ → „Trotzdem ausführen“.',
      step3:
        'Ziehen Sie einzelne Videos oder ganze Ordner hinein – lokal, unbegrenzt und ohne Lizenzschlüssel (16 GB RAM ab ~1 Stunde empfohlen).',
    },
    dmgPreview: {
      offlineInstallerLabel: 'Offline-Installer',
      dragToInstallLabel: 'Zum Installieren ziehen',
      applicationsLabel: 'Programme',
    },
    kofiFooterTitle: 'Kostenlos & Open Source unter GPL-3.0-or-later',
    kofiFooterBody:
      'Freiwillige Ko-fi-Spenden helfen beim Hosting der Installer und laufenden Audiotests – komplett ohne Gegenleistung oder gesperrte Funktionen.',
    kofiButton: 'Auf Ko-fi unterstützen',
  },

  fr: {
    locale: 'fr',
    dir: 'ltr',
    title: 'keep-voice.com pour Mac & Windows',
    subtitle: '100 % gratuit & open source (GPL-3.0-or-later) · Studio hors ligne · Clarté 4K d’origine',
    languageSelectLabel: 'Langue',
    desktopAppLanguagesNote: 'L’application bureau propose EN, DE, FR, MS, ID & TR directement à l’écran.',
    closeAria: 'Fermer la fenêtre de téléchargement',
    browserCardTitle: 'Studio navigateur (Ce site)',
    browserBullets: [
      'Fonctionne directement ici sans rien installer ni envoyer dans le cloud.',
      'Parfait pour les clips courts ; les grandes vidéos sont découpées automatiquement par sécurité.',
    ],
    desktopCardTitle: 'App Bureau (Gratuite · Sans limite)',
    desktopBullets: [
      'Longues vidéos en un seul fichier 4K/HD sans découpage navigateur (16 Go de RAM conseillés au-delà d’~1 heure).',
      'File par dossier en glisser-déposer, modes CPU Balanced / Max Power et aucune clé de licence ou limite d’essai.',
    ],
    directInstallerHeading: 'Installateur hors ligne direct',
    directInstallerBodyMac:
      'Image disque macOS autonome (.dmg) tout-en-un : fonctionne 100 % hors ligne sans aucun appel réseau ni mise à jour auto.',
    directInstallerBodyWindows:
      'Installateur Windows autonome (.exe) tout-en-un : fonctionne 100 % hors ligne sans aucun appel réseau ni mise à jour auto.',
    downloadMacButton: 'Télécharger pour Mac (.dmg)',
    downloadWindowsButton: 'Télécharger pour Windows (.exe)',
    secondaryMacButton: 'macOS (.dmg)',
    secondaryWindowsButton: 'Windows (.exe)',
    ciComplianceNote: 'Toutes les versions sont vérifiées en CI pour la conformité GPL/LGPL.',
    verifyChecksumsLabel: 'Vérifier les sommes SHA-256 ({file})',
    osTabMac: 'macOS (Silicon & Intel)',
    osTabWindows: 'Windows 10 & 11',
    macSteps: {
      step1: 'Ouvrez {macFilename} et glissez KeepVoice.app dans votre dossier Applications.',
      step2:
        'Double-cliquez une fois sur KeepVoice, puis ouvrez Réglages Système → Confidentialité et sécurité et cliquez sur « Ouvrir quand même ».',
      step3:
        'Déposez une vidéo ou tout un dossier pour exporter des fichiers MP4 et WAV nets sans clé d’activation (16 Go de RAM conseillés au-delà d’~1 heure).',
    },
    windowsSteps: {
      step1:
        'Double-cliquez sur {windowsFilename} pour installer l’application hors ligne autonome, sans téléchargement supplémentaire.',
      step2:
        'Si Windows SmartScreen s’affiche au premier lancement, cliquez sur « Informations complémentaires » → « Exécuter quand même ».',
      step3:
        'Déposez des vidéos ou des dossiers entiers pour nettoyer localement sans limite ni clé de licence (16 Go de RAM conseillés au-delà d’~1 heure).',
    },
    dmgPreview: {
      offlineInstallerLabel: 'Installateur hors ligne',
      dragToInstallLabel: 'Glisser pour installer',
      applicationsLabel: 'Applications',
    },
    kofiFooterTitle: 'Gratuit & open source sous GPL-3.0-or-later',
    kofiFooterBody:
      'Les dons Ko-fi optionnels aident à financer l’hébergement et les tests audio — 100 % volontaires, sans aucun avantage ni fonction bloquée.',
    kofiButton: 'Soutenir sur Ko-fi',
  },

  ar: {
    locale: 'ar',
    dir: 'rtl',
    title: 'keep-voice.com لأجهزة Mac و Windows',
    subtitle: 'مجاني 100% ومفتوح المصدر (GPL-3.0-or-later) · استوديو بدون إنترنت · وضوح 4K الأصلي',
    languageSelectLabel: 'اللغة',
    desktopAppLanguagesNote: 'واجهة برنامج سطح المكتب تعمل بالإنجليزية (وتدعم EN وDE وFR وMS وID وTR).',
    closeAria: 'إغلاق نافذة تطبيق سطح المكتب',
    browserCardTitle: 'استوديو المتصفح (هذا الموقع)',
    browserBullets: [
      'يعمل هنا مباشرة بدون تثبيت وبدون أي رفع ملفات للسحابة.',
      'ممتاز للمقاطع القصيرة؛ والفيديوهات الكبيرة تنقسم تلقائياً إلى أجزاء آمنة.',
    ],
    desktopCardTitle: 'تطبيق سطح المكتب (مجاني · بلا قيود)',
    desktopBullets: [
      'معالجة الفيديوهات الطويلة في ملف 4K/HD واحد بدون تقسيم المتصفح (يُنصح بـ 16 GB RAM لأكثر من ~ساعة).',
      'قائمة مجلدات بالسحب والإفلات، ووضع المعالج Balanced / Max Power بدون مفاتيح ترخيص أو حدود تجربة.',
    ],
    directInstallerHeading: 'مُثبّت مباشر بدون إنترنت',
    directInstallerBodyMac:
      'حزمة macOS مستقلة (.dmg) تحتوي كل شيء بالداخل — تعمل 100% بدون إنترنت وبدون أي اتصالات شبكة أو تحديث تلقائي.',
    directInstallerBodyWindows:
      'مُثبّت Windows مستقل (.exe) يحتوي كل شيء بالداخل — يعمل 100% بدون إنترنت وبدون أي اتصالات شبكة أو تحديث تلقائي.',
    downloadMacButton: 'تحميل لأجهزة Mac (.dmg)',
    downloadWindowsButton: 'تحميل لأجهزة Windows (.exe)',
    secondaryMacButton: 'macOS (.dmg)',
    secondaryWindowsButton: 'Windows (.exe)',
    ciComplianceNote: 'يتم التحقق من جميع النسخ في CI للالتزام بتراخيص المصادر المفتوحة GPL/LGPL.',
    verifyChecksumsLabel: 'التحقق من بصمات SHA-256 ({file})',
    osTabMac: 'macOS (Silicon و Intel)',
    osTabWindows: 'Windows 10 و 11',
    macSteps: {
      step1: 'افتح {macFilename} واسحب تطبيق KeepVoice.app إلى مجلد Applications.',
      step2:
        'افتح KeepVoice مرة واحدة، ثم افتح System Settings → Privacy & Security واضغط Open Anyway (كما في الدليل أدناه).',
      step3:
        'أسقط أي فيديو أو مجلد كامل لتصدير ملفات MP4 وWAV صافية فوراً بدون مفتاح تفعيل (يُنصح بـ 16 GB RAM فوق ~ساعة).',
    },
    windowsSteps: {
      step1:
        'اضغط مرتين على {windowsFilename} لتثبيت البرنامج المستقل بدون إنترنت — لا حاجة لأدوات أو تحميلات إضافية.',
      step2: 'إذا ظهر تنبيه Windows SmartScreen عند التشغيل الأول، اضغط More info ثم Run anyway.',
      step3:
        'أسقط فيديوهات مفردة أو مجلدات كاملة لتنظيفها محلياً بلا حدود وبلا مفتاح ترخيص (يُنصح بـ 16 GB RAM فوق ~ساعة).',
    },
    dmgPreview: {
      offlineInstallerLabel: 'مُثبّت بدون إنترنت',
      dragToInstallLabel: 'اسحب للتثبيت',
      applicationsLabel: 'Applications',
    },
    kofiFooterTitle: 'مجاني ومفتوح المصدر بموجب GPL-3.0-or-later',
    kofiFooterBody:
      'مساهمات Ko-fi اختيارية تماماً وتساعد في تغطية استضافة المثبّت واختبارات الصوت — بدون أي ميزات مقفلة.',
    kofiButton: 'ادعم عبر Ko-fi',
  },

  ur: {
    locale: 'ur',
    dir: 'rtl',
    title: 'Mac اور Windows کے لیے keep-voice.com',
    subtitle: '100% مفت اور اوپن سورس (GPL-3.0-or-later) · آف لائن اسٹوڈیو · اصل 4K وضاحت',
    languageSelectLabel: 'زبان',
    desktopAppLanguagesNote: 'ڈیسک ٹاپ ایپ کا انٹرفیس انگریزی (اور EN، DE، FR، MS، ID، TR) میں دستیاب ہے۔',
    closeAria: 'ڈیسک ٹاپ ایپ ڈائیلاگ بند کریں',
    browserCardTitle: 'براؤزر اسٹوڈیو (یہ ویب سائٹ)',
    browserBullets: [
      'بغیر کسی انسٹالیشن اور کلاؤڈ اپ لوڈ کے یہیں براہِ راست چلتا ہے۔',
      'مختصر کلپس کے لیے بہترین؛ بڑی ویڈیوز خودکار طور پر محفوظ حصوں میں تقسیم ہو جاتی ہیں۔',
    ],
    desktopCardTitle: 'ڈیسک ٹاپ ایپ (مفت · بلا قید)',
    desktopBullets: [
      'طویل ویڈیوز بغیر براؤزر تقسیم کے ایک ہی 4K/HD فائل میں (تقریباً 1 گھنٹے سے زائد کے لیے 16 GB RAM تجویز کردہ)۔',
      'ڈریگ اینڈ ڈراپ فولڈر بیچ قطار، Balanced / Max Power سی پی یو موڈز، اور صفر لائسنس کیز۔',
    ],
    directInstallerHeading: 'براہِ راست آف لائن انسٹالر',
    directInstallerBodyMac:
      'مکمل macOS ڈسک امیج (.dmg) جس میں سب کچھ اندر شامل ہے — صفر نیٹ ورک کالز یا آٹو اپ ڈیٹر کے بغیر 100% آف لائن۔',
    directInstallerBodyWindows:
      'مکمل Windows انسٹالر (.exe) جس میں سب کچھ اندر شامل ہے — صفر نیٹ ورک کالز یا آٹو اپ ڈیٹر کے بغیر 100% آف لائن۔',
    downloadMacButton: 'Mac کے لیے ڈاؤن لوڈ (.dmg)',
    downloadWindowsButton: 'Windows کے لیے ڈاؤن لوڈ (.exe)',
    secondaryMacButton: 'macOS (.dmg)',
    secondaryWindowsButton: 'Windows (.exe)',
    ciComplianceNote: 'تمام بلڈز CI میں GPL/LGPL سورس مطابقت کے لیے تصدیق شدہ ہیں۔',
    verifyChecksumsLabel: 'SHA-256 چیک سمز کی تصدیق کریں ({file})',
    osTabMac: 'macOS (Silicon اور Intel)',
    osTabWindows: 'Windows 10 اور 11',
    macSteps: {
      step1: '{macFilename} کھولیں اور KeepVoice.app کو اپنے Applications فولڈر میں ڈریگ کریں۔',
      step2:
        'KeepVoice پر ایک بار ڈبل کلک کریں، پھر System Settings → Privacy & Security کھولیں اور Open Anyway دبائیں (نیچے رہنمائی دیکھیں)۔',
      step3:
        'فوری طور پر صاف MP4 اور WAV فائلیں برآمد کرنے کے لیے کوئی بھی ویڈیو یا پورا فولڈر چھوڑیں — کسی ایکٹیویشن کی ضرورت نہیں (تقریباً 1 گھنٹے سے زائد کے لیے 16 GB RAM)۔',
    },
    windowsSteps: {
      step1:
        'آف لائن ایپ انسٹال کرنے کے لیے {windowsFilename} پر ڈبل کلک کریں — کسی اضافی ڈاؤن لوڈ کی ضرورت نہیں۔',
      step2: 'اگر پہلی بار Windows SmartScreen آئے تو More info → Run anyway پر کلک کریں۔',
      step3:
        'مقامی طور پر بغیر کسی حد یا لائسنس کی کے صاف کرنے کے لیے اکیلی ویڈیو یا پورا فولڈر چھوڑیں (تقریباً 1 گھنٹے سے زائد کے لیے 16 GB RAM)۔',
    },
    dmgPreview: {
      offlineInstallerLabel: 'آف لائن انسٹالر',
      dragToInstallLabel: 'انسٹال کے لیے ڈریگ کریں',
      applicationsLabel: 'Applications',
    },
    kofiFooterTitle: 'GPL-3.0-or-later کے تحت مفت اور اوپن سورس',
    kofiFooterBody:
      'اختیاری Ko-fi معاونت انسٹالر ہوسٹنگ، ڈومین اخراجات اور آڈیو ٹیسٹنگ میں مدد کرتی ہے — مکمل طور پر رضاکارانہ اور صفر مقفل فیچرز کے ساتھ۔',
    kofiButton: 'Ko-fi پر معاونت کریں',
  },

  fa: {
    locale: 'fa',
    dir: 'rtl',
    title: 'keep-voice.com برای Mac و Windows',
    subtitle: '۱۰۰٪ رایگان و متن‌باز (GPL-3.0-or-later) · استودیو آفلاین · وضوح اصلی 4K',
    languageSelectLabel: 'زبان',
    desktopAppLanguagesNote: 'رابط برنامه دسکتاپ به انگلیسی (و زبان‌های EN، DE، FR، MS، ID و TR) ارائه می‌شود.',
    closeAria: 'بستن پنجره برنامه دسکتاپ',
    browserCardTitle: 'استودیو مرورگر (همین وب‌سایت)',
    browserBullets: [
      'همین‌جا بدون نیاز به نصب و بدون آپلود ابری کار می‌کند.',
      'عالی برای کلیپ‌های کوتاه؛ ویدیوهای بزرگ به‌طور خودکار در بخش‌های ایمن تقسیم می‌شوند.',
    ],
    desktopCardTitle: 'برنامه دسکتاپ (رایگان · نامحدود)',
    desktopBullets: [
      'ویدیوهای طولانی در یک فایل 4K/HD واحد بدون تقسیم مرورگر (۱۶ گیگابایت رم برای بیش از ~۱ ساعت توصیه می‌شود).',
      'صف پوشه با کشیدن و رها کردن، حالت‌های CPU با Balanced / Max Power و بدون کلید مجوز.',
    ],
    directInstallerHeading: 'نصب‌کننده مستقیم آفلاین',
    directInstallerBodyMac:
      'فایل ایمیج مستقل macOS (.dmg) شامل همه‌چیز در داخل — ۱۰۰٪ آفلاین بدون تماس شبکه‌ای یا به‌روزرسانی خودکار.',
    directInstallerBodyWindows:
      'نصب‌کننده مستقل Windows (.exe) شامل همه‌چیز در داخل — ۱۰۰٪ آفلاین بدون تماس شبکه‌ای یا به‌روزرسانی خودکار.',
    downloadMacButton: 'دانلود برای Mac (.dmg)',
    downloadWindowsButton: 'دانلود برای Windows (.exe)',
    secondaryMacButton: 'macOS (.dmg)',
    secondaryWindowsButton: 'Windows (.exe)',
    ciComplianceNote: 'تمام بیلدها در CI از نظر انطباق با GPL/LGPL بررسی شده‌اند.',
    verifyChecksumsLabel: 'بررسی هش‌های SHA-256 ({file})',
    osTabMac: 'macOS (Silicon و Intel)',
    osTabWindows: 'Windows 10 و 11',
    macSteps: {
      step1: '{macFilename} را باز کنید و KeepVoice.app را به پوشه Applications بکشید.',
      step2:
        'یک‌بار روی KeepVoice دوبار کلیک کنید، سپس به System Settings → Privacy & Security بروید و Open Anyway را بزنید.',
      step3:
        'ویدیو یا پوشه کامل را رها کنید تا فایل‌های MP4 و WAV تمیز فوراً ساخته شوند — بدون کلید فعال‌سازی (۱۶ گیگابایت رم بالای ~۱ ساعت).',
    },
    windowsSteps: {
      step1: 'برای نصب برنامه آفلاین روی {windowsFilename} دوبار کلیک کنید — بدون دانلود اضافه.',
      step2: 'اگر Windows SmartScreen نمایش داده شد، روی More info → Run anyway کلیک کنید.',
      step3:
        'تک ویدیو یا کل پوشه‌ها را بدون محدودیت و بدون کلید مجوز به‌صورت محلی تمیز کنید (۱۶ گیگابایت رم بالای ~۱ ساعت).',
    },
    dmgPreview: {
      offlineInstallerLabel: 'نصب‌کننده آفلاین',
      dragToInstallLabel: 'برای نصب بکشید',
      applicationsLabel: 'Applications',
    },
    kofiFooterTitle: 'رایگان و متن‌باز تحت GPL-3.0-or-later',
    kofiFooterBody:
      'کمک‌های داوطلبانه Ko-fi هزینه میزبانی فایل‌ها و آزمایش‌های صوتی را پوشش می‌دهد — کاملاً اختیاری بدون ویژگی قفل‌شده.',
    kofiButton: 'حمایت در Ko-fi',
  },

  bn: {
    locale: 'bn',
    dir: 'ltr',
    title: 'Mac ও Windows-এর জন্য keep-voice.com',
    subtitle: '১০০% বিনামূল্যে ও ওপেন সোর্স (GPL-3.0-or-later) · অফলাইন স্টুডিও · মূল 4K স্বচ্ছতা',
    languageSelectLabel: 'ভাষা',
    desktopAppLanguagesNote: 'ডেস্কটপ অ্যাপটি ইংরেজিতে (এবং EN, DE, FR, MS, ID ও TR ভাষায়) কাজ করে।',
    closeAria: 'ডেস্কটপ অ্যাপ ডায়ালগ বন্ধ করুন',
    browserCardTitle: 'ব্রাউজার স্টুডিও (এই ওয়েবসাইট)',
    browserBullets: [
      'কোনো ইনস্টল বা ক্লাউড আপলোড ছাড়াই সরাসরি এখানেই চলে।',
      'ছোট ক্লিপের জন্য আদর্শ; বড় ভিডিও স্বয়ংক্রিয়ভাবে নিরাপদ অংশে ভাগ হয়।',
    ],
    desktopCardTitle: 'ডেস্কটপ অ্যাপ (বিনামূল্যে · সীমাহীন)',
    desktopBullets: [
      'ব্রাউজার স্প্লিটিং ছাড়াই দীর্ঘ ভিডিও এক লসলেস 4K/HD ফাইলে (~১ ঘণ্টার বেশি হলে ১৬ GB RAM সুপারিশকৃত)।',
      'ড্র্যাগ-অ্যান্ড-ড্রপ ফোল্ডার ব্যাচ কিউ, Balanced / Max Power CPU মোড এবং শূন্য লাইসেন্স কী।',
    ],
    directInstallerHeading: 'সরাসরি অফলাইন ইনস্টলার',
    directInstallerBodyMac:
      'স্বয়ংসম্পূর্ণ macOS ডিস্ক ইমেজ (.dmg) যার ভেতরেই সব দেওয়া আছে — শূন্য নেটওয়ার্ক কল বা অটো-আপডেটার ছাড়াই ১০০% অফলাইন।',
    directInstallerBodyWindows:
      'স্বয়ংসম্পূর্ণ Windows ইনস্টলার (.exe) যার ভেতরেই সব দেওয়া আছে — শূন্য নেটওয়ার্ক কল বা অটো-আপডেটার ছাড়াই ১০০% অফলাইন।',
    downloadMacButton: 'Mac-এর জন্য ডাউনলোড (.dmg)',
    downloadWindowsButton: 'Windows-এর জন্য ডাউনলোড (.exe)',
    secondaryMacButton: 'macOS (.dmg)',
    secondaryWindowsButton: 'Windows (.exe)',
    ciComplianceNote: 'সব বিল্ড CI-তে GPL/LGPL সোর্স সম্মতির জন্য যাচাইকৃত।',
    verifyChecksumsLabel: 'SHA-256 চেকসাম যাচাই করুন ({file})',
    osTabMac: 'macOS (Silicon ও Intel)',
    osTabWindows: 'Windows 10 ও 11',
    macSteps: {
      step1: '{macFilename} খুলুন এবং KeepVoice.app আপনার Applications ফোল্ডারে টেনে আনুন।',
      step2:
        'একবার KeepVoice-এ ডাবল-ক্লিক করুন, এরপর System Settings → Privacy & Security খুলে Open Anyway চাপুন।',
      step3:
        'অবিলম্বে পরিষ্কার MP4 ও WAV ফাইল সেভ করতে ভিডিও বা পুরো ফোল্ডার ড্রপ করুন — কোনো অ্যাক্টিভেশন কী লাগবে না (~১ ঘণ্টার বেশি হলে ১৬ GB RAM)।',
    },
    windowsSteps: {
      step1:
        'অফলাইন অ্যাপ ইনস্টল করতে {windowsFilename}-এ ডাবল-ক্লিক করুন — কোনো অতিরিক্ত ডাউনলোডের প্রয়োজন নেই।',
      step2: 'প্রথমবার Windows SmartScreen দেখালে More info → Run anyway ক্লিক করুন।',
      step3:
        'কোনো সীমা বা লাইসেন্স কী ছাড়াই লোকালি পরিষ্কার করতে একক ভিডিও বা পুরো ফোল্ডার ড্রপ করুন (~১ ঘণ্টার বেশি হলে ১৬ GB RAM)।',
    },
    dmgPreview: {
      offlineInstallerLabel: 'অফলাইন ইনস্টলার',
      dragToInstallLabel: 'ইনস্টল করতে টানুন',
      applicationsLabel: 'Applications',
    },
    kofiFooterTitle: 'GPL-3.0-or-later অধীনে বিনামূল্যে ও ওপেন সোর্স',
    kofiFooterBody:
      'ঐচ্ছিক Ko-fi অনুদান ইনস্টলার হোস্টিং ও অডিও পরীক্ষার খরচ মেটাতে সাহায্য করে — সম্পূর্ণ স্বেচ্ছামূলক ও কোনো লক করা সুবিধা নেই।',
    kofiButton: 'Ko-fi-তে সহায়তা করুন',
  },

  ms: {
    locale: 'ms',
    dir: 'ltr',
    title: 'keep-voice.com untuk Mac & Windows',
    subtitle: '100% percuma & sumber terbuka (GPL-3.0-or-later) · Studio luar talian · Kualiti 4K asal',
    languageSelectLabel: 'Bahasa',
    desktopAppLanguagesNote: 'Aplikasi desktop menyokong EN, DE, FR, MS, ID & TR terus di dalam aplikasi.',
    closeAria: 'Tutup dialog Aplikasi Desktop',
    browserCardTitle: 'Studio Pelayar (Laman Web Ini)',
    browserBullets: [
      'Berfungsi terus di sini tanpa pemasangan dan tanpa muat naik awan.',
      'Hebat untuk klip pendek; video besar dipecahkan secara automatik kepada bahagian yang selamat.',
    ],
    desktopCardTitle: 'Aplikasi Desktop (Percuma · Tanpa Had)',
    desktopBullets: [
      'Video panjang dalam satu fail 4K/HD tanpa pemecahan pelayar (16 GB RAM disyorkan melebihi ~1 jam).',
      'Baris gilir folder seret & lepas, mod CPU Balanced / Max Power, dan sifar kunci lesen.',
    ],
    directInstallerHeading: 'Pemasang Luar Talian Terus',
    directInstallerBodyMac:
      'Imej cakera macOS kendiri (.dmg) dengan semuanya terbina di dalam — 100% luar talian tanpa panggilan rangkaian.',
    directInstallerBodyWindows:
      'Pemasang Windows kendiri (.exe) dengan semuanya terbina di dalam — 100% luar talian tanpa panggilan rangkaian.',
    downloadMacButton: 'Muat Turun untuk Mac (.dmg)',
    downloadWindowsButton: 'Muat Turun untuk Windows (.exe)',
    secondaryMacButton: 'macOS (.dmg)',
    secondaryWindowsButton: 'Windows (.exe)',
    ciComplianceNote: 'Semua binaan disahkan pematuhan sumber GPL/LGPL dalam CI.',
    verifyChecksumsLabel: 'Sahkan jumlah semak SHA-256 ({file})',
    osTabMac: 'macOS (Silicon & Intel)',
    osTabWindows: 'Windows 10 & 11',
    macSteps: {
      step1: 'Buka {macFilename} dan seret KeepVoice.app ke dalam folder Applications anda.',
      step2:
        'Klik dua kali KeepVoice sekali, kemudian buka System Settings → Privacy & Security dan klik Open Anyway.',
      step3:
        'Lepaskan video atau seluruh folder untuk mengeksport fail MP4 dan WAV yang jelas tanpa kunci pengaktifan (16 GB RAM disyorkan melebihi ~1 jam).',
    },
    windowsSteps: {
      step1:
        'Klik dua kali {windowsFilename} untuk memasang aplikasi luar talian — tiada muat turun tambahan diperlukan.',
      step2: 'Jika Windows SmartScreen muncul pada pelancaran pertama, klik More info → Run anyway.',
      step3:
        'Lepaskan satu video atau keseluruhan folder untuk membersihkan secara setempat tanpa had atau kunci lesen (16 GB RAM disyorkan melebihi ~1 jam).',
    },
    dmgPreview: {
      offlineInstallerLabel: 'Pemasang Luar Talian',
      dragToInstallLabel: 'Seret untuk pasang',
      applicationsLabel: 'Applications',
    },
    kofiFooterTitle: 'Percuma & sumber terbuka di bawah GPL-3.0-or-later',
    kofiFooterBody:
      'Sumbangan sukarela Ko-fi membantu menampung kos pengehosan pemasang dan ujian audio — tiada ciri berkunci.',
    kofiButton: 'Sokong di Ko-fi',
  },

  id: {
    locale: 'id',
    dir: 'ltr',
    title: 'keep-voice.com untuk Mac & Windows',
    subtitle: '100% gratis & sumber terbuka (GPL-3.0-or-later) · Studio offline · Kejernihan 4K asli',
    languageSelectLabel: 'Bahasa',
    desktopAppLanguagesNote: 'Aplikasi desktop mendukung bahasa EN, DE, FR, MS, ID & TR langsung di antarmukanya.',
    closeAria: 'Tutup dialog Aplikasi Desktop',
    browserCardTitle: 'Studio Browser (Situs Web Ini)',
    browserBullets: [
      'Berjalan langsung di sini tanpa instalasi dan nol unggahan cloud.',
      'Cocok untuk klip pendek; video besar otomatis dipecah menjadi bagian yang aman.',
    ],
    desktopCardTitle: 'Aplikasi Desktop (Gratis · Tanpa Batas)',
    desktopBullets: [
      'Video panjang dalam satu file 4K/HD tanpa pemecahan browser (disarankan 16 GB RAM di atas ~1 jam).',
      'Antrean folder seret & lepas, mode CPU Balanced / Max Power, serta nol kunci lisensi.',
    ],
    directInstallerHeading: 'Pemasang Offline Langsung',
    directInstallerBodyMac:
      'Image disk macOS mandiri (.dmg) dengan semuanya sudah terpaket di dalam — 100% offline tanpa panggilan jaringan.',
    directInstallerBodyWindows:
      'Pemasang Windows mandiri (.exe) dengan semuanya sudah terpaket di dalam — 100% offline tanpa panggilan jaringan.',
    downloadMacButton: 'Unduh untuk Mac (.dmg)',
    downloadWindowsButton: 'Unduh untuk Windows (.exe)',
    secondaryMacButton: 'macOS (.dmg)',
    secondaryWindowsButton: 'Windows (.exe)',
    ciComplianceNote: 'Semua build diverifikasi kepatuhan sumber GPL/LGPL di CI.',
    verifyChecksumsLabel: 'Verifikasi checksum SHA-256 ({file})',
    osTabMac: 'macOS (Silicon & Intel)',
    osTabWindows: 'Windows 10 & 11',
    macSteps: {
      step1: 'Buka {macFilename} lalu seret KeepVoice.app ke folder Applications Anda.',
      step2:
        'Klik dua kali KeepVoice sekali, lalu buka System Settings → Privacy & Security dan klik Open Anyway.',
      step3:
        'Jatuhkan video atau seluruh folder untuk mengekspor file MP4 dan WAV bersih tanpa kunci aktivasi (disarankan 16 GB RAM di atas ~1 jam).',
    },
    windowsSteps: {
      step1:
        'Klik dua kali {windowsFilename} untuk menginstal aplikasi offline mandiri — tanpa unduhan tambahan.',
      step2: 'Jika Windows SmartScreen muncul saat pertama kali dibuka, klik More info → Run anyway.',
      step3:
        'Jatuhkan satu video atau seluruh folder untuk dibersihkan secara lokal tanpa batas dan tanpa kunci lisensi (disarankan 16 GB RAM di atas ~1 jam).',
    },
    dmgPreview: {
      offlineInstallerLabel: 'Pemasang Offline',
      dragToInstallLabel: 'Seret untuk memasang',
      applicationsLabel: 'Applications',
    },
    kofiFooterTitle: 'Gratis & sumber terbuka di bawah GPL-3.0-or-later',
    kofiFooterBody:
      'Tip Ko-fi sukarela membantu biaya hosting pemasang dan pengujian audio — tanpa fitur terkunci.',
    kofiButton: 'Dukung di Ko-fi',
  },

  tr: {
    locale: 'tr',
    dir: 'ltr',
    title: 'Mac ve Windows için keep-voice.com',
    subtitle: '%100 ücretsiz ve açık kaynak (GPL-3.0-or-later) · Çevrimdışı stüdyo · Özgün 4K netliği',
    languageSelectLabel: 'Dil',
    desktopAppLanguagesNote: 'Masaüstü uygulaması EN, DE, FR, MS, ID ve TR dillerini doğrudan destekler.',
    closeAria: 'Masaüstü Uygulaması penceresini kapat',
    browserCardTitle: 'Tarayıcı Stüdyosu (Bu Web Sitesi)',
    browserBullets: [
      'Kurulum yapmadan ve buluta hiçbir dosya yüklemeden doğrudan burada çalışır.',
      'Kısa klipler için idealdir; büyük videolar otomatik olarak güvenli parçalara ayrılır.',
    ],
    desktopCardTitle: 'Masaüstü Uygulaması (Ücretsiz · Sınırsız)',
    desktopBullets: [
      'Tarayıcı bölünmesi olmadan tek kayıpsız 4K/HD dosyada uzun videolar (~1 saat üzeri için 16 GB RAM önerilir).',
      'Sürükle-bırak klasör kuyruğu, Balanced / Max Power CPU modları ve sıfır lisans anahtarı.',
    ],
    directInstallerHeading: 'Doğrudan Çevrimdışı Yükleyici',
    directInstallerBodyMac:
      'Her şeyi içinde barındıran bağımsız macOS disk kalıbı (.dmg) — sıfır ağ bağlantısı veya otomatik güncelleyiciyle %100 çevrimdışı çalışır.',
    directInstallerBodyWindows:
      'Her şeyi içinde barındıran bağımsız Windows yükleyicisi (.exe) — sıfır ağ bağlantısı veya otomatik güncelleyiciyle %100 çevrimdışı çalışır.',
    downloadMacButton: 'Mac için İndir (.dmg)',
    downloadWindowsButton: 'Windows için İndir (.exe)',
    secondaryMacButton: 'macOS (.dmg)',
    secondaryWindowsButton: 'Windows (.exe)',
    ciComplianceNote: 'Tüm derlemeler CI içinde GPL/LGPL kaynak uyumluluğuna göre doğrulanır.',
    verifyChecksumsLabel: 'SHA-256 sağlama toplamlarını doğrula ({file})',
    osTabMac: 'macOS (Silicon ve Intel)',
    osTabWindows: 'Windows 10 ve 11',
    macSteps: {
      step1: '{macFilename} dosyasını açın ve KeepVoice.app uygulamasını Applications klasörüne sürükleyin.',
      step2:
        'KeepVoice uygulamasına bir kez çift tıklayın, ardından System Settings → Privacy & Security bölümünü açıp Open Anyway düğmesine tıklayın.',
      step3:
        'Etkinleştirme anahtarı olmadan temiz MP4 ve WAV dosyaları dışa aktarmak için herhangi bir video veya tüm klasörü bırakın (~1 saat üzeri için 16 GB RAM önerilir).',
    },
    windowsSteps: {
      step1:
        'Bağımsız çevrimdışı uygulamayı kurmak için {windowsFilename} dosyasına çift tıklayın — ek indirme gerekmez.',
      step2: 'İlk açılışta Windows SmartScreen görünürse More info → Run anyway seçeneklerine tıklayın.',
      step3:
        'Sınır veya lisans anahtarı olmadan yerel olarak temizlemek için tek videoları veya tüm klasörleri bırakın (~1 saat üzeri için 16 GB RAM önerilir).',
    },
    dmgPreview: {
      offlineInstallerLabel: 'Çevrimdışı Yükleyici',
      dragToInstallLabel: 'Kurmak için sürükleyin',
      applicationsLabel: 'Applications',
    },
    kofiFooterTitle: 'GPL-3.0-or-later kapsamında ücretsiz ve açık kaynak',
    kofiFooterBody:
      'İsteğe bağlı Ko-fi destekleri yükleyici barındırma ve ses testi giderlerini karşılamaya yardımcı olur — kilitli hiçbir özellik yoktur.',
    kofiButton: "Ko-fi'de Destekle",
  },
};

export const MAC_INSTALL_GUIDE_BY_LOCALE: Record<SiteLocale, MacInstallGuideCopy> = {
  en: {
    locale: 'en',
    dir: 'ltr',
    visualAriaLabel:
      'Visual guide to macOS System Settings showing Privacy and Security selected in the sidebar, and the Security panel highlighting the Open Anyway button next to "KeepVoice.app" was blocked to protect your Mac.',
    windowTitle: 'System Settings',
    windowPlatform: 'macOS',
    sidebarGeneral: 'General',
    sidebarAppearance: 'Appearance',
    sidebarPrivacySecurity: 'Privacy & Security',
    sidebarDesktopDock: 'Desktop & Dock',
    securityHeading: 'Security',
    scrollHint: 'Scroll down to find this',
    allowAppsLabel: 'Allow applications from',
    allowAppsValue: 'App Store & Known Developers',
    blockedMessage: '“KeepVoice.app” was blocked to protect your Mac.',
    notNotarizedHint: 'Not yet Apple-notarized · Click to approve once',
    openAnywayButton: 'Open Anyway',
    visualFooterTip:
      'After clicking Open Anyway, enter your Mac password or Touch ID and confirm Open. macOS remembers this choice for future launches.',
    compactTitle: 'First-launch approval required (not yet Apple-notarized)',
    compactBody:
      'Apple charges $99/year for Developer ID notarization, which we have not purchased yet while starting out 100% free. After dragging KeepVoice.app into Applications, try opening it once, then open System Settings → Privacy & Security and click Open Anyway:',
    fullKicker: 'Important First-Launch Note · Unsigned Open-Source Build',
    fullHeading: 'Not yet Apple-notarized — approve once in macOS System Settings',
    fullBody:
      'Apple requires a paid Apple Developer Program membership ($99/year) to notarize macOS apps so Gatekeeper opens them without a warning. Because Keep Voice is starting out 100% free and self-funded, we have not notarized the Mac build yet. The full source code is open to inspect on GitHub (GPL-3.0-or-later) and the app makes zero network calls after install.',
    steps: [
      'Open {macFilename}, drag KeepVoice.app into your Applications folder, and double-click it once. When macOS blocks it, click Done.',
      'Open System Settings → Privacy & Security, then scroll down to the Security section.',
      'Click Open Anyway next to “KeepVoice.app” was blocked, confirm with your Mac password or Touch ID, and choose Open.',
    ],
    oneTimeStepNote: 'One-time step — macOS opens KeepVoice normally every time afterward.',
  },
  de: {
    locale: 'de',
    dir: 'ltr',
    visualAriaLabel:
      'Visuelle Anleitung für die macOS-Systemeinstellungen unter Datenschutz & Sicherheit mit der Schaltfläche Dennoch öffnen.',
    windowTitle: 'Systemeinstellungen',
    windowPlatform: 'macOS',
    sidebarGeneral: 'Allgemein',
    sidebarAppearance: 'Erscheinungsbild',
    sidebarPrivacySecurity: 'Datenschutz & Sicherheit',
    sidebarDesktopDock: 'Schreibtisch & Dock',
    securityHeading: 'Sicherheit',
    scrollHint: 'Nach unten scrollen',
    allowAppsLabel: 'Apps erlauben von',
    allowAppsValue: 'App Store & verifizierte Entwickler',
    blockedMessage: '„KeepVoice.app“ wurde blockiert, um deinen Mac zu schützen.',
    notNotarizedHint: 'Noch nicht Apple-notarisiert · Einmalig bestätigen',
    openAnywayButton: 'Dennoch öffnen',
    visualFooterTip:
      'Nach Klick auf „Dennoch öffnen“ Ihr Mac-Passwort oder Touch ID eingeben und „Öffnen“ bestätigen. macOS merkt sich diese Freigabe dauerhaft.',
    compactTitle: 'Einmalige Freigabe beim ersten Start erforderlich (noch ohne Apple-Notarisierung)',
    compactBody:
      'Apple verlangt 99 $/Jahr für die Developer-ID-Notarisierung, die wir beim 100 % kostenlosen Start noch nicht gebucht haben. Ziehen Sie KeepVoice.app in Programme, versuchen Sie einmal zu starten und klicken Sie dann unter Systemeinstellungen → Datenschutz & Sicherheit auf „Dennoch öffnen“:',
    fullKicker: 'Wichtiger Hinweis beim ersten Start · Unsignierter Open-Source-Build',
    fullHeading: 'Noch ohne Apple-Notarisierung — einmalig in macOS freigeben',
    fullBody:
      'Für eine warnungsfreie Gatekeeper-Signatur verlangt Apple eine kostenpflichtige Mitgliedschaft im Apple Developer Program (99 $/Jahr). Da Keep Voice komplett kostenlos und eigenfinanziert startet, ist der Mac-Build noch nicht notarisiert. Der komplette Quellcode ist auf GitHub (GPL-3.0-or-later) einsehbar und die App sendet null Netzwerkdaten.',
    steps: [
      'Öffnen Sie {macFilename}, ziehen Sie KeepVoice.app in den Ordner Programme und klicken Sie doppelt darauf. Klicken Sie beim Hinweis auf „Fertig“.',
      'Öffnen Sie Systemeinstellungen → Datenschutz & Sicherheit und scrollen Sie nach unten zum Bereich Sicherheit.',
      'Klicken Sie neben „KeepVoice.app“ wurde blockiert auf „Dennoch öffnen“, bestätigen Sie mit Passwort oder Touch ID und wählen Sie „Öffnen“.',
    ],
    oneTimeStepNote: 'Einmaliger Schritt — danach startet macOS KeepVoice jedes Mal direkt.',
  },
  fr: {
    locale: 'fr',
    dir: 'ltr',
    visualAriaLabel:
      'Guide visuel des Réglages Système macOS montrant Confidentialité et sécurité ainsi que le bouton Ouvrir quand même.',
    windowTitle: 'Réglages Système',
    windowPlatform: 'macOS',
    sidebarGeneral: 'Général',
    sidebarAppearance: 'Apparence',
    sidebarPrivacySecurity: 'Confidentialité & sécurité',
    sidebarDesktopDock: 'Bureau et Dock',
    securityHeading: 'Sécurité',
    scrollHint: 'Faites défiler vers le bas',
    allowAppsLabel: 'Autoriser les applications',
    allowAppsValue: 'App Store & développeurs connus',
    blockedMessage: '« KeepVoice.app » a été bloqué pour protéger votre Mac.',
    notNotarizedHint: 'Pas encore notarié Apple · Cliquer pour approuver',
    openAnywayButton: 'Ouvrir quand même',
    visualFooterTip:
      'Après avoir cliqué sur « Ouvrir quand même », entrez votre mot de passe Mac ou Touch ID et confirmez « Ouvrir ».',
    compactTitle: 'Approbation requise au premier lancement (sans notarisation Apple)',
    compactBody:
      'Apple facture 99 $/an pour la notarisation Developer ID. Après avoir glissé KeepVoice.app dans Applications, lancez-le une fois puis ouvrez Réglages Système → Confidentialité et sécurité et cliquez sur « Ouvrir quand même » :',
    fullKicker: 'Note importante au premier lancement · Build open source non signé',
    fullHeading: 'Pas encore notarié Apple — approuver une fois dans les Réglages macOS',
    fullBody:
      'Apple exige une adhésion payante à l’Apple Developer Program (99 $/an) pour supprimer l’alerte Gatekeeper. Keep Voice démarrant 100 % gratuitement et sans financement externe, la version Mac n’est pas encore notariée. Tout le code source est public sur GitHub (GPL-3.0-or-later) sans aucun appel réseau.',
    steps: [
      'Ouvrez {macFilename}, glissez KeepVoice.app dans Applications puis double-cliquez dessus. Cliquez sur OK lorsque macOS bloque l’ouverture.',
      'Ouvrez Réglages Système → Confidentialité et sécurité, puis descendez jusqu’à la section Sécurité.',
      'Cliquez sur « Ouvrir quand même » à côté de « KeepVoice.app », validez avec mot de passe ou Touch ID, puis cliquez sur Ouvrir.',
    ],
    oneTimeStepNote: 'Étape unique — macOS ouvrira ensuite KeepVoice normalement à chaque fois.',
  },
  ar: {
    locale: 'ar',
    dir: 'rtl',
    visualAriaLabel:
      'دليل بصري لإعدادات النظام في macOS يوضح قسم الخصوصية والأمان وزر الفتح على أي حال لتطبيق KeepVoice.app.',
    windowTitle: 'إعدادات النظام (System Settings)',
    windowPlatform: 'macOS',
    sidebarGeneral: 'عام',
    sidebarAppearance: 'المظهر',
    sidebarPrivacySecurity: 'الخصوصية والأمان',
    sidebarDesktopDock: 'سطح المكتب و Dock',
    securityHeading: 'الأمان',
    scrollHint: 'مرّر للأسفل للعثور على الخيار',
    allowAppsLabel: 'السماح بالتطبيقات من',
    allowAppsValue: 'App Store والمطورون المعتمدون',
    blockedMessage: 'تم حظر «KeepVoice.app» لحماية جهاز Mac الخاص بك.',
    notNotarizedHint: 'غير موثّق من Apple بعد · اضغط للموافقة مرة واحدة',
    openAnywayButton: 'Open Anyway',
    visualFooterTip:
      'بعد الضغط على Open Anyway، أدخل كلمة مرور Mac أو Touch ID واضغط Open. يتذكر macOS هذا الاختيار لاحقاً.',
    compactTitle: 'مطلوب موافقة للتشغيل الأول (غير موثّق من Apple بعد)',
    compactBody:
      'تفرض Apple رسوماً قدرها $99 سنوياً لتوثيق Developer ID. بعد سحب KeepVoice.app إلى Applications، حاول فتحه مرة ثم افتح System Settings → Privacy & Security واضغط Open Anyway:',
    fullKicker: 'ملاحظة مهمة للتشغيل الأول · نسخة مفتوحة المصدر بدون توقيع مدفوع',
    fullHeading: 'غير موثّق من Apple بعد — وافق مرة واحدة من إعدادات النظام',
    fullBody:
      'تتطلب Apple اشتراكاً مدفوعاً ($99/سنة) لتوثيق تطبيقات macOS دون تحذير Gatekeeper. ونظراً لأن Keep Voice مجاني بالكامل وبلا تمويل تجاري، لم نوثّق نسخة Mac بعد. الكود المصدري مفتوح بالكامل على GitHub (GPL-3.0-or-later) والتطبيق لا يجري أي اتصالات شبكة.',
    steps: [
      'افتح {macFilename}، اسحب KeepVoice.app إلى Applications وافتحه مرة واحدة. عند الحظر اضغط Done.',
      'افتح System Settings → Privacy & Security ثم مرّر للأسفل إلى قسم Security.',
      'اضغط Open Anyway بجانب «KeepVoice.app» ثم أكّد بكلمة مرور Mac أو Touch ID واختر Open.',
    ],
    oneTimeStepNote: 'خطوة لمرة واحدة فقط — بعدها يفتح KeepVoice بشكل طبيعي دائماً.',
  },
  ur: {
    locale: 'ur',
    dir: 'rtl',
    visualAriaLabel:
      'macOS System Settings میں Privacy & Security اور KeepVoice.app کے لیے Open Anyway بٹن کی بصری رہنمائی۔',
    windowTitle: 'System Settings',
    windowPlatform: 'macOS',
    sidebarGeneral: 'عمومی (General)',
    sidebarAppearance: 'ظاہری شکل (Appearance)',
    sidebarPrivacySecurity: 'Privacy & Security',
    sidebarDesktopDock: 'Desktop & Dock',
    securityHeading: 'Security',
    scrollHint: 'نیچے اسکرول کریں',
    allowAppsLabel: 'ایپس کی اجازت دیں از',
    allowAppsValue: 'App Store اور معلوم ڈویلپرز',
    blockedMessage: 'آپ کے Mac کی حفاظت کے لیے «KeepVoice.app» کو روک دیا گیا۔',
    notNotarizedHint: 'ابھی Apple-notarized نہیں · ایک بار منظور کرنے کے لیے کلک کریں',
    openAnywayButton: 'Open Anyway',
    visualFooterTip:
      'Open Anyway دبانے کے بعد اپنا Mac پاس ورڈ یا Touch ID درج کریں اور Open کی تصدیق کریں۔ آئندہ macOS اسے یاد رکھے گا۔',
    compactTitle: 'پہلی بار چلانے کے لیے اجازت درکار ہے (ابھی Apple-notarized نہیں)',
    compactBody:
      'Apple ڈویلپر آئی ڈی نوٹرائزیشن کے لیے سالانہ $99 چارج کرتی ہے، جو 100% مفت آغاز کے دوران ہم نے ابھی نہیں خریدا۔ KeepVoice.app کو Applications میں ڈریگ کرنے کے بعد ایک بار کھولیں، پھر System Settings → Privacy & Security میں Open Anyway دبائیں:',
    fullKicker: 'پہلی بار چلانے کا اہم نوٹ · غیر دستخط شدہ اوپن سورس بلڈ',
    fullHeading: 'ابھی Apple-notarized نہیں — macOS System Settings میں ایک بار منظور کریں',
    fullBody:
      'بغیر وارننگ کے Gatekeeper کھولنے کے لیے Apple کا $99/سال کا Developer Program ممبرشپ درکار ہوتا ہے۔ چونکہ Keep Voice 100% مفت اور خود کفیل شروع ہو رہا ہے، اس لیے Mac بلڈ ابھی نوٹرائزڈ نہیں ہے۔ پورا سورس کوڈ GitHub پر کھلا ہے (GPL-3.0-or-later) اور انسٹال کے بعد ایپ کوئی نیٹ ورک کال نہیں کرتی۔',
    steps: [
      '{macFilename} کھولیں، KeepVoice.app کو Applications فولڈر میں ڈریگ کریں اور ایک بار ڈبل کلک کریں۔ روکنے پر Done دبائیں۔',
      'System Settings → Privacy & Security کھولیں، پھر نیچے Security حصے تک اسکرول کریں۔',
      '«KeepVoice.app» کے سامنے Open Anyway پر کلک کریں، Mac پاس ورڈ یا Touch ID سے تصدیق کریں اور Open منتخب کریں۔',
    ],
    oneTimeStepNote: 'صرف ایک بار کا عمل — اس کے بعد macOS ہمیشہ KeepVoice کو عام طور پر کھولے گا۔',
  },
  fa: {
    locale: 'fa',
    dir: 'rtl',
    visualAriaLabel:
      'راهنمای تصویری System Settings در macOS برای انتخاب Privacy & Security و دکمه Open Anyway برای KeepVoice.app.',
    windowTitle: 'System Settings',
    windowPlatform: 'macOS',
    sidebarGeneral: 'عمومی (General)',
    sidebarAppearance: 'ظاهر (Appearance)',
    sidebarPrivacySecurity: 'Privacy & Security',
    sidebarDesktopDock: 'Desktop & Dock',
    securityHeading: 'Security',
    scrollHint: 'به پایین اسکرول کنید',
    allowAppsLabel: 'اجازه اجرا برای برنامه‌ها از',
    allowAppsValue: 'App Store و توسعه‌دهندگان شناخته‌شده',
    blockedMessage: '«KeepVoice.app» برای محافظت از Mac شما مسدود شد.',
    notNotarizedHint: 'هنوز تأییدیه Apple ندارد · یک‌بار تأیید کنید',
    openAnywayButton: 'Open Anyway',
    visualFooterTip:
      'پس از زدن Open Anyway، رمز عبور Mac یا Touch ID را وارد کنید و Open را بزنید. macOS برای دفعات بعد به خاطر می‌سپارد.',
    compactTitle: 'نیاز به تأیید در اولین اجرا (هنوز تأییدیه پولی Apple ندارد)',
    compactBody:
      'Apple برای تأیید Developer ID سالانه ۹۹ دلار دریافت می‌کند. پس از کشیدن KeepVoice.app به Applications، یک‌بار اجرا کنید و سپس در System Settings → Privacy & Security گزینه Open Anyway را بزنید:',
    fullKicker: 'نکته مهم اولین اجرا · بیلد متن‌باز بدون امضای پولی',
    fullHeading: 'هنوز تأییدیه Apple ندارد — یک‌بار در macOS System Settings تأیید کنید',
    fullBody:
      'برای عبور خودکار از Gatekeeper، عضویت سالانه $99 در Apple Developer Program لازم است. از آنجا که Keep Voice کاملاً رایگان و خودگردان منتشر شده، نسخه مک هنوز نوتریایز نشده است. کل کد منبع در GitHub باز است (GPL-3.0-or-later) و پس از نصب هیچ تماس شبکه‌ای برقرار نمی‌کند.',
    steps: [
      '{macFilename} را باز کنید، KeepVoice.app را به Applications بکشید و یک‌بار روی آن دوبار کلیک کنید. هنگام مسدود شدن Done را بزنید.',
      'System Settings → Privacy & Security را باز کرده و تا بخش Security پایین بیایید.',
      'کنار پیام مسدود شدن KeepVoice.app روی Open Anyway کلیک کنید، با رمز Mac یا Touch ID تأیید کرده و Open را انتخاب کنید.',
    ],
    oneTimeStepNote: 'فقط یک‌بار لازم است — دفعات بعد KeepVoice به‌طور عادی باز می‌شود.',
  },
  bn: {
    locale: 'bn',
    dir: 'ltr',
    visualAriaLabel:
      'macOS System Settings-এ Privacy & Security ও KeepVoice.app-এর জন্য Open Anyway বোতামের ভিজ্যুয়াল গাইড।',
    windowTitle: 'System Settings',
    windowPlatform: 'macOS',
    sidebarGeneral: 'General',
    sidebarAppearance: 'Appearance',
    sidebarPrivacySecurity: 'Privacy & Security',
    sidebarDesktopDock: 'Desktop & Dock',
    securityHeading: 'Security',
    scrollHint: 'নিচে স্ক্রল করে এটি খুঁজুন',
    allowAppsLabel: 'Allow applications from',
    allowAppsValue: 'App Store & Known Developers',
    blockedMessage: 'আপনার Mac সুরক্ষিত রাখতে “KeepVoice.app” ব্লক করা হয়েছে।',
    notNotarizedHint: 'এখনও Apple-notarized নয় · একবার অনুমোদন করতে ক্লিক করুন',
    openAnywayButton: 'Open Anyway',
    visualFooterTip:
      'Open Anyway ক্লিক করার পর Mac পাসওয়ার্ড বা Touch ID দিন এবং Open নিশ্চিত করুন। পরবর্তীতে macOS এটি মনে রাখবে।',
    compactTitle: 'প্রথমবার চালানোর অনুমোদন প্রয়োজন (এখনও Apple-notarized নয়)',
    compactBody:
      'Developer ID নোটারাইজেশনের জন্য Apple বছরে $99 নেয়, যা ১০০% বিনামূল্যে শুরুর পর্যায়ে কেনা হয়নি। KeepVoice.app Applications-এ নিয়ে একবার খোলার চেষ্টা করুন, তারপর System Settings → Privacy & Security-তে Open Anyway চাপুন:',
    fullKicker: 'প্রথমবার চালানোর গুরুত্বপূর্ণ নোট · আনসাইনড ওপেন-সোর্স বিল্ড',
    fullHeading: 'এখনও Apple-notarized নয় — macOS System Settings-এ একবার অনুমোদন দিন',
    fullBody:
      'সতর্কতা ছাড়া Gatekeeper পার হতে Apple Developer Program-এর ($99/বছর) পেইড সদস্যপদ লাগে। Keep Voice ১০০% বিনামূল্যে শুরু হওয়ায় Mac বিল্ড এখনও নোটারাইজড নয়। সম্পূর্ণ সোর্স কোড GitHub-এ উন্মুক্ত (GPL-3.0-or-later) এবং ইনস্টলের পর কোনো নেটওয়ার্ক কল করে না।',
    steps: [
      '{macFilename} খুলুন, KeepVoice.app আপনার Applications ফোল্ডারে টেনে আনুন এবং একবার ডাবল-ক্লিক করুন। ব্লক করলে Done চাপুন।',
      'System Settings → Privacy & Security খুলুন এবং নিচে Security অংশে স্ক্রল করুন।',
      '“KeepVoice.app” ব্লক বার্তার পাশে Open Anyway ক্লিক করুন, Mac পাসওয়ার্ড বা Touch ID দিয়ে নিশ্চিত করে Open বাছুন।',
    ],
    oneTimeStepNote: 'মাত্র একবারের ধাপ — এরপর থেকে macOS প্রতিবার স্বাভাবিকভাবেই KeepVoice খুলবে।',
  },
  ms: {
    locale: 'ms',
    dir: 'ltr',
    visualAriaLabel:
      'Panduan visual System Settings macOS yang menunjukkan Privacy & Security dan butang Open Anyway untuk KeepVoice.app.',
    windowTitle: 'System Settings',
    windowPlatform: 'macOS',
    sidebarGeneral: 'General',
    sidebarAppearance: 'Appearance',
    sidebarPrivacySecurity: 'Privacy & Security',
    sidebarDesktopDock: 'Desktop & Dock',
    securityHeading: 'Security',
    scrollHint: 'Tatal ke bawah untuk cari ini',
    allowAppsLabel: 'Benarkan aplikasi daripada',
    allowAppsValue: 'App Store & Known Developers',
    blockedMessage: '“KeepVoice.app” telah disekat untuk melindungi Mac anda.',
    notNotarizedHint: 'Belum dinotarikan Apple · Klik untuk luluskan sekali',
    openAnywayButton: 'Open Anyway',
    visualFooterTip:
      'Selepas klik Open Anyway, masukkan kata laluan Mac atau Touch ID anda dan sahkan Open. macOS akan mengingati pilihan ini.',
    compactTitle: 'Kelulusan pelancaran pertama diperlukan (belum dinotarikan Apple)',
    compactBody:
      'Apple mengenakan bayaran $99/tahun untuk penotarian Developer ID. Selepas menyeret KeepVoice.app ke Applications, cuba buka sekali, kemudian buka System Settings → Privacy & Security dan klik Open Anyway:',
    fullKicker: 'Nota Penting Pelancaran Pertama · Binaan Sumber Terbuka Tanpa Tandatangan',
    fullHeading: 'Belum dinotarikan Apple — luluskan sekali dalam macOS System Settings',
    fullBody:
      'Apple memerlukan keahlian berbayar Apple Developer Program ($99/tahun) untuk menotarikan aplikasi macOS. Kerana Keep Voice bermula 100% percuma tanpa tajaan, binaan Mac belum dinotarikan lagi. Kod sumber penuh terbuka di GitHub (GPL-3.0-or-later) dan sifar panggilan rangkaian dibuat.',
    steps: [
      'Buka {macFilename}, seret KeepVoice.app ke folder Applications anda, dan klik dua kali sekali. Apabila disekat, klik Done.',
      'Buka System Settings → Privacy & Security, kemudian tatal ke bahagian Security.',
      'Klik Open Anyway di sebelah “KeepVoice.app” was blocked, sahkan dengan kata laluan Mac atau Touch ID, dan pilih Open.',
    ],
    oneTimeStepNote: 'Langkah sekali sahaja — macOS akan membuka KeepVoice seperti biasa selepas ini.',
  },
  id: {
    locale: 'id',
    dir: 'ltr',
    visualAriaLabel:
      'Panduan visual System Settings macOS yang menampilkan Privacy & Security serta tombol Open Anyway untuk KeepVoice.app.',
    windowTitle: 'System Settings',
    windowPlatform: 'macOS',
    sidebarGeneral: 'General',
    sidebarAppearance: 'Appearance',
    sidebarPrivacySecurity: 'Privacy & Security',
    sidebarDesktopDock: 'Desktop & Dock',
    securityHeading: 'Security',
    scrollHint: 'Gulir ke bawah untuk menemukannya',
    allowAppsLabel: 'Izinkan aplikasi dari',
    allowAppsValue: 'App Store & Known Developers',
    blockedMessage: '“KeepVoice.app” diblokir untuk melindungi Mac Anda.',
    notNotarizedHint: 'Belum dinotariskan Apple · Klik untuk menyetujui sekali',
    openAnywayButton: 'Open Anyway',
    visualFooterTip:
      'Setelah klik Open Anyway, masukkan kata sandi Mac atau Touch ID Anda lalu konfirmasi Open. macOS akan mengingat pilihan ini.',
    compactTitle: 'Persetujuan buka pertama kali diperlukan (belum dinotariskan Apple)',
    compactBody:
      'Apple mengenakan biaya $99/tahun untuk notarisasi Developer ID. Setelah menyeret KeepVoice.app ke Applications, coba buka sekali, lalu buka System Settings → Privacy & Security dan klik Open Anyway:',
    fullKicker: 'Catatan Penting Pertama Kali · Build Open-Source Tanpa Tanda Tangan Berbayar',
    fullHeading: 'Belum dinotariskan Apple — setujui sekali di macOS System Settings',
    fullBody:
      'Apple mewajibkan keanggotaan berbayar Apple Developer Program ($99/tahun) untuk menotariskan aplikasi macOS. Karena Keep Voice dimulai 100% gratis, build Mac ini belum dinotariskan. Kode sumber terbuka di GitHub (GPL-3.0-or-later) dan membuat nol panggilan jaringan setelah instalasi.',
    steps: [
      'Buka {macFilename}, seret KeepVoice.app ke folder Applications Anda, lalu klik dua kali sekali. Saat diblokir, klik Done.',
      'Buka System Settings → Privacy & Security, lalu gulir ke bawah ke bagian Security.',
      'Klik Open Anyway di samping “KeepVoice.app” was blocked, konfirmasi dengan kata sandi Mac atau Touch ID, lalu pilih Open.',
    ],
    oneTimeStepNote: 'Langkah satu kali saja — macOS akan membuka KeepVoice secara normal setelahnya.',
  },
  tr: {
    locale: 'tr',
    dir: 'ltr',
    visualAriaLabel:
      'KeepVoice.app için macOS Sistem Ayarları Privacy & Security paneli ve Open Anyway düğmesi görsel rehberi.',
    windowTitle: 'System Settings',
    windowPlatform: 'macOS',
    sidebarGeneral: 'General',
    sidebarAppearance: 'Appearance',
    sidebarPrivacySecurity: 'Privacy & Security',
    sidebarDesktopDock: 'Desktop & Dock',
    securityHeading: 'Security',
    scrollHint: 'Bulmak için aşağı kaydırın',
    allowAppsLabel: 'Uygulamalara izin ver',
    allowAppsValue: 'App Store & Known Developers',
    blockedMessage: 'Mac’inizi korumak için “KeepVoice.app” engellendi.',
    notNotarizedHint: 'Henüz Apple noter onaylı değil · Bir kez onaylamak için tıklayın',
    openAnywayButton: 'Open Anyway',
    visualFooterTip:
      'Open Anyway seçeneğine tıkladıktan sonra Mac parolanızı veya Touch ID’yi girin ve Open ile onaylayın.',
    compactTitle: 'İlk açılışta tek seferlik onay gerekir (henüz Apple noter onaylı değil)',
    compactBody:
      'Apple, Developer ID noter onayı için yıllık $99 ücret almaktadır. KeepVoice.app uygulamasını Applications klasörüne sürükledikten sonra bir kez açmayı deneyin, ardından System Settings → Privacy & Security içinde Open Anyway düğmesine tıklayın:',
    fullKicker: 'Önemli İlk Açılış Notu · İmzalanmamış Açık Kaynak Derleme',
    fullHeading: 'Henüz Apple noter onaylı değil — macOS Ayarlarında bir kez onaylayın',
    fullBody:
      'Apple, macOS uygulamalarının Gatekeeper uyarısı olmadan açılması için ücretli Apple Developer Program üyeliği ($99/yıl) şartı koşar. Keep Voice %100 ücretsiz başladığı için Mac derlemesi henüz noter onaylı değildir. Tüm kaynak kod GitHub üzerinde açıktır (GPL-3.0-or-later) ve kurulum sonrası sıfır ağ bağlantısı kurar.',
    steps: [
      '{macFilename} dosyasını açın, KeepVoice.app uygulamasını Applications klasörüne sürükleyin ve bir kez çift tıklayın. Engellendiğinde Done düğmesine tıklayın.',
      'System Settings → Privacy & Security bölümünü açın ve aşağı kaydırarak Security kısmına gelin.',
      '“KeepVoice.app” engellendi mesajının yanındaki Open Anyway düğmesine tıklayın, Mac parolası veya Touch ID ile onaylayıp Open seçeneğini seçin.',
    ],
    oneTimeStepNote: 'Tek seferlik adım — sonrasında macOS KeepVoice uygulamasını her zaman normal açar.',
  },
};

export const MAC_PAGE_BY_LOCALE: Record<Exclude<SiteLocale, 'en'>, PriorityPageContent> = {
  de: {
    id: 'mac',
    lang: 'de',
    dir: 'ltr',
    pageTitle: 'Offline Musik-Entferner für Mac (Apple Silicon & Intel) — keep-voice.com',
    kicker: 'Native macOS Desktop-App · Apple Silicon & Intel',
    headlinePrimary: 'Der Musik-Entferner für Mac,',
    headlineAccent: 'der komplett offline arbeitet.',
    subheadline:
      'Bereinigen Sie lange Vorträge, 4K-MOVs und ganze Ordner direkt auf Ihrem Mac mit Balanced- oder Max-Power-Tempo. Kleiner .dmg-Download ohne Gigabyte-Ballast und 100 % kostenlos & Open Source (GPL-3.0-or-later).',
    primaryCta: 'Für Mac laden (.dmg)',
    primaryAction: 'desktop',
    secondaryCta: 'Zuerst im Browser testen',
    secondaryAction: 'studio',
    microTrust: '100 % kostenlos & unbegrenzt · Apple Silicon & Intel · Keine Schlüssel oder Telemetrie',
    proofItems: [
      'Kompaktes natives .dmg-Setup',
      'Balanced- oder Max-Power-CPU-Modus',
      'Drag-&-Drop-Warteschlange & Nummerierung',
      '100 % offline — null Netzwerkaufrufe',
    ],
    sectionHeading: 'Schnell und nativ auf jedem macOS-Rechner.',
    sectionSubheading:
      'Keine Browser-Speicherlimits, keine 500-MB-Uploadgrenze und kein monatliches Abo.',
    highlights: [
      {
        title: 'Balanced vs. Max-Power-Geschwindigkeit',
        body: 'Nutzen Sie Balanced für leises Arbeiten nebenbei oder Max Power, um mit allen CPU-Kernen lange Stapel so schnell wie möglich abzuschließen.',
      },
      {
        title: 'Ganze Ordner per Drag & Drop',
        body: 'Ziehen Sie ein einzelnes Video oder zwanzig Episoden ins Fenster. Reihenfolge anpassen, 01_ / 02_ wählen und nacheinander bereinigen.',
      },
      {
        title: 'Originale 4K-Schärfe bleibt unangetastet',
        body: 'Ihre Originaldatei bleibt strikt schreibgeschützt. keep-voice.com kopiert den Videostream ohne Neucodierung in Ihren Zielordner.',
      },
    ],
    comparisonTitle: 'Browser-Studio vs. Mac Desktop-App',
    comparisonLeftCol: 'Mac Desktop-App (.dmg)',
    comparisonRightCol: 'Kostenloses Browser-Studio',
    comparisonRows: [
      {
        feature: 'Lange & 4K-Videos',
        keepVoice: 'In einer einzigen verlustfreien Datei verarbeitet (16 GB RAM ab ~1 Stunde empfohlen)',
        others: 'Teilt große Dateien automatisch in sichere Browser-Teile auf',
      },
      {
        feature: 'Ordner-Warteschlange',
        keepVoice: 'Ganze Ordner per Drag & Drop mit 01_, 02_ Nummerierung',
        others: 'Jeweils ein Video gleichzeitig',
      },
      {
        feature: 'CPU-Steuerung',
        keepVoice: 'Balanced oder Max-Power-Modus',
        others: 'Einzelner Browser-Tab',
      },
      {
        feature: 'Preis & Lizenz',
        keepVoice: 'KOSTENLOS & Open Source (GPL-3.0-or-later) · Unbegrenzte Macs',
        others: 'Jederzeit KOSTENLOS · Ohne Installation',
      },
    ],
    faqHeading: 'Häufige Fragen zur Mac-App',
    faqs: [
      {
        question: 'Läuft die App auf Apple Silicon (M1/M2/M3/M4) und Intel-Macs?',
        answer:
          'Ja. Die schlanke Multi-Core-Engine läuft nativ auf Apple Silicon und Intel ohne riesige KI-Downloads. Bei Videos über ~1 Stunde werden 16 GB RAM empfohlen.',
      },
      {
        question: 'Gibt es Testlimits oder Lizenzschlüssel?',
        answer:
          'Nein. Alle Funktionen inklusive Ordner-Warteschlange und Max-Power-Modus funktionieren ab dem Start völlig frei.',
      },
      {
        question: 'Warum zeigt macOS beim ersten Start eine Sicherheitsmeldung?',
        answer:
          'Apple verlangt 99 $/Jahr für die Developer-Notarisierung. Ziehen Sie KeepVoice.app in Programme, öffnen Sie es einmal und klicken Sie dann unter Systemeinstellungen → Datenschutz & Sicherheit auf „Dennoch öffnen“.',
      },
    ],
    ctaBannerTitle: 'Bereit für unbegrenztes Offline-Reinigen am Mac?',
    ctaBannerBody:
      'Laden Sie den kostenlosen macOS-.dmg-Installer herunter und bereinigen Sie lange Videos und ganze Ordner komplett offline.',
  },

  fr: {
    id: 'mac',
    lang: 'fr',
    dir: 'ltr',
    pageTitle: 'Suppresseur de musique hors ligne pour Mac (Apple Silicon & Intel) — keep-voice.com',
    kicker: 'Application macOS native · Apple Silicon & Intel',
    headlinePrimary: 'L’outil anti-musique pour Mac',
    headlineAccent: 'qui fonctionne 100 % hors ligne.',
    subheadline:
      'Traitez de longues conférences, des fichiers 4K MOV et des dossiers complets directement sur Mac avec les modes Balanced ou Max Power. Téléchargement .dmg léger et 100 % gratuit & open source (GPL-3.0-or-later).',
    primaryCta: 'Télécharger pour Mac (.dmg)',
    primaryAction: 'desktop',
    secondaryCta: 'Tester dans le navigateur',
    secondaryAction: 'studio',
    microTrust: '100 % gratuit & sans restriction · Apple Silicon & Intel · Sans clé ni télémétrie',
    proofItems: [
      'Installateur .dmg natif léger',
      'Modes CPU Balanced ou Max Power',
      'File par dossier + numérotation 01_, 02_',
      '100 % hors ligne — zéro appel réseau',
    ],
    sectionHeading: 'Conçu pour être rapide et fluide sur macOS.',
    sectionSubheading:
      'Aucune limite de mémoire d’onglet, aucune limite de 500 Mo ni abonnement mensuel.',
    highlights: [
      {
        title: 'Vitesse Balanced ou Max Power',
        body: 'Restez en Balanced pour garder votre Mac silencieux ou activez Max Power pour exploiter tous les cœurs CPU sur de longues séries.',
      },
      {
        title: 'Glisser-déposer de dossiers entiers',
        body: 'Déposez une vidéo ou vingt épisodes d’un coup, choisissez la numérotation 01_, 02_ et laissez la file tout nettoyer automatiquement.',
      },
      {
        title: 'Netteté 4K d’origine préservée',
        body: 'Votre vidéo source reste intacte en lecture seule. keep-voice.com copie le flux vidéo sans ré-encodage dans votre dossier de sortie.',
      },
    ],
    comparisonTitle: 'Studio navigateur vs App Mac',
    comparisonLeftCol: 'App Mac (.dmg)',
    comparisonRightCol: 'Studio navigateur gratuit',
    comparisonRows: [
      {
        feature: 'Vidéos longues & 4K',
        keepVoice: 'Fichier unique sans perte (16 Go de RAM conseillés au-delà d’~1 h)',
        others: 'Découpe automatiquement en parties sûres dans le navigateur',
      },
      {
        feature: 'Traitement par lot',
        keepVoice: 'Glisser-déposer de dossiers avec préfixes 01_, 02_',
        others: 'Une vidéo à la fois',
      },
      {
        feature: 'Puissance CPU',
        keepVoice: 'Balanced ou Max Power multi-cœurs',
        others: 'Un seul onglet navigateur',
      },
      {
        feature: 'Prix & licence',
        keepVoice: 'GRATUIT & open source (GPL-3.0-or-later)',
        others: 'GRATUIT sans installation',
      },
    ],
    faqHeading: 'Questions sur l’application Mac',
    faqs: [
      {
        question: 'Est-ce compatible Apple Silicon (M1/M2/M3/M4) et Mac Intel ?',
        answer:
          'Oui, le moteur multi-cœurs fonctionne nativement sur Apple Silicon et Intel. 16 Go de RAM sont recommandés au-delà d’environ 1 heure.',
      },
      {
        question: 'Y a-t-il des clés de licence ou une version d’essai limitée ?',
        answer: 'Non, toutes les fonctions sont gratuites et illimitées dès l’ouverture.',
      },
      {
        question: 'Pourquoi macOS demande-t-il « Ouvrir quand même » au premier lancement ?',
        answer:
          'Apple facture 99 $/an pour la notarisation Developer ID. Glissez KeepVoice.app dans Applications, ouvrez-le une fois puis cliquez sur « Ouvrir quand même » dans Réglages Système → Confidentialité et sécurité.',
      },
    ],
    ctaBannerTitle: 'Prêt pour un nettoyage hors ligne illimité sur Mac ?',
    ctaBannerBody:
      'Téléchargez l’installateur .dmg gratuit et traitez vos vidéos longues ou dossiers entiers sans connexion.',
  },

  ar: {
    id: 'mac',
    lang: 'ar',
    dir: 'rtl',
    pageTitle: 'برنامج إزالة الموسيقى من الفيديو للماك بدون إنترنت — keep-voice.com',
    kicker: 'تطبيق macOS أصلي · Apple Silicon و Intel',
    headlinePrimary: 'أداة إزالة الموسيقى للماك',
    headlineAccent: 'التي تعمل بالكامل بدون إنترنت.',
    subheadline:
      'عالج المحاضرات الطويلة وفيديوهات 4K والمجلدات الكاملة مباشرة على جهاز Mac بوضع Balanced أو Max Power. حزمة .dmg خفيفة ومجانية 100% ومفتوحة المصدر (GPL-3.0-or-later).',
    primaryCta: 'تحميل للماك (.dmg)',
    primaryAction: 'desktop',
    secondaryCta: 'جرّب في المتصفح أولاً',
    secondaryAction: 'studio',
    microTrust: 'مجاني 100% وبلا قيود · Apple Silicon و Intel · بدون مفاتيح ترخيص أو تتبع',
    proofItems: [
      'ملف تثبيت .dmg أصلي وخفيف',
      'وضع المعالج Balanced أو Max Power',
      'قائمة مجلدات بالسحب والإفلات',
      'بدون إنترنت 100% — صفر اتصالات شبكة',
    ],
    sectionHeading: 'مصمم ليعمل بسرعة وكفاءة على macOS.',
    sectionSubheading: 'بدون حدود ذاكرة المتصفح، وبدون حد 500 MB أو اشتراكات شهرية.',
    highlights: [
      {
        title: 'سرعة Balanced أو Max Power',
        body: 'اختر Balanced للعمل الهادئ أثناء استخدامك للجهاز، أو فعّل Max Power لاستخدام كامل أنوية المعالج في الملفات الطويلة.',
      },
      {
        title: 'سحب وإفلات مجلدات كاملة',
        body: 'أفلت فيديو واحداً أو عشرين مقطعاً دفعة واحدة مع ترقيم تلقائي 01_ و 02_ في مجلد الحفظ.',
      },
      {
        title: 'جودة 4K الأصلية كما هي',
        body: 'الملف الأصلي يبقى للقراءة فقط ولا يُمسّ، ويتم نسخ مسار الفيديو دون إعادة ضغط.',
      },
    ],
    comparisonTitle: 'استوديو المتصفح مقابل تطبيق الماك',
    comparisonLeftCol: 'تطبيق Mac (.dmg)',
    comparisonRightCol: 'استوديو المتصفح المجاني',
    comparisonRows: [
      {
        feature: 'الفيديوهات الطويلة و 4K',
        keepVoice: 'ملف واحد كامل بدون فقدان جودة (يُنصح بـ 16 GB RAM فوق ~ساعة)',
        others: 'يقسّم الملفات الكبيرة تلقائياً إلى أجزاء آمنة',
      },
      {
        feature: 'تنظيف المجلدات',
        keepVoice: 'سحب وإفلات مجلدات كاملة مع ترقيم 01_, 02_',
        others: 'فيديو واحد في كل مرة',
      },
      {
        feature: 'السعر والترخيص',
        keepVoice: 'مجاني ومفتوح المصدر (GPL-3.0-or-later)',
        others: 'مجاني دائماً بدون تثبيت',
      },
    ],
    faqHeading: 'أسئلة شائعة حول تطبيق Mac',
    faqs: [
      {
        question: 'هل يعمل على معالجات Apple Silicon و Intel؟',
        answer:
          'نعم، يعمل بسلاسة على M1/M2/M3/M4 وIntel. وللفيديوهات الأطول من ساعة يُنصح بـ 16 GB RAM.',
      },
      {
        question: 'لماذا يطلب macOS الموافقة في التشغيل الأول؟',
        answer:
          'تفرض Apple رسوماً قدرها $99 سنوياً للتوثيق. اسحب KeepVoice.app إلى Applications، وافتحه مرة، ثم اختر Open Anyway من إعدادات الخصوصية والأمان.',
      },
    ],
    ctaBannerTitle: 'جاهز لتنظيف الفيديوهات الطويلة على Mac بدون إنترنت؟',
    ctaBannerBody: 'حمّل مثبّت .dmg المجاني واعمل على فيديوهاتك ومجلداتك محلياً بالكامل.',
  },

  ur: {
    id: 'mac',
    lang: 'ur',
    dir: 'rtl',
    pageTitle: 'Mac کے لیے آف لائن ویڈیو میوزک ریموور (Apple Silicon اور Intel) — keep-voice.com',
    kicker: 'مقامی macOS ڈیسک ٹاپ ایپ · Apple Silicon اور Intel',
    headlinePrimary: 'Mac کے لیے میوزک ریموور',
    headlineAccent: 'جو مکمل طور پر آف لائن چلتا ہے۔',
    subheadline:
      'طویل لیکچرز، 4K MOVs اور پورے فولڈرز کو براہِ راست اپنے Mac پر Balanced یا Max Power رفتار سے صاف کریں۔ ہلکا .dmg ڈاؤن لوڈ اور GPL-3.0-or-later کے تحت 100% مفت۔',
    primaryCta: 'Mac کے لیے ڈاؤن لوڈ (.dmg)',
    primaryAction: 'desktop',
    secondaryCta: 'پہلے براؤزر میں آزمائیں',
    secondaryAction: 'studio',
    microTrust: '100% مفت اور بلا قید · Apple Silicon اور Intel · صفر لائسنس کیز',
    proofItems: [
      'ہلکا مقامی .dmg انسٹالر',
      'Balanced یا Max Power سی پی یو موڈ',
      'ڈریگ اینڈ ڈراپ بیچ فولڈر قطار',
      '100% آف لائن — صفر نیٹ ورک کالز',
    ],
    sectionHeading: 'macOS پر تیز اور مقامی تجربے کے لیے تیار کردہ۔',
    sectionSubheading: 'نہ براؤزر میموری کی حد، نہ 500 MB اپ لوڈ قید، اور نہ ماہانہ فیس۔',
    highlights: [
      {
        title: 'Balanced بمقابلہ Max Power رفتار',
        body: 'کام کے دوران خاموش ملٹی ٹاسکنگ کے لیے Balanced رکھیں یا پوری رفتار کے لیے Max Power چنیں۔',
      },
      {
        title: 'پورے فولڈرز ڈریگ اینڈ ڈراپ کریں',
        body: 'ایک ویڈیو یا بیس اقساط ایک ساتھ ڈالیں، 01_، 02_ نمبرنگ چنیں اور قطار کو خودکار صاف ہونے دیں۔',
      },
      {
        title: 'اصل 4K تصویر 100% محفوظ',
        body: 'آپ کی اصل فائل صرف پڑھنے کے لیے رہتی ہے اور ویڈیو اسٹریم بغیر ری انکوڈنگ محفوظ ہوتا ہے۔',
      },
    ],
    comparisonTitle: 'براؤزر اسٹوڈیو بمقابلہ Mac ڈیسک ٹاپ ایپ',
    comparisonLeftCol: 'Mac ڈیسک ٹاپ ایپ (.dmg)',
    comparisonRightCol: 'مفت براؤزر اسٹوڈیو',
    comparisonRows: [
      {
        feature: 'طویل اور 4K ویڈیوز',
        keepVoice: 'ایک ہی فائل میں بغیر تقسیم (1 گھنٹے سے زائد کے لیے 16 GB RAM تجویز کردہ)',
        others: 'بڑی فائلیں محفوظ حصوں میں تقسیم ہوتی ہیں',
      },
      {
        feature: 'فولڈر بیچ قطار',
        keepVoice: 'پورے فولڈرز 01_، 02_ نمبرنگ کے ساتھ',
        others: 'ایک وقت میں ایک ویڈیو',
      },
      {
        feature: 'قیمت اور لائسنس',
        keepVoice: 'مفت اور اوپن سورس (GPL-3.0-or-later)',
        others: 'بلا انسٹالیشن ہمیشہ مفت',
      },
    ],
    faqHeading: 'Mac ڈیسک ٹاپ ایپ کے سوالات',
    faqs: [
      {
        question: 'کیا یہ Apple Silicon اور Intel دونوں Macs پر چلتی ہے؟',
        answer:
          'جی ہاں، یہ M1/M2/M3/M4 اور Intel دونوں پر چلتا ہے۔ 1 گھنٹے سے لمبی ویڈیوز کے لیے 16 GB RAM تجویز کی جاتی ہے۔',
      },
      {
        question: 'پہلی بار چلاتے وقت macOS Open Anyway کیوں پوچھتا ہے؟',
        answer:
          'Apple نوٹرائزیشن کے لیے $99/سال چارج کرتا ہے۔ KeepVoice.app کو Applications میں ڈال کر ایک بار کھولیں، پھر System Settings → Privacy & Security میں Open Anyway دبائیں۔',
      },
    ],
    ctaBannerTitle: 'Mac پر لامحدود آف لائن صفائی کے لیے تیار ہیں؟',
    ctaBannerBody: 'مفت macOS .dmg انسٹالر ڈاؤن لوڈ کریں اور لمبی ویڈیوز یا پورے فولڈرز آف لائن صاف کریں۔',
  },

  fa: {
    id: 'mac',
    lang: 'fa',
    dir: 'rtl',
    pageTitle: 'حذف موسیقی ویدیو آفلاین برای Mac (Apple Silicon و Intel) — keep-voice.com',
    kicker: 'برنامه بومی macOS · Apple Silicon و Intel',
    headlinePrimary: 'ابزار حذف موسیقی برای Mac',
    headlineAccent: 'که کاملاً آفلاین کار می‌کند.',
    subheadline:
      'سخنرانی‌های طولانی، فایل‌های 4K MOV و پوشه‌های کامل را مستقیماً روی مک با حالت Balanced یا Max Power پردازش کنید. نصب‌کننده سبک .dmg و ۱۰۰٪ رایگان (GPL-3.0-or-later).',
    primaryCta: 'دانلود برای Mac (.dmg)',
    primaryAction: 'desktop',
    secondaryCta: 'ابتدا در مرورگر آزمایش کنید',
    secondaryAction: 'studio',
    microTrust: '۱۰۰٪ رایگان و نامحدود · Apple Silicon و Intel · بدون کلید یا ردیابی',
    proofItems: [
      'نصب‌کننده سبک .dmg بومی',
      'حالت‌های پردازنده Balanced یا Max Power',
      'صف پوشه با کشیدن و رها کردن',
      '۱۰۰٪ آفلاین — صفر تماس شبکه‌ای',
    ],
    sectionHeading: 'سریع و بومی روی macOS.',
    sectionSubheading: 'بدون محدودیت حافظه مرورگر، بدون سقف ۵۰۰ مگابایت و بدون اشتراک ماهانه.',
    highlights: [
      {
        title: 'سرعت Balanced در برابر Max Power',
        body: 'در حالت Balanced مک شما آرام می‌ماند و در Max Power از تمام هسته‌های CPU استفاده می‌شود.',
      },
      {
        title: 'کشیدن و رها کردن کل پوشه‌ها',
        body: 'یک ویدیو یا ده‌ها قسمت را یک‌جا رها کنید و با شماره‌گذاری خودکار 01_، 02_ خروجی بگیرید.',
      },
      {
        title: 'کیفیت اصلی 4K دست‌نخورده',
        body: 'فایل اصلی فقط خواندنی است و تصویر بدون فشرده‌سازی مجدد کپی می‌شود.',
      },
    ],
    comparisonTitle: 'استودیو مرورگر در برابر برنامه Mac',
    comparisonLeftCol: 'برنامه Mac (.dmg)',
    comparisonRightCol: 'استودیو مرورگر رایگان',
    comparisonRows: [
      {
        feature: 'ویدیوهای طولانی و 4K',
        keepVoice: 'در یک فایل یکپارچه (۱۶ گیگابایت رم بالای ~۱ ساعت توصیه می‌شود)',
        others: 'فایل‌های بزرگ در مرورگر به بخش‌ها تقسیم می‌شوند',
      },
      {
        feature: 'پردازش پوشه',
        keepVoice: 'کل پوشه‌ها با شماره‌گذاری خودکار 01_, 02_',
        others: 'هر بار یک ویدیو',
      },
      {
        feature: 'قیمت و مجوز',
        keepVoice: 'رایگان و متن‌باز (GPL-3.0-or-later)',
        others: 'همیشه رایگان بدون نصب',
      },
    ],
    faqHeading: 'سوالات متداول برنامه Mac',
    faqs: [
      {
        question: 'آیا روی Apple Silicon و Intel کار می‌کند؟',
        answer:
          'بله، روی سری M1 تا M4 و پردازنده‌های Intel اجرا می‌شود. برای ویدیوهای بالای ~۱ ساعت، ۱۶ گیگابایت رم پیشنهاد می‌شود.',
      },
      {
        question: 'چرا macOS در اولین اجرا Open Anyway می‌خواهد؟',
        answer:
          'اپل برای تأیید Developer ID سالانه ۹۹ دلار می‌گیرد. KeepVoice.app را به Applications ببرید، یک‌بار باز کنید و در Privacy & Security گزینه Open Anyway را بزنید.',
      },
    ],
    ctaBannerTitle: 'آماده پاک‌سازی آفلاین و نامحدود در Mac هستید؟',
    ctaBannerBody: 'نصب‌کننده رایگان macOS .dmg را دانلود کرده و کاملاً آفلاین استفاده کنید.',
  },

  bn: {
    id: 'mac',
    lang: 'bn',
    dir: 'ltr',
    pageTitle: 'Mac-এর জন্য অফলাইন ভিডিও মিউজিক রিমুভার (Apple Silicon ও Intel) — keep-voice.com',
    kicker: 'নেটিভ macOS ডেস্কটপ অ্যাপ · Apple Silicon ও Intel',
    headlinePrimary: 'Mac-এর জন্য মিউজিক রিমুভার',
    headlineAccent: 'যা সম্পূর্ণ অফলাইনে কাজ করে।',
    subheadline:
      'দীর্ঘ লেকচার, 4K MOV এবং পুরো ফোল্ডার সরাসরি আপনার Mac-এ Balanced বা Max Power গতিতে প্রসেস করুন। ছোট .dmg ইনস্টলার ও GPL-3.0-or-later অধীনে ১০০% বিনামূল্যে।',
    primaryCta: 'Mac-এর জন্য ডাউনলোড (.dmg)',
    primaryAction: 'desktop',
    secondaryCta: 'আগে ব্রাউজারে পরীক্ষা করুন',
    secondaryAction: 'studio',
    microTrust: '১০০% বিনামূল্যে ও সীমাহীন · Apple Silicon ও Intel · কোনো কী বা টেলিমেট্রি নেই',
    proofItems: [
      'হালকা নেটিভ .dmg সেটআপ',
      'Balanced বা Max Power CPU মোড',
      'ড্র্যাগ ও ড্রপ ব্যাচ ফোল্ডার কিউ',
      '১০০% অফলাইন — শূন্য নেটওয়ার্ক কল',
    ],
    sectionHeading: 'macOS-এ দ্রুত ও সহজ ব্যবহারের জন্য তৈরি।',
    sectionSubheading: 'ব্রাউজার মেমরি সীমা, ৫০০ MB আপলোড ক্যাপ বা মাসিক সাবস্ক্রিপশন নেই।',
    highlights: [
      {
        title: 'Balanced বনাম Max Power গতি',
        body: 'দৈনন্দিন কাজে নীরব পারফরম্যান্সের জন্য Balanced এবং সর্বোচ্চ গতির জন্য Max Power বেছে নিন।',
      },
      {
        title: 'পুরো ফোল্ডার ড্র্যাগ ও ড্রপ',
        body: 'একটি ভিডিও বা বিশটি পর্ব একসাথে ড্রপ করে 01_, 02_ নামকরণসহ পরিষ্কার আউটপুট পান।',
      },
      {
        title: 'মূল 4K স্বচ্ছতা অক্ষুণ্ন',
        body: 'মূল ফাইল শুধু পঠনযোগ্য থাকে এবং ছবি রি-এনকোড না করেই কপি হয়।',
      },
    ],
    comparisonTitle: 'ব্রাউজার স্টুডিও বনাম Mac অ্যাপ',
    comparisonLeftCol: 'Mac অ্যাপ (.dmg)',
    comparisonRightCol: 'বিনামূল্যে ব্রাউজার স্টুডিও',
    comparisonRows: [
      {
        feature: 'দীর্ঘ ও 4K ভিডিও',
        keepVoice: 'একক লসলেস ফাইলে প্রসেস হয় (~১ ঘণ্টার বেশি হলে ১৬ GB RAM সুপারিশকৃত)',
        others: 'বড় ফাইল স্বয়ংক্রিয়ভাবে অংশে ভাগ হয়',
      },
      {
        feature: 'ফোল্ডার ব্যাচ কিউ',
        keepVoice: '01_, 02_ নামকরণসহ পুরো ফোল্ডার',
        others: 'একবারে একটি ভিডিও',
      },
      {
        feature: 'মূল্য ও লাইসেন্স',
        keepVoice: 'বিনামূল্যে ও ওপেন সোর্স (GPL-3.0-or-later)',
        others: 'ইনস্টল ছাড়াই বিনামূল্যে',
      },
    ],
    faqHeading: 'Mac অ্যাপ সম্পর্কিত প্রশ্নোত্তর',
    faqs: [
      {
        question: 'এটি কি Apple Silicon ও Intel উভয় Mac-এ চলে?',
        answer:
          'হ্যাঁ, M1/M2/M3/M4 এবং Intel Mac-এ চলে। ~১ ঘণ্টার বেশি ভিডিওর জন্য ১৬ GB RAM সুপারিশকৃত।',
      },
      {
        question: 'প্রথমবার খোলার সময় macOS কেন Open Anyway চায়?',
        answer:
          'Apple নোটারাইজেশনের জন্য বছরে $99 নেয়। Applications ফোল্ডারে নিয়ে একবার খোলার চেষ্টা করুন, তারপর System Settings → Privacy & Security থেকে Open Anyway চাপুন।',
      },
    ],
    ctaBannerTitle: 'Mac-এ সীমাহীন অফলাইন ক্লিনআপের জন্য প্রস্তুত?',
    ctaBannerBody: 'বিনামূল্যে macOS .dmg ইনস্টলার ডাউনলোড করুন এবং সম্পূর্ণ অফলাইনে ব্যবহার করুন।',
  },

  ms: {
    id: 'mac',
    lang: 'ms',
    dir: 'ltr',
    pageTitle: 'Pembuang Muzik Video Luar Talian untuk Mac (Apple Silicon & Intel) — keep-voice.com',
    kicker: 'Aplikasi Desktop macOS Asli · Apple Silicon & Intel',
    headlinePrimary: 'Pembuang muzik untuk Mac',
    headlineAccent: 'yang berfungsi sepenuhnya di luar talian.',
    subheadline:
      'Proses kuliah panjang, 4K MOV, dan keseluruhan folder terus pada Mac anda dengan kelajuan Balanced atau Max Power. Pemasang .dmg ringan dan 100% percuma & sumber terbuka (GPL-3.0-or-later).',
    primaryCta: 'Muat Turun untuk Mac (.dmg)',
    primaryAction: 'desktop',
    secondaryCta: 'Uji di Pelayar Dahulu',
    secondaryAction: 'studio',
    microTrust: '100% percuma & tanpa had · Apple Silicon & Intel · Sifar kunci lesen',
    proofItems: [
      'Pemasang .dmg asli yang ringan',
      'Mod CPU Balanced atau Max Power',
      'Baris gilir folder seret & lepas',
      '100% luar talian — sifar panggilan rangkaian',
    ],
    sectionHeading: 'Dibina untuk rasa pantas dan asli pada macOS.',
    sectionSubheading: 'Tiada had RAM pelayar, tiada had muat naik 500 MB dan tiada langganan bulanan.',
    highlights: [
      {
        title: 'Kelajuan Balanced vs. Max Power',
        body: 'Pilih Balanced agar Mac kekal senyap semasa bekerja, atau Max Power untuk kelajuan teras CPU penuh.',
      },
      {
        title: 'Seret & Lepas Keseluruhan Folder',
        body: 'Masukkan satu video atau dua puluh episod sekaligus dengan penamaan 01_, 02_.',
      },
      {
        title: 'Ketajaman 4K Asal Terpelihara',
        body: 'Fail asal anda kekal baca-sahaja dan strim video disalin tanpa pemampatan semula.',
      },
    ],
    comparisonTitle: 'Studio Pelayar vs. Aplikasi Mac',
    comparisonLeftCol: 'Aplikasi Mac (.dmg)',
    comparisonRightCol: 'Studio Pelayar Percuma',
    comparisonRows: [
      {
        feature: 'Video Panjang & 4K',
        keepVoice: 'Satu fail tanpa kehilangan kualiti (16 GB RAM disyorkan melebihi ~1 jam)',
        others: 'Memecahkan fail besar secara automatik mengikut bahagian',
      },
      {
        feature: 'Baris Gilir Folder',
        keepVoice: 'Seret & lepas keseluruhan folder dengan 01_, 02_',
        others: 'Satu video pada satu masa',
      },
      {
        feature: 'Harga & Lesen',
        keepVoice: 'PERCUMA & sumber terbuka (GPL-3.0-or-later)',
        others: 'PERCUMA tanpa pemasangan',
      },
    ],
    faqHeading: 'Soalan Aplikasi Desktop Mac',
    faqs: [
      {
        question: 'Adakah ia berfungsi pada Apple Silicon dan Intel Mac?',
        answer:
          'Ya, berjalan lancar pada M1/M2/M3/M4 dan Intel. 16 GB RAM disyorkan untuk video melebihi ~1 jam.',
      },
      {
        question: 'Mengapa macOS meminta Open Anyway pada pelancaran pertama?',
        answer:
          'Apple mengenakan bayaran $99/tahun untuk penotarian. Seret KeepVoice.app ke Applications, buka sekali, kemudian klik Open Anyway di Privacy & Security.',
      },
    ],
    ctaBannerTitle: 'Bersedia untuk pembersihan luar talian tanpa had di Mac?',
    ctaBannerBody: 'Muat turun pemasang macOS .dmg percuma dan bersihkan video panjang tanpa internet.',
  },

  id: {
    id: 'mac',
    lang: 'id',
    dir: 'ltr',
    pageTitle: 'Penghapus Musik Video Offline untuk Mac (Apple Silicon & Intel) — keep-voice.com',
    kicker: 'Aplikasi Desktop macOS Asli · Apple Silicon & Intel',
    headlinePrimary: 'Penghapus musik untuk Mac',
    headlineAccent: 'yang bekerja sepenuhnya offline.',
    subheadline:
      'Proses kuliah panjang, 4K MOV, dan seluruh folder langsung di Mac Anda dengan kecepatan Balanced atau Max Power. Unduhan .dmg ringan dan 100% gratis & sumber terbuka (GPL-3.0-or-later).',
    primaryCta: 'Unduh untuk Mac (.dmg)',
    primaryAction: 'desktop',
    secondaryCta: 'Uji di Browser Dulu',
    secondaryAction: 'studio',
    microTrust: '100% gratis & tanpa batas · Apple Silicon & Intel · Nol kunci lisensi',
    proofItems: [
      'Pemasang .dmg asli yang ringkas',
      'Mode CPU Balanced atau Max Power',
      'Antrean batch folder seret & lepas',
      '100% offline — nol panggilan jaringan',
    ],
    sectionHeading: 'Dirancang agar cepat dan mulus di macOS.',
    sectionSubheading: 'Tanpa batas RAM tab browser, tanpa batas unggah 500 MB, dan tanpa langganan bulanan.',
    highlights: [
      {
        title: 'Kecepatan Balanced vs. Max Power',
        body: 'Pilih Balanced agar Mac tetap tenang saat Anda bekerja, atau aktifkan Max Power untuk memakai seluruh inti CPU.',
      },
      {
        title: 'Seret & Lepas Seluruh Folder',
        body: 'Jatuhkan satu atau dua puluh video sekaligus dengan penomoran otomatis 01_, 02_.',
      },
      {
        title: 'Ketajaman 4K Asli Terjaga',
        body: 'File asli hanya dibaca; aliran video disalin langsung tanpa pengodean ulang.',
      },
    ],
    comparisonTitle: 'Studio Browser vs. Aplikasi Mac',
    comparisonLeftCol: 'Aplikasi Mac (.dmg)',
    comparisonRightCol: 'Studio Browser Gratis',
    comparisonRows: [
      {
        feature: 'Video Panjang & 4K',
        keepVoice: 'Satu file utuh tanpa kehilangan kualitas (disarankan 16 GB RAM di atas ~1 jam)',
        others: 'Otomatis memecah file besar menjadi bagian aman',
      },
      {
        feature: 'Antrean Batch Folder',
        keepVoice: 'Seret & lepas seluruh folder dengan 01_, 02_',
        others: 'Satu video setiap kali',
      },
      {
        feature: 'Harga & Lisensi',
        keepVoice: 'GRATIS & sumber terbuka (GPL-3.0-or-later)',
        others: 'GRATIS tanpa instalasi',
      },
    ],
    faqHeading: 'Pertanyaan Aplikasi Mac',
    faqs: [
      {
        question: 'Apakah berfungsi di Apple Silicon dan Mac Intel?',
        answer:
          'Ya, berjalan native di M1/M2/M3/M4 maupun Intel. Disarankan 16 GB RAM untuk video di atas ~1 jam.',
      },
      {
        question: 'Mengapa macOS meminta Open Anyway saat dibuka pertama kali?',
        answer:
          'Apple mematok biaya $99/tahun untuk notarisasi. Seret KeepVoice.app ke Applications, buka sekali, lalu klik Open Anyway di System Settings → Privacy & Security.',
      },
    ],
    ctaBannerTitle: 'Siap membersihkan video offline tanpa batas di Mac?',
    ctaBannerBody: 'Unduh pemasang macOS .dmg gratis dan bersihkan video panjang atau seluruh folder secara offline.',
  },

  tr: {
    id: 'mac',
    lang: 'tr',
    dir: 'ltr',
    pageTitle: 'Mac için Çevrimdışı Video Müzik Kaldırıcı (Apple Silicon ve Intel) — keep-voice.com',
    kicker: 'Yerel macOS Masaüstü Uygulaması · Apple Silicon ve Intel',
    headlinePrimary: 'Mac için müzik kaldırıcı',
    headlineAccent: 'tamamen çevrimdışı çalışır.',
    subheadline:
      'Uzun dersleri, 4K MOV dosyalarını ve tüm klasörleri doğrudan Mac üzerinde Balanced veya Max Power hızıyla işleyin. Hafif .dmg kurulumu ve GPL-3.0-or-later ile %100 ücretsiz.',
    primaryCta: 'Mac için İndir (.dmg)',
    primaryAction: 'desktop',
    secondaryCta: 'Önce Tarayıcıda Dene',
    secondaryAction: 'studio',
    microTrust: '%100 ücretsiz ve sınırsız · Apple Silicon ve Intel · Sıfır anahtar veya telemetri',
    proofItems: [
      'Hafif yerel .dmg kurulumu',
      'Balanced veya Max Power CPU modu',
      'Sürükle-bırak klasör kuyruğu + numaralama',
      '%100 çevrimdışı — sıfır ağ bağlantısı',
    ],
    sectionHeading: 'macOS üzerinde hızlı ve doğal hissettirecek şekilde geliştirildi.',
    sectionSubheading: 'Tarayıcı sekmesi bellek sınırı, 500 MB yükleme limiti ve aylık abonelik yok.',
    highlights: [
      {
        title: 'Balanced ve Max Power Hızı',
        body: 'Çalışırken sessiz kalması için Balanced modunu, tüm CPU çekirdeklerini kullanmak için Max Power modunu seçin.',
      },
      {
        title: 'Tüm Klasörleri Sürükle ve Bırak',
        body: 'Tek bir video veya yirmi bölüm birden bırakın; 01_, 02_ sıralamasıyla art arda temizleyin.',
      },
      {
        title: 'Özgün 4K Netliği Korunur',
        body: 'Orijinal dosyanıza yalnızca okuma olarak dokunulur; video akışı yeniden sıkıştırılmadan kopyalanır.',
      },
    ],
    comparisonTitle: 'Tarayıcı Stüdyosu ve Mac Uygulaması',
    comparisonLeftCol: 'Mac Uygulaması (.dmg)',
    comparisonRightCol: 'Ücretsiz Tarayıcı Stüdyosu',
    comparisonRows: [
      {
        feature: 'Uzun ve 4K Videolar',
        keepVoice: 'Tek kayıpsız dosyada işlenir (~1 saat üzeri için 16 GB RAM önerilir)',
        others: 'Büyük dosyaları otomatik olarak güvenli parçalara böler',
      },
      {
        feature: 'Klasör Kuyruğu',
        keepVoice: '01_, 02_ adlandırmasıyla tüm klasörler',
        others: 'Tek seferde bir video',
      },
      {
        feature: 'Fiyat ve Lisans',
        keepVoice: 'ÜCRETSİZ ve açık kaynak (GPL-3.0-or-later)',
        others: 'Kurulum olmadan ÜCRETSİZ',
      },
    ],
    faqHeading: 'Mac Uygulaması Hakkında Sorular',
    faqs: [
      {
        question: 'Hem Apple Silicon hem Intel Mac bilgisayarlarda çalışır mı?',
        answer:
          'Evet. M1/M2/M3/M4 ve Intel işlemcilerde yerel olarak çalışır. ~1 saatin üzerindeki videolar için 16 GB RAM önerilir.',
      },
      {
        question: 'macOS ilk açılışta neden Open Anyway onayı istiyor?',
        answer:
          'Apple noter onayı için yıllık $99 ücret almaktadır. KeepVoice.app uygulamasını Applications klasörüne sürükleyin, bir kez açın ve Privacy & Security içinden Open Anyway seçeneğine tıklayın.',
      },
    ],
    ctaBannerTitle: 'Mac üzerinde sınırsız çevrimdışı temizliğe hazır mısınız?',
    ctaBannerBody: 'Ücretsiz macOS .dmg yükleyicisini indirin ve tüm klasörleri internetsiz temizleyin.',
  },
};

export const WINDOWS_PAGE_BY_LOCALE: Record<Exclude<SiteLocale, 'en'>, PriorityPageContent> = {
  de: {
    id: 'windows',
    lang: 'de',
    dir: 'ltr',
    pageTitle: 'Offline Musik-Entferner für Windows 10 & 11 — keep-voice.com',
    kicker: 'Sofort verfügbar für Windows 10 & 11 · 100 % offline',
    headlinePrimary: 'Hintergrundmusik unter Windows entfernen,',
    headlineAccent: 'ohne ein einziges Byte hochzuladen.',
    subheadline:
      'Während andere Tools Windows oft noch ankündigen, läuft keep-voice.com heute nativ auf Windows 10 & 11 – für lange Vorträge, 4K-MP4s und ganze Ordner offline.',
    primaryCta: 'Für Windows laden (.exe)',
    primaryAction: 'desktop',
    secondaryCta: 'Zuerst im Browser testen',
    secondaryAction: 'studio',
    microTrust: 'Windows 10 & 11 (.exe) · 100 % kostenlos & Open Source (GPL-3.0-or-later) · Keine Abos',
    proofItems: [
      'Nativer Windows 10 & 11 .exe-Installer',
      'Keine 500-MB-Uploadgrenze oder Wartezeit',
      'Ordner-Warteschlange & 01_, 02_ Benennung',
      'Balanced- oder Max-Power-Multi-Core-Modus',
    ],
    sectionHeading: 'Schnelle lokale Verarbeitung für Windows-PCs.',
    sectionSubheading:
      'Einzelne Clips oder ganze Ordner direkt von der Festplatte – mit ruhiger Minuten-Anzeige.',
    highlights: [
      {
        title: 'Heute verfügbar — keine Warteliste',
        body: 'Starten Sie den nativen Windows-.exe-Installer. In Sekunden einsatzbereit ohne Gigabyte-Downloads und komplett offline.',
      },
      {
        title: 'Multi-Core-Power ohne PC-Ruckler',
        body: 'Wählen Sie Balanced für flüssiges Weiterarbeiten oder Max Power für volle Mehrkern-Geschwindigkeit.',
      },
      {
        title: 'Stapelverarbeitung & klare Dateinamen',
        body: 'Ordner mit Unterricht, Vorträgen oder Interviews hineinziehen und saubere Kopien automatisch speichern lassen.',
      },
    ],
    comparisonTitle: 'keep-voice.com Windows-App vs. Cloud-Alternativen',
    comparisonLeftCol: 'keep-voice.com (Windows .exe)',
    comparisonRightCol: 'Cloud-Webkonverter',
    comparisonRows: [
      {
        feature: 'Native Windows-App',
        keepVoice: 'Sofort für Windows 10 & 11 (.exe) verfügbar',
        others: 'Oft nur Web oder „demnächst“',
      },
      {
        feature: 'Große 4K- & lange MP4-Dateien',
        keepVoice: 'Lokal an einem Stück bereinigt (16 GB RAM ab ~1 Stunde empfohlen)',
        others: 'Langsame Uploads oder 100–500-MB-Limits',
      },
      {
        feature: 'Kosten',
        keepVoice: 'KOSTENLOS & Open Source (GPL-3.0-or-later) · Null Lizenzschlüssel',
        others: 'Teure Monatsabos oder Minuten-Credits',
      },
    ],
    faqHeading: 'Fragen zur Windows-App',
    faqs: [
      {
        question: 'Funktioniert die App auf normalen Laptops ohne Gaming-Grafikkarte?',
        answer:
          'Ja. Die Multi-Core-Engine läuft schnell auf normalen Windows-CPUs. Ab etwa 1 Stunde Videolänge werden 16 GB RAM empfohlen.',
      },
      {
        question: 'Werden meine Originaldateien überschrieben?',
        answer:
          'Niemals. Originaldateien werden nur gelesen; saubere Kopien erhalten neue Namen im Zielordner.',
      },
    ],
    ctaBannerTitle: 'Lange Videos direkt unter Windows bereinigen.',
    ctaBannerBody: 'Kostenlosen Windows-.exe-Installer laden und komplette Ordner lokal verarbeiten.',
  },

  fr: {
    id: 'windows',
    lang: 'fr',
    dir: 'ltr',
    pageTitle: 'Suppresseur de musique hors ligne pour Windows 10 & 11 — keep-voice.com',
    kicker: 'Disponible aujourd’hui pour Windows 10 & 11 · 100 % hors ligne',
    headlinePrimary: 'Supprimez la musique de fond sur Windows',
    headlineAccent: 'sans envoyer un seul octet en ligne.',
    subheadline:
      'Traitez dès aujourd’hui de longues conférences, fichiers MP4 4K et dossiers entiers nativement sur Windows 10 et 11, 100 % hors ligne et open source (GPL-3.0-or-later).',
    primaryCta: 'Télécharger pour Windows (.exe)',
    primaryAction: 'desktop',
    secondaryCta: 'Tester dans le navigateur',
    secondaryAction: 'studio',
    microTrust: 'Windows 10 & 11 (.exe) · 100 % gratuit & open source · Sans clé ni abonnement',
    proofItems: [
      'Installateur natif Windows 10 & 11 (.exe)',
      'Aucune limite 500 Mo ni attente serveur',
      'File par dossier + numérotation 01_, 02_',
      'Modes CPU Balanced ou Max Power',
    ],
    sectionHeading: 'Traitement local rapide conçu pour les PC Windows.',
    sectionSubheading:
      'Nettoyez un clip ou des dossiers complets directement depuis votre disque dur.',
    highlights: [
      {
        title: 'Disponible maintenant — sans liste d’attente',
        body: 'Installez l’exécutable natif Windows en quelques secondes et travaillez hors connexion sans téléchargement massif.',
      },
      {
        title: 'Vitesse multi-cœurs maîtrisée',
        body: 'Gardez votre PC fluide en mode Balanced ou activez Max Power pour enchaîner rapidement vos longues vidéos.',
      },
      {
        title: 'File par lot & nommage intelligent',
        body: 'Déposez un dossier complet de cours ou d’entretiens et conservez vos originaux intacts.',
      },
    ],
    comparisonTitle: 'App Windows keep-voice.com vs Outils Cloud',
    comparisonLeftCol: 'keep-voice.com (Windows .exe)',
    comparisonRightCol: 'Convertisseurs cloud',
    comparisonRows: [
      {
        feature: 'App Windows native',
        keepVoice: 'Disponible dès aujourd’hui sur Windows 10 & 11 (.exe)',
        others: 'Souvent uniquement web',
      },
      {
        feature: 'Gros fichiers 4K & longs MP4',
        keepVoice: 'Nettoyage local d’un bloc (16 Go de RAM conseillés > ~1 h)',
        others: 'Envois lents et plafonds 100–500 Mo',
      },
      {
        feature: 'Tarif',
        keepVoice: 'GRATUIT & open source (GPL-3.0-or-later)',
        others: 'Abonnements mensuels coûteux',
      },
    ],
    faqHeading: 'Questions sur l’app Windows',
    faqs: [
      {
        question: 'L’app fonctionne-t-elle sur un PC portable standard sans carte graphique dédiée ?',
        answer:
          'Oui, elle s’appuie efficacement sur les processeurs Windows standards. 16 Go de RAM sont recommandés au-delà d’~1 heure.',
      },
      {
        question: 'Mes fichiers MP4 d’origine risquent-ils d’être écrasés ?',
        answer: 'Jamais. Les fichiers d’origine restent en lecture seule.',
      },
    ],
    ctaBannerTitle: 'Nettoyez vos longues vidéos localement sur Windows.',
    ctaBannerBody: 'Téléchargez l’installateur Windows .exe gratuit et travaillez 100 % hors ligne.',
  },

  ar: {
    id: 'windows',
    lang: 'ar',
    dir: 'rtl',
    pageTitle: 'برنامج إزالة الموسيقى لويندوز 10 و 11 بدون إنترنت — keep-voice.com',
    kicker: 'متاح اليوم لويندوز 10 و 11 · بدون إنترنت 100%',
    headlinePrimary: 'أزل الموسيقى الخلفية على Windows',
    headlineAccent: 'بدون رفع بايت واحد إلى الإنترنت.',
    subheadline:
      'يعمل keep-voice.com محلياً على Windows 10 و 11 اليوم لمعالجة المحاضرات الطويلة وملفات 4K MP4 والمجلدات الكاملة بدون إنترنت وبالمجان (GPL-3.0-or-later).',
    primaryCta: 'تحميل لويندوز (.exe)',
    primaryAction: 'desktop',
    secondaryCta: 'جرّب في المتصفح أولاً',
    secondaryAction: 'studio',
    microTrust: 'Windows 10 و 11 (.exe) · مجاني 100% ومفتوح المصدر · بدون مفاتيح أو اشتراكات',
    proofItems: [
      'مُثبّت Windows 10 و 11 (.exe) أصلي',
      'بدون حد 500 MB أو انتظار سحابي',
      'سحب وإفلات المجلدات مع ترقيم 01_, 02_',
      'وضع المعالج Balanced أو Max Power',
    ],
    sectionHeading: 'معالجة محلية سريعة مصممة لأجهزة Windows.',
    sectionSubheading: 'نظّف المقاطع الفردية أو المجلدات الكاملة مباشرة من القرص الصلب.',
    highlights: [
      {
        title: 'متاح الآن بدون قائمة انتظار',
        body: 'ثبّت ملف .exe على Windows في ثوانٍ واعمل بدون إنترنت للأبد.',
      },
      {
        title: 'سرعة متعددة الأنوية بدون تجميد الجهاز',
        body: 'اختر Balanced للعمل بسلاسة أو Max Power لأقصى سرعة ممكنة.',
      },
      {
        title: 'تسمية ذكية وقائمة مجلدات',
        body: 'أفلت مجلد دروس أو مقابلات بالكامل مع حماية تامة للملفات الأصلية.',
      },
    ],
    comparisonTitle: 'تطبيق Windows مقابل مواقع التحويل السحابية',
    comparisonLeftCol: 'keep-voice.com (Windows .exe)',
    comparisonRightCol: 'المواقع السحابية',
    comparisonRows: [
      {
        feature: 'تطبيق Windows أصلي',
        keepVoice: 'متاح اليوم لويندوز 10 و 11 (.exe)',
        others: 'غالباً عبر المتصفح فقط',
      },
      {
        feature: 'ملفات 4K والطويلة',
        keepVoice: 'تنظيف محلي كملف واحد (يُنصح بـ 16 GB RAM فوق ~ساعة)',
        others: 'رفع بطيء وحدود 100–500 MB',
      },
      {
        feature: 'التكلفة',
        keepVoice: 'مجاني ومفتوح المصدر (GPL-3.0-or-later)',
        others: 'اشتراكات شهرية متكررة',
      },
    ],
    faqHeading: 'أسئلة شائعة حول تطبيق Windows',
    faqs: [
      {
        question: 'هل يعمل على أجهزة اللابتوب العادية بدون كرت شاشة قوي؟',
        answer:
          'نعم، يعمل بكفاءة على معالجات Windows العادية. يُنصح بـ 16 GB RAM للملفات الأطول من ساعة.',
      },
      {
        question: 'هل سيتم استبدال ملفاتي الأصلية؟',
        answer: 'أبداً، الملفات الأصلية تبقى محفوظة وتُحفظ النسخ النظيفة بأسماء جديدة.',
      },
    ],
    ctaBannerTitle: 'نظّف الفيديوهات الطويلة محلياً على Windows.',
    ctaBannerBody: 'حمّل مثبّت Windows .exe المجاني واعمل على مجلداتك بالكامل بدون إنترنت.',
  },

  ur: {
    id: 'windows',
    lang: 'ur',
    dir: 'rtl',
    pageTitle: 'Windows 10 اور 11 کے لیے آف لائن ویڈیو میوزک ریموور — keep-voice.com',
    kicker: 'Windows 10 اور 11 کے لیے آج دستیاب · 100% آف لائن',
    headlinePrimary: 'Windows پر پس منظر کی موسیقی ہٹائیں',
    headlineAccent: 'بغیر ایک بائٹ اپ لوڈ کیے۔',
    subheadline:
      'keep-voice.com آج Windows 10 اور 11 پر مقامی طور پر چلتا ہے — طویل لیکچرز، 4K MP4 اور پورے فولڈرز کو بغیر انٹرنیٹ اور GPL-3.0-or-later کے تحت مفت صاف کرنے کے لیے۔',
    primaryCta: 'Windows کے لیے ڈاؤن لوڈ (.exe)',
    primaryAction: 'desktop',
    secondaryCta: 'پہلے براؤزر میں آزمائیں',
    secondaryAction: 'studio',
    microTrust: 'Windows 10 اور 11 (.exe) · 100% مفت اور اوپن سورس · صفر سبسکرپشن',
    proofItems: [
      'مقامی Windows 10 اور 11 .exe انسٹالر',
      'کوئی 500 MB اپ لوڈ کی حد نہیں',
      'ڈریگ اینڈ ڈراپ فولڈرز اور نمبرنگ',
      'Balanced یا Max Power ملٹی کور موڈ',
    ],
    sectionHeading: 'Windows PCs کے لیے تیز مقامی پروسیسنگ۔',
    sectionSubheading: 'براہِ راست ہارڈ ڈرائیو سے اکیلے کلپس یا پورے فولڈرز صاف کریں۔',
    highlights: [
      {
        title: 'ابھی دستیاب — کوئی انتظار فہرست نہیں',
        body: 'مقامی Windows .exe انسٹالر سیکنڈوں میں سیٹ اپ ہوتا ہے اور بغیر انٹرنیٹ چلتا ہے۔',
      },
      {
        title: 'PC کو سست کیے بغیر تیز رفتار',
        body: 'آسان ملٹی ٹاسکنگ کے لیے Balanced یا مکمل رفتار کے لیے Max Power منتخب کریں۔',
      },
      {
        title: 'بیچ قطار اور محفوظ نام',
        body: 'اسباق یا انٹرویوز کا پورا فولڈر ڈالیں اور اصل فائلوں کو محفوظ رکھتے ہوئے صاف کاپیاں پائیں۔',
      },
    ],
    comparisonTitle: 'keep-voice.com Windows ایپ بمقابلہ کلاؤڈ متبادل',
    comparisonLeftCol: 'keep-voice.com (Windows .exe)',
    comparisonRightCol: 'کلاؤڈ ویب کنورٹرز',
    comparisonRows: [
      {
        feature: 'مقامی Windows ایپ',
        keepVoice: 'Windows 10 اور 11 (.exe) کے لیے آج دستیاب',
        others: 'اکثر صرف ویب تک محدود',
      },
      {
        feature: 'بڑی 4K اور طویل MP4 فائلیں',
        keepVoice: 'ایک فائل میں مقامی صفائی (1 گھنٹے سے زائد کے لیے 16 GB RAM)',
        others: 'سست اپ لوڈز اور 100–500 MB حدود',
      },
      {
        feature: 'لاگت',
        keepVoice: 'مفت اور اوپن سورس (GPL-3.0-or-later)',
        others: 'ماہانہ سبسکرپشنز',
      },
    ],
    faqHeading: 'Windows ایپ کے سوالات',
    faqs: [
      {
        question: 'کیا یہ ایپ بغیر گیمنگ GPU والے عام لیپ ٹاپ پر چلتی ہے؟',
        answer:
          'جی ہاں، یہ عام Windows CPUs پر تیزی سے چلتی ہے۔ تقریباً 1 گھنٹے سے زائد ویڈیوز کے لیے 16 GB RAM تجویز کردہ ہے۔',
      },
      {
        question: 'کیا یہ میری اصل MP4 فائلوں کو اوور رائٹ کرے گی؟',
        answer: 'ہرگز نہیں، آپ کی اصل فائلیں محفوظ رہتی ہیں اور صاف کاپیاں نئے نام سے محفوظ ہوتی ہیں۔',
      },
    ],
    ctaBannerTitle: 'Windows پر طویل ویڈیوز مقامی طور پر صاف کریں۔',
    ctaBannerBody: 'مفت Windows .exe انسٹالر ڈاؤن لوڈ کریں اور پورے فولڈرز آف لائن صاف کریں۔',
  },

  fa: {
    id: 'windows',
    lang: 'fa',
    dir: 'rtl',
    pageTitle: 'حذف موسیقی ویدیو آفلاین برای Windows 10 و 11 — keep-voice.com',
    kicker: 'امروز در دسترس برای Windows 10 و 11 · ۱۰۰٪ آفلاین',
    headlinePrimary: 'حذف موسیقی پس‌زمینه در Windows',
    headlineAccent: 'بدون آپلود حتی یک بایت.',
    subheadline:
      'keep-voice.com همین امروز به‌صورت بومی روی Windows 10 و 11 اجرا می‌شود تا سخنرانی‌های طولانی، فایل‌های 4K و کل پوشه‌ها را آفلاین و رایگان (GPL-3.0-or-later) تمیز کند.',
    primaryCta: 'دانلود برای Windows (.exe)',
    primaryAction: 'desktop',
    secondaryCta: 'ابتدا در مرورگر آزمایش کنید',
    secondaryAction: 'studio',
    microTrust: 'Windows 10 و 11 (.exe) · ۱۰۰٪ رایگان و متن‌باز · بدون کلید یا اشتراک',
    proofItems: [
      'نصب‌کننده بومی Windows 10 و 11 (.exe)',
      'بدون محدودیت ۵۰۰ مگابایت یا صف ابری',
      'کشیدن و رها کردن پوشه با شماره‌گذاری',
      'حالت چند هسته‌ای Balanced یا Max Power',
    ],
    sectionHeading: 'پردازش محلی سریع برای رایانه‌های Windows.',
    sectionSubheading: 'تک کلیپ‌ها یا کل پوشه‌ها را مستقیم از هارد دیسک پاک‌سازی کنید.',
    highlights: [
      {
        title: 'هم‌اکنون آماده — بدون لیست انتظار',
        body: 'نصب‌کننده Windows .exe در چند ثانیه آماده می‌شود و بدون نیاز به اینترنت کار می‌کند.',
      },
      {
        title: 'قدرت چند هسته‌ای بدون کندی سیستم',
        body: 'برای کار روان حالت Balanced و برای بیشترین سرعت حالت Max Power را برگزینید.',
      },
      {
        title: 'صف دسته‌ای و نام‌گذاری هوشمند',
        body: 'کل یک پوشه را رها کنید و کپی‌های پاک را با حفظ نسخه اصلی تحویل بگیرید.',
      },
    ],
    comparisonTitle: 'برنامه Windows در برابر سرویس‌های ابری',
    comparisonLeftCol: 'keep-voice.com (Windows .exe)',
    comparisonRightCol: 'سایت‌های ابری',
    comparisonRows: [
      {
        feature: 'برنامه بومی Windows',
        keepVoice: 'آماده برای Windows 10 و 11 (.exe)',
        others: 'معمولاً فقط تحت وب',
      },
      {
        feature: 'فایل‌های بزرگ 4K و طولانی',
        keepVoice: 'پاک‌سازی محلی یک‌جا (۱۶ گیگابایت رم بالای ~۱ ساعت)',
        others: 'آپلود کند و سقف ۱۰۰ تا ۵۰۰ مگابایت',
      },
      {
        feature: 'هزینه',
        keepVoice: 'رایگان و متن‌باز (GPL-3.0-or-later)',
        others: 'اشتراک‌های ماهانه پرهزینه',
      },
    ],
    faqHeading: 'سوالات برنامه Windows',
    faqs: [
      {
        question: 'آیا روی لپ‌تاپ‌های معمولی بدون کارت گرافیک گیمینگ کار می‌کند؟',
        answer: 'بله، روی CPUهای استاندارد Windows سریع اجرا می‌شود (۱۶ گیگابایت رم بالای ~۱ ساعت توصیه می‌شود).',
      },
      {
        question: 'آیا فایل‌های اصلی من بازنویسی می‌شوند؟',
        answer: 'هرگز، فایل‌های اصلی تغییر نمی‌کنند.',
      },
    ],
    ctaBannerTitle: 'ویدیوهای طولانی را روی Windows محلی تمیز کنید.',
    ctaBannerBody: 'نصب‌کننده رایگان Windows .exe را دانلود کرده و کاملاً آفلاین کار کنید.',
  },

  bn: {
    id: 'windows',
    lang: 'bn',
    dir: 'ltr',
    pageTitle: 'Windows 10 ও 11-এর জন্য অফলাইন ভিডিও মিউজিক রিমুভার — keep-voice.com',
    kicker: 'Windows 10 ও 11-এ আজই উপলব্ধ · ১০০% অফলাইন',
    headlinePrimary: 'Windows-এ ব্যাকগ্রাউন্ড মিউজিক সরান',
    headlineAccent: 'এক বাইটও আপলোড না করেই।',
    subheadline:
      'keep-voice.com আজই Windows 10 ও 11-এ নেটিভভাবে চলে — দীর্ঘ লেকচার, 4K MP4 ও পুরো ফোল্ডার অফলাইনে ও বিনামূল্যে (GPL-3.0-or-later) পরিষ্কার করতে।',
    primaryCta: 'Windows-এর জন্য ডাউনলোড (.exe)',
    primaryAction: 'desktop',
    secondaryCta: 'আগে ব্রাউজারে পরীক্ষা করুন',
    secondaryAction: 'studio',
    microTrust: 'Windows 10 ও 11 (.exe) · ১০০% বিনামূল্যে ও ওপেন সোর্স · কোনো সাবস্ক্রিপশন নেই',
    proofItems: [
      'নেটিভ Windows 10 ও 11 .exe ইনস্টলার',
      'কোনো ৫০০ MB আপলোড সীমা নেই',
      'ড্র্যাগ ও ড্রপ ফোল্ডার কিউ ও নামকরণ',
      'Balanced বা Max Power মাল্টি-কোর মোড',
    ],
    sectionHeading: 'Windows PC-র জন্য দ্রুত স্থানীয় প্রসেসিং।',
    sectionSubheading: 'সরাসরি হার্ড ড্রাইভ থেকে একক ক্লিপ বা পুরো ফোল্ডার পরিষ্কার করুন।',
    highlights: [
      {
        title: 'এখনই উপলব্ধ — কোনো অপেক্ষমাণ তালিকা নেই',
        body: 'নেটিভ Windows .exe সেটআপ কয়েক সেকেন্ডে সম্পন্ন হয় এবং ইন্টারনেট ছাড়াই চলে।',
      },
      {
        title: 'PC ধীর না করেই মাল্টি-কোর গতি',
        body: 'স্বাভাবিক কাজের পাশাপাশি চালাতে Balanced এবং দ্রুত ফলাফলের জন্য Max Power ব্যবহার করুন।',
      },
      {
        title: 'ব্যাচ কিউ ও স্মার্ট নামকরণ',
        body: 'পুরো ক্লাস বা সাক্ষাৎকারের ফোল্ডার ড্রপ করুন; মূল ফাইল সম্পূর্ণ সুরক্ষিত থাকবে।',
      },
    ],
    comparisonTitle: 'keep-voice.com Windows অ্যাপ বনাম ক্লাউড সাইট',
    comparisonLeftCol: 'keep-voice.com (Windows .exe)',
    comparisonRightCol: 'ক্লাউড ওয়েব কনভার্টার',
    comparisonRows: [
      {
        feature: 'নেটিভ Windows অ্যাপ',
        keepVoice: 'Windows 10 ও 11 (.exe)-এর জন্য আজই উপলব্ধ',
        others: 'প্রায়ই শুধু ওয়েব বা অপেক্ষায়',
      },
      {
        feature: 'বড় 4K ও দীর্ঘ MP4 ফাইল',
        keepVoice: 'এক খণ্ডেই লোকালি পরিষ্কার (~১ ঘণ্টার বেশি হলে ১৬ GB RAM)',
        others: 'ধীর আপলোড ও ১০০–৫০০ MB সীমা',
      },
      {
        feature: 'খরচ',
        keepVoice: 'বিনামূল্যে ও ওপেন সোর্স (GPL-3.0-or-later)',
        others: 'মাসিক সাবস্ক্রিপশন ফি',
      },
    ],
    faqHeading: 'Windows অ্যাপ প্রশ্নোত্তর',
    faqs: [
      {
        question: 'সাধারণ ল্যাপটপে আলাদা গ্রাফিক্স কার্ড ছাড়া কি চলবে?',
        answer: 'হ্যাঁ, সাধারণ Windows CPU-তেই দ্রুত কাজ করে (~১ ঘণ্টার বেশি ভিডিওতে ১৬ GB RAM সুপারিশকৃত)।',
      },
      {
        question: 'আমার মূল ফাইল কি বদলে যাবে?',
        answer: 'কখনই না, মূল ফাইল অপরিবর্তিত থাকে।',
      },
    ],
    ctaBannerTitle: 'Windows-এ দীর্ঘ ভিডিও লোকালি পরিষ্কার করুন।',
    ctaBannerBody: 'বিনামূল্যে Windows .exe ইনস্টলার ডাউনলোড করে সম্পূর্ণ অফলাইনে ব্যবহার করুন।',
  },

  ms: {
    id: 'windows',
    lang: 'ms',
    dir: 'ltr',
    pageTitle: 'Pembuang Muzik Video Luar Talian untuk Windows 10 & 11 — keep-voice.com',
    kicker: 'Tersedia Hari Ini untuk Windows 10 & 11 · 100% Luar Talian',
    headlinePrimary: 'Buang muzik latar pada Windows',
    headlineAccent: 'tanpa memuat naik satu bait pun.',
    subheadline:
      'keep-voice.com berjalan secara asli di Windows 10 & 11 hari ini—memproses kuliah panjang, 4K MP4 dan keseluruhan folder di luar talian serta percuma (GPL-3.0-or-later).',
    primaryCta: 'Muat Turun untuk Windows (.exe)',
    primaryAction: 'desktop',
    secondaryCta: 'Uji di Pelayar Dahulu',
    secondaryAction: 'studio',
    microTrust: 'Windows 10 & 11 (.exe) · 100% percuma & sumber terbuka · Tanpa langganan',
    proofItems: [
      'Pemasang asli Windows 10 & 11 .exe',
      'Tiada had muat naik 500 MB',
      'Baris gilir folder seret & lepas',
      'Mod berbilang teras Balanced atau Max Power',
    ],
    sectionHeading: 'Pemprosesan setempat yang pantas untuk PC Windows.',
    sectionSubheading: 'Bersihkan klip tunggal atau seluruh folder terus daripada pemacu keras anda.',
    highlights: [
      {
        title: 'Tersedia Sekarang — Tiada Senarai Tunggu',
        body: 'Pasang fail .exe Windows dalam beberapa saat tanpa muat turun besar dan guna 100% luar talian.',
      },
      {
        title: 'Kelajuan Berbilang Teras Tanpa Gangguan',
        body: 'Pilih Balanced untuk tugasan harian atau Max Power untuk kelajuan maksimum.',
      },
      {
        title: 'Baris Gilir Kelompok & Penamaan Pintar',
        body: 'Seret folder pelajaran atau temu bual sambil mengekalkan fail asal tidak disentuh.',
      },
    ],
    comparisonTitle: 'Aplikasi Windows keep-voice.com vs. Alternatif Awan',
    comparisonLeftCol: 'keep-voice.com (Windows .exe)',
    comparisonRightCol: 'Penukar Web Awan',
    comparisonRows: [
      {
        feature: 'Aplikasi Windows Asli',
        keepVoice: 'Tersedia sekarang untuk Windows 10 & 11 (.exe)',
        others: 'Selalunya hanya web',
      },
      {
        feature: 'Fail 4K & MP4 Panjang',
        keepVoice: 'Dibersihkan secara setempat dalam satu fail (16 GB RAM melebihi ~1 jam)',
        others: 'Muat naik perlahan & had 100–500 MB',
      },
      {
        feature: 'Kos',
        keepVoice: 'PERCUMA & sumber terbuka (GPL-3.0-or-later)',
        others: 'Langganan bulanan berulang',
      },
    ],
    faqHeading: 'Soalan Aplikasi Windows',
    faqs: [
      {
        question: 'Adakah ia berfungsi pada komputer riba biasa tanpa GPU khas?',
        answer: 'Ya, berjalan pantas pada CPU Windows standard (16 GB RAM disyorkan melebihi ~1 jam).',
      },
      {
        question: 'Adakah fail asal saya akan ditulis ganti?',
        answer: 'Tidak sesekali—fail asal kekal selamat dan salinan bersih disimpan berasingan.',
      },
    ],
    ctaBannerTitle: 'Bersihkan video panjang secara setempat pada Windows.',
    ctaBannerBody: 'Muat turun pemasang Windows .exe percuma dan proses seluruh folder di luar talian.',
  },

  id: {
    id: 'windows',
    lang: 'id',
    dir: 'ltr',
    pageTitle: 'Penghapus Musik Video Offline untuk Windows 10 & 11 — keep-voice.com',
    kicker: 'Tersedia Hari Ini untuk Windows 10 & 11 · 100% Offline',
    headlinePrimary: 'Hapus musik latar di Windows',
    headlineAccent: 'tanpa mengunggah satu byte pun.',
    subheadline:
      'keep-voice.com berjalan native di Windows 10 dan 11 hari ini—menangani ceramah panjang, MP4 4K, dan seluruh folder batch secara offline serta gratis (GPL-3.0-or-later).',
    primaryCta: 'Unduh untuk Windows (.exe)',
    primaryAction: 'desktop',
    secondaryCta: 'Uji di Browser Dulu',
    secondaryAction: 'studio',
    microTrust: 'Windows 10 & 11 (.exe) · 100% gratis & sumber terbuka · Tanpa langganan',
    proofItems: [
      'Pemasang asli Windows 10 & 11 .exe',
      'Tanpa batas unggah 500 MB',
      'Seret & lepas folder batch + penomoran',
      'Mode multi-inti Balanced atau Max Power',
    ],
    sectionHeading: 'Pemrosesan lokal cepat untuk PC Windows.',
    sectionSubheading: 'Bersihkan klip tunggal atau seluruh folder langsung dari hard drive Anda.',
    highlights: [
      {
        title: 'Tersedia Sekarang — Tanpa Daftar Tunggu',
        body: 'Jalankan pemasang Windows .exe dalam hitungan detik tanpa unduhan besar dan 100% offline.',
      },
      {
        title: 'Kecepatan Multi-Core Tanpa Macet',
        body: 'Gunakan Balanced saat bekerja di latar belakang atau Max Power untuk kecepatan penuh.',
      },
      {
        title: 'Antrean Batch & Penamaan Cerdas',
        body: 'Jatuhkan folder pelajaran atau wawancara; file asli tetap aman tanpa tersentuh.',
      },
    ],
    comparisonTitle: 'Aplikasi Windows vs. Alternatif Cloud',
    comparisonLeftCol: 'keep-voice.com (Windows .exe)',
    comparisonRightCol: 'Konverter Web Cloud',
    comparisonRows: [
      {
        feature: 'Aplikasi Windows Asli',
        keepVoice: 'Tersedia sekarang untuk Windows 10 & 11 (.exe)',
        others: 'Sering hanya versi web',
      },
      {
        feature: 'File 4K & MP4 Panjang',
        keepVoice: 'Dibersihkan lokal dalam satu file (disarankan 16 GB RAM > ~1 jam)',
        others: 'Unggah lambat & batas 100–500 MB',
      },
      {
        feature: 'Biaya',
        keepVoice: 'GRATIS & sumber terbuka (GPL-3.0-or-later)',
        others: 'Langganan bulanan berulang',
      },
    ],
    faqHeading: 'Pertanyaan Aplikasi Windows',
    faqs: [
      {
        question: 'Apakah berfungsi di laptop biasa tanpa kartu grafis gaming?',
        answer: 'Ya, berjalan cepat di CPU Windows standar (disarankan 16 GB RAM di atas ~1 jam).',
      },
      {
        question: 'Apakah file MP4 asli saya akan tertimpa?',
        answer: 'Tidak pernah. File asli hanya dibaca dan salinan bersih disimpan terpisah.',
      },
    ],
    ctaBannerTitle: 'Bersihkan video panjang secara lokal di Windows.',
    ctaBannerBody: 'Unduh pemasang Windows .exe gratis dan proses seluruh folder secara offline.',
  },

  tr: {
    id: 'windows',
    lang: 'tr',
    dir: 'ltr',
    pageTitle: 'Windows 10 ve 11 için Çevrimdışı Video Müzik Kaldırıcı — keep-voice.com',
    kicker: 'Windows 10 ve 11 için Bugün Hazır · %100 Çevrimdışı',
    headlinePrimary: "Windows'ta arka plan müziğini kaldırın",
    headlineAccent: 'tek bir bayt bile yüklemeden.',
    subheadline:
      'keep-voice.com bugün Windows 10 ve 11 üzerinde yerel olarak çalışır; uzun dersleri, 4K MP4 dosyalarını ve tüm klasörleri çevrimdışı ve ücretsiz (GPL-3.0-or-later) temizler.',
    primaryCta: 'Windows için İndir (.exe)',
    primaryAction: 'desktop',
    secondaryCta: 'Önce Tarayıcıda Dene',
    secondaryAction: 'studio',
    microTrust: 'Windows 10 ve 11 (.exe) · %100 ücretsiz ve açık kaynak · Abonelik yok',
    proofItems: [
      'Yerel Windows 10 ve 11 .exe yükleyicisi',
      '500 MB yükleme sınırı yok',
      'Sürükle-bırak klasör kuyruğu + numaralama',
      'Balanced veya Max Power çok çekirdekli mod',
    ],
    sectionHeading: 'Windows bilgisayarlar için hızlı yerel işleme.',
    sectionSubheading: 'Tek klipleri veya tüm klasörleri doğrudan sabit diskinizden temizleyin.',
    highlights: [
      {
        title: 'Hemen Kullanıma Hazır — Bekleme Listesi Yok',
        body: 'Yerel Windows .exe yükleyicisi saniyeler içinde kurulur ve sıfır internetle çalışır.',
      },
      {
        title: 'Bilgisayarı Dondurmadan Çok Çekirdek Hızı',
        body: 'Arka planda rahat çalışmak için Balanced, tam hız için Max Power modunu seçin.',
      },
      {
        title: 'Toplu Kuyruk ve Akıllı Adlandırma',
        body: 'Tüm ders veya röportaj klasörlerini bırakın; orijinal dosyalarınıza hiç dokunulmaz.',
      },
    ],
    comparisonTitle: 'keep-voice.com Windows Uygulaması ve Bulut Siteleri',
    comparisonLeftCol: 'keep-voice.com (Windows .exe)',
    comparisonRightCol: 'Bulut Web Dönüştürücüleri',
    comparisonRows: [
      {
        feature: 'Yerel Windows Uygulaması',
        keepVoice: 'Windows 10 ve 11 (.exe) için bugün hazır',
        others: 'Genellikle yalnızca web tabanlı',
      },
      {
        feature: 'Büyük 4K ve Uzun MP4 Dosyaları',
        keepVoice: 'Tek parça hâlinde yerel temizlik (~1 saat üzeri için 16 GB RAM)',
        others: 'Yavaş yüklemeler ve 100–500 MB sınırları',
      },
      {
        feature: 'Maliyet',
        keepVoice: 'ÜCRETSİZ ve açık kaynak (GPL-3.0-or-later)',
        others: 'Yineleyen aylık abonelikler',
      },
    ],
    faqHeading: 'Windows Uygulaması Soruları',
    faqs: [
      {
        question: 'Özel ekran kartı olmayan standart dizüstü bilgisayarlarda çalışır mı?',
        answer: 'Evet, standart Windows işlemcilerde hızlı çalışır (~1 saat üzeri için 16 GB RAM önerilir).',
      },
      {
        question: 'Orijinal MP4 dosyalarımın üzerine yazar mı?',
        answer: 'Asla. Orijinal dosyalar yalnızca okunur; temiz kopyalar yeni adlarla kaydedilir.',
      },
    ],
    ctaBannerTitle: "Uzun videoları Windows'ta yerel olarak temizleyin.",
    ctaBannerBody: 'Ücretsiz Windows .exe yükleyicisini indirin ve tüm klasörleri çevrimdışı temizleyin.',
  },
};

export function getPriorityPageForLocale(
  pageId: PriorityPageId,
  locale: SiteLocale
): PriorityPageContent {
  if (locale === 'en') {
    return PRIORITY_PAGES[pageId];
  }
  if (pageId === 'mac') {
    return MAC_PAGE_BY_LOCALE[locale];
  }
  if (pageId === 'windows') {
    return WINDOWS_PAGE_BY_LOCALE[locale];
  }
  return PRIORITY_PAGES[pageId];
}
