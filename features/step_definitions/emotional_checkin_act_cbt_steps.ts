import { Given, When, Then } from '@cucumber/cucumber';
import assert from 'node:assert';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { EmotionalCheckinModal } from '../../src/components/EmotionalCheckinModal.js';
import { WeeklyTensionChart } from '../../src/components/WeeklyTensionChart.js';
import { EmotionalCheckinEntry } from '../../src/lib/emotionalCheckinService.js';

let modalHtml = '';
let chartHtml = '';
let sampleEntries: EmotionalCheckinEntry[] = [];

Given('que el usuario abre el modal de cierre emocional ACT\\/CBT', function () {
  modalHtml = renderToString(
    React.createElement(EmotionalCheckinModal, {
      isOpen: true,
      onClose: () => {},
      onSave: () => {},
      history: [],
      isAuthenticated: false,
    })
  );
});

Then('se muestra la micro-escala subjetiva de tensión percibida del 1 al 5', function () {
  assert.ok(modalHtml.includes('Nivel de tensión percibida (1 = calma, 5 = muy alta)'));
  assert.ok(modalHtml.includes('Calma') && modalHtml.includes('Muy alta'));
});

Then('se presenta una guía de defusión cognitiva ACT\\/CBT sin juicio', function () {
  assert.ok(modalHtml.includes('Defusión Cognitiva (ACT / CBT)'));
});

Then('se ofrecen opciones de situación temida para contextualizar el registro', function () {
  assert.ok(modalHtml.includes('Llamada telefónica') && modalHtml.includes('Decir mi nombre'));
});

Then('se indica explícitamente el almacenamiento local-first Zero Trust', function () {
  assert.ok(modalHtml.includes('Privacidad Zero Trust: guardado solo en este dispositivo'));
});

Given('que el usuario cuenta con registros emocionales recientes', function () {
  sampleEntries = [
    {
      id: 'c1',
      tensionLevel: 3,
      fearedSituation: 'Llamada telefónica',
      defusionPrompt: 'Defusión',
      techniqueId: 'sts',
      createdAt: new Date().toISOString(),
      synced: false,
    },
  ];
});

When('consulta la gráfica de tendencia semanal', function () {
  chartHtml = renderToString(
    React.createElement(WeeklyTensionChart, { entries: sampleEntries })
  );
});

Then('visualiza el promedio semanal de tensión y los últimos 7 días', function () {
  assert.ok(chartHtml.includes('Tendencia Semanal de Tensión (1–5)'));
  assert.ok(chartHtml.includes('Promedio 7 días: 3/5'));
});
