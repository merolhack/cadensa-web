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
  openPracticeCta: string;
  allTechniquesLabel: string;
  nonPunitiveReminder: string;
  ymylTitle: string;
  ymylNotice: string;
  languageNote: string;
  switchLangAria: string;
}

export const CADENSA_DICTIONARY: Record<SupportedLocale, CadensaMessages> = {
  es: {
    brandTagline: 'Encuentra el ritmo de tu voz.',
    quickPracticeCta: 'Práctica Rápida (60s)',
    demoLabel: 'Demostración rápida',
    tutorialLabel: 'Tutorial principiantes',
    startPracticeCta: 'Comenzar Práctica',
    openPracticeCta: 'Abrir Práctica',
    allTechniquesLabel: 'Ver las 7 Técnicas',
    nonPunitiveReminder: 'Si te bloqueas, pausa y respira suave, sin castigo.',
    ymylTitle: 'Aviso clínico:',
    ymylNotice:
      'Cadensa es una herramienta complementaria de práctica del ritmo y relajación motora del habla. No sustituye la evaluación ni la terapia con un fonoaudiólogo certificado.',
    languageNote:
      'Esta interfaz está disponible en español, con guías y videos de demostración narrados en español.',
    switchLangAria: 'Cambiar idioma a Español',
  },
  pt: {
    brandTagline: 'Encontre o ritmo da sua voz.',
    quickPracticeCta: 'Prática Rápida (60s)',
    demoLabel: 'Demonstração rápida',
    tutorialLabel: 'Tutorial para iniciantes',
    startPracticeCta: 'Iniciar Prática',
    openPracticeCta: 'Abrir Prática',
    allTechniquesLabel: 'Ver as 7 Técnicas',
    nonPunitiveReminder: 'Se travar, faça uma pausa e respire suave, sem punição.',
    ymylTitle: 'Aviso clínico:',
    ymylNotice:
      'Cadensa é uma ferramenta complementar de prática de ritmo e relaxamento motor da fala. Não substitui a avaliação nem a terapia com fonoaudiólogo habilitado.',
    languageNote:
      'As demonstrações em vídeo e frases guiadas ainda estão em espanhol enquanto o áudio em português é preparado.',
    switchLangAria: 'Mudar idioma para Português',
  },
  en: {
    brandTagline: 'Find the rhythm of your voice.',
    quickPracticeCta: 'Quick Practice (60s)',
    demoLabel: 'Quick demo',
    tutorialLabel: 'Beginner tutorial',
    startPracticeCta: 'Start Practice',
    openPracticeCta: 'Open Practice Station',
    allTechniquesLabel: 'All 7 Techniques',
    nonPunitiveReminder: 'If you block, pause and breathe gently, with no penalty.',
    ymylTitle: 'Clinical note:',
    ymylNotice:
      'Cadensa is a complementary self-practice tool for speech rhythm and motor relaxation. It does not replace evaluation or therapy with a licensed speech-language pathologist (SLP).',
    languageNote:
      'This English gateway introduces Cadensa and all 7 techniques so English speakers can start practicing immediately. Video demonstrations and interactive practice phrases are currently voiced in Spanish while full English audio and phrases are prepared.',
    switchLangAria: 'Switch to Spanish',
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
  neurobiologicalBasis: string;
  practicalSteps: ReadonlyArray<string>;
  practicePhrases: ReadonlyArray<string>;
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
    neurobiologicalBasis:
      'An external rhythmic cue engages the cerebellum and premotor cortex, reducing load on the basal ganglia internal timing loop linked to developmental stuttering.',
    practicalSteps: [
      'Take a relaxed breath with dropped shoulders before starting.',
      'Start the metronome at 75–85 BPM and listen for two quiet beats.',
      'Speak one syllable per beat with gentle, even length and zero rushing.',
      'After 60 seconds, pause gently and notice how steady airflow feels.',
    ],
    practicePhrases: [
      'I walk slow-ly ev-ery morn-ing',
      'My voice moves in calm and stea-dy beats',
      'One soft syl-la-ble at a time',
      'Could you please re-peat the ad-dress',
      'I am hap-py to share my i-de-a',
      'We can take this step by step to-day',
    ],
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
    neurobiologicalBasis:
      'Initiating speech on a light stream of air prevents sudden laryngeal adduction spasms, letting the vocal folds start vibrating gradually without pressure spikes.',
    practicalSteps: [
      'Exhale a whisper-soft puff of air (like a quiet /h/) before the vowel.',
      'Ramp volume up slowly into the first syllable instead of hitting it abruptly.',
      'Keep your jaw loose and avoid squeezing your throat.',
      'Glide directly into the rest of the phrase on the same smooth breath.',
    ],
    practicePhrases: [
      'All eyes are calm and o-pen',
      'Al-ways start with gen-tle air',
      'Each word flows out soft and clear',
      'Hel-lo, I have an ap-point-ment at nine',
      'O-pen doors lead to e-ven calm-er days',
      'I en-joy our qui-et morn-ing chats',
    ],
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
    neurobiologicalBasis:
      'Lowering oral pressure and muscular co-contraction during plosive closures breaks the feedback loop that locks lips or tongue during tonic blocks.',
    practicalSteps: [
      'Feel your lips and tongue rest softly at roughly 30% of your usual pressure.',
      'Touch the sound target briefly like a feather and release immediately.',
      'Keep air flowing smoothly into the following vowel.',
      'Notice the difference between a tense press and an airy brush.',
    ],
    practicePhrases: [
      'Please take two calm breaths to-day',
      'Good morn-ing, I would like cof-fee',
      'Pa-per planes drift past the park',
      'Could I book a ta-ble for two guests',
      'Keep both lips soft like a feath-er',
      'Be-fore we start, let us grab some wa-ter',
    ],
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
    neurobiologicalBasis:
      'Slowing vowel transitions widens motor planning windows and stabilizes continuous phonation across word boundaries, smoothing coordination between respiration and articulation.',
    practicalSteps: [
      'Begin with a relaxed breath and soft onset on the first word.',
      'Stretch the main vowel gently while keeping pitch natural.',
      'Link words together as if singing a calm, quiet melody.',
      'Rest briefly between phrases and repeat without judging blocks.',
    ],
    practicePhrases: [
      'We are mov-ing through the day with calm',
      'Slow and stea-dy air links ev-ery word',
      'I can speak with ease and time',
      'My name is read-y and my breath is light',
      'Let me know when you are read-y to be-gin',
      'Soft vow-els keep the en-tire phrase linked',
    ],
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
    neurobiologicalBasis:
      'Structured slow respiration stimulates parasympathetic vagal tone, lowering sympathetic arousal that tightens laryngeal and chest muscles during high-pressure conversations.',
    practicalSteps: [
      'Inhale gently through your nose for 4 seconds, expanding your belly.',
      'Hold the breath comfortably without throat tension for 4 seconds.',
      'Exhale smoothly through relaxed lips for 4 seconds.',
      'Pause calmly for 4 seconds before beginning the next cycle.',
    ],
    practicePhrases: [
      'In four, hold four, out four, rest four',
      'My shoul-ders drop with ev-ery breath',
      'Calm breath leads to calm speech',
      'There is no rush be-fore I an-swer',
      'My breath sup-ports each word I choose',
      'Qui-et air gives me room to start',
    ],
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
    neurobiologicalBasis:
      'Deliberately reducing force mid-block rewires the defensive escape reflex into calm voluntary motor control, reducing secondary struggle behaviors over time.',
    practicalSteps: [
      'Notice the moment tension builds instead of pushing harder.',
      'Freeze the effort briefly and drop pressure in lips, jaw, or throat.',
      'Ease gently into the vowel using slow continuous airflow.',
      'Finish the word smoothly and continue speaking without penalty.',
    ],
    practicePhrases: [
      'I can pause, soft-en, and glide on',
      'Less push means a smooth-er re-lease',
      'Thank you for tak-ing time with me',
      'Drop the pres-sure and let the air move',
      'My jaw stays loose through the hard sound',
      'I am in charge of my own pace',
    ],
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
    neurobiologicalBasis:
      'A reflective post-block pause gives the nervous system time to reset, replacing hurried avoidance with a calm, successful motor memory of the same word.',
    practicalSteps: [
      'Finish the blocked word completely before pausing.',
      'Wait calmly for 3 full seconds while letting jaw and shoulders relax.',
      'Say the same word once more with easy onset and light contact.',
      'Move on gently — pausing is a skill, never a failure.',
    ],
    practicePhrases: [
      'Pause three sec-onds, then start soft',
      'I give my-self room to try a-gain',
      'Calm re-peats build last-ing trust',
      'That word can be spo-ken gent-ly now',
      'Stop-ping to re-set is a strength',
      'I fin-ish clear-ly at my own speed',
    ],
  },
];

export function getEnglishTechniqueBySlug(slug: string): EnglishTechniqueSummary | undefined {
  return ENGLISH_TECHNIQUES.find((tech) => tech.slug === slug);
}

export const SITE_BASE_URL = 'https://cadensa-web.pages.dev';

export const HREFLANG_ALTERNATES = {
  es: `${SITE_BASE_URL}/`,
  en: `${SITE_BASE_URL}/en`,
  'x-default': `${SITE_BASE_URL}/`,
} as const;
