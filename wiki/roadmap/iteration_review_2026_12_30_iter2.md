---
title: Iteración 2 — Cobertura E2E Capa 1 (360px, /en, Range 206/416) y Axe-Core en /en (2026-12-30)
category: roadmap
tags: [iteration-2, playwright, e2e, a11y, axe-core, i18n, range-206, 360px]
date: 2026-12-30
status: completed
---

# Iteración 2 — Cobertura Playwright Capa 1 y Accesibilidad `/en` (2026-12-30)

## 1. Consulta Previa a Gemini Notebook (`session_id: "64a72651"`)
- **Tool:** `ask_question` en modo solo lectura sobre `015dcad0-c2a3-4512-97eb-59ac4293d8c0` (`killProcessTree.mjs`).
- **Prioridades locales devueltas por Notebook (sin hardware, sin BrowserStack, sin GA4/GSC manual, sin compras/cuentas/outreach):**
  - **P0.1:** Resolver los 14 ítems previos sin commit → **excluido en esta iteración** por regla explícita de preservarlos intactos sin borrar/commitear/revertir.
  - **P0.2 (ELEGIDO):** Ampliar `tests/e2e/mobile_pwa_uat.spec.ts` (Capa 1 Chromium/WebKit) para validar `360 px` sin overflow en `/en` y `/en/techniques/*`, navegación bidireccional `ES ↔ EN` preservando `max-w-5xl`, y contrato `206`/`416` de `buildRangeResponse` en `public/sw.js`.
  - **P1.5 (ELEGIDO como complemento rápido):** Extender `design_system_consistency.test.ts` y `vitest-axe` (`accessibility.test.tsx`) a `EnglishLandingPage` (`/en`) y `EnglishTechniquePage` (`/en/techniques/easy-onset`).
  - **P1.3, P1.4, P2.6, P2.7:** Diferidos a iteraciones posteriores por alcance acotado.

## 2. Cambios Aplicados
- `tests/e2e/mobile_pwa_uat.spec.ts`: nuevo caso `[Android 360px]` validando `scrollWidth <= innerWidth + 1` y `.max-w-5xl` en `/`, `/en`, `/en/techniques/easy-onset` y `/en/techniques/syllable-timed-speech`; navegación `ES ↔ EN` con aviso YMYL visible; contrato `buildRangeResponse` (`206` `bytes 0-1/10`, `416` `bytes */10`, sin `cache.put()` en `206`).
- `src/tests/design_system_consistency.test.ts`: añadidos `src/app/en/techniques/[slug]/page.tsx` y `src/components/EnglishLandingPage.tsx` a `canonicalFiles`.
- `src/components/accessibility.test.tsx`: añadidos tests `vitest-axe` WCAG 2.1 AA para `/en` y `/en/techniques/easy-onset`.
- `features/layer1_e2e_en_and_range_contract.feature` + `features/step_definitions/layer1_e2e_en_and_range_contract_steps.ts`: contrato BDD de Capa 1.

## 3. Flags y Preservación
- Todos los `cadensa_flag_*` permanecen en `false` por defecto.
- Los 14 ítems previos sin commit (`reports/deep_telemetry_and_server_audit.json`, 10 artefactos `pytest` en `wiki/raw/comfyui/history/` y 3 scripts SEO `mode-only`) permanecen intactos.

## 4. Bloqueadores Externos Vigentes
- Reverificación visual y `Quick Practice` (`60 s`) en Android `360 px` real / BrowserStack Live + `Range 206` en iPhone Safari físico.
- Confirmar `quick_practice_completed >= 1` en GA4 propiedad `560646502` (último valor `0`).
- Solicitar indexación manual en GSC para las 6 rutas técnicas pendientes.
- Sign-off clínico humano final para contenido `es`/`pt`/`en`.
