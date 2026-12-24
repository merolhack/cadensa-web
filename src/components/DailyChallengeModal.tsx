'use client';

import React, { useState } from 'react';
import {
  AdaptiveDailyGoal,
  computeAdaptiveDailyGoal,
  evaluateUserBadges,
  getUserLevelTitle,
  MAX_STREAK_FREEZES,
} from '@/lib/streaks';
import {
  DEFAULT_REMINDER_CONFIG,
  LocalReminderConfig,
  REMINDER_TIME_PRESETS,
  requestGentleNotificationPermission,
} from '@/lib/localReminders';
import { triggerHapticFeedback } from '@/lib/voiceDetection';

interface DailyChallengeModalProps {
  isOpen: boolean;
  onClose: () => void;
  streakDays: number;
  xpPoints: number;
  totalMinutes: number;
  streakFreezes?: number;
  freezeUsedRecently?: boolean;
  adaptiveGoal?: AdaptiveDailyGoal;
  reminderConfig?: LocalReminderConfig;
  onUpdateReminder?: (config: LocalReminderConfig) => void;
  hapticEnabled?: boolean;
  onStartChallenge?: () => void;
  onStartDailyChallenge?: () => void;
}

export const DailyChallengeModal: React.FC<DailyChallengeModalProps> = ({
  isOpen,
  onClose,
  streakDays,
  xpPoints,
  totalMinutes,
  streakFreezes = 1,
  freezeUsedRecently = false,
  adaptiveGoal,
  reminderConfig,
  onUpdateReminder,
  hapticEnabled = true,
  onStartChallenge,
  onStartDailyChallenge,
}) => {
  const [localReminder, setLocalReminder] = useState<LocalReminderConfig>(
    reminderConfig ?? DEFAULT_REMINDER_CONFIG
  );

  if (!isOpen) return null;

  const currentReminder = reminderConfig ?? localReminder;
  const effectiveGoal = adaptiveGoal ?? computeAdaptiveDailyGoal([], streakDays);

  const handleStart = () => {
    if (hapticEnabled) {
      triggerHapticFeedback(25);
    }
    onClose();
    if (onStartDailyChallenge) {
      onStartDailyChallenge();
    } else if (onStartChallenge) {
      onStartChallenge();
    }
  };

  const applyReminderChange = (next: LocalReminderConfig) => {
    if (onUpdateReminder) {
      onUpdateReminder(next);
    } else {
      setLocalReminder(next);
    }
  };

  const handleToggleReminder = async () => {
    const nextEnabled = !currentReminder.enabled;
    if (nextEnabled) {
      await requestGentleNotificationPermission();
    }
    if (hapticEnabled) {
      triggerHapticFeedback(20);
    }
    applyReminderChange({
      ...currentReminder,
      enabled: nextEnabled,
    });
  };

  const levelTitle = getUserLevelTitle(xpPoints);
  const badges = evaluateUserBadges(streakDays, totalMinutes);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="daily-challenge-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-zinc-950/85 backdrop-blur-md animate-fade-in"
    >
      <div className="relative w-full max-w-md max-h-[90vh] overflow-y-auto bg-zinc-900 border border-zinc-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5 text-left">
        {/* Botón Cerrar */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-11 h-11 rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-zinc-100 flex items-center justify-center text-sm transition-colors cursor-pointer"
          aria-label="Cerrar Reto Diario"
        >
          ✕
        </button>

        {/* Cabecera */}
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold mb-1">
            <span>🔥</span>
            <span>Reto Diario de Fluidez</span>
          </div>
          <h2 id="daily-challenge-title" className="text-xl sm:text-2xl font-black text-zinc-100">
            Tu Progreso de Hoy
          </h2>
          <p className="text-xs text-zinc-400">
            La constancia diaria reconfigura los circuitos motores del habla y reduce los bloqueos.
          </p>
        </div>

        {/* Tarjeta de Racha y Nivel */}
        <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-zinc-950/60 border border-zinc-800/80">
          <div className="space-y-1">
            <span className="text-[11px] text-zinc-400 font-medium">Racha Activa</span>
            <div className="flex items-center gap-1.5 text-xl font-black text-amber-400">
              <span>🔥</span>
              <span>{streakDays} {streakDays === 1 ? 'día' : 'días'}</span>
            </div>
            <span className="text-[10px] text-zinc-500">Práctica consecutiva</span>
          </div>
          <div className="space-y-1">
            <span className="text-[11px] text-zinc-400 font-medium">Nivel Clínico</span>
            <div className="text-sm font-bold text-cyan-300 truncate">
              {levelTitle}
            </div>
            <span className="text-[10px] text-emerald-400 font-mono">⭐ {xpPoints} XP</span>
          </div>
        </div>

        {/* Protector de Racha No Punitivo (Streak Freeze) */}
        <div className="p-3.5 rounded-2xl bg-cyan-950/30 border border-cyan-500/30 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
              <span>❄️</span>
              <span>Protector de Racha (Streak Freeze)</span>
            </span>
            <span className="text-xs font-mono font-bold text-cyan-200">
              {streakFreezes}/{MAX_STREAK_FREEZES} disponibles
            </span>
          </div>
          <p className="text-[11px] text-zinc-300 leading-relaxed">
            {freezeUsedRecently
              ? 'Tu Protector de Racha cuidó tu último día de descanso. Tu racha, XP e insignias siguen intactos.'
              : 'Tu racha se protege en días de descanso sin perder XP ni insignias. Ganas +1 cada 3 días seguidos.'}
          </p>
        </div>

        {/* Meta Adaptativa del Día según Historial */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-950/40 via-zinc-900 to-zinc-900 border border-emerald-500/30 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-emerald-300 uppercase tracking-wide flex items-center gap-1.5">
              <span>🎯</span>
              <span>{effectiveGoal.label}</span>
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono">
              +{effectiveGoal.bonusXp} XP
            </span>
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-zinc-100">
              Meta adaptativa: {effectiveGoal.targetMinutes} {effectiveGoal.targetMinutes === 1 ? 'minuto' : 'minutos'} a {effectiveGoal.recommendedBpm} BPM
            </h3>
            <p className="text-xs text-zinc-300 leading-relaxed">
              {effectiveGoal.rationale}
            </p>
          </div>
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] text-zinc-400">
              <span>Progreso hoy: {effectiveGoal.completedTodayMinutes} / {effectiveGoal.targetMinutes} min</span>
              <span className="text-emerald-300 font-semibold">{effectiveGoal.progressPercent}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-zinc-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-cyan-400 transition-all duration-300"
                style={{ width: `${effectiveGoal.progressPercent}%` }}
              />
            </div>
          </div>
          <p className="text-[11px] text-emerald-300/90">
            Sin penalizaciones por errores ni disfluencias — cada práctica suma.
          </p>
        </div>

        {/* Recordatorio Local No Intrusivo */}
        <div className="p-3.5 rounded-2xl bg-zinc-950/60 border border-zinc-800/80 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="text-xs font-bold text-zinc-200 flex items-center gap-1.5">
                <span>🔔</span>
                <span>Recordatorio Local Suave</span>
              </span>
              <p className="text-[11px] text-zinc-400">
                100% local en tu dispositivo, sin spam.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={currentReminder.enabled}
              aria-label="Activar recordatorio local suave"
              onClick={handleToggleReminder}
              className={`min-h-[44px] min-w-[52px] px-3 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                currentReminder.enabled
                  ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                  : 'bg-zinc-900 border-zinc-700 text-zinc-400'
              }`}
            >
              {currentReminder.enabled ? 'Activo' : 'Inactivo'}
            </button>
          </div>
          {currentReminder.enabled && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {REMINDER_TIME_PRESETS.map((preset) => (
                <button
                  key={preset.time}
                  type="button"
                  onClick={() => applyReminderChange({ ...currentReminder, time: preset.time })}
                  className={`min-h-[36px] px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer transition-colors ${
                    currentReminder.time === preset.time
                      ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {preset.label} ({preset.time})
                </button>
              ))}
              <label className="flex items-center gap-1.5 text-[11px] text-zinc-400 ml-auto">
                <span>Hora:</span>
                <input
                  type="time"
                  aria-label="Hora de recordatorio local"
                  value={currentReminder.time}
                  onChange={(e) => applyReminderChange({ ...currentReminder, time: e.target.value })}
                  className="bg-zinc-900 border border-zinc-700 rounded-lg px-2 py-1 text-zinc-200 text-xs"
                />
              </label>
            </div>
          )}
        </div>

        {/* Insignias Desbloqueadas */}
        <div className="space-y-2">
          <span className="text-xs font-bold text-zinc-300 uppercase tracking-wide">
            Insignias y Logros Clínicos
          </span>
          <div className="grid grid-cols-2 gap-2">
            {badges.map((b) => (
              <div
                key={b.id}
                className={`p-2.5 rounded-xl border flex items-center gap-2 text-xs transition-all ${
                  b.unlocked
                    ? 'bg-zinc-800/80 border-emerald-500/40 text-zinc-200'
                    : 'bg-zinc-950/40 border-zinc-800/40 text-zinc-500 opacity-60'
                }`}
              >
                <span className="text-lg">{b.icon}</span>
                <div className="overflow-hidden">
                  <div className="font-bold truncate text-[11px]">{b.title}</div>
                  <div className="text-[10px] text-zinc-400 truncate">{b.unlocked ? 'Desbloqueado' : 'Pendiente'}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Botón de Acción Principal */}
        <div className="pt-2">
          <button
            onClick={handleStart}
            className="w-full min-h-[48px] py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-zinc-950 font-black text-sm shadow-[0_0_20px_rgba(16,185,129,0.3)] transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <span>⚡</span>
            <span>Aceptar Reto y Empezar (60s)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
