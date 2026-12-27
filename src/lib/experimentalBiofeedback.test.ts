import { describe, it, expect, beforeEach } from 'vitest';
import {
  BLE_EMG_FLAG_KEY,
  computeNormalizedEmgTension,
  detectExperimentalCapabilities,
  estimateHeartRateBpmFromGreenChannel,
  isExperimentalFlagEnabled,
  RPPG_WEBCAM_FLAG_KEY,
  setExperimentalFlagEnabled,
  WEBXR_EXPOSURE_FLAG_KEY,
} from './experimentalBiofeedback';

describe('experimentalBiofeedback (P2 Zero Trust Flags OFF by default)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('mantiene todos los flags experimentales apagados por defecto', () => {
    expect(isExperimentalFlagEnabled(WEBXR_EXPOSURE_FLAG_KEY)).toBe(false);
    expect(isExperimentalFlagEnabled(RPPG_WEBCAM_FLAG_KEY)).toBe(false);
    expect(isExperimentalFlagEnabled(BLE_EMG_FLAG_KEY)).toBe(false);

    setExperimentalFlagEnabled(WEBXR_EXPOSURE_FLAG_KEY, true);
    expect(isExperimentalFlagEnabled(WEBXR_EXPOSURE_FLAG_KEY)).toBe(true);
  });

  it('detecta capacidades del navegador sin fallar en entornos sin hardware XR/BLE', () => {
    const caps = detectExperimentalCapabilities();
    expect(typeof caps.webxrSupported).toBe('boolean');
    expect(typeof caps.webcamRppgSupported).toBe('boolean');
    expect(typeof caps.bleEmgSupported).toBe('boolean');
  });

  it('estima BPM fisiológico desde picos rPPG locales y normaliza tensión EMG', () => {
    // Señal sintética a 10 Hz con picos cada 10 muestras -> 60 BPM
    const samples: number[] = [];
    for (let i = 0; i < 40; i++) {
      samples.push(Math.sin((2 * Math.PI * i) / 10));
    }
    const bpm = estimateHeartRateBpmFromGreenChannel(samples, 10);
    expect(bpm).toBeGreaterThanOrEqual(55);
    expect(bpm).toBeLessThanOrEqual(65);

    expect(estimateHeartRateBpmFromGreenChannel([0.1, 0.2], 10)).toBeNull();
    expect(computeNormalizedEmgTension([0.2, 0.4, 0.6])).toBe(40);
  });
});
