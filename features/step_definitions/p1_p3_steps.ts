import { Given, Then } from '@cucumber/cucumber';
import assert from 'node:assert';
import {
  calibrateVisemeWeights,
  isWebGLAvatarFeatureEnabled,
  phonemeToFacsViseme,
} from '../../src/lib/facsVisemeEngine.js';
import {
  BLE_EMG_FLAG_KEY,
  isExperimentalFlagEnabled,
  RPPG_WEBCAM_FLAG_KEY,
  WEBXR_EXPOSURE_FLAG_KEY,
} from '../../src/lib/experimentalBiofeedback.js';
import { createDuoMetricsSyncMessage } from '../../src/lib/telehealthP2P.js';
import { bundleFhirReportForEhr, generatePkceCodeVerifier } from '../../src/lib/smartOnFhir.js';
import { generateFhirDiagnosticReport } from '../../src/lib/fhirExport.js';
import { CADENSA_DICTIONARY } from '../../src/lib/i18n.js';

let pkceVerifier = '';

Given('que se consulta la configuración inicial del motor FACS', function () {
  assert.strictEqual(typeof phonemeToFacsViseme, 'function');
});

Then('el feature flag WebGL debe iniciar apagado por defecto', function () {
  assert.strictEqual(isWebGLAvatarFeatureEnabled(), false);
});

Then('la calibración de reposo debe acotar la apertura labial en silencio', function () {
  const open = phonemeToFacsViseme('a').weights;
  const calibrated = calibrateVisemeWeights(open, 0.01);
  assert.ok(calibrated.au25LipsPart <= 0.08);
});

Given('que se consultan los flags experimentales de WebXR, rPPG y BLE EMG', function () {
  assert.strictEqual(typeof isExperimentalFlagEnabled, 'function');
});

Then('todos los flags experimentales deben iniciar apagados por defecto', function () {
  assert.strictEqual(isExperimentalFlagEnabled(WEBXR_EXPOSURE_FLAG_KEY), false);
  assert.strictEqual(isExperimentalFlagEnabled(RPPG_WEBCAM_FLAG_KEY), false);
  assert.strictEqual(isExperimentalFlagEnabled(BLE_EMG_FLAG_KEY), false);
});

Then('el motor de telesalud debe serializar métricas de Modo Dúo sin PII', function () {
  const msg = createDuoMetricsSyncMessage('therapist', { bpm: 80, f1Hz: 600, ddkRateSylPerSec: 5.5 });
  assert.strictEqual(msg.type, 'DUO_METRICS_SYNC');
  assert.strictEqual(msg.payload?.bpm, 80);
});

Given('que se prepara un lanzamiento SMART on FHIR con PKCE S256', function () {
  pkceVerifier = generatePkceCodeVerifier();
  assert.ok(pkceVerifier.length >= 43);
});

Then('debe generar un Bundle FHIR transaction válido y mantener paridad de claves entre ES, PT y EN', function () {
  const report = generateFhirDiagnosticReport({
    patientId: 'anon-bdd',
    exportDate: '2026-12-27',
    clinicianNotes: 'OK',
    recentSessions: [],
    metrics: {
      averageAccuracy: 90,
      averageBpm: 75,
      totalSessions: 2,
      totalMinutes: 10,
      totalSyllables: 200,
      vocalJitterMs: 10,
      rhythmAdherenceLevel: 'Óptimo',
      activeStreakDays: 2,
      xpPoints: 100,
      clinicalRecommendations: [],
    },
  });
  const bundle = bundleFhirReportForEhr(report);
  assert.strictEqual(bundle.resourceType, 'Bundle');
  assert.strictEqual(bundle.type, 'transaction');

  const esKeys = Object.keys(CADENSA_DICTIONARY.es).sort();
  assert.deepStrictEqual(Object.keys(CADENSA_DICTIONARY.pt).sort(), esKeys);
  assert.deepStrictEqual(Object.keys(CADENSA_DICTIONARY.en).sort(), esKeys);
});
