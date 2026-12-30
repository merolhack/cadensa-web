import { Given, When, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import {
  buildPhraseVisemeTimeline,
  calibrateVisemeWeights,
  CERTIFIED_MP4_CALIBRATION,
  isWebGLAvatarFeatureEnabled,
  phonemeToFacsViseme,
  FacsVisemeWeights,
} from '../../src/lib/facsVisemeEngine';

let restWeights: FacsVisemeWeights | null = null;
let activeWeights: FacsVisemeWeights | null = null;
let slowMs = 0;
let fastMs = 0;

Given('que el motor FACS carga CERTIFIED_MP4_CALIBRATION y cadensa_flag_webgl_avatar', () => {
  assert.ok(CERTIFIED_MP4_CALIBRATION.meanPhonationAperturePx > 0);
  assert.ok(CERTIFIED_MP4_CALIBRATION.meanRestAperturePx > 0);
});

When(
  'se evalúan reposo \\(RMS {float}), fonación \\(RMS {float}) y clamping de BPM \\({int} y {int})',
  (restRms: number, activeRms: number, lowBpm: number, highBpm: number) => {
    const base = phonemeToFacsViseme('a').weights;
    restWeights = calibrateVisemeWeights(base, restRms);
    activeWeights = calibrateVisemeWeights(base, activeRms);
    slowMs = buildPhraseVisemeTimeline('Ca', lowBpm)[0].durationMs;
    fastMs = buildPhraseVisemeTimeline('Ca', highBpm)[0].durationMs;
  }
);

Then(
  'el ratio fonación\\/reposo debe ser >= {float} y el reposo debe quedar acotado a au25 <= {float} y au26 <= {float}',
  (minRatio: number, maxAu25: number, maxAu26: number) => {
    const ratio =
      CERTIFIED_MP4_CALIBRATION.meanPhonationAperturePx /
      CERTIFIED_MP4_CALIBRATION.meanRestAperturePx;
    assert.ok(ratio >= minRatio);
    assert.ok(restWeights && activeWeights);
    assert.ok(restWeights.au25LipsPart <= maxAu25);
    assert.ok(restWeights.au26JawDrop <= maxAu26);
    assert.ok(activeWeights.au25LipsPart > restWeights.au25LipsPart);
  }
);

Then(
  'los tiempos de pulso deben acotarse entre {int} y {int} BPM con cadensa_flag_webgl_avatar en false',
  (minBpm: number, maxBpm: number) => {
    assert.equal(slowMs, Math.round((60 / minBpm) * 1000));
    assert.equal(fastMs, Math.round((60 / maxBpm) * 1000));
    assert.equal(isWebGLAvatarFeatureEnabled(), false);
  }
);
