import { describe, it, expect, beforeEach } from 'vitest';
import {
  CADENSA_DICTIONARY,
  ENGLISH_TECHNIQUES,
  getMessages,
  I18N_BETA_FLAG_KEY,
  isI18nBetaEnabled,
} from './i18n';

describe('i18n (P3 Preparación Multilingüe ES/PT/EN)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('mantiene el flag i18n beta apagado por defecto y Español como idioma base', () => {
    expect(isI18nBetaEnabled()).toBe(false);
    localStorage.setItem(I18N_BETA_FLAG_KEY, 'true');
    expect(isI18nBetaEnabled()).toBe(true);
    expect(getMessages('es').brandTagline).toBe('Encuentra el ritmo de tu voz.');
  });

  it('garantiza paridad exacta de claves (12/12) y valores no vacíos entre es, pt y en', () => {
    const esKeys = Object.keys(CADENSA_DICTIONARY.es).sort();
    const ptKeys = Object.keys(CADENSA_DICTIONARY.pt).sort();
    const enKeys = Object.keys(CADENSA_DICTIONARY.en).sort();
    expect(esKeys).toHaveLength(12);
    expect(ptKeys).toEqual(esKeys);
    expect(enKeys).toEqual(esKeys);

    for (const locale of ['es', 'pt', 'en'] as const) {
      for (const key of esKeys) {
        const val = CADENSA_DICTIONARY[locale][key as keyof typeof CADENSA_DICTIONARY.es];
        expect(typeof val).toBe('string');
        expect(val.trim().length, `Empty value for ${locale}.${key}`).toBeGreaterThan(0);
      }
    }
  });

  it('mantiene etiquetas CTA y navegación compactas (<= 28 chars) para evitar desbordamiento en Android 360px', () => {
    for (const locale of ['es', 'pt', 'en'] as const) {
      const msgs = CADENSA_DICTIONARY[locale];
      expect(msgs.quickPracticeCta.length).toBeLessThanOrEqual(28);
      expect(msgs.demoLabel.length).toBeLessThanOrEqual(28);
      expect(msgs.tutorialLabel.length).toBeLessThanOrEqual(28);
      expect(msgs.startPracticeCta.length).toBeLessThanOrEqual(28);
      expect(msgs.openPracticeCta.length).toBeLessThanOrEqual(28);
      expect(msgs.allTechniquesLabel.length).toBeLessThanOrEqual(28);
    }
  });

  it('incluye aviso clínico YMYL y nota de idioma en es, pt y en sin activar flags experimentales', async () => {
    for (const locale of ['es', 'pt', 'en'] as const) {
      const msgs = CADENSA_DICTIONARY[locale];
      expect(msgs.ymylTitle.length).toBeGreaterThan(3);
      expect(msgs.ymylNotice.length).toBeGreaterThan(40);
      expect(msgs.languageNote.length).toBeGreaterThan(20);
      expect(msgs.switchLangAria.length).toBeGreaterThan(5);
    }

    const { isWebGLAvatarFeatureEnabled } = await import('./facsVisemeEngine');
    const {
      isExperimentalFlagEnabled,
      WEBXR_EXPOSURE_FLAG_KEY,
      RPPG_WEBCAM_FLAG_KEY,
      BLE_EMG_FLAG_KEY,
    } = await import('./experimentalBiofeedback');
    expect(isI18nBetaEnabled()).toBe(false);
    expect(isWebGLAvatarFeatureEnabled()).toBe(false);
    expect(isExperimentalFlagEnabled(WEBXR_EXPOSURE_FLAG_KEY)).toBe(false);
    expect(isExperimentalFlagEnabled(RPPG_WEBCAM_FLAG_KEY)).toBe(false);
    expect(isExperimentalFlagEnabled(BLE_EMG_FLAG_KEY)).toBe(false);
  });

  it('expande Fase 3 EN con >= 6 frases únicas y no punitivas por cada una de las 7 técnicas (42+ totales)', () => {
    expect(ENGLISH_TECHNIQUES).toHaveLength(7);
    let totalPhrases = 0;
    for (const tech of ENGLISH_TECHNIQUES) {
      expect(tech.neurobiologicalBasis.trim().length, `${tech.slug} neurobiologicalBasis`).toBeGreaterThan(20);
      expect(tech.practicalSteps.length, `${tech.slug} practicalSteps`).toBe(4);
      for (const step of tech.practicalSteps) {
        expect(step.trim().length, `${tech.slug} step`).toBeGreaterThan(8);
      }
      expect(tech.practicePhrases.length, tech.slug).toBeGreaterThanOrEqual(6);
      const unique = new Set(tech.practicePhrases.map((p) => p.trim().toLowerCase()));
      expect(unique.size, `duplicate phrases in ${tech.slug}`).toBe(tech.practicePhrases.length);
      for (const phrase of tech.practicePhrases) {
        expect(phrase.trim().length).toBeGreaterThan(8);
        expect(phrase.toLowerCase()).not.toMatch(/penalty|fail|punish|wrong/);
      }
      totalPhrases += tech.practicePhrases.length;
    }
    expect(totalPhrases).toBeGreaterThanOrEqual(42);
  });
});
