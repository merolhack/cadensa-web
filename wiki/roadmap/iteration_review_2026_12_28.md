---
title: Revisión Cruzada Multi-Modelo e Iteración Estable (2026-12-28)
category: roadmap
tags: [multi-model, nvidia-nim, groq-cloud, ollama, notebooklm, cross-validation, timezone, uat]
date: 2026-12-28
status: completed
---

# Revisión Cruzada Multi-Modelo e Iteración Estable (2026-12-28)

## 1. Bloques Priorizados Ejecutados
1. **P0 — Corrección Safari iOS (`364e7e9`):** soporte HTTP `Range 206` en `public/sw.js` y eliminación de `cache.put()` sobre respuestas `206`.
2. **P0 — Corrección Overflow Android `360 px` (`9a78ba2`):** `flex-wrap`, `min-w-0`, `overflow-x-clip` y etiqueta compacta móvil `Clínico` en Home, Práctica STS y `/techniques/[slug]`.
3. **P1 — Runner determinista BrowserStack trial (`1045450`):** `scripts/browserstack_trial_runner.py` con cola fija (`android_quick_practice` → `iphone_quick_practice_ga4` → `offline_precache` → `safari_video_range`), presupuesto, timeout duro, reintentos acotados, ledger y parada automática ante pago/tarjeta/límite.
4. **P1 — Corrección de desfase horario UTC vs local en `emotionalCheckinService.ts`:** detectada al ejecutar la suite local en `CST (UTC-6)` y validada unánimemente por Nvidia NIM, Groq Cloud y Ollama local.

## 2. Estado de Gemini Notebook
- **Compilado local generado:** `81` archivos Wiki (`513,549` caracteres, SHA-256 `24edaf0e0739...`).
- **Sync y consulta de próximos pasos en Notebook (`015dcad0-c2a3-4512-97eb-59ac4293d8c0`):** **BLOQUEADOS** por falta de sesión interactiva (`notebooklm-mcp is not authenticated. Run setup_auth first.`). No se fabricaron respuestas.

## 3. Consultas Multi-Modelo (`ai-router`) y Validación Cruzada

| Proveedor | Modelo | Recomendaciones principales | Decisión |
| :--- | :--- | :--- | :--- |
| **Nvidia NIM** | `nvidia/nemotron-3.5-lightning-30b-a3b` | 1) Corregir bucketing de fecha local en `emotionalCheckinService.ts`; 2) Reverificar Android Quick Practice en BrowserStack; 3) Auditar mapeo GA4 `quick_practice_completed=0`. | **#1 aplicado ahora**, #2 pendiente de trial BrowserStack, #3 ya verificado en unit/BDD (`QuickStartExercise.test.tsx`, `quick_practice_completion.feature`). |
| **Groq Cloud** | `openai/gpt-oss-120b` | 1) Parchear `emotionalCheckinService.ts` a fecha local; 2) Añadir unit tests de borde horario; 3) Reverificar Android S22/S23 e iOS Safari. Descartar cuentas nuevas, compras, outreach y cambios de privacidad. | **#1 y #2 aplicados ahora**, #3 pendiente de hardware/BrowserStack. |
| **Ollama local** | `qwen3:8b-agent` (offline) | 1) Corregir fechas con `moment.tz`; 2) Añadir `try-catch` en `sw.js` para Range 206; 3) Usar `max-width: 100vw` en contenedor principal. | **#1 parcial (aplicado con `Date` nativo, descartado `moment.tz`)**; #2 ya cubierto en `364e7e9`; **#3 descartado (`100vw` rompe scrollbars desktop; usamos `w-full overflow-x-clip`)**. |

## 4. Cambios Seguros Aplicados en Esta Iteración
- `src/lib/emotionalCheckinService.ts`: `computeWeeklyTensionTrend()` ahora convierte timestamps ISO con `toLocalDateIso(new Date(entry.createdAt))` (preservando cadenas `YYYY-MM-DD` puras), alineando los cubos con la fecha local del paciente y corrigiendo el fallo de `18:00–23:59 CST`.
- `src/lib/emotionalCheckinService.test.ts`: nuevo caso unitario verificando registros cerca de medianoche y cadenas `YYYY-MM-DD`.

## 5. Restricciones Respetadas
- Sin compras, sin cuentas nuevas, sin outreach, sin cambios de privacidad y cero credenciales expuestas.
