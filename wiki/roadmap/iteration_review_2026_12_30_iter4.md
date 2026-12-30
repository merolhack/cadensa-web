---
title: Iteración 4 — Calibración FACS Offline y Resiliencia WebGL P1.4 (2026-12-30)
category: roadmap
tags: [iteration-4, p1-4, webgl, facs, ibug, resilience, context-loss, feature-flags]
date: 2026-12-30
status: completed
---

# Iteración 4 — Calibración FACS Offline y Resiliencia WebGL (`P1.4`) (2026-12-30)

## 1. Consulta a Gemini Notebook (`session_id: "b30261b4"`)
- **Tool:** `ask_question` solo lectura (Windows, `killProcessTree.mjs`) sobre `015dcad0-c2a3-4512-97eb-59ac4293d8c0`.
- **Fuentes citadas por Notebook:** `iteration_review_2026_12_30_iter2.md` (§1), `iteration_review_2026_12_30_iter3.md` (§1, §4), `virtual_slp_avatar.md` (§4.1–§4.3), `video_generation_pipeline.md` (§6.2, §11), `gemini_notebook_prioritized_roadmap.md` (§1, §2).
- **Decisión:** ejecutar **`P1.4`** (único ítem P1 local pendiente tras `P0.2`, `P1.5` y `P1.3`), manteniendo `cadensa_flag_webgl_avatar = false` y los otros 4 flags en `false`.

## 2. Cambios Aplicados (`P1.4`)
- `src/lib/facsVisemeEngine.test.ts`: verificación del ratio `iBUG 60-67` (`12.11 / 2.29 ≈ 5.29 ≥ 3.5×`), reposo `<= 8.0 px`, frase vacía → `[]`, clamping de BPM (`30` → `1200 ms`, `240` → `333 ms`) y límites RMS (`-0.5`..`2.5`).
- `src/components/WebGLAvatar3DCanvas.test.tsx`: nuevo test verificando flag `false`, fallback accesible `Canvas 2D` cuando `detectWebGLSupport()` es `false`, evento `webglcontextlost` (`preventDefault()` + fallback `role="status"`), y liberación de recursos GPU al desmontar (`deleteBuffer` ×2, `deleteProgram` ×1, `deleteShader` ×2).
- `features/p1_webgl_facs_resilience.feature` + `features/step_definitions/p1_webgl_facs_resilience_steps.ts`.

## 3. Preservación, Flags y Bloqueadores Reales
- **14 ítems previos sin commit** intactos (sin stage, sin commit, sin borrado).
- **5 `cadensa_flag_*`** en **`false`** por defecto.
- **Siguiente cola local opcional:** `P2.6` (`smartOnFhir.ts` + `experimentalBiofeedback.ts` + `out/` Capacitor) y `P2.7` (expansión de frases i18n Fase 3).
- **Bloqueadores manuales externos:** hardware físico / BrowserStack Live (`360 px` Android, `60 s` Quick Practice, iPhone Safari `Range 206`), completar `60 s` en vivo para subir `quick_practice_completed` en GA4 `560646502` (último valor `0`), solicitud manual en consola web GSC (service account `siteRestrictedUser` → `HTTP 403`), y sign-off clínico humano final.
