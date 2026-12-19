import type { SiteLocale } from './pricing';

export interface OfflineTrustCopy {
  locale: SiteLocale;
  dir: 'ltr' | 'rtl';
  kicker: string;
  headline: string;
  reassurance: string;
  browserPath: {
    badge: string;
    title: string;
    steps: [string, string, string];
    ctaIdle: string;
    ctaPreparing: string;
    ctaReady: string;
    statusReadyDetail: string;
    statusOfflineError: string;
    statusGenericError: string;
  };
  desktopPath: {
    badge: string;
    title: string;
    body: string;
    bullets: [string, string, string];
    ctaLabel: string;
  };
}

export const OFFLINE_TRUST_BY_LOCALE: Record<SiteLocale, OfflineTrustCopy> = {
  en: {
    locale: 'en',
    dir: 'ltr',
    kicker: 'ZERO-UPLOAD PRIVACY · VERIFY IT YOURSELF',
    headline: 'Your files stay on-device even online—or verify it offline anytime.',
    reassurance:
      'You do not need to go offline to keep media files local: zero video or audio files leave your device during normal browsing. Want physical proof? Run the 30-second Airplane-Mode Test in your browser or use the standalone Desktop App.',
    browserPath: {
      badge: 'Option 1 · Browser Airplane-Mode Test',
      title: 'Test Keep Voice with Wi-Fi off',
      steps: [
        'Click Prepare for Airplane Mode once so the ~32 MB audio/video engine saves locally.',
        'Switch on Airplane Mode or turn off Wi-Fi and mobile data.',
        'Pick or drop a video and export your clean MP4 with zero internet connection.',
      ],
      ctaIdle: 'Prepare for Airplane Mode (~32 MB)',
      ctaPreparing: 'Caching & verifying local engine…',
      ctaReady: 'Ready for Airplane Mode · Turn off Wi-Fi to test',
      statusReadyDetail: 'Local engine verified on your device. You can disconnect now and clean videos offline.',
      statusOfflineError:
        'You are currently offline before caching the browser engine. Connect briefly to click Prepare, or use the Desktop App.',
      statusGenericError:
        'This browser blocked local cache preparation. Reload normally over HTTPS or use the Desktop App.',
    },
    desktopPath: {
      badge: 'Option 2 · Standalone Offline App',
      title: 'Download the Offline Desktop App (Mac & Windows)',
      body: 'Install once and run completely offline forever—no browser tab, no ~32 MB browser cache step, and no length limits.',
      bullets: [
        'Zero network calls after installation',
        'Process multi-hour 4K/HD videos and entire folders',
        'Free & open source (GPL-3.0-or-later · English app)',
      ],
      ctaLabel: 'Download Offline Desktop App',
    },
  },

  de: {
    locale: 'de',
    dir: 'ltr',
    kicker: 'OHNE CLOUD-UPLOAD · SELBST NACHPRÜFBAR',
    headline: 'Auch online bleiben Ihre Dateien lokal – oder jederzeit offline testen.',
    reassurance:
      'Sie müssen das Internet nicht trennen, damit Mediendateien lokal bleiben: Auch normal im Browser werden keine Video- oder Audiodateien hochgeladen. Für den eigenen Test nutzen Sie einfach den Flugmodus-Check oder die Desktop-App.',
    browserPath: {
      badge: 'Option 1 · Browser-Flugmodus-Test',
      title: 'Selbsttest mit ausgeschaltetem WLAN',
      steps: [
        'Klicken Sie einmal auf „Für Flugmodus vorbereiten“, damit die ~32 MB Engine lokal im Browser gespeichert wird.',
        'Schalten Sie danach den Flugmodus ein oder trennen Sie WLAN und Mobilfunk.',
        'Video wählen und klares MP4 völlig ohne Internet exportieren.',
      ],
      ctaIdle: 'Für Flugmodus vorbereiten (~32 MB)',
      ctaPreparing: 'Lokale Engine wird zwischengespeichert…',
      ctaReady: 'Bereit für den Flugmodus · Jetzt WLAN trennen & testen',
      statusReadyDetail: 'Lokale Engine verifiziert und gespeichert. Sie können jetzt offline Videos bereinigen.',
      statusOfflineError:
        'Sie sind offline, bevor die Browser-Engine gespeichert wurde. Kurz verbinden und auf Vorbereiten klicken – oder Desktop-App nutzen.',
      statusGenericError:
        'Lokales Zwischenspeichern wurde vom Browser blockiert. Normal über HTTPS neu laden oder die Desktop-App nutzen.',
    },
    desktopPath: {
      badge: 'Option 2 · Eigenständige Offline-App',
      title: 'Offline Desktop-App laden (Mac & Windows)',
      body: 'Einmal installieren und dauerhaft ohne Internet nutzen – auf Deutsch oder Englisch, ganz ohne Browser-Cache und Längenbeschränkung.',
      bullets: [
        'Null Netzwerkaufrufe nach der Installation',
        'Mehrstündige 4K/HD-Videos und ganze Ordner am Stück',
        'Kostenlos & Open Source (GPL-3.0-or-later · DE/EN)',
      ],
      ctaLabel: 'Desktop-App laden (.dmg / .exe)',
    },
  },

  fr: {
    locale: 'fr',
    dir: 'ltr',
    kicker: 'CONFIDENTIALITÉ ZÉRO ENVOI · VÉRIFIEZ VOUS-MÊME',
    headline: 'Vos fichiers restent locaux même en ligne – ou testez hors ligne à tout moment.',
    reassurance:
      'Inutile de couper Internet pour garder vos médias en local : aucun fichier vidéo ou audio n’est envoyé pendant l’utilisation normale. Envie de vérifier concrètement ? Essayez le test en mode Avion ou utilisez l’application Desktop.',
    browserPath: {
      badge: 'Option 1 · Test mode Avion dans le navigateur',
      title: 'Tester Keep Voice Wi-Fi désactivé',
      steps: [
        'Cliquez une fois sur « Préparer le mode Avion » pour enregistrer le moteur local (~32 MB) dans votre navigateur.',
        'Activez le mode Avion ou coupez le Wi-Fi et les données mobiles.',
        'Importez votre vidéo et exportez un MP4 net sans aucune connexion.',
      ],
      ctaIdle: 'Préparer le mode Avion (~32 MB)',
      ctaPreparing: 'Mise en cache et vérification du moteur…',
      ctaReady: 'Prêt pour le mode Avion · Coupez le Wi-Fi pour tester',
      statusReadyDetail: 'Moteur local vérifié sur votre appareil. Vous pouvez couper le réseau et nettoyer vos vidéos.',
      statusOfflineError:
        'Vous êtes hors ligne avant la mise en cache du moteur. Reconnectez-vous brièvement pour cliquer sur Préparer ou utilisez l’app Desktop.',
      statusGenericError:
        'Ce navigateur a bloqué le cache local. Rechargez en HTTPS ou utilisez l’application Desktop.',
    },
    desktopPath: {
      badge: 'Option 2 · Application hors ligne autonome',
      title: 'Application Desktop hors ligne (Mac & Windows)',
      body: 'Installez-la une fois et travaillez hors connexion en français ou en anglais, sans limite de durée ni cache navigateur.',
      bullets: [
        'Zéro appel réseau après installation',
        'Vidéos 4K/HD longues et dossiers complets sans coupure',
        'Gratuit et open source (GPL-3.0-or-later · FR/EN)',
      ],
      ctaLabel: 'Télécharger l’app Desktop (.dmg / .exe)',
    },
  },

  ar: {
    locale: 'ar',
    dir: 'rtl',
    kicker: 'خصوصية بدون رفع ملفات · تحقّق بنفسك',
    headline: 'ملفاتك تبقى على جهازك حتى أثناء التصفح العادي — ويمكنك الاختبار بدون إنترنت أيضاً.',
    reassurance:
      'لست مضطراً لفصل الإنترنت لإبقاء ملفاتك محلية؛ فالمتصفح لا يرفع أي ملفات فيديو أو صوت إلى خوادمنا. وإذا أردت دليلاً عملياً بنفسك، جرّب اختبار وضع الطيران أو استخدم برنامج الكمبيوتر المكتبي.',
    browserPath: {
      badge: 'الخيار 1 · اختبار وضع الطيران في المتصفح',
      title: 'جرّب التنظيف مع إيقاف الواي فاي',
      steps: [
        'اضغط «تجهيز وضع الطيران» مرة واحدة لحفظ محرك المعالجة المحلي (~32 MB) على جهازك.',
        'فعّل وضع الطيران أو أوقف الواي فاي وبيانات الجوال.',
        'اختر الفيديو واحفظ ملف MP4 صافياً بدون أي اتصال بالإنترنت.',
      ],
      ctaIdle: 'تجهيز وضع الطيران (~32 MB)',
      ctaPreparing: 'جارٍ حفظ المحرك المحلي والتحقق منه…',
      ctaReady: 'جاهز لوضع الطيران · افصل الإنترنت الآن للتجربة',
      statusReadyDetail: 'تم التحقق من المحرك المحلي وحفظه على جهازك. يمكنك الآن فصل الإنترنت ومعالجة الفيديو.',
      statusOfflineError:
        'أنت غير متصل قبل حفظ المحرك المحلي. اتصل لحظة للضغط على تجهيز، أو استخدم تطبيق سطح المكتب.',
      statusGenericError:
        'منع المتصفح التخزين المؤقت المحلي. أعد تحميل الصفحة عبر HTTPS أو استخدم تطبيق سطح المكتب.',
    },
    desktopPath: {
      badge: 'الخيار 2 · تطبيق كمبيوتر يعمل بدون إنترنت',
      title: 'تحميل برنامج الكمبيوتر المجاني (Mac و Windows · بالإنجليزية)',
      body: 'ثبّته مرة واحدة واعمل بدون إنترنت للأبد — بدون الحاجة إلى كاش المتصفح وبلا قيود على طول الفيديو.',
      bullets: [
        'صفر اتصالات شبكة بعد التثبيت',
        'معالجة فيديوهات 4K/HD الطويلة ومجلدات كاملة',
        'مجاني ومفتوح المصدر (GPL-3.0-or-later · واجهة إنجليزية)',
      ],
      ctaLabel: 'تحميل برنامج الكمبيوتر (بالإنجليزية)',
    },
  },

  ur: {
    locale: 'ur',
    dir: 'rtl',
    kicker: 'صفر اپ لوڈ رازداری · خود تصدیق کریں',
    headline: 'عام براؤزنگ میں بھی آپ کی فائلیں آلے پر رہتی ہیں — یا آف لائن آزما کر دیکھ لیں۔',
    reassurance:
      'اپنی میڈیا فائلوں کو مقامی رکھنے کے لیے انٹرنیٹ بند کرنا ضروری نہیں ہے، کیونکہ عام موڈ میں بھی کوئی ویڈیو یا آڈیو فائل اپ لوڈ نہیں ہوتی۔ اگر آپ خود جانچنا چاہتے ہیں تو ایئرپلین موڈ ٹیسٹ چلائیں یا ڈیسک ٹاپ ایپ ڈاؤن لوڈ کریں۔',
    browserPath: {
      badge: 'آپشن 1 · براؤزر ایئرپلین موڈ ٹیسٹ',
      title: 'وائی فائی بند کر کے خود چیک کریں',
      steps: [
        'ایک بار «ایئرپلین موڈ تیار کریں» دبائیں تاکہ ~32 MB مقامی انجن آپ کے آلے پر محفوظ ہو جائے۔',
        'اب ایئرپلین موڈ آن کریں یا وائی فائی اور موبائل ڈیٹا بند کر دیں۔',
        'اپنی ویڈیو منتخب کریں اور بغیر انٹرنیٹ کے صاف MP4 محفوظ کریں۔',
      ],
      ctaIdle: 'ایئرپلین موڈ تیار کریں (~32 MB)',
      ctaPreparing: 'مقامی انجن محفوظ اور تصدیق ہو رہا ہے…',
      ctaReady: 'ایئرپلین موڈ کے لیے تیار · جانچنے کے لیے وائی فائی بند کریں',
      statusReadyDetail: 'مقامی انجن آپ کے آلے پر محفوظ ہو چکا ہے۔ اب آپ انٹرنیٹ بند کر کے آف لائن ویڈیو صاف کر سکتے ہیں۔',
      statusOfflineError:
        'مقامی انجن محفوظ ہونے سے پہلے انٹرنیٹ بند ہو گیا۔ ایک لمحے کے لیے انٹرنیٹ آن کر کے تیار کریں دبائیں یا ڈیسک ٹاپ ایپ استعمال کریں۔',
      statusGenericError:
        'اس براؤزر نے مقامی کیش کی اجازت نہیں دی۔ HTTPS پر دوبارہ لوڈ کریں یا ڈیسک ٹاپ ایپ استعمال کریں۔',
    },
    desktopPath: {
      badge: 'آپشن 2 · مکمل آف لائن ڈیسک ٹاپ ایپ',
      title: 'آف لائن ڈیسک ٹاپ ایپ ڈاؤن لوڈ کریں (Mac اور Windows · انگریزی)',
      body: 'ایک بار انسٹال کریں اور ہمیشہ بغیر انٹرنیٹ کے چلائیں — نہ براؤزر کیش کی ضرورت، نہ ویڈیو کی لمبائی کی قید۔',
      bullets: [
        'انسٹال کے بعد صفر نیٹ ورک کالز',
        'طویل 4K/HD ویڈیوز اور پورے فولڈرز ایک ساتھ صاف کریں',
        'مفت اور اوپن سورس (GPL-3.0-or-later · انگریزی ایپ)',
      ],
      ctaLabel: 'ڈیسک ٹاپ ایپ ڈاؤن لوڈ کریں (انگریزی)',
    },
  },

  fa: {
    locale: 'fa',
    dir: 'rtl',
    kicker: 'حریم خصوصی بدون آپلود · خودتان امتحان کنید',
    headline: 'در حالت عادی هم فایل‌های شما روی دستگاه می‌مانند — یا آفلاین آزمایش کنید.',
    reassurance:
      'برای محلی ماندن فایل‌های رسانه‌ای نیازی به قطع اینترنت ندارید؛ در مرورگر عادی هم هیچ فایل ویدیو یا صوتی آپلود نمی‌شود. اما اگر می‌خواهید خودتان امتحان کنید، تست حالت هواپیما یا برنامه دسکتاپ آفلاین را امتحان کنید.',
    browserPath: {
      badge: 'گزینه ۱ · تست حالت هواپیما در مرورگر',
      title: 'آزمایش با وای‌فای خاموش',
      steps: [
        'یک‌بار روی «آماده‌سازی برای حالت هواپیما» کلیک کنید تا موتور محلی ~32 MB روی دستگاه ذخیره شود.',
        'حالت هواپیما را روشن کنید یا وای‌فای و اینترنت همراه را خاموش نمایید.',
        'ویدیو را انتخاب کنید و فایل MP4 شفاف را بدون هیچ اتصالی خروجی بگیرید.',
      ],
      ctaIdle: 'آماده‌سازی برای حالت هواپیما (~32 MB)',
      ctaPreparing: 'در حال ذخیره و تأیید موتور محلی…',
      ctaReady: 'آماده حالت هواپیما · برای تست وای‌فای را خاموش کنید',
      statusReadyDetail: 'موتور محلی تأیید و ذخیره شد. اکنون می‌توانید اینترنت را قطع کرده و آفلاین کار کنید.',
      statusOfflineError:
        'پیش از ذخیره موتور محلی آفلاین شده‌اید. لحظه‌ای متصل شوید و دکمه آماده‌سازی را بزنید یا برنامه دسکتاپ را نصب کنید.',
      statusGenericError:
        'مرورگر اجازه کش محلی نداد. صفحه را در HTTPS بازخوانی کنید یا از برنامه دسکتاپ استفاده کنید.',
    },
    desktopPath: {
      badge: 'گزینه ۲ · برنامه دسکتاپ کاملاً آفلاین',
      title: 'دانلود برنامه دسکتاپ آفلاین (Mac و Windows · انگلیسی)',
      body: 'یک‌بار نصب کنید و برای همیشه بدون نیاز به اینترنت و بدون محدودیت کش مرورگر یا مدت ویدیو استفاده کنید.',
      bullets: [
        'صفر ارتباط شبکه‌ای پس از نصب',
        'پردازش ویدیوهای چندساعته 4K/HD و پوشه‌های کامل',
        'رایگان و متن‌باز (GPL-3.0-or-later · رابط انگلیسی)',
      ],
      ctaLabel: 'دانلود برنامه دسکتاپ (انگلیسی)',
    },
  },

  bn: {
    locale: 'bn',
    dir: 'ltr',
    kicker: 'শূন্য-আপলোড গোপনীয়তা · নিজেই যাচাই করুন',
    headline: 'সাধারণ মোডেও আপনার ফাইল ডিভাইসেই থাকে — চাইলে এয়ারপ্লেন মোডেও পরীক্ষা করুন।',
    reassurance:
      'মিডিয়া ফাইল লোকাল রাখতে ইন্টারনেট বন্ধ করা বাধ্যতামূলক নয়: সাধারণ ব্যবহারেও কোনো ভিডিও বা অডিও ফাইল আপলোড হয় না। তবুও নিজে যাচাই করতে চাইলে ৩০ সেকেন্ডের এয়ারপ্লেন মোড টেস্ট বা অফলাইন ডেস্কটপ অ্যাপ ব্যবহার করুন।',
    browserPath: {
      badge: 'বিকল্প ১ · ব্রাউজারে এয়ারপ্লেন মোড টেস্ট',
      title: 'ওয়াই-ফাই বন্ধ রেখে পরীক্ষা করুন',
      steps: [
        'একবার “এয়ারপ্লেন মোডের জন্য প্রস্তুত করুন” বাটনে ক্লিক করে ~32 MB স্থানীয় ইঞ্জিন ডিভাইসে ক্যাশ করুন।',
        'এবার এয়ারপ্লেন মোড চালু করুন অথবা ওয়াই-ফাই ও মোবাইল ডেটা বন্ধ করুন।',
        'আপনার ভিডিও বেছে নিন এবং কোনো ইন্টারনেট ছাড়াই পরিষ্কার MP4 সেভ করুন।',
      ],
      ctaIdle: 'এয়ারপ্লেন মোডের জন্য প্রস্তুত করুন (~32 MB)',
      ctaPreparing: 'স্থানীয় ইঞ্জিন ক্যাশ ও যাচাই হচ্ছে…',
      ctaReady: 'এয়ারপ্লেন মোডের জন্য প্রস্তুত · পরীক্ষা করতে ওয়াই-ফাই বন্ধ করুন',
      statusReadyDetail: 'স্থানীয় ইঞ্জিন যাচাই করা হয়েছে। এখনই ইন্টারনেট বন্ধ করে অফলাইনে ভিডিও পরিষ্কার করতে পারেন।',
      statusOfflineError:
        'ইঞ্জিন ক্যাশ হওয়ার আগেই আপনি অফলাইনে আছেন। ক্ষণিকের জন্য অনলাইনে এসে প্রস্তুত করুন চাপুন অথবা ডেস্কটপ অ্যাপ ব্যবহার করুন।',
      statusGenericError:
        'এই ব্রাউজার স্থানীয় ক্যাশ ব্লক করেছে। HTTPS-এ পুনরায় লোড করুন অথবা ডেস্কটপ অ্যাপ ব্যবহার করুন।',
    },
    desktopPath: {
      badge: 'বিকল্প ২ · স্বতন্ত্র অফলাইন ডেস্কটপ অ্যাপ',
      title: 'অফলাইন ডেস্কটপ অ্যাপ ডাউনলোড করুন (Mac ও Windows · ইংরেজি)',
      body: 'একবার ইনস্টল করে চিরতরে ইন্টারনেট ছাড়াই ব্যবহার করুন — ব্রাউজার ক্যাশ বা সময়ের কোনো সীমাবদ্ধতা নেই।',
      bullets: [
        'ইনস্টলের পর শূন্য নেটওয়ার্ক কল',
        'বহু-ঘণ্টার 4K/HD ভিডিও ও পুরো ফোল্ডার ব্যাচ প্রক্রিয়া',
        'বিনামূল্যে ও ওপেন সোর্স (GPL-3.0-or-later · ইংরেজি)',
      ],
      ctaLabel: 'ডেস্কটপ অ্যাপ ডাউনলোড করুন (ইংরেজি)',
    },
  },

  ms: {
    locale: 'ms',
    dir: 'ltr',
    kicker: 'PRIVASI SIFAR MUAT NAIK · SAHKAN SENDIRI',
    headline: 'Fail anda kekal pada peranti walaupun dalam mod biasa — atau uji luar talian bila-bila masa.',
    reassurance:
      'Anda tidak perlu mematikan internet agar fail media kekal setempat: tiada fail video atau audio dimuat naik semasa pelayaran biasa. Ingin mengujinya sendiri? Jalankan Ujian Mod Pesawat 30 saat di pelayar atau guna Aplikasi Desktop luar talian.',
    browserPath: {
      badge: 'Pilihan 1 · Ujian Mod Pesawat Pelayar',
      title: 'Uji Keep Voice dengan Wi-Fi dimatikan',
      steps: [
        'Klik Sediakan untuk Mod Pesawat sekali supaya enjin audio/video ~32 MB disimpan secara setempat.',
        'Hidupkan Mod Pesawat atau matikan Wi-Fi dan data mudah alih.',
        'Pilih video anda dan simpan MP4 yang jelas tanpa sebarang sambungan internet.',
      ],
      ctaIdle: 'Sediakan untuk Mod Pesawat (~32 MB)',
      ctaPreparing: 'Menyimpan & mengesahkan enjin setempat…',
      ctaReady: 'Sedia untuk Mod Pesawat · Matikan Wi-Fi untuk menguji',
      statusReadyDetail: 'Enjin setempat disahkan pada peranti anda. Anda boleh putuskan internet sekarang dan bersihkan video.',
      statusOfflineError:
        'Anda berada di luar talian sebelum enjin pelayar disimpan. Sambung sebentar untuk klik Sediakan, atau guna Aplikasi Desktop.',
      statusGenericError:
        'Pelayar ini menyekat cache setempat. Muat semula melalui HTTPS atau gunakan Aplikasi Desktop.',
    },
    desktopPath: {
      badge: 'Pilihan 2 · Aplikasi Luar Talian Berasingan',
      title: 'Muat Turun Aplikasi Desktop Luar Talian (Mac & Windows)',
      body: 'Pasang sekali dan jalankan sepenuhnya tanpa internet selama-lamanya — menyokong Bahasa Melayu terus di dalam aplikasi tanpa had panjang.',
      bullets: [
        'Sifar panggilan rangkaian selepas pemasangan',
        'Proses video 4K/HD berjam-jam dan keseluruhan folder',
        'Percuma & sumber terbuka (GPL-3.0-or-later · MS/EN)',
      ],
      ctaLabel: 'Muat Turun Aplikasi Desktop (.dmg / .exe)',
    },
  },

  id: {
    locale: 'id',
    dir: 'ltr',
    kicker: 'PRIVASI NOL UNGGAHAN · BUKTIKAN SENDIRI',
    headline: 'File Anda tetap di perangkat saat online — atau uji secara offline kapan saja.',
    reassurance:
      'Anda tidak wajib memutus internet agar file media tetap lokal: tidak ada file video atau audio yang diunggah saat pemakaian normal. Ingin mencoba langsung? Jalankan Tes Mode Pesawat 30 detik di browser atau gunakan Aplikasi Desktop offline.',
    browserPath: {
      badge: 'Opsi 1 · Tes Mode Pesawat di Browser',
      title: 'Uji Keep Voice saat Wi-Fi mati',
      steps: [
        'Klik Siapkan untuk Mode Pesawat sekali agar mesin audio/video ~32 MB tersimpan di perangkat Anda.',
        'Aktifkan Mode Pesawat atau matikan Wi-Fi dan data seluler.',
        'Pilih video Anda lalu ekspor MP4 jernih tanpa koneksi internet sama sekali.',
      ],
      ctaIdle: 'Siapkan untuk Mode Pesawat (~32 MB)',
      ctaPreparing: 'Menyimpan & memverifikasi mesin lokal…',
      ctaReady: 'Siap untuk Mode Pesawat · Matikan Wi-Fi untuk menguji',
      statusReadyDetail: 'Mesin lokal terverifikasi di perangkat Anda. Anda dapat memutus internet sekarang dan memproses video offline.',
      statusOfflineError:
        'Anda sedang offline sebelum mesin browser tersimpan. Sambungkan sebentar untuk klik Siapkan, atau pakai Aplikasi Desktop.',
      statusGenericError:
        'Browser ini memblokir cache lokal. Muat ulang melalui HTTPS atau gunakan Aplikasi Desktop.',
    },
    desktopPath: {
      badge: 'Opsi 2 · Aplikasi Offline Mandiri',
      title: 'Unduh Aplikasi Desktop Offline (Mac & Windows)',
      body: 'Instal sekali lalu jalankan sepenuhnya tanpa internet selamanya — mendukung Bahasa Indonesia langsung di antarmuka tanpa batas durasi.',
      bullets: [
        'Nol panggilan jaringan setelah instalasi',
        'Proses video 4K/HD berjam-jam dan seluruh folder',
        'Gratis & sumber terbuka (GPL-3.0-or-later · ID/EN)',
      ],
      ctaLabel: 'Unduh Aplikasi Desktop (.dmg / .exe)',
    },
  },

  tr: {
    locale: 'tr',
    dir: 'ltr',
    kicker: 'SIFIR YÜKLEME GİZLİLİĞİ · KENDİNİZ DOĞRULAYIN',
    headline: 'Normal modda da dosyalarınız cihazınızda kalır — dilerseniz çevrimdışı test edin.',
    reassurance:
      'Medya dosyalarınızın yerelde kalması için interneti kapatmanız gerekmez: normal kullanımda hiçbir video veya ses dosyası yüklenmez. Kendiniz test etmek isterseniz tarayıcıda 30 saniyelik Uçak Modu Testini yapın veya Masaüstü Uygulamasını indirin.',
    browserPath: {
      badge: 'Seçenek 1 · Tarayıcıda Uçak Modu Testi',
      title: "Wi-Fi kapalıyken Keep Voice'u test edin",
      steps: [
        '~32 MB yerel ses/video motorunun cihazınıza kaydedilmesi için bir kez Uçak Modu için Hazırla düğmesine tıklayın.',
        'Uçak Modunu açın veya Wi-Fi ve mobil veriyi kapatın.',
        'Videonuzu seçin ve sıfır internet bağlantısıyla temiz MP4 çıktısını alın.',
      ],
      ctaIdle: 'Uçak Modu için Hazırla (~32 MB)',
      ctaPreparing: 'Yerel motor önbelleğe alınıyor ve doğrulanıyor…',
      ctaReady: 'Uçak Moduna Hazır · Test için Wi-Fi kapatın',
      statusReadyDetail: 'Yerel motor doğrulandı ve kaydedildi. Şimdi interneti kapatıp çevrimdışı temizlik yapabilirsiniz.',
      statusOfflineError:
        'Tarayıcı motoru önbelleğe alınmadan çevrimdışısınız. Hazırla düğmesi için kısa süreli bağlanın veya Masaüstü Uygulamasını kullanın.',
      statusGenericError:
        'Bu tarayıcı yerel önbelleği engelledi. HTTPS üzerinden yenileyin veya Masaüstü Uygulamasını kullanın.',
    },
    desktopPath: {
      badge: 'Seçenek 2 · Bağımsız Çevrimdışı Uygulama',
      title: 'Çevrimdışı Masaüstü Uygulamasını İndirin (Mac ve Windows)',
      body: 'Bir kez kurun ve tarayıcı önbelleği ya da süre sınırı olmadan Türkçe veya İngilizce arayüzle sonsuza dek internetsiz çalıştırın.',
      bullets: [
        'Kurulumdan sonra sıfır ağ bağlantısı',
        'Saatlerce süren 4K/HD videoları ve tüm klasörleri işler',
        'Ücretsiz ve açık kaynaklı (GPL-3.0-or-later · TR/EN)',
      ],
      ctaLabel: 'Masaüstü Uygulamasını İndir (.dmg / .exe)',
    },
  },
};

export function getOfflineTrustForLocale(locale: SiteLocale): OfflineTrustCopy {
  return OFFLINE_TRUST_BY_LOCALE[locale] ?? OFFLINE_TRUST_BY_LOCALE.en;
}
