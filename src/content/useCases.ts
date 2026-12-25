/**
 * Route definitions and concentrated, research-backed use-case pages for keep-voice.com.
 * Concentrated into 6 high-intent customer segments guided by Semrush, Google Autocomplete,
 * and community voice-of-customer research. All illustrations are bespoke and faceless.
 */

import {
  LEGAL_PAGE_IDS,
  LEGAL_PAGE_PATHS,
  type LegalPageId,
} from './legalPages';

export type UseCaseId =
  | 'religious-education'
  | 'families'
  | 'accessibility'
  | 'creators'
  | 'education'
  | 'language-transcription';

export type PriorityPageId =
  | 'keep-voice'
  | 'mac'
  | 'windows'
  | 'voice-cleanup'
  | 'ar'
  | 'de'
  | 'de-noise'
  | 'fr'
  | 'ur'
  | 'fa'
  | 'bn'
  | 'ms'
  | 'id'
  | 'tr';

export type AppRouteId =
  | 'studio'
  | 'support'
  | 'extension'
  | UseCaseId
  | PriorityPageId
  | LegalPageId;

export interface UseCaseMetric {
  value: string;
  label: string;
}

export interface UseCasePillar {
  number: string;
  title: string;
  description: string;
  outcome: string;
}

export interface UseCaseFaq {
  question: string;
  answer: string;
}

export interface UseCasePageContent {
  id: UseCaseId;
  path: string;
  navLabel: string;
  kicker: string;
  pageTitle: string;
  headline: string;
  subheadline: string;
  illustrationSrc: string;
  illustrationAlt: string;
  cardSummary: string;
  metrics: UseCaseMetric[];
  pillars: [UseCasePillar, UseCasePillar, UseCasePillar];
  workflowSteps: [string, string, string];
  licenseHighlight: {
    planName: string;
    summary: string;
    bullets: string[];
  };
  faqs: UseCaseFaq[];
}

export const USE_CASE_ORDER: UseCaseId[] = [
  'religious-education',
  'families',
  'accessibility',
  'creators',
  'education',
  'language-transcription',
];

export const PRIORITY_PAGE_IDS: PriorityPageId[] = [
  'keep-voice',
  'mac',
  'windows',
  'voice-cleanup',
  'ar',
  'de',
  'de-noise',
  'fr',
  'ur',
  'fa',
  'bn',
  'ms',
  'id',
  'tr',
];

export function isUseCaseId(route: AppRouteId): route is UseCaseId {
  return (USE_CASE_ORDER as string[]).includes(route);
}

export function isPriorityPageId(route: AppRouteId): route is PriorityPageId {
  return (PRIORITY_PAGE_IDS as string[]).includes(route);
}

export function isLegalPageId(route: AppRouteId): route is LegalPageId {
  return (LEGAL_PAGE_IDS as string[]).includes(route);
}

export const USE_CASE_PAGES: Record<UseCaseId, UseCasePageContent> = {
  'religious-education': {
    id: 'religious-education',
    path: '/for/islamic-studies',
    navLabel: 'Religious Education',
    kicker: 'Islamic Studies, Study Circles & Faith Homeschooling',
    pageTitle: 'Music-Free Videos for Islamic Studies & Homeschool — keep-voice.com',
    headline: 'Beneficial videos, without the background music.',
    subheadline:
      'Make lectures, documentaries, and children’s educational videos music-free while keeping every spoken word natural. Runs privately on your own computer—nothing is ever uploaded.',
    illustrationSrc: '/illustrations/usecase_religious_edu.jpg',
    illustrationAlt:
      'Minimalist illustration of a peaceful study space with geometric arches, warm lanterns, an open book on a wooden stand, a desk microphone, and musical notes dissolving into a calm spoken voice wave.',
    cardSummary:
      'Clean lectures, youth programs, and private study circle recordings offline.',
    metrics: [
      { value: '0 Uploads', label: 'Private recordings never leave your device' },
      { value: 'Natural Voice', label: 'Smooth speech flow with zero robotic cuts' },
      { value: 'Free & Open', label: '100% free in browser & on desktop (GPL-3.0-or-later)' },
    ],
    pillars: [
      {
        number: '01.',
        title: 'Keep Valuable Knowledge, Leave the Music Behind',
        description:
          'So many well-made science explainers, history documentaries, and children’s stories have background tracks that force families and teachers to skip them. Now you can keep the lesson and remove the music.',
        outcome: 'Clear narration and original picture sharpness stay completely intact.',
      },
      {
        number: '02.',
        title: 'Private by Design for Community & Study Circles',
        description:
          'Sisters-only workshops, youth mentoring talks, and weekend madrasah recordings should never be uploaded to third-party servers. Everything runs locally on your own Mac or Windows device.',
        outcome: 'Works even with Wi-Fi turned off once loaded—no account required.',
      },
      {
        number: '03.',
        title: 'Build a Music-Free Family or Academy Library Fast',
        description:
          'Clean short clips right inside your browser for free, or drop an entire folder of talks and series into the lightweight desktop app to clean them sequentially with automatic numbering.',
        outcome: 'Saves neat copies to your folder without ever altering the originals.',
      },
    ],
    workflowSteps: [
      'Choose a lecture, documentary, or educational clip from your computer.',
      'Let keep-voice.com remove the music locally while keeping the speaker’s natural tone.',
      'Watch the finished MP4 right away—picture untouched, voice clear and synced.',
    ],
    licenseHighlight: {
      planName: 'Free Open-Source Desktop App for Families & Study Groups',
      summary:
        'Download the unrestricted Mac or Windows desktop app for free—no license keys, no 15-second trial caps, and no per-seat limits for weekend schools or study circles.',
      bullets: [
        'Works 100% offline in classrooms, community centers, and at home',
        'Preserves calm cadence during pauses, recitations, and spoken reminders',
        'Install on as many family or school computers as you need (GPL-3.0-or-later)',
      ],
    },
    faqs: [
      {
        question: 'Can I remove music from a lecture or cartoon and keep the speaker’s voice?',
        answer:
          'Yes. keep-voice.com isolates human speech and returns your finished video ready to watch, with the original picture untouched.',
      },
      {
        question: 'Are our private study circle or family videos uploaded anywhere?',
        answer:
          'Never. Both the browser studio and the Mac/Windows desktop app process everything on your own device with zero uploads and no sign-up.',
      },
      {
        question: 'Will voices sound robotic or chopped between words?',
        answer:
          'No. The vocal cleaner uses gentle transitions so soft syllables and pauses stay smooth and natural—and you can test it on your own clip in seconds.',
      },
      {
        question: 'Can I clean a whole series of episodes or lectures at once?',
        answer:
          'Yes. The Mac and Windows desktop app lets you drop a whole folder into a queue and saves numbered clean videos back-to-back.',
      },
    ],
  },

  families: {
    id: 'families',
    path: '/for/families',
    navLabel: 'Families & Kids',
    kicker: 'Parents & Homeschooling · Calm Screen Time',
    pageTitle: 'Remove Music from Cartoons & Kids Videos — keep-voice.com',
    headline: 'Calmer screen time, same favourite stories.',
    subheadline:
      'Keep the voices, laughter, and story while taking out loud, overstimulating background music from children’s cartoons, bedtime stories, and homeschool videos—privately at home.',
    illustrationSrc: '/illustrations/usecase_families.jpg',
    illustrationAlt:
      'Minimalist illustration of a warm home study table with a reading lamp, stacked storybooks, headphones, a tablet showing a landscape scene, and scattered music notes smoothing into a calm blue voice wave.',
    cardSummary:
      'Turn loud cartoons, kids stories, and family clips into calm, voice-clear videos.',
    metrics: [
      { value: 'Calm Audio', label: 'Removes busy soundtracks behind dialogue' },
      { value: 'Stays Home', label: 'Family videos never touch the cloud' },
      { value: 'Original Video', label: 'Returns a ready-to-play MP4, no re-editing' },
    ],
    pillars: [
      {
        number: '01.',
        title: 'Keep the Story Without Nonstop Background Beats',
        description:
          'Many wonderful children’s cartoons and nature shows layer fast, upbeat music over every scene. Stripping the music turns chaotic screen time into calm, easy-to-follow storytelling.',
        outcome: 'Characters’ voices stay natural and lip-synced from start to finish.',
      },
      {
        number: '02.',
        title: 'Rescue Home Videos & Phone “Memories” Clips',
        description:
          'Have an iPhone Memories video or old family recording with unwanted music layered over precious voices? Bring back the voices privately on your own laptop.',
        outcome: 'Your original home video is never modified or overwritten.',
      },
      {
        number: '03.',
        title: 'Clean a Whole Season in One Quiet Afternoon',
        description:
          'Start free in your browser for short episodes, or drop a whole playlist folder into the Mac or Windows app and let Balanced mode clean them smoothly while you do other work.',
        outcome: 'Automatic 01_, 02_ file naming keeps episodes neatly sorted.',
      },
    ],
    workflowSteps: [
      'Pick a cartoon episode, story video, or home clip right from your device.',
      'Watch the smooth minute countdown while music is removed locally.',
      'Compare Original vs. Clean Voice and play the finished calm MP4 right away.',
    ],
    licenseHighlight: {
      planName: '100% Free & Open-Source Family Desktop App',
      summary:
        'No monthly subscriptions, no per-minute limits, and no license keys. Clean long cartoons, family archives, and batch folders freely on Mac or Windows.',
      bullets: [
        'Completely free under GPL-3.0-or-later — supported by optional Ko-fi tips',
        'Unrestricted long-video and folder batch exports out of the box',
        'Includes a calm Wave Catcher mini-game while browser clips finish',
      ],
    },
    faqs: [
      {
        question: 'Does it work on cartoons and dubbed kids shows?',
        answer:
          'Yes. Spoken dialogue and narration come through clearly while background instruments and loud loops are pulled away.',
      },
      {
        question: 'Will characters’ voices stay matched to their lip movements?',
        answer:
          'Yes. Audio stays frame-locked to the original video so voices never drift out of sync, even on hour-long episodes.',
      },
      {
        question: 'Can I remove music from an iPhone Memories or home video?',
        answer:
          'Yes. Export the video to your computer, drop it into keep-voice.com, and save a clean copy with the voices intact—nothing leaves your device.',
      },
    ],
  },

  accessibility: {
    id: 'accessibility',
    path: '/for/hearing-and-focus',
    navLabel: 'Hearing & Focus',
    kicker: 'Hearing Aids, Seniors, ADHD & Sensory Comfort',
    pageTitle: 'Hear Speech Clearly — Remove Background Music from Videos | keep-voice.com',
    headline: 'When the music drowns out the words.',
    subheadline:
      'Remove competing background scores from documentaries, lectures, and family videos so hearing-aid users, seniors, and viewers with ADHD or sensory sensitivity can follow every sentence comfortably.',
    illustrationSrc: '/illustrations/usecase_accessibility.jpg',
    illustrationAlt:
      'Minimalist illustration of matte headphones, a small desk display showing clean abstract subtitle bars, and a glowing sky-blue voice waveform emerging as amber musical notes dissolve.',
    cardSummary:
      'Reduce sensory overload and make dialogue effortless for hearing-aid and ADHD viewers.',
    metrics: [
      { value: 'Clear Speech', label: 'Lifts dialogue out from under loud scores' },
      { value: 'Sensory Calm', label: 'Removes distracting upbeat loops' },
      { value: 'No Account', label: 'Simple one-click browser or desktop workflow' },
    ],
    pillars: [
      {
        number: '01.',
        title: 'Built for Hearing Loss, Hearing Aids & Older Viewers',
        description:
          'Modern documentaries and shows often mix music nearly as loud as speech—making beloved programs exhausting to hear for grandparents or anyone wearing hearing aids.',
        outcome: 'Leaves clear, centered speech that is effortless to understand at normal volume.',
      },
      {
        number: '02.',
        title: 'Stop Background Music from Breaking Focus (ADHD & Autism)',
        description:
          'Upbeat background loops underneath tutorials or university lectures can make it nearly impossible to process spoken information. Removing the score restores calm focus immediately.',
        outcome: 'Works on video files you already own—no waiting on captions alone.',
      },
      {
        number: '03.',
        title: 'Ready for Caregivers & University Accessibility Teams',
        description:
          'Clean individual clips free in the browser, or equip a caregiver laptop or campus accessibility office with the Mac & Windows app to batch-clean an entire course in minutes.',
        outcome: 'Local processing avoids uploading sensitive recordings to third-party servers.',
      },
    ],
    workflowSteps: [
      'Drop a lecture, documentary, or training video onto keep-voice.com.',
      'Keep Maximum Music Removal selected and start cleaning offline.',
      'Watch or share the calm, speech-focused MP4 with clear dialogue throughout.',
    ],
    licenseHighlight: {
      planName: 'Free Accessibility Tool for Individuals & Campuses',
      summary:
        'Free in the browser and free on Mac & Windows—equip any caregiver laptop or university accessibility desk with unrestricted offline batch cleaning.',
      bullets: [
        'Pairs cleanly with automatic subtitles—fewer caption errors after music is gone',
        'Batch queue cleans a full semester of lectures in sequence with neat numbering',
        'Free and open source (GPL-3.0-or-later) with zero procurement hoops',
      ],
    },
    faqs: [
      {
        question: 'Can this help a parent or grandparent with hearing aids enjoy documentaries again?',
        answer:
          'Yes. Background music is the single biggest reason dialogue becomes hard to decode through hearing aids. Taking the music out lets the narrator’s voice stand clearly on its own.',
      },
      {
        question: 'I have ADHD and background music in lectures makes it impossible to concentrate. Is it free?',
        answer:
          'Yes. Both the browser studio and the offline Mac & Windows desktop app are 100% free and open source with no sign-up, no license keys, and no watermarks.',
      },
      {
        question: 'Does removing background music also make automatic captions more accurate?',
        answer:
          'Yes. Giving captioning and transcription tools a clean voice track eliminates competing instruments that normally cause garbled words.',
      },
    ],
  },

  creators: {
    id: 'creators',
    path: '/for/creators',
    navLabel: 'Creators & Events',
    kicker: 'Video Editors, Podcasters, Wedding & Event Archives',
    pageTitle: 'Remove Music from Video, Keep Voice & 4K Quality — keep-voice.com',
    headline: 'Replace the soundtrack. Keep the voice and 4K sharpness.',
    subheadline:
      'Strip café music, hall PA tracks, or copyright-flagged stock beds from interviews, client footage, and event speeches locally—without uploading gigabytes or paying monthly credits.',
    illustrationSrc: '/illustrations/usecase_creators.jpg',
    illustrationAlt:
      'Minimalist illustration of an audio-video editing desk with a broadcast microphone, studio speakers, and a widescreen monitor showing a clean isolated voice waveform.',
    cardSummary:
      'Strip venue or licensed music from interviews, event speeches, and 4K footage locally.',
    metrics: [
      { value: '4K Untouched', label: 'Video frames copied directly—never re-compressed' },
      { value: 'MP4 + WAV', label: 'Get finished video plus isolated voice WAV' },
      { value: 'Free & Open', label: 'No monthly subscriptions or per-minute credit burn' },
    ],
    pillars: [
      {
        number: '01.',
        title: 'Clean Client, Café & Event Speech Footage in Minutes',
        description:
          'Venue music during wedding speeches, graduations, or café interviews often ruins edits or triggers copyright claims. Pull the music out locally so you can re-score cleanly or publish safely.',
        outcome: 'Export a ready-to-drop MP4 or clean WAV straight into CapCut, Premiere, or DaVinci.',
      },
      {
        number: '02.',
        title: 'Your 4K Footage Stays 4K—Zero Watermarks, Zero Caps',
        description:
          'Unlike upload sites that cap files at 500 MB, downscale free exports to 720p, or watermark your frame, keep-voice.com copies your original video stream directly and only replaces the sound.',
        outcome: 'Preserves color grading, frame rate, and crispness on multi-gigabyte camera files.',
      },
      {
        number: '03.',
        title: 'Batch Whole Shoot Folders Overnight or at Max Power',
        description:
          'Drop 20 ceremony or interview clips into the Mac & Windows desktop app, enable optional 01_, 02_ order numbering, and switch between Balanced or Max Power CPU speed.',
        outcome: 'Free open-source desktop app replaces per-minute SaaS credit burn forever.',
      },
    ],
    workflowSteps: [
      'Drop one interview clip or an entire event folder directly from your local drive.',
      'Choose Maximum Removal or Keep Natural Tone and pick Balanced or Max Power speed.',
      'Save full-resolution MP4s or standalone voice-only WAV tracks ready for your timeline.',
    ],
    licenseHighlight: {
      planName: 'Free Open-Source Creator Desktop App',
      summary:
        'Stop paying $14.99–$35/month or losing unused minute credits. Run unrestricted local batch processing on Mac and Windows for free under GPL-3.0-or-later.',
      bullets: [
        'Handles multi-gigabyte 4K MOV and MP4 camera files directly off disk',
        'No cloud upload waits—works on airplanes, sets, or client networks',
        'No license keys, no trials, and optional Ko-fi support if it saves you hours',
      ],
    },
    faqs: [
      {
        question: 'Does it re-encode or blur my 4K footage?',
        answer:
          'No. Standard browser mode and the Desktop App copy the original video picture stream untouched and only swap the audio track.',
      },
      {
        question: 'Can I use the cleaned audio in CapCut, Premiere Pro, or DaVinci Resolve?',
        answer:
          'Yes. You get both a ready-to-use MP4 video and a standalone voice-only WAV file you can drop straight onto any editing timeline.',
      },
      {
        question: 'Will removing background music help avoid copyright claims on event videos?',
        answer:
          'Removing recognizable venue or background music before sharing reduces accidental Content ID matches on speeches, graduations, and recaps.',
      },
    ],
  },

  education: {
    id: 'education',
    path: '/for/teachers',
    navLabel: 'Education',
    kicker: 'Schools, Teachers & Course Creators · Zero Uploads',
    pageTitle: 'Remove Music from Lesson Videos — Clearer Learning | keep-voice.com',
    headline: 'Lesson videos your whole class can follow.',
    subheadline:
      'Turn distracting educational clips into calm, speech-clear lessons right on your school laptop. No accounts, no student files uploaded, and crisp slides preserved.',
    illustrationSrc: '/illustrations/usecase_education.jpg',
    illustrationAlt:
      'Minimalist illustration of a classroom desk with textbooks, an open notebook, headphones, and a laptop showing a clean speech waveform as background music notes fade away.',
    cardSummary:
      'Prepare focused classroom clips and student-safe recordings offline on school laptops.',
    metrics: [
      { value: '0 KB Uploaded', label: 'No media files uploaded to cloud servers (check school IT rules)' },
      { value: 'No Install', label: 'Works right in browser on locked school laptops' },
      { value: 'Crisp Slides', label: 'Original video resolution kept sharp' },
    ],
    pillars: [
      {
        number: '01.',
        title: 'Make Every Spoken Explanation Clear in Noisy Classrooms',
        description:
          'Background music layered under science or history clips competes with classroom speakers and makes comprehension much harder for younger students and non-native speakers.',
        outcome: 'Leaves clear teacher narration without distorting charts or on-screen text.',
      },
      {
        number: '02.',
        title: 'School-IT & Privacy Friendly Without Accounts',
        description:
          'The browser tool runs directly on the device with zero sign-up and zero media uploads—so student presentations and classroom recordings stay inside your local environment.',
        outcome: 'Even works offline once opened in the browser.',
      },
      {
        number: '03.',
        title: 'Batch a Full Term of Lectures on Mac or Windows',
        description:
          'Need to prepare 30–60 minute recorded lectures or an entire curriculum folder? Use the lightweight desktop app to clean full videos without splitting and auto-number each lesson.',
        outcome: 'Free and open source (GPL-3.0-or-later) for any teacher or school computer.',
      },
    ],
    workflowSteps: [
      'Open keep-voice.com on your classroom laptop and pick a lesson video.',
      'Remove the background soundtrack locally with a live minute estimate.',
      'Save the clean MP4 straight into your lesson folder—ready for class or your LMS.',
    ],
    licenseHighlight: {
      planName: 'Free Open-Source Software for Teachers & Schools',
      summary:
        'Free in the browser for quick classroom clips, and free on Mac & Windows for unrestricted batch lecture cleaning across your entire department.',
      bullets: [
        'Zero seat limits, zero license keys, and zero procurement friction',
        'No student logins, no analytics trackers, and no cloud media retention',
        'Processes 60–90 minute recorded lectures in one piece at original sharpness',
      ],
    },
    faqs: [
      {
        question: 'Can I use it on a school laptop where I cannot install software?',
        answer:
          'Yes. The browser studio runs completely inside Chrome, Edge, or Safari with nothing to install and no account required.',
      },
      {
        question: 'Will text on presentation slides stay sharp?',
        answer:
          'Yes. keep-voice.com keeps your original video frames untouched and only replaces the audio track.',
      },
      {
        question: 'Can multiple teachers install the desktop app across a school?',
        answer:
          'Yes. Keep Voice is free and open source under GPL-3.0-or-later, so teachers and school IT teams can install the Mac or Windows app on as many computers as needed with no seat keys.',
      },
    ],
  },

  'language-transcription': {
    id: 'language-transcription',
    path: '/for/study-and-transcription',
    navLabel: 'Study & Transcripts',
    kicker: 'Language Learners, Flashcards, Subtitles & Research Interviews',
    pageTitle: 'Clean Audio for Language Study, Subtitles & Transcription — keep-voice.com',
    headline: 'Cleaner words in, better study and transcripts out.',
    subheadline:
      'Strip background music from anime scenes, foreign dramas, and confidential research interviews locally—hear every syllable for flashcards and stop transcription tools from hallucinating on music.',
    illustrationSrc: '/illustrations/usecase_transcription.jpg',
    illustrationAlt:
      'Minimalist illustration of a field voice recorder, archival notebook with fountain pen, and laptop displaying abstract transcript lines and a glowing sky-blue voice waveform.',
    cardSummary:
      'Isolate crisp native speech for flashcards, shadowing, subtitles, and private interviews.',
    metrics: [
      { value: 'No 8 GB Setup', label: 'Zero command-line installs or heavy Python packs' },
      { value: 'Exact Timing', label: 'Zero timecode drift for synced subtitles' },
      { value: 'Local Only', label: 'Interview audio is processed locally without cloud uploads' },
    ],
    pillars: [
      {
        number: '01.',
        title: 'Hear Every Syllable for Shadowing & Flashcard Decks',
        description:
          'Mining dialogue from native shows, news, or anime for Anki flashcards is frustrating when dramatic music drowns out endings. Export crisp, music-free voice clips in batches.',
        outcome: 'Preserves subtle pronunciation and natural cadence without metallic harshness.',
      },
      {
        number: '02.',
        title: 'Stop Subtitles & Transcription Tools from Hallucinating',
        description:
          'Automatic transcribers frequently skip lines or insert gibberish when music plays under speech. Cleaning the music out first produces dramatically cleaner transcripts and captions.',
        outcome: 'Exact sample timing keeps every subtitle timestamp perfectly aligned.',
      },
      {
        number: '03.',
        title: 'Private Offline Batches Without Command-Line Bloat',
        description:
          'Skip complex 8 GB command-line installs and process sensitive interviews locally without uploading them to cloud converters (verify NDA or IRB requirements with your institution). Drop a whole folder into the lightweight desktop app and clean locally.',
        outcome: 'Optional 01_, 02_ numbering keeps study decks and interview archives organized.',
      },
    ],
    workflowSteps: [
      'Drop one study clip or an entire folder of recorded interviews into keep-voice.com.',
      'Choose Keep Natural Tone for subtle pronunciation or Maximum Removal for loud scores.',
      'Save clean MP4s or standalone voice-only WAV tracks for flashcards or transcription.',
    ],
    licenseHighlight: {
      planName: 'Free Open-Source Desktop App for Learners & Researchers',
      summary:
        'Clean short clips free in your browser, or run unrestricted multi-file desktop batches with automatic numbering and zero fees under GPL-3.0-or-later.',
      bullets: [
        'Tiny desktop install—no gigabyte model downloads or terminal commands',
        'Sample-accurate timing keeps subtitles and transcripts aligned to the frame',
        'Works on air-gapped research laptops with zero internet connection',
      ],
    },
    faqs: [
      {
        question: 'Will removing background music actually improve automatic transcription and subtitles?',
        answer:
          'Yes. Speech-to-text tools struggle when background instruments overlap with spoken frequencies. Removing music first cuts missed words and false lyrics.',
      },
      {
        question: 'Can I batch dozens of short clips for language flashcards at once?',
        answer:
          'Yes. Drag an entire folder of clips onto the Mac or Windows desktop app and it will clean them sequentially with your chosen naming pattern.',
      },
      {
        question: 'Is my research or journalist interview uploaded anywhere?',
        answer:
          'Never. All audio processing happens 100% locally on your own computer with zero network calls and zero telemetry.',
      },
    ],
  },
};

export const PRIORITY_PAGE_PATHS: Record<PriorityPageId, string> = {
  'keep-voice': '/remove-music-keep-voice',
  mac: '/mac',
  windows: '/windows',
  'voice-cleanup': '/voice-cleanup',
  ar: '/ar',
  de: '/de',
  'de-noise': '/de/hintergrundgeraeusche-entfernen',
  fr: '/fr',
  ur: '/ur',
  fa: '/fa',
  bn: '/bn',
  ms: '/ms',
  id: '/id',
  tr: '/tr',
};

export function resolveRouteFromLocation(pathname: string, hash = ''): AppRouteId {
  const cleanHash = hash.replace(/^#\/?/, '').trim().toLowerCase();
  const cleanPath = pathname.replace(/^\/+|\/+$/g, '').trim().toLowerCase();
  const candidate = cleanHash || cleanPath;

  // Priority SEO & localized hubs
  if (
    candidate === 'remove-music-keep-voice' ||
    candidate === 'keep-voice' ||
    candidate === 'remove-background-music-from-video'
  ) {
    return 'keep-voice';
  }
  if (candidate === 'mac' || candidate === 'macos' || candidate === 'download-mac') {
    return 'mac';
  }
  if (candidate === 'windows' || candidate === 'win' || candidate === 'download-windows') {
    return 'windows';
  }
  if (
    candidate === 'extension' ||
    candidate === 'browser-extension' ||
    candidate === 'chrome-extension' ||
    candidate === 'firefox-extension' ||
    candidate === 'keep-voice-live'
  ) {
    return 'extension';
  }
  if (
    candidate === 'voice-cleanup' ||
    candidate === 'noise-removal' ||
    candidate === 'remove-background-noise' ||
    candidate === 'voice-enhancer'
  ) {
    return 'voice-cleanup';
  }
  if (
    candidate === 'support' ||
    candidate === 'donate' ||
    candidate === 'ko-fi' ||
    candidate === 'pricing' ||
    candidate === 'preise' ||
    candidate === 'de/preise' ||
    candidate === 'tarifs' ||
    candidate === 'fr/tarifs' ||
    candidate === 'refund' ||
    candidate === 'refund-policy' ||
    candidate === 'widerruf' ||
    candidate === 'de/widerruf'
  ) {
    return 'support';
  }
  // Legal routes + German statutory aliases (must run before generic de/ prefix fallback)
  if (candidate === 'terms' || candidate === 'terms-of-service' || candidate === 'agb' || candidate === 'de/agb') {
    return 'terms';
  }
  if (candidate === 'privacy' || candidate === 'privacy-policy' || candidate === 'datenschutz' || candidate === 'de/datenschutz') {
    return 'privacy';
  }
  if (candidate === 'imprint' || candidate === 'impressum' || candidate === 'de/impressum' || candidate === 'legal') {
    return 'imprint';
  }
  if (
    candidate === 'licenses' ||
    candidate === 'open-source' ||
    candidate === 'third-party-notices' ||
    candidate === 'lizenzen' ||
    candidate === 'de/lizenzen'
  ) {
    return 'licenses';
  }

  if (
    candidate === 'de/hintergrundgeraeusche-entfernen' ||
    candidate === 'de/stimm-reinigung' ||
    candidate === 'de/rauschen-entfernen'
  ) {
    return 'de-noise';
  }
  if (candidate === 'ar' || candidate.startsWith('ar/')) {
    return 'ar';
  }
  if (candidate === 'de' || candidate.startsWith('de/')) {
    return 'de';
  }
  if (candidate === 'fr' || candidate.startsWith('fr/')) {
    return 'fr';
  }
  if (candidate === 'ur' || candidate.startsWith('ur/')) {
    return 'ur';
  }
  if (candidate === 'fa' || candidate.startsWith('fa/')) {
    return 'fa';
  }
  if (candidate === 'bn' || candidate.startsWith('bn/')) {
    return 'bn';
  }
  if (candidate === 'ms' || candidate.startsWith('ms/')) {
    return 'ms';
  }
  if (candidate === 'id' || candidate.startsWith('id/')) {
    return 'id';
  }
  if (candidate === 'tr' || candidate.startsWith('tr/')) {
    return 'tr';
  }

  // Focused Use-Case routes + backward-compatible legacy slugs
  if (
    candidate === 'for/islamic-studies' ||
    candidate === 'religious-education' ||
    candidate === 'for-religious-education' ||
    candidate === 'for-mosques'
  ) {
    return 'religious-education';
  }
  if (candidate === 'for/families' || candidate === 'families' || candidate === 'for-families' || candidate === 'parents') {
    return 'families';
  }
  if (
    candidate === 'for/hearing-and-focus' ||
    candidate === 'accessibility' ||
    candidate === 'sensory-focus' ||
    candidate === 'hearing'
  ) {
    return 'accessibility';
  }
  if (
    candidate === 'for/creators' ||
    candidate === 'creators' ||
    candidate === 'for-creators' ||
    candidate === 'events-archives' ||
    candidate === 'events' ||
    candidate === 'archives' ||
    candidate === 'for/family-archives'
  ) {
    return 'creators';
  }
  if (candidate === 'for/teachers' || candidate === 'education' || candidate === 'for-educators') {
    return 'education';
  }
  if (
    candidate === 'for/study-and-transcription' ||
    candidate === 'language-transcription' ||
    candidate === 'language-learning' ||
    candidate === 'languages' ||
    candidate === 'for/language-learners' ||
    candidate === 'transcription-research' ||
    candidate === 'transcription' ||
    candidate === 'research' ||
    candidate === 'for/transcription'
  ) {
    return 'language-transcription';
  }

  return 'studio';
}

export function getPathForRoute(route: AppRouteId): string {
  if (route === 'studio') return '/';
  if (route === 'support') return '/support';
  if (route === 'extension') return '/extension';
  if (isPriorityPageId(route)) return PRIORITY_PAGE_PATHS[route];
  if (isLegalPageId(route)) return LEGAL_PAGE_PATHS[route];
  return USE_CASE_PAGES[route].path;
}
