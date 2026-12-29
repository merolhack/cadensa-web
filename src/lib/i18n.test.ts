import { describe, it, expect, beforeEach } from 'vitest';
import {
  CADENSA_DICTIONARY,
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

  it('garantiza paridad exacta de claves entre es, pt y en', () => {
    const esKeys = Object.keys(CADENSA_DICTIONARY.es).sort();
    const ptKeys = Object.keys(CADENSA_DICTIONARY.pt).sort();
    const enKeys = Object.keys(CADENSA_DICTIONARY.en).sort();
    expect(ptKeys).toEqual(esKeys);
    expect(enKeys).toEqual(esKeys);
  });

  it('mantiene etiquetas CTA compactas para evitar desbordamiento en Android 360px', () => {
    for (const locale of ['es', 'pt', 'en'] as const) {
      const msgs = CADENSA_DICTIONARY[locale];
      expect(msgs.quickPracticeCta.length).toBeLessThanOrEqual(28);
      expect(msgs.demoLabel.length).toBeLessThanOrEqual(28);
      expect(msgs.tutorialLabel.length).toBeLessThanOrEqual(28);
      expect(msgs.startPracticeCta.length).toBeLessThanOrEqual(28);
    }
  });
});
