---
title: Runner Determinista de Pruebas BrowserStack Trial (Cola, Presupuesto y Parada Automática)
category: operations
tags: [browserstack, uat, python, budget, timeout, retries, ledger, zero-trust]
date: 2026-12-28
status: active
---

# Runner Determinista — BrowserStack Trial (`scripts/browserstack_trial_runner.py`)

Script Python estándar (sin dependencias externas) diseñado para ejecutar la cola UAT de BrowserStack en plan trial gratuito **sin desperdiciar minutos**, con presupuesto estricto, timeouts duros, reintentos acotados, registro persistente y parada automática ante señales de pago, tarjeta o agotamiento del trial.

---

## 1. Cola Priorizada Fija

| Prioridad | ID | Prueba | Plataforma | Presupuesto Sesión | Timeout Duro | URL Objetivo |
| :---: | :--- | :--- | :--- | :---: | :---: | :--- |
| **1** | `android_quick_practice` | Android Quick Practice tras corrección de overflow `360px` | `android_chrome` | `240 s` (`4.0 min`) | `180 s` | `/?quick=60s` |
| **2** | `iphone_quick_practice_ga4` | iPhone Quick Practice completo (`60s`) y verificación GA4 `560646502` | `ios_safari` | `240 s` (`4.0 min`) | `180 s` | `/?quick=60s` |
| **3** | `offline_precache` | Precache offline `cadensa-v2.6.0` (`~19.585 MiB`) y carga sin red | `android_chrome` | `180 s` (`3.0 min`) | `150 s` | `/` |
| **4** | `safari_video_range` | Reproducción de video demo y tutorial en Safari iOS (`Range 206`) | `ios_safari` | `180 s` (`3.0 min`) | `150 s` | `/techniques/easy-onset` |

Suma teórica de una pasada limpia sin reintentos: **`<= 14 min`** de presupuesto máximo asignado (con timeout duro acumulado `<= 11 min`), por debajo del tope global por defecto de **`20.0 min`**.

---

## 2. Reglas de Presupuesto, Timeout, Reintentos y Parada Automática

- **Presupuesto global (`--max-total-minutes`):** por defecto `20.0 min`; techo duro de seguridad `30.0 min` (bloquea valores mayores).
- **Presupuesto por sesión:** `min(session_budget_sec, presupuesto_restante_global)`.
- **Timeout duro por intento:** `ThreadPoolExecutor` + `future.result(timeout=...)` usando `time.monotonic()`. Ante timeout, registra `timeout` y cierra el executor sin bloquear.
- **Reintentos limitados (`--max-retries`):** por defecto **`1`** (máximo permitido **`2`**) con backoff lineal (`--retry-backoff-sec`, default `2.0 s`). Nunca reintenta errores no reintentables (`NonRetryableError`), fallos de autenticación (`401`/`403`) ni bloqueos de pago/límite.
- **Parada automática ante pago / tarjeta / límite (`EXIT_BLOCKED_PAYMENT_OR_LIMIT = 2`):**
  - Antes de lanzar sesiones consulta `GET https://api.browserstack.com/automate/plan.json`. Si devuelve `0` minutos restantes, HTTP `402` o marcadores (`credit card`, `payment required`, `upgrade plan`, `buy a plan`, `billing`, `trial expired`, `minutes exhausted`, `plan limit`, `subscription required`, `purchase required`), detiene toda la cola inmediatamente sin reintentar.
  - Los mismos marcadores se detectan también durante cualquier ejecución o excepción.
- **Registro persistente (`reports/browserstack_trial_ledger.json`):** guarda `total_minutes_consumed`, estado por ítem, reintentos, duración e historial de corridas. Con `--resume` (activo por defecto) omite ítems ya aprobados (`passed`).
- **Seguridad de credenciales:** lee exclusivamente `BROWSERSTACK_USERNAME` y `BROWSERSTACK_ACCESS_KEY` desde `.env` (o variables de entorno del proceso). **Nunca** imprime, persiste ni versiona valores; `redact_secrets()` sustituye cualquier credencial por `[REDACTED]`.

---

## 3. Uso

```bash
# Vista previa segura (0 minutos consumidos, 0 llamadas de red)
python3 scripts/browserstack_trial_runner.py --dry-run

# Corrida con presupuesto personalizado (requiere credenciales reales en .env)
python3 scripts/browserstack_trial_runner.py --max-total-minutes 15 --max-retries 1

# Re-ejecutar incluso ítems previamente aprobados
python3 scripts/browserstack_trial_runner.py --force
```

Códigos de salida: `0` OK, `1` fallo/timeout, `2` bloqueo por pago/tarjeta/límite, `3` credenciales ausentes en `.env`, `4` presupuesto global agotado.

> **Nota operativa:** BrowserStack Live es interactivo en navegador; el adaptador por defecto (`default_live_executor`) rechaza abrir sesiones en la nube vacías para evitar desperdiciar minutos. Para ejecución automatizada se inyecta un callback Playwright/Selenium en `run_queue(config, executor=...)`.

---

## 4. Validación (`tests/python/test_browserstack_trial_runner.py`)

Suite unitaria determinista con 9 casos cubriendo: orden exacto de la cola, `--dry-run` (0 min), credenciales faltantes (fail-closed), límites de presupuesto/reintentos, reintentos + persistencia de ledger + `--resume`, timeout duro, parada automática ante aviso de tarjeta/pago con redacción de secretos, bloqueo por `plan.json` con `0` minutos y parada por presupuesto global agotado.
