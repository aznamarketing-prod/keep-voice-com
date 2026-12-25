/**
 * Single source of truth for the Keep Voice Live browser extension:
 * verified store URLs, technical facts, honest limitations, and
 * localized UI copy across all 10 supported site locales.
 */

import type { SiteLocale } from './pricing';

export const EXTENSION_LINKS = {
  version: '1.0.1',
  license: 'GPL-3.0-or-later',
  engineName: 'DeepFilterNet3 48 kHz WebAssembly',
  engineLicense: 'MIT OR Apache-2.0',
  shortcutWinLinux: 'Alt+Shift+V',
  shortcutMac: 'Option+Shift+V',
  chromeWebStoreUrl:
    'https://chromewebstore.google.com/detail/keep-voice-live/pobcgppncbkapdiidacppffbommfmnfi',
  firefoxAddonsUrl:
    'https://addons.mozilla.org/en-GB/firefox/addon/keep-voice-live/',
  repoUrl: 'https://github.com/aznamarketing-prod/keep-voice-live',
  supportEmail: 'support@keep-voice.com',
  kofiUrl: 'https://ko-fi.com/aznamarketing',
} as const;

export interface ExtensionBadgeCopy {
  chromeLeadIn: string;
  chromeStoreName: string;
  chromeAria: string;
  firefoxLeadIn: string;
  firefoxStoreName: string;
  firefoxAria: string;
}

export interface ExtensionHeroBannerCopy {
  kicker: string;
  body: string;
  learnMoreLabel: string;
  footerHeading: string;
}

export interface ExtensionFeatureItem {
  number: string;
  title: string;
  description: string;
}

export interface ExtensionBrowserRow {
  browser: string;
  availability: string;
  notes: string;
}

export interface ExtensionFaqItem {
  question: string;
  answer: string;
}

export interface ExtensionPageCopy {
  dir: 'ltr' | 'rtl';
  kicker: string;
  headlinePrimary: string;
  headlineAccent: string;
  subheadline: string;
  metaLine: string;
  sourceCodeCta: string;
  backToStudioLabel: string;
  badges: ExtensionBadgeCopy;
  heroBanner: ExtensionHeroBannerCopy;
  preview: {
    label: string;
    tabTitle: string;
    statusActive: string;
    statusIdle: string;
    powerOn: string;
    powerOff: string;
    bypassLabel: string;
    bypassOn: string;
    bypassOff: string;
    sideCutLabel: string;
    sideCutHint: string;
    levelerLabel: string;
    levelerHint: string;
    shortcutNote: string;
    disclaimer: string;
  };
  whereItWorksHeading: string;
  whereItWorksIntro: string;
  useCases: string[];
  browsersHeading: string;
  browsersColBrowser: string;
  browsersColAvailability: string;
  browsersColNotes: string;
  browserRows: ExtensionBrowserRow[];
  featuresHeading: string;
  featuresIntro: string;
  features: ExtensionFeatureItem[];
  trustHeading: string;
  trustIntro: string;
  trustCards: { title: string; body: string }[];
  permissionsHeading: string;
  chromiumPermTitle: string;
  chromiumPermBody: string;
  firefoxPermTitle: string;
  firefoxPermBody: string;
  limitationsHeading: string;
  limitationsIntro: string;
  limitations: string[];
  faqHeading: string;
  faqs: ExtensionFaqItem[];
  linksHeading: string;
  linksBody: string;
  privacyLinkLabel: string;
  sourceLinkLabel: string;
  supportLinkLabel: string;
  kofiLinkLabel: string;
}

export const EXTENSION_COPY_BY_LOCALE: Record<SiteLocale, ExtensionPageCopy> = {
  en: {
    dir: 'ltr',
    kicker: 'Keep Voice Live · Browser Extension · v1.0.1',
    headlinePrimary: 'Hear speech clearly',
    headlineAccent: 'in any live browser tab.',
    subheadline:
      'Reduce background music, crowd noise, and room hum in real time on YouTube videos, live streams, podcasts, lectures, and webinars—100% locally with zero cloud uploads, accounts, or tracking.',
    metaLine: 'Free & open source (GPL-3.0-or-later) · Chrome & Firefox approved · Zero data collection',
    sourceCodeCta: 'View source on GitHub',
    backToStudioLabel: 'Need to export a clean MP4 file? Open Studio',
    badges: {
      chromeLeadIn: 'Available in the',
      chromeStoreName: 'Chrome Web Store',
      chromeAria: 'Install Keep Voice Live from the Chrome Web Store',
      firefoxLeadIn: 'Get it for',
      firefoxStoreName: 'Firefox Add-ons',
      firefoxAria: 'Install Keep Voice Live from Mozilla Firefox Add-ons',
    },
    heroBanner: {
      kicker: 'Watching online? Get the live browser extension',
      body: 'Clean speech in real time on YouTube, live streams, podcasts, and lectures.',
      learnMoreLabel: 'Learn more about Keep Voice Live',
      footerHeading: 'Browser Extension (Real-Time Tabs)',
    },
    preview: {
      label: 'Popup controls preview',
      tabTitle: 'Lecture Recording — Tab Audio',
      statusActive: 'Filtering active tab',
      statusIdle: 'Original audio playing',
      powerOn: 'Turn OFF',
      powerOff: 'Turn ON',
      bypassLabel: 'Instant Bypass (A/B)',
      bypassOn: 'Original',
      bypassOff: 'Filtered',
      sideCutLabel: 'Music Side-Cut',
      sideCutHint: 'Extra cut for wide stereo music',
      levelerLabel: 'Gentle Voice Leveler',
      levelerHint: 'Steady speech volume without boosting pauses',
      shortcutNote: 'Fullscreen shortcut: Alt+Shift+V (Option+Shift+V on macOS)',
      disclaimer: 'Interactive layout preview only — no audio is captured on this page.',
    },
    whereItWorksHeading: 'Where Keep Voice Live works',
    whereItWorksIntro:
      'Invoke the extension on demand for the single tab you are watching. Nothing runs automatically in the background.',
    useCases: [
      'YouTube videos',
      'Live streams',
      'Podcasts',
      'Online lectures',
      'Interviews',
      'Webinars',
      'Browser-based video & audio tabs',
    ],
    browsersHeading: 'Supported browsers',
    browsersColBrowser: 'Browser',
    browsersColAvailability: 'Availability',
    browsersColNotes: 'Notes',
    browserRows: [
      {
        browser: 'Chrome, Brave, Vivaldi & Arc',
        availability: 'Chrome Web Store (Live)',
        notes: 'Uses activeTab, tabCapture, offscreen, and storage only when invoked.',
      },
      {
        browser: 'Mozilla Firefox 140+ Desktop',
        availability: 'Firefox Add-ons (Live)',
        notes: 'Dedicated MV3 build with one-click auto-hook or Point-and-Pick player selector.',
      },
      {
        browser: 'Microsoft Edge',
        availability: 'Edge Add-ons package',
        notes: 'Chromium MV3 build; also compatible via Chromium extension support.',
      },
      {
        browser: 'Opera',
        availability: 'Chromium MV3 package',
        notes: 'Compatible with the Chromium MV3 release package.',
      },
    ],
    featuresHeading: 'Built for everyday listening',
    featuresIntro:
      'Simple controls focused on speech clarity without cluttering your browser or altering your audio files.',
    features: [
      {
        number: '01',
        title: 'One-Click Turn ON / Turn OFF',
        description:
          'Filters only the active tab you choose, on demand. Other tabs and system audio stay completely untouched.',
      },
      {
        number: '02',
        title: 'Instant Bypass (A/B Compare)',
        description:
          'Switch between original tab audio and filtered speech instantly to hear the difference on the spot.',
      },
      {
        number: '03',
        title: 'Music Side-Cut Toggle',
        description:
          'Adds extra reduction for wide stereo background music using a causal Mid/Side pre-stage. Turn it off for stereo interviews.',
      },
      {
        number: '04',
        title: 'Gentle Built-In Voice Leveler',
        description:
          'Keeps spoken voices at a steady, comfortable level without boosting pauses or background music.',
      },
      {
        number: '05',
        title: 'Fullscreen Shortcut',
        description:
          'Press Alt+Shift+V (Option+Shift+V on macOS) to toggle voice filtering without leaving fullscreen video.',
      },
      {
        number: '06',
        title: 'Safe Automatic Fallback',
        description:
          'If processing ever stalls, Keep Voice Live automatically falls back or bypasses cleanly—never muting your tab.',
      },
    ],
    trustHeading: 'Local processing & open-source trust',
    trustIntro:
      'Engineered with the same zero-cloud philosophy as keep-voice.com: minimal permissions, auditable source code, and zero user tracking.',
    trustCards: [
      {
        title: '100% local in browser memory',
        body: 'Runs a bundled DeepFilterNet3 48 kHz WebAssembly engine (plus optional causal stereo Mid/Side pre-stage) locally inside your browser. Audio is never recorded, saved to disk, or sent to any server.',
      },
      {
        title: 'Zero tracking or accounts',
        body: 'No accounts, cookies, analytics, browsing history, or URL collection. Only the Music Side-Cut toggle preference is saved locally on your device.',
      },
      {
        title: 'Free & open source',
        body: 'Licensed under GPL-3.0-or-later. The bundled DeepFilterNet3 WebAssembly component is licensed under MIT OR Apache-2.0.',
      },
    ],
    permissionsHeading: 'Minimal permissions by design',
    chromiumPermTitle: 'Chrome, Brave, Vivaldi, Arc & Edge',
    chromiumPermBody:
      'Requests activeTab, tabCapture, offscreen, and storage strictly when you click the extension icon. Zero <all_urls> or persistent host permissions.',
    firefoxPermTitle: 'Mozilla Firefox 140+ Desktop',
    firefoxPermBody:
      'Requests activeTab, scripting, and storage strictly when invoked, with zero data collection declared on Mozilla Add-ons. Zero <all_urls> or persistent host permissions.',
    limitationsHeading: 'Honest limitations',
    limitationsIntro:
      'Browser security rules protect certain media streams. Here is what to expect before installing:',
    limitations: [
      'DRM-protected streams (such as certain subscription streaming platforms) may output silent audio to browser tab capture.',
      'On Firefox, embedded third-party cross-origin iframe players and cross-origin media servers that restrict CORS cannot be captured; original audio is safely left untouched.',
    ],
    faqHeading: 'Frequently asked questions',
    faqs: [
      {
        question: 'Does Keep Voice Live upload any audio or video to the cloud?',
        answer:
          'No. Audio is processed strictly inside local browser memory using the bundled DeepFilterNet3 48 kHz WebAssembly engine. Nothing is recorded, saved to disk, or sent to any server.',
      },
      {
        question: 'How is the extension different from keep-voice.com Studio?',
        answer:
          'Keep Voice Live filters audio live inside a playing browser tab without downloading anything. keep-voice.com Studio processes video and audio files you already have on disk and exports a finished MP4 or WAV.',
      },
      {
        question: 'Should I keep Music Side-Cut turned on?',
        answer:
          'Keep Music Side-Cut on for videos with wide stereo background music behind centered speech. Turn it off if you are listening to stereo interviews where speakers are panned left and right.',
      },
      {
        question: 'How does the Firefox Point-and-Pick selector work?',
        answer:
          'When a page has multiple audio or video elements, Firefox lets you either hook the main player in one click or use Point-and-Pick to select the exact player you want to filter.',
      },
      {
        question: 'What if I need to report a bug or ask a question?',
        answer:
          'Email support@keep-voice.com or open an issue in the public GitHub repository at github.com/aznamarketing-prod/keep-voice-live.',
      },
    ],
    linksHeading: 'Official links & support',
    linksBody:
      'Keep Voice Live is free and open source. Inspect the source code, read the privacy policy, or reach out for support.',
    privacyLinkLabel: 'Privacy Policy',
    sourceLinkLabel: 'Source Code (GitHub)',
    supportLinkLabel: 'support@keep-voice.com',
    kofiLinkLabel: 'Optional tip on Ko-fi',
  },

  de: {
    dir: 'ltr',
    kicker: 'Keep Voice Live · Browser-Erweiterung · v1.0.1',
    headlinePrimary: 'Sprache klar hören',
    headlineAccent: 'in jedem aktiven Browser-Tab.',
    subheadline:
      'Reduziert Hintergrundmusik, Publikumsgeräusche und Raumbrummen in Echtzeit bei YouTube-Videos, Livestreams, Podcasts, Vorlesungen und Webinaren – 100 % lokal ohne Cloud-Upload, Konto oder Tracking.',
    metaLine: 'Kostenlos & Open Source (GPL-3.0-or-later) · Für Chrome & Firefox freigegeben · Keine Datenerfassung',
    sourceCodeCta: 'Quellcode auf GitHub ansehen',
    backToStudioLabel: 'Fertige MP4-Datei exportieren? Zum Studio',
    badges: {
      chromeLeadIn: 'Verfügbar im',
      chromeStoreName: 'Chrome Web Store',
      chromeAria: 'Keep Voice Live im Chrome Web Store installieren',
      firefoxLeadIn: 'Holen Sie es für',
      firefoxStoreName: 'Firefox Add-ons',
      firefoxAria: 'Keep Voice Live bei Mozilla Firefox Add-ons installieren',
    },
    heroBanner: {
      kicker: 'Online schauen? Live-Browser-Erweiterung holen',
      body: 'Klarere Sprache in Echtzeit auf YouTube, Livestreams, Podcasts und Vorlesungen.',
      learnMoreLabel: 'Mehr über Keep Voice Live erfahren',
      footerHeading: 'Browser-Erweiterung (Live-Tabs)',
    },
    preview: {
      label: 'Vorschau der Popup-Steuerung',
      tabTitle: 'Vorlesung – Tab-Audio',
      statusActive: 'Aktiver Tab wird gefiltert',
      statusIdle: 'Originalton läuft',
      powerOn: 'Ausschalten',
      powerOff: 'Einschalten',
      bypassLabel: 'Sofort-Bypass (A/B)',
      bypassOn: 'Original',
      bypassOff: 'Gefiltert',
      sideCutLabel: 'Musik-Seitenreduktion',
      sideCutHint: 'Zusätzliche Dämpfung breiter Stereomusik',
      levelerLabel: 'Sanfter Sprach-Leveler',
      levelerHint: 'Gleichmäßige Lautstärke ohne Anheben von Pausen',
      shortcutNote: 'Vollbild-Kürzel: Alt+Shift+V (Option+Shift+V unter macOS)',
      disclaimer: 'Nur visuelle Vorschau – auf dieser Seite wird kein Audio erfasst.',
    },
    whereItWorksHeading: 'Wo Keep Voice Live funktioniert',
    whereItWorksIntro:
      'Aktivieren Sie die Erweiterung gezielt für den einzelnen Tab, den Sie gerade ansehen. Nichts läuft ungefragt im Hintergrund.',
    useCases: [
      'YouTube-Videos',
      'Livestreams',
      'Podcasts',
      'Online-Vorlesungen',
      'Interviews',
      'Webinare',
      'Browser-Video- und Audio-Tabs',
    ],
    browsersHeading: 'Unterstützte Browser',
    browsersColBrowser: 'Browser',
    browsersColAvailability: 'Verfügbarkeit',
    browsersColNotes: 'Hinweise',
    browserRows: [
      {
        browser: 'Chrome, Brave, Vivaldi & Arc',
        availability: 'Chrome Web Store (Live)',
        notes: 'Nutzt activeTab, tabCapture, offscreen und storage nur bei Aufruf.',
      },
      {
        browser: 'Mozilla Firefox 140+ Desktop',
        availability: 'Firefox Add-ons (Live)',
        notes: 'Eigener MV3-Build mit Ein-Klick-Auto-Hook oder Point-and-Pick-Auswahl.',
      },
      {
        browser: 'Microsoft Edge',
        availability: 'Edge-Add-ons-Paket',
        notes: 'Chromium-MV3-Build; auch über Chromium-Erweiterungsunterstützung nutzbar.',
      },
      {
        browser: 'Opera',
        availability: 'Chromium-MV3-Paket',
        notes: 'Kompatibel mit dem Chromium-MV3-Paket.',
      },
    ],
    featuresHeading: 'Gemacht für entspanntes Zuhören',
    featuresIntro:
      'Übersichtliche Bedienelemente für verständliche Sprache ohne unnötige Optionen oder Änderungen an Ihren Dateien.',
    features: [
      {
        number: '01',
        title: 'Ein-Klick Ein / Aus',
        description:
          'Filtert ausschließlich den gewählten aktiven Tab. Alle anderen Tabs und der Systemton bleiben unverändert.',
      },
      {
        number: '02',
        title: 'Sofort-Bypass (A/B-Vergleich)',
        description:
          'Wechseln Sie sofort zwischen Originalton und gefilterter Sprache, um den Unterschied direkt zu hören.',
      },
      {
        number: '03',
        title: 'Musik-Seitenreduktion',
        description:
          'Zusätzliche Dämpfung breiter Stereomusik über eine kausale Mid/Side-Vorstufe. Bei Stereo-Interviews abschalten.',
      },
      {
        number: '04',
        title: 'Sanfter Sprach-Leveler',
        description:
          'Hält Stimmen angenehm gleichmäßig, ohne Sprechpausen oder Hintergrundmusik hochzuziehen.',
      },
      {
        number: '05',
        title: 'Vollbild-Tastenkürzel',
        description:
          'Mit Alt+Shift+V (Option+Shift+V auf macOS) schalten Sie den Filter im Vollbildvideo sofort um.',
      },
      {
        number: '06',
        title: 'Sicherer automatischer Rückfall',
        description:
          'Sollte die Verarbeitung stocken, schaltet die Erweiterung sauber auf Bypass zurück – Ihr Ton bleibt nie stumm.',
      },
    ],
    trustHeading: 'Lokale Verarbeitung & Open-Source-Transparenz',
    trustIntro:
      'Entwickelt nach demselben Prinzip wie keep-voice.com: minimale Berechtigungen, einsehbarer Quellcode und kein Tracking.',
    trustCards: [
      {
        title: '100 % lokal im Browser-Speicher',
        body: 'Nutzt eine integrierte DeepFilterNet3-48-kHz-WebAssembly-Engine lokal im Browser. Es wird kein Audio aufgenommen, gespeichert oder an Server gesendet.',
      },
      {
        title: 'Kein Tracking, kein Konto',
        body: 'Keine Konten, Cookies, Analysen, Browserverläufe oder URL-Sammlung. Nur der Schalter für Musik-Seitenreduktion wird lokal gespeichert.',
      },
      {
        title: 'Kostenlos & Open Source',
        body: 'Lizenziert unter GPL-3.0-or-later. Die integrierte DeepFilterNet3-WASM-Komponente steht unter MIT OR Apache-2.0.',
      },
    ],
    permissionsHeading: 'Minimale Berechtigungen',
    chromiumPermTitle: 'Chrome, Brave, Vivaldi, Arc & Edge',
    chromiumPermBody:
      'Fragt activeTab, tabCapture, offscreen und storage nur beim Klick an. Kein <all_urls> und keine dauerhaften Host-Berechtigungen.',
    firefoxPermTitle: 'Mozilla Firefox 140+ Desktop',
    firefoxPermBody:
      'Fragt activeTab, scripting und storage nur bei Aufruf an; auf Mozilla Add-ons ohne Datenerfassung deklariert. Kein <all_urls>.',
    limitationsHeading: 'Ehrliche Grenzen',
    limitationsIntro:
      'Browser-Sicherheitsregeln schützen bestimmte Medienströme. Das sollten Sie vor der Installation wissen:',
    limitations: [
      'DRM-geschützte Streams (etwa bei manchen Streaming-Diensten) liefern unter Umständen Stille an die Tab-Audioaufnahme.',
      'Unter Firefox können eingebettete Drittanbieter-Iframes und Cross-Origin-Medienserver mit CORS-Sperre nicht erfasst werden; der Originalton bleibt sicher unverändert.',
    ],
    faqHeading: 'Häufige Fragen',
    faqs: [
      {
        question: 'Lädt Keep Voice Live Audio oder Video in die Cloud hoch?',
        answer:
          'Nein. Die gesamte Verarbeitung läuft lokal im Arbeitsspeicher des Browsers mit der integrierten DeepFilterNet3-48-kHz-WebAssembly-Engine.',
      },
      {
        question: 'Was ist der Unterschied zum keep-voice.com Studio?',
        answer:
          'Keep Voice Live filtert laufende Browser-Tabs in Echtzeit. Das keep-voice.com Studio bereinigt lokale Video- und Audiodateien und speichert eine fertige MP4- oder WAV-Datei.',
      },
      {
        question: 'Wann sollte ich die Musik-Seitenreduktion ausschalten?',
        answer:
          'Lassen Sie sie bei breiter Stereomusik hinter zentrierter Sprache eingeschaltet. Schalten Sie sie bei Stereo-Interviews mit links/rechts verteilten Stimmen aus.',
      },
      {
        question: 'Wie funktioniert Point-and-Pick unter Firefox?',
        answer:
          'Bei mehreren Playern auf einer Seite können Sie entweder den Hauptplayer per Klick verbinden oder mit Point-and-Pick gezielt den gewünschten Player anklicken.',
      },
      {
        question: 'Wo kann ich Fehler melden oder Fragen stellen?',
        answer:
          'Schreiben Sie an support@keep-voice.com oder eröffnen Sie ein Issue auf github.com/aznamarketing-prod/keep-voice-live.',
      },
    ],
    linksHeading: 'Offizielle Links & Support',
    linksBody:
      'Keep Voice Live ist kostenlos und Open Source. Prüfen Sie den Quellcode, lesen Sie die Datenschutzerklärung oder kontaktieren Sie uns.',
    privacyLinkLabel: 'Datenschutzerklärung',
    sourceLinkLabel: 'Quellcode (GitHub)',
    supportLinkLabel: 'support@keep-voice.com',
    kofiLinkLabel: 'Freiwillige Unterstützung auf Ko-fi',
  },

  fr: {
    dir: 'ltr',
    kicker: 'Keep Voice Live · Extension navigateur · v1.0.1',
    headlinePrimary: 'Écoutez la voix clairement',
    headlineAccent: 'dans tout onglet en direct.',
    subheadline:
      'Réduisez la musique de fond, le bruit de foule et le ronflement ambiant en temps réel sur YouTube, directs, podcasts, cours et webinaires — 100 % localement, sans cloud, compte ni suivi.',
    metaLine: 'Gratuit & open source (GPL-3.0-or-later) · Approuvé sur Chrome & Firefox · Zéro collecte de données',
    sourceCodeCta: 'Voir le code source sur GitHub',
    backToStudioLabel: 'Besoin d’exporter un fichier MP4 ? Ouvrir le Studio',
    badges: {
      chromeLeadIn: 'Disponible sur le',
      chromeStoreName: 'Chrome Web Store',
      chromeAria: 'Installer Keep Voice Live depuis le Chrome Web Store',
      firefoxLeadIn: 'Obtenir sur',
      firefoxStoreName: 'Firefox Add-ons',
      firefoxAria: 'Installer Keep Voice Live depuis Mozilla Firefox Add-ons',
    },
    heroBanner: {
      kicker: 'Vous regardez en ligne ? Essayez l’extension live',
      body: 'Parole plus nette en temps réel sur YouTube, directs, podcasts et cours.',
      learnMoreLabel: 'En savoir plus sur Keep Voice Live',
      footerHeading: 'Extension navigateur (Onglets live)',
    },
    preview: {
      label: 'Aperçu des commandes du popup',
      tabTitle: 'Conférence — Audio de l’onglet',
      statusActive: 'Filtrage de l’onglet actif',
      statusIdle: 'Audio original en lecture',
      powerOn: 'Désactiver',
      powerOff: 'Activer',
      bypassLabel: 'Bypass instantané (A/B)',
      bypassOn: 'Original',
      bypassOff: 'Filtré',
      sideCutLabel: 'Réduction musique stéréo',
      sideCutHint: 'Coupe supplémentaire sur musique stéréo large',
      levelerLabel: 'Niveleur vocal doux',
      levelerHint: 'Volume vocal stable sans amplifier les pauses',
      shortcutNote: 'Raccourci plein écran : Alt+Shift+V (Option+Shift+V sur macOS)',
      disclaimer: 'Aperçu visuel uniquement — aucun audio n’est capturé sur cette page.',
    },
    whereItWorksHeading: 'Où Keep Voice Live fonctionne',
    whereItWorksIntro:
      'Activez l’extension à la demande sur le seul onglet que vous regardez. Rien ne tourne en arrière-plan.',
    useCases: [
      'Vidéos YouTube',
      'Streams en direct',
      'Podcasts',
      'Cours en ligne',
      'Interviews',
      'Webinaires',
      'Onglets vidéo et audio du navigateur',
    ],
    browsersHeading: 'Navigateurs pris en charge',
    browsersColBrowser: 'Navigateur',
    browsersColAvailability: 'Disponibilité',
    browsersColNotes: 'Notes',
    browserRows: [
      {
        browser: 'Chrome, Brave, Vivaldi & Arc',
        availability: 'Chrome Web Store (En ligne)',
        notes: 'Utilise activeTab, tabCapture, offscreen et storage uniquement sur clic.',
      },
      {
        browser: 'Mozilla Firefox 140+ Desktop',
        availability: 'Firefox Add-ons (En ligne)',
        notes: 'Version MV3 dédiée avec détection en un clic ou sélecteur Point-and-Pick.',
      },
      {
        browser: 'Microsoft Edge',
        availability: 'Paquet Edge Add-ons',
        notes: 'Version Chromium MV3 compatible.',
      },
      {
        browser: 'Opera',
        availability: 'Paquet Chromium MV3',
        notes: 'Compatible avec le paquet Chromium MV3.',
      },
    ],
    featuresHeading: 'Conçu pour une écoute simple',
    featuresIntro:
      'Des commandes directes centrées sur l’intelligibilité de la voix, sans encombrer votre navigateur.',
    features: [
      {
        number: '01',
        title: 'Activation / Désactivation en un clic',
        description:
          'Filtre uniquement l’onglet actif choisi. Les autres onglets restent intacts.',
      },
      {
        number: '02',
        title: 'Bypass instantané (comparaison A/B)',
        description:
          'Basculez immédiatement entre l’audio original et la voix filtrée.',
      },
      {
        number: '03',
        title: 'Réduction musique stéréo',
        description:
          'Atténuation supplémentaire pour les musiques stéréo larges. Désactivez pour les interviews stéréo.',
      },
      {
        number: '04',
        title: 'Niveleur vocal doux',
        description:
          'Maintient un volume de parole confortable sans remonter les pauses ni la musique.',
      },
      {
        number: '05',
        title: 'Raccourci plein écran',
        description:
          'Appuyez sur Alt+Shift+V (Option+Shift+V sur macOS) sans quitter le mode plein écran.',
      },
      {
        number: '06',
        title: 'Repli automatique sûr',
        description:
          'En cas de ralentissement, l’extension revient proprement au son original sans jamais couper le son.',
      },
    ],
    trustHeading: 'Traitement local et transparence open source',
    trustIntro:
      'Mêmes engagements que keep-voice.com : permissions minimales, code vérifiable et aucun suivi.',
    trustCards: [
      {
        title: '100 % local en mémoire navigateur',
        body: 'Exécute le moteur DeepFilterNet3 48 kHz WebAssembly intégré localement. Aucun audio n’est enregistré ni envoyé vers un serveur.',
      },
      {
        title: 'Zéro suivi ni compte',
        body: 'Aucun compte, cookie, outil d’analyse ni historique collecté. Seul le réglage de réduction musique stéréo est stocké localement.',
      },
      {
        title: 'Gratuit & open source',
        body: 'Licence GPL-3.0-or-later. Le composant DeepFilterNet3 WASM est sous licence MIT OR Apache-2.0.',
      },
    ],
    permissionsHeading: 'Permissions minimales',
    chromiumPermTitle: 'Chrome, Brave, Vivaldi, Arc & Edge',
    chromiumPermBody:
      'Demande activeTab, tabCapture, offscreen et storage uniquement lors du clic. Aucun <all_urls>.',
    firefoxPermTitle: 'Mozilla Firefox 140+ Desktop',
    firefoxPermBody:
      'Demande activeTab, scripting et storage uniquement à l’invocation, avec zéro collecte déclarée sur Mozilla Add-ons.',
    limitationsHeading: 'Limites honnêtes',
    limitationsIntro:
      'Les protections navigateur limitent certains flux. Voici ce qu’il faut savoir avant d’installer :',
    limitations: [
      'Les flux protégés par DRM peuvent renvoyer du silence à la capture audio d’onglet.',
      'Sur Firefox, les lecteurs iframe tiers cross-origin et serveurs bloquant CORS ne peuvent pas être capturés ; le son original est préservé.',
    ],
    faqHeading: 'Questions fréquentes',
    faqs: [
      {
        question: 'L’extension envoie-t-elle l’audio vers le cloud ?',
        answer:
          'Non. Le traitement s’exécute strictement en mémoire locale via DeepFilterNet3 48 kHz WebAssembly.',
      },
      {
        question: 'Quelle différence avec le Studio keep-voice.com ?',
        answer:
          'Keep Voice Live filtre un onglet en direct. Le Studio nettoie vos fichiers locaux et exporte un MP4 ou WAV final.',
      },
      {
        question: 'Quand désactiver la réduction musique stéréo ?',
        answer:
          'Désactivez-la pour les interviews stéréo où les intervenants sont répartis à gauche et à droite.',
      },
      {
        question: 'Comment fonctionne le sélecteur Point-and-Pick sur Firefox ?',
        answer:
          'S’il y a plusieurs lecteurs sur la page, vous pouvez sélectionner précisément celui à filtrer.',
      },
      {
        question: 'Comment signaler un bug ou poser une question ?',
        answer:
          'Écrivez à support@keep-voice.com ou ouvrez une issue sur github.com/aznamarketing-prod/keep-voice-live.',
      },
    ],
    linksHeading: 'Liens officiels et support',
    linksBody:
      'Keep Voice Live est gratuit et open source. Consultez le code source, la confidentialité ou contactez-nous.',
    privacyLinkLabel: 'Politique de confidentialité',
    sourceLinkLabel: 'Code source (GitHub)',
    supportLinkLabel: 'support@keep-voice.com',
    kofiLinkLabel: 'Soutien facultatif sur Ko-fi',
  },

  ar: {
    dir: 'rtl',
    kicker: 'Keep Voice Live · إضافة المتصفح · v1.0.1',
    headlinePrimary: 'اسمع الكلام بوضوح',
    headlineAccent: 'في أي تبويب متصفح مباشر.',
    subheadline:
      'قلّل الموسيقى الخلفية وضجيج الجمهور وطنين الغرفة في الوقت الفعلي على YouTube والبث المباشر والبودكاست والمحاضرات والندوات — محلياً بالكامل بدون سحابة أو حسابات أو تتبّع.',
    metaLine: 'مجانية ومفتوحة المصدر (GPL-3.0-or-later) · معتمدة على Chrome وFirefox · صفر جمع بيانات',
    sourceCodeCta: 'عرض الكود المصدري على GitHub',
    backToStudioLabel: 'تريد تصدير ملف MP4 نظيف؟ افتح الاستوديو',
    badges: {
      chromeLeadIn: 'متوفرة في',
      chromeStoreName: 'Chrome Web Store',
      chromeAria: 'تثبيت Keep Voice Live من متجر Chrome Web Store',
      firefoxLeadIn: 'احصل عليها لمتصفح',
      firefoxStoreName: 'Firefox Add-ons',
      firefoxAria: 'تثبيت Keep Voice Live من إضافات Mozilla Firefox',
    },
    heroBanner: {
      kicker: 'تشاهد عبر الإنترنت؟ احصل على الإضافة المباشرة',
      body: 'صوت أوضح في الوقت الفعلي على YouTube والبث المباشر والبودكاست والمحاضرات.',
      learnMoreLabel: 'اعرف المزيد عن Keep Voice Live',
      footerHeading: 'إضافة المتصفح (التبويبات المباشرة)',
    },
    preview: {
      label: 'معاينة أزرار الإضافة',
      tabTitle: 'محاضرة مسجلة — صوت التبويب',
      statusActive: 'جارٍ تنقية التبويب النشط',
      statusIdle: 'يعمل الصوت الأصلي',
      powerOn: 'إيقاف',
      powerOff: 'تشغيل',
      bypassLabel: 'تجاوز فوري (A/B)',
      bypassOn: 'الأصلي',
      bypassOff: 'المنقّى',
      sideCutLabel: 'خفض موسيقى الستيريو',
      sideCutHint: 'خفض إضافي للموسيقى الخلفية العريضة',
      levelerLabel: 'موازن صوت لطيف',
      levelerHint: 'مستوى كلام مريح بدون تضخيم الصمت',
      shortcutNote: 'اختصار ملء الشاشة: Alt+Shift+V (أو Option+Shift+V على macOS)',
      disclaimer: 'معاينة بصرية فقط — لا يتم التقاط أي صوت في هذه الصفحة.',
    },
    whereItWorksHeading: 'أين تعمل Keep Voice Live',
    whereItWorksIntro:
      'شغّل الإضافة عند الطلب على التبويب الذي تشاهده فقط. لا يعمل أي شيء تلقائياً في الخلفية.',
    useCases: [
      'فيديوهات YouTube',
      'البث المباشر',
      'البودكاست',
      'المحاضرات عبر الإنترنت',
      'المقابلات',
      'الندوات',
      'تبويبات الفيديو والصوت في المتصفح',
    ],
    browsersHeading: 'المتصفحات المدعومة',
    browsersColBrowser: 'المتصفح',
    browsersColAvailability: 'التوفر',
    browsersColNotes: 'ملاحظات',
    browserRows: [
      {
        browser: 'Chrome وBrave وVivaldi وArc',
        availability: 'Chrome Web Store (متوفرة)',
        notes: 'تطلب activeTab وtabCapture وoffscreen وstorage عند التشغيل فقط.',
      },
      {
        browser: 'Mozilla Firefox 140+ Desktop',
        availability: 'Firefox Add-ons (متوفرة)',
        notes: 'إصدار MV3 مخصص مع ربط تلقائي بنقرة واحدة أو أداة تحديد المشغّل.',
      },
      {
        browser: 'Microsoft Edge',
        availability: 'حزمة Edge Add-ons',
        notes: 'إصدار Chromium MV3 متوافق.',
      },
      {
        browser: 'Opera',
        availability: 'حزمة Chromium MV3',
        notes: 'متوافقة مع إصدار Chromium MV3.',
      },
    ],
    featuresHeading: 'مصممة للاستماع اليومي المريح',
    featuresIntro:
      'تحكم بسيط يركز على وضوح الكلام بدون تعقيد أو تعديل على ملفاتك.',
    features: [
      {
        number: '01',
        title: 'تشغيل وإيقاف بنقرة واحدة',
        description: 'تنقي التبويب النشط الذي تختاره فقط وتترك بقية التبويبات دون تغيير.',
      },
      {
        number: '02',
        title: 'تجاوز فوري (مقارنة A/B)',
        description: 'بدّل فوراً بين الصوت الأصلي والصوت المنقّى لسماع الفرق مباشرة.',
      },
      {
        number: '03',
        title: 'خيار خفض موسيقى الستيريو',
        description: 'تخفيف إضافي للموسيقى الستيريو العريضة. أوقفه للمقابلات الستيريو.',
      },
      {
        number: '04',
        title: 'موازن صوت لطيف مدمج',
        description: 'يحافظ على ثبات صوت المتحدث بدون رفع التوقفات أو الموسيقى.',
      },
      {
        number: '05',
        title: 'اختصار ملء الشاشة',
        description: 'اضغط Alt+Shift+V (أو Option+Shift+V على macOS) دون مغادرة ملء الشاشة.',
      },
      {
        number: '06',
        title: 'عودة تلقائية آمنة',
        description: 'إذا تعثرت المعالجة، تعود الإضافة للصوت الأصلي تلقائياً ولا تكتم الصوت أبداً.',
      },
    ],
    trustHeading: 'معالجة محلية وثقة المصدر المفتوح',
    trustIntro:
      'بنفس مبدأ keep-voice.com: أذونات دنيا، كود مفتوح وقابل للتدقيق، وصفر تتبّع.',
    trustCards: [
      {
        title: 'محلي 100% في ذاكرة المتصفح',
        body: 'تشغّل محرك DeepFilterNet3 48 kHz WebAssembly محلياً. لا يُسجَّل الصوت ولا يُحفظ ولا يُرسل لأي خادم.',
      },
      {
        title: 'صفر تتبّع أو حسابات',
        body: 'لا حسابات ولا ملفات تعريف ارتباط ولا تحليلات ولا سجل تصفح. يُحفظ فقط خيار خفض موسيقى الستيريو محلياً.',
      },
      {
        title: 'مجانية ومفتوحة المصدر',
        body: 'مرخصة تحت GPL-3.0-or-later، ومحرك DeepFilterNet3 WASM تحت MIT OR Apache-2.0.',
      },
    ],
    permissionsHeading: 'أذونات بالحد الأدنى',
    chromiumPermTitle: 'Chrome وBrave وVivaldi وArc وEdge',
    chromiumPermBody:
      'تطلب activeTab وtabCapture وoffscreen وstorage فقط عند النقر. بدون <all_urls>.',
    firefoxPermTitle: 'Mozilla Firefox 140+ Desktop',
    firefoxPermBody:
      'تطلب activeTab وscripting وstorage فقط عند التشغيل مع تصريح صفر جمع بيانات على Mozilla Add-ons.',
    limitationsHeading: 'حدود صريحة وشفافة',
    limitationsIntro: 'تمنع قيود المتصفحات التقاط بعض أنواع البث:',
    limitations: [
      'قد تعيد البثوث المحمية بـ DRM صوتاً صامتاً لالتقاط صوت التبويب.',
      'في Firefox، لا يمكن التقاط مشغلات iframe الخارجية أو خوادم الوسائط المقيدة بـ CORS، ويُترك الصوت الأصلي كما هو بأمان.',
    ],
    faqHeading: 'الأسئلة الشائعة',
    faqs: [
      {
        question: 'هل ترفع الإضافة أي صوت إلى السحابة؟',
        answer: 'لا. تتم المعالجة بالكامل داخل ذاكرة المتصفح عبر محرك DeepFilterNet3 48 kHz WebAssembly.',
      },
      {
        question: 'ما الفرق بين الإضافة واستوديو keep-voice.com؟',
        answer: 'الإضافة تنقي الصوت مباشرة أثناء تشغيل التبويب، بينما يعالج الاستوديو ملفات الفيديو والصوت ويصدر ملف MP4 أو WAV.',
      },
      {
        question: 'متى أوقف خيار خفض موسيقى الستيريو؟',
        answer: 'أوقفه في المقابلات الستيريو عندما يكون المتحدثون موزعين بين اليمين واليسار.',
      },
      {
        question: 'كيف تعمل أداة تحديد المشغّل في Firefox؟',
        answer: 'عند وجود أكثر من مشغّل في الصفحة، يمكنك تحديد المشغّل المطلوب بدقة بنقرة واحدة.',
      },
      {
        question: 'كيف أبلغ عن مشكلة أو أتواصل للدعم؟',
        answer: 'راسلنا على support@keep-voice.com أو افتح بلاغاً في github.com/aznamarketing-prod/keep-voice-live.',
      },
    ],
    linksHeading: 'الروابط الرسمية والدعم',
    linksBody: 'Keep Voice Live مجانية ومفتوحة المصدر. راجع الكود أو سياسة الخصوصية أو تواصل معنا.',
    privacyLinkLabel: 'سياسة الخصوصية',
    sourceLinkLabel: 'الكود المصدري (GitHub)',
    supportLinkLabel: 'support@keep-voice.com',
    kofiLinkLabel: 'دعم اختياري عبر Ko-fi',
  },

  ur: {
    dir: 'rtl',
    kicker: 'Keep Voice Live · براؤزر ایکسٹینشن · v1.0.1',
    headlinePrimary: 'آواز واضح سنیں',
    headlineAccent: 'کسی بھی لائیو براؤزر ٹیب میں۔',
    subheadline:
      'YouTube ویڈیوز، لائیو اسٹریمز، پوڈکاسٹس، لیکچرز اور ویبینارز میں پس منظر کی موسیقی، بھیڑ کا شور اور کمرے کی گنگناہٹ کو حقیقی وقت میں کم کریں — 100% مقامی طور پر، بغیر کلاؤڈ، اکاؤنٹ یا ٹریکنگ کے۔',
    metaLine: 'مفت اور اوپن سورس (GPL-3.0-or-later) · Chrome اور Firefox پر منظور شدہ · صفر ڈیٹا اکٹھا کرنا',
    sourceCodeCta: 'GitHub پر سورس کوڈ دیکھیں',
    backToStudioLabel: 'صاف MP4 فائل ایکسپورٹ کرنی ہے؟ اسٹوڈیو کھولیں',
    badges: {
      chromeLeadIn: 'دستیاب ہے',
      chromeStoreName: 'Chrome Web Store',
      chromeAria: 'Chrome Web Store سے Keep Voice Live انسٹال کریں',
      firefoxLeadIn: 'حاصل کریں برائے',
      firefoxStoreName: 'Firefox Add-ons',
      firefoxAria: 'Mozilla Firefox Add-ons سے Keep Voice Live انسٹال کریں',
    },
    heroBanner: {
      kicker: 'آن لائن دیکھ رہے ہیں؟ لائیو براؤزر ایکسٹینشن حاصل کریں',
      body: 'YouTube، لائیو اسٹریمز، پوڈکاسٹس اور لیکچرز میں حقیقی وقت میں صاف آواز۔',
      learnMoreLabel: 'Keep Voice Live کے بارے میں مزید جانیں',
      footerHeading: 'براؤزر ایکسٹینشن (لائیو ٹیبز)',
    },
    preview: {
      label: 'پاپ اپ کنٹرولز کا پیش نظارہ',
      tabTitle: 'لیکچر ریکارڈنگ — ٹیب آڈیو',
      statusActive: 'فعال ٹیب فلٹر ہو رہا ہے',
      statusIdle: 'اصل آڈیو چل رہی ہے',
      powerOn: 'بند کریں',
      powerOff: 'چالو کریں',
      bypassLabel: 'فوری بائی پاس (A/B)',
      bypassOn: 'اصل',
      bypassOff: 'فلٹر شدہ',
      sideCutLabel: 'میوزک سائیڈ کٹ',
      sideCutHint: 'وسیع اسٹیریو موسیقی کے لیے اضافی کمی',
      levelerLabel: 'ہلکا وائس لیولر',
      levelerHint: 'وقفوں کو بڑھائے بغیر متوازن آواز',
      shortcutNote: 'فل اسکرین شارٹ کٹ: Alt+Shift+V (macOS پر Option+Shift+V)',
      disclaimer: 'صرف بصری پیش نظارہ — اس صفحے پر کوئی آڈیو کیپچر نہیں کی جا رہی۔',
    },
    whereItWorksHeading: 'Keep Voice Live کہاں کام کرتا ہے',
    whereItWorksIntro:
      'صرف اسی ٹیب پر چلائیں جسے آپ دیکھ رہے ہیں۔ پس منظر میں کچھ خودکار طور پر نہیں چلتا۔',
    useCases: [
      'YouTube ویڈیوز',
      'لائیو اسٹریمز',
      'پوڈکاسٹس',
      'آن لائن لیکچرز',
      'انٹرویوز',
      'ویبینارز',
      'براؤزر کے ویڈیو اور آڈیو ٹیبز',
    ],
    browsersHeading: 'معاون براؤزرز',
    browsersColBrowser: 'براؤزر',
    browsersColAvailability: 'دستیابی',
    browsersColNotes: 'نوٹس',
    browserRows: [
      {
        browser: 'Chrome، Brave، Vivaldi اور Arc',
        availability: 'Chrome Web Store (دستیاب)',
        notes: 'صرف کلک پر activeTab، tabCapture، offscreen اور storage استعمال کرتا ہے۔',
      },
      {
        browser: 'Mozilla Firefox 140+ Desktop',
        availability: 'Firefox Add-ons (دستیاب)',
        notes: 'ایک کلک آٹو ہک یا Point-and-Pick پلیئر سلیکٹر کے ساتھ MV3 بلڈ۔',
      },
      {
        browser: 'Microsoft Edge',
        availability: 'Edge Add-ons پیکیج',
        notes: 'Chromium MV3 بلڈ سے ہم آہنگ۔',
      },
      {
        browser: 'Opera',
        availability: 'Chromium MV3 پیکیج',
        notes: 'Chromium MV3 ریلیز سے ہم آہنگ۔',
      },
    ],
    featuresHeading: 'روزمرہ سننے کے لیے بنایا گیا',
    featuresIntro: 'صاف گفتگو کے لیے سادہ کنٹرولز۔',
    features: [
      { number: '01', title: 'ایک کلک آن / آف', description: 'صرف منتخب کردہ فعال ٹیب کو فلٹر کرتا ہے۔' },
      { number: '02', title: 'فوری بائی پاس (A/B موازنہ)', description: 'اصل اور فلٹر شدہ آواز کے درمیان فوراً فرق سنیں۔' },
      { number: '03', title: 'میوزک سائیڈ کٹ ٹوگل', description: 'وسیع اسٹیریو موسیقی کے لیے اضافی کمی؛ اسٹیریو انٹرویوز کے لیے بند کریں۔' },
      { number: '04', title: 'ہلکا وائس لیولر', description: 'وقفوں کو بلند کیے بغیر آواز کو ہموار رکھتا ہے۔' },
      { number: '05', title: 'فل اسکرین شارٹ کٹ', description: 'Alt+Shift+V (macOS پر Option+Shift+V) سے فوراً ٹوگل کریں۔' },
      { number: '06', title: 'محفوظ خودکار فال بیک', description: 'رکاوٹ کی صورت میں خودکار طور پر اصل آواز پر واپس آ جاتا ہے، خاموش نہیں کرتا۔' },
    ],
    trustHeading: 'مقامی پروسیسنگ اور اوپن سورس اعتماد',
    trustIntro: 'کم سے کم اجازتیں، قابلِ معائنہ کوڈ اور صفر ٹریکنگ۔',
    trustCards: [
      { title: '100% مقامی براؤزر میموری میں', body: 'DeepFilterNet3 48 kHz WebAssembly انجن مقامی طور پر چلتا ہے اور کوئی آڈیو سرور پر نہیں جاتا۔' },
      { title: 'صفر ٹریکنگ یا اکاؤنٹس', body: 'کوئی اکاؤنٹ، کوکی، اینالیٹکس یا یو آر ایل ریکارڈ نہیں۔ صرف میوزک سائیڈ کٹ ترجیح مقامی طور پر محفوظ ہوتی ہے۔' },
      { title: 'مفت اور اوپن سورس', body: 'GPL-3.0-or-later کے تحت؛ DeepFilterNet3 WASM جزو MIT OR Apache-2.0 کے تحت ہے۔' },
    ],
    permissionsHeading: 'کم سے کم اجازتیں',
    chromiumPermTitle: 'Chrome، Brave، Vivaldi، Arc اور Edge',
    chromiumPermBody: 'صرف کلک پر activeTab، tabCapture، offscreen اور storage۔ صفر <all_urls>۔',
    firefoxPermTitle: 'Mozilla Firefox 140+ Desktop',
    firefoxPermBody: 'صرف کلک پر activeTab، scripting اور storage، اور صفر ڈیٹا اکٹھا کرنے کا اعلان۔',
    limitationsHeading: 'ایماندارانہ حدود',
    limitationsIntro: 'براؤزر کی سیکیورٹی پالیسیاں کچھ اسٹریمز کو محدود کرتی ہیں:',
    limitations: [
      'DRM محفوظ اسٹریمز براؤزر ٹیب کیپچر کو خاموش آڈیو دے سکتی ہیں۔',
      'Firefox پر کراس اوریجن iframe پلیئرز اور CORS پابندی والے سرورز کیپچر نہیں ہوتے؛ اصل آڈیو محفوظ رہتی ہے۔',
    ],
    faqHeading: 'عام سوالات',
    faqs: [
      { question: 'کیا یہ کوئی آڈیو کلاؤڈ پر بھیجتا ہے؟', answer: 'نہیں۔ تمام پروسیسنگ مقامی طور پر DeepFilterNet3 48 kHz WebAssembly سے ہوتی ہے۔' },
      { question: 'اسٹوڈیو سے اس میں کیا فرق ہے؟', answer: 'یہ لائیو ٹیب کو فلٹر کرتا ہے، جبکہ اسٹوڈیو لوکل فائلوں سے صاف MP4 یا WAV ایکسپورٹ کرتا ہے۔' },
      { question: 'مدد یا بگ رپورٹ کیسے کریں؟', answer: 'support@keep-voice.com پر ای میل کریں یا GitHub پر ایشو کھولیں۔' },
    ],
    linksHeading: 'سرکاری لنکس اور معاونت',
    linksBody: 'Keep Voice Live مفت اور اوپن سورس ہے۔',
    privacyLinkLabel: 'پرائیویسی پالیسی',
    sourceLinkLabel: 'سورس کوڈ (GitHub)',
    supportLinkLabel: 'support@keep-voice.com',
    kofiLinkLabel: 'Ko-fi پر اختیاری تعاون',
  },

  fa: {
    dir: 'rtl',
    kicker: 'Keep Voice Live · افزونه مرورگر · v1.0.1',
    headlinePrimary: 'گفتار را شفاف بشنوید',
    headlineAccent: 'در هر تب زنده مرورگر.',
    subheadline:
      'موسیقی پس‌زمینه، همهمه جمعیت و نویز اتاق را به‌صورت آنی در YouTube، پخش زنده، پادکست، سخنرانی و وبینار کاهش دهید — ۱۰۰٪ محلی، بدون فضای ابری، حساب کاربری یا ردیابی.',
    metaLine: 'رایگان و متن‌باز (GPL-3.0-or-later) · تأییدشده در Chrome و Firefox · بدون جمع‌آوری داده',
    sourceCodeCta: 'مشاهده کد منبع در GitHub',
    backToStudioLabel: 'نیاز به خروجی MP4 دارید؟ استودیو را باز کنید',
    badges: {
      chromeLeadIn: 'در دسترس در',
      chromeStoreName: 'Chrome Web Store',
      chromeAria: 'نصب Keep Voice Live از Chrome Web Store',
      firefoxLeadIn: 'دریافت برای',
      firefoxStoreName: 'Firefox Add-ons',
      firefoxAria: 'نصب Keep Voice Live از Mozilla Firefox Add-ons',
    },
    heroBanner: {
      kicker: 'آنلاین تماشا می‌کنید؟ افزونه زنده را نصب کنید',
      body: 'صدای شفاف‌تر به‌صورت آنی در YouTube، پخش زنده، پادکست و کلاس‌ها.',
      learnMoreLabel: 'اطلاعات بیشتر درباره Keep Voice Live',
      footerHeading: 'افزونه مرورگر (تب‌های زنده)',
    },
    preview: {
      label: 'پیش‌نمایش کنترل‌های پنجره افزونه',
      tabTitle: 'سخنرانی — صدای تب',
      statusActive: 'در حال فیلتر تب فعال',
      statusIdle: 'صدای اصلی در حال پخش',
      powerOn: 'خاموش کردن',
      powerOff: 'روشن کردن',
      bypassLabel: 'مقایسه فوری (A/B)',
      bypassOn: 'اصلی',
      bypassOff: 'فیلترشده',
      sideCutLabel: 'کاهش موسیقی استریو',
      sideCutHint: 'کاهش بیشتر برای موسیقی پس‌زمینه پهن',
      levelerLabel: 'تنظیم‌کننده ملایم صدا',
      levelerHint: 'حجم صدای یکنواخت بدون تقویت سکوت‌ها',
      shortcutNote: 'میانبر تمام‌صفحه: Alt+Shift+V (در macOS: Option+Shift+V)',
      disclaimer: 'فقط پیش‌نمایش بصری — هیچ صدایی در این صفحه ضبط نمی‌شود.',
    },
    whereItWorksHeading: 'Keep Voice Live کجا کار می‌کند',
    whereItWorksIntro: 'افزونه را فقط روی تب دلخواهتان فعال کنید. هیچ چیز در پس‌زمینه خودکار اجرا نمی‌شود.',
    useCases: ['ویدیوهای YouTube', 'پخش زنده', 'پادکست‌ها', 'درس‌های آنلاین', 'مصاحبه‌ها', 'وبینارها', 'تب‌های ویدیو و صدا'],
    browsersHeading: 'مرورگرهای پشتیبانی‌شده',
    browsersColBrowser: 'مرورگر',
    browsersColAvailability: 'وضعیت',
    browsersColNotes: 'توضیحات',
    browserRows: [
      { browser: 'Chrome، Brave، Vivaldi و Arc', availability: 'Chrome Web Store (فعال)', notes: 'فقط هنگام کلیک به activeTab، tabCapture، offscreen و storage نیاز دارد.' },
      { browser: 'Mozilla Firefox 140+ Desktop', availability: 'Firefox Add-ons (فعال)', notes: 'نسخه MV3 اختصاصی با اتصال یک‌کلیک یا انتخابگر Point-and-Pick.' },
      { browser: 'Microsoft Edge', availability: 'بسته Edge Add-ons', notes: 'سازگار با بسته Chromium MV3.' },
      { browser: 'Opera', availability: 'بسته Chromium MV3', notes: 'سازگار با نسخه Chromium MV3.' },
    ],
    featuresHeading: 'ساخته‌شده برای گوش دادن روزمره',
    featuresIntro: 'کنترل‌های ساده برای وضوح گفتار بدون شلوغی.',
    features: [
      { number: '01', title: 'روشن و خاموش با یک کلیک', description: 'فقط تب فعال انتخاب‌شده را فیلتر می‌کند.' },
      { number: '02', title: 'مقایسه فوری (A/B)', description: 'بین صدای اصلی و فیلترشده به‌سرعت جابه‌جا شوید.' },
      { number: '03', title: 'کاهش موسیقی استریو', description: 'تضعیف بیشتر موسیقی استریوی پهن؛ برای مصاحبه‌های استریو خاموش کنید.' },
      { number: '04', title: 'تنظیم‌کننده ملایم صدا', description: 'گفتار را در سطحی راحت نگه می‌دارد.' },
      { number: '05', title: 'میانبر تمام‌صفحه', description: 'با Alt+Shift+V (یا Option+Shift+V در macOS) بدون خروج از تمام‌صفحه تغییر دهید.' },
      { number: '06', title: 'بازگشت خودکار امن', description: 'در صورت توقف پردازش، به صدای اصلی برمی‌گردد و هرگز صدا را قطع نمی‌کند.' },
    ],
    trustHeading: 'پردازش محلی و شفافیت متن‌باز',
    trustIntro: 'حداقل مجوزها، کد قابل بررسی و بدون ردیابی.',
    trustCards: [
      { title: '۱۰۰٪ محلی در حافظه مرورگر', body: 'موتور DeepFilterNet3 48 kHz WebAssembly محلی اجرا می‌شود و هیچ صدایی به سرور ارسال نمی‌شود.' },
      { title: 'بدون ردیابی یا حساب کاربری', body: 'بدون حساب، کوکی، آمارگیر یا ذخیره تاریخچه. فقط تنظیم کاهش موسیقی استریو ذخیره می‌شود.' },
      { title: 'رایگان و متن‌باز', body: 'تحت مجوز GPL-3.0-or-later؛ بخش DeepFilterNet3 WASM تحت MIT OR Apache-2.0.' },
    ],
    permissionsHeading: 'حداقل مجوزها',
    chromiumPermTitle: 'Chrome، Brave، Vivaldi، Arc و Edge',
    chromiumPermBody: 'فقط هنگام کلیک activeTab، tabCapture، offscreen و storage را می‌خواهد. بدون <all_urls>.',
    firefoxPermTitle: 'Mozilla Firefox 140+ Desktop',
    firefoxPermBody: 'فقط هنگام اجرا activeTab، scripting و storage را می‌خواهد و بدون جمع‌آوری داده ثبت شده است.',
    limitationsHeading: 'محدودیت‌های شفاف',
    limitationsIntro: 'محدودیت‌های امنیتی مرورگر روی برخی رسانه‌ها اثر می‌گذارد:',
    limitations: [
      'جریان‌های دارای DRM ممکن است به ضبط تب صدای بی‌صدا بدهند.',
      'در Firefox، پخش‌کننده‌های iframe ثالث cross-origin و سرورهای محدود به CORS قابل ضبط نیستند و صدای اصلی دست‌نخورده می‌ماند.',
    ],
    faqHeading: 'پرسش‌های متداول',
    faqs: [
      { question: 'آیا صدا به فضای ابری ارسال می‌شود؟', answer: 'خیر. پردازش کاملاً در حافظه مرورگر با DeepFilterNet3 48 kHz WebAssembly انجام می‌شود.' },
      { question: 'تفاوت آن با استودیو چیست؟', answer: 'افزونه تب زنده را فیلتر می‌کند و استودیو از فایل‌های محلی خروجی MP4 یا WAV می‌سازد.' },
      { question: 'چگونه مشکل را گزارش دهم؟', answer: 'به support@keep-voice.com ایمیل بزنید یا در GitHub ثبت کنید.' },
    ],
    linksHeading: 'لینک‌های رسمی و پشتیبانی',
    linksBody: 'Keep Voice Live رایگان و متن‌باز است.',
    privacyLinkLabel: 'سیاست حریم خصوصی',
    sourceLinkLabel: 'کد منبع (GitHub)',
    supportLinkLabel: 'support@keep-voice.com',
    kofiLinkLabel: 'حمایت اختیاری در Ko-fi',
  },

  bn: {
    dir: 'ltr',
    kicker: 'Keep Voice Live · ব্রাউজার এক্সটেনশন · v1.0.1',
    headlinePrimary: 'কথা স্পষ্টভাবে শুনুন',
    headlineAccent: 'যেকোনো লাইভ ব্রাউজার ট্যাবে।',
    subheadline:
      'YouTube ভিডিও, লাইভ স্ট্রিম, পডকাস্ট, লেকচার ও ওয়েবিনারে রিয়েল টাইমে ব্যাকগ্রাউন্ড মিউজিক, ভিড়ের শব্দ ও ঘরের গুঞ্জন কমান — ১০০% লোকালি, কোনো ক্লাউড, অ্যাকাউন্ট বা ট্র্যাকিং ছাড়াই।',
    metaLine: 'বিনামূল্যে ও ওপেন সোর্স (GPL-3.0-or-later) · Chrome ও Firefox-এ অনুমোদিত · শূন্য ডেটা সংগ্রহ',
    sourceCodeCta: 'GitHub-এ সোর্স কোড দেখুন',
    backToStudioLabel: 'পরিষ্কার MP4 ফাইল এক্সপোর্ট করতে চান? স্টুডিও খুলুন',
    badges: {
      chromeLeadIn: 'উপলব্ধ',
      chromeStoreName: 'Chrome Web Store',
      chromeAria: 'Chrome Web Store থেকে Keep Voice Live ইনস্টল করুন',
      firefoxLeadIn: 'ডাউনলোড করুন',
      firefoxStoreName: 'Firefox Add-ons',
      firefoxAria: 'Mozilla Firefox Add-ons থেকে Keep Voice Live ইনস্টল করুন',
    },
    heroBanner: {
      kicker: 'অনলাইনে দেখছেন? লাইভ ব্রাউজার এক্সটেনশন নিন',
      body: 'YouTube, লাইভ স্ট্রিম, পডকাস্ট ও লেকচারে রিয়েল টাইমে স্পষ্ট কণ্ঠস্বর।',
      learnMoreLabel: 'Keep Voice Live সম্পর্কে আরও জানুন',
      footerHeading: 'ব্রাউজার এক্সটেনশন (লাইভ ট্যাব)',
    },
    preview: {
      label: 'পপআপ কন্ট্রোল প্রিভিউ',
      tabTitle: 'লেকচার রেকর্ডিং — ট্যাব অডিও',
      statusActive: 'সক্রিয় ট্যাব ফিল্টার হচ্ছে',
      statusIdle: 'মূল অডিও চলছে',
      powerOn: 'বন্ধ করুন',
      powerOff: 'চালু করুন',
      bypassLabel: 'তাৎক্ষণিক বাইপাস (A/B)',
      bypassOn: 'মূল অডিও',
      bypassOff: 'ফিল্টার করা',
      sideCutLabel: 'মিউজিক সাইড-কাট',
      sideCutHint: 'প্রশস্ত স্টেরিও মিউজিকের জন্য অতিরিক্ত কাট',
      levelerLabel: 'নরম ভয়েস লেভেলার',
      levelerHint: 'বিরতি না বাড়িয়ে স্থির কণ্ঠস্বর',
      shortcutNote: 'ফুলস্ক্রিন শর্টকাট: Alt+Shift+V (macOS-এ Option+Shift+V)',
      disclaimer: 'শুধুমাত্র দৃশ্যমান প্রিভিউ — এই পৃষ্ঠায় কোনো অডিও ধারণ করা হয় না।',
    },
    whereItWorksHeading: 'যেখানে Keep Voice Live কাজ করে',
    whereItWorksIntro: 'শুধু যে ট্যাবটি দেখছেন সেখানেই চালু করুন। ব্যাকগ্রাউন্ডে নিজে থেকে কিছু চলে না।',
    useCases: ['YouTube ভিডিও', 'লাইভ স্ট্রিম', 'পডকাস্ট', 'অনলাইন লেকচার', 'সাক্ষাৎকার', 'ওয়েবিনার', 'ব্রাউজারের ভিডিও ও অডিও ট্যাব'],
    browsersHeading: 'সমর্থিত ব্রাউজার',
    browsersColBrowser: 'ব্রাউজার',
    browsersColAvailability: 'অবস্থা',
    browsersColNotes: 'নোট',
    browserRows: [
      { browser: 'Chrome, Brave, Vivaldi ও Arc', availability: 'Chrome Web Store (চালু)', notes: 'শুধু ক্লিক করলে activeTab, tabCapture, offscreen ও storage চায়।' },
      { browser: 'Mozilla Firefox 140+ Desktop', availability: 'Firefox Add-ons (চালু)', notes: 'এক-ক্লিক অটো-হুক বা Point-and-Pick প্লেয়ার সিলেক্টরসহ MV3 বিল্ড।' },
      { browser: 'Microsoft Edge', availability: 'Edge Add-ons প্যাকেজ', notes: 'Chromium MV3 বিল্ডের সাথে সামঞ্জস্যপূর্ণ।' },
      { browser: 'Opera', availability: 'Chromium MV3 প্যাকেজ', notes: 'Chromium MV3 রিলিজের সাথে সামঞ্জস্যপূর্ণ।' },
    ],
    featuresHeading: 'দৈনন্দিন শোনার জন্য তৈরি',
    featuresIntro: 'স্পষ্ট কথার জন্য সহজ ও ঝামেলাহীন নিয়ন্ত্রণ।',
    features: [
      { number: '01', title: 'এক-ক্লিক চালু / বন্ধ', description: 'শুধু বাছাই করা সক্রিয় ট্যাব ফিল্টার করে।' },
      { number: '02', title: 'তাৎক্ষণিক বাইপাস (A/B তুলনা)', description: 'মূল ও ফিল্টার করা অডিওর মধ্যে সাথে সাথে তুলনা করুন।' },
      { number: '03', title: 'মিউজিক সাইড-কাট টগল', description: 'প্রশস্ত স্টেরিও মিউজিক কমানোর জন্য; স্টেরিও ইন্টারভিউতে বন্ধ রাখুন।' },
      { number: '04', title: 'নরম ভয়েস লেভেলার', description: 'বিরতি না বাড়িয়ে কণ্ঠের ভলিউম আরামদায়ক রাখে।' },
      { number: '05', title: 'ফুলস্ক্রিন শর্টকাট', description: 'Alt+Shift+V (macOS-এ Option+Shift+V) চাপুন।' },
      { number: '06', title: 'নিরাপদ স্বয়ংক্রিয় ফলব্যাক', description: 'সমস্যা হলে স্বয়ংক্রিয়ভাবে মূল অডিওতে ফিরে যায়, কখনোই নিঃশব্দ করে না।' },
    ],
    trustHeading: 'লোকাল প্রসেসিং ও ওপেন-সোর্স আস্থা',
    trustIntro: 'সর্বনিম্ন অনুমতি, যাচাইযোগ্য কোড এবং শূন্য ট্র্যাকিং।',
    trustCards: [
      { title: '১০০% লোকাল ব্রাউজার মেমোরিতে', body: 'DeepFilterNet3 48 kHz WebAssembly ইঞ্জিন লোকালি চলে; কোনো অডিও সার্ভারে পাঠানো হয় না।' },
      { title: 'শূন্য ট্র্যাকিং বা অ্যাকাউন্ট', body: 'কোনো অ্যাকাউন্ট, কুকি বা অ্যানালিটিক্স নেই। শুধু মিউজিক সাইড-কাট পছন্দ লোকালি সংরক্ষিত থাকে।' },
      { title: 'বিনামূল্যে ও ওপেন সোর্স', body: 'GPL-3.0-or-later লাইসেন্স; DeepFilterNet3 WASM উপাদান MIT OR Apache-2.0।' },
    ],
    permissionsHeading: 'সর্বনিম্ন অনুমতি',
    chromiumPermTitle: 'Chrome, Brave, Vivaldi, Arc ও Edge',
    chromiumPermBody: 'শুধু ক্লিকে activeTab, tabCapture, offscreen ও storage চায়। কোনো <all_urls> নেই।',
    firefoxPermTitle: 'Mozilla Firefox 140+ Desktop',
    firefoxPermBody: 'শুধু চালানোর সময় activeTab, scripting ও storage চায়; শূন্য ডেটা সংগ্রহ ঘোষিত।',
    limitationsHeading: 'সৎ সীমাবদ্ধতা',
    limitationsIntro: 'ব্রাউজারের নিরাপত্তা নিয়ম কিছু স্ট্রিম সীমিত করে:',
    limitations: [
      'DRM-সুরক্ষিত স্ট্রিম ট্যাব অডিও ক্যাপচারে নীরব আউটপুট দিতে পারে।',
      'Firefox-এ ক্রস-অরিজিন iframe প্লেয়ার ও CORS-সীমাবদ্ধ সার্ভার ক্যাপচার করা যায় না; মূল অডিও নিরাপদ থাকে।',
    ],
    faqHeading: 'সাধারণ প্রশ্ন',
    faqs: [
      { question: 'এটি কি কোনো অডিও ক্লাউডে আপলোড করে?', answer: 'না। সবকিছু ব্রাউজার মেমোরিতে DeepFilterNet3 48 kHz WebAssembly দিয়ে লোকালি চলে।' },
      { question: 'স্টুডিওর সাথে পার্থক্য কী?', answer: 'এটি লাইভ ট্যাব ফিল্টার করে, আর স্টুডিও লোকাল ফাইল থেকে MP4 বা WAV তৈরি করে।' },
      { question: 'সহায়তার জন্য কীভাবে যোগাযোগ করব?', answer: 'support@keep-voice.com-এ ইমেইল করুন বা GitHub-এ ইস্যু খুলুন।' },
    ],
    linksHeading: 'অফিশিয়াল লিংক ও সহায়তা',
    linksBody: 'Keep Voice Live বিনামূল্যে ও ওপেন সোর্স।',
    privacyLinkLabel: 'গোপনীয়তা নীতি',
    sourceLinkLabel: 'সোর্স কোড (GitHub)',
    supportLinkLabel: 'support@keep-voice.com',
    kofiLinkLabel: 'Ko-fi-তে ঐচ্ছিক সহায়তা',
  },

  ms: {
    dir: 'ltr',
    kicker: 'Keep Voice Live · Sambungan Pelayar · v1.0.1',
    headlinePrimary: 'Dengar suara dengan jelas',
    headlineAccent: 'dalam mana-mana tab langsung.',
    subheadline:
      'Kurangkan muzik latar, bunyi orang ramai dan dengung bilik secara masa nyata pada video YouTube, siaran langsung, podcast, kuliah dan webinar — 100% setempat tanpa muat naik awan, akaun atau penjejakan.',
    metaLine: 'Percuma & sumber terbuka (GPL-3.0-or-later) · Diluluskan di Chrome & Firefox · Sifar pengumpulan data',
    sourceCodeCta: 'Lihat kod sumber di GitHub',
    backToStudioLabel: 'Perlu eksport fail MP4 bersih? Buka Studio',
    badges: {
      chromeLeadIn: 'Tersedia di',
      chromeStoreName: 'Chrome Web Store',
      chromeAria: 'Pasang Keep Voice Live dari Chrome Web Store',
      firefoxLeadIn: 'Dapatkan untuk',
      firefoxStoreName: 'Firefox Add-ons',
      firefoxAria: 'Pasang Keep Voice Live dari Mozilla Firefox Add-ons',
    },
    heroBanner: {
      kicker: 'Menonton dalam talian? Dapatkan sambungan langsung',
      body: 'Pertuturan lebih jelas secara masa nyata di YouTube, siaran langsung, podcast dan kuliah.',
      learnMoreLabel: 'Ketahui lebih lanjut tentang Keep Voice Live',
      footerHeading: 'Sambungan Pelayar (Tab Langsung)',
    },
    preview: {
      label: 'Pratonton kawalan pop timbul',
      tabTitle: 'Rakaman Kuliah — Audio Tab',
      statusActive: 'Menapis tab aktif',
      statusIdle: 'Audio asal dimainkan',
      powerOn: 'Matikan',
      powerOff: 'Hidupkan',
      bypassLabel: 'Pintas Segera (A/B)',
      bypassOn: 'Asal',
      bypassOff: 'Ditapis',
      sideCutLabel: 'Potongan Sisi Muzik',
      sideCutHint: 'Potongan tambahan untuk muzik stereo lebar',
      levelerLabel: 'Penyelaras Suara Lembut',
      levelerHint: 'Kelantangan suara stabil tanpa menaikkan jeda',
      shortcutNote: 'Pintasan skrin penuh: Alt+Shift+V (Option+Shift+V pada macOS)',
      disclaimer: 'Pratonton visual sahaja — tiada audio dirakam pada halaman ini.',
    },
    whereItWorksHeading: 'Tempat Keep Voice Live berfungsi',
    whereItWorksIntro: 'Aktifkan hanya pada tab yang anda tonton. Tiada apa berjalan sendiri di latar belakang.',
    useCases: ['Video YouTube', 'Siaran langsung', 'Podcast', 'Kuliah dalam talian', 'Temu bual', 'Webinar', 'Tab video & audio pelayar'],
    browsersHeading: 'Pelayar yang disokong',
    browsersColBrowser: 'Pelayar',
    browsersColAvailability: 'Ketersediaan',
    browsersColNotes: 'Nota',
    browserRows: [
      { browser: 'Chrome, Brave, Vivaldi & Arc', availability: 'Chrome Web Store (Aktif)', notes: 'Guna activeTab, tabCapture, offscreen & storage hanya apabila diklik.' },
      { browser: 'Mozilla Firefox 140+ Desktop', availability: 'Firefox Add-ons (Aktif)', notes: 'Binaan MV3 khusus dengan auto-hook satu klik atau pemilih Point-and-Pick.' },
      { browser: 'Microsoft Edge', availability: 'Pakej Edge Add-ons', notes: 'Serasi dengan binaan Chromium MV3.' },
      { browser: 'Opera', availability: 'Pakej Chromium MV3', notes: 'Serasi dengan pakej Chromium MV3.' },
    ],
    featuresHeading: 'Direka untuk pendengaran harian',
    featuresIntro: 'Kawalan ringkas yang fokus pada kejelasan suara.',
    features: [
      { number: '01', title: 'Hidup / Mati Satu Klik', description: 'Menapis hanya tab aktif yang anda pilih.' },
      { number: '02', title: 'Pintas Segera (Banding A/B)', description: 'Tukar antara audio asal dan ditapis serta-merta.' },
      { number: '03', title: 'Suis Potongan Sisi Muzik', description: 'Potongan tambahan muzik stereo lebar; matikan untuk temu bual stereo.' },
      { number: '04', title: 'Penyelaras Suara Lembut', description: 'Mengekalkan suara stabil tanpa menguatkan jeda.' },
      { number: '05', title: 'Pintasan Skrin Penuh', description: 'Tekan Alt+Shift+V (Option+Shift+V di macOS).' },
      { number: '06', title: 'Sandaran Automatik Selamat', description: 'Kembali kepada audio asal jika pemprosesan terhenti, tanpa membisukan.' },
    ],
    trustHeading: 'Pemprosesan setempat & sumber terbuka',
    trustIntro: 'Kebenaran minimum, kod boleh diaudit dan sifar penjejakan.',
    trustCards: [
      { title: '100% setempat dalam memori pelayar', body: 'Enjin DeepFilterNet3 48 kHz WebAssembly berjalan secara setempat tanpa penghantaran ke pelayan.' },
      { title: 'Sifar penjejakan atau akaun', body: 'Tiada akaun, kuki atau analitik. Hanya tetapan Potongan Sisi Muzik disimpan setempat.' },
      { title: 'Percuma & sumber terbuka', body: 'Lesen GPL-3.0-or-later; komponen DeepFilterNet3 WASM di bawah MIT OR Apache-2.0.' },
    ],
    permissionsHeading: 'Kebenaran minimum',
    chromiumPermTitle: 'Chrome, Brave, Vivaldi, Arc & Edge',
    chromiumPermBody: 'Meminta activeTab, tabCapture, offscreen & storage hanya apabila diklik. Tiada <all_urls>.',
    firefoxPermTitle: 'Mozilla Firefox 140+ Desktop',
    firefoxPermBody: 'Meminta activeTab, scripting & storage apabila digunakan, dengan sifar pengumpulan data.',
    limitationsHeading: 'Had yang telus',
    limitationsIntro: 'Peraturan keselamatan pelayar mengehadkan sesetengah strim:',
    limitations: [
      'Strim dilindungi DRM mungkin menghasilkan audio senyap kepada tangkapan tab.',
      'Pada Firefox, pemain iframe silang asal dan pelayan CORS terhad tidak boleh ditangkap; audio asal kekal selamat.',
    ],
    faqHeading: 'Soalan lazim',
    faqs: [
      { question: 'Adakah audio dimuat naik ke awan?', answer: 'Tidak. Semua diproses setempat melalui DeepFilterNet3 48 kHz WebAssembly.' },
      { question: 'Apakah bezanya dengan Studio?', answer: 'Sambungan ini menapis tab langsung; Studio mengeksport fail MP4 atau WAV bersih.' },
      { question: 'Bagaimana untuk mendapatkan sokongan?', answer: 'E-mel support@keep-voice.com atau buka isu di GitHub.' },
    ],
    linksHeading: 'Pautan rasmi & sokongan',
    linksBody: 'Keep Voice Live percuma dan sumber terbuka.',
    privacyLinkLabel: 'Dasar Privasi',
    sourceLinkLabel: 'Kod Sumber (GitHub)',
    supportLinkLabel: 'support@keep-voice.com',
    kofiLinkLabel: 'Sokongan pilihan di Ko-fi',
  },

  id: {
    dir: 'ltr',
    kicker: 'Keep Voice Live · Ekstensi Browser · v1.0.1',
    headlinePrimary: 'Dengar suara lebih jelas',
    headlineAccent: 'di tab browser langsung mana pun.',
    subheadline:
      'Kurangi musik latar, suara keramaian, dan dengung ruangan secara real-time di video YouTube, live stream, podcast, kuliah, dan webinar — 100% lokal tanpa unggahan cloud, akun, atau pelacakan.',
    metaLine: 'Gratis & sumber terbuka (GPL-3.0-or-later) · Disetujui di Chrome & Firefox · Nol pengumpulan data',
    sourceCodeCta: 'Lihat kode sumber di GitHub',
    backToStudioLabel: 'Perlu ekspor file MP4 bersih? Buka Studio',
    badges: {
      chromeLeadIn: 'Tersedia di',
      chromeStoreName: 'Chrome Web Store',
      chromeAria: 'Pasang Keep Voice Live dari Chrome Web Store',
      firefoxLeadIn: 'Dapatkan untuk',
      firefoxStoreName: 'Firefox Add-ons',
      firefoxAria: 'Pasang Keep Voice Live dari Mozilla Firefox Add-ons',
    },
    heroBanner: {
      kicker: 'Menonton online? Coba ekstensi langsung',
      body: 'Ucapan lebih jernih secara real-time di YouTube, live stream, podcast, dan kuliah.',
      learnMoreLabel: 'Pelajari lebih lanjut tentang Keep Voice Live',
      footerHeading: 'Ekstensi Browser (Tab Langsung)',
    },
    preview: {
      label: 'Pratinjau kontrol popup',
      tabTitle: 'Rekaman Kuliah — Audio Tab',
      statusActive: 'Menyaring tab aktif',
      statusIdle: 'Audio asli diputar',
      powerOn: 'Matikan',
      powerOff: 'Aktifkan',
      bypassLabel: 'Bypass Instan (A/B)',
      bypassOn: 'Asli',
      bypassOff: 'Disaring',
      sideCutLabel: 'Music Side-Cut',
      sideCutHint: 'Pemotongan ekstra untuk musik stereo lebar',
      levelerLabel: 'Leveler Suara Halus',
      levelerHint: 'Volume ucapan stabil tanpa menaikkan jeda',
      shortcutNote: 'Pintasan layar penuh: Alt+Shift+V (Option+Shift+V di macOS)',
      disclaimer: 'Pratinjau visual saja — tidak ada audio yang direkam di halaman ini.',
    },
    whereItWorksHeading: 'Tempat Keep Voice Live bekerja',
    whereItWorksIntro: 'Jalankan hanya pada tab yang Anda tonton. Tidak ada proses otomatis di latar belakang.',
    useCases: ['Video YouTube', 'Live stream', 'Podcast', 'Kuliah online', 'Wawancara', 'Webinar', 'Tab video & audio browser'],
    browsersHeading: 'Browser yang didukung',
    browsersColBrowser: 'Browser',
    browsersColAvailability: 'Ketersediaan',
    browsersColNotes: 'Catatan',
    browserRows: [
      { browser: 'Chrome, Brave, Vivaldi & Arc', availability: 'Chrome Web Store (Aktif)', notes: 'Menggunakan activeTab, tabCapture, offscreen & storage hanya saat diklik.' },
      { browser: 'Mozilla Firefox 140+ Desktop', availability: 'Firefox Add-ons (Aktif)', notes: 'Build MV3 khusus dengan auto-hook satu klik atau pemilih Point-and-Pick.' },
      { browser: 'Microsoft Edge', availability: 'Paket Edge Add-ons', notes: 'Kompatibel dengan build Chromium MV3.' },
      { browser: 'Opera', availability: 'Paket Chromium MV3', notes: 'Kompatibel dengan paket rilis Chromium MV3.' },
    ],
    featuresHeading: 'Dibuat untuk mendengarkan sehari-hari',
    featuresIntro: 'Kontrol sederhana yang fokus pada kejernihan suara.',
    features: [
      { number: '01', title: 'Aktif / Nonaktif Satu Klik', description: 'Menyaring hanya tab aktif yang Anda pilih.' },
      { number: '02', title: 'Bypass Instan (Banding A/B)', description: 'Beralih antara audio asli dan yang disaring secara instan.' },
      { number: '03', title: 'Sakelar Music Side-Cut', description: 'Pemotongan ekstra untuk musik stereo lebar; matikan untuk wawancara stereo.' },
      { number: '04', title: 'Leveler Suara Halus', description: 'Menjaga volume suara tetap nyaman tanpa menaikkan jeda.' },
      { number: '05', title: 'Pintasan Layar Penuh', description: 'Tekan Alt+Shift+V (Option+Shift+V di macOS).' },
      { number: '06', title: 'Fallback Otomatis Aman', description: 'Kembali ke audio asli jika pemrosesan tersendat, tanpa membisukan.' },
    ],
    trustHeading: 'Pemrosesan lokal & sumber terbuka',
    trustIntro: 'Izin minimal, kode dapat diaudit, dan nol pelacakan.',
    trustCards: [
      { title: '100% lokal di memori browser', body: 'Mesin DeepFilterNet3 48 kHz WebAssembly berjalan lokal tanpa mengirim audio ke server.' },
      { title: 'Nol pelacakan atau akun', body: 'Tanpa akun, cookie, atau analitik. Hanya preferensi Music Side-Cut disimpan lokal.' },
      { title: 'Gratis & sumber terbuka', body: 'Lisensi GPL-3.0-or-later; komponen DeepFilterNet3 WASM di bawah MIT OR Apache-2.0.' },
    ],
    permissionsHeading: 'Izin minimal',
    chromiumPermTitle: 'Chrome, Brave, Vivaldi, Arc & Edge',
    chromiumPermBody: 'Meminta activeTab, tabCapture, offscreen & storage hanya saat diklik. Tanpa <all_urls>.',
    firefoxPermTitle: 'Mozilla Firefox 140+ Desktop',
    firefoxPermBody: 'Meminta activeTab, scripting & storage saat dipakai, dengan nol pengumpulan data.',
    limitationsHeading: 'Keterbatasan jujur',
    limitationsIntro: 'Aturan keamanan browser membatasi beberapa stream:',
    limitations: [
      'Stream yang dilindungi DRM mungkin menghasilkan audio hening pada tangkapan tab.',
      'Di Firefox, pemutar iframe lintas-origin dan server CORS terbatas tidak bisa ditangkap; audio asli tetap aman.',
    ],
    faqHeading: 'Pertanyaan umum',
    faqs: [
      { question: 'Apakah audio diunggah ke cloud?', answer: 'Tidak. Semua diproses lokal di memori browser melalui DeepFilterNet3 48 kHz WebAssembly.' },
      { question: 'Apa bedanya dengan Studio?', answer: 'Ekstensi menyaring tab langsung; Studio mengekspor file MP4 atau WAV bersih.' },
      { question: 'Bagaimana cara menghubungi dukungan?', answer: 'Kirim email ke support@keep-voice.com atau buka isu di GitHub.' },
    ],
    linksHeading: 'Tautan resmi & dukungan',
    linksBody: 'Keep Voice Live gratis dan sumber terbuka.',
    privacyLinkLabel: 'Kebijakan Privasi',
    sourceLinkLabel: 'Kode Sumber (GitHub)',
    supportLinkLabel: 'support@keep-voice.com',
    kofiLinkLabel: 'Dukungan opsional di Ko-fi',
  },

  tr: {
    dir: 'ltr',
    kicker: 'Keep Voice Live · Tarayıcı Uzantısı · v1.0.1',
    headlinePrimary: 'Konuşmaları net duyun',
    headlineAccent: 'herhangi bir canlı tarayıcı sekmesinde.',
    subheadline:
      'YouTube videolarında, canlı yayınlarda, podcastlerde, derslerde ve webinarlarda arka plan müziğini, kalabalık gürültüsünü ve oda uğultusunu gerçek zamanlı azaltın — %100 yerel, bulut yüklemesi, hesap veya takip olmadan.',
    metaLine: 'Ücretsiz ve açık kaynak (GPL-3.0-or-later) · Chrome ve Firefox onaylı · Sıfır veri toplama',
    sourceCodeCta: 'Kaynak kodunu GitHub’da incele',
    backToStudioLabel: 'Temiz bir MP4 dosyası mı dışa aktaracaksınız? Stüdyoyu açın',
    badges: {
      chromeLeadIn: 'Şurada mevcut:',
      chromeStoreName: 'Chrome Web Store',
      chromeAria: 'Keep Voice Live uzantısını Chrome Web Store üzerinden yükleyin',
      firefoxLeadIn: 'Şunun için edin:',
      firefoxStoreName: 'Firefox Add-ons',
      firefoxAria: 'Keep Voice Live uzantısını Mozilla Firefox Add-ons üzerinden yükleyin',
    },
    heroBanner: {
      kicker: 'Çevrimiçi mi izliyorsunuz? Canlı uzantıyı edinin',
      body: 'YouTube, canlı yayınlar, podcastler ve derslerde gerçek zamanlı net konuşma.',
      learnMoreLabel: 'Keep Voice Live hakkında daha fazla bilgi',
      footerHeading: 'Tarayıcı Uzantısı (Canlı Sekmeler)',
    },
    preview: {
      label: 'Açılır pencere kontrolleri önizlemesi',
      tabTitle: 'Ders Kaydı — Sekme Sesi',
      statusActive: 'Etkin sekme filtreleniyor',
      statusIdle: 'Orijinal ses çalıyor',
      powerOn: 'Kapat',
      powerOff: 'Aç',
      bypassLabel: 'Anlık Bypass (A/B)',
      bypassOn: 'Orijinal',
      bypassOff: 'Filtreli',
      sideCutLabel: 'Müzik Yan-Kesim',
      sideCutHint: 'Geniş stereo müzik için ek azaltma',
      levelerLabel: 'Yumuşak Ses Dengeleyici',
      levelerHint: 'Duraklamaları yükseltmeden dengeli konuşma',
      shortcutNote: 'Tam ekran kısayolu: Alt+Shift+V (macOS’te Option+Shift+V)',
      disclaimer: 'Yalnızca görsel önizleme — bu sayfada ses yakalanmaz.',
    },
    whereItWorksHeading: 'Keep Voice Live nerede çalışır',
    whereItWorksIntro: 'Yalnızca izlediğiniz sekmede isteğe bağlı çalıştırın. Arka planda kendiliğinden çalışmaz.',
    useCases: ['YouTube videoları', 'Canlı yayınlar', 'Podcastler', 'Çevrimiçi dersler', 'Röportajlar', 'Webinarlar', 'Tarayıcı video ve ses sekmeleri'],
    browsersHeading: 'Desteklenen tarayıcılar',
    browsersColBrowser: 'Tarayıcı',
    browsersColAvailability: 'Durum',
    browsersColNotes: 'Notlar',
    browserRows: [
      { browser: 'Chrome, Brave, Vivaldi ve Arc', availability: 'Chrome Web Store (Yayında)', notes: 'Yalnızca tıklandığında activeTab, tabCapture, offscreen ve storage kullanır.' },
      { browser: 'Mozilla Firefox 140+ Masaüstü', availability: 'Firefox Add-ons (Yayında)', notes: 'Tek tık otomatik bağlantı veya Point-and-Pick seçicili özel MV3 sürümü.' },
      { browser: 'Microsoft Edge', availability: 'Edge Add-ons paketi', notes: 'Chromium MV3 yapısıyla uyumlu.' },
      { browser: 'Opera', availability: 'Chromium MV3 paketi', notes: 'Chromium MV3 sürüm paketiyle uyumlu.' },
    ],
    featuresHeading: 'Günlük dinleme için tasarlandı',
    featuresIntro: 'Tarayıcınızı karmaşıklaştırmadan net konuşmaya odaklanan sade kontroller.',
    features: [
      { number: '01', title: 'Tek Tık Aç / Kapat', description: 'Yalnızca seçtiğiniz etkin sekmeyi filtreler.' },
      { number: '02', title: 'Anlık Bypass (A/B Karşılaştırma)', description: 'Orijinal ve filtrelenmiş ses arasında anında geçiş yapın.' },
      { number: '03', title: 'Müzik Yan-Kesim Anahtarı', description: 'Geniş stereo müzik için ek azaltma; stereo röportajlarda kapatın.' },
      { number: '04', title: 'Yumuşak Ses Dengeleyici', description: 'Duraklamaları yükseltmeden konuşma sesini dengede tutar.' },
      { number: '05', title: 'Tam Ekran Kısayolu', description: 'Alt+Shift+V (macOS’te Option+Shift+V) ile tam ekrandan çıkmadan değiştirin.' },
      { number: '06', title: 'Güvenli Otomatik Geri Dönüş', description: 'İşleme takılırsa sesi asla susturmadan orijinal sese döner.' },
    ],
    trustHeading: 'Yerel işleme ve açık kaynak güveni',
    trustIntro: 'En az izin, denetlenebilir kod ve sıfır takip.',
    trustCards: [
      { title: 'Tarayıcı belleğinde %100 yerel', body: 'DeepFilterNet3 48 kHz WebAssembly motoru yerel çalışır; hiçbir ses sunucuya gönderilmez.' },
      { title: 'Sıfır takip veya hesap', body: 'Hesap, çerez veya analiz yok. Yalnızca Müzik Yan-Kesim tercihi yerel olarak saklanır.' },
      { title: 'Ücretsiz ve açık kaynak', body: 'GPL-3.0-or-later lisanslı; DeepFilterNet3 WASM bileşeni MIT OR Apache-2.0.' },
    ],
    permissionsHeading: 'Asgari izinler',
    chromiumPermTitle: 'Chrome, Brave, Vivaldi, Arc ve Edge',
    chromiumPermBody: 'Yalnızca tıklandığında activeTab, tabCapture, offscreen ve storage ister. <all_urls> yok.',
    firefoxPermTitle: 'Mozilla Firefox 140+ Masaüstü',
    firefoxPermBody: 'Çağrıldığında activeTab, scripting ve storage ister; sıfır veri toplama beyan edilmiştir.',
    limitationsHeading: 'Dürüst sınırlamalar',
    limitationsIntro: 'Tarayıcı güvenlik kuralları bazı akışları sınırlar:',
    limitations: [
      'DRM korumalı akışlar sekme ses yakalamaya sessiz çıktı verebilir.',
      'Firefox’ta çapraz kökenli iframe oynatıcılar ve CORS kısıtlı medya sunucuları yakalanamaz; orijinal ses korunur.',
    ],
    faqHeading: 'Sık sorulan sorular',
    faqs: [
      { question: 'Ses buluta yükleniyor mu?', answer: 'Hayır. Tüm işleme tarayıcı belleğinde DeepFilterNet3 48 kHz WebAssembly ile yerel yapılır.' },
      { question: 'Stüdyo ile farkı nedir?', answer: 'Uzantı canlı sekmeleri filtreler; Stüdyo yerel dosyalardan temiz MP4 veya WAV dışa aktarır.' },
      { question: 'Destek için nasıl ulaşabilirim?', answer: 'support@keep-voice.com adresine yazabilir veya GitHub’da kayıt açabilirsiniz.' },
    ],
    linksHeading: 'Resmî bağlantılar ve destek',
    linksBody: 'Keep Voice Live ücretsiz ve açık kaynaktır.',
    privacyLinkLabel: 'Gizlilik Politikası',
    sourceLinkLabel: 'Kaynak Kod (GitHub)',
    supportLinkLabel: 'support@keep-voice.com',
    kofiLinkLabel: 'Ko-fi üzerinden isteğe bağlı destek',
  },
};
