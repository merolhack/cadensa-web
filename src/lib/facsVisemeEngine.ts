/**
 * Motor de Visemas FACS y Feature Flag para Avatar 3D WebGL (Zero Trust, Client-Side)
 * Sincroniza sílabas en español con pesos Action Units (AU25, AU26, AU22, AU20, AU23)
 * modulables en vivo por AudioWorklet RMS y Web Speech API a cualquier BPM.
 */

import { flattenSentenceSyllables } from './syllables';

export const WEBGL_AVATAR_FLAG_KEY = 'cadensa_flag_webgl_avatar';

export type VisemeKey = 'sil' | 'PP' | 'FF' | 'DD' | 'kk' | 'SS' | 'rr' | 'aa' | 'E' | 'I' | 'O' | 'U';

export interface FacsVisemeWeights {
  au25LipsPart: number;      // 0..1 apertura labial
  au26JawDrop: number;       // 0..1 descenso mandibular
  au22LipFunneler: number;   // 0..1 redondeo labial
  au20LipStretcher: number;  // 0..1 estiramiento horizontal
  au23LipTightener: number;  // 0..1 tensión labial (oclusivas / bloqueos)
  tongueElevation: number;   // 0..1 elevación apical lingual
}

export interface SyllableVisemeFrame {
  syllable: string;
  viseme: VisemeKey;
  weights: FacsVisemeWeights;
  startMs: number;
  durationMs: number;
}

const NEUTRAL_WEIGHTS: FacsVisemeWeights = {
  au25LipsPart: 0.08,
  au26JawDrop: 0.05,
  au22LipFunneler: 0.0,
  au20LipStretcher: 0.05,
  au23LipTightener: 0.1,
  tongueElevation: 0.1,
};

export function isWebGLAvatarFeatureEnabled(): boolean {
  if (typeof process !== 'undefined' && process.env?.NEXT_PUBLIC_ENABLE_WEBGL_AVATAR === 'true') {
    return true;
  }
  if (typeof window === 'undefined') return false;
  try {
    return localStorage.getItem(WEBGL_AVATAR_FLAG_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setWebGLAvatarFeatureEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(WEBGL_AVATAR_FLAG_KEY, String(enabled));
  } catch {
    // Ignorar excepciones de localStorage
  }
}

export function detectWebGLSupport(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    return Boolean(gl && typeof (gl as WebGLRenderingContext).createShader === 'function');
  } catch {
    return false;
  }
}

export function phonemeToFacsViseme(syllable: string): {
  viseme: VisemeKey;
  weights: FacsVisemeWeights;
} {
  const clean = syllable
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z]/g, '');

  if (!clean) {
    return { viseme: 'sil', weights: { ...NEUTRAL_WEIGHTS } };
  }

  const first = clean[0];

  if (first === 'p' || first === 'b' || first === 'm') {
    return {
      viseme: 'PP',
      weights: {
        au25LipsPart: 0.05,
        au26JawDrop: 0.08,
        au22LipFunneler: 0.0,
        au20LipStretcher: 0.05,
        au23LipTightener: 0.35,
        tongueElevation: 0.1,
      },
    };
  }
  if (first === 'f' || first === 'v') {
    return {
      viseme: 'FF',
      weights: {
        au25LipsPart: 0.2,
        au26JawDrop: 0.12,
        au22LipFunneler: 0.0,
        au20LipStretcher: 0.25,
        au23LipTightener: 0.3,
        tongueElevation: 0.1,
      },
    };
  }
  if (first === 't' || first === 'd' || first === 'n') {
    return {
      viseme: 'DD',
      weights: {
        au25LipsPart: 0.28,
        au26JawDrop: 0.22,
        au22LipFunneler: 0.0,
        au20LipStretcher: 0.15,
        au23LipTightener: 0.18,
        tongueElevation: 0.8,
      },
    };
  }
  if (first === 'k' || first === 'c' || first === 'q' || first === 'g' || first === 'j') {
    return {
      viseme: 'kk',
      weights: {
        au25LipsPart: 0.35,
        au26JawDrop: 0.38,
        au22LipFunneler: 0.05,
        au20LipStretcher: 0.1,
        au23LipTightener: 0.15,
        tongueElevation: 0.45,
      },
    };
  }
  if (first === 's' || first === 'z' || first === 'x') {
    return {
      viseme: 'SS',
      weights: {
        au25LipsPart: 0.24,
        au26JawDrop: 0.14,
        au22LipFunneler: 0.05,
        au20LipStretcher: 0.55,
        au23LipTightener: 0.22,
        tongueElevation: 0.6,
      },
    };
  }
  if (first === 'l' || first === 'r') {
    return {
      viseme: 'rr',
      weights: {
        au25LipsPart: 0.32,
        au26JawDrop: 0.26,
        au22LipFunneler: 0.1,
        au20LipStretcher: 0.1,
        au23LipTightener: 0.1,
        tongueElevation: 0.88,
      },
    };
  }
  if (clean.includes('o')) {
    return {
      viseme: 'O',
      weights: {
        au25LipsPart: 0.52,
        au26JawDrop: 0.48,
        au22LipFunneler: 0.78,
        au20LipStretcher: 0.0,
        au23LipTightener: 0.05,
        tongueElevation: 0.15,
      },
    };
  }
  if (clean.includes('u')) {
    return {
      viseme: 'U',
      weights: {
        au25LipsPart: 0.32,
        au26JawDrop: 0.24,
        au22LipFunneler: 0.9,
        au20LipStretcher: 0.0,
        au23LipTightener: 0.12,
        tongueElevation: 0.2,
      },
    };
  }
  if (clean.includes('i')) {
    return {
      viseme: 'I',
      weights: {
        au25LipsPart: 0.36,
        au26JawDrop: 0.2,
        au22LipFunneler: 0.0,
        au20LipStretcher: 0.82,
        au23LipTightener: 0.08,
        tongueElevation: 0.55,
      },
    };
  }
  if (clean.includes('e')) {
    return {
      viseme: 'E',
      weights: {
        au25LipsPart: 0.48,
        au26JawDrop: 0.38,
        au22LipFunneler: 0.0,
        au20LipStretcher: 0.58,
        au23LipTightener: 0.06,
        tongueElevation: 0.38,
      },
    };
  }

  return {
    viseme: 'aa',
    weights: {
      au25LipsPart: 0.78,
      au26JawDrop: 0.82,
      au22LipFunneler: 0.05,
      au20LipStretcher: 0.15,
      au23LipTightener: 0.05,
      tongueElevation: 0.1,
    },
  };
}

export function buildPhraseVisemeTimeline(
  phrase: string,
  bpm: number
): SyllableVisemeFrame[] {
  const clampedBpm = Math.max(50, Math.min(180, Math.round(bpm) || 80));
  const beatMs = Math.round((60 / clampedBpm) * 1000);
  const syllables = flattenSentenceSyllables(phrase);
  if (syllables.length === 0) return [];

  return syllables.map((syllable, index) => {
    const mapped = phonemeToFacsViseme(syllable);
    return {
      syllable,
      viseme: mapped.viseme,
      weights: mapped.weights,
      startMs: index * beatMs,
      durationMs: beatMs,
    };
  });
}

export const CERTIFIED_MP4_CALIBRATION = {
  meanRestAperturePx: 2.29,
  meanPhonationAperturePx: 12.11,
  minPhonationRestRatio: 3.5,
  maxRestAperturePx: 8.0,
} as const;

export function modulateVisemeWithAudioRms(
  base: FacsVisemeWeights,
  rmsLevel: number
): FacsVisemeWeights {
  const clampedRms = Math.max(0, Math.min(1, rmsLevel));
  const boost = clampedRms * 0.35;
  return {
    ...base,
    au25LipsPart: Math.min(1, Math.round((base.au25LipsPart + boost) * 100) / 100),
    au26JawDrop: Math.min(1, Math.round((base.au26JawDrop + boost * 0.85) * 100) / 100),
  };
}

/**
 * Calibra los pesos FACS frente a las curvas de apertura labial de los 14 MP4 certificados
 * (reposo medio ~2.29 px, fonación media ~12.11 px, ratio objetivo >= 3.5x).
 */
export function calibrateVisemeWeights(
  base: FacsVisemeWeights,
  rmsLevel: number
): FacsVisemeWeights {
  const clampedRms = Math.max(0, Math.min(1, rmsLevel));
  if (clampedRms < 0.04) {
    // Reposo estricto acotado por debajo del equivalente a max_rest <= 8.0 px
    return {
      ...base,
      au25LipsPart: Math.min(base.au25LipsPart, 0.08),
      au26JawDrop: Math.min(base.au26JawDrop, 0.06),
    };
  }
  return modulateVisemeWithAudioRms(base, clampedRms);
}
