import { describe, it, expect } from 'vitest';
import {
  countSpanishSyllables,
  analyzePhoneticComplexity,
  generatePhoneticExercises,
  generateGraduatedProgression,
  normalizeDialectId,
  SUPPORTED_DIALECTS,
  PHONETIC_TARGET_META,
  EXERCISE_LEVEL_ORDER,
  PhoneticTargetGroup,
} from './phoneticTextGenerator';

describe('phoneticTextGenerator - Client-Side NLP Engine', () => {
  it('cuenta correctamente las sílabas aproximadas en español', () => {
    expect(countSpanishSyllables('cadensa')).toBeGreaterThanOrEqual(3);
    expect(countSpanishSyllables('hola mundo')).toBeGreaterThanOrEqual(4);
    expect(countSpanishSyllables('pa')).toBe(1);
    expect(countSpanishSyllables('respiración diafragmática')).toBeGreaterThanOrEqual(7);
  });

  it('analiza la complejidad fonética y calcula densidad para oclusivas bilabiales', () => {
    const text = 'Pedro busca una manzana madura en el bosque.';
    const result = analyzePhoneticComplexity(text, 'bilabial_stops');

    expect(result.text).toBe(text);
    expect(result.targetGroup).toBe('bilabial_stops');
    expect(result.targetDensity).toBeGreaterThan(0);
    expect(result.difficultyScore).toBeGreaterThan(0);
    expect(result.recommendedTechnique).toBe('Contacto Articulador Ligero');
    expect(result.recommendedBpm).toBe(75);
  });

  it('recomienda Inicio Suave para inicios vocálicos', () => {
    const text = 'Ángel admira el amplio horizonte azul desde el árbol.';
    const result = analyzePhoneticComplexity(text, 'vowel_onsets');

    expect(result.recommendedTechnique).toBe('Inicio Suave (Easy Onset)');
    expect(result.recommendedBpm).toBe(65);
  });

  it('genera ejercicios filtrados por dialecto y nivel', () => {
    const exercisesMx = generatePhoneticExercises({
      level: 'sentences',
      targetGroup: 'bilabial_stops',
      dialectId: 'mx_central',
      count: 2,
    });

    expect(exercisesMx.length).toBeGreaterThan(0);
    expect(exercisesMx[0].dialectId).toBe('mx_central');
    expect(exercisesMx[0].level).toBe('sentences');
    expect(exercisesMx[0].tips).toBeDefined();

    const exercisesConoSur = generatePhoneticExercises({
      level: 'bisyllables',
      targetGroup: 'dental_stops',
      dialectId: 'cono_sur',
      count: 2,
    });

    expect(exercisesConoSur.length).toBeGreaterThan(0);
    expect(exercisesConoSur[0].targetGroup).toBe('dental_stops');
  });

  it('soporta niveles aislados, bisílabos, frases y prosa', () => {
    const isolated = generatePhoneticExercises({ level: 'isolated', count: 1 });
    const bisyllables = generatePhoneticExercises({ level: 'bisyllables', count: 1 });
    const sentences = generatePhoneticExercises({ level: 'sentences', count: 1 });
    const prose = generatePhoneticExercises({ level: 'prose', count: 1 });

    expect(isolated[0].level).toBe('isolated');
    expect(bisyllables[0].level).toBe('bisyllables');
    expect(sentences[0].level).toBe('sentences');
    expect(prose[0].level).toBe('prose');
  });

  it('normaliza alias de dialectos (mexico_central, caribe) hacia los 5 dialectos canónicos', () => {
    expect(normalizeDialectId('mexico_central')).toBe('mx_central');
    expect(normalizeDialectId('caribe')).toBe('caribeno');
    expect(normalizeDialectId('cono_sur')).toBe('cono_sur');
    expect(normalizeDialectId('andino')).toBe('andino');
    expect(normalizeDialectId('iberico')).toBe('iberico');
    expect(SUPPORTED_DIALECTS).toHaveLength(5);
  });

  it('cubre la matriz completa de 5 dialectos × 8 fonemas objetivo × 4 niveles con densidad > 0', () => {
    const groups = Object.keys(PHONETIC_TARGET_META) as PhoneticTargetGroup[];
    expect(groups).toHaveLength(8);

    for (const dialectId of SUPPORTED_DIALECTS) {
      for (const targetGroup of groups) {
        for (const level of EXERCISE_LEVEL_ORDER) {
          const generated = generatePhoneticExercises({
            dialectId,
            targetGroup,
            level,
            count: 1,
          });
          expect(generated).toHaveLength(1);
          expect(generated[0].dialectId).toBe(dialectId);
          expect(generated[0].targetGroup).toBe(targetGroup);
          expect(generated[0].level).toBe(level);
          expect(generated[0].phoneticAnalysis.targetDensity).toBeGreaterThan(0);
          expect(generated[0].text.length).toBeGreaterThan(2);
        }
      }
    }
  });

  it('prioriza oraciones específicas por cada uno de los 5 dialectos en consonant_clusters', () => {
    const textsByDialect = SUPPORTED_DIALECTS.map((dialectId) =>
      generatePhoneticExercises({
        dialectId,
        targetGroup: 'consonant_clusters',
        level: 'sentences',
        count: 1,
      })[0].text
    );
    expect(new Set(textsByDialect).size).toBe(5);
  });

  it('genera progresión graduada de 4 niveles con complejidad silábica creciente', () => {
    const progression = generateGraduatedProgression({
      targetGroup: 'consonant_clusters',
      dialectId: 'cono_sur',
    });

    expect(progression.map((e) => e.level)).toEqual([
      'isolated',
      'bisyllables',
      'sentences',
      'prose',
    ]);
    expect(progression[0].phoneticAnalysis.syllableCount).toBeLessThan(
      progression[3].phoneticAnalysis.syllableCount
    );
  });
});

