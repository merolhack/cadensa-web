import { Given, When, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

type RangeFn = (res: Response, range: string) => Promise<Response>;

let swContent = '';
let buildRangeResponse: RangeFn | null = null;
let lastResponse: Response | null = null;

Given('que public\\/sw.js contiene el manejador buildRangeResponse para multimedia clínica', () => {
  const swPath = path.resolve(process.cwd(), 'public/sw.js');
  swContent = fs.readFileSync(swPath, 'utf-8');
  const fnMatch = swContent.match(/async function buildRangeResponse[\s\S]*?\n\}/);
  assert.ok(fnMatch, 'No se encontró buildRangeResponse en public/sw.js');
  buildRangeResponse = new Function(`return (${fnMatch[0]});`)() as RangeFn;
});

When(
  'llega una petición Range {string} sobre un MP4 en caché de 10 bytes',
  async (rangeHeader: string) => {
    assert.ok(buildRangeResponse);
    const payload = new Uint8Array([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    const fullResp = new Response(payload, {
      status: 200,
      headers: { 'Content-Type': 'video/mp4' },
    });
    lastResponse = await buildRangeResponse(fullResp, rangeHeader);
  }
);

When(
  'llega una petición Range {string} fuera de límite sobre un MP4 de 10 bytes',
  async (rangeHeader: string) => {
    assert.ok(buildRangeResponse);
    const payload = new Uint8Array([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    const fullResp = new Response(payload, {
      status: 200,
      headers: { 'Content-Type': 'video/mp4' },
    });
    lastResponse = await buildRangeResponse(fullResp, rangeHeader);
  }
);

Then(
  'la respuesta debe tener estado {int} y Content-Range {string}',
  (expectedStatus: number, expectedRange: string) => {
    assert.ok(lastResponse);
    assert.equal(lastResponse.status, expectedStatus);
    assert.equal(lastResponse.headers.get('Content-Range'), expectedRange);
  }
);

Then(
  'la respuesta debe incluir Accept-Ranges {string} y longitud {int} bytes',
  async (expectedAccept: string, expectedLen: number) => {
    assert.ok(lastResponse);
    assert.equal(lastResponse.headers.get('Accept-Ranges'), expectedAccept);
    assert.equal(lastResponse.headers.get('Content-Length'), String(expectedLen));
    const buf = await lastResponse.arrayBuffer();
    assert.equal(buf.byteLength, expectedLen);
  }
);

Then(
  'la respuesta debe tener estado {int} con Content-Range {string}',
  (expectedStatus: number, expectedRange: string) => {
    assert.ok(lastResponse);
    assert.equal(lastResponse.status, expectedStatus);
    assert.equal(lastResponse.headers.get('Content-Range'), expectedRange);
  }
);

Then('public\\/sw.js no debe intentar ejecutar cache.put sobre respuestas con estado 206', () => {
  assert.ok(!swContent.includes('networkResponse.status === 206'));
  assert.ok(swContent.includes('networkResponse.status === 200'));
});
