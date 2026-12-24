import { describe, it, expect } from 'vitest';
import {
  calculateSessionXP,
  getUserLevelTitle,
  evaluateUserBadges,
  evaluateStreakWithFreeze,
  computeAdaptiveDailyGoal,
  MAX_STREAK_FREEZES,
} from './streaks';

describe('Gamification & Streaks Engine - Unit Tests', () => {
  describe('calculateSessionXP', () => {
    it('debe calcular XP proporcional a la duración y precisión', () => {
      // 2 minutos (120s) a 100% de precisión: 2 * 25 * 1.0 = 50 XP
      expect(calculateSessionXP(120, 100)).toBe(50);

      // 1 minuto (60s) a 80% de precisión: 1 * 25 * 0.8 = 20 XP
      expect(calculateSessionXP(60, 80)).toBe(20);
    });
  });

  describe('getUserLevelTitle', () => {
    it('debe asignar el título de nivel adecuado según los puntos XP', () => {
      expect(getUserLevelTitle(50)).toBe('Iniciado en Cadencia');
      expect(getUserLevelTitle(250)).toBe('Entrenador Constante');
      expect(getUserLevelTitle(600)).toBe('Hablante Fluido');
      expect(getUserLevelTitle(1200)).toBe('Maestro del Ritmo');
    });
  });

  describe('evaluateUserBadges', () => {
    it('debe desbloquear insignias según los días de racha y minutos', () => {
      const badgesNew = evaluateUserBadges(0, 0);
      expect(badgesNew.every((b) => !b.unlocked)).toBe(true);

      const badgesActive = evaluateUserBadges(4, 35);
      const firstBeat = badgesActive.find((b) => b.id === 'first_beat');
      const streak3 = badgesActive.find((b) => b.id === 'streak_3');
      const master30 = badgesActive.find((b) => b.id === 'master_30m');

      expect(firstBeat?.unlocked).toBe(true);
      expect(streak3?.unlocked).toBe(true);
      expect(master30?.unlocked).toBe(true);
    });
  });

  describe('evaluateStreakWithFreeze (Core Loop no punitivo)', () => {
    it('debe activar Streak Freeze en 1 día de descanso (diffDays === 2) sin reiniciar racha', () => {
      const today = new Date('2026-12-23T12:00:00');
      const res = evaluateStreakWithFreeze({
        currentStreak: 4,
        lastPracticeDate: '2026-12-21',
        freezesAvailable: 2,
        today,
        completingSessionToday: true,
      });

      expect(res.freezeUsed).toBe(true);
      expect(res.streakPreserved).toBe(true);
      expect(res.wasReset).toBe(false);
      expect(res.newStreak).toBe(5);
      expect(res.remainingFreezes).toBe(1);
    });

    it('debe otorgar +1 Streak Freeze cada 3 días consecutivos hasta el máximo', () => {
      const today = new Date('2026-12-23T12:00:00');
      const res = evaluateStreakWithFreeze({
        currentStreak: 2,
        lastPracticeDate: '2026-12-22',
        freezesAvailable: 1,
        today,
        completingSessionToday: true,
      });

      expect(res.newStreak).toBe(3);
      expect(res.earnedNewFreeze).toBe(true);
      expect(res.remainingFreezes).toBe(Math.min(MAX_STREAK_FREEZES, 2));
    });

    it('debe mostrar mensaje empático sin penalizar XP ante pausas largas sin protectores', () => {
      const today = new Date('2026-12-23T12:00:00');
      const res = evaluateStreakWithFreeze({
        currentStreak: 5,
        lastPracticeDate: '2026-12-18',
        freezesAvailable: 0,
        today,
        completingSessionToday: true,
      });

      expect(res.wasReset).toBe(true);
      expect(res.newStreak).toBe(1);
      expect(res.empatheticMessage).toContain('XP e insignias siguen intactos');
    });
  });

  describe('computeAdaptiveDailyGoal', () => {
    it('debe recomendar Meta Suave (1 min, 85 BPM) con historial inicial o bajo', () => {
      const today = new Date('2026-12-23T12:00:00');
      const goal = computeAdaptiveDailyGoal([], 1, today);
      expect(goal.tier).toBe('suave');
      expect(goal.targetMinutes).toBe(1);
      expect(goal.recommendedBpm).toBe(85);
      expect(goal.isGoalMet).toBe(false);
    });

    it('debe escalar a Meta Constante (3 min) y Meta Avanzada (5 min) según historial reciente', () => {
      const today = new Date('2026-12-23T12:00:00');
      const constHistory = [
        { durationSeconds: 120, completedAt: '2026-12-20T10:00:00Z' },
        { durationSeconds: 120, completedAt: '2026-12-21T10:00:00Z' },
        { durationSeconds: 120, completedAt: '2026-12-22T10:00:00Z' },
      ];
      const goalConst = computeAdaptiveDailyGoal(constHistory, 3, today);
      expect(goalConst.tier).toBe('constante');
      expect(goalConst.targetMinutes).toBe(3);

      const advHistory = [
        { durationSeconds: 300, completedAt: '2026-12-18T10:00:00Z' },
        { durationSeconds: 300, completedAt: '2026-12-19T10:00:00Z' },
        { durationSeconds: 300, completedAt: '2026-12-20T10:00:00Z' },
        { durationSeconds: 300, completedAt: '2026-12-21T10:00:00Z' },
        { durationSeconds: 300, completedAt: '2026-12-22T10:00:00Z' },
        { durationSeconds: 300, completedAt: '2026-12-23T10:00:00Z' },
      ];
      const goalAdv = computeAdaptiveDailyGoal(advHistory, 6, today);
      expect(goalAdv.tier).toBe('avanzado');
      expect(goalAdv.targetMinutes).toBe(5);
      expect(goalAdv.isGoalMet).toBe(true);
      expect(goalAdv.progressPercent).toBe(100);
    });
  });
});
