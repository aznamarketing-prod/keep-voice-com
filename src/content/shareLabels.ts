/**
 * Localized strings and privacy-first share URL builders for ShareButton across all 10 locales.
 * Uses pure encodeURIComponent() query params and <a href target="_blank" rel="noopener noreferrer">
 * intents with zero external tracking SDKs, pixels, or window.open calls.
 */

import type { SiteLocale } from './pricing';

export interface ShareLocaleCopy {
  buttonLabel: string;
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
    menuTitle: 'Share keep-voice.com (no trackers)',
    nativeShare: 'Share via Device…',
    copyLink: 'Copy link',
    copied: 'Link copied!',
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
      'Share keep-voice.com with family, teachers, or editors who need private offline voice cleanup.',
  },
  de: {
    buttonLabel: 'Teilen',
    menuTitle: 'keep-voice.com teilen (ohne Tracker)',
    nativeShare: 'Über Gerät teilen…',
    copyLink: 'Link kopieren',
    copied: 'Link kopiert!',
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
      'Teilen Sie keep-voice.com mit Kolleginnen, Familie oder Lehrkräften – kostenlos und ohne Upload.',
  },
  fr: {
    buttonLabel: 'Partager',
    menuTitle: 'Partager keep-voice.com (sans traceur)',
    nativeShare: 'Partager via l’appareil…',
    copyLink: 'Copier le lien',
    copied: 'Lien copié !',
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
      'Partagez keep-voice.com avec vos proches, enseignants ou monteurs ayant besoin d’un outil confidentiel.',
  },
  ar: {
    buttonLabel: 'مشاركة',
    menuTitle: 'مشاركة keep-voice.com (بدون تتبع)',
    nativeShare: 'المشاركة عبر الجهاز…',
    copyLink: 'نسخ الرابط',
    copied: 'تم نسخ الرابط!',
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
      'شارك keep-voice.com مع العائلة والمعلمين وكل من يريد إزالة الموسيقى من الفيديو بخصوصية تامة.',
  },
  ur: {
    buttonLabel: 'شیئر کریں',
    menuTitle: 'keep-voice.com شیئر کریں (بغیر ٹریکر)',
    nativeShare: 'ڈیوائس سے شیئر کریں…',
    copyLink: 'لنک کاپی کریں',
    copied: 'لنک کاپی ہو گیا!',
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
      'keep-voice.com کو خاندان، اساتذہ یا دوستوں کے ساتھ شیئر کریں جنہیں نجی آف لائن صفائی چاہیے۔',
  },
  fa: {
    buttonLabel: 'اشتراک‌گذاری',
    menuTitle: 'اشتراک‌گذاری keep-voice.com (بدون ردیاب)',
    nativeShare: 'اشتراک‌گذاری از طریق دستگاه…',
    copyLink: 'کپی لینک',
    copied: 'لینک کپی شد!',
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
      'keep-voice.com را با خانواده، معلمان و دوستانی که به پاک‌سازی خصوصی نیاز دارند به اشتراک بگذارید.',
  },
  bn: {
    buttonLabel: 'শেয়ার করুন',
    menuTitle: 'keep-voice.com শেয়ার করুন (ট্র্যাকারমুক্ত)',
    nativeShare: 'ডিভাইস দিয়ে শেয়ার করুন…',
    copyLink: 'লিংক কপি করুন',
    copied: 'লিংক কপি হয়েছে!',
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
      'পরিবার, শিক্ষক বা বন্ধুদের সঙ্গে keep-voice.com শেয়ার করুন যারা ব্যক্তিগত অফলাইন ক্লিনআপ চান।',
  },
  ms: {
    buttonLabel: 'Kongsi',
    menuTitle: 'Kongsi keep-voice.com (tanpa penjejak)',
    nativeShare: 'Kongsi melalui Peranti…',
    copyLink: 'Salin pautan',
    copied: 'Pautan disalin!',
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
      'Kongsikan keep-voice.com dengan keluarga, guru atau rakan yang memerlukan pembersihan audio secara peribadi.',
  },
  id: {
    buttonLabel: 'Bagikan',
    menuTitle: 'Bagikan keep-voice.com (tanpa pelacak)',
    nativeShare: 'Bagikan lewat Perangkat…',
    copyLink: 'Salin tautan',
    copied: 'Tautan disalin!',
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
      'Bagikan keep-voice.com kepada keluarga, guru, atau editor yang membutuhkan pembersihan suara pribadi.',
  },
  tr: {
    buttonLabel: 'Paylaş',
    menuTitle: "keep-voice.com'u paylaş (izleyici yok)",
    nativeShare: 'Cihazla Paylaş…',
    copyLink: 'Bağlantıyı kopyala',
    copied: 'Bağlantı kopyalandı!',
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
      "Gizli çevrimdışı ses temizliğine ihtiyaç duyan aileniz, öğretmenler veya içerik üreticileriyle keep-voice.com'u paylaşın.",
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
