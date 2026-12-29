/**
 * Complete Browser Studio workspace localization strings across all 10 site locales.
 * Desktop App modal and offline installers remain strictly English-only.
 */

import type { SiteLocale } from './pricing';

export interface StudioWorkspaceCopy {
  heroKicker: string;
  heroHeadlineStart: string;
  heroHeadlineAccent: string;
  heroSubheadline: string;
  chooseVideoButton: string;
  desktopAppButton: string;
  supportedFormatsLine: string;
  saveLocationLabel: string;
  downloadsFolderLabel: string;
  chooseFolderButton: string;
  changeFolderButton: string;
  useDownloadsButton: string;
  autoSaveCheckbox: string;
  changeVideoButton: string;
  startOverAria: string;
  compareSoundLabel: string;
  previewLastPartLabel: string;
  cleanVoiceTab: string;
  originalVideoTab: string;
  steps: {
    readSound: string;
    removeMusic: string;
    removeNoise: string;
    saveVideo: string;
    saveAudio: string;
  };
  settingsHeading: string;
  privateOfflineTag: string;
  cleanupModeLabel: string;
  presetRemoveMusic: string;
  presetNoiseWind: string;
  presetNaturalTone: string;
  presetRemoveMusicDesc: string;
  presetNoiseWindDesc: string;
  presetNaturalToneDesc: string;
  presetCustomDesc: string;
  exportModeLabel: string;
  exportModeCompleteVideo: string;
  exportModeInParts: string;
  exportModeCompleteStreamingNote: string;
  exportModeFallbackDefaultNote: string;
  partsNeededLabel: string;
  partSingular: string;
  partPlural: string;
  whatToKeepLabel: string;
  voiceOnlyOption: string;
  voiceWithEffectsOption: string;
  voiceOnlyDesc: string;
  voiceWithEffectsDesc: string;
  startRemoveMusicVideo: string;
  startRemoveMusicAudio: string;
  startRemoveNoiseVideo: string;
  startRemoveNoiseAudio: string;
  startSplitParts: string;
  startProcessAgain: string;
  processingMusic: string;
  processingNoise: string;
  cancelButton: string;
  doneCleanVideo: string;
  doneCleanAudio: string;
  downloadAgainVideo: string;
  downloadAgainLastPart: string;
  clearFinishedFile: string;
  saveVoiceOnlyWav: string;
  advancedOptionsToggle: string;
  engineLabel: string;
  engineBuiltIn: string;
  engineSpleeter: string;
  engineSpleeterDesc: string;
  engineSpleeterCachedBadge: string;
  engineSpleeterDownloadBadge: string;
  spleeterPostDenoiseCheckbox: string;
  engineCustomOnnx: string;
  savedAiModels: string;
  importOnnxButton: string;
  sliderCenterVoice: string;
  sliderMusicBehindSpeech: string;
  sliderVoiceClarity: string;
  sliderSilenceBetweenWords: string;
  activityLogLabel: string;
  slowOneShotPrompt: string;
  switchToInPartsButton: string;
  switchingToInPartsLabel: string;
  mobileStripWorkingLabel: string;
}

export const STUDIO_WORKSPACE_BY_LOCALE: Record<SiteLocale, StudioWorkspaceCopy> = {
  en: {
    heroKicker: 'Zero Cloud Uploads · 100% On-Device · Safe for Private Videos',
    heroHeadlineStart: 'Remove Background Music.',
    heroHeadlineAccent: 'Keep Every Voice Clear.',
    heroSubheadline:
      'Take distracting music out of any video while keeping natural speech and original picture sharpness untouched. Because everything runs locally with zero cloud servers involved, even private family clips and confidential conversations stay 100% on your device.',
    chooseVideoButton: 'Choose Video File',
    desktopAppButton: 'Mac & Windows App',
    supportedFormatsLine:
      'MP4 · MOV · MKV · WEBM · MP3 · WAV — Drop your own video anywhere here · No watermark',
    saveLocationLabel: 'Save Location: {folder}',
    downloadsFolderLabel: 'Downloads folder',
    chooseFolderButton: 'Choose Folder',
    changeFolderButton: 'Change Folder',
    useDownloadsButton: 'Use Downloads',
    autoSaveCheckbox: 'Save automatically when done',
    changeVideoButton: 'Change Video',
    startOverAria: 'Start over with another video',
    compareSoundLabel: 'Compare Sound',
    previewLastPartLabel: 'Preview (Last Part: {current} of {total})',
    cleanVoiceTab: 'Clean Voice',
    originalVideoTab: 'Original Video',
    steps: {
      readSound: '1. Read Sound',
      removeMusic: '2. Remove Music',
      removeNoise: '2. Remove Noise',
      saveVideo: '3. Save Video',
      saveAudio: '3. Save Audio',
    },
    settingsHeading: 'Settings',
    privateOfflineTag: 'Private · Offline',
    cleanupModeLabel: 'Cleanup Mode & Strength',
    presetRemoveMusic: 'Remove Music',
    presetNoiseWind: 'Noise & Wind',
    presetNaturalTone: 'Natural Tone',
    presetRemoveMusicDesc: 'Maximum music suppression for loud songs, scores, and beats behind speech.',
    presetNoiseWindDesc:
      'Tighter broadband tracking for raging wind, mic rumble, fan hum, and room noise.',
    presetNaturalToneDesc: 'Lighter cleanup that preserves fuller voice warmth.',
    presetCustomDesc: 'Using custom filter levels from Advanced Options.',
    exportModeLabel: 'Export Mode',
    exportModeCompleteVideo: 'Complete Video (1 File)',
    exportModeInParts: 'In Parts (Fast)',
    exportModeCompleteStreamingNote:
      'Cleans audio in memory-safe segments and exports one complete video without re-encoding picture. Takes longer than In Parts (Fast).',
    exportModeFallbackDefaultNote:
      'Complete Video (1 File) is unavailable for this clip; In Parts (Fast) saves every segment directly to disk.',
    partsNeededLabel: 'Parts Needed',
    partSingular: 'part',
    partPlural: 'parts',
    whatToKeepLabel: 'What to Keep',
    voiceOnlyOption: 'Voice only',
    voiceWithEffectsOption: 'Voice + sound effects',
    voiceOnlyDesc: 'Isolates dialogue cleanly and silences all background music and room noise.',
    voiceWithEffectsDesc:
      'Keeps short Foley, footsteps and cartoon effects while muting background music.',
    startRemoveMusicVideo: 'Remove Music & Save Video',
    startRemoveMusicAudio: 'Remove Music & Save Audio',
    startRemoveNoiseVideo: 'Remove Noise & Save Video',
    startRemoveNoiseAudio: 'Remove Noise & Save Audio',
    startSplitParts: 'Split & Save {count} Parts',
    startProcessAgain: 'Process Again with Current Settings',
    processingMusic: 'Removing Music...',
    processingNoise: 'Removing Noise & Wind...',
    cancelButton: 'Cancel',
    doneCleanVideo: 'Done — Clean video ready',
    doneCleanAudio: 'Done — Clean audio ready',
    downloadAgainVideo: 'Download Video Again',
    downloadAgainLastPart: 'Download Final Part Again',
    clearFinishedFile: 'Clear Finished File',
    saveVoiceOnlyWav: 'Save Voice Only (WAV)',
    advancedOptionsToggle: 'Advanced Options & Log',
    engineLabel: 'Audio Cleaning Engine',
    engineBuiltIn: 'Built-in (Fast)',
    engineSpleeter: 'AI Heavy Music',
    engineSpleeterDesc:
      'Dual-stem Spleeter neural separation for loud songs and scores in stereo. Runs locally on your device.',
    engineSpleeterCachedBadge: 'Cached offline',
    engineSpleeterDownloadBadge: '~50 MB one-time download',
    spleeterPostDenoiseCheckbox: 'Also reduce background noise & mic hiss (2-stage)',
    engineCustomOnnx: 'Custom AI (.onnx)',
    savedAiModels: 'Saved AI Models',
    importOnnxButton: '+ Import .onnx file',
    sliderCenterVoice: 'Center Voice Isolation',
    sliderMusicBehindSpeech: 'Music Behind Speech',
    sliderVoiceClarity: 'Voice Clarity Focus',
    sliderSilenceBetweenWords: 'Silence Between Words',
    activityLogLabel: 'Activity Log ({count})',
    slowOneShotPrompt:
      'Taking too long? You can also process longer videos in parts, which is faster.',
    switchToInPartsButton: 'Switch to In Parts (Fast)',
    switchingToInPartsLabel: 'Switching to In Parts...',
    mobileStripWorkingLabel: 'Cleaning video…',
  },

  de: {
    heroKicker: 'Kein Datei-Upload · Lokal auf Ihrem Gerät · Für private Videos',
    heroHeadlineStart: 'Hintergrundmusik entfernen.',
    heroHeadlineAccent: 'Klare Stimmen behalten.',
    heroSubheadline:
      'Entfernen Sie störende Musik aus jedem Video – bei natürlicher Sprache und unveränderter Bildschärfe. Weil alles ohne Cloud-Server direkt auf Ihrem Gerät läuft, bleiben private Aufnahmen und vertrauliche Gespräche zu 100 % bei Ihnen.',
    chooseVideoButton: 'Videodatei wählen',
    desktopAppButton: 'Mac- & Windows-App',
    supportedFormatsLine:
      'MP4 · MOV · MKV · WEBM · MP3 · WAV — Video hier ablegen · Kein Wasserzeichen',
    saveLocationLabel: 'Speicherort: {folder}',
    downloadsFolderLabel: 'Downloads-Ordner',
    chooseFolderButton: 'Ordner wählen',
    changeFolderButton: 'Ordner ändern',
    useDownloadsButton: 'Downloads nutzen',
    autoSaveCheckbox: 'Nach Abschluss automatisch speichern',
    changeVideoButton: 'Video wechseln',
    startOverAria: 'Mit einem anderen Video neu starten',
    compareSoundLabel: 'Ton vergleichen',
    previewLastPartLabel: 'Vorschau (Letzter Teil: {current} von {total})',
    cleanVoiceTab: 'Bereinigte Stimme',
    originalVideoTab: 'Originalvideo',
    steps: {
      readSound: '1. Ton lesen',
      removeMusic: '2. Musik raus',
      removeNoise: '2. Rauschen raus',
      saveVideo: '3. Video sichern',
      saveAudio: '3. Audio sichern',
    },
    settingsHeading: 'Einstellungen',
    privateOfflineTag: 'Privat · Offline',
    cleanupModeLabel: 'Reinigungsmodus & Stärke',
    presetRemoveMusic: 'Musik entfernen',
    presetNoiseWind: 'Rauschen & Wind',
    presetNaturalTone: 'Natürlicher Klang',
    presetRemoveMusicDesc:
      'Maximale Musikunterdrückung bei lauten Songs, Soundtracks und Beats hinter der Sprache.',
    presetNoiseWindDesc:
      'Gezielte Dämpfung für starken Wind, Mikrofon-Rumpeln, Lüfterbrummen und Raumrauschen.',
    presetNaturalToneDesc: 'Sanftere Bereinigung, die mehr Stimmwärme bewahrt.',
    presetCustomDesc: 'Benutzerdefinierte Filterwerte aus den erweiterten Optionen aktiv.',
    exportModeLabel: 'Export-Modus',
    exportModeCompleteVideo: 'Komplettes Video (1 Datei)',
    exportModeInParts: 'In Teilen (Schnell)',
    exportModeCompleteStreamingNote:
      'Bereinigt Audio in speicherschonenden Segmenten und exportiert ein komplettes Video ohne Bild-Neucodierung. Dauert länger als In Teilen (Schnell).',
    exportModeFallbackDefaultNote:
      'Komplettes Video (1 Datei) ist für diesen Clip nicht verfügbar; In Teilen (Schnell) speichert jedes Segment direkt auf die Festplatte.',
    partsNeededLabel: 'Benötigte Teile',
    partSingular: 'Teil',
    partPlural: 'Teile',
    whatToKeepLabel: 'Was erhalten bleibt',
    voiceOnlyOption: 'Nur Stimme',
    voiceWithEffectsOption: 'Stimme + Effekte',
    voiceOnlyDesc: 'Isoliert Dialoge sauber und blendet Hintergrundmusik und Rauschen aus.',
    voiceWithEffectsDesc:
      'Behält kurze Geräusche, Schritte und Cartoon-Effekte bei, während Musik stummgeschaltet wird.',
    startRemoveMusicVideo: 'Musik entfernen & Video sichern',
    startRemoveMusicAudio: 'Musik entfernen & Audio sichern',
    startRemoveNoiseVideo: 'Rauschen entfernen & Video sichern',
    startRemoveNoiseAudio: 'Rauschen entfernen & Audio sichern',
    startSplitParts: 'Teilen & {count} Teile speichern',
    startProcessAgain: 'Mit aktuellen Einstellungen erneut starten',
    processingMusic: 'Musik wird entfernt...',
    processingNoise: 'Rauschen & Wind werden entfernt...',
    cancelButton: 'Abbrechen',
    doneCleanVideo: 'Fertig — Bereinigtes Video bereit',
    doneCleanAudio: 'Fertig — Bereinigtes Audio bereit',
    downloadAgainVideo: 'Video erneut laden',
    downloadAgainLastPart: 'Letzten Teil erneut laden',
    clearFinishedFile: 'Fertige Datei leeren',
    saveVoiceOnlyWav: 'Nur Stimme sichern (WAV)',
    advancedOptionsToggle: 'Erweiterte Optionen & Protokoll',
    engineLabel: 'Audio-Engine',
    engineBuiltIn: 'Integriert (Schnell)',
    engineSpleeter: 'KI Starke Musik',
    engineSpleeterDesc:
      'Dual-Stem-Spleeter-KI für laute Songs und Soundtracks in Stereo. Läuft lokal auf Ihrem Gerät.',
    engineSpleeterCachedBadge: 'Offline gespeichert',
    engineSpleeterDownloadBadge: '~50 MB Einmal-Download',
    spleeterPostDenoiseCheckbox: 'Zusätzlich Hintergrundrauschen dämpfen (2-stufig)',
    engineCustomOnnx: 'Eigene KI (.onnx)',
    savedAiModels: 'Gespeicherte KI-Modelle',
    importOnnxButton: '+ .onnx-Datei importieren',
    sliderCenterVoice: 'Stimm-Isolation (Mitte)',
    sliderMusicBehindSpeech: 'Musik hinter Sprache',
    sliderVoiceClarity: 'Stimmklarheit-Fokus',
    sliderSilenceBetweenWords: 'Stille zwischen Wörtern',
    activityLogLabel: 'Aktivitätsprotokoll ({count})',
    slowOneShotPrompt:
      'Dauert es zu lange? Sie können längere Videos auch in Teilen verarbeiten – das ist schneller.',
    switchToInPartsButton: 'Zu „In Teilen (Schnell)“ wechseln',
    switchingToInPartsLabel: 'Wechsel zu Teilen...',
    mobileStripWorkingLabel: 'Video wird bereinigt…',
  },

  fr: {
    heroKicker: 'Zéro envoi cloud · 100 % local · Sûr pour vos vidéos privées',
    heroHeadlineStart: 'Retirer la musique de fond.',
    heroHeadlineAccent: 'Garder chaque voix nette.',
    heroSubheadline:
      'Supprimez la musique gênante de n’importe quelle vidéo tout en préservant une voix naturelle et la netteté d’image d’origine. Comme tout s’exécute localement sans serveur cloud, même vos vidéos familiales et échanges confidentiels restent 100 % sur votre appareil.',
    chooseVideoButton: 'Choisir une vidéo',
    desktopAppButton: 'App Mac & Windows (Anglais)',
    supportedFormatsLine:
      'MP4 · MOV · MKV · WEBM · MP3 · WAV — Déposez votre vidéo ici · Sans filigrane',
    saveLocationLabel: 'Emplacement : {folder}',
    downloadsFolderLabel: 'Dossier Téléchargements',
    chooseFolderButton: 'Choisir un dossier',
    changeFolderButton: 'Changer de dossier',
    useDownloadsButton: 'Utiliser Téléchargements',
    autoSaveCheckbox: 'Enregistrer automatiquement une fois terminé',
    changeVideoButton: 'Changer de vidéo',
    startOverAria: 'Recommencer avec une autre vidéo',
    compareSoundLabel: 'Comparer le son',
    previewLastPartLabel: 'Aperçu (Dernière partie : {current} sur {total})',
    cleanVoiceTab: 'Voix nette',
    originalVideoTab: 'Vidéo d’origine',
    steps: {
      readSound: '1. Lecture audio',
      removeMusic: '2. Retrait musique',
      removeNoise: '2. Retrait bruit',
      saveVideo: '3. Enregistrer vidéo',
      saveAudio: '3. Enregistrer audio',
    },
    settingsHeading: 'Paramètres',
    privateOfflineTag: 'Privé · Hors ligne',
    cleanupModeLabel: 'Mode & intensité du nettoyage',
    presetRemoveMusic: 'Retirer musique',
    presetNoiseWind: 'Bruit & vent',
    presetNaturalTone: 'Ton naturel',
    presetRemoveMusicDesc:
      'Suppression maximale des musiques fortes, bandes-son et rythmes sous la parole.',
    presetNoiseWindDesc:
      'Suivi resserré pour vent fort, grondements micro, souffle et bruit de pièce.',
    presetNaturalToneDesc: 'Nettoyage plus doux qui préserve toute la chaleur de la voix.',
    presetCustomDesc: 'Utilisation des filtres personnalisés des Options avancées.',
    exportModeLabel: 'Mode d’export',
    exportModeCompleteVideo: 'Vidéo complète (1 fichier)',
    exportModeInParts: 'En parties (Rapide)',
    exportModeCompleteStreamingNote:
      'Nettoie l’audio par segments économes en mémoire et exporte une vidéo complète sans ré-encodage image. Plus long que En parties (Rapide).',
    exportModeFallbackDefaultNote:
      'Vidéo complète (1 fichier) indisponible pour ce clip ; En parties (Rapide) enregistre chaque segment sur disque.',
    partsNeededLabel: 'Parties requises',
    partSingular: 'partie',
    partPlural: 'parties',
    whatToKeepLabel: 'Ce qu’il faut garder',
    voiceOnlyOption: 'Voix seule',
    voiceWithEffectsOption: 'Voix + effets',
    voiceOnlyDesc: 'Isole proprement les dialogues et coupe toute musique de fond et bruit ambiant.',
    voiceWithEffectsDesc:
      'Conserve les bruits courts, pas et effets de dessin animé tout en coupant la musique.',
    startRemoveMusicVideo: 'Retirer la musique & enregistrer',
    startRemoveMusicAudio: 'Retirer la musique & sauver audio',
    startRemoveNoiseVideo: 'Retirer le bruit & enregistrer',
    startRemoveNoiseAudio: 'Retirer le bruit & sauver audio',
    startSplitParts: 'Diviser & sauver {count} parties',
    startProcessAgain: 'Retraiter avec ces réglages',
    processingMusic: 'Suppression de la musique...',
    processingNoise: 'Suppression du bruit et du vent...',
    cancelButton: 'Annuler',
    doneCleanVideo: 'Terminé — Vidéo nette prête',
    doneCleanAudio: 'Terminé — Audio net prêt',
    downloadAgainVideo: 'Retélécharger la vidéo',
    downloadAgainLastPart: 'Retélécharger la dernière partie',
    clearFinishedFile: 'Effacer le fichier fini',
    saveVoiceOnlyWav: 'Sauver la voix seule (WAV)',
    advancedOptionsToggle: 'Options avancées & journal',
    engineLabel: 'Moteur de nettoyage audio',
    engineBuiltIn: 'Intégré (Rapide)',
    engineSpleeter: 'IA Musique forte',
    engineSpleeterDesc:
      'Séparation neuronale Spleeter à deux pistes pour chansons fortes en stéréo. Exécuté localement sur votre appareil.',
    engineSpleeterCachedBadge: 'En cache hors ligne',
    engineSpleeterDownloadBadge: 'Téléchargement unique ~50 Mo',
    spleeterPostDenoiseCheckbox: 'Réduire aussi le bruit de fond et le souffle (2 étapes)',
    engineCustomOnnx: 'IA personnalisée (.onnx)',
    savedAiModels: 'Modèles IA enregistrés',
    importOnnxButton: '+ Importer un fichier .onnx',
    sliderCenterVoice: 'Isolation voix centrale',
    sliderMusicBehindSpeech: 'Musique sous la parole',
    sliderVoiceClarity: 'Clarté vocale',
    sliderSilenceBetweenWords: 'Silence entre les mots',
    activityLogLabel: 'Journal d’activité ({count})',
    slowOneShotPrompt:
      'Trop long ? Vous pouvez aussi traiter les vidéos longues en parties, c’est plus rapide.',
    switchToInPartsButton: 'Passer à En parties (Rapide)',
    switchingToInPartsLabel: 'Passage en parties...',
    mobileStripWorkingLabel: 'Nettoyage en cours…',
  },

  ar: {
    heroKicker: 'صفر رفع للسحابة · 100% على جهازك · آمن للفيديوهات الخاصة',
    heroHeadlineStart: 'أزل الموسيقى الخلفية.',
    heroHeadlineAccent: 'وحافظ على وضوح كل صوت.',
    heroSubheadline:
      'انزع الموسيقى المشتتة من أي فيديو مع بقاء الكلام طبيعياً وجودة الصورة الأصلية كما هي. ولأن كل المعالجة تتم محلياً دون أي خوادم سحابية، تبقى فيديوهاتك العائلية ومحادثاتك السرية 100% على جهازك.',
    chooseVideoButton: 'اختر ملف فيديو',
    desktopAppButton: 'برنامج Mac و Windows (إنجليزي)',
    supportedFormatsLine:
      'MP4 · MOV · MKV · WEBM · MP3 · WAV — اسحب الفيديو وأفلته هنا · بدون علامة مائية',
    saveLocationLabel: 'مجلد الحفظ: {folder}',
    downloadsFolderLabel: 'مجلد التنزيلات',
    chooseFolderButton: 'اختر مجلداً',
    changeFolderButton: 'تغيير المجلد',
    useDownloadsButton: 'استخدام التنزيلات',
    autoSaveCheckbox: 'الحفظ تلقائياً عند الانتهاء',
    changeVideoButton: 'تغيير الفيديو',
    startOverAria: 'البدء من جديد بفيديو آخر',
    compareSoundLabel: 'مقارنة الصوت',
    previewLastPartLabel: 'معاينة (الجزء الأخير: {current} من {total})',
    cleanVoiceTab: 'صوت نقي',
    originalVideoTab: 'الفيديو الأصلي',
    steps: {
      readSound: '1. قراءة الصوت',
      removeMusic: '2. إزالة الموسيقى',
      removeNoise: '2. إزالة الضوضاء',
      saveVideo: '3. حفظ الفيديو',
      saveAudio: '3. حفظ الصوت',
    },
    settingsHeading: 'الإعدادات',
    privateOfflineTag: 'خاص · بدون إنترنت',
    cleanupModeLabel: 'وضع التنظيف والقوة',
    presetRemoveMusic: 'إزالة الموسيقى',
    presetNoiseWind: 'الضوضاء والرياح',
    presetNaturalTone: 'نبرة طبيعية',
    presetRemoveMusicDesc: 'أقصى عزل للموسيقى والأغاني والإيقاعات العالية خلف الكلام.',
    presetNoiseWindDesc: 'تتبع دقيق للرياح القوية وطنين الميكروفون وصوت المروحة وضجيج الغرفة.',
    presetNaturalToneDesc: 'تنظيف ألطف يحافظ على دفء الصوت الطبيعي.',
    presetCustomDesc: 'استخدام مستويات التصفية المخصصة من الخيارات المتقدمة.',
    exportModeLabel: 'وضع التصدير',
    exportModeCompleteVideo: 'فيديو كامل (ملف واحد)',
    exportModeInParts: 'على أجزاء (سريع)',
    exportModeCompleteStreamingNote:
      'ينظّف الصوت في مقاطع آمنة للذاكرة ويصدّر فيديو كاملاً بدون إعادة ترميز الصورة. يستغرق وقتاً أطول من التصدير على أجزاء.',
    exportModeFallbackDefaultNote:
      'وضع الفيديو الكامل (ملف واحد) غير متاح لهذا المقطع؛ وضع الأجزاء يحفظ كل جزء مباشرة على القرص.',
    partsNeededLabel: 'الأجزاء المطلوبة',
    partSingular: 'جزء',
    partPlural: 'أجزاء',
    whatToKeepLabel: 'ما الذي نحتفظ به',
    voiceOnlyOption: 'الصوت فقط',
    voiceWithEffectsOption: 'الصوت + المؤثرات',
    voiceOnlyDesc: 'يعزل الحوار بصفاء ويكتم جميع الموسيقى الخلفية وضوضاء الغرفة.',
    voiceWithEffectsDesc: 'يحافظ على خطوات الحركة والمؤثرات الصوتية القصيرة مع كتم الموسيقى.',
    startRemoveMusicVideo: 'إزالة الموسيقى وحفظ الفيديو',
    startRemoveMusicAudio: 'إزالة الموسيقى وحفظ الصوت',
    startRemoveNoiseVideo: 'إزالة الضوضاء وحفظ الفيديو',
    startRemoveNoiseAudio: 'إزالة الضوضاء وحفظ الصوت',
    startSplitParts: 'تقسيم وحفظ {count} أجزاء',
    startProcessAgain: 'إعادة المعالجة بالإعدادات الحالية',
    processingMusic: 'جارٍ إزالة الموسيقى...',
    processingNoise: 'جارٍ إزالة الضوضاء والرياح...',
    cancelButton: 'إلغاء',
    doneCleanVideo: 'تم — الفيديو الصافي جاهز',
    doneCleanAudio: 'تم — الصوت الصافي جاهز',
    downloadAgainVideo: 'تنزيل الفيديو مجدداً',
    downloadAgainLastPart: 'تنزيل الجزء الأخير مجدداً',
    clearFinishedFile: 'مسح الملف المنتهي',
    saveVoiceOnlyWav: 'حفظ الصوت فقط (WAV)',
    advancedOptionsToggle: 'خيارات متقدمة والسجل',
    engineLabel: 'محرك تنقية الصوت',
    engineBuiltIn: 'مدمج (سريع)',
    engineSpleeter: 'ذكاء اصطناعي للموسيقى القوية',
    engineSpleeterDesc:
      'فصل عصبي ثنائي المسار (Spleeter) للأغاني والموسيقى العالية باستيريو كامل محلياً على جهازك.',
    engineSpleeterCachedBadge: 'محفوظ للعمل بدون إنترنت',
    engineSpleeterDownloadBadge: 'تنزيل لمرة واحدة (~50 MB)',
    spleeterPostDenoiseCheckbox: 'تقليل الضوضاء الخلفية ووشيش الميكروفون أيضاً (مرحلتان)',
    engineCustomOnnx: 'نموذج AI مخصص (.onnx)',
    savedAiModels: 'النماذج المحفوظة',
    importOnnxButton: '+ استيراد ملف .onnx',
    sliderCenterVoice: 'عزل الصوت المركزي',
    sliderMusicBehindSpeech: 'الموسيقى خلف الكلام',
    sliderVoiceClarity: 'التركيز على وضوح الصوت',
    sliderSilenceBetweenWords: 'الصمت بين الكلمات',
    activityLogLabel: 'سجل النشاط ({count})',
    slowOneShotPrompt:
      'هل يستغرق وقتاً طويلاً؟ يمكنك أيضاً معالجة الفيديوهات الأطول على أجزاء، فذلك أسرع.',
    switchToInPartsButton: 'التبديل إلى الأجزاء (سريع)',
    switchingToInPartsLabel: 'جارٍ التبديل إلى الأجزاء...',
    mobileStripWorkingLabel: 'جارٍ تنقية الفيديو…',
  },

  ur: {
    heroKicker: 'کلاؤڈ پر صفر اپ لوڈ · 100% آلے پر · نجی ویڈیوز کے لیے محفوظ',
    heroHeadlineStart: 'پس منظر کی موسیقی ہٹائیں۔',
    heroHeadlineAccent: 'ہر آواز کو صاف رکھیں۔',
    heroSubheadline:
      'کسی بھی ویڈیو سے خلل ڈالنے والی موسیقی ہٹائیں، جبکہ قدرتی گفتگو اور اصل تصویری وضاحت برقرار رہے۔ چونکہ سب کچھ کلاؤڈ سرورز کے بغیر مقامی طور پر چلتا ہے، اس لیے نجی خاندانی کلپس اور رازدارانہ گفتگو بھی 100% آپ کے آلے پر رہتی ہے۔',
    chooseVideoButton: 'ویڈیو فائل منتخب کریں',
    desktopAppButton: 'Mac اور Windows ایپ (انگریزی)',
    supportedFormatsLine:
      'MP4 · MOV · MKV · WEBM · MP3 · WAV — اپنی ویڈیو یہاں کہیں بھی چھوڑ دیں · بغیر واٹر مارک',
    saveLocationLabel: 'محفوظ کرنے کا مقام: {folder}',
    downloadsFolderLabel: 'ڈاؤن لوڈز فولڈر',
    chooseFolderButton: 'فولڈر منتخب کریں',
    changeFolderButton: 'فولڈر تبدیل کریں',
    useDownloadsButton: 'ڈاؤن لوڈز استعمال کریں',
    autoSaveCheckbox: 'مکمل ہونے پر خودکار طور پر محفوظ کریں',
    changeVideoButton: 'ویڈیو تبدیل کریں',
    startOverAria: 'دوسری ویڈیو کے ساتھ دوبارہ شروع کریں',
    compareSoundLabel: 'آواز کا موازنہ کریں',
    previewLastPartLabel: 'پیش منظر (آخری حصہ: {current} از {total})',
    cleanVoiceTab: 'صاف آواز',
    originalVideoTab: 'اصل ویڈیو',
    steps: {
      readSound: '1۔ آواز پڑھنا',
      removeMusic: '2۔ موسیقی ہٹانا',
      removeNoise: '2۔ شور ہٹانا',
      saveVideo: '3۔ ویڈیو محفوظ کرنا',
      saveAudio: '3۔ آڈیو محفوظ کرنا',
    },
    settingsHeading: 'ترتیبات',
    privateOfflineTag: 'نجی · آف لائن',
    cleanupModeLabel: 'صفائی کا موڈ اور شدت',
    presetRemoveMusic: 'موسیقی ہٹائیں',
    presetNoiseWind: 'شور اور ہوا',
    presetNaturalTone: 'قدرتی لہجہ',
    presetRemoveMusicDesc: 'گفتگو کے پیچھے تیز گانوں، اسکورز اور بیٹس کے لیے زیادہ سے زیادہ موسیقی کی دبائی۔',
    presetNoiseWindDesc:
      'تیز ہوا، مائیک کی گڑگڑاہٹ، پنکھے کی بھنبھناہٹ اور کمرے کے شور کے لیے زیادہ سخت براڈ بینڈ ٹریکنگ۔',
    presetNaturalToneDesc: 'ہلکی صفائی جو آواز کی بھرپور گرمی کو برقرار رکھتی ہے۔',
    presetCustomDesc: 'ایڈوانسڈ آپشنز کی حسبِ ضرورت فلٹر سطحیں استعمال ہو رہی ہیں۔',
    exportModeLabel: 'ایکسپورٹ موڈ',
    exportModeCompleteVideo: 'مکمل ویڈیو (1 فائل)',
    exportModeInParts: 'حصوں میں (تیز)',
    exportModeCompleteStreamingNote:
      'آڈیو کو میموری کے لیے محفوظ حصوں میں صاف کرتا ہے اور تصویر کو دوبارہ انکوڈ کیے بغیر ایک مکمل ویڈیو ایکسپورٹ کرتا ہے۔ حصوں میں (تیز) سے زیادہ وقت لیتا ہے۔',
    exportModeFallbackDefaultNote:
      'اس کلپ کے لیے مکمل ویڈیو (1 فائل) دستیاب نہیں؛ حصوں میں (تیز) ہر حصہ براہِ راست ڈسک پر محفوظ کرتا ہے۔',
    partsNeededLabel: 'مطلوبہ حصے',
    partSingular: 'حصہ',
    partPlural: 'حصے',
    whatToKeepLabel: 'کیا رکھنا ہے',
    voiceOnlyOption: 'صرف آواز',
    voiceWithEffectsOption: 'آواز + صوتی اثرات',
    voiceOnlyDesc: 'مکالمے کو صاف الگ کرتا ہے اور تمام پس منظر کی موسیقی اور کمرے کے شور کو خاموش کر دیتا ہے۔',
    voiceWithEffectsDesc:
      'مختصر Foley، قدموں کی آواز اور کارٹون اثرات رکھتا ہے جبکہ پس منظر کی موسیقی خاموش کرتا ہے۔',
    startRemoveMusicVideo: 'موسیقی ہٹائیں اور ویڈیو محفوظ کریں',
    startRemoveMusicAudio: 'موسیقی ہٹائیں اور آڈیو محفوظ کریں',
    startRemoveNoiseVideo: 'شور ہٹائیں اور ویڈیو محفوظ کریں',
    startRemoveNoiseAudio: 'شور ہٹائیں اور آڈیو محفوظ کریں',
    startSplitParts: 'تقسیم کریں اور {count} حصے محفوظ کریں',
    startProcessAgain: 'موجودہ ترتیبات کے ساتھ دوبارہ پروسیس کریں',
    processingMusic: 'موسیقی ہٹائی جا رہی ہے...',
    processingNoise: 'شور اور ہوا ہٹائی جا رہی ہے...',
    cancelButton: 'منسوخ کریں',
    doneCleanVideo: 'مکمل — صاف ویڈیو تیار ہے',
    doneCleanAudio: 'مکمل — صاف آڈیو تیار ہے',
    downloadAgainVideo: 'ویڈیو دوبارہ ڈاؤن لوڈ کریں',
    downloadAgainLastPart: 'آخری حصہ دوبارہ ڈاؤن لوڈ کریں',
    clearFinishedFile: 'مکمل فائل صاف کریں',
    saveVoiceOnlyWav: 'صرف آواز محفوظ کریں (WAV)',
    advancedOptionsToggle: 'ایڈوانسڈ آپشنز اور لاگ',
    engineLabel: 'آڈیو صفائی انجن',
    engineBuiltIn: 'بلٹ اِن (تیز)',
    engineSpleeter: 'AI تیز موسیقی',
    engineSpleeterDesc:
      'تیز گانوں اور بیک گراؤنڈ اسکورز کے لیے دو اسٹیم Spleeter نیورل علیحدگی، مکمل طور پر آپ کے آلے پر۔',
    engineSpleeterCachedBadge: 'آف لائن محفوظ شدہ',
    engineSpleeterDownloadBadge: 'ایک بار ڈاؤن لوڈ (~50 MB)',
    spleeterPostDenoiseCheckbox: 'پس منظر کا شور اور مائیک کی سرسراہٹ بھی کم کریں (2 مراحل)',
    engineCustomOnnx: 'حسبِ ضرورت AI (.onnx)',
    savedAiModels: 'محفوظ شدہ AI ماڈلز',
    importOnnxButton: '+ .onnx فائل درآمد کریں',
    sliderCenterVoice: 'مرکزی آواز کی علیحدگی',
    sliderMusicBehindSpeech: 'گفتگو کے پیچھے موسیقی',
    sliderVoiceClarity: 'آواز کی وضاحت پر توجہ',
    sliderSilenceBetweenWords: 'الفاظ کے درمیان خاموشی',
    activityLogLabel: 'سرگرمی لاگ ({count})',
    slowOneShotPrompt:
      'زیادہ وقت لگ رہا ہے؟ آپ طویل ویڈیوز کو حصوں میں بھی پروسیس کر سکتے ہیں، جو زیادہ تیز ہے۔',
    switchToInPartsButton: 'حصوں میں (تیز) پر منتقل کریں',
    switchingToInPartsLabel: 'حصوں میں منتقل ہو رہا ہے...',
    mobileStripWorkingLabel: 'ویڈیو صاف ہو رہی ہے…',
  },

  fa: {
    heroKicker: 'صفر آپلود ابری · ۱۰۰٪ روی دستگاه · امن برای ویدیوهای خصوصی',
    heroHeadlineStart: 'حذف موسیقی پس‌زمینه.',
    heroHeadlineAccent: 'هر صدا را شفاف نگه دارید.',
    heroSubheadline:
      'موسیقی مزاحم را از هر ویدیو حذف کنید، در حالی که گفتار طبیعی و وضوح تصویر اصلی دست‌نخورده می‌ماند. چون همه‌چیز بدون سرور ابری و به‌صورت محلی اجرا می‌شود، حتی کلیپ‌های خصوصی خانوادگی و گفتگوهای محرمانه ۱۰۰٪ روی دستگاه شما می‌مانند.',
    chooseVideoButton: 'انتخاب فایل ویدیو',
    desktopAppButton: 'برنامه Mac و Windows (انگلیسی)',
    supportedFormatsLine:
      'MP4 · MOV · MKV · WEBM · MP3 · WAV — ویدیوی خود را هر جای این صفحه رها کنید · بدون واترمارک',
    saveLocationLabel: 'محل ذخیره: {folder}',
    downloadsFolderLabel: 'پوشه دانلودها',
    chooseFolderButton: 'انتخاب پوشه',
    changeFolderButton: 'تغییر پوشه',
    useDownloadsButton: 'استفاده از دانلودها',
    autoSaveCheckbox: 'ذخیره خودکار پس از پایان',
    changeVideoButton: 'تغییر ویدیو',
    startOverAria: 'شروع دوباره با ویدیوی دیگر',
    compareSoundLabel: 'مقایسه صدا',
    previewLastPartLabel: 'پیش‌نمایش (بخش آخر: {current} از {total})',
    cleanVoiceTab: 'صدای پاک',
    originalVideoTab: 'ویدیوی اصلی',
    steps: {
      readSound: '۱. خواندن صدا',
      removeMusic: '۲. حذف موسیقی',
      removeNoise: '۲. حذف نویز',
      saveVideo: '۳. ذخیره ویدیو',
      saveAudio: '۳. ذخیره صدا',
    },
    settingsHeading: 'تنظیمات',
    privateOfflineTag: 'خصوصی · آفلاین',
    cleanupModeLabel: 'حالت و شدت پاک‌سازی',
    presetRemoveMusic: 'حذف موسیقی',
    presetNoiseWind: 'نویز و باد',
    presetNaturalTone: 'لحن طبیعی',
    presetRemoveMusicDesc: 'بیشترین سرکوب موسیقی برای آهنگ‌های بلند، موسیقی متن و ضرب‌آهنگ‌های پشت گفتار.',
    presetNoiseWindDesc:
      'ردیابی پهن‌باند دقیق‌تر برای باد شدید، وزوز میکروفون، صدای پنکه و نویز اتاق.',
    presetNaturalToneDesc: 'پاک‌سازی ملایم‌تر که گرمای کامل صدا را حفظ می‌کند.',
    presetCustomDesc: 'در حال استفاده از سطوح فیلتر سفارشی از گزینه‌های پیشرفته.',
    exportModeLabel: 'حالت خروجی',
    exportModeCompleteVideo: 'ویدیوی کامل (۱ فایل)',
    exportModeInParts: 'در بخش‌ها (سریع)',
    exportModeCompleteStreamingNote:
      'صدا را در بخش‌های ایمن از نظر حافظه پاک‌سازی می‌کند و یک ویدیوی کامل را بدون کدگذاری مجدد تصویر خروجی می‌دهد. زمان بیشتری نسبت به «در بخش‌ها (سریع)» می‌برد.',
    exportModeFallbackDefaultNote:
      'ویدیوی کامل (۱ فایل) برای این کلیپ در دسترس نیست؛ «در بخش‌ها (سریع)» هر بخش را مستقیم روی دیسک ذخیره می‌کند.',
    partsNeededLabel: 'بخش‌های موردنیاز',
    partSingular: 'بخش',
    partPlural: 'بخش',
    whatToKeepLabel: 'چه چیزی حفظ شود',
    voiceOnlyOption: 'فقط صدا',
    voiceWithEffectsOption: 'صدا + جلوه‌های صوتی',
    voiceOnlyDesc: 'دیالوگ را تمیز جدا می‌کند و تمام موسیقی پس‌زمینه و نویز اتاق را بی‌صدا می‌کند.',
    voiceWithEffectsDesc:
      'فولی‌های کوتاه، صدای قدم‌ها و جلوه‌های کارتونی را نگه می‌دارد و موسیقی پس‌زمینه را بی‌صدا می‌کند.',
    startRemoveMusicVideo: 'حذف موسیقی و ذخیره ویدیو',
    startRemoveMusicAudio: 'حذف موسیقی و ذخیره صدا',
    startRemoveNoiseVideo: 'حذف نویز و ذخیره ویدیو',
    startRemoveNoiseAudio: 'حذف نویز و ذخیره صدا',
    startSplitParts: 'تقسیم و ذخیره {count} بخش',
    startProcessAgain: 'پردازش دوباره با تنظیمات فعلی',
    processingMusic: 'در حال حذف موسیقی...',
    processingNoise: 'در حال حذف نویز و باد...',
    cancelButton: 'لغو',
    doneCleanVideo: 'انجام شد — ویدیوی پاک آماده است',
    doneCleanAudio: 'انجام شد — صدای پاک آماده است',
    downloadAgainVideo: 'دانلود دوباره ویدیو',
    downloadAgainLastPart: 'دانلود دوباره بخش آخر',
    clearFinishedFile: 'پاک کردن فایل تمام‌شده',
    saveVoiceOnlyWav: 'ذخیره فقط صدا (WAV)',
    advancedOptionsToggle: 'گزینه‌های پیشرفته و گزارش',
    engineLabel: 'موتور پاک‌سازی صدا',
    engineBuiltIn: 'داخلی (سریع)',
    engineSpleeter: 'هوش مصنوعی موسیقی بلند',
    engineSpleeterDesc:
      'جداسازی عصبی دوکاناله Spleeter برای آهنگ‌ها و موسیقی‌های بلند به‌صورت استریو روی دستگاه شما.',
    engineSpleeterCachedBadge: 'ذخیره‌شده برای حالت آفلاین',
    engineSpleeterDownloadBadge: 'دانلود یک‌باره (~50 MB)',
    spleeterPostDenoiseCheckbox: 'کاهش هم‌زمان نویز پس‌زمینه و صدای میکروفون (۲ مرحله‌ای)',
    engineCustomOnnx: 'هوش مصنوعی سفارشی (.onnx)',
    savedAiModels: 'مدل‌های هوش مصنوعی ذخیره‌شده',
    importOnnxButton: '+ وارد کردن فایل .onnx',
    sliderCenterVoice: 'جداسازی صدای مرکزی',
    sliderMusicBehindSpeech: 'موسیقی پشت گفتار',
    sliderVoiceClarity: 'تمرکز بر وضوح صدا',
    sliderSilenceBetweenWords: 'سکوت بین کلمات',
    activityLogLabel: 'گزارش فعالیت ({count})',
    slowOneShotPrompt:
      'خیلی طول کشید؟ می‌توانید ویدیوهای طولانی‌تر را در بخش‌ها پردازش کنید که سریع‌تر است.',
    switchToInPartsButton: 'تغییر به بخش‌ها (سریع)',
    switchingToInPartsLabel: 'در حال تغییر به بخش‌ها...',
    mobileStripWorkingLabel: 'در حال پاک‌سازی ویدیو…',
  },

  bn: {
    heroKicker: 'ক্লাউডে শূন্য আপলোড · ১০০% ডিভাইসে · ব্যক্তিগত ভিডিওর জন্য নিরাপদ',
    heroHeadlineStart: 'ব্যাকগ্রাউন্ড মিউজিক সরান।',
    heroHeadlineAccent: 'প্রতিটি কণ্ঠ রাখুন স্পষ্ট।',
    heroSubheadline:
      'যেকোনো ভিডিও থেকে বিরক্তিকর মিউজিক সরান, স্বাভাবিক কথা ও মূল ছবির স্বচ্ছতা অক্ষুণ্ন রেখে। যেহেতু সবকিছু ক্লাউড সার্ভার ছাড়াই লোকালি চলে, তাই ব্যক্তিগত পারিবারিক ক্লিপ ও গোপনীয় কথোপকথনও ১০০% আপনার ডিভাইসেই থাকে।',
    chooseVideoButton: 'ভিডিও ফাইল বেছে নিন',
    desktopAppButton: 'Mac ও Windows অ্যাপ (ইংরেজি)',
    supportedFormatsLine:
      'MP4 · MOV · MKV · WEBM · MP3 · WAV — আপনার ভিডিও এখানে যেকোনো জায়গায় ছেড়ে দিন · ওয়াটারমার্ক নেই',
    saveLocationLabel: 'সংরক্ষণের স্থান: {folder}',
    downloadsFolderLabel: 'ডাউনলোড ফোল্ডার',
    chooseFolderButton: 'ফোল্ডার বেছে নিন',
    changeFolderButton: 'ফোল্ডার পরিবর্তন করুন',
    useDownloadsButton: 'ডাউনলোড ব্যবহার করুন',
    autoSaveCheckbox: 'শেষ হলে স্বয়ংক্রিয়ভাবে সংরক্ষণ করুন',
    changeVideoButton: 'ভিডিও পরিবর্তন করুন',
    startOverAria: 'অন্য ভিডিও দিয়ে নতুন করে শুরু করুন',
    compareSoundLabel: 'শব্দ তুলনা করুন',
    previewLastPartLabel: 'প্রিভিউ (শেষ অংশ: {total}-এর মধ্যে {current})',
    cleanVoiceTab: 'পরিষ্কার কণ্ঠ',
    originalVideoTab: 'মূল ভিডিও',
    steps: {
      readSound: '১. শব্দ পড়া',
      removeMusic: '২. মিউজিক সরানো',
      removeNoise: '২. নয়েজ সরানো',
      saveVideo: '৩. ভিডিও সংরক্ষণ',
      saveAudio: '৩. অডিও সংরক্ষণ',
    },
    settingsHeading: 'সেটিংস',
    privateOfflineTag: 'ব্যক্তিগত · অফলাইন',
    cleanupModeLabel: 'ক্লিনআপ মোড ও শক্তি',
    presetRemoveMusic: 'মিউজিক সরান',
    presetNoiseWind: 'নয়েজ ও বাতাস',
    presetNaturalTone: 'স্বাভাবিক সুর',
    presetRemoveMusicDesc: 'কথার পেছনের জোরালো গান, স্কোর ও বিটের জন্য সর্বোচ্চ মিউজিক দমন।',
    presetNoiseWindDesc:
      'তীব্র বাতাস, মাইক্রোফোনের গুমগুম, ফ্যানের গুঞ্জন এবং ঘরের নয়েজের জন্য আরও কঠোর ব্রডব্যান্ড ট্র্যাকিং।',
    presetNaturalToneDesc: 'কণ্ঠের পূর্ণ উষ্ণতা বজায় রাখে এমন হালকা ক্লিনআপ।',
    presetCustomDesc: 'উন্নত বিকল্প থেকে কাস্টম ফিল্টার লেভেল ব্যবহার করা হচ্ছে।',
    exportModeLabel: 'এক্সপোর্ট মোড',
    exportModeCompleteVideo: 'সম্পূর্ণ ভিডিও (১টি ফাইল)',
    exportModeInParts: 'অংশ অনুযায়ী (দ্রুত)',
    exportModeCompleteStreamingNote:
      'মেমরি-নিরাপদ সেগমেন্টে অডিও পরিষ্কার করে এবং ছবি পুনরায় এনকোড না করে একটি সম্পূর্ণ ভিডিও এক্সপোর্ট করে। অংশ অনুযায়ী (দ্রুত)-এর চেয়ে বেশি সময় নেয়।',
    exportModeFallbackDefaultNote:
      'এই ক্লিপের জন্য সম্পূর্ণ ভিডিও (১টি ফাইল) উপলব্ধ নয়; অংশ অনুযায়ী (দ্রুত) প্রতিটি সেগমেন্ট সরাসরি ডিস্কে সংরক্ষণ করে।',
    partsNeededLabel: 'প্রয়োজনীয় অংশ',
    partSingular: 'অংশ',
    partPlural: 'অংশ',
    whatToKeepLabel: 'কী রাখবেন',
    voiceOnlyOption: 'শুধু কণ্ঠ',
    voiceWithEffectsOption: 'কণ্ঠ + সাউন্ড ইফেক্ট',
    voiceOnlyDesc: 'সংলাপ পরিষ্কারভাবে আলাদা করে এবং সব ব্যাকগ্রাউন্ড মিউজিক ও ঘরের নয়েজ নিঃশব্দ করে।',
    voiceWithEffectsDesc:
      'ব্যাকগ্রাউন্ড মিউজিক নিঃশব্দ করে ছোট Foley, পায়ের শব্দ ও কার্টুন ইফেক্ট রাখে।',
    startRemoveMusicVideo: 'মিউজিক সরান ও ভিডিও সংরক্ষণ করুন',
    startRemoveMusicAudio: 'মিউজিক সরান ও অডিও সংরক্ষণ করুন',
    startRemoveNoiseVideo: 'নয়েজ সরান ও ভিডিও সংরক্ষণ করুন',
    startRemoveNoiseAudio: 'নয়েজ সরান ও অডিও সংরক্ষণ করুন',
    startSplitParts: 'ভাগ করুন ও {count}টি অংশ সংরক্ষণ করুন',
    startProcessAgain: 'বর্তমান সেটিংসে আবার প্রসেস করুন',
    processingMusic: 'মিউজিক সরানো হচ্ছে...',
    processingNoise: 'নয়েজ ও বাতাস সরানো হচ্ছে...',
    cancelButton: 'বাতিল',
    doneCleanVideo: 'সম্পন্ন — পরিষ্কার ভিডিও প্রস্তুত',
    doneCleanAudio: 'সম্পন্ন — পরিষ্কার অডিও প্রস্তুত',
    downloadAgainVideo: 'ভিডিও আবার ডাউনলোড করুন',
    downloadAgainLastPart: 'শেষ অংশ আবার ডাউনলোড করুন',
    clearFinishedFile: 'সম্পন্ন ফাইল মুছুন',
    saveVoiceOnlyWav: 'শুধু কণ্ঠ সংরক্ষণ করুন (WAV)',
    advancedOptionsToggle: 'উন্নত বিকল্প ও লগ',
    engineLabel: 'অডিও ক্লিনিং ইঞ্জিন',
    engineBuiltIn: 'বিল্ট-ইন (দ্রুত)',
    engineSpleeter: 'AI ভারী মিউজিক',
    engineSpleeterDesc:
      'জোরালো গান ও ব্যাকগ্রাউন্ড স্কোর স্টেরিওতে আলাদা করতে ডুয়াল-স্টেম Spleeter নিউরাল ইঞ্জিন, আপনার ডিভাইসেই চলে।',
    engineSpleeterCachedBadge: 'অফলাইনে ক্যাশ করা আছে',
    engineSpleeterDownloadBadge: 'একবার ডাউনলোড (~50 MB)',
    spleeterPostDenoiseCheckbox: 'ব্যাকগ্রাউন্ড নয়েজ ও মাইকের হিস শব্দও কমান (২-ধাপ)',
    engineCustomOnnx: 'কাস্টম AI (.onnx)',
    savedAiModels: 'সংরক্ষিত AI মডেল',
    importOnnxButton: '+ .onnx ফাইল ইমপোর্ট করুন',
    sliderCenterVoice: 'কেন্দ্রীয় কণ্ঠ আলাদা করা',
    sliderMusicBehindSpeech: 'কথার পেছনের মিউজিক',
    sliderVoiceClarity: 'কণ্ঠের স্পষ্টতায় মনোযোগ',
    sliderSilenceBetweenWords: 'শব্দের মাঝের নীরবতা',
    activityLogLabel: 'অ্যাক্টিভিটি লগ ({count})',
    slowOneShotPrompt:
      'বেশি সময় লাগছে? আপনি চাইলে বড় ভিডিও অংশ অনুযায়ী প্রসেস করতে পারেন, যা আরও দ্রুত হয়।',
    switchToInPartsButton: 'অংশ অনুযায়ী (দ্রুত) মোডে যান',
    switchingToInPartsLabel: 'অংশ মোডে নেওয়া হচ্ছে...',
    mobileStripWorkingLabel: 'ভিডিও পরিষ্কার হচ্ছে…',
  },

  ms: {
    heroKicker: 'Sifar Muat Naik Awan · 100% pada Peranti · Selamat untuk Video Peribadi',
    heroHeadlineStart: 'Buang Muzik Latar.',
    heroHeadlineAccent: 'Kekalkan Setiap Suara Jelas.',
    heroSubheadline:
      'Keluarkan muzik yang mengganggu daripada mana-mana video sambil memastikan pertuturan semula jadi dan ketajaman gambar asal tidak terjejas. Oleh sebab semuanya berjalan secara setempat tanpa pelayan awan, malah klip keluarga peribadi dan perbualan sulit kekal 100% pada peranti anda.',
    chooseVideoButton: 'Pilih Fail Video',
    desktopAppButton: 'Aplikasi Mac & Windows',
    supportedFormatsLine:
      'MP4 · MOV · MKV · WEBM · MP3 · WAV — Lepaskan video anda di mana-mana sahaja di sini · Tanpa tera air',
    saveLocationLabel: 'Lokasi Simpan: {folder}',
    downloadsFolderLabel: 'Folder Muat Turun',
    chooseFolderButton: 'Pilih Folder',
    changeFolderButton: 'Tukar Folder',
    useDownloadsButton: 'Guna Muat Turun',
    autoSaveCheckbox: 'Simpan secara automatik apabila selesai',
    changeVideoButton: 'Tukar Video',
    startOverAria: 'Mulakan semula dengan video lain',
    compareSoundLabel: 'Bandingkan Bunyi',
    previewLastPartLabel: 'Pratonton (Bahagian Terakhir: {current} daripada {total})',
    cleanVoiceTab: 'Suara Bersih',
    originalVideoTab: 'Video Asal',
    steps: {
      readSound: '1. Baca Bunyi',
      removeMusic: '2. Buang Muzik',
      removeNoise: '2. Buang Hingar',
      saveVideo: '3. Simpan Video',
      saveAudio: '3. Simpan Audio',
    },
    settingsHeading: 'Tetapan',
    privateOfflineTag: 'Peribadi · Luar Talian',
    cleanupModeLabel: 'Mod & Kekuatan Pembersihan',
    presetRemoveMusic: 'Buang Muzik',
    presetNoiseWind: 'Hingar & Angin',
    presetNaturalTone: 'Nada Semula Jadi',
    presetRemoveMusicDesc:
      'Penindasan muzik maksimum untuk lagu kuat, runut bunyi, dan rentak di sebalik pertuturan.',
    presetNoiseWindDesc:
      'Penjejakan jalur lebar yang lebih ketat untuk angin kencang, dengung mikrofon, bunyi kipas, dan hingar bilik.',
    presetNaturalToneDesc: 'Pembersihan yang lebih ringan yang mengekalkan kehangatan suara yang lebih penuh.',
    presetCustomDesc: 'Menggunakan tahap penapis tersuai daripada Pilihan Lanjutan.',
    exportModeLabel: 'Mod Eksport',
    exportModeCompleteVideo: 'Video Lengkap (1 Fail)',
    exportModeInParts: 'Mengikut Bahagian (Pantas)',
    exportModeCompleteStreamingNote:
      'Membersihkan audio dalam segmen selamat memori dan mengeksport satu video lengkap tanpa mengekod semula gambar. Mengambil masa lebih lama daripada Mengikut Bahagian (Pantas).',
    exportModeFallbackDefaultNote:
      'Video Lengkap (1 Fail) tidak tersedia untuk klip ini; Mengikut Bahagian (Pantas) menyimpan setiap segmen terus ke cakera.',
    partsNeededLabel: 'Bahagian Diperlukan',
    partSingular: 'bahagian',
    partPlural: 'bahagian',
    whatToKeepLabel: 'Apa yang Dikekalkan',
    voiceOnlyOption: 'Suara sahaja',
    voiceWithEffectsOption: 'Suara + kesan bunyi',
    voiceOnlyDesc:
      'Mengasingkan dialog dengan bersih dan membisukan semua muzik latar serta hingar bilik.',
    voiceWithEffectsDesc:
      'Mengekalkan Foley ringkas, bunyi tapak kaki, dan kesan kartun sambil membisukan muzik latar.',
    startRemoveMusicVideo: 'Buang Muzik & Simpan Video',
    startRemoveMusicAudio: 'Buang Muzik & Simpan Audio',
    startRemoveNoiseVideo: 'Buang Hingar & Simpan Video',
    startRemoveNoiseAudio: 'Buang Hingar & Simpan Audio',
    startSplitParts: 'Pecah & Simpan {count} Bahagian',
    startProcessAgain: 'Proses Semula dengan Tetapan Semasa',
    processingMusic: 'Membuang Muzik...',
    processingNoise: 'Membuang Hingar & Angin...',
    cancelButton: 'Batal',
    doneCleanVideo: 'Selesai — Video bersih sedia',
    doneCleanAudio: 'Selesai — Audio bersih sedia',
    downloadAgainVideo: 'Muat Turun Video Semula',
    downloadAgainLastPart: 'Muat Turun Bahagian Akhir Semula',
    clearFinishedFile: 'Kosongkan Fail yang Siap',
    saveVoiceOnlyWav: 'Simpan Suara Sahaja (WAV)',
    advancedOptionsToggle: 'Pilihan Lanjutan & Log',
    engineLabel: 'Enjin Pembersihan Audio',
    engineBuiltIn: 'Terbina dalam (Pantas)',
    engineSpleeter: 'AI Muzik Kuat',
    engineSpleeterDesc:
      'Pemisahan neural Spleeter dwi-stem untuk lagu dan muzik latar yang kuat dalam stereo pada peranti anda.',
    engineSpleeterCachedBadge: 'Disimpan luar talian',
    engineSpleeterDownloadBadge: 'Muat turun sekali (~50 MB)',
    spleeterPostDenoiseCheckbox: 'Kurangkan juga hingar latar & desiran mikrofon (2-peringkat)',
    engineCustomOnnx: 'AI Tersuai (.onnx)',
    savedAiModels: 'Model AI Tersimpan',
    importOnnxButton: '+ Import fail .onnx',
    sliderCenterVoice: 'Pengasingan Suara Tengah',
    sliderMusicBehindSpeech: 'Muzik di Sebalik Pertuturan',
    sliderVoiceClarity: 'Fokus Kejelasan Suara',
    sliderSilenceBetweenWords: 'Senyap Antara Perkataan',
    activityLogLabel: 'Log Aktiviti ({count})',
    slowOneShotPrompt:
      'Mengambil masa terlalu lama? Anda juga boleh memproses video lebih panjang mengikut bahagian, yang lebih pantas.',
    switchToInPartsButton: 'Tukar ke Mengikut Bahagian (Pantas)',
    switchingToInPartsLabel: 'Menukar ke Bahagian...',
    mobileStripWorkingLabel: 'Membersihkan video…',
  },

  id: {
    heroKicker: 'Nol Unggahan Cloud · 100% di Perangkat · Aman untuk Video Pribadi',
    heroHeadlineStart: 'Hapus Musik Latar.',
    heroHeadlineAccent: 'Pertahankan Setiap Suara Jernih.',
    heroSubheadline:
      'Singkirkan musik pengganggu dari video apa pun sambil menjaga ucapan alami dan ketajaman gambar asli tetap utuh. Karena semuanya berjalan lokal tanpa server cloud, bahkan klip keluarga pribadi dan percakapan rahasia tetap 100% di perangkat Anda.',
    chooseVideoButton: 'Pilih File Video',
    desktopAppButton: 'Aplikasi Mac & Windows',
    supportedFormatsLine:
      'MP4 · MOV · MKV · WEBM · MP3 · WAV — Jatuhkan video Anda di mana saja di sini · Tanpa watermark',
    saveLocationLabel: 'Lokasi Simpan: {folder}',
    downloadsFolderLabel: 'Folder Unduhan',
    chooseFolderButton: 'Pilih Folder',
    changeFolderButton: 'Ganti Folder',
    useDownloadsButton: 'Gunakan Unduhan',
    autoSaveCheckbox: 'Simpan otomatis setelah selesai',
    changeVideoButton: 'Ganti Video',
    startOverAria: 'Mulai lagi dengan video lain',
    compareSoundLabel: 'Bandingkan Suara',
    previewLastPartLabel: 'Pratinjau (Bagian Terakhir: {current} dari {total})',
    cleanVoiceTab: 'Suara Bersih',
    originalVideoTab: 'Video Asli',
    steps: {
      readSound: '1. Baca Suara',
      removeMusic: '2. Hapus Musik',
      removeNoise: '2. Hapus Derau',
      saveVideo: '3. Simpan Video',
      saveAudio: '3. Simpan Audio',
    },
    settingsHeading: 'Pengaturan',
    privateOfflineTag: 'Pribadi · Offline',
    cleanupModeLabel: 'Mode & Kekuatan Pembersihan',
    presetRemoveMusic: 'Hapus Musik',
    presetNoiseWind: 'Derau & Angin',
    presetNaturalTone: 'Nada Alami',
    presetRemoveMusicDesc:
      'Penekanan musik maksimum untuk lagu keras, musik latar, dan ketukan di balik ucapan.',
    presetNoiseWindDesc:
      'Pelacakan pita lebar yang lebih ketat untuk angin kencang, dengung mikrofon, suara kipas, dan derau ruangan.',
    presetNaturalToneDesc: 'Pembersihan lebih ringan yang menjaga kehangatan suara tetap penuh.',
    presetCustomDesc: 'Menggunakan level filter kustom dari Opsi Lanjutan.',
    exportModeLabel: 'Mode Ekspor',
    exportModeCompleteVideo: 'Video Lengkap (1 File)',
    exportModeInParts: 'Per Bagian (Cepat)',
    exportModeCompleteStreamingNote:
      'Membersihkan audio dalam segmen yang aman bagi memori dan mengekspor satu video lengkap tanpa mengenkode ulang gambar. Lebih lama daripada Per Bagian (Cepat).',
    exportModeFallbackDefaultNote:
      'Video Lengkap (1 File) tidak tersedia untuk klip ini; Per Bagian (Cepat) menyimpan setiap segmen langsung ke disk.',
    partsNeededLabel: 'Bagian yang Dibutuhkan',
    partSingular: 'bagian',
    partPlural: 'bagian',
    whatToKeepLabel: 'Yang Dipertahankan',
    voiceOnlyOption: 'Hanya suara',
    voiceWithEffectsOption: 'Suara + efek suara',
    voiceOnlyDesc:
      'Mengisolasi dialog dengan bersih dan membisukan semua musik latar serta derau ruangan.',
    voiceWithEffectsDesc:
      'Mempertahankan Foley singkat, langkah kaki, dan efek kartun sambil membisukan musik latar.',
    startRemoveMusicVideo: 'Hapus Musik & Simpan Video',
    startRemoveMusicAudio: 'Hapus Musik & Simpan Audio',
    startRemoveNoiseVideo: 'Hapus Derau & Simpan Video',
    startRemoveNoiseAudio: 'Hapus Derau & Simpan Audio',
    startSplitParts: 'Pisah & Simpan {count} Bagian',
    startProcessAgain: 'Proses Ulang dengan Pengaturan Saat Ini',
    processingMusic: 'Menghapus Musik...',
    processingNoise: 'Menghapus Derau & Angin...',
    cancelButton: 'Batal',
    doneCleanVideo: 'Selesai — Video bersih siap',
    doneCleanAudio: 'Selesai — Audio bersih siap',
    downloadAgainVideo: 'Unduh Video Lagi',
    downloadAgainLastPart: 'Unduh Bagian Terakhir Lagi',
    clearFinishedFile: 'Hapus File yang Selesai',
    saveVoiceOnlyWav: 'Simpan Suara Saja (WAV)',
    advancedOptionsToggle: 'Opsi Lanjutan & Log',
    engineLabel: 'Mesin Pembersih Audio',
    engineBuiltIn: 'Bawaan (Cepat)',
    engineSpleeter: 'AI Musik Keras',
    engineSpleeterDesc:
      'Pemisahan neural Spleeter dua-stem untuk lagu dan musik latar keras dalam stereo langsung di perangkat Anda.',
    engineSpleeterCachedBadge: 'Tersimpan offline',
    engineSpleeterDownloadBadge: 'Unduhan sekali (~50 MB)',
    spleeterPostDenoiseCheckbox: 'Kurangi juga derau latar & desis mikrofon (2 tahap)',
    engineCustomOnnx: 'AI Kustom (.onnx)',
    savedAiModels: 'Model AI Tersimpan',
    importOnnxButton: '+ Impor file .onnx',
    sliderCenterVoice: 'Isolasi Suara Tengah',
    sliderMusicBehindSpeech: 'Musik di Balik Ucapan',
    sliderVoiceClarity: 'Fokus Kejernihan Suara',
    sliderSilenceBetweenWords: 'Hening Antar Kata',
    activityLogLabel: 'Log Aktivitas ({count})',
    slowOneShotPrompt:
      'Terlalu lama? Anda juga bisa memproses video yang lebih panjang per bagian agar jauh lebih cepat.',
    switchToInPartsButton: 'Beralih ke Per Bagian (Cepat)',
    switchingToInPartsLabel: 'Beralih ke Per Bagian...',
    mobileStripWorkingLabel: 'Membersihkan video…',
  },

  tr: {
    heroKicker: 'Sıfır Bulut Yüklemesi · %100 Cihaz Üzerinde · Özel Videolar İçin Güvenli',
    heroHeadlineStart: 'Arka Plan Müziğini Kaldırın.',
    heroHeadlineAccent: 'Her Sesi Net Tutun.',
    heroSubheadline:
      'Dikkat dağıtan müziği herhangi bir videodan çıkarın; doğal konuşma ve özgün görüntü netliği bozulmadan kalsın. Her şey yerel olarak, hiçbir bulut sunucusu olmadan çalıştığı için özel aile klipleri ve gizli konuşmalar bile %100 cihazınızda kalır.',
    chooseVideoButton: 'Video Dosyası Seç',
    desktopAppButton: 'Mac ve Windows Uygulaması',
    supportedFormatsLine:
      'MP4 · MOV · MKV · WEBM · MP3 · WAV — Videonuzu buraya bırakın · Filigran yok',
    saveLocationLabel: 'Kayıt Konumu: {folder}',
    downloadsFolderLabel: 'İndirilenler klasörü',
    chooseFolderButton: 'Klasör Seç',
    changeFolderButton: 'Klasörü Değiştir',
    useDownloadsButton: "İndirilenler'i Kullan",
    autoSaveCheckbox: 'Bittiğinde otomatik kaydet',
    changeVideoButton: 'Videoyu Değiştir',
    startOverAria: 'Başka bir videoyla baştan başla',
    compareSoundLabel: 'Sesi Karşılaştır',
    previewLastPartLabel: 'Önizleme (Son Parça: {current} / {total})',
    cleanVoiceTab: 'Temiz Ses',
    originalVideoTab: 'Orijinal Video',
    steps: {
      readSound: '1. Sesi Oku',
      removeMusic: '2. Müziği Kaldır',
      removeNoise: '2. Gürültüyü Kaldır',
      saveVideo: '3. Videoyu Kaydet',
      saveAudio: '3. Sesi Kaydet',
    },
    settingsHeading: 'Ayarlar',
    privateOfflineTag: 'Özel · Çevrimdışı',
    cleanupModeLabel: 'Temizleme Modu ve Gücü',
    presetRemoveMusic: 'Müziği Kaldır',
    presetNoiseWind: 'Gürültü ve Rüzgâr',
    presetNaturalTone: 'Doğal Ton',
    presetRemoveMusicDesc:
      'Konuşmanın arkasındaki yüksek sesli şarkılar, film müzikleri ve ritimler için azami müzik bastırma.',
    presetNoiseWindDesc:
      'Esen rüzgâr, mikrofon uğultusu, fan sesi ve oda gürültüsü için daha sıkı geniş bant takibi.',
    presetNaturalToneDesc: 'Sesin tam sıcaklığını koruyan daha hafif temizleme.',
    presetCustomDesc: "Gelişmiş Seçenekler'deki özel filtre düzeyleri kullanılıyor.",
    exportModeLabel: 'Dışa Aktarma Modu',
    exportModeCompleteVideo: 'Tam Video (1 Dosya)',
    exportModeInParts: 'Parçalar Halinde (Hızlı)',
    exportModeCompleteStreamingNote:
      'Sesi bellek açısından güvenli bölümlerde temizler ve görüntüyü yeniden kodlamadan tek bir tam video dışa aktarır. Parçalar Halinde (Hızlı) seçeneğinden daha uzun sürer.',
    exportModeFallbackDefaultNote:
      'Bu klip için Tam Video (1 Dosya) kullanılamıyor; Parçalar Halinde (Hızlı) her bölümü doğrudan diske kaydeder.',
    partsNeededLabel: 'Gereken Parça',
    partSingular: 'parça',
    partPlural: 'parça',
    whatToKeepLabel: 'Neler Korunsun',
    voiceOnlyOption: 'Yalnızca ses',
    voiceWithEffectsOption: 'Ses + ses efektleri',
    voiceOnlyDesc:
      'Diyalogları temiz biçimde ayırır; tüm arka plan müziğini ve oda gürültüsünü susturur.',
    voiceWithEffectsDesc:
      'Kısa Foley, ayak sesleri ve çizgi film efektlerini korurken arka plan müziğini kapatır.',
    startRemoveMusicVideo: 'Müziği Kaldır ve Videoyu Kaydet',
    startRemoveMusicAudio: 'Müziği Kaldır ve Sesi Kaydet',
    startRemoveNoiseVideo: 'Gürültüyü Kaldır ve Videoyu Kaydet',
    startRemoveNoiseAudio: 'Gürültüyü Kaldır ve Sesi Kaydet',
    startSplitParts: 'Böl ve {count} Parçayı Kaydet',
    startProcessAgain: 'Mevcut Ayarlarla Yeniden İşle',
    processingMusic: 'Müzik Kaldırılıyor...',
    processingNoise: 'Gürültü ve Rüzgâr Kaldırılıyor...',
    cancelButton: 'İptal',
    doneCleanVideo: 'Bitti — Temiz video hazır',
    doneCleanAudio: 'Bitti — Temiz ses hazır',
    downloadAgainVideo: 'Videoyu Yeniden İndir',
    downloadAgainLastPart: 'Son Parçayı Yeniden İndir',
    clearFinishedFile: 'Biten Dosyayı Temizle',
    saveVoiceOnlyWav: 'Yalnızca Sesi Kaydet (WAV)',
    advancedOptionsToggle: 'Gelişmiş Seçenekler ve Günlük',
    engineLabel: 'Ses Temizleme Motoru',
    engineBuiltIn: 'Yerleşik (Hızlı)',
    engineSpleeter: 'YZ Yoğun Müzik',
    engineSpleeterDesc:
      'Yüksek sesli şarkılar ve film müzikleri için cihazınızda stereo çalışan çift kanallı Spleeter yapay zekâ ayırma motoru.',
    engineSpleeterCachedBadge: 'Çevrimdışı önbellekte',
    engineSpleeterDownloadBadge: 'Tek seferlik indirme (~50 MB)',
    spleeterPostDenoiseCheckbox: 'Arka plan gürültüsünü ve mikrofon tıslamasını da azalt (2 aşamalı)',
    engineCustomOnnx: 'Özel Yapay Zekâ (.onnx)',
    savedAiModels: 'Kayıtlı Yapay Zekâ Modelleri',
    importOnnxButton: '+ .onnx dosyası içe aktar',
    sliderCenterVoice: 'Merkez Ses Ayırma',
    sliderMusicBehindSpeech: 'Konuşmanın Arkasındaki Müzik',
    sliderVoiceClarity: 'Ses Netliği Odağı',
    sliderSilenceBetweenWords: 'Kelimeler Arası Sessizlik',
    activityLogLabel: 'Etkinlik Günlüğü ({count})',
    slowOneShotPrompt:
      'Çok mu uzun sürüyor? Uzun videoları daha hızlı olan Parçalar Halinde moduyla da işleyebilirsiniz.',
    switchToInPartsButton: 'Parçalar Halinde (Hızlı) Moduna Geç',
    switchingToInPartsLabel: 'Parçalara geçiliyor...',
    mobileStripWorkingLabel: 'Video temizleniyor…',
  },
};
