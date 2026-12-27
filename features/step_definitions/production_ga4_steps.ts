import { After, Given, When, Then } from '@cucumber/cucumber';
import assert from 'node:assert';
import {
  trackVideoPlayed,
  trackQuickPracticeStarted,
  trackQuickPracticeCompleted,
} from '../../src/lib/telemetry.js';

interface CapturedGtagCall {
  cmd: string;
  eventName: string;
  params: Record<string, unknown>;
}

let capturedCalls: CapturedGtagCall[] = [];
let didSetWindow = false;
let hadWindow = false;
let prevWindow: unknown;

const FORBIDDEN_KEYS = ['email', 'nombre', 'name', 'ip', 'phone', 'telefono', 'audio', 'voice_blob', 'pcm'];

After(function () {
  if (!didSetWindow) return;
  const g = globalThis as Record<string, unknown>;
  if (!hadWindow) {
    delete g.window;
  } else {
    g.window = prevWindow;
  }
  didSetWindow = false;
});

Given('que el usuario tiene habilitado gtag en el navegador para la propiedad GA4', function () {
  capturedCalls = [];
  const g = globalThis as Record<string, unknown>;
  hadWindow = 'window' in g;
  prevWindow = g.window;
  didSetWindow = true;
  (globalThis as unknown as { window?: Record<string, unknown> }).window =
    (globalThis as unknown as { window?: Record<string, unknown> }).window || {};
  const w = (globalThis as unknown as { window: Record<string, unknown> }).window;
  w.location = w.location || { hostname: 'cadensa-web.pages.dev' };
  w.gtag = (cmd: string, eventName: string, params: Record<string, unknown>) => {
    capturedCalls.push({ cmd, eventName, params });
  };
});

When('reproduce la demostración rápida y luego el tutorial de Inicio Vocal Suave desde el modal', function () {
  trackVideoPlayed('easy_onset', 'Inicio Vocal Suave (Easy Onset)', false, 'demo', 'modal');
  trackVideoPlayed('easy_onset', 'Inicio Vocal Suave (Easy Onset)', false, 'tutorial', 'modal');
});

When('reproduce la demostración rápida y el tutorial en la página de detalle {string}', function (route: string) {
  assert.ok(route.startsWith('/techniques/'), `Ruta inesperada: ${route}`);
  trackVideoPlayed('easy_onset', 'Inicio Vocal Suave (Easy Onset)', false, 'demo', 'detail_page');
  trackVideoPlayed('easy_onset', 'Inicio Vocal Suave (Easy Onset)', false, 'tutorial', 'detail_page');
});

When('inicia y completa la Práctica Rápida de 60 segundos', function () {
  trackQuickPracticeStarted('quick_modal', 60);
  trackQuickPracticeCompleted(60, 25);
});

Then(
  'se deben despachar eventos {string} con techniqueId {string}, surface {string} y video_variant {string} y {string}',
  function (eventName: string, techId: string, surface: string, v1: string, v2: string) {
    const matches = capturedCalls.filter(
      (c) => c.cmd === 'event' && c.eventName === eventName && c.params.techniqueId === techId && c.params.surface === surface
    );
    const variants = matches.map((m) => m.params.video_variant);
    assert.ok(variants.includes(v1), `Falta video_variant=${v1} en surface=${surface}`);
    assert.ok(variants.includes(v2), `Falta video_variant=${v2} en surface=${surface}`);
  }
);

Then(
  'se deben despachar los eventos {string} y {string} con métricas numéricas seguras',
  function (evStart: string, evEnd: string) {
    const started = capturedCalls.find((c) => c.eventName === evStart);
    const completed = capturedCalls.find((c) => c.eventName === evEnd);
    assert.ok(started, `Falta evento ${evStart}`);
    assert.strictEqual(started.params.durationSec, 60);
    assert.ok(completed, `Falta evento ${evEnd}`);
    assert.strictEqual(completed.params.durationSec, 60);
    assert.strictEqual(completed.params.earnedXp, 25);
  }
);

Then('ningún evento despachado debe contener PII ni datos de voz', function () {
  assert.ok(capturedCalls.length > 0, 'Debe haberse despachado al menos un evento');
  for (const call of capturedCalls) {
    const keys = Object.keys(call.params).map((k) => k.toLowerCase());
    for (const fk of FORBIDDEN_KEYS) {
      assert.ok(!keys.includes(fk), `Se detectó clave prohibida ${fk} en telemetría`);
    }
  }
});
