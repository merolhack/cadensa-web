import { Given, When, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import {
  mapIceConnectionState,
  createReconnectOfferSnapshot,
  TelehealthConnectionState,
} from '../../src/lib/telehealthP2P';

let roomCode = '';
let bpm = 80;
let techniqueId = 'sts';
let firstState: TelehealthConnectionState = 'disconnected';
let secondState: TelehealthConnectionState = 'disconnected';

Given(
  'que la sesión de telesalud P2P se encuentra en sala {string} con {int} BPM y técnica {string}',
  (code: string, targetBpm: number, tech: string) => {
    roomCode = code;
    bpm = targetBpm;
    techniqueId = tech;
  }
);

When('el estado ICE cambia a {string} y luego a {string}', (s1: string, s2: string) => {
  firstState = mapIceConnectionState(s1);
  secondState = mapIceConnectionState(s2);
});

Then('el estado de UI debe pasar por {string} y luego {string}', (e1: string, e2: string) => {
  assert.equal(firstState, e1);
  assert.equal(secondState, e2);
});

Then(
  'al regenerar la señalización SDP se deben preservar {string}, {int} BPM y {string} con iceRestart activo',
  (expectedRoom: string, expectedBpm: number, expectedTech: string) => {
    const snap = createReconnectOfferSnapshot(roomCode, 'therapist', bpm, techniqueId);
    assert.equal(snap.roomCode, expectedRoom);
    assert.equal(snap.bpm, expectedBpm);
    assert.equal(snap.techniqueId, expectedTech);
    assert.equal(snap.iceRestart, true);
  }
);
