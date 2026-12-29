import { Given, When, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

let catalogContent = '';
let practiceContent = '';
let techniqueContent = '';
let globalsCss = '';

Given(
  'que se analizan los estilos de Home, Práctica STS, detalle de técnica y globals.css',
  () => {
    const root = process.cwd();
    catalogContent = fs.readFileSync(
      path.join(root, 'src', 'components', 'TechniquesCatalogHome.tsx'),
      'utf-8'
    );
    practiceContent = fs.readFileSync(path.join(root, 'src', 'app', 'page.tsx'), 'utf-8');
    techniqueContent = fs.readFileSync(
      path.join(root, 'src', 'app', 'techniques', '[slug]', 'page.tsx'),
      'utf-8'
    );
    globalsCss = fs.readFileSync(path.join(root, 'src', 'app', 'globals.css'), 'utf-8');
  }
);

When('se verifican las reglas responsivas para viewport Android de 360px', () => {
  assert.ok(catalogContent.length > 0);
  assert.ok(practiceContent.length > 0);
  assert.ok(techniqueContent.length > 0);
  assert.ok(globalsCss.length > 0);
});

Then(
  'las cabeceras de Home, Práctica STS y detalle de técnica deben declarar flex-wrap',
  () => {
    assert.ok(
      catalogContent.includes('flex flex-wrap items-center justify-between gap-2 py-2 sm:py-3'),
      'La cabecera de Home debe usar flex-wrap'
    );
    assert.ok(
      practiceContent.includes('w-full max-w-5xl flex flex-wrap items-center justify-between gap-2'),
      'La barra de Práctica STS debe usar flex-wrap'
    );
    assert.ok(
      techniqueContent.includes('flex flex-wrap items-center gap-2 max-w-full'),
      'La navegación del detalle de técnica debe usar flex-wrap'
    );
  }
);

Then(
  'la pestaña clínica debe mostrar etiqueta corta {string} en móvil preservando su aria-label accesible',
  (shortLabel: string) => {
    assert.ok(
      catalogContent.includes(`<span className="sm:hidden">${shortLabel}</span>`),
      `Debe existir la etiqueta corta móvil "${shortLabel}"`
    );
    assert.ok(
      catalogContent.includes('aria-label="Laboratorio y Herramientas Clínicas"'),
      'Debe preservarse el aria-label completo'
    );
  }
);

Then('globals.css debe aplicar overflow-x clip sin romper el posicionamiento sticky', () => {
  assert.ok(globalsCss.includes('overflow-x: clip;'));
  assert.ok(catalogContent.includes('overflow-x-clip'));
  assert.ok(practiceContent.includes('overflow-x-clip'));
  assert.ok(techniqueContent.includes('overflow-x-clip'));
});
