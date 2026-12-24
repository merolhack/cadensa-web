'use client';

import React, { useState } from 'react';
import {
  EmotionalCheckinEntry,
  FEARED_SITUATION_PRESETS,
  getDefusionPromptForTension,
  TENSION_LEVEL_META,
  TensionLevel,
} from '@/lib/emotionalCheckinService';
import { WeeklyTensionChart } from './WeeklyTensionChart';

interface EmotionalCheckinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: { tensionLevel: TensionLevel; fearedSituation: string }) => Promise<void> | void;
  history?: EmotionalCheckinEntry[];
  isAuthenticated?: boolean;
}

const LEVELS: TensionLevel[] = [1, 2, 3, 4, 5];

export const EmotionalCheckinModal: React.FC<EmotionalCheckinModalProps> = ({
  isOpen,
  onClose,
  onSave,
  history = [],
  isAuthenticated = false,
}) => {
  const [tensionLevel, setTensionLevel] = useState<TensionLevel>(2);
  const [selectedPreset, setSelectedPreset] = useState<string>('Ninguna en especial');
  const [customSituation, setCustomSituation] = useState<string>('');
  const [isSaving, setIsSaving] = useState<boolean>(false);

  if (!isOpen) return null;

  const defusionPrompt = getDefusionPromptForTension(tensionLevel);
  const effectiveSituation = customSituation.trim() || selectedPreset;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;
    setIsSaving(true);
    try {
      await onSave({
        tensionLevel,
        fearedSituation: effectiveSituation,
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="emotional-checkin-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-zinc-950/85 backdrop-blur-md animate-fade-in"
    >
      <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto bg-zinc-900 border border-zinc-800 rounded-3xl p-6 sm:p-7 shadow-2xl space-y-5 text-left">
        {/* Botón Cerrar */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 w-11 h-11 rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-zinc-100 flex items-center justify-center text-sm transition-colors cursor-pointer"
          aria-label="Cerrar registro emocional"
        >
          ✕
        </button>

        {/* Cabecera */}
        <div className="space-y-1 pr-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
            <span>🧠</span>
            <span>Cierre Emocional ACT / CBT</span>
          </div>
          <h2 id="emotional-checkin-title" className="text-xl font-black text-zinc-100">
            ¿Cómo sentiste tu tensión al hablar?
          </h2>
          <p className="text-xs text-zinc-400">
            Autorregistro sin juicio para entrenar aceptación y reducir la evitación comunicativa.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Micro-escala subjetiva 1 a 5 */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-zinc-200 block">
              Nivel de tensión percibida (1 = calma, 5 = muy alta)
            </span>
            <div className="grid grid-cols-5 gap-2">
              {LEVELS.map((lvl) => {
                const active = tensionLevel === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setTensionLevel(lvl)}
                    className={`min-h-[48px] px-1.5 py-2 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                      active
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200 shadow-md'
                        : 'bg-zinc-950/60 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    <span className="text-base font-black">{lvl}</span>
                    <span className="text-[10px] leading-tight">{TENSION_LEVEL_META[lvl].shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tarjeta de Defusión Cognitiva ACT/CBT */}
          <div className="p-3.5 rounded-2xl bg-cyan-950/30 border border-cyan-500/30 space-y-1">
            <span className="text-[11px] font-bold text-cyan-300 uppercase tracking-wide block">
              Defusión Cognitiva (ACT / CBT)
            </span>
            <p className="text-xs text-zinc-200 leading-relaxed">{defusionPrompt}</p>
          </div>

          {/* Situación temida opcional */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-zinc-200 block">
              Situación temida o contexto (opcional)
            </span>
            <div className="flex flex-wrap gap-1.5">
              {FEARED_SITUATION_PRESETS.map((preset) => {
                const selected = selectedPreset === preset && !customSituation.trim();
                return (
                  <button
                    key={preset}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      setSelectedPreset(preset);
                      setCustomSituation('');
                    }}
                    className={`min-h-[36px] px-2.5 py-1 rounded-xl border text-[11px] font-semibold transition-colors cursor-pointer ${
                      selected
                        ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                        : 'bg-zinc-950/60 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {preset}
                  </button>
                );
              })}
            </div>
            <input
              type="text"
              value={customSituation}
              onChange={(e) => setCustomSituation(e.target.value)}
              placeholder="Otra situación específica (ej. pedir un café, presentar mi proyecto)..."
              aria-label="Otra situación temida"
              className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500/60"
            />
          </div>

          {/* Tendencia semanal */}
          <WeeklyTensionChart entries={history} />

          {/* Estado de privacidad Zero Trust */}
          <p className="text-[11px] text-zinc-400 flex items-center gap-1.5">
            <span>🔒</span>
            <span>
              {isAuthenticated
                ? 'Privacidad Zero Trust: guardado en tu dispositivo y sincronizado en tu cuenta (RLS).'
                : 'Privacidad Zero Trust: guardado solo en este dispositivo (inicia sesión para sincronizar entre dispositivos).'}
            </span>
          </p>

          {/* Botones de acción */}
          <div className="pt-1 flex flex-col sm:flex-row gap-2.5">
            <button
              type="submit"
              disabled={isSaving}
              className="flex-1 min-h-[48px] px-5 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-zinc-950 font-black text-sm transition-all cursor-pointer disabled:opacity-60"
            >
              {isSaving ? 'Guardando...' : 'Guardar registro emocional'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[48px] px-4 py-3 rounded-2xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-semibold text-sm transition-colors cursor-pointer"
            >
              Omitir por ahora
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
