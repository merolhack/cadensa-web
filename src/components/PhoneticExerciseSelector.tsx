'use client';

import React, { useMemo, useState } from 'react';
import {
  CanonicalDialectId,
  DIALECT_LABELS,
  EXERCISE_LEVEL_META,
  EXERCISE_LEVEL_ORDER,
  ExerciseLevel,
  GeneratedExercise,
  generateGraduatedProgression,
  generatePhoneticExercises,
  PHONETIC_TARGET_META,
  PhoneticTargetGroup,
  SUPPORTED_DIALECTS,
} from '@/lib/phoneticTextGenerator';

interface PhoneticExerciseSelectorProps {
  onApplyExercises: (exercises: GeneratedExercise[], recommendedBpm: number) => void;
  initialDialect?: CanonicalDialectId;
}

const TARGET_GROUPS = Object.keys(PHONETIC_TARGET_META) as PhoneticTargetGroup[];

export const PhoneticExerciseSelector: React.FC<PhoneticExerciseSelectorProps> = ({
  onApplyExercises,
  initialDialect = 'mx_central',
}) => {
  const [targetGroup, setTargetGroup] = useState<PhoneticTargetGroup>('bilabial_stops');
  const [dialectId, setDialectId] = useState<CanonicalDialectId>(initialDialect);
  const [level, setLevel] = useState<ExerciseLevel>('sentences');

  const previewExercise = useMemo(() => {
    const list = generatePhoneticExercises({
      targetGroup,
      dialectId,
      level,
      count: 1,
    });
    return list[0];
  }, [targetGroup, dialectId, level]);

  const handleApplySingle = () => {
    if (!previewExercise) return;
    onApplyExercises([previewExercise], previewExercise.phoneticAnalysis.recommendedBpm);
  };

  const handleApplyProgression = () => {
    const progression = generateGraduatedProgression({ targetGroup, dialectId });
    if (progression.length === 0) return;
    onApplyExercises(progression, progression[0].phoneticAnalysis.recommendedBpm);
  };

  return (
    <div className="space-y-4 text-left" data-testid="phonetic-exercise-selector">
      {/* 1. Selección de Fonema Objetivo */}
      <div className="space-y-1.5">
        <span className="text-[11px] font-bold text-zinc-300 uppercase tracking-wide block">
          1. Fonema o grupo articulatorio diana
        </span>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          {TARGET_GROUPS.map((group) => {
            const meta = PHONETIC_TARGET_META[group];
            const active = targetGroup === group;
            return (
              <button
                key={group}
                type="button"
                aria-pressed={active}
                onClick={() => setTargetGroup(group)}
                className={`min-h-[44px] px-2.5 py-1.5 rounded-xl border text-left transition-colors cursor-pointer ${
                  active
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                    : 'bg-zinc-950/60 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <div className="text-[11px] font-bold leading-tight">{meta.label}</div>
                <div className="text-[10px] font-mono text-zinc-400">{meta.ipa}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Selección de Dialecto Hispano */}
      <div className="space-y-1.5">
        <span className="text-[11px] font-bold text-zinc-300 uppercase tracking-wide block">
          2. Variedad dialectal (100% local)
        </span>
        <div className="flex flex-wrap gap-1.5">
          {SUPPORTED_DIALECTS.map((d) => {
            const meta = DIALECT_LABELS[d];
            const active = dialectId === d;
            return (
              <button
                key={d}
                type="button"
                aria-pressed={active}
                onClick={() => setDialectId(d)}
                className={`min-h-[40px] px-3 py-1 rounded-xl border text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${
                  active
                    ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                    : 'bg-zinc-950/60 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <span>{meta.flag}</span>
                <span>{meta.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Progresión Graduada */}
      <div className="space-y-1.5">
        <span className="text-[11px] font-bold text-zinc-300 uppercase tracking-wide block">
          3. Nivel de progresión graduada
        </span>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          {EXERCISE_LEVEL_ORDER.map((lvl) => {
            const active = level === lvl;
            return (
              <button
                key={lvl}
                type="button"
                aria-pressed={active}
                onClick={() => setLevel(lvl)}
                className={`min-h-[40px] px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                    : 'bg-zinc-950/60 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {EXERCISE_LEVEL_META[lvl].label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Vista Previa y Métricas */}
      {previewExercise && (
        <div className="p-3.5 rounded-2xl bg-zinc-950/80 border border-zinc-800 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-400">
            <span>
              Densidad diana:{' '}
              <strong className="text-emerald-300">
                {previewExercise.phoneticAnalysis.targetDensity}%
              </strong>
            </span>
            <span>
              Dificultad:{' '}
              <strong className="text-cyan-300">
                {previewExercise.phoneticAnalysis.difficultyScore}/100
              </strong>
            </span>
            <span>
              BPM sugerido:{' '}
              <strong className="text-amber-300">
                {previewExercise.phoneticAnalysis.recommendedBpm} BPM
              </strong>
            </span>
          </div>
          <p className="text-xs sm:text-sm text-zinc-100 font-medium leading-relaxed">
            “{previewExercise.text}”
          </p>
          <p className="text-[11px] text-zinc-400">{previewExercise.tips}</p>
        </div>
      )}

      {/* Acciones */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={handleApplySingle}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black text-xs transition-colors cursor-pointer"
        >
          Aplicar frase a la práctica
        </button>
        <button
          type="button"
          onClick={handleApplyProgression}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-cyan-500/40 text-cyan-300 font-bold text-xs transition-colors cursor-pointer"
        >
          Cargar progresión (4 niveles)
        </button>
      </div>
    </div>
  );
};
