import { describe, it, expect, beforeEach } from 'vitest';
import {
  buildPhraseVisemeTimeline,
  isWebGLAvatarFeatureEnabled,
  modulateVisemeWithAudioRms,
  phonemeToFacsViseme,
  setWebGLAvatarFeatureEnabled,
  WEBGL_AVATAR_FLAG_KEY,
} from './facsVisemeEngine';

describe('facsVisemeEngine (FACS + AudioWorklet + Feature Flag)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('mapea sílabas en español a visemas y pesos FACS normalizados', () => {
    const bilabial = phonemeToFacsViseme('pa');
    expect(bilabial.viseme).toBe('PP');
    expect(bilabial.weights.au23LipTightener).toBeGreaterThan(0.2);

    const rounded = phonemeToFacsViseme('o');
    expect(rounded.viseme).toBe('O');
    expect(rounded.weights.au22LipFunneler).toBeGreaterThan(0.5);

    const open = phonemeToFacsViseme('a');
    expect(open.viseme).toBe('aa');
    expect(open.weights.au26JawDrop).toBeGreaterThan(0.7);
  });

  it('construye línea de tiempo FACS sincronizada a cualquier BPM', () => {
    const slow = buildPhraseVisemeTimeline('Ca den sa', 60);
    const fast = buildPhraseVisemeTimeline('Ca den sa', 120);

    expect(slow.length).toBeGreaterThanOrEqual(3);
    expect(slow[0].durationMs).toBe(1000);
    expect(fast[0].durationMs).toBe(500);
  });

  it('modula apertura labial y mandibular con RMS de AudioWorklet sin exceder 1.0', () => {
    const base = phonemeToFacsViseme('pa').weights;
    const modulated = modulateVisemeWithAudioRms(base, 0.8);
    expect(modulated.au25LipsPart).toBeGreaterThan(base.au25LipsPart);
    expect(modulated.au25LipsPart).toBeLessThanOrEqual(1);
    expect(modulated.au26JawDrop).toBeLessThanOrEqual(1);
  });

  it('gestiona el feature flag WebGL 3D con valor por defecto false y persistencia local', () => {
    expect(isWebGLAvatarFeatureEnabled()).toBe(false);
    setWebGLAvatarFeatureEnabled(true);
    expect(localStorage.getItem(WEBGL_AVATAR_FLAG_KEY)).toBe('true');
    expect(isWebGLAvatarFeatureEnabled()).toBe(true);
  });
});
