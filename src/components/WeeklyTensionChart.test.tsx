import React from 'react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { WeeklyTensionChart } from './WeeklyTensionChart';

describe('WeeklyTensionChart — Mocked Late-Evening Clock (UTC vs Local)', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('agrupa en el día local correcto un registro nocturno cuyo timestamp UTC cae en el día siguiente', () => {
    vi.useFakeTimers();
    const localLateEvening = new Date(2026, 11, 28, 22, 30, 0);
    vi.setSystemTime(localLateEvening);

    render(
      <WeeklyTensionChart
        entries={[
          {
            id: 'night-1',
            tensionLevel: 4,
            fearedSituation: 'Llamada telefónica',
            defusionPrompt: 'OK',
            techniqueId: 'sts',
            createdAt: localLateEvening.toISOString(),
            synced: false,
          },
        ]}
      />
    );

    expect(screen.getByText(/Promedio 7 días: 4\/5 \(1 registro\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Construyendo historial/i)).toBeInTheDocument();
    expect(screen.getByTitle(/Lun: 4\/5/i)).toBeInTheDocument();
    expect(screen.getByText(/Llamada telefónica/i)).toBeInTheDocument();
  });

  it('muestra tendencia en descenso cuando los registros recientes bajan respecto a días previos', () => {
    vi.useFakeTimers();
    const localNow = new Date(2026, 11, 28, 20, 0, 0);
    vi.setSystemTime(localNow);

    const threeDaysAgo = new Date(2026, 11, 25, 19, 0, 0);
    render(
      <WeeklyTensionChart
        entries={[
          {
            id: 'old-1',
            tensionLevel: 5,
            fearedSituation: 'Decir mi nombre',
            defusionPrompt: 'OK',
            techniqueId: 'easy_onset',
            createdAt: threeDaysAgo.toISOString(),
            synced: true,
          },
          {
            id: 'new-1',
            tensionLevel: 2,
            fearedSituation: 'Decir mi nombre',
            defusionPrompt: 'OK',
            techniqueId: 'easy_onset',
            createdAt: localNow.toISOString(),
            synced: true,
          },
        ]}
      />
    );

    expect(screen.getByText(/Promedio 7 días: 3\.5\/5 \(2 registros\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Tendencia en descenso/i)).toBeInTheDocument();
  });
});
