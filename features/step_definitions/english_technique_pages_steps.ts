import { Given, When, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { ENGLISH_TECHNIQUES } from '../../src/lib/i18n';
import sitemap from '../../src/app/sitemap';

let entries: ReturnType<typeof sitemap> = [];

Given('que existen las 7 técnicas clínicas en ENGLISH_TECHNIQUES', () => {
  assert.equal(ENGLISH_TECHNIQUES.length, 7);
});

When('se inspecciona cada guía y su ruta {string} en sitemap.ts', (routePattern: string) => {
  assert.ok(routePattern.includes('/en/techniques/'));
  entries = sitemap();
});

Then(
  'cada técnica debe incluir base neurobiológica, al menos 3 pasos y 3 frases en inglés',
  () => {
    for (const tech of ENGLISH_TECHNIQUES) {
      assert.ok(tech.neurobiologicalBasis.length > 20);
      assert.ok(tech.practicalSteps.length >= 3);
      assert.ok(tech.practicePhrases.length >= 3);
    }
  }
);

Then(
  'sitemap.ts debe exponer las 7 URLs {string} con alternates es, en y x-default',
  (routePattern: string) => {
    assert.ok(routePattern.includes('/en/techniques/'));
    for (const tech of ENGLISH_TECHNIQUES) {
      const esUrl = `https://cadensa-web.pages.dev/techniques/${tech.slug}`;
      const enUrl = `https://cadensa-web.pages.dev/en/techniques/${tech.slug}`;
      const match = entries.find((e) => e.url === enUrl);
      assert.ok(match, `Falta ${enUrl} en sitemap.ts`);
      const langs = match.alternates?.languages as Record<string, string> | undefined;
      assert.ok(langs);
      assert.equal(langs.es, esUrl);
      assert.equal(langs.en, enUrl);
      assert.equal(langs['x-default'], esUrl);
    }
  }
);
