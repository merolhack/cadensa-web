---
title: "Auditoría Semanal de Gasto de Tokens y Eficiencia de Contexto"
category: "operations"
tags: [tokens, context, mcp, ai-router, groq, ollama, nvidia-nim, notebooklm, efficiency]
last_updated: "2026-12-27"
sources:
  - "scripts/mcp_budget_ledger.py"
  - "scripts/sync-wiki-to-notebook.mjs"
  - "C:\\Users\\lenin\\.gemini\\antigravity\\mcp_config.json"
  - "C:\\Users\\lenin\\AppData\\Local\\Xeon-Nexus-Sentinel\\logs\\agent-telemetry.jsonl"
related:
  - "AGENTS.md"
  - "wiki/operations/gemini_notebook_integration.md"
  - "wiki/operations/zero_hang_unattended_protocol.md"
---

# Auditoría Semanal de Gasto de Tokens y Eficiencia de Contexto

> **Límite de evidencia:** Antigravity IDE no expone localmente la cuota semanal exacta de tokens facturados ni hay CLI `agy` en `PATH`. Las métricas siguientes provienen exclusivamente de registros locales verificables (`2026-12-20` a `2026-12-27`): logs de conversaciones, ledger MCP y uso de Gemini Notebook.

---

## 1. Línea Base Medida (Últimos 7 Días)

| Fuente / Capa | Métrica Verificada | Costo / Cuota |
| :--- | :--- | :--- |
| **Antigravity IDE (Logs locales)** | `13` conversaciones activas; `8.99 MB` en `transcript_full.jsonl` (`5.96 MB` compacto); `1,780` directorios de pasos. | Hilo `bd1bc526` concentra **`6.56 MB` (`73.0%`)**, `42` `USER_INPUT`, `888` `PLANNER_RESPONSE`, `1,448` `GENERIC`, `4` `CHECKPOINT`s; hilo `fc13606f` = `1.11 MB` (`12.3%`, `348` pasos). |
| **Perfil MCP (`mcp_config.json`)** | `3` servidores activos (`codebase-memory`, `ai-router`, `notebooklm-mcp`); `16` deshabilitados (`ollama-local`, `nvidia-nim`, `groq-cloud`, `chrome-devtools`, `cloudflare*`, etc.). | System prompt optimizado al mínimo operativo mientras se usa NotebookLM. |
| **Gemini Notebook (`get_usage`)** | `0.8%` de ventana actual (resetea `2026-12-27T23:15:31Z`) y `0.1%` del límite semanal (resetea `2026-12-31T23:15:31Z`). `CADENSA-LLM-WIKI-KARPATHY-MASTER.md`: `79` archivos (`~500 KB`). | Cuota prácticamente intacta (`99.9%` semanal libre). |
| **Modelos Secundarios (`mcp_budget_ledger.py`, `160` registros globales)** | `groq-cloud` (`openai/gpt-oss-120b`: `15` llamadas, `5,074` in / `14,859` out, `0%` fallo); `nvidia-nim` (`nemotron-3.5-lightning-30b-a3b`: `11` llamadas, `3,628` in / `5,989` out, `18.2%` fallo); `ollama-local` (`qwen3:8b-agent`: `84` llamadas, `8,522` in / `4,550` out, `8.3%` fallo). | `groq-cloud`: **`84.74%` cuota restante** (`$0`); `ollama-local`: `$0` cómputo local (alerta: `65.4%` en tareas no sensibles). |
| **Cómputo Local GPU y Pruebas** | ComfyUI (`SadTalker`, `Wav2Lip`, `GFPGAN 2x`, `MuseTalk`), `Whisper ASR`, `FFmpeg`, `pytest` (`49`), `Vitest` (`439`), `Cucumber` (`517` pasos). | **`$0` en tokens API**, pero cada turno de sondeo dentro de un hilo largo multiplica la re-lectura de contexto en Antigravity. |

---

## 2. Reglas Operativas de Ahorro (Aplicadas en Documentación, Riesgo Bajo)

1. **1 fase por conversación + `/compact` al cerrar bloque:** Evitar hilos multi-día como `bd1bc526` (`6.56 MB`). *Ahorro estimado:* **`50–70%`** de tokens de entrada por turno; *Riesgo:* Bajo.
2. **Sincronizar Gemini Notebook 1 vez al cierre de fase con `--if-changed`:** En `bd1bc526` se registraron `42` `list_sources`, `29` `add_source` y `25` `ask_question`. Agrupar ediciones de wiki y compilar/reemplazar el maestro una sola vez al final. *Ahorro estimado:* **`60–75%`** de turnos MCP de NotebookLM; *Riesgo:* Bajo.
3. **Un único timer de `~7 min` (`420 s`) para `CI & Deploy to Cloudflare Pages`:** Evitar múltiples sondeos `gh run list` (`89` menciones en `bd1bc526`). *Ahorro estimado:* **`60–70%`** de turnos de monitoreo CI; *Riesgo:* Bajo.
4. **No re-ejecutar `pytest` (49 pruebas de media/Python) cuando solo cambian docs/wiki/TS:** Reduce turnos y evita líneas `comfyui-batch` espurias en `wiki/log.md` (`209` menciones en `bd1bc526`), manteniendo la validación Python en CI o cuando se toque `scripts/`/`tests/python/`. *Riesgo:* Bajo.
5. **Enrutar tareas mecánicas sin secretos a `ai-router` → `groq-cloud` (`84.74%` cuota libre):** Reducir la concentración de `ollama-local` en tareas no sensibles (`65.4%`, umbral `25%`) y descargar copy/resúmenes del modelo principal. *Ahorro estimado:* **`15–25%`** en tareas mecánicas; *Riesgo:* Bajo.
6. **Prompts atómicos con criterio de parada explícito:** Cerrar iteraciones en cuanto pase el criterio de aceptación (sin rondas redundantes) y mantener perfil MCP `core` cuando no se requiera `notebooklm-mcp`.
