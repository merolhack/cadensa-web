/**
 * Cadensa Local Reminders (Zero Trust, 100% On-Device)
 * Recordatorios locales no intrusivos para apoyar el hábito diario sin spam ni servidores.
 */

export const LOCAL_REMINDER_STORAGE_KEY = 'cadensa_local_reminder';

export interface LocalReminderConfig {
  enabled: boolean;
  time: string; // HH:MM (24h)
  lastShownDate: string | null; // YYYY-MM-DD
  dismissedDate: string | null; // YYYY-MM-DD
}

export const DEFAULT_REMINDER_CONFIG: LocalReminderConfig = {
  enabled: false,
  time: '09:00',
  lastShownDate: null,
  dismissedDate: null,
};

export const REMINDER_TIME_PRESETS: ReadonlyArray<{ label: string; time: string }> = [
  { label: 'Mañana', time: '09:00' },
  { label: 'Mediodía', time: '13:30' },
  { label: 'Noche', time: '20:00' },
];

function formatLocalDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatLocalTimeHHMM(date: Date): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function loadLocalReminderConfig(): LocalReminderConfig {
  if (typeof window === 'undefined') return { ...DEFAULT_REMINDER_CONFIG };
  try {
    const raw = localStorage.getItem(LOCAL_REMINDER_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_REMINDER_CONFIG };
    const parsed = JSON.parse(raw);
    return {
      enabled: Boolean(parsed?.enabled),
      time: typeof parsed?.time === 'string' && /^\d{2}:\d{2}$/.test(parsed.time) ? parsed.time : '09:00',
      lastShownDate: typeof parsed?.lastShownDate === 'string' ? parsed.lastShownDate : null,
      dismissedDate: typeof parsed?.dismissedDate === 'string' ? parsed.dismissedDate : null,
    };
  } catch {
    return { ...DEFAULT_REMINDER_CONFIG };
  }
}

export function saveLocalReminderConfig(config: LocalReminderConfig): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(LOCAL_REMINDER_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignorar excepciones de localStorage
  }
}

/**
 * Determina si corresponde mostrar un recordatorio suave en el dispositivo.
 * Nunca se dispara si ya practicó hoy, si está deshabilitado o si ya se mostró/descartó hoy.
 */
export function isLocalReminderDue(
  config: LocalReminderConfig,
  now = new Date(),
  practicedToday = false
): boolean {
  if (!config.enabled || practicedToday) return false;
  const todayStr = formatLocalDate(now);
  if (config.lastShownDate === todayStr || config.dismissedDate === todayStr) {
    return false;
  }
  const currentHHMM = formatLocalTimeHHMM(now);
  return currentHHMM >= config.time;
}

/**
 * Solicita permiso de notificación únicamente tras acción explícita del usuario.
 */
export async function requestGentleNotificationPermission(): Promise<'granted' | 'denied' | 'fallback'> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'fallback';
  }
  try {
    if (Notification.permission === 'granted') return 'granted';
    if (Notification.permission === 'denied') return 'denied';
    const result = await Notification.requestPermission();
    return result === 'granted' ? 'granted' : 'denied';
  } catch {
    return 'fallback';
  }
}

/**
 * Dispara una notificación local amable si el permiso está concedido.
 */
export function triggerGentleLocalNotification(config: LocalReminderConfig): boolean {
  if (!config.enabled) return false;
  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  if (Notification.permission !== 'granted') return false;
  try {
    new Notification('Cadensa — Tu momento de calma', {
      body: '60 segundos de ritmo cuando tú quieras, sin presión.',
      icon: '/icons/icon-192x192.png',
    });
    return true;
  } catch {
    return false;
  }
}
