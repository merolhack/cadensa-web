/**
 * Cadensa Gamification & Badges Engine
 * Sistema de puntos de experiencia (XP), niveles de fluidez y logros clínicos.
 */

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
}

export interface UserStats {
  currentStreak: number;
  totalMinutes: number;
  xpPoints: number;
  averageAccuracy: number;
  levelTitle: string;
}

/**
 * Calcula los puntos de experiencia (XP) ganados en una sesión.
 */
export function calculateSessionXP(durationSeconds: number, accuracyScore: number): number {
  const baseMinutes = Math.max(1, Math.round(durationSeconds / 60));
  const accuracyMultiplier = Math.max(0.5, accuracyScore / 100);
  return Math.round(baseMinutes * 25 * accuracyMultiplier);
}

/**
 * Determina el título de nivel del usuario según sus puntos de experiencia.
 */
export function getUserLevelTitle(xp: number): string {
  if (xp >= 1000) return 'Maestro del Ritmo';
  if (xp >= 500) return 'Hablante Fluido';
  if (xp >= 200) return 'Entrenador Constante';
  return 'Iniciado en Cadencia';
}

/**
 * Evalúa los logros e insignias clínicas desbloqueadas por el usuario.
 */
export function evaluateUserBadges(streakDays: number, totalMinutes: number): Badge[] {
  return [
    {
      id: 'first_beat',
      title: 'Primer Pulso',
      description: 'Completaste tu primera sesión de entrenamiento.',
      icon: '🎵',
      unlocked: totalMinutes > 0,
    },
    {
      id: 'streak_3',
      title: 'Hábito en Marcha',
      description: '3 días consecutivos de práctica rítmica.',
      icon: '🔥',
      unlocked: streakDays >= 3,
    },
    {
      id: 'streak_7',
      title: 'Constancia de Acero',
      description: '7 días de racha ininterrumpida.',
      icon: '⚡',
      unlocked: streakDays >= 7,
    },
    {
      id: 'master_30m',
      title: 'Neuroplasticidad Activa',
      description: 'Acumulaste 30 minutos de habla silábica.',
      icon: '🧠',
      unlocked: totalMinutes >= 30,
    },
  ];
}

export const MAX_STREAK_FREEZES = 2;
export const STORAGE_KEYS = {
  STREAK_FREEZES: 'cadensa_streak_freezes',
  LAST_PRACTICE_DATE: 'cadensa_last_practice_date',
  SESSIONS: 'cadensa_sessions',
} as const;

export interface SessionHistoryEntry {
  durationSeconds: number;
  completedAt: string;
}

export type AdaptiveGoalTier = 'suave' | 'constante' | 'avanzado';

export interface AdaptiveDailyGoal {
  tier: AdaptiveGoalTier;
  label: string;
  targetMinutes: number;
  targetSeconds: number;
  recommendedBpm: number;
  bonusXp: number;
  rationale: string;
  completedTodayMinutes: number;
  progressPercent: number;
  isGoalMet: boolean;
}

export interface StreakFreezeEvaluation {
  newStreak: number;
  freezeUsed: boolean;
  streakPreserved: boolean;
  remainingFreezes: number;
  earnedNewFreeze: boolean;
  wasReset: boolean;
  empatheticMessage: string;
}

function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseIsoDayStart(isoStr: string): number {
  const datePart = isoStr.slice(0, 10);
  const [y, m, d] = datePart.split('-').map(Number);
  return Date.UTC(y, (m || 1) - 1, d || 1);
}

/**
 * Evalúa la racha diaria de forma no punitiva con soporte de Streak Freeze.
 * Jamás penaliza XP ni insignias ante pausas; en 1 día de descanso usa protector si hay disponible.
 */
export function evaluateStreakWithFreeze(params: {
  currentStreak: number;
  lastPracticeDate: string | null;
  freezesAvailable: number;
  today?: Date;
  completingSessionToday?: boolean;
}): StreakFreezeEvaluation {
  const {
    currentStreak,
    lastPracticeDate,
    freezesAvailable,
    today = new Date(),
    completingSessionToday = true,
  } = params;

  const clampedFreezes = Math.max(0, Math.min(MAX_STREAK_FREEZES, freezesAvailable));

  if (!lastPracticeDate) {
    const newStreak = completingSessionToday ? 1 : 0;
    return {
      newStreak,
      freezeUsed: false,
      streakPreserved: false,
      remainingFreezes: clampedFreezes,
      earnedNewFreeze: false,
      wasReset: false,
      empatheticMessage: completingSessionToday
        ? '¡Primer paso dado! Cada respiro y cada sílaba suman a tu ritmo.'
        : 'Cuando estés listo, 60 segundos bastan para iniciar tu racha sin presión.',
    };
  }

  const todayUtc = parseIsoDayStart(toIsoDate(today));
  const lastUtc = parseIsoDayStart(lastPracticeDate);
  const diffDays = Math.round((todayUtc - lastUtc) / (1000 * 60 * 60 * 24));

  if (diffDays <= 0) {
    return {
      newStreak: Math.max(1, currentStreak),
      freezeUsed: false,
      streakPreserved: true,
      remainingFreezes: clampedFreezes,
      earnedNewFreeze: false,
      wasReset: false,
      empatheticMessage: 'Ya practicaste hoy. Tu ritmo y tu racha están cuidados.',
    };
  }

  if (diffDays === 1) {
    if (!completingSessionToday) {
      return {
        newStreak: currentStreak,
        freezeUsed: false,
        streakPreserved: true,
        remainingFreezes: clampedFreezes,
        earnedNewFreeze: false,
        wasReset: false,
        empatheticMessage: 'Tu racha sigue activa hoy; 60 segundos suaves la harán crecer.',
      };
    }

    const newStreak = currentStreak + 1;
    const canEarnFreeze = newStreak % 3 === 0 && clampedFreezes < MAX_STREAK_FREEZES;
    const remainingFreezes = canEarnFreeze ? clampedFreezes + 1 : clampedFreezes;

    return {
      newStreak,
      freezeUsed: false,
      streakPreserved: true,
      remainingFreezes,
      earnedNewFreeze: canEarnFreeze,
      wasReset: false,
      empatheticMessage: canEarnFreeze
        ? `¡${newStreak} días seguidos! Ganaste +1 Protector de Racha (Streak Freeze).`
        : `¡${newStreak} días de constancia! Tu fluidez se fortalece paso a paso.`,
    };
  }

  if (diffDays === 2 && clampedFreezes > 0) {
    const remainingFreezes = clampedFreezes - 1;
    const newStreak = completingSessionToday ? currentStreak + 1 : currentStreak;
    return {
      newStreak,
      freezeUsed: true,
      streakPreserved: true,
      remainingFreezes,
      earnedNewFreeze: false,
      wasReset: false,
      empatheticMessage:
        'Tu Protector de Racha cuidó tu día de descanso. ¡Tu progreso sigue intacto!',
    };
  }

  const newStreak = completingSessionToday ? 1 : 0;
  return {
    newStreak,
    freezeUsed: false,
    streakPreserved: false,
    remainingFreezes: clampedFreezes,
    earnedNewFreeze: false,
    wasReset: true,
    empatheticMessage:
      'Cada pausa es parte del proceso; tu XP e insignias siguen intactos. Retoma a tu ritmo.',
  };
}

/**
 * Calcula una meta diaria adaptativa y empática según el historial reciente (últimos 7 días).
 */
export function computeAdaptiveDailyGoal(
  history: SessionHistoryEntry[],
  currentStreak: number,
  today = new Date()
): AdaptiveDailyGoal {
  const todayIso = toIsoDate(today);
  const todayUtc = parseIsoDayStart(todayIso);
  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;

  let recentCount = 0;
  let recentTotalSeconds = 0;
  let todaySeconds = 0;

  for (const entry of history) {
    if (!entry || !entry.completedAt) continue;
    const entryUtc = parseIsoDayStart(entry.completedAt);
    const ageMs = todayUtc - entryUtc;
    const dur = Math.max(0, Number(entry.durationSeconds) || 0);

    if (entry.completedAt.slice(0, 10) === todayIso) {
      todaySeconds += dur;
    }
    if (ageMs >= 0 && ageMs <= sevenDaysMs) {
      recentCount += 1;
      recentTotalSeconds += dur;
    }
  }

  const avgMinutes = recentCount > 0 ? recentTotalSeconds / 60 / recentCount : 0;
  const completedTodayMinutes = Math.round((todaySeconds / 60) * 10) / 10;

  let tier: AdaptiveGoalTier = 'suave';
  let label = 'Meta Suave';
  let targetMinutes = 1;
  let recommendedBpm = 85;
  let bonusXp = 25;
  let rationale = 'Ideal para retomar o construir hábito sin presión clínica (1 min a 85 BPM).';

  if (recentCount >= 6 && avgMinutes >= 4 && currentStreak >= 3) {
    tier = 'avanzado';
    label = 'Meta Avanzada';
    targetMinutes = 5;
    recommendedBpm = 95;
    bonusXp = 60;
    rationale = 'Tu constancia reciente permite consolidar 5 min de habla fluida a 95 BPM.';
  } else if (recentCount >= 3 && currentStreak >= 2) {
    tier = 'constante';
    label = 'Meta Constante';
    targetMinutes = 3;
    recommendedBpm = 90;
    bonusXp = 40;
    rationale = 'Ritmo equilibrado según tu última semana: 3 min suaves a 90 BPM.';
  }

  const targetSeconds = targetMinutes * 60;
  const progressPercent = Math.min(100, Math.round((todaySeconds / targetSeconds) * 100));

  return {
    tier,
    label,
    targetMinutes,
    targetSeconds,
    recommendedBpm,
    bonusXp,
    rationale,
    completedTodayMinutes,
    progressPercent,
    isGoalMet: todaySeconds >= targetSeconds,
  };
}

export function loadStreakFreezeCount(): number {
  if (typeof window === 'undefined') return 1;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.STREAK_FREEZES);
    if (raw === null) return 1;
    const parsed = Number(raw);
    if (Number.isNaN(parsed)) return 1;
    return Math.max(0, Math.min(MAX_STREAK_FREEZES, parsed));
  } catch {
    return 1;
  }
}

export function saveStreakFreezeCount(count: number): void {
  if (typeof window === 'undefined') return;
  try {
    const clamped = Math.max(0, Math.min(MAX_STREAK_FREEZES, count));
    localStorage.setItem(STORAGE_KEYS.STREAK_FREEZES, String(clamped));
  } catch {
    // Ignorar excepciones de localStorage
  }
}

export function loadLocalSessionHistory(): SessionHistoryEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SESSIONS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => item && typeof item.completedAt === 'string')
      .map((item) => ({
        durationSeconds: Number(item.durationSeconds) || 0,
        completedAt: item.completedAt,
      }));
  } catch {
    return [];
  }
}
