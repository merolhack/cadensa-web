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
