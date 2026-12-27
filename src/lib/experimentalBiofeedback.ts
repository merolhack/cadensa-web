/**
 * Cadensa Experimental Biofeedback & WebXR Flags (Zero Trust, On-Device)
 * Todos los flags experimentales permanecen APAGADOS por defecto (false).
 * Ninguna señal fisiológica o de cámara sale del navegador.
 */

export const WEBXR_EXPOSURE_FLAG_KEY = 'cadensa_flag_webxr_exposure';
export const RPPG_WEBCAM_FLAG_KEY = 'cadensa_flag_rppg_webcam';
export const BLE_EMG_FLAG_KEY = 'cadensa_flag_ble_emg';

export type ExperimentalFlagKey =
  | typeof WEBXR_EXPOSURE_FLAG_KEY
  | typeof RPPG_WEBCAM_FLAG_KEY
  | typeof BLE_EMG_FLAG_KEY;

export function isExperimentalFlagEnabled(key: ExperimentalFlagKey): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return localStorage.getItem(key) === 'true';
  } catch {
    return false;
  }
}

export function setExperimentalFlagEnabled(key: ExperimentalFlagKey, enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, String(enabled));
  } catch {
    // Ignorar si localStorage no está disponible
  }
}

export interface ExperimentalCapabilities {
  webxrSupported: boolean;
  webcamRppgSupported: boolean;
  bleEmgSupported: boolean;
}

export function detectExperimentalCapabilities(): ExperimentalCapabilities {
  if (typeof navigator === 'undefined') {
    return { webxrSupported: false, webcamRppgSupported: false, bleEmgSupported: false };
  }
  const nav = navigator as Navigator & { xr?: unknown; bluetooth?: unknown };
  return {
    webxrSupported: Boolean(nav.xr),
    webcamRppgSupported: Boolean(nav.mediaDevices && typeof nav.mediaDevices.getUserMedia === 'function'),
    bleEmgSupported: Boolean(nav.bluetooth),
  };
}

/**
 * Estimador local de pulso cardíaco (BPM) por picos del canal verde (rPPG on-device).
 * Devuelve null si la señal es insuficiente o está fuera de rango fisiológico (45-160 BPM).
 */
export function estimateHeartRateBpmFromGreenChannel(
  samples: number[],
  sampleRateHz: number
): number | null {
  if (!Array.isArray(samples) || samples.length < 10 || sampleRateHz <= 0) return null;
  const mean = samples.reduce((acc, v) => acc + v, 0) / samples.length;
  const centered = samples.map((v) => v - mean);

  const peaks: number[] = [];
  for (let i = 1; i < centered.length - 1; i++) {
    if (centered[i] > 0 && centered[i] > centered[i - 1] && centered[i] >= centered[i + 1]) {
      if (peaks.length === 0 || (i - peaks[peaks.length - 1]) / sampleRateHz >= 0.35) {
        peaks.push(i);
      }
    }
  }
  if (peaks.length < 2) return null;

  let intervalSum = 0;
  for (let i = 1; i < peaks.length; i++) {
    intervalSum += (peaks[i] - peaks[i - 1]) / sampleRateHz;
  }
  const avgIntervalSec = intervalSum / (peaks.length - 1);
  if (avgIntervalSec <= 0) return null;

  const bpm = Math.round(60 / avgIntervalSec);
  if (bpm < 45 || bpm > 160) return null;
  return bpm;
}

/**
 * Normaliza la tensión muscular suprahioidea/laríngea (0..100%) a partir de muestras RMS EMG.
 */
export function computeNormalizedEmgTension(rmsSamples: number[]): number {
  if (!Array.isArray(rmsSamples) || rmsSamples.length === 0) return 0;
  const avg = rmsSamples.reduce((acc, v) => acc + Math.max(0, v), 0) / rmsSamples.length;
  return Math.min(100, Math.max(0, Math.round(avg * 100)));
}
