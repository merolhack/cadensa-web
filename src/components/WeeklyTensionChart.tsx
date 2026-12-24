'use client';

import React from 'react';
import {
  computeWeeklyTensionTrend,
  EmotionalCheckinEntry,
} from '@/lib/emotionalCheckinService';

interface WeeklyTensionChartProps {
  entries: EmotionalCheckinEntry[];
}

function getBarColor(avg: number | null): string {
  if (avg === null) return 'bg-zinc-800';
  if (avg <= 2.4) return 'bg-emerald-400';
  if (avg <= 3.4) return 'bg-amber-400';
  return 'bg-rose-400';
}

function getTrendBadge(direction: ReturnType<typeof computeWeeklyTensionTrend>['trendDirection']) {
  switch (direction) {
    case 'improving':
      return {
        text: 'Tendencia en descenso',
        cls: 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300',
      };
    case 'stable':
      return {
        text: 'Tendencia estable',
        cls: 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300',
      };
    case 'elevated':
      return {
        text: 'Tensión elevada reciente',
        cls: 'bg-amber-500/15 border-amber-500/40 text-amber-300',
      };
    default:
      return {
        text: 'Construyendo historial',
        cls: 'bg-zinc-800 border-zinc-700 text-zinc-300',
      };
  }
}

export const WeeklyTensionChart: React.FC<WeeklyTensionChartProps> = ({ entries }) => {
  const trend = computeWeeklyTensionTrend(entries);
  const badge = getTrendBadge(trend.trendDirection);

  return (
    <section
      aria-label="Tendencia semanal de tensión emocional"
      className="p-4 rounded-2xl bg-zinc-950/70 border border-zinc-800/80 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-xs font-bold text-zinc-200 uppercase tracking-wide">
            Tendencia Semanal de Tensión (1–5)
          </h3>
          <p className="text-[11px] text-zinc-400">
            {trend.totalCheckins > 0
              ? `Promedio 7 días: ${trend.averageTension}/5 (${trend.totalCheckins} ${trend.totalCheckins === 1 ? 'registro' : 'registros'})`
              : 'Registra cómo te sientes al cerrar tus sesiones para observar tu evolución.'}
          </p>
        </div>
        <span className={`text-[10px] px-2.5 py-1 rounded-full border font-semibold ${badge.cls}`}>
          {badge.text}
        </span>
      </div>

      {/* Barras de los últimos 7 días */}
      <div className="grid grid-cols-7 gap-2 items-end h-24 pt-2">
        {trend.days.map((day) => {
          const heightPct = day.avgTension !== null ? Math.max(18, Math.round((day.avgTension / 5) * 100)) : 12;
          return (
            <div key={day.dateIso} className="flex flex-col items-center gap-1 h-full justify-end">
              <span className="text-[10px] font-mono text-zinc-400">
                {day.avgTension !== null ? day.avgTension : '–'}
              </span>
              <div className="w-full max-w-[26px] h-14 bg-zinc-900 rounded-lg flex items-end overflow-hidden border border-zinc-800/70">
                <div
                  className={`w-full rounded-t-md transition-all duration-300 ${getBarColor(day.avgTension)}`}
                  style={{ height: `${heightPct}%` }}
                  title={`${day.label}: ${day.avgTension !== null ? `${day.avgTension}/5` : 'Sin registro'}`}
                />
              </div>
              <span className="text-[10px] text-zinc-400 font-medium">{day.label}</span>
            </div>
          );
        })}
      </div>

      {trend.topFearedSituation && (
        <p className="text-[11px] text-zinc-400 border-t border-zinc-800/80 pt-2">
          Situación más trabajada esta semana:{' '}
          <strong className="text-zinc-200">{trend.topFearedSituation}</strong>
        </p>
      )}
    </section>
  );
};
