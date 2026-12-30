---
title: Iteración 3 — Evidencia GA4/GSC, Preparación UAT y Blindaje P1.3 (2026-12-30)
category: roadmap
tags: [iteration-3, ga4, gsc, uat, p1-3, weekly-tension-chart, webrtc, telehealth]
date: 2026-12-30
status: completed
---

# Iteración 3 — Evidencia GA4/GSC y Blindaje P1.3 (2026-12-30)

## 1. Consulta a Gemini Notebook (`session_id: "d436cd32"`)
- **Tool:** `ask_question` solo lectura (Windows, `killProcessTree.mjs`) sobre `015dcad0-c2a3-4512-97eb-59ac4293d8c0`.
- **Recomendación #1 elegida (`P1.3`):** blindar en UI/pruebas con reloj simulado el fix UTC→local (`WeeklyTensionChart.tsx`) y la reconexión WebRTC (`TelehealthRoom.tsx`: `disconnected`/`failed` + `iceRestart` sin TURN pago).
- **Fuentes citadas por Notebook:** `iteration_review_2026_12_30_iter2.md` (§1), `iteration_review_2026_12_28.md` (§1, §4), `emotional_checkin_act_cbt.md` (§2, §3), `telehealth_p2p_webrtc.md` (§1, §2), `multi_model_next_steps_review.md` (§1.A) y `log.md`.

## 2. Evidencia Read-Only GA4, GSC/Bing y UAT (`2026-12-30T23:00Z`)
- **GA4 (`properties/560646502`, rango `2026-10-01` → `today`, 0 PII, sin sobrescribir reporte preservado):**
  - `page_view`: **`1,353`** (`948` usuarios)
  - `session_start`: **`1,165`** (`937` usuarios)
  - `first_visit`: **`937`** (`937` usuarios)
  - `video_played`: **`88`** (`44` usuarios)
  - `technique_viewed`: **`43`** (`43` usuarios)
  - `technique_select`: **`36`** (`22` usuarios)
  - `metronome_start`: **`25`** (`13` usuarios) / `metronome_stop`: **`15`** (`6` usuarios)
  - `quick_practice_started`: **`4`** (`3` usuarios)
  - `routine_5min_start`: **`2`** (`1` usuario) / `simulator_scenario_start`: **`2`** (`2` usuarios)
  - `voice_tap_recorded`: **`1`** (`1` usuario)
  - **`quick_practice_completed`:** **`0`**
- **GSC URL Inspection API (`scripts/check_indexing_status.py --json`):** las **7** rutas `/techniques/<slug>` devolvieron **`HTTP 403`** (`You do not own this site, or the inspected URL is not in the property`) porque el service account tiene rol `siteRestrictedUser` (solo lectura Search Analytics, no Owner).
- **Bing Webmaster Tools API:** las **7** rutas `/techniques/<slug>` reportan **`⏳ En cola`** (`No registrado`).
- **UAT Runner (`scripts/browserstack_trial_runner.py --dry-run`):** **`exit 0`**, `0.0 min` consumidos, cola `1 → 4` lista dentro del tope `20.0 min`.

## 3. Cambios Aplicados (`P1.3`)
- `src/components/WeeklyTensionChart.test.tsx`: pruebas con `vi.useFakeTimers()`/`vi.setSystemTime()` en horario nocturno (`22:30` local) y tendencia en descenso.
- `src/components/TelehealthRoom.test.tsx`: caso `failed` con aviso empático y preservación de `80 BPM` + `pull_out` + `iceRestart` sin TURN pago.
- `features/p1_evening_chart_and_telehealth_resilience.feature` + `features/step_definitions/p1_evening_chart_and_telehealth_resilience_steps.ts`.

## 4. Preservación, Flags y Bloqueadores Reales
- **14 ítems previos sin commit** intactos (sin stage, sin commit, sin borrado).
- **5 `cadensa_flag_*`** siguen en **`false`** por defecto.
- **Bloqueadores externos exactos:** hardware físico/BrowserStack Live (`360 px` Android, `60 s` Quick Practice, iPhone Safari `Range 206`), completar `60 s` reales para subir `quick_practice_completed` en GA4 `560646502`, envío manual en consola web GSC (el service account es `siteRestrictedUser`), y sign-off clínico humano final.
