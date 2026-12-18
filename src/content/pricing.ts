/**
 * Single Source of Truth for keep-voice.com free-and-open-source availability
 * and voluntary Ko-fi contribution copy across all 10 site locales.
 *
 * All features in Browser Studio and the Mac & Windows Desktop App are 100% free
 * under GPL-3.0-or-later. Optional Ko-fi contributions carry strictly zero perks,
 * zero unlocked features, and zero counter-performance (kein Leistungsaustausch).
 */

export type SiteLocale = 'en' | 'de' | 'ar' | 'fr' | 'ur' | 'fa' | 'bn' | 'ms' | 'id' | 'tr';

export const ALL_SITE_LOCALES: SiteLocale[] = [
  'en',
  'de',
  'fr',
  'ar',
  'ur',
  'fa',
  'bn',
  'ms',
  'id',
  'tr',
];

export interface LocaleRegistryItem {
  locale: SiteLocale;
  route: 'studio' | 'de' | 'fr' | 'ar' | 'ur' | 'fa' | 'bn' | 'ms' | 'id' | 'tr';
  nativeName: string;
  langCode: string;
  dir: 'ltr' | 'rtl';
  ogLocale: string;
}

export const LOCALE_REGISTRY: LocaleRegistryItem[] = [
  { locale: 'en', route: 'studio', nativeName: 'English', langCode: 'EN', dir: 'ltr', ogLocale: 'en_US' },
  { locale: 'de', route: 'de', nativeName: 'Deutsch', langCode: 'DE', dir: 'ltr', ogLocale: 'de_DE' },
  { locale: 'fr', route: 'fr', nativeName: 'Français', langCode: 'FR', dir: 'ltr', ogLocale: 'fr_FR' },
  { locale: 'ar', route: 'ar', nativeName: 'العربية', langCode: 'AR', dir: 'rtl', ogLocale: 'ar_SA' },
  { locale: 'ur', route: 'ur', nativeName: 'اردو', langCode: 'UR', dir: 'rtl', ogLocale: 'ur_PK' },
  { locale: 'fa', route: 'fa', nativeName: 'فارسی', langCode: 'FA', dir: 'rtl', ogLocale: 'fa_IR' },
  { locale: 'bn', route: 'bn', nativeName: 'বাংলা', langCode: 'BN', dir: 'ltr', ogLocale: 'bn_BD' },
  { locale: 'ms', route: 'ms', nativeName: 'Bahasa Melayu', langCode: 'MS', dir: 'ltr', ogLocale: 'ms_MY' },
  { locale: 'id', route: 'id', nativeName: 'Bahasa Indonesia', langCode: 'ID', dir: 'ltr', ogLocale: 'id_ID' },
  { locale: 'tr', route: 'tr', nativeName: 'Türkçe', langCode: 'TR', dir: 'ltr', ogLocale: 'tr_TR' },
];

export interface LocaleSupportOffer {
  locale: SiteLocale;
  dir: 'ltr' | 'rtl';
  currency: 'USD' | 'EUR';
  freeAmount: '0';
  freeDisplay: string;
  browserOfferName: string;
  desktopOfferName: string;
  sectionKicker: string;
  sectionHeadline: string;
  sectionSubheadline: string;
  browserPlan: {
    name: string;
    priceLabel: string;
    subtitleNote: string;
    bullets: string[];
    ctaLabel: string;
  };
  desktopPlan: {
    name: string;
    priceLabel: string;
    licenseNote: string;
    subtitleNote: string;
    bullets: string[];
    ramNote: string;
    ctaDownloadLabel: string;
    ctaSupportLabel: string;
  };
  supportBanner: {
    title: string;
    body: string;
    kofiCta: string;
    zeroPerkNote: string;
  };
  guaranteeLine: string;
}

export const SUPPORT_BY_LOCALE: Record<SiteLocale, LocaleSupportOffer> = {
  en: {
    locale: 'en',
    dir: 'ltr',
    currency: 'USD',
    freeAmount: '0',
    freeDisplay: 'FREE',
    browserOfferName: 'Free Open-Source Browser Studio (GPL-3.0-or-later, No Account, No Watermark)',
    desktopOfferName:
      'Free Open-Source Mac & Windows Desktop App (GPL-3.0-or-later, Unrestricted Offline Installers)',
    sectionKicker: 'Free & Open Source · GPL-3.0-or-later',
    sectionHeadline: 'Every feature is free for everyone. Supported by optional Ko-fi tips.',
    sectionSubheadline:
      'No subscriptions, no license keys, no 15-second trials, and no watermarks. Process videos locally in your browser or with the unrestricted Mac & Windows desktop app.',
    browserPlan: {
      name: 'Browser Studio',
      priceLabel: 'FREE',
      subtitleNote: 'Free forever · Open source · No account · No watermark',
      bullets: [
        'Remove background music or steady noise & wind right in your browser',
        '0 bytes uploaded — works offline once loaded',
        'Ready-to-play MP4 video (lossless picture) + clean WAV',
        'Long videos run as one complete file on desktop browsers or split safely into fast parts',
      ],
      ctaLabel: 'Open Browser Studio',
    },
    desktopPlan: {
      name: 'Mac & Windows Desktop App',
      priceLabel: 'FREE',
      licenseNote: '100% free & unrestricted · GPL-3.0-or-later · Zero keys or trials',
      subtitleNote: 'Install on as many computers as you want · Works completely offline',
      bullets: [
        'Process long videos in one lossless 4K/HD MP4 without browser limits',
        'Drag-and-drop folder batch queue with optional 01_, 02_ file numbering',
        'Balanced & Max Power multi-core CPU modes (macOS .dmg & Windows .exe)',
        'Zero network calls after install — no telemetry, no accounts, no auto-updater',
      ],
      ramNote: 'Hardware note: 16 GB RAM recommended for videos longer than ~1 hour.',
      ctaDownloadLabel: 'Download (.dmg / .exe)',
      ctaSupportLabel: 'Support on Ko-fi',
    },
    supportBanner: {
      title: 'Want to help cover hosting & maintenance costs?',
      body: 'Optional Ko-fi contributions help pay for offline installer bandwidth, domain renewal, and ongoing audio quality testing.',
      kofiCta: 'Support Keep Voice on Ko-fi',
      zeroPerkNote:
        'Voluntary tip only — no perks, no badges, no extra features, and not a tax-deductible charity donation.',
    },
    guaranteeLine:
      'Free and open source under GPL-3.0-or-later · 0 bytes uploaded · Zero license keys, zero telemetry, zero auto-updater',
  },

  de: {
    locale: 'de',
    dir: 'ltr',
    currency: 'EUR',
    freeAmount: '0',
    freeDisplay: 'Kostenlos',
    browserOfferName: 'Kostenloses Open-Source Browser Studio (GPL-3.0-or-later, ohne Konto)',
    desktopOfferName:
      'Kostenlose Open-Source Mac- & Windows-Desktop-App (GPL-3.0-or-later, ohne Schlüssel)',
    sectionKicker: 'Kostenlos & Open Source · GPL-3.0-or-later',
    sectionHeadline: 'Alle Funktionen sind für alle kostenlos. Freiwillig unterstützt über Ko-fi.',
    sectionSubheadline:
      'Kein Abo, keine Lizenzschlüssel, keine 15-Sekunden-Grenze und kein Wasserzeichen. Reinigen Sie Videos lokal im Browser oder mit der uneingeschränkten Mac- & Windows-App.',
    browserPlan: {
      name: 'Browser Studio',
      priceLabel: 'Kostenlos',
      subtitleNote: 'Dauerhaft kostenlos · Open Source · Kein Konto · Kein Wasserzeichen',
      bullets: [
        'Hintergrundmusik sowie konstante Geräusche & Wind direkt im Browser entfernen',
        '0 Bytes Upload – DSGVO-sicher ohne AVV (funktioniert offline)',
        'Fertiges MP4-Video in Originalqualität + sauberes WAV',
        'Große Dateien werden im Browser sicher automatisch aufgeteilt',
      ],
      ctaLabel: 'Direkt im Browser starten',
    },
    desktopPlan: {
      name: 'Mac- & Windows-Desktop-App',
      priceLabel: 'Kostenlos',
      licenseNote: '100 % kostenlos & unbegrenzt · GPL-3.0-or-later · Kein Lizenzschlüssel',
      subtitleNote: 'Auf beliebig vielen Computern nutzbar · Arbeitet komplett offline',
      bullets: [
        'Lange Videos am Stück in verlustfreier 4K-/HD-Qualität ohne Browser-Aufteilung',
        'Ordner-Warteschlange per Drag-and-Drop mit optionaler 01_-, 02_-Nummerierung',
        'Ausbalancierter Modus oder Maximalleistung (macOS .dmg & Windows .exe)',
        'Kein Internetzugriff nach Installation – keine Telemetrie, kein Auto-Updater',
      ],
      ramNote: 'Hardware-Hinweis: 16 GB RAM empfohlen für Videos über ca. 1 Stunde.',
      ctaDownloadLabel: 'Desktop-App laden (.dmg / .exe)',
      ctaSupportLabel: 'Auf Ko-fi unterstützen',
    },
    supportBanner: {
      title: 'Möchten Sie Hosting- und Wartungskosten mittragen?',
      body: 'Freiwillige Beiträge über Ko-fi helfen bei den laufenden Kosten für Installer-Bandbreite, Domain und Audio-Tests.',
      kofiCta: 'Keep Voice auf Ko-fi unterstützen',
      zeroPerkNote:
        'Rein freiwillige Unterstützung ohne Gegenleistung – keine Zusatzfunktionen, keine Badges und keine steuerlich absetzbare Spende.',
    },
    guaranteeLine:
      'Kostenlos & Open Source unter GPL-3.0-or-later · 0 Bytes Upload · Kein Lizenzschlüssel, keine Telemetrie, kein Auto-Updater',
  },

  ar: {
    locale: 'ar',
    dir: 'rtl',
    currency: 'USD',
    freeAmount: '0',
    freeDisplay: 'مجاناً',
    browserOfferName: 'استوديو المتصفح المجاني مفتوح المصدر (GPL-3.0-or-later، بدون حساب)',
    desktopOfferName:
      'برنامج الكمبيوتر المجاني مفتوح المصدر لماك وويندوز (GPL-3.0-or-later، بدون مفتاح)',
    sectionKicker: 'مجاني ومفتوح المصدر · GPL-3.0-or-later',
    sectionHeadline: 'جميع الميزات مجانية للجميع. بدعم اختياري عبر Ko-fi.',
    sectionSubheadline:
      'بدون اشتراك شهري، بدون مفاتيح تفعيل، بدون معاينة مقيدة وبدون علامة مائية. نظّف فيديوهاتك محلياً في المتصفح أو عبر برنامج الكمبيوتر الكامل لماك وويندوز.',
    browserPlan: {
      name: 'استوديو المتصفح',
      priceLabel: 'مجاناً',
      subtitleNote: 'مجاني دائماً · مفتوح المصدر · بدون حساب · بدون علامة مائية',
      bullets: [
        'إزالة الموسيقى الخلفية والضوضاء الثابتة والرياح مباشرة داخل المتصفح',
        'صفر بايت يُرفع للإنترنت — يعمل محلياً حتى عند إيقاف الواي فاي',
        'فيديو MP4 جاهز بجودة الصورة الأصلية مع ملف صوتي WAV صافي',
        'تقسيم تلقائي آمن للمقاطع الكبيرة داخل المتصفح',
      ],
      ctaLabel: 'افتح استوديو المتصفح',
    },
    desktopPlan: {
      name: 'برنامج الكمبيوتر (ماك وويندوز)',
      priceLabel: 'مجاناً',
      licenseNote: 'مجاني بالكامل بدون قيود · GPL-3.0-or-later · بدون مفتاح تفعيل',
      subtitleNote: 'استخدمه على أي عدد من أجهزتك · يعمل 100% بدون إنترنت',
      bullets: [
        'معالجة الفيديوهات الطويلة بملف MP4 واحد بدقة 4K الأصلية بدون تقسيم المتصفح',
        'تنظيف مجلدات كاملة بالسحب والإفلات مع ترقيم اختياري 01_ و02_',
        'وضع متوازن أو أقصى أداء للمعالج (ملف .dmg لماك وملف .exe لويندوز)',
        'لا يجري أي اتصال بالإنترنت بعد التثبيت — بدون تتبع أو تحديث تلقائي',
      ],
      ramNote: 'ملاحظة العتاد: يُوصى بذاكرة 16 GB RAM للفيديوهات التي تتجاوز ساعة تقريباً.',
      ctaDownloadLabel: 'تحميل برنامج الكمبيوتر (.dmg / .exe)',
      ctaSupportLabel: 'ادعم المشروع على Ko-fi',
    },
    supportBanner: {
      title: 'هل ترغب في المساعدة بتغطية تكاليف الاستضافة والتطوير؟',
      body: 'تساعد المساهمات الاختيارية عبر Ko-fi في تغطية تكاليف استضافة ملفات التحميل والنطاق واختبارات جودة الصوت.',
      kofiCta: 'ادعم Keep Voice على Ko-fi',
      zeroPerkNote:
        'مساهمة طوعية بالكامل بدون أي امتيازات أو ميزات إضافية مقابلة، وليست تبرعاً خيرياً معفى من الضرائب.',
    },
    guaranteeLine:
      'مجاني ومفتوح المصدر برخصة GPL-3.0-or-later · صفر بايت مرفوع · بدون مفاتيح تفعيل أو تتبع أو تحديث تلقائي',
  },

  fr: {
    locale: 'fr',
    dir: 'ltr',
    currency: 'EUR',
    freeAmount: '0',
    freeDisplay: 'Gratuit',
    browserOfferName: 'Studio Navigateur Gratuit & Open Source (GPL-3.0-or-later, sans compte)',
    desktopOfferName:
      'App Desktop Mac & Windows Gratuite & Open Source (GPL-3.0-or-later, sans clé)',
    sectionKicker: 'Gratuit & Open Source · GPL-3.0-or-later',
    sectionHeadline: 'Toutes les fonctionnalités sont gratuites. Soutenu librement via Ko-fi.',
    sectionSubheadline:
      'Aucun abonnement, aucune clé de licence, aucun essai limité et aucun filigrane. Nettoyez vos vidéos localement dans le navigateur ou avec l’application Mac & Windows complète.',
    browserPlan: {
      name: 'Studio Navigateur',
      priceLabel: 'Gratuit',
      subtitleNote: 'Gratuit · Open source · Sans compte · Sans filigrane',
      bullets: [
        'Supprimez la musique de fond ou les bruits constants & le vent directement dans le navigateur',
        'Zéro octet envoyé – conforme RGPD et utilisable hors ligne',
        'Vidéo MP4 finale en qualité d’origine + piste voix WAV propre',
        'Découpage automatique sécurisé pour les fichiers volumineux dans le navigateur',
      ],
      ctaLabel: 'Ouvrir le Studio navigateur',
    },
    desktopPlan: {
      name: 'App Desktop Mac & Windows',
      priceLabel: 'Gratuit',
      licenseNote: '100 % gratuit et sans restriction · GPL-3.0-or-later · Aucune clé requise',
      subtitleNote: 'Installez sur autant d’ordinateurs que souhaité · 100 % hors ligne',
      bullets: [
        'Traitez des vidéos longues en un seul fichier MP4 4K sans perte ni découpage navigateur',
        'File d’attente par dossier glisser-déposer avec numérotation 01_, 02_ en option',
        'Modes CPU Équilibré ou Puissance maximale (macOS .dmg & Windows .exe)',
        'Zéro appel réseau après installation – aucune télémétrie ni mise à jour automatique',
      ],
      ramNote: 'Recommandation matérielle : 16 Go de RAM conseillés pour les vidéos dépassant ~1 heure.',
      ctaDownloadLabel: 'Télécharger (.dmg / .exe)',
      ctaSupportLabel: 'Soutenir sur Ko-fi',
    },
    supportBanner: {
      title: 'Envie d’aider à couvrir les frais d’hébergement et de maintenance ?',
      body: 'Les contributions volontaires sur Ko-fi aident à financer la bande passante des installeurs hors ligne, le nom de domaine et les tests audio.',
      kofiCta: 'Soutenir Keep Voice sur Ko-fi',
      zeroPerkNote:
        'Soutien purement volontaire sans contrepartie — aucun avantage, badge ni fonctionnalité débloquée, et non déductible fiscalement.',
    },
    guaranteeLine:
      'Gratuit et open source sous GPL-3.0-or-later · Zéro octet envoyé · Sans clé de licence, sans télémétrie ni mise à jour automatique',
  },

  ur: {
    locale: 'ur',
    dir: 'rtl',
    currency: 'USD',
    freeAmount: '0',
    freeDisplay: 'مفت',
    browserOfferName: 'مفت اوپن سورس براؤزر اسٹوڈیو (GPL-3.0-or-later، بغیر اکاؤنٹ، بغیر واٹر مارک)',
    desktopOfferName: 'مفت اوپن سورس Mac اور Windows ڈیسک ٹاپ ایپ (GPL-3.0-or-later، بلا پابندی آف لائن انسٹالرز)',
    sectionKicker: 'مفت اور اوپن سورس · GPL-3.0-or-later',
    sectionHeadline: 'ہر فیچر سب کے لیے مفت ہے۔ اختیاری Ko-fi ٹپس سے معاونت۔',
    sectionSubheadline:
      'نہ سبسکرپشن، نہ لائسنس کیز، نہ 15 سیکنڈ کا ٹرائل اور نہ واٹر مارک۔ ویڈیوز اپنے براؤزر میں مقامی طور پر یا بلا پابندی Mac اور Windows ڈیسک ٹاپ ایپ (انگریزی) کے ساتھ پروسیس کریں۔',
    browserPlan: {
      name: 'براؤزر اسٹوڈیو',
      priceLabel: 'مفت',
      subtitleNote: 'ہمیشہ مفت · اوپن سورس · بغیر اکاؤنٹ · بغیر واٹر مارک',
      bullets: [
        'پس منظر کی موسیقی یا مسلسل شور اور ہوا اپنے براؤزر ہی میں ہٹائیں',
        '0 بائٹس اپ لوڈ — ایک بار لوڈ ہونے کے بعد آف لائن بھی چلتا ہے',
        'چلانے کے لیے تیار MP4 ویڈیو (بے نقصان تصویر) + صاف WAV',
        'لمبی ویڈیوز ڈیسک ٹاپ براؤزرز پر ایک مکمل فائل کے طور پر چلتی ہیں یا محفوظ طریقے سے تیز حصوں میں تقسیم ہو جاتی ہیں',
      ],
      ctaLabel: 'براؤزر اسٹوڈیو کھولیں',
    },
    desktopPlan: {
      name: 'Mac اور Windows ڈیسک ٹاپ ایپ (انگریزی)',
      priceLabel: 'مفت',
      licenseNote: '100% مفت اور بلا پابندی · GPL-3.0-or-later · نہ کیز نہ ٹرائلز',
      subtitleNote: 'جتنے چاہیں کمپیوٹرز پر انسٹال کریں · مکمل طور پر آف لائن چلتی ہے',
      bullets: [
        'براؤزر کی حدود کے بغیر لمبی ویڈیوز ایک بے نقصان 4K/HD MP4 میں پروسیس کریں',
        'اختیاری 01_، 02_ فائل نمبرنگ کے ساتھ ڈریگ اینڈ ڈراپ فولڈر بیچ قطار',
        'Balanced اور Max Power ملٹی کور CPU موڈز (macOS .dmg اور Windows .exe)',
        'انسٹال کے بعد صفر نیٹ ورک کالز — نہ ٹیلی میٹری، نہ اکاؤنٹس، نہ آٹو اپ ڈیٹر',
      ],
      ramNote: 'ہارڈ ویئر نوٹ: ~1 گھنٹے سے لمبی ویڈیوز کے لیے 16 GB RAM تجویز کی جاتی ہے۔',
      ctaDownloadLabel: 'ڈاؤن لوڈ کریں (.dmg / .exe · انگریزی)',
      ctaSupportLabel: 'Ko-fi پر معاونت کریں',
    },
    supportBanner: {
      title: 'ہوسٹنگ اور دیکھ بھال کے اخراجات پورے کرنے میں مدد کرنا چاہتے ہیں؟',
      body: 'اختیاری Ko-fi تعاون آف لائن انسٹالر کی بینڈوتھ، ڈومین کی تجدید اور آڈیو معیار کی جاری جانچ کے اخراجات میں مدد کرتا ہے۔',
      kofiCta: 'Ko-fi پر Keep Voice کی معاونت کریں',
      zeroPerkNote:
        'محض رضاکارانہ ٹپ — کوئی مراعات، بیج یا اضافی فیچرز نہیں، اور یہ ٹیکس سے مستثنیٰ خیراتی عطیہ نہیں ہے۔',
    },
    guaranteeLine:
      'GPL-3.0-or-later کے تحت مفت اور اوپن سورس · 0 بائٹس اپ لوڈ · نہ لائسنس کیز، نہ ٹیلی میٹری، نہ آٹو اپ ڈیٹر',
  },

  fa: {
    locale: 'fa',
    dir: 'rtl',
    currency: 'USD',
    freeAmount: '0',
    freeDisplay: 'رایگان',
    browserOfferName: 'استودیوی مرورگر رایگان و متن‌باز (GPL-3.0-or-later، بدون حساب کاربری، بدون واترمارک)',
    desktopOfferName: 'برنامه دسکتاپ Mac و Windows رایگان و متن‌باز (GPL-3.0-or-later، نصب‌کننده‌های آفلاین بدون محدودیت)',
    sectionKicker: 'رایگان و متن‌باز · GPL-3.0-or-later',
    sectionHeadline: 'همه امکانات برای همه رایگان است. با انعام‌های اختیاری Ko-fi پشتیبانی می‌شود.',
    sectionSubheadline:
      'بدون اشتراک، بدون کلید مجوز، بدون نسخه آزمایشی ۱۵ ثانیه‌ای و بدون واترمارک. ویدیوها را به‌صورت محلی در مرورگر یا با برنامه دسکتاپ بدون محدودیت Mac و Windows (انگلیسی) پردازش کنید.',
    browserPlan: {
      name: 'استودیوی مرورگر',
      priceLabel: 'رایگان',
      subtitleNote: 'برای همیشه رایگان · متن‌باز · بدون حساب کاربری · بدون واترمارک',
      bullets: [
        'موسیقی پس‌زمینه یا نویز و باد ثابت را مستقیم در مرورگر خود حذف کنید',
        '۰ بایت آپلود شد — پس از بارگذاری آفلاین هم کار می‌کند',
        'ویدیوی MP4 آماده پخش (تصویر بدون افت کیفیت) + WAV پاک',
        'ویدیوهای طولانی در مرورگرهای دسکتاپ به‌صورت یک فایل کامل اجرا می‌شوند یا با امنیت به بخش‌های سریع تقسیم می‌شوند',
      ],
      ctaLabel: 'باز کردن استودیوی مرورگر',
    },
    desktopPlan: {
      name: 'برنامه دسکتاپ Mac و Windows (انگلیسی)',
      priceLabel: 'رایگان',
      licenseNote: '۱۰۰٪ رایگان و بدون محدودیت · GPL-3.0-or-later · بدون کلید یا نسخه آزمایشی',
      subtitleNote: 'روی هر تعداد رایانه که بخواهید نصب کنید · کاملاً آفلاین کار می‌کند',
      bullets: [
        'ویدیوهای طولانی را بدون محدودیت مرورگر در یک MP4 بدون افت کیفیت 4K/HD پردازش کنید',
        'صف دسته‌ای پوشه با کشیدن و رها کردن و شماره‌گذاری اختیاری فایل 01_، 02_',
        'حالت‌های CPU چندهسته‌ای Balanced و Max Power (macOS .dmg و Windows .exe)',
        'صفر تماس شبکه پس از نصب — بدون تله‌متری، بدون حساب کاربری، بدون به‌روزرسان خودکار',
      ],
      ramNote: 'نکته سخت‌افزاری: برای ویدیوهای طولانی‌تر از ~۱ ساعت، 16 GB RAM توصیه می‌شود.',
      ctaDownloadLabel: 'دانلود (.dmg / .exe · انگلیسی)',
      ctaSupportLabel: 'حمایت در Ko-fi',
    },
    supportBanner: {
      title: 'می‌خواهید در پوشش هزینه‌های میزبانی و نگهداری کمک کنید؟',
      body: 'مشارکت‌های اختیاری Ko-fi به پرداخت پهنای باند نصب‌کننده آفلاین، تمدید دامنه و آزمون مداوم کیفیت صدا کمک می‌کند.',
      kofiCta: 'از Keep Voice در Ko-fi حمایت کنید',
      zeroPerkNote:
        'فقط انعام داوطلبانه — بدون امتیاز ویژه، بدون نشان، بدون امکانات اضافی، و کمک خیریه معاف از مالیات نیست.',
    },
    guaranteeLine:
      'رایگان و متن‌باز تحت GPL-3.0-or-later · ۰ بایت آپلود شد · بدون کلید مجوز، بدون تله‌متری، بدون به‌روزرسان خودکار',
  },

  bn: {
    locale: 'bn',
    dir: 'ltr',
    currency: 'USD',
    freeAmount: '0',
    freeDisplay: 'বিনামূল্যে',
    browserOfferName: 'বিনামূল্যের ওপেন-সোর্স ব্রাউজার স্টুডিও (GPL-3.0-or-later, অ্যাকাউন্ট ছাড়া, ওয়াটারমার্ক ছাড়া)',
    desktopOfferName: 'বিনামূল্যের ওপেন-সোর্স Mac ও Windows ডেস্কটপ অ্যাপ (GPL-3.0-or-later, সীমাহীন অফলাইন ইনস্টলার)',
    sectionKicker: 'বিনামূল্যে ও ওপেন সোর্স · GPL-3.0-or-later',
    sectionHeadline: 'প্রতিটি ফিচার সবার জন্য বিনামূল্যে। ঐচ্ছিক Ko-fi টিপসের মাধ্যমে সমর্থিত।',
    sectionSubheadline:
      'কোনো সাবস্ক্রিপশন নেই, লাইসেন্স কী নেই, ১৫ সেকেন্ডের ট্রায়াল নেই এবং কোনো ওয়াটারমার্ক নেই। আপনার ব্রাউজারে লোকালি অথবা সীমাহীন Mac ও Windows ডেস্কটপ অ্যাপ (ইংরেজি) দিয়ে ভিডিও প্রসেস করুন।',
    browserPlan: {
      name: 'ব্রাউজার স্টুডিও',
      priceLabel: 'বিনামূল্যে',
      subtitleNote: 'চিরকাল বিনামূল্যে · ওপেন সোর্স · অ্যাকাউন্ট নেই · ওয়াটারমার্ক নেই',
      bullets: [
        'সরাসরি আপনার ব্রাউজারে ব্যাকগ্রাউন্ড মিউজিক বা একটানা নয়েজ ও বাতাস সরান',
        '০ বাইট আপলোড হয়েছে — একবার লোড হলে অফলাইনেও কাজ করে',
        'চালানোর জন্য প্রস্তুত MP4 ভিডিও (ক্ষতিহীন ছবি) + পরিষ্কার WAV',
        'ডেস্কটপ ব্রাউজারে দীর্ঘ ভিডিও একটি সম্পূর্ণ ফাইল হিসেবে চলে, অথবা নিরাপদে দ্রুত অংশে ভাগ হয়',
      ],
      ctaLabel: 'ব্রাউজার স্টুডিও খুলুন',
    },
    desktopPlan: {
      name: 'Mac ও Windows ডেস্কটপ অ্যাপ (ইংরেজি)',
      priceLabel: 'বিনামূল্যে',
      licenseNote: '১০০% বিনামূল্যে ও সীমাহীন · GPL-3.0-or-later · কোনো কী বা ট্রায়াল নেই',
      subtitleNote: 'যত খুশি কম্পিউটারে ইনস্টল করুন · সম্পূর্ণ অফলাইনে কাজ করে',
      bullets: [
        'ব্রাউজারের সীমা ছাড়াই দীর্ঘ ভিডিও একটি ক্ষতিহীন 4K/HD MP4-এ প্রসেস করুন',
        'ঐচ্ছিক 01_, 02_ ফাইল নম্বরসহ ড্র্যাগ-অ্যান্ড-ড্রপ ফোল্ডার ব্যাচ কিউ',
        'Balanced ও Max Power মাল্টি-কোর CPU মোড (macOS .dmg ও Windows .exe)',
        'ইনস্টলের পর শূন্য নেটওয়ার্ক কল — টেলিমেট্রি নেই, অ্যাকাউন্ট নেই, অটো-আপডেটার নেই',
      ],
      ramNote: 'হার্ডওয়্যার নোট: ~১ ঘণ্টার বেশি দীর্ঘ ভিডিওর জন্য 16 GB RAM সুপারিশ করা হয়।',
      ctaDownloadLabel: 'ডাউনলোড করুন (.dmg / .exe · ইংরেজি)',
      ctaSupportLabel: 'Ko-fi-তে সমর্থন করুন',
    },
    supportBanner: {
      title: 'হোস্টিং ও রক্ষণাবেক্ষণের খরচ মেটাতে সাহায্য করতে চান?',
      body: 'ঐচ্ছিক Ko-fi অনুদান অফলাইন ইনস্টলারের ব্যান্ডউইথ, ডোমেইন নবায়ন এবং চলমান অডিও মান পরীক্ষার খরচ মেটাতে সাহায্য করে।',
      kofiCta: 'Ko-fi-তে Keep Voice-কে সমর্থন করুন',
      zeroPerkNote:
        'শুধু স্বেচ্ছায় দেওয়া টিপ — কোনো বিশেষ সুবিধা, ব্যাজ বা অতিরিক্ত ফিচার নেই, এবং এটি কর-ছাড়যোগ্য দাতব্য অনুদান নয়।',
    },
    guaranteeLine:
      'GPL-3.0-or-later-এর অধীনে বিনামূল্যে ও ওপেন সোর্স · ০ বাইট আপলোড হয়েছে · লাইসেন্স কী নেই, টেলিমেট্রি নেই, অটো-আপডেটার নেই',
  },

  ms: {
    locale: 'ms',
    dir: 'ltr',
    currency: 'USD',
    freeAmount: '0',
    freeDisplay: 'PERCUMA',
    browserOfferName: 'Studio Pelayar Sumber Terbuka Percuma (GPL-3.0-or-later, Tanpa Akaun, Tanpa Tera Air)',
    desktopOfferName: 'Aplikasi Desktop Mac & Windows Sumber Terbuka Percuma (GPL-3.0-or-later, Pemasang Luar Talian Tanpa Had)',
    sectionKicker: 'Percuma & Sumber Terbuka · GPL-3.0-or-later',
    sectionHeadline: 'Setiap ciri percuma untuk semua orang. Disokong oleh tip Ko-fi pilihan.',
    sectionSubheadline:
      'Tiada langganan, tiada kunci lesen, tiada percubaan 15 saat, dan tiada tera air. Proses video secara setempat dalam pelayar anda atau dengan aplikasi desktop Mac & Windows tanpa had (Bahasa Inggeris).',
    browserPlan: {
      name: 'Studio Pelayar',
      priceLabel: 'PERCUMA',
      subtitleNote: 'Percuma selamanya · Sumber terbuka · Tanpa akaun · Tanpa tera air',
      bullets: [
        'Buang muzik latar atau hingar & angin yang berterusan terus dalam pelayar anda',
        '0 bait dimuat naik — berfungsi luar talian selepas dimuatkan',
        'Video MP4 sedia dimainkan (gambar tanpa kehilangan kualiti) + WAV bersih',
        'Video panjang berjalan sebagai satu fail lengkap pada pelayar desktop atau dipecahkan dengan selamat kepada bahagian pantas',
      ],
      ctaLabel: 'Buka Studio Pelayar',
    },
    desktopPlan: {
      name: 'Aplikasi Desktop Mac & Windows (Bahasa Inggeris)',
      priceLabel: 'PERCUMA',
      licenseNote: '100% percuma & tanpa had · GPL-3.0-or-later · Tiada kunci atau percubaan',
      subtitleNote: 'Pasang pada seberapa banyak komputer yang anda mahu · Berfungsi sepenuhnya luar talian',
      bullets: [
        'Proses video panjang dalam satu MP4 4K/HD tanpa kehilangan kualiti dan tanpa had pelayar',
        'Baris gilir kelompok folder seret-dan-lepas dengan penomboran fail 01_, 02_ pilihan',
        'Mod CPU berbilang teras Balanced & Max Power (macOS .dmg & Windows .exe)',
        'Sifar panggilan rangkaian selepas pemasangan — tiada telemetri, tiada akaun, tiada pengemas kini automatik',
      ],
      ramNote: 'Nota perkakasan: RAM 16 GB disyorkan untuk video lebih panjang daripada ~1 jam.',
      ctaDownloadLabel: 'Muat Turun (.dmg / .exe · Bahasa Inggeris)',
      ctaSupportLabel: 'Sokong di Ko-fi',
    },
    supportBanner: {
      title: 'Mahu membantu menampung kos pengehosan & penyelenggaraan?',
      body: 'Sumbangan Ko-fi pilihan membantu membayar lebar jalur pemasang luar talian, pembaharuan domain, dan ujian kualiti audio yang berterusan.',
      kofiCta: 'Sokong Keep Voice di Ko-fi',
      zeroPerkNote:
        'Tip sukarela sahaja — tiada keistimewaan, tiada lencana, tiada ciri tambahan, dan bukan derma amal yang layak potongan cukai.',
    },
    guaranteeLine:
      'Percuma dan sumber terbuka di bawah GPL-3.0-or-later · 0 bait dimuat naik · Tiada kunci lesen, tiada telemetri, tiada pengemas kini automatik',
  },

  id: {
    locale: 'id',
    dir: 'ltr',
    currency: 'USD',
    freeAmount: '0',
    freeDisplay: 'GRATIS',
    browserOfferName: 'Studio Browser Sumber Terbuka Gratis (GPL-3.0-or-later, Tanpa Akun, Tanpa Watermark)',
    desktopOfferName: 'Aplikasi Desktop Mac & Windows Sumber Terbuka Gratis (GPL-3.0-or-later, Penginstal Offline Tanpa Batasan)',
    sectionKicker: 'Gratis & Sumber Terbuka · GPL-3.0-or-later',
    sectionHeadline: 'Semua fitur gratis untuk semua orang. Didukung oleh tip Ko-fi opsional.',
    sectionSubheadline:
      'Tanpa langganan, tanpa kunci lisensi, tanpa uji coba 15 detik, dan tanpa watermark. Proses video secara lokal di browser Anda atau dengan aplikasi desktop Mac & Windows tanpa batasan (Inggris).',
    browserPlan: {
      name: 'Studio Browser',
      priceLabel: 'GRATIS',
      subtitleNote: 'Gratis selamanya · Sumber terbuka · Tanpa akun · Tanpa watermark',
      bullets: [
        'Hapus musik latar atau derau & angin yang stabil langsung di browser Anda',
        '0 byte diunggah — berfungsi offline setelah dimuat',
        'Video MP4 siap putar (gambar tanpa kehilangan kualitas) + WAV bersih',
        'Video panjang diproses sebagai satu file utuh di browser desktop atau dibagi dengan aman menjadi bagian-bagian cepat',
      ],
      ctaLabel: 'Buka Studio Browser',
    },
    desktopPlan: {
      name: 'Aplikasi Desktop Mac & Windows (Inggris)',
      priceLabel: 'GRATIS',
      licenseNote: '100% gratis & tanpa batasan · GPL-3.0-or-later · Tanpa kunci atau uji coba',
      subtitleNote: 'Instal di sebanyak mungkin komputer yang Anda mau · Berfungsi sepenuhnya offline',
      bullets: [
        'Proses video panjang dalam satu MP4 4K/HD tanpa kehilangan kualitas dan tanpa batasan browser',
        'Antrean batch folder drag-and-drop dengan penomoran file 01_, 02_ opsional',
        'Mode CPU multi-inti Balanced & Max Power (macOS .dmg & Windows .exe)',
        'Nol panggilan jaringan setelah instalasi — tanpa telemetri, tanpa akun, tanpa pembaruan otomatis',
      ],
      ramNote: 'Catatan perangkat keras: RAM 16 GB disarankan untuk video yang lebih panjang dari ~1 jam.',
      ctaDownloadLabel: 'Unduh (.dmg / .exe · Inggris)',
      ctaSupportLabel: 'Dukung di Ko-fi',
    },
    supportBanner: {
      title: 'Ingin membantu menutup biaya hosting & pemeliharaan?',
      body: 'Kontribusi Ko-fi opsional membantu membayar bandwidth penginstal offline, perpanjangan domain, dan pengujian kualitas audio yang berkelanjutan.',
      kofiCta: 'Dukung Keep Voice di Ko-fi',
      zeroPerkNote:
        'Hanya tip sukarela — tanpa keistimewaan, tanpa lencana, tanpa fitur tambahan, dan bukan donasi amal yang dapat dikurangkan dari pajak.',
    },
    guaranteeLine:
      'Gratis dan sumber terbuka di bawah GPL-3.0-or-later · 0 byte diunggah · Tanpa kunci lisensi, tanpa telemetri, tanpa pembaruan otomatis',
  },

  tr: {
    locale: 'tr',
    dir: 'ltr',
    currency: 'USD',
    freeAmount: '0',
    freeDisplay: 'ÜCRETSİZ',
    browserOfferName: 'Ücretsiz Açık Kaynaklı Tarayıcı Stüdyosu (GPL-3.0-or-later, Hesapsız, Filigransız)',
    desktopOfferName: 'Ücretsiz Açık Kaynaklı Mac ve Windows Masaüstü Uygulaması (GPL-3.0-or-later, Sınırsız Çevrimdışı Yükleyiciler)',
    sectionKicker: 'Ücretsiz ve Açık Kaynak · GPL-3.0-or-later',
    sectionHeadline: 'Tüm özellikler herkes için ücretsizdir. İsteğe bağlı Ko-fi bahşişleriyle desteklenir.',
    sectionSubheadline:
      'Abonelik yok, lisans anahtarı yok, 15 saniyelik deneme yok, filigran yok. Videoları tarayıcınızda yerel olarak veya sınırsız Mac ve Windows masaüstü uygulamasıyla (İngilizce) işleyin.',
    browserPlan: {
      name: 'Tarayıcı Stüdyosu',
      priceLabel: 'ÜCRETSİZ',
      subtitleNote: 'Sonsuza dek ücretsiz · Açık kaynak · Hesap yok · Filigran yok',
      bullets: [
        'Arka plan müziğini veya sabit gürültü ve rüzgârı doğrudan tarayıcınızda kaldırın',
        '0 bayt yüklenir — yüklendikten sonra çevrimdışı çalışır',
        'Oynatmaya hazır MP4 video (kayıpsız görüntü) + temiz WAV',
        'Uzun videolar masaüstü tarayıcılarda tek bir tam dosya olarak çalışır veya güvenle hızlı parçalara bölünür',
      ],
      ctaLabel: 'Tarayıcı Stüdyosunu Aç',
    },
    desktopPlan: {
      name: 'Mac ve Windows Masaüstü Uygulaması (İngilizce)',
      priceLabel: 'ÜCRETSİZ',
      licenseNote: '%100 ücretsiz ve sınırsız · GPL-3.0-or-later · Anahtar veya deneme yok',
      subtitleNote: 'İstediğiniz kadar bilgisayara kurun · Tamamen çevrimdışı çalışır',
      bullets: [
        'Uzun videoları tarayıcı sınırı olmadan tek bir kayıpsız 4K/HD MP4 olarak işleyin',
        'İsteğe bağlı 01_, 02_ dosya numaralandırmalı sürükle-bırak klasör toplu kuyruğu',
        'Dengeli ve Max Power çok çekirdekli CPU modları (macOS .dmg ve Windows .exe)',
        'Kurulumdan sonra sıfır ağ çağrısı — telemetri yok, hesap yok, otomatik güncelleyici yok',
      ],
      ramNote: 'Donanım notu: ~1 saatten uzun videolar için 16 GB RAM önerilir.',
      ctaDownloadLabel: 'İndir (.dmg / .exe · İngilizce)',
      ctaSupportLabel: "Ko-fi'de Destek Ol",
    },
    supportBanner: {
      title: 'Barındırma ve bakım maliyetlerine katkıda bulunmak ister misiniz?',
      body: 'İsteğe bağlı Ko-fi katkıları; çevrimdışı yükleyici bant genişliğini, alan adı yenilemesini ve süren ses kalitesi testlerini karşılamaya yardımcı olur.',
      kofiCta: "Keep Voice'u Ko-fi'de Destekleyin",
      zeroPerkNote:
        'Yalnızca gönüllü bahşiş — ayrıcalık, rozet veya ek özellik yok ve vergiden düşülebilir bir bağış değildir.',
    },
    guaranteeLine:
      'GPL-3.0-or-later altında ücretsiz ve açık kaynak · 0 bayt yüklendi · Lisans anahtarı yok, telemetri yok, otomatik güncelleyici yok',
  },
};

// Keep exported aliases for backward compatibility with existing module imports
export const PRICING_BY_LOCALE = SUPPORT_BY_LOCALE;
export type LocalePricingOffer = LocaleSupportOffer;

export function getSupportForLocale(locale: SiteLocale): LocaleSupportOffer {
  return SUPPORT_BY_LOCALE[locale];
}

export const getPricingForLocale = getSupportForLocale;
