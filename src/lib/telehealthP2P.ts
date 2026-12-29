/**
 * Cadensa Peer-to-Peer Telehealth & Real-Time Sync Engine
 * Facilita sesiones de fonoaudiología remota encriptada de extremo a extremo (E2EE)
 * con metrónomo sincronizado maestro-esclavo y latencia sub-30ms vía WebRTC DataChannel.
 */

export type TelehealthRole = 'therapist' | 'patient';

export type TelehealthConnectionState = 'disconnected' | 'connected' | 'reconnecting' | 'failed';

export type TelehealthMessageType =
  | 'METRONOME_START'
  | 'METRONOME_STOP'
  | 'BEAT_PULSE'
  | 'ACCURACY_FEEDBACK'
  | 'DUO_METRICS_SYNC'
  | 'PING'
  | 'PONG';

export interface TelehealthMessage {
  type: TelehealthMessageType;
  senderRole: TelehealthRole;
  timestamp: number;
  payload?: {
    bpm?: number;
    beatIndex?: number;
    score?: number;
    diffMs?: number;
    label?: string;
    rttMs?: number;
    f1Hz?: number;
    f2Hz?: number;
    ddkRateSylPerSec?: number;
  };
}

export interface TelehealthRoomSession {
  roomCode: string;
  role: TelehealthRole;
  isConnected: boolean;
  rttMs: number;
  remoteBpm: number;
  isRemotePlaying: boolean;
}

/**
 * Genera un código de sala clínica fonoaudiológica formateado (ej: CAD-7482).
 */
export function generateTelehealthRoomCode(): string {
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `CAD-${randomNum}`;
}

/**
 * Serializa un mensaje de sincronización para su transmisión por RTCDataChannel.
 */
export function serializeTelehealthMessage(message: TelehealthMessage): string {
  return JSON.stringify(message);
}

/**
 * Parsea y valida un mensaje entrante de telepráctica.
 */
export function parseTelehealthMessage(rawJson: string): TelehealthMessage | null {
  try {
    const parsed = JSON.parse(rawJson);
    if (!parsed || typeof parsed.type !== 'string' || !parsed.senderRole) {
      return null;
    }
    return parsed as TelehealthMessage;
  } catch {
    return null;
  }
}

/**
 * Procesa un paquete PING o PONG y calcula la latencia de ida y vuelta (RTT) en milisegundos.
 */
export function calculateRoundTripLatency(pingSendTimestamp: number, currentTimestamp: number): number {
  if (currentTimestamp <= pingSendTimestamp) return 0;
  return Math.round(currentTimestamp - pingSendTimestamp);
}

/**
 * Crea un mensaje de pulso rítmico para sincronizar al paciente en el compás del terapeuta.
 */
export function createBeatPulseMessage(
  role: TelehealthRole,
  bpm: number,
  beatIndex: number
): TelehealthMessage {
  return {
    type: 'BEAT_PULSE',
    senderRole: role,
    timestamp: Date.now(),
    payload: {
      bpm,
      beatIndex,
    },
  };
}

/**
 * Crea un mensaje de feedback de precisión silábica para monitoreo del terapeuta.
 */
export function createAccuracyFeedbackMessage(
  role: TelehealthRole,
  score: number,
  diffMs: number,
  label: string
): TelehealthMessage {
  return {
    type: 'ACCURACY_FEEDBACK',
    senderRole: role,
    timestamp: Date.now(),
    payload: {
      score,
      diffMs,
      label,
    },
  };
}

/**
 * Crea un paquete de sincronización clínica en Modo Dúo (BPM, formantes F1/F2 y tasa DDK).
 */
export function createDuoMetricsSyncMessage(
  role: TelehealthRole,
  metrics: {
    bpm: number;
    f1Hz?: number;
    f2Hz?: number;
    ddkRateSylPerSec?: number;
  }
): TelehealthMessage {
  return {
    type: 'DUO_METRICS_SYNC',
    senderRole: role,
    timestamp: Date.now(),
    payload: {
      bpm: metrics.bpm,
      f1Hz: metrics.f1Hz,
      f2Hz: metrics.f2Hz,
      ddkRateSylPerSec: metrics.ddkRateSylPerSec,
    },
  };
}

/**
 * Traduce el estado ICE nativo de WebRTC (`RTCIceConnectionState`) al estado amigable de UI.
 * Permite degradación empática sin requerir servidores TURN pagos.
 */
export function mapIceConnectionState(iceState: string): TelehealthConnectionState {
  switch ((iceState || '').toLowerCase()) {
    case 'connected':
    case 'completed':
      return 'connected';
    case 'checking':
    case 'disconnected':
      return 'reconnecting';
    case 'failed':
      return 'failed';
    case 'new':
    case 'closed':
    default:
      return 'disconnected';
  }
}

export interface TelehealthReconnectSnapshot {
  roomCode: string;
  role: TelehealthRole;
  bpm: number;
  techniqueId: string;
  iceRestart: true;
  createdAt: number;
}

/**
 * Genera una instantánea local de renegociación SDP (sin TURN pago ni PII)
 * preservando el tempo (BPM) y la técnica activa para reanudar la sesión en 1 clic.
 */
export function createReconnectOfferSnapshot(
  roomCode: string,
  role: TelehealthRole,
  bpm: number,
  techniqueId = 'sts'
): TelehealthReconnectSnapshot {
  return {
    roomCode,
    role,
    bpm,
    techniqueId,
    iceRestart: true,
    createdAt: Date.now(),
  };
}

