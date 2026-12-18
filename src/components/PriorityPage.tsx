import React from 'react';
import { ArrowRight, Check, ChevronDown, Globe, Laptop, Lock, Play } from 'lucide-react';
import {
  DOWNLOAD_PAGE_SWITCHER_LABEL,
  getPriorityPageForLocale,
} from '../content/desktopDownloadUi';
import { LOCALE_REGISTRY, type SiteLocale } from '../content/pricing';
import { PRIORITY_PAGES } from '../content/priorityPages';
import { getPathForRoute, type AppRouteId, type PriorityPageId } from '../content/useCases';
import { LAST_UPDATED_LABEL } from '../seo/routeSeo';
import { HeroTryYourOwnCard, type HeroTryYourOwnLabels } from './HeroTryYourOwnCard';
import { MacInstallGuide } from './MacInstallGuide';
import { OfflineTrustPanel } from './OfflineTrustPanel';
import { PricingSection, renderBidiText } from './PricingSection';
import { ShareButton } from './ShareButton';

interface PriorityPageProps {
  pageId: PriorityPageId;
  locale?: SiteLocale;
  onSelectLocale?: (locale: SiteLocale) => void;
  onNavigate: (route: AppRouteId) => void;
  onOpenDesktopApp: () => void;
  embeddedStudio?: React.ReactNode;
  embeddedStudioExpanded?: boolean;
  onPrimaryStudioAction?: () => void;
}

export const PriorityPage: React.FC<PriorityPageProps> = ({
  pageId,
  locale = 'en',
  onSelectLocale,
  onNavigate,
  onOpenDesktopApp,
  embeddedStudio,
  embeddedStudioExpanded = false,
  onPrimaryStudioAction,
}) => {
  const isDownloadPage = pageId === 'mac' || pageId === 'windows';
  const page = isDownloadPage ? getPriorityPageForLocale(pageId, locale) : PRIORITY_PAGES[pageId];
  const isRtl = page.dir === 'rtl';

  const handleRouteAnchor =
    (target: AppRouteId) => (e: React.MouseEvent<HTMLAnchorElement>) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      onNavigate(target);
    };

  const tryCardLabels: HeroTryYourOwnLabels | undefined =
    page.lang === 'ar'
      ? {
          kicker: 'جرّبها على فيديوك الخاص · بدون رفع ملفات',
          headline: 'اختبر النتيجة مباشرة على ملفك، بدون تسجيل وبدون رفع ملفاتك للإنترنت.',
          dropTitle: 'افتح الاستوديو واختر فيديوك الخاص',
          dropSubtitle: 'MP4 · MOV · MKV · WEBM · MP3 · WAV',
          actionLabel: 'جرّب على ملفك',
          steps: [
            { num: '01', label: 'اختر ملفك' },
            { num: '02', label: 'تنظيف محلي 100%' },
            { num: '03', label: 'احفظ فيديو MP4 صافياً' },
          ],
          privacyFooter: 'صفر بايت يُرفع للإنترنت · يعمل مباشرة داخل المتصفح',
          caption: 'يعمل حتى مع إيقاف الواي فاي · بدون تسجيل · بدون علامة مائية',
        }
      : page.lang === 'ur'
        ? {
            kicker: 'اپنی ویڈیو پر آزمائیں · صفر اپ لوڈ',
            headline: 'بغیر کسی اکاؤنٹ یا انٹرنیٹ اپ لوڈ کے، براہِ راست اپنے کلپ پر نتیجہ چیک کریں۔',
            dropTitle: 'اسٹوڈیو کھولیں اور اپنی ویڈیو منتخب کریں',
            dropSubtitle: 'MP4 · MOV · MKV · WEBM · MP3 · WAV',
            actionLabel: 'اپنی فائل پر آزمائیں',
            steps: [
              { num: '01', label: 'فائل منتخب کریں' },
              { num: '02', label: '100% مقامی صفائی' },
              { num: '03', label: 'صاف MP4 محفوظ کریں' },
            ],
            privacyFooter: 'صفر بائٹس اپ لوڈ · براہِ راست آپ کے براؤزر میں چلتا ہے',
            caption: 'وائی فائی بند کر کے بھی چلتا ہے · کوئی سائن اپ نہیں · کوئی واٹر مارک نہیں',
          }
        : page.lang === 'fa'
          ? {
              kicker: 'روی ویدیوی خودتان امتحان کنید · صفر آپلود',
              headline: 'نتیجه را مستقیماً روی فایل خودتان ببینید — بدون حساب کاربری و بدون آپلود در اینترنت.',
              dropTitle: 'استودیو را باز کنید و ویدیو را انتخاب کنید',
              dropSubtitle: 'MP4 · MOV · MKV · WEBM · MP3 · WAV',
              actionLabel: 'آزمایش روی فایل شما',
              steps: [
                { num: '01', label: 'انتخاب فایل' },
                { num: '02', label: 'پاک‌سازی ۱۰۰٪ محلی' },
                { num: '03', label: 'ذخیره MP4 شفاف' },
              ],
              privacyFooter: 'صفر بایت آپلود · اجرا مستقیماً در مرورگر شما',
              caption: 'حتی با وای‌فای خاموش کار می‌کند · بدون ثبت‌نام · بدون واترمارک',
            }
          : page.lang === 'bn'
            ? {
                kicker: 'নিজের ভিডিওতে পরীক্ষা করুন · শূন্য আপলোড',
                headline: 'কোনো অ্যাকাউন্ট বা আপলোড ছাড়াই সরাসরি আপনার নিজস্ব ক্লিপে ফলাফল দেখুন।',
                dropTitle: 'স্টুডিও খুলুন এবং আপনার ভিডিও বেছে নিন',
                dropSubtitle: 'MP4 · MOV · MKV · WEBM · MP3 · WAV',
                actionLabel: 'নিজের ফাইলে পরীক্ষা করুন',
                steps: [
                  { num: '01', label: 'ফাইল বেছে নিন' },
                  { num: '02', label: '১০০% স্থানীয় পরিচ্ছন্নতা' },
                  { num: '03', label: 'পরিষ্কার MP4 সংরক্ষণ করুন' },
                ],
                privacyFooter: 'শূন্য বাইট আপলোড · সরাসরি আপনার ব্রাউজারে চলে',
                caption: 'ওয়াই-ফাই বন্ধ রেখেও কাজ করে · সাইন আপ নেই · ওয়াটারমার্ক নেই',
              }
            : page.lang === 'ms'
              ? {
                  kicker: 'Cuba pada video anda sendiri · Sifar muat naik',
                  headline:
                    'Uji hasilnya terus pada klip anda sendiri — tanpa akaun dan tanpa muat naik ke awan.',
                  dropTitle: 'Buka Studio & pilih video anda sendiri',
                  dropSubtitle: 'MP4 · MOV · MKV · WEBM · MP3 · WAV',
                  actionLabel: 'Uji pada Fail Anda',
                  steps: [
                    { num: '01', label: 'Pilih fail anda' },
                    { num: '02', label: 'Pembersihan 100% setempat' },
                    { num: '03', label: 'Simpan MP4 yang jelas' },
                  ],
                  privacyFooter: '0 bait dimuat naik · Berjalan terus dalam pelayar anda',
                  caption: 'Berfungsi walaupun Wi-Fi dimatikan · Tanpa daftar · Tanpa tera air',
                }
              : page.lang === 'id'
                ? {
                    kicker: 'Coba pada video Anda sendiri · Nol unggahan',
                    headline:
                      'Uji hasilnya langsung pada klip Anda sendiri — tanpa akun dan tanpa unggahan cloud.',
                    dropTitle: 'Buka Studio & pilih video Anda sendiri',
                    dropSubtitle: 'MP4 · MOV · MKV · WEBM · MP3 · WAV',
                    actionLabel: 'Uji di File Anda',
                    steps: [
                      { num: '01', label: 'Pilih file Anda' },
                      { num: '02', label: 'Pembersihan 100% lokal' },
                      { num: '03', label: 'Simpan MP4 yang jernih' },
                    ],
                    privacyFooter: '0 byte diunggah · Berjalan langsung di peramban Anda',
                    caption: 'Tetap jalan saat Wi-Fi mati · Tanpa daftar · Tanpa watermark',
                  }
                : page.lang === 'tr'
                  ? {
                      kicker: 'Kendi videonuzda deneyin · Sıfır yükleme',
                      headline:
                        'Sonucu doğrudan kendi klibinizde test edin — hesap olmadan, buluta yükleme yapmadan.',
                      dropTitle: "Stüdyo'yu açın ve videonuzu seçin",
                      dropSubtitle: 'MP4 · MOV · MKV · WEBM · MP3 · WAV',
                      actionLabel: 'Dosyanızda Deneyin',
                      steps: [
                        { num: '01', label: 'Dosyanızı seçin' },
                        { num: '02', label: '%100 yerel temizlik' },
                        { num: '03', label: 'Net MP4 kaydedin' },
                      ],
                      privacyFooter: '0 bayt yükleme · Doğrudan tarayıcınızda çalışır',
                      caption: 'Wi-Fi kapalıyken bile çalışır · Kayıt yok · Filigran yok',
                    }
                  : page.lang === 'de'
                    ? {
                        kicker: 'Mit eigenem Video testen · Ohne Upload',
                        headline:
                          'Prüfen Sie das Ergebnis direkt an Ihrem eigenen Clip – ohne Anmeldung, direkt im Browser.',
                        dropTitle: 'Studio öffnen & eigenes Video testen',
                        dropSubtitle: 'MP4 · MOV · MKV · WEBM · MP3 · WAV',
                        actionLabel: 'Eigene Datei testen',
                        steps: [
                          { num: '01', label: 'Datei wählen' },
                          { num: '02', label: '100 % lokal gereinigt' },
                          { num: '03', label: 'Scharfes MP4 sichern' },
                        ],
                        privacyFooter: '0 Bytes Upload · Läuft direkt in Ihrem Browser',
                        caption: 'Funktioniert auch offline · Ohne Anmeldung · Kein Wasserzeichen',
                      }
                    : page.lang === 'fr'
                      ? {
                          kicker: 'Testez sur votre propre vidéo · Zéro envoi cloud',
                          headline:
                            'Vérifiez le résultat directement sur votre fichier – sans compte, sans upload, dans le navigateur.',
                          dropTitle: 'Ouvrir le studio & choisir votre vidéo',
                          dropSubtitle: 'MP4 · MOV · MKV · WEBM · MP3 · WAV',
                          actionLabel: 'Tester sur votre fichier',
                          steps: [
                            { num: '01', label: 'Choisissez votre fichier' },
                            { num: '02', label: 'Traitement 100 % local' },
                            { num: '03', label: 'Enregistrez votre MP4 net' },
                          ],
                          privacyFooter: 'Zéro octet envoyé · Fonctionne dans votre navigateur',
                          caption: 'Fonctionne même Wi-Fi coupé · Sans inscription · Sans filigrane',
                        }
                      : undefined;

  const privacyBanner =
    page.lang === 'ar'
      ? {
          kicker: 'خصوصية مطلقة بدون سحابة',
          title: 'آمن تماماً للفيديوهات العائلية والمحادثات الخاصة',
          body: 'لأن keep-voice.com يعالج الفيديو محلياً بالكامل على جهازك دون رفع بايت واحد إلى الإنترنت، يمكنك تنظيف فيديوهات الأطفال والمحاضرات الخاصة والدروس النسائية بثقة تامة، حتى عند إيقاف الواي فاي.',
        }
      : page.lang === 'ur'
        ? {
            kicker: 'کلاؤڈ کے بغیر مکمل رازداری',
            title: 'نجی خاندانی ویڈیوز اور رازدارانہ گفتگو کے لیے 100% محفوظ',
            body: 'کیونکہ keep-voice.com انٹرنیٹ پر ایک بائٹ بھی اپ لوڈ کیے بغیر آپ کے اپنے آلے پر ہر ویڈیو کو مقامی طور پر صاف کرتا ہے، آپ بچوں کے کلپس، نجی دروس اور ذاتی گفتگو کو وائی فائی بند کر کے بھی مکمل اطمینان کے ساتھ صاف کر سکتے ہیں۔',
          }
        : page.lang === 'fa'
          ? {
              kicker: 'حریم خصوصی مطلق بدون سرور ابری',
              title: 'کاملاً امن برای ویدیوهای خانوادگی و گفتگوهای محرمانه',
              body: 'از آنجا که keep-voice.com بدون ارسال حتی یک بایت به اینترنت تمام ویدیوها را روی دستگاه خودتان پردازش می‌کند، می‌توانید ویدیوهای کودکان، دروس خصوصی و فایل‌های حساس را حتی با وای‌فای خاموش با اطمینان کامل پاک‌سازی کنید.',
            }
          : page.lang === 'bn'
            ? {
                kicker: 'শূন্য-ক্লাউড গোপনীয়তার নিশ্চয়তা',
                title: 'ব্যক্তিগত ভিডিও ও গোপনীয় কথোপকথনের জন্য সম্পূর্ণ নিরাপদ',
                body: 'দূরবর্তী সার্ভারে ভিডিও আপলোড করা ক্লাউড টুলের মতো নয়—keep-voice.com আপনার নিজের ডিভাইসে ১০০% স্থানীয়ভাবে কাজ করে। পারিবারিক ক্লিপ, শিশুদের ভিডিও এবং ব্যক্তিগত রেকর্ডিং কখনোই আপনার ডিভাইসের বাইরে যায় না, এমনকি ওয়াই-ফাই বন্ধ থাকলেও।',
              }
            : page.lang === 'ms'
              ? {
                  kicker: 'JAMINAN PRIVASI SIFAR AWAN',
                  title: 'Selamat untuk video peribadi dan perbualan sulit',
                  body: 'Tidak seperti alat awan yang memuat naik rakaman anda ke pelayan jauh, keep-voice.com berjalan 100% secara setempat pada peranti anda. Video keluarga, klip kanak-kanak, rakaman kelas, dan perbualan sulit tidak pernah meninggalkan peranti anda—walaupun Wi-Fi dimatikan.',
                }
              : page.lang === 'id'
                ? {
                    kicker: 'JAMINAN PRIVASI NOL CLOUD',
                    title: 'Aman untuk video pribadi dan percakapan rahasia',
                    body: 'Tidak seperti alat cloud yang mengunggah rekaman Anda ke server jarak jauh, keep-voice.com berjalan 100% lokal di perangkat Anda sendiri. Video keluarga pribadi, klip anak-anak, panggilan klien, dan rekaman belajar tidak pernah meninggalkan perangkat Anda—bahkan saat Wi-Fi dimatikan.',
                  }
                : page.lang === 'tr'
                  ? {
                      kicker: 'SIFIR BULUT GİZLİLİK GARANTİSİ',
                      title: 'Özel videolar ve gizli konuşmalar için tamamen güvenli',
                      body: 'Dosyalarınızı uzak sunuculara yükleyen bulut sitelerinin aksine keep-voice.com her işlemi %100 yerel olarak kendi cihazınızda çalıştırır. Özel aile videoları, çocuk klipleri, ders kayıtları ve gizli görüşmeler Wi-Fi kapalıyken bile asla cihazınızdan çıkmaz.',
                    }
                  : page.lang === 'de'
                    ? {
                        kicker: '100 % OHNE CLOUD · DSGVO-KONFORM OHNE AVV',
                        title: 'Sicher für private Familienvideos, Schulen und vertrauliche Gespräche',
                        body: 'Da keep-voice.com jedes Video ausschließlich lokal auf Ihrem eigenen Gerät verarbeitet, landen weder Familienaufnahmen noch vertrauliche Interviews, Unterrichts- oder Kundengespräche jemals auf fremden Servern – selbst ohne Internetverbindung. Für Schulen, Behörden und Kanzleien entfällt dadurch die Cloud-Auftragsverarbeitung (kein AVV nach Art. 28 DSGVO erforderlich).',
                      }
                    : page.lang === 'fr'
                      ? {
                          kicker: 'CONFIDENTIALITÉ ZÉRO CLOUD · CONFORME RGPD',
                          title: 'Sûr pour vos vidéos familiales, cours et entretiens confidentiels',
                          body: 'Contrairement aux convertisseurs en ligne qui envoient vos vidéos vers des serveurs distants, keep-voice.com traite chaque seconde localement. Vos souvenirs de famille, cours, interviews clients et enregistrements privés ne quittent jamais votre ordinateur – même avec le Wi-Fi désactivé.',
                        }
                      : {
                          kicker: 'ZERO-CLOUD PRIVACY GUARANTEE',
                          title: 'Safe for private videos and confidential conversations',
                          body: 'Unlike cloud tools that upload your raw footage to remote servers, keep-voice.com runs 100% locally on your own hardware. Private family videos, children’s clips, client calls, interviews, and study recordings never leave your device—even with Wi-Fi turned off.',
                        };

  const renderActionControl = (
    action: 'studio' | 'desktop',
    label: string,
    variant: 'primary' | 'secondary' | 'dark-primary' | 'dark-secondary'
  ) => {
    const className =
      variant === 'primary'
        ? 'inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 sm:px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 min-h-[48px] text-center max-w-full leading-[1.7]'
        : variant === 'secondary'
          ? 'inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 sm:px-5 py-3.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 hover:border-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 min-h-[48px] text-center max-w-full leading-[1.7]'
          : variant === 'dark-primary'
            ? 'inline-flex items-center justify-center gap-2 rounded-xl bg-teal-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-teal-400 transition-colors min-h-[44px] text-center max-w-full leading-[1.7]'
            : 'inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-5 py-3 text-sm font-medium text-white hover:bg-white/10 transition-colors min-h-[44px] text-center max-w-full leading-[1.7]';

    if (action === 'studio') {
      if (onPrimaryStudioAction) {
        return (
          <button type="button" onClick={onPrimaryStudioAction} className={className}>
            {variant === 'primary' && <Play className="h-4 w-4 shrink-0" aria-hidden="true" />}
            <span>{label}</span>
            {variant === 'dark-primary' && (
              <ArrowRight className="h-4 w-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
            )}
          </button>
        );
      }
      return (
        <a
          href={getPathForRoute('studio')}
          onClick={handleRouteAnchor('studio')}
          className={className}
        >
          {variant === 'primary' && <Play className="h-4 w-4 shrink-0" aria-hidden="true" />}
          <span>{label}</span>
          {variant === 'dark-primary' && (
            <ArrowRight className="h-4 w-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
          )}
        </a>
      );
    }

    return (
      <button type="button" onClick={onOpenDesktopApp} className={className}>
        {variant === 'primary' && <Laptop className="h-4 w-4 shrink-0" aria-hidden="true" />}
        <span>{label}</span>
        {variant === 'dark-primary' && (
          <ArrowRight className="h-4 w-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
        )}
      </button>
    );
  };

  return (
    <div dir={page.dir} lang={page.lang} className="space-y-14 md:space-y-20 pb-10">
      {/* 1. Bright Editorial Hero + Dark Interactive Live Demo / Studio Card */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center pt-4">
        {!embeddedStudioExpanded && (
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold tracking-wide text-teal-700">{page.kicker}</p>
                {isDownloadPage && onSelectLocale && (
                  <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-xs min-h-[38px]">
                    <Globe className="h-3.5 w-3.5 text-teal-700 shrink-0" aria-hidden="true" />
                    <span className="sr-only">{DOWNLOAD_PAGE_SWITCHER_LABEL[page.lang]}</span>
                    <select
                      data-testid="download-page-locale-select"
                      aria-label={DOWNLOAD_PAGE_SWITCHER_LABEL[page.lang]}
                      value={page.lang}
                      onChange={(e) => onSelectLocale(e.target.value as SiteLocale)}
                      className="bg-transparent text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer"
                    >
                      {LOCALE_REGISTRY.map((item) => (
                        <option key={item.locale} value={item.locale}>
                          {item.nativeName} ({item.langCode})
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>
              <h1
                className={`font-display font-extrabold ltr:tracking-tight rtl:tracking-normal text-slate-900 ${
                  page.lang === 'ur' || page.lang === 'ar' || page.lang === 'fa'
                    ? 'leading-[1.38]'
                    : page.lang === 'bn'
                      ? 'leading-[1.35]'
                      : 'leading-[1.1]'
                }`}
                style={{ fontSize: 'clamp(2.1rem, 4vw, 3.35rem)', textWrap: 'balance' }}
              >
                <span>{page.headlinePrimary} </span>
                <span className="text-teal-700">{page.headlineAccent}</span>
              </h1>
              <p className="text-base md:text-lg text-slate-600 leading-relaxed max-w-xl">
                {page.subheadline}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {renderActionControl(page.primaryAction, page.primaryCta, 'primary')}
              {renderActionControl(page.secondaryAction, page.secondaryCta, 'secondary')}
              <ShareButton locale={page.lang} route={pageId} variant="inline" />
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">{page.microTrust}</p>
          </div>
        )}

        <div className={embeddedStudioExpanded ? 'lg:col-span-12' : 'lg:col-span-6'}>
          {embeddedStudio ? (
            embeddedStudio
          ) : (
            <HeroTryYourOwnCard
              dir={page.dir}
              {...(tryCardLabels ? { labels: tryCardLabels } : {})}
              studioHref={getPathForRoute('studio')}
              onNavigateStudio={handleRouteAnchor('studio')}
            />
          )}
        </div>
      </section>

      {/* 1B. Near-Hero Verify Offline / Airplane Mode & Desktop App Panel */}
      <OfflineTrustPanel locale={page.lang} onOpenDesktopApp={onOpenDesktopApp} />

      {/* 2. Clean Horizontal Guarantee Ribbon */}
      <section
        aria-label="Core guarantees"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 border-y border-slate-200 py-5"
      >
        {page.proofItems.map((item) => (
          <div key={item} className="flex items-center gap-2.5 text-sm font-medium text-slate-800">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-teal-50 text-teal-700 shrink-0">
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span>{item}</span>
          </div>
        ))}
      </section>

      {/* 2b. Transparent macOS First-Launch Approval Guide (Unsigned Open-Source Build) */}
      {pageId === 'mac' && <MacInstallGuide locale={page.lang} />}

      {/* 3. Zero-Cloud Private Videos & Confidential Conversations Callout (GEO Passage) */}
      <section className="rounded-2xl border border-teal-200/80 bg-teal-50/45 p-6 md:p-8 flex flex-col md:flex-row md:items-start gap-5">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-700 text-white shrink-0">
          <Lock className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="space-y-2 max-w-3xl">
          <p className="text-xs font-bold tracking-wide text-teal-800">{privacyBanner.kicker}</p>
          <h2 className="font-display text-xl md:text-2xl font-bold tracking-tight text-slate-900">
            {privacyBanner.title}
          </h2>
          <p className="text-sm md:text-base text-slate-700 leading-relaxed">
            {renderBidiText(privacyBanner.body, isRtl)}
          </p>
        </div>
      </section>

      {/* 4. Three Editorial Highlight Cards */}
      <section className="space-y-8">
        <div className="max-w-2xl space-y-2.5">
          <h2
            className="font-display text-2xl md:text-3xl font-bold tracking-tight text-slate-900"
            style={{ textWrap: 'balance' }}
          >
            {renderBidiText(page.sectionHeading, isRtl)}
          </h2>
          <p className="text-base text-slate-600 leading-relaxed">
            {renderBidiText(page.sectionSubheading, isRtl)}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {page.highlights.map((card, idx) => (
            <article
              key={card.title}
              className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <span className="font-mono-tabular text-xs font-semibold text-teal-700">
                  0{idx + 1}
                </span>
                <h3 className="font-display text-lg font-bold text-slate-900 leading-snug">
                  {renderBidiText(card.title, isRtl)}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {renderBidiText(card.body, isRtl)}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 4b. Transparent One-Time Pricing Cards */}
      <PricingSection
        locale={page.lang}
        {...(onPrimaryStudioAction
          ? { onPrimaryStudioAction }
          : {
              studioHref: getPathForRoute('studio'),
              onNavigateStudio: handleRouteAnchor('studio'),
            })}
        onOpenDesktopApp={onOpenDesktopApp}
      />

      {/* 5. Factual Comparison Table */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            {renderBidiText(page.comparisonTitle, isRtl)}
          </h2>
          <span className="text-xs font-medium text-slate-500">{LAST_UPDATED_LABEL}</span>
        </div>
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white max-w-full">
          <div className="overflow-x-auto">
            <table className="w-full table-fixed sm:table-auto text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="py-2.5 px-2.5 sm:py-3.5 sm:px-5 text-start font-semibold text-slate-700 w-[26%] sm:w-1/4 break-words">
                    &nbsp;
                  </th>
                  <th className="py-2.5 px-2.5 sm:py-3.5 sm:px-5 text-start font-bold text-teal-800 bg-teal-50/70 w-[37%] sm:w-[37.5%] break-words">
                    {renderBidiText(page.comparisonLeftCol, isRtl)}
                  </th>
                  <th className="py-2.5 px-2.5 sm:py-3.5 sm:px-5 text-start font-semibold text-slate-600 w-[37%] sm:w-[37.5%] break-words">
                    {renderBidiText(page.comparisonRightCol, isRtl)}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {page.comparisonRows.map((row) => (
                  <tr key={row.feature}>
                    <td className="py-3 px-2.5 sm:py-4 sm:px-5 font-semibold text-slate-900 align-top break-words">
                      {renderBidiText(row.feature, isRtl)}
                    </td>
                    <td className="py-3 px-2.5 sm:py-4 sm:px-5 text-slate-800 bg-teal-50/35 align-top font-medium break-words">
                      {renderBidiText(row.keepVoice, isRtl)}
                    </td>
                    <td className="py-3 px-2.5 sm:py-4 sm:px-5 text-slate-600 align-top break-words">
                      {renderBidiText(row.others, isRtl)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 6. SSR-Visible Native Details FAQ (100% Crawlable Without JS) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4 space-y-2">
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            {renderBidiText(page.faqHeading, isRtl)}
          </h2>
        </div>

        <div className="lg:col-span-8 divide-y divide-slate-200 border-y border-slate-200">
          {page.faqs.map((item, idx) => (
            <details key={item.question} open={idx === 0} className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-start text-sm md:text-base font-semibold text-slate-900 hover:text-teal-700 transition-colors min-h-[40px] [&::-webkit-details-marker]:hidden">
                <span>{renderBidiText(item.question, isRtl)}</span>
                <ChevronDown
                  className="h-4 w-4 text-slate-500 shrink-0 transition-transform group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                {renderBidiText(item.answer, isRtl)}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* 7. Bottom Conversion Banner */}
      <section className="rounded-2xl bg-[#0F172A] px-6 py-8 md:px-10 md:py-10 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <h2 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-white">
            {page.ctaBannerTitle}
          </h2>
          <p className="text-sm md:text-base text-slate-300 leading-relaxed">
            {page.ctaBannerBody}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {renderActionControl(page.primaryAction, page.primaryCta, 'dark-primary')}
          {renderActionControl(page.secondaryAction, page.secondaryCta, 'dark-secondary')}
        </div>
      </section>
    </div>
  );
};
