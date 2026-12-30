import { Given, When, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { computeWeeklyTensionTrend, WeeklyTensionTrend } from '../../src/lib/emotionalCheckinService';
import {
  mapIceConnectionState,
  createReconnectOfferSnapshot,
  TelehealthConnectionState,
  TelehealthReconnectSnapshot,
} from '../../src/lib/telehealthP2P';

let fixedLocalNow = new Date(2026, 11, 28, 22, 30, 0);
let trend: WeeklyTensionTrend | null = null;
let roomCode = '';
let bpm = 80;
let tech = 'sts';
let mappedState: TelehealthConnectionState = 'disconnected';
let snapshot: TelehealthReconnectSnapshot | null = null;

Given('un reloj local fijado al {string} a las 22:30 horas', (isoDate: string) => {
  const [y, m, d] = isoDate.split('-').map(Number);
  fixedLocalNow = new Date(y, m - 1, d, 22, 30, 0);
});

When('se calcula la tendencia semanal con un registro creado en ese instante ISO', () => {
  trend = computeWeeklyTensionTrend(
    [
      {
        id: 'night-bdd-1',
        tensionLevel: 4,
        fearedSituation: 'Llamada telefónica',
        defusionPrompt: 'OK',
        techniqueId: 'sts',
        createdAt: fixedLocalNow.toISOString(),
        synced: false,
      },
    ],
    fixedLocalNow
  );
});

Then(
  'el último bucket de la gráfica debe ser {string} con {int} registro y promedio {int}',
  (expectedDate: string, expectedCount: number, expectedAvg: number) => {
    assert.ok(trend);
    const lastDay = trend.days[trend.days.length - 1];
    assert.equal(lastDay.dateIso, expectedDate);
    assert.equal(lastDay.count, expectedCount);
    assert.equal(lastDay.avgTension, expectedAvg);
  }
);

Given('una sala P2P {string} con {int} BPM y técnica {string}', (code: string, targetBpm: number, targetTech: string) => {
  roomCode = code;
  bpm = targetBpm;
  tech = targetTech;
});

When('se evalúa el estado ICE {string} y se solicita reconexión', (iceState: string) => {
  mappedState = mapIceConnectionState(iceState);
  snapshot = createReconnectOfferSnapshot(roomCode, 'therapist', bpm, tech);
});

Then(
  'el estado mapeado debe ser {string} y la instantánea debe conservar {string}, {int} BPM, {string} e iceRestart activo',
  (expectedState: string, expectedRoom: string, expectedBpm: number, expectedTech: string) => {
    assert.equal(mappedState, expectedState);
    assert.ok(snapshot);
    assert.equal(snapshot.roomCode, expectedRoom);
    assert.equal(snapshot.bpm, expectedBpm);
    assert.equal(snapshot.techniqueId, expectedTech);
    assert.equal(snapshot.iceRestart, true);
  }
);
