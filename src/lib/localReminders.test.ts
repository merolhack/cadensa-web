import { describe, it, expect, beforeEach } from 'vitest';
import {
  DEFAULT_REMINDER_CONFIG,
  isLocalReminderDue,
  loadLocalReminderConfig,
  REMINDER_TIME_PRESETS,
  saveLocalReminderConfig,
} from './localReminders';

describe('LocalReminders Engine (Zero Trust On-Device)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('debe devolver configuración por defecto deshabilitada cuando no hay datos guardados', () => {
    expect(loadLocalReminderConfig()).toEqual(DEFAULT_REMINDER_CONFIG);
  });

  it('debe persistir y recuperar configuración de recordatorio en localStorage', () => {
    const custom = {
      enabled: true,
      time: '13:30',
      lastShownDate: null,
      dismissedDate: null,
    };
    saveLocalReminderConfig(custom);
    expect(loadLocalReminderConfig()).toEqual(custom);
    expect(REMINDER_TIME_PRESETS.length).toBeGreaterThanOrEqual(3);
  });

  it('debe respetar horas, práctica previa del día y descartes sin insistir', () => {
    const now = new Date('2026-12-23T14:00:00');
    const enabledConfig = {
      enabled: true,
      time: '09:00',
      lastShownDate: null,
      dismissedDate: null,
    };

    expect(isLocalReminderDue(enabledConfig, now, false)).toBe(true);
    expect(isLocalReminderDue(enabledConfig, now, true)).toBe(false);
    expect(
      isLocalReminderDue({ ...enabledConfig, lastShownDate: '2026-12-23' }, now, false)
    ).toBe(false);
    expect(
      isLocalReminderDue({ ...enabledConfig, dismissedDate: '2026-12-23' }, now, false)
    ).toBe(false);
    expect(
      isLocalReminderDue({ ...enabledConfig, time: '20:00' }, now, false)
    ).toBe(false);
  });
});
