import { Given, When, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

let specContent = '';

Given('que se inspecciona el archivo tests\\/e2e\\/mobile_pwa_uat.spec.ts', () => {
  const specPath = path.resolve(process.cwd(), 'tests/e2e/mobile_pwa_uat.spec.ts');
  specContent = fs.readFileSync(specPath, 'utf-8');
});

When('se revisan las aserciones de Capa 1 para Android 360px y Service Worker', () => {
  assert.ok(specContent.length > 0);
});

Then(
  'debe validar viewport 360x780 sobre {string}, {string}, {string} y {string}',
  (r1: string, r2: string, r3: string, r4: string) => {
    assert.ok(specContent.includes('width: 360, height: 780'));
    for (const r of [r1, r2, r3, r4]) {
      assert.ok(specContent.includes(`'${r}'`), `Falta ruta ${r} en mobile_pwa_uat.spec.ts`);
    }
    assert.ok(specContent.includes('scrollWidth'));
  }
);

Then(
  'debe comprobar navegación bidireccional ES\\/EN, aviso YMYL y respuestas Range 206 y 416 en public\\/sw.js',
  () => {
    assert.ok(specContent.includes('a[href="/en"]'));
    assert.ok(specContent.includes('a[href="/"]'));
    assert.ok(specContent.includes('Clinical disclaimer'));
    assert.ok(specContent.includes('bytes 0-1/10'));
    assert.ok(specContent.includes('bytes */10'));
    assert.ok(specContent.includes('s206: 206'));
    assert.ok(specContent.includes('s416: 416'));
  }
);
