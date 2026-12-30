---
title: Iteración Autónoma y Validación Cruzada Multi-Modelo (2026-12-30)
category: roadmap
tags: [iteration, multi-model, nvidia-nim, groq-cloud, ollama, pytest, hygiene, uat]
date: 2026-12-30
status: completed
---

# Iteración Autónoma y Validación Cruzada (2026-12-30)

## 1. Bloques Priorizados (Ejecutados vs Diferidos)

| Prioridad | Bloque | Estado | Evidencia / Justificación |
| :---: | :--- | :---: | :--- |
| **P0** | Aislar `HISTORY_DIR` y `WIKI_LOG_PATH` en `pytest` (`tmp_path`) | **✅ Hecho** | `tests/python/test_pipeline_integration.py`: `test_orchestrator_resilience_on_phase_failure` y `test_orchestrator_blocks_publish_when_gate_fails` ahora redirigen escrituras a `tmp_path` en vez de contaminar `wiki/raw/comfyui/history/` y `wiki/log.md`. |
| **P1** | Verificar en vivo rutas `/`, `/en`, `/en/techniques/easy-onset`, `/sw.js`, `/sitemap.xml` | **✅ Hecho** | Todas responden `HTTP 200` tras deploy de `4c5342e`. |
| **P2** | Preservar intactos los 14 ítems sin commit (1 report + 10 pytest previos + 3 SEO `mode-only`) | **✅ Hecho** | Ni commiteados, ni revertidos, ni eliminados. |
| **P0 (ext)** | Reverificación visual Android `360 px` + `Quick Practice` (`60 s`) + `Range 206` iPhone real | **⏳ Diferido** | Bloqueador externo: requiere hardware físico o sesión interactiva en BrowserStack Live. |
| **P0 (ext)** | Confirmar `quick_practice_completed` en GA4 `560646502` | **⏳ Diferido** | Bloqueador externo: último valor medido `0`; requiere completar una sesión de `60 s` en producción. |
| **P0 (ext)** | Solicitar indexación manual en GSC para 6 rutas pendientes | **⏳ Diferido** | Bloqueador externo: requiere acción manual en consola web de Google Search Console. |

## 2. Validación Cruzada Multi-Modelo (`ai-router`)

| Proveedor | Modelo | Propuestas | Veredicto |
| :--- | :--- | :--- | :--- |
| **Nvidia NIM** | `nvidia/nemotron-3.5-lightning-30b-a3b` | 1) `sw.js` Range fallback; 2) `layout.tsx` 360px cap; 3) test UTC→local `EmotionalCheckin`. | Los 3 ítems **ya estaban desplegados** (`364e7e9`, `9a78ba2`, `a0d397d`). Sin ediciones duplicadas. |
| **Groq Cloud** | `openai/gpt-oss-120b` | 1) `git clean`/borrar artefactos pytest; 2) reemplazar reporte telemetría por stub; 3) envolver scripts SEO en guard JS `typeof window`. | **3 descartados:** #1 viola la regla de preservar sin borrar; #2 innecesario; #3 lenguaje erróneo (son scripts Python CLI con diff `mode-only` `+0/-0`). Coincide en diferir BrowserStack/GA4/GSC. |
| **Ollama local** | `qwen3:8b-agent` (offline) | **P0:** asegurar `tmp_path` en pytest; **P1:** validar `/en` y sitemap; **P2:** documentar bloqueadores externos. | **P0 aplicado en esta iteración**; P1 verificado en vivo; P2 documentado arriba. |

## 3. Reglas y Restricciones
- Sin compras, sin cuentas nuevas, sin outreach y sin credenciales expuestas.
- Verificación de cierre: `0` tareas activas en background (`manage_task(list)`).
