/**
 * Cadensa Emotional Check-in & ACT/CBT Defusion Service
 * Almacenamiento local-first Zero Trust con sincronización opcional vía Supabase RLS.
 */

import { supabase } from './supabaseClient';

export const EMOTIONAL_CHECKINS_STORAGE_KEY = 'cadensa_emotional_checkins';

export type TensionLevel = 1 | 2 | 3 | 4 | 5;

export interface EmotionalCheckinEntry {
  id: string;
  tensionLevel: TensionLevel;
  fearedSituation: string;
  defusionPrompt: string;
  techniqueId: string;
  createdAt: string;
  synced: boolean;
  userId?: string;
}

export interface WeeklyTensionPoint {
  dateIso: string;
  label: string;
  avgTension: number | null;
  count: number;
}

export interface WeeklyTensionTrend {
  days: WeeklyTensionPoint[];
  totalCheckins: number;
  averageTension: number | null;
  trendDirection: 'improving' | 'stable' | 'elevated' | 'insufficient';
  topFearedSituation: string | null;
}

export const FEARED_SITUATION_PRESETS: ReadonlyArray<string> = [
  'Llamada telefónica',
  'Decir mi nombre',
  'Pedir en cafetería o comercio',
  'Reunión o exposición',
  'Conversación cotidiana',
  'Ninguna en especial',
];

export const TENSION_LEVEL_META: Record<
  TensionLevel,
  { label: string; shortLabel: string; toneClass: string }
> = {
  1: { label: 'Muy en calma', shortLabel: 'Calma', toneClass: 'emerald' },
  2: { label: 'Tensión leve', shortLabel: 'Leve', toneClass: 'emerald' },
  3: { label: 'Tensión moderada', shortLabel: 'Moderada', toneClass: 'amber' },
  4: { label: 'Tensión alta', shortLabel: 'Alta', toneClass: 'rose' },
  5: { label: 'Tensión muy alta', shortLabel: 'Muy alta', toneClass: 'rose' },
};

const DAY_LABELS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

export function getDefusionPromptForTension(level: TensionLevel): string {
  switch (level) {
    case 1:
      return 'Observa esta calma como una sensación pasajera, sin aferrarte ni exigirte perfección en la siguiente charla.';
    case 2:
      return 'Notas algo de activación ligera: es solo tu cuerpo preparándose para comunicar. Puedes hablar con suavidad junto a ella.';
    case 3:
      return 'Defusión ACT: en lugar de pensar "me voy a trabar", di "estoy teniendo el pensamiento de que podría trabarme" y suelta los hombros.';
    case 4:
      return 'Tu mente anticipa peligro, pero un pensamiento no es una orden ni un hecho. Haz una exhalación lenta y permite que la tensión esté ahí sin luchar.';
    case 5:
      return 'Este pico de tensión es intenso, pero temporal como una ola. No necesitas hablar rápido ni perfecto: tu valor comunicativo sigue intacto.';
  }
}

function toLocalDateIso(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function loadLocalEmotionalCheckins(): EmotionalCheckinEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(EMOTIONAL_CHECKINS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is EmotionalCheckinEntry =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.tensionLevel === 'number' &&
        item.tensionLevel >= 1 &&
        item.tensionLevel <= 5 &&
        typeof item.createdAt === 'string'
    );
  } catch {
    return [];
  }
}

export function saveLocalEmotionalCheckins(entries: EmotionalCheckinEntry[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(EMOTIONAL_CHECKINS_STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Ignorar excepciones de localStorage
  }
}

export interface SupabaseEmotionalClient {
  from: (table: string) => {
    insert: (rows: unknown) => Promise<{ error: unknown }>;
    select?: (cols: string) => {
      eq: (col: string, val: string) => {
        order: (col: string, opts: { ascending: boolean }) => {
          limit: (n: number) => Promise<{ data: unknown[] | null; error: unknown }>;
        };
      };
    };
  };
}

export async function recordEmotionalCheckin(
  input: {
    tensionLevel: TensionLevel;
    fearedSituation: string;
    techniqueId?: string;
  },
  userId?: string,
  client: unknown = supabase
): Promise<{ entry: EmotionalCheckinEntry; synced: boolean }> {
  const nowIso = new Date().toISOString();
  const defusionPrompt = getDefusionPromptForTension(input.tensionLevel);
  const cleanSituation = (input.fearedSituation || '').trim() || 'Ninguna en especial';
  const entryId =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `checkin-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  const entry: EmotionalCheckinEntry = {
    id: entryId,
    tensionLevel: input.tensionLevel,
    fearedSituation: cleanSituation,
    defusionPrompt,
    techniqueId: input.techniqueId || 'sts',
    createdAt: nowIso,
    synced: false,
    userId: userId && userId !== 'local_guest' ? userId : undefined,
  };

  const existing = loadLocalEmotionalCheckins();
  const updated = [entry, ...existing];
  saveLocalEmotionalCheckins(updated);

  if (!userId || userId === 'local_guest' || !client) {
    return { entry, synced: false };
  }

  try {
    const sb = client as SupabaseEmotionalClient;
    const { error } = await sb.from('emotional_checkins').insert({
      id: entry.id,
      user_id: userId,
      tension_level: entry.tensionLevel,
      feared_situation: entry.fearedSituation,
      defusion_prompt: entry.defusionPrompt,
      technique_id: entry.techniqueId,
      created_at: entry.createdAt,
    });

    if (!error) {
      entry.synced = true;
      saveLocalEmotionalCheckins([entry, ...existing]);
      return { entry, synced: true };
    }
  } catch {
    // Mantener local-first si hay fallo de red o esquema
  }

  return { entry, synced: false };
}

interface CloudEmotionalRow {
  id: string;
  tension_level: number;
  feared_situation?: string | null;
  defusion_prompt?: string | null;
  technique_id?: string | null;
  created_at: string;
}

export async function syncEmotionalCheckinsWithCloud(
  userId?: string,
  client: unknown = supabase
): Promise<EmotionalCheckinEntry[]> {
  const localEntries = loadLocalEmotionalCheckins();
  if (!userId || userId === 'local_guest' || !client) {
    return localEntries;
  }

  const sb = client as SupabaseEmotionalClient;
  const updatedLocal = [...localEntries];

  // 1. Subir registros locales pendientes
  for (let i = 0; i < updatedLocal.length; i++) {
    const item = updatedLocal[i];
    if (!item.synced) {
      try {
        const { error } = await sb.from('emotional_checkins').insert({
          id: item.id,
          user_id: userId,
          tension_level: item.tensionLevel,
          feared_situation: item.fearedSituation,
          defusion_prompt: item.defusionPrompt,
          technique_id: item.techniqueId,
          created_at: item.createdAt,
        });
        if (!error) {
          updatedLocal[i] = { ...item, synced: true, userId };
        }
      } catch {
        // Ignorar fallo individual y continuar
      }
    }
  }

  // 2. Descargar registros remotos protegidos por RLS
  try {
    const fromTable = sb.from('emotional_checkins');
    if (typeof fromTable.select === 'function') {
      const { data, error } = await fromTable
        .select('id, tension_level, feared_situation, defusion_prompt, technique_id, created_at')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(60);

      if (!error && Array.isArray(data)) {
        const byId = new Map<string, EmotionalCheckinEntry>();
        for (const item of updatedLocal) {
          byId.set(item.id, item);
        }
        for (const raw of data as CloudEmotionalRow[]) {
          const levelNum = Math.min(5, Math.max(1, Number(raw.tension_level) || 3)) as TensionLevel;
          byId.set(raw.id, {
            id: raw.id,
            tensionLevel: levelNum,
            fearedSituation: raw.feared_situation || 'Ninguna en especial',
            defusionPrompt: raw.defusion_prompt || getDefusionPromptForTension(levelNum),
            techniqueId: raw.technique_id || 'sts',
            createdAt: raw.created_at,
            synced: true,
            userId,
          });
        }
        const merged = Array.from(byId.values()).sort((a, b) =>
          b.createdAt.localeCompare(a.createdAt)
        );
        saveLocalEmotionalCheckins(merged);
        return merged;
      }
    }
  } catch {
    // Fallback al historial local
  }

  saveLocalEmotionalCheckins(updatedLocal);
  return updatedLocal;
}

export function computeWeeklyTensionTrend(
  entries: EmotionalCheckinEntry[],
  today = new Date()
): WeeklyTensionTrend {
  const days: WeeklyTensionPoint[] = [];
  const buckets = new Map<string, number[]>();

  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset);
    const iso = toLocalDateIso(d);
    buckets.set(iso, []);
    days.push({
      dateIso: iso,
      label: DAY_LABELS[d.getDay()],
      avgTension: null,
      count: 0,
    });
  }

  const situationCounts = new Map<string, number>();
  let totalSum = 0;
  let totalCheckins = 0;

  for (const entry of entries) {
    if (!entry || !entry.createdAt) continue;
    let dateKey: string;
    if (/^\d{4}-\d{2}-\d{2}$/.test(entry.createdAt.trim())) {
      dateKey = entry.createdAt.trim();
    } else {
      const parsed = new Date(entry.createdAt);
      dateKey = Number.isNaN(parsed.getTime())
        ? entry.createdAt.slice(0, 10)
        : toLocalDateIso(parsed);
    }
    const bucket = buckets.get(dateKey);
    if (bucket) {
      bucket.push(entry.tensionLevel);
      totalSum += entry.tensionLevel;
      totalCheckins += 1;

      const sit = (entry.fearedSituation || '').trim();
      if (sit && sit !== 'Ninguna en especial') {
        situationCounts.set(sit, (situationCounts.get(sit) || 0) + 1);
      }
    }
  }

  for (const day of days) {
    const vals = buckets.get(day.dateIso) || [];
    if (vals.length > 0) {
      const avg = vals.reduce((acc, v) => acc + v, 0) / vals.length;
      day.avgTension = Math.round(avg * 10) / 10;
      day.count = vals.length;
    }
  }

  const averageTension = totalCheckins > 0 ? Math.round((totalSum / totalCheckins) * 10) / 10 : null;

  const activeDays = days.filter((d) => d.avgTension !== null);
  let trendDirection: WeeklyTensionTrend['trendDirection'] = 'insufficient';
  if (activeDays.length >= 2) {
    const firstHalf = activeDays.slice(0, Math.ceil(activeDays.length / 2));
    const secondHalf = activeDays.slice(Math.ceil(activeDays.length / 2));
    const avgFirst =
      firstHalf.reduce((acc, d) => acc + (d.avgTension || 0), 0) / firstHalf.length;
    const avgSecond =
      secondHalf.reduce((acc, d) => acc + (d.avgTension || 0), 0) / secondHalf.length;

    if (avgSecond <= avgFirst - 0.4) {
      trendDirection = 'improving';
    } else if (avgSecond >= avgFirst + 0.4 || avgSecond >= 4) {
      trendDirection = 'elevated';
    } else {
      trendDirection = 'stable';
    }
  }

  let topFearedSituation: string | null = null;
  let topCount = 0;
  for (const [sit, count] of situationCounts.entries()) {
    if (count > topCount) {
      topCount = count;
      topFearedSituation = sit;
    }
  }

  return {
    days,
    totalCheckins,
    averageTension,
    trendDirection,
    topFearedSituation,
  };
}
