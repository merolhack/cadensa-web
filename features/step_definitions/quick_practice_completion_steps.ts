import { After, Given, When, Then } from '@cucumber/cucumber';
import assert from 'node:assert';
import React from 'react';
// @ts-expect-error -- jsdom sin @types/jsdom en devDependencies
import { JSDOM } from 'jsdom';
import { render, fireEvent, act, cleanup } from '@testing-library/react';
import { QuickStartExercise } from '../../src/components/QuickStartExercise.js';

interface CapturedGtagEvent {
  cmd: string;
  eventName: string;
  params: Record<string, unknown>;
}

interface FakeTimerEntry {
  id: number;
  fn: () => void;
  runAt: number;
  intervalMs: number | null;
}

const FORBIDDEN_KEYS = ['email', 'nombre', 'name', 'ip', 'phone', 'telefono', 'audio', 'voice_blob', 'pcm'];

let didSetup = false;
let domInstance: JSDOM | null = null;
let capturedGtag: CapturedGtagEvent[] = [];
let renderedText = '';
let containerRef: HTMLElement | null = null;

let fakeNow = 0;
let nextTimerId = 1;
const fakeTimers = new Map<number, FakeTimerEntry>();

let savedGlobals: {
  hasWindow: boolean;
  window: unknown;
  hasDocument: boolean;
  document: unknown;
  hasNavigator: boolean;
  navigatorDescriptor: PropertyDescriptor | undefined;
  hasHTMLElement: boolean;
  HTMLElement: unknown;
  setTimeout: typeof setTimeout;
  clearTimeout: typeof clearTimeout;
  setInterval: typeof setInterval;
  clearInterval: typeof clearInterval;
} | null = null;

function advanceFakeTimers(deltaMs: number) {
  const target = fakeNow + deltaMs;
  while (true) {
    let nextEntry: FakeTimerEntry | null = null;
    for (const entry of fakeTimers.values()) {
      if (entry.runAt <= target && (!nextEntry || entry.runAt < nextEntry.runAt || (entry.runAt === nextEntry.runAt && entry.id < nextEntry.id))) {
        nextEntry = entry;
      }
    }
    if (!nextEntry) {
      fakeNow = target;
      break;
    }
    fakeNow = nextEntry.runAt;
    if (nextEntry.intervalMs !== null) {
      nextEntry.runAt += nextEntry.intervalMs;
    } else {
      fakeTimers.delete(nextEntry.id);
    }
    nextEntry.fn();
  }
}

After(function () {
  if (!didSetup) return;
  try {
    cleanup();
  } finally {
    if (domInstance) {
      domInstance.window.close();
      domInstance = null;
    }
    if (savedGlobals) {
      const g = globalThis as Record<string, unknown>;
      if (savedGlobals.hasWindow) g.window = savedGlobals.window;
      else delete g.window;
      if (savedGlobals.hasDocument) g.document = savedGlobals.document;
      else delete g.document;
      if (savedGlobals.hasNavigator && savedGlobals.navigatorDescriptor) {
        Object.defineProperty(globalThis, 'navigator', savedGlobals.navigatorDescriptor);
      } else {
        delete g.navigator;
      }
      if (savedGlobals.hasHTMLElement) g.HTMLElement = savedGlobals.HTMLElement;
      else delete g.HTMLElement;
      globalThis.setTimeout = savedGlobals.setTimeout;
      globalThis.clearTimeout = savedGlobals.clearTimeout;
      globalThis.setInterval = savedGlobals.setInterval;
      globalThis.clearInterval = savedGlobals.clearInterval;
      savedGlobals = null;
    }
    fakeTimers.clear();
    fakeNow = 0;
    nextTimerId = 1;
    containerRef = null;
    didSetup = false;
  }
});

Given('que el usuario abre el modal de Práctica Rápida de 60 segundos con reloj controlado y gtag activo', function () {
  const g = globalThis as Record<string, unknown>;
  savedGlobals = {
    hasWindow: 'window' in g,
    window: g.window,
    hasDocument: 'document' in g,
    document: g.document,
    hasNavigator: 'navigator' in g,
    navigatorDescriptor: Object.getOwnPropertyDescriptor(globalThis, 'navigator'),
    hasHTMLElement: 'HTMLElement' in g,
    HTMLElement: g.HTMLElement,
    setTimeout: globalThis.setTimeout,
    clearTimeout: globalThis.clearTimeout,
    setInterval: globalThis.setInterval,
    clearInterval: globalThis.clearInterval,
  };
  didSetup = true;
  capturedGtag = [];
  fakeTimers.clear();
  fakeNow = 0;
  nextTimerId = 1;

  domInstance = new JSDOM('<!doctype html><html><body></body></html>', {
    url: 'https://cadensa-web.pages.dev/?quick=60s',
  });
  const win = domInstance.window as unknown as Record<string, unknown>;
  win.gtag = (cmd: string, eventName: string, params: Record<string, unknown>) => {
    capturedGtag.push({ cmd, eventName, params });
  };

  g.window = domInstance.window;
  g.document = domInstance.window.document;
  Object.defineProperty(globalThis, 'navigator', {
    value: domInstance.window.navigator,
    configurable: true,
    writable: true,
  });
  g.HTMLElement = domInstance.window.HTMLElement;

  globalThis.setTimeout = ((fn: () => void, ms = 0) => {
    const id = nextTimerId++;
    fakeTimers.set(id, { id, fn, runAt: fakeNow + Math.max(0, ms), intervalMs: null });
    return id as unknown as ReturnType<typeof setTimeout>;
  }) as typeof setTimeout;
  globalThis.clearTimeout = ((id: ReturnType<typeof setTimeout>) => {
    fakeTimers.delete(id as unknown as number);
  }) as typeof clearTimeout;
  globalThis.setInterval = ((fn: () => void, ms = 0) => {
    const step = Math.max(1, ms);
    const id = nextTimerId++;
    fakeTimers.set(id, { id, fn, runAt: fakeNow + step, intervalMs: step });
    return id as unknown as ReturnType<typeof setInterval>;
  }) as typeof setInterval;
  globalThis.clearInterval = ((id: ReturnType<typeof setInterval>) => {
    fakeTimers.delete(id as unknown as number);
  }) as typeof clearInterval;

  const { container } = render(
    React.createElement(QuickStartExercise, {
      isOpen: true,
      onClose: () => {},
      onComplete: () => {},
      onGoToFullPractice: () => {},
    })
  );
  containerRef = container;
  renderedText = container.textContent || '';
});

When('transcurren los 3 segundos de preparación y los 60 segundos completos de la sesión', async function () {
  for (let s = 0; s < 64; s++) {
    await act(async () => {
      advanceFakeTimers(1000);
    });
  }
  renderedText = containerRef?.textContent || '';
});

When('transcurren los 3 segundos de preparación y {int} segundos de práctica activa', async function (activeSec: number) {
  for (let s = 0; s < 3 + activeSec; s++) {
    await act(async () => {
      advanceFakeTimers(1000);
    });
  }
  renderedText = containerRef?.textContent || '';
});

When('el usuario pulsa el botón {string}', async function (btnLabel: string) {
  assert.ok(containerRef, 'Falta contenedor renderizado');
  const buttons = Array.from(containerRef.querySelectorAll('button'));
  const target = buttons.find((b) => (b.textContent || '').includes(btnLabel));
  assert.ok(target, `No se encontró botón con texto "${btnLabel}"`);
  await act(async () => {
    fireEvent.click(target);
  });
  renderedText = containerRef.textContent || '';
});

Then('la pantalla final debe mostrar {string} y {string}', function (headline: string, xpBadge: string) {
  assert.ok(renderedText.includes(headline), `No se encontró "${headline}" en pantalla: ${renderedText}`);
  assert.ok(renderedText.includes(xpBadge), `No se encontró "${xpBadge}" en pantalla: ${renderedText}`);
});

Then(
  'gtag debe haber recibido {string} con source {string} y durationSec {int}',
  function (eventName: string, source: string, durationSec: number) {
    const match = capturedGtag.find((c) => c.cmd === 'event' && c.eventName === eventName);
    assert.ok(match, `No se despachó ${eventName} a gtag`);
    assert.strictEqual(match.params.source, source);
    assert.strictEqual(match.params.durationSec, durationSec);
  }
);

Then(
  'gtag debe haber recibido {string} con durationSec {int} y earnedXp {int}',
  function (eventName: string, durationSec: number, earnedXp: number) {
    const match = capturedGtag.find((c) => c.cmd === 'event' && c.eventName === eventName);
    assert.ok(match, `No se despachó ${eventName} a gtag`);
    assert.strictEqual(match.params.durationSec, durationSec);
    assert.strictEqual(match.params.earnedXp, earnedXp);
  }
);

Then('ningún evento de Quick Practice debe contener PII ni datos de voz', function () {
  assert.ok(capturedGtag.length >= 2, 'Se esperaban al menos 2 eventos despachados a gtag');
  for (const call of capturedGtag) {
    const keys = Object.keys(call.params).map((k) => k.toLowerCase());
    for (const fk of FORBIDDEN_KEYS) {
      assert.ok(!keys.includes(fk), `Clave prohibida detectada: ${fk}`);
    }
  }
});
