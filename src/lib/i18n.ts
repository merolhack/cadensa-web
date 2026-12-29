/**
 * Cadensa Multi-Language Preparation (ES default, PT, EN behind feature flag OFF by default)
 */

export type SupportedLocale = 'es' | 'pt' | 'en';
export const I18N_BETA_FLAG_KEY = 'cadensa_flag_i18n_beta';

export interface CadensaMessages {
  brandTagline: string;
  quickPracticeCta: string;
  demoLabel: string;
  tutorialLabel: string;
  startPracticeCta: string;
  nonPunitiveReminder: string;
}

export const CADENSA_DICTIONARY: Record<SupportedLocale, CadensaMessages> = {
  es: {
    brandTagline: 'Encuentra el ritmo de tu voz.',
    quickPracticeCta: 'Práctica Rápida (60s)',
    demoLabel: 'Demostración rápida',
    tutorialLabel: 'Tutorial principiantes',
    startPracticeCta: 'Comenzar Práctica',
    nonPunitiveReminder: 'Si te bloqueas, pausa y respira suave, sin castigo.',
  },
  pt: {
    brandTagline: 'Encontre o ritmo da sua voz.',
    quickPracticeCta: 'Prática Rápida (60s)',
    demoLabel: 'Demonstração rápida',
    tutorialLabel: 'Tutorial para iniciantes',
    startPracticeCta: 'Iniciar Prática',
    nonPunitiveReminder: 'Se travar, faça uma pausa e respire suave, sem punição.',
  },
  en: {
    brandTagline: 'Find the rhythm of your voice.',
    quickPracticeCta: 'Quick Practice (60s)',
    demoLabel: 'Quick demo',
    tutorialLabel: 'Beginner tutorial',
    startPracticeCta: 'Start Practice',
    nonPunitiveReminder: 'If you block, pause and breathe gently, with no penalty.',
  },
};

export function isI18nBetaEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return localStorage.getItem(I18N_BETA_FLAG_KEY) === 'true';
  } catch {
    return false;
  }
}

export function getMessages(locale: SupportedLocale = 'es'): CadensaMessages {
  return CADENSA_DICTIONARY[locale] ?? CADENSA_DICTIONARY.es;
}

export interface EnglishTechniqueSummary {
  id: string;
  slug: string;
  icon: string;
  name: string;
  shortName: string;
  badge: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  family: 'Fluency Shaping' | 'Stuttering Modification' | 'Autonomic Regulation';
  summary: string;
  goal: string;
  recommendedBpm: number;
}

export const ENGLISH_TECHNIQUES: ReadonlyArray<EnglishTechniqueSummary> = [
  {
    id: 'sts',
    slug: 'syllable-timed-speech',
    icon: '⏱️',
    name: 'Syllable-Timed Speech (STS)',
    shortName: 'STS Rhythm',
    badge: 'Core Technique',
    difficulty: 'Beginner',
    family: 'Fluency Shaping',
    summary:
      'Align each syllable to a steady, gentle metronome beat to bypass timing bottlenecks in speech motor planning.',
    goal: 'Build smooth rhythmic flow with equalized syllable pacing.',
    recommendedBpm: 80,
  },
  {
    id: 'easy_onset',
    slug: 'easy-onset',
    icon: '🍃',
    name: 'Easy Vocal Onset',
    shortName: 'Easy Onset',
    badge: 'Gentle Start',
    difficulty: 'Beginner',
    family: 'Fluency Shaping',
    summary:
      'Begin vowel-initial words with soft airflow before vocal fold vibration to release glottal tension.',
    goal: 'Reduce hard glottal attacks at the start of phrases.',
    recommendedBpm: 75,
  },
  {
    id: 'light_contact',
    slug: 'light-contact',
    icon: '🪶',
    name: 'Light Articulatory Contact',
    shortName: 'Light Contact',
    badge: 'Soft Plosives',
    difficulty: 'Intermediate',
    family: 'Fluency Shaping',
    summary:
      'Touch lips and tongue gently on stop consonants (/p, t, k, b, d, g/) like a feather instead of pressing hard.',
    goal: 'Lower articulatory pressure and keep airflow moving.',
    recommendedBpm: 80,
  },
  {
    id: 'prolonged_speech',
    slug: 'prolonged-speech',
    icon: '🌊',
    name: 'Prolonged Speech (Legato)',
    shortName: 'Prolonged',
    badge: 'Continuous Flow',
    difficulty: 'Intermediate',
    family: 'Fluency Shaping',
    summary:
      'Stretch vowels smoothly and connect words in a continuous legato stream without abrupt stops.',
    goal: 'Maintain uninterrupted phonation across short sentences.',
    recommendedBpm: 70,
  },
  {
    id: 'box_breathing',
    slug: 'box-breathing',
    icon: '🧘',
    name: 'Box Breathing (4-4-4-4)',
    shortName: 'Box Breathing',
    badge: 'Calm Reset',
    difficulty: 'Beginner',
    family: 'Autonomic Regulation',
    summary:
      'Inhale, hold, exhale, and rest for 4 seconds each to settle the nervous system before speaking.',
    goal: 'Lower speech-related tension and restore diaphragmatic support.',
    recommendedBpm: 60,
  },
  {
    id: 'pull_out',
    slug: 'pull-out',
    icon: '🔓',
    name: 'Pull-Out (Van Riper)',
    shortName: 'Pull-Out',
    badge: 'In-Block Reset',
    difficulty: 'Advanced',
    family: 'Stuttering Modification',
    summary:
      'During a block, pause the pushing effort, soften the tension, and glide smoothly through the rest of the word.',
    goal: 'Transform tense blocks into gentle, controlled transitions.',
    recommendedBpm: 75,
  },
  {
    id: 'cancellation',
    slug: 'cancellation',
    icon: '🔄',
    name: 'Cancellation (Van Riper)',
    shortName: 'Cancellation',
    badge: 'Post-Block Reset',
    difficulty: 'Advanced',
    family: 'Stuttering Modification',
    summary:
      'After a block finishes, take a calm 3-second pause and repeat the word gently using an easy onset.',
    goal: 'Interrupt automatic escape habits with intentional calm control.',
    recommendedBpm: 75,
  },
];

export const SITE_BASE_URL = 'https://cadensa-web.pages.dev';

export const HREFLANG_ALTERNATES = {
  es: `${SITE_BASE_URL}/`,
  en: `${SITE_BASE_URL}/en`,
  'x-default': `${SITE_BASE_URL}/`,
} as const;
