import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  computeWeeklyTensionTrend,
  EMOTIONAL_CHECKINS_STORAGE_KEY,
  getDefusionPromptForTension,
  loadLocalEmotionalCheckins,
  recordEmotionalCheckin,
  syncEmotionalCheckinsWithCloud,
} from './emotionalCheckinService';

describe('EmotionalCheckinService (ACT/CBT + Zero Trust RLS)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('guarda local-first sin invocar Supabase cuando no hay sesión de usuario', async () => {
    const insertMock = vi.fn();
    const mockClient = { from: () => ({ insert: insertMock }) };

    const result = await recordEmotionalCheckin(
      { tensionLevel: 3, fearedSituation: 'Llamada telefónica', techniqueId: 'sts' },
      undefined,
      mockClient
    );

    expect(result.synced).toBe(false);
    expect(result.entry.tensionLevel).toBe(3);
    expect(result.entry.fearedSituation).toBe('Llamada telefónica');
    expect(insertMock).not.toHaveBeenCalled();

    const stored = loadLocalEmotionalCheckins();
    expect(stored).toHaveLength(1);
    expect(localStorage.getItem(EMOTIONAL_CHECKINS_STORAGE_KEY)).toContain('Llamada telefónica');
  });

  it('sincroniza en Supabase RLS solo cuando existe un userId autenticado', async () => {
    const insertMock = vi.fn().mockResolvedValue({ error: null });
    const mockClient = { from: () => ({ insert: insertMock }) };

    const result = await recordEmotionalCheckin(
      { tensionLevel: 4, fearedSituation: 'Decir mi nombre', techniqueId: 'easy_onset' },
      '11111111-2222-3333-4444-555555555555',
      mockClient
    );

    expect(result.synced).toBe(true);
    expect(insertMock).toHaveBeenCalledTimes(1);
    expect(insertMock).toHaveBeenCalledWith(
      expect.objectContaining({
        user_id: '11111111-2222-3333-4444-555555555555',
        tension_level: 4,
        feared_situation: 'Decir mi nombre',
        technique_id: 'easy_onset',
      })
    );
  });

  it('mantiene el registro local si falla la red o RLS durante el guardado', async () => {
    const insertMock = vi.fn().mockRejectedValue(new Error('Network offline'));
    const mockClient = { from: () => ({ insert: insertMock }) };

    const result = await recordEmotionalCheckin(
      { tensionLevel: 5, fearedSituation: 'Reunión o exposición' },
      '11111111-2222-3333-4444-555555555555',
      mockClient
    );

    expect(result.synced).toBe(false);
    expect(loadLocalEmotionalCheckins()).toHaveLength(1);
  });

  it('fusiona registros locales pendientes y remotos vía syncEmotionalCheckinsWithCloud', async () => {
    localStorage.setItem(
      EMOTIONAL_CHECKINS_STORAGE_KEY,
      JSON.stringify([
        {
          id: 'local-1',
          tensionLevel: 3,
          fearedSituation: 'Pedir en cafetería o comercio',
          defusionPrompt: 'Defusión',
          techniqueId: 'sts',
          createdAt: '2026-12-23T12:00:00.000Z',
          synced: false,
        },
      ])
    );

    const insertMock = vi.fn().mockResolvedValue({ error: null });
    const limitMock = vi.fn().mockResolvedValue({
      data: [
        {
          id: 'remote-2',
          tension_level: 2,
          feared_situation: 'Llamada telefónica',
          defusion_prompt: 'Notas algo de activación ligera',
          technique_id: 'pull_out',
          created_at: '2026-12-22T12:00:00.000Z',
        },
      ],
      error: null,
    });

    const mockClient = {
      from: () => ({
        insert: insertMock,
        select: () => ({
          eq: () => ({
            order: () => ({
              limit: limitMock,
            }),
          }),
        }),
      }),
    };

    const merged = await syncEmotionalCheckinsWithCloud(
      '11111111-2222-3333-4444-555555555555',
      mockClient
    );

    expect(insertMock).toHaveBeenCalledTimes(1);
    expect(merged).toHaveLength(2);
    expect(merged.every((item) => item.synced)).toBe(true);
  });

  it('calcula la tendencia semanal de 7 días y mensajes de defusión cognitiva ACT/CBT', () => {
    expect(getDefusionPromptForTension(3)).toContain('Defusión ACT');
    const today = new Date('2026-12-23T12:00:00');
    const trend = computeWeeklyTensionTrend(
      [
        {
          id: 'a',
          tensionLevel: 4,
          fearedSituation: 'Llamada telefónica',
          defusionPrompt: '',
          techniqueId: 'sts',
          createdAt: '2026-12-19T10:00:00.000Z',
          synced: false,
        },
        {
          id: 'b',
          tensionLevel: 2,
          fearedSituation: 'Llamada telefónica',
          defusionPrompt: '',
          techniqueId: 'sts',
          createdAt: '2026-12-23T10:00:00.000Z',
          synced: false,
        },
      ],
      today
    );

    expect(trend.days).toHaveLength(7);
    expect(trend.totalCheckins).toBe(2);
    expect(trend.averageTension).toBe(3);
    expect(trend.trendDirection).toBe('improving');
    expect(trend.topFearedSituation).toBe('Llamada telefónica');
  });

  it('clasifica registros cerca de medianoche usando la fecha local (evita desfase UTC vs CST)', () => {
    const localNow = new Date(2026, 11, 28, 22, 30, 0);
    const trend = computeWeeklyTensionTrend(
      [
        {
          id: 'tz-1',
          tensionLevel: 3,
          fearedSituation: 'Decir mi nombre',
          defusionPrompt: 'OK',
          techniqueId: 'sts',
          createdAt: localNow.toISOString(),
          synced: false,
        },
        {
          id: 'date-only',
          tensionLevel: 1,
          fearedSituation: 'Llamada telefónica',
          defusionPrompt: 'OK',
          techniqueId: 'sts',
          createdAt: '2026-12-28',
          synced: false,
        },
      ],
      localNow
    );

    expect(trend.totalCheckins).toBe(2);
    expect(trend.averageTension).toBe(2);
    expect(trend.days[6].dateIso).toBe('2026-12-28');
    expect(trend.days[6].count).toBe(2);
  });
});
