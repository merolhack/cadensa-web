import { Given, When, Then } from '@cucumber/cucumber';
import assert from 'node:assert';
import React from 'react';
import { renderToString } from 'react-dom/server';
import {
  DIALECT_LABELS,
  generateGraduatedProgression,
  generatePhoneticExercises,
  GeneratedExercise,
  PHONETIC_TARGET_META,
  PhoneticTargetGroup,
  SUPPORTED_DIALECTS,
} from '../../src/lib/phoneticTextGenerator.js';
import { PhoneticExerciseSelector } from '../../src/components/PhoneticExerciseSelector.js';

let targetGroupSelected: PhoneticTargetGroup = 'consonant_clusters';
let progressionsByDialect: GeneratedExercise[][] = [];
let selectorHtml = '';

Given('que el generador fonético procesa el fonema {string} en los 5 dialectos', function (group: string) {
  targetGroupSelected = group as PhoneticTargetGroup;
});

When('genera la progresión graduada local', function () {
  progressionsByDialect = SUPPORTED_DIALECTS.map((dialectId) =>
    generateGraduatedProgression({ targetGroup: targetGroupSelected, dialectId })
  );
});

Then('entrega 4 niveles desde sílabas aisladas hasta prosa fluida', function () {
  for (const prog of progressionsByDialect) {
    assert.deepStrictEqual(
      prog.map((e) => e.level),
      ['isolated', 'bisyllables', 'sentences', 'prose']
    );
  }
});

Then('cada dialecto obtiene frases diferenciadas en el nivel de oraciones', function () {
  const sentences = SUPPORTED_DIALECTS.map(
    (dialectId) =>
      generatePhoneticExercises({
        targetGroup: targetGroupSelected,
        dialectId,
        level: 'sentences',
        count: 1,
      })[0].text
  );
  assert.strictEqual(new Set(sentences).size, 5);
});

Given('que el usuario visualiza el selector fonético de práctica', function () {
  selectorHtml = renderToString(
    React.createElement(PhoneticExerciseSelector, {
      onApplyExercises: () => {},
    })
  );
});

Then('observa los 8 grupos articulatorios incluyendo sinfones consonánticos', function () {
  for (const meta of Object.values(PHONETIC_TARGET_META)) {
    assert.ok(selectorHtml.includes(meta.label));
  }
});

Then('observa los 5 dialectos hispanohablantes soportados', function () {
  for (const d of SUPPORTED_DIALECTS) {
    assert.ok(selectorHtml.includes(DIALECT_LABELS[d].name));
  }
});
