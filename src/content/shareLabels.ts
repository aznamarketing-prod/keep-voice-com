/**
 * Localized strings and privacy-first share URL builders for ShareButton across all 10 locales.
 * Uses pure encodeURIComponent() query params and <a href target="_blank" rel="noopener noreferrer">
 * intents with zero external tracking SDKs, pixels, or window.open calls.
 */

import type { SiteLocale } from './pricing';

export interface ShareLocaleCopy {
  buttonLabel: string;
  shareKeepVoiceLabel: string;
  menuTitle: string;
  nativeShare: string;
  copyLink: string;
  copied: string;
  whatsapp: string;
  telegram: string;
  xLabel: string;
  facebook: string;
  email: string;
  defaultShareTitle: string;
  defaultShareText: string;
  emailSubject: string;
  postExportTitle: string;
  postExportBody: string;
}

export const SHARE_LABELS_BY_LOCALE: Record<SiteLocale, ShareLocaleCopy> = {
  en: {
    buttonLabel: 'Share',
    shareKeepVoiceLabel: 'Share Keep Voice',
    menuTitle: 'Share keep-voice.com (no trackers)',
    nativeShare: 'Share via Device…',
    copyLink: 'Copy keep-voice.com link',
    copied: 'keep-voice.com link copied!',
    whatsapp: 'WhatsApp',
    telegram: 'Telegram',
    xLabel: 'X / Twitter',
    facebook: 'Facebook',
    email: 'Email',
    defaultShareTitle: 'keep-voice.com — Remove Music, Keep Voice (100% On-Device)',
    defaultShareText:
      'Remove background music and steady noise from videos 100% privately on your own device with zero cloud uploads:',
    emailSubject: 'Free offline tool to remove music from videos (keep-voice.com)',
    postExportTitle: 'Happy with your cleaned video?',
    postExportBody:
      'Keep Voice is free and 100% offline. Share keep-voice.com with family, teachers, or editors — or support hosting and maintenance on Ko-fi.',
  },
  de: {
    buttonLabel: 'Teilen',
    shareKeepVoiceLabel: 'Keep Voice teilen',
    menuTitle: 'keep-voice.com teilen (ohne Tracker)',
    nativeShare: 'Über Gerät teilen…',
    copyLink: 'keep-voice.com-Link kopieren',
    copied: 'keep-voice.com-Link kopiert!',
    whatsapp: 'WhatsApp',
    telegram: 'Telegram',
    xLabel: 'X / Twitter',
    facebook: 'Facebook',
    email: 'E-Mail',
    defaultShareTitle: 'keep-voice.com — Musik & Geräusche offline aus Videos entfernen',
    defaultShareText:
      'Entfernt Hintergrundmusik und Störgeräusche 100 % lokal auf dem eigenen Gerät ohne Cloud-Upload:',
    emailSubject: 'Kostenloses Offline-Tool: Musik aus Videos entfernen (keep-voice.com)',
    postExportTitle: 'Zufrieden mit dem bereinigten Video?',
    postExportBody:
      'Keep Voice ist kostenlos und 100 % offline. Teilen Sie keep-voice.com mit Familie, Lehrkräften oder Kolleginnen – oder unterstützen Sie Hosting und Wartung freiwillig auf Ko-fi.',
  },
  fr: {
    buttonLabel: 'Partager',
    shareKeepVoiceLabel: 'Partager Keep Voice',
    menuTitle: 'Partager keep-voice.com (sans traceur)',
    nativeShare: 'Partager via l’appareil…',
    copyLink: 'Copier le lien keep-voice.com',
    copied: 'Lien keep-voice.com copié !',
    whatsapp: 'WhatsApp',
    telegram: 'Telegram',
    xLabel: 'X / Twitter',
    facebook: 'Facebook',
    email: 'E-mail',
    defaultShareTitle: 'keep-voice.com — Supprimer la musique d’une vidéo hors ligne',
    defaultShareText:
      'Supprime la musique de fond des vidéos 100 % localement sur votre appareil sans envoi vers le cloud :',
    emailSubject: 'Outil gratuit hors ligne pour garder la voix dans une vidéo (keep-voice.com)',
    postExportTitle: 'Satisfait de votre vidéo nettoyée ?',
    postExportBody:
      'Keep Voice est gratuit et 100 % hors ligne. Partagez keep-voice.com avec vos proches, enseignants ou monteurs, ou soutenez librement l’hébergement sur Ko-fi.',
  },
  ar: {
    buttonLabel: 'مشاركة',
    shareKeepVoiceLabel: 'مشاركة Keep Voice',
    menuTitle: 'مشاركة keep-voice.com (بدون تتبع)',
    nativeShare: 'المشاركة عبر الجهاز…',
    copyLink: 'نسخ رابط keep-voice.com',
    copied: 'تم نسخ رابط keep-voice.com!',
    whatsapp: 'واتساب',
    telegram: 'تيليجرام',
    xLabel: 'إكس (X)',
    facebook: 'فيسبوك',
    email: 'البريد الإلكتروني',
    defaultShareTitle: 'keep-voice.com — إزالة الموسيقى من الفيديو مجاناً على جهازك',
    defaultShareText:
      'أداة مجانية لإزالة الموسيقى الخلفية من الفيديو مع الحفاظ على الصوت 100% على جهازك بدون رفع أي ملف:',
    emailSubject: 'أداة مجانية لإزالة الموسيقى من الفيديو بدون رفع (keep-voice.com)',
    postExportTitle: 'هل أعجبتك نتيجة الفيديو؟',
    postExportBody:
      'أداة Keep Voice مجانية وتعمل 100% بدون إنترنت. شارك keep-voice.com مع العائلة والمعلمين، أو ساهم اختيارياً في تكاليف الاستضافة على Ko-fi.',
  },
  ur: {
    buttonLabel: 'شیئر کریں',
    shareKeepVoiceLabel: 'Keep Voice شیئر کریں',
    menuTitle: 'keep-voice.com شیئر کریں (بغیر ٹریکر)',
    nativeShare: 'ڈیوائس سے شیئر کریں…',
    copyLink: 'keep-voice.com کا لنک کاپی کریں',
    copied: 'keep-voice.com کا لنک کاپی ہو گیا!',
    whatsapp: 'WhatsApp',
    telegram: 'Telegram',
    xLabel: 'X / Twitter',
    facebook: 'Facebook',
    email: 'ای میل',
    defaultShareTitle: 'keep-voice.com — ویڈیو سے موسیقی ہٹائیں، آواز رکھیں (100% آلے پر)',
    defaultShareText:
      'کلاؤڈ پر کچھ اپ لوڈ کیے بغیر اپنے ہی آلے پر ویڈیوز سے پس منظر کی موسیقی مفت ہٹائیں:',
    emailSubject: 'ویڈیو سے موسیقی آف لائن ہٹانے کا مفت ٹول (keep-voice.com)',
    postExportTitle: 'صاف ویڈیو سے مطمئن ہیں؟',
    postExportBody:
      'Keep Voice مفت اور 100% آف لائن ہے۔ keep-voice.com کو خاندان، اساتذہ یا دوستوں کے ساتھ شیئر کریں، یا Ko-fi پر اختیاری معاونت کریں۔',
  },
  fa: {
    buttonLabel: 'اشتراک‌گذاری',
    shareKeepVoiceLabel: 'اشتراک‌گذاری Keep Voice',
    menuTitle: 'اشتراک‌گذاری keep-voice.com (بدون ردیاب)',
    nativeShare: 'اشتراک‌گذاری از طریق دستگاه…',
    copyLink: 'کپی لینک keep-voice.com',
    copied: 'لینک keep-voice.com کپی شد!',
    whatsapp: 'WhatsApp',
    telegram: 'Telegram',
    xLabel: 'X / Twitter',
    facebook: 'Facebook',
    email: 'ایمیل',
    defaultShareTitle: 'keep-voice.com — حذف موسیقی از ویدیو به‌صورت آفلاین و رایگان',
    defaultShareText:
      'حذف رایگان موسیقی پس‌زمینه از ویدیوها ۱۰۰٪ روی دستگاه خودتان بدون آپلود در فضای ابری:',
    emailSubject: 'ابزار رایگان و آفلاین حذف موسیقی از ویدیو (keep-voice.com)',
    postExportTitle: 'از ویدیوی پاک‌سازی‌شده راضی هستید؟',
    postExportBody:
      'Keep Voice رایگان و ۱۰۰٪ آفلاین است. keep-voice.com را با خانواده، معلمان و دوستان به اشتراک بگذارید یا به‌صورت اختیاری در Ko-fi حمایت کنید.',
  },
  bn: {
    buttonLabel: 'শেয়ার করুন',
    shareKeepVoiceLabel: 'Keep Voice শেয়ার করুন',
    menuTitle: 'keep-voice.com শেয়ার করুন (ট্র্যাকারমুক্ত)',
    nativeShare: 'ডিভাইস দিয়ে শেয়ার করুন…',
    copyLink: 'keep-voice.com লিংক কপি করুন',
    copied: 'keep-voice.com লিংক কপি হয়েছে!',
    whatsapp: 'WhatsApp',
    telegram: 'Telegram',
    xLabel: 'X / Twitter',
    facebook: 'Facebook',
    email: 'ইমেইল',
    defaultShareTitle: 'keep-voice.com — অফলাইনে ভিডিও থেকে মিউজিক সরান, ভয়েস রাখুন',
    defaultShareText:
      'ক্লাউডে কোনো ফাইল আপলোড না করেই নিজের ডিভাইসে বিনামূল্যে ভিডিও থেকে ব্যাকগ্রাউন্ড মিউজিক সরান:',
    emailSubject: 'ভিডিও থেকে মিউজিক সরানোর ফ্রি অফলাইন টুল (keep-voice.com)',
    postExportTitle: 'পরিষ্কার ভিডিওটি পছন্দ হয়েছে?',
    postExportBody:
      'Keep Voice বিনামূল্যে এবং ১০০% অফলাইন। পরিবার, শিক্ষক বা বন্ধুদের সঙ্গে keep-voice.com শেয়ার করুন, অথবা Ko-fi-তে ঐচ্ছিক সহায়তা করুন।',
  },
  ms: {
    buttonLabel: 'Kongsi',
    shareKeepVoiceLabel: 'Kongsi Keep Voice',
    menuTitle: 'Kongsi keep-voice.com (tanpa penjejak)',
    nativeShare: 'Kongsi melalui Peranti…',
    copyLink: 'Salin pautan keep-voice.com',
    copied: 'Pautan keep-voice.com disalin!',
    whatsapp: 'WhatsApp',
    telegram: 'Telegram',
    xLabel: 'X / Twitter',
    facebook: 'Facebook',
    email: 'E-mel',
    defaultShareTitle: 'keep-voice.com — Buang Muzik daripada Video Secara Luar Talian',
    defaultShareText:
      'Buang muzik latar daripada video 100% pada peranti anda secara percuma tanpa muat naik ke awan:',
    emailSubject: 'Alat percuma luar talian buang muzik dari video (keep-voice.com)',
    postExportTitle: 'Puas hati dengan video bersih anda?',
    postExportBody:
      'Keep Voice percuma dan 100% luar talian. Kongsikan keep-voice.com dengan keluarga, guru atau rakan, atau sokong kos pengehosan secara sukarela di Ko-fi.',
  },
  id: {
    buttonLabel: 'Bagikan',
    shareKeepVoiceLabel: 'Bagikan Keep Voice',
    menuTitle: 'Bagikan keep-voice.com (tanpa pelacak)',
    nativeShare: 'Bagikan lewat Perangkat…',
    copyLink: 'Salin tautan keep-voice.com',
    copied: 'Tautan keep-voice.com disalin!',
    whatsapp: 'WhatsApp',
    telegram: 'Telegram',
    xLabel: 'X / Twitter',
    facebook: 'Facebook',
    email: 'Email',
    defaultShareTitle: 'keep-voice.com — Hapus Musik dari Video Secara Offline',
    defaultShareText:
      'Hapus musik latar dari video 100% lokal di perangkat Anda secara gratis tanpa unggahan cloud:',
    emailSubject: 'Alat gratis offline penghapus musik video (keep-voice.com)',
    postExportTitle: 'Puas dengan video bersih Anda?',
    postExportBody:
      'Keep Voice gratis dan 100% offline. Bagikan keep-voice.com kepada keluarga, guru, atau editor, atau dukung biaya hosting secara sukarela di Ko-fi.',
  },
  tr: {
    buttonLabel: 'Paylaş',
    shareKeepVoiceLabel: "Keep Voice'u Paylaş",
    menuTitle: "keep-voice.com'u paylaş (izleyici yok)",
    nativeShare: 'Cihazla Paylaş…',
    copyLink: 'keep-voice.com bağlantısını kopyala',
    copied: 'keep-voice.com bağlantısı kopyalandı!',
    whatsapp: 'WhatsApp',
    telegram: 'Telegram',
    xLabel: 'X / Twitter',
    facebook: 'Facebook',
    email: 'E-posta',
    defaultShareTitle: 'keep-voice.com — Videodan Müziği Çevrimdışı Kaldır',
    defaultShareText:
      'Buluta hiçbir dosya yüklemeden kendi cihazınızda videolardan arka plan müziğini ücretsiz kaldırın:',
    emailSubject: 'Videolardan müziği çevrimdışı kaldırmak için ücretsiz araç (keep-voice.com)',
    postExportTitle: 'Temizlenen videodan memnun musunuz?',
    postExportBody:
      "Keep Voice ücretsizdir ve %100 çevrimdışı çalışır. keep-voice.com'u aileniz, öğretmenler veya içerik üreticileriyle paylaşın ya da Ko-fi üzerinden gönüllü destek olun.",
  },
};

export interface BuiltShareUrls {
  whatsapp: string;
  telegram: string;
  twitter: string;
  facebook: string;
  email: string;
}

/**
 * Builds privacy-first zero-tracker intent URLs using strict encodeURIComponent() encoding
 * so RTL scripts (ar, ur, fa), Bengali (bn), and Turkish/French accents preserve cleanly.
 */
export function buildShareUrls(params: {
  url: string;
  text: string;
  subject: string;
}): BuiltShareUrls {
  const { url, text, subject } = params;
  const combinedText = `${text} ${url}`.trim();
  return {
    whatsapp: `https://wa.me/?text=${encodeURIComponent(combinedText)}`,
    telegram: `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`,
    twitter: `https://x.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    email: `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`${text}\n\n${url}`)}`,
  };
}
