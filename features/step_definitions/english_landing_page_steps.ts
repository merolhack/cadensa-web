import { Given, When, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ENGLISH_TECHNIQUES } from '../../src/lib/i18n';
import sitemap from '../../src/app/sitemap';

let entries: ReturnType<typeof sitemap> = [];
let homeCatalogContent = '';

Given('que el catálogo ENGLISH_TECHNIQUES y el sitemap estático están cargados', () => {
  assert.ok(ENGLISH_TECHNIQUES.length > 0);
  homeCatalogContent = fs.readFileSync(
    path.join(process.cwd(), 'src', 'components', 'TechniquesCatalogHome.tsx'),
    'utf-8'
  );
});

When('se consulta la entrada {string} en sitemap.ts y los datos de idioma inglés', (route: string) => {
  assert.ok(route.startsWith('/'));
  entries = sitemap();
});

Then('deben existir las 7 técnicas en inglés con slug canónico válido', () => {
  assert.equal(ENGLISH_TECHNIQUES.length, 7);
  for (const tech of ENGLISH_TECHNIQUES) {
    assert.ok(tech.name.length > 0);
    assert.ok(tech.slug.length > 0);
    assert.ok(tech.summary.length > 0);
  }
});

Then('sitemap.ts debe incluir {string} con alternates es, en y x-default', (url: string) => {
  const match = entries.find((e) => e.url === url);
  assert.ok(match, `No se encontró ${url} en sitemap.ts`);
  const langs = match.alternates?.languages as Record<string, string> | undefined;
  assert.ok(langs);
  assert.equal(langs.es, 'https://cadensa-web.pages.dev/');
  assert.equal(langs.en, 'https://cadensa-web.pages.dev/en');
  assert.equal(langs['x-default'], 'https://cadensa-web.pages.dev/');
});

Then('la cabecera de Inicio en español debe enlazar a {string}', (href: string) => {
  assert.ok(homeCatalogContent.includes(`href="${href}"`), `Falta enlace ${href} en Inicio`);
});
