import { Given, When, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import {
  CADENSA_DICTIONARY,
  isI18nBetaEnabled,
  SupportedLocale,
} from '../../src/lib/i18n';
import { isWebGLAvatarFeatureEnabled } from '../../src/lib/facsVisemeEngine';
import {
  isExperimentalFlagEnabled,
  WEBXR_EXPOSURE_FLAG_KEY,
  RPPG_WEBCAM_FLAG_KEY,
  BLE_EMG_FLAG_KEY,
} from '../../src/lib/experimentalBiofeedback';

const LOCALES: SupportedLocale[] = ['es', 'pt', 'en'];
const COMPACT_KEYS = [
  'quickPracticeCta',
  'demoLabel',
  'tutorialLabel',
  'startPracticeCta',
  'openPracticeCta',
  'allTechniquesLabel',
] as const;

let esKeys: string[] = [];

Given('que se carga CADENSA_DICTIONARY para {string}, {string} y {string}', (a: string, b: string, c: string) => {
  assert.deepEqual([a, b, c], LOCALES);
  esKeys = Object.keys(CADENSA_DICTIONARY.es).sort();
});

When('se auditan las claves, longitudes de CTA, avisos YMYL y los 5 feature flags', () => {
  assert.ok(esKeys.length > 0);
});

Then('los tres idiomas deben tener exactamente {int} claves no vacías', (expectedCount: number) => {
  assert.equal(esKeys.length, expectedCount);
  for (const locale of LOCALES) {
    const keys = Object.keys(CADENSA_DICTIONARY[locale]).sort();
    assert.deepEqual(keys, esKeys);
    for (const k of keys) {
      const val = CADENSA_DICTIONARY[locale][k as keyof typeof CADENSA_DICTIONARY.es];
      assert.ok(val && val.trim().length > 0, `Valor vacío en ${locale}.${k}`);
    }
  }
});

Then('las {int} etiquetas compactas deben medir como máximo {int} caracteres en cada idioma', (count: number, maxLen: number) => {
  assert.equal(COMPACT_KEYS.length, count);
  for (const locale of LOCALES) {
    for (const key of COMPACT_KEYS) {
      const len = CADENSA_DICTIONARY[locale][key].length;
      assert.ok(len <= maxLen, `${locale}.${key} mide ${len} > ${maxLen}`);
    }
  }
});

Then('todos los avisos YMYL y aria-labels deben estar presentes con cadensa_flag_i18n_beta en false', () => {
  for (const locale of LOCALES) {
    const msgs = CADENSA_DICTIONARY[locale];
    assert.ok(msgs.ymylTitle.trim().length > 3);
    assert.ok(msgs.ymylNotice.trim().length > 40);
    assert.ok(msgs.languageNote.trim().length > 20);
    assert.ok(msgs.switchLangAria.trim().length > 5);
  }
  assert.equal(isI18nBetaEnabled(), false);
  assert.equal(isWebGLAvatarFeatureEnabled(), false);
  assert.equal(isExperimentalFlagEnabled(WEBXR_EXPOSURE_FLAG_KEY), false);
  assert.equal(isExperimentalFlagEnabled(RPPG_WEBCAM_FLAG_KEY), false);
  assert.equal(isExperimentalFlagEnabled(BLE_EMG_FLAG_KEY), false);
});
