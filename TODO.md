# Cadensa — TODO Operativo (Corto Plazo)

> **Origen:** Triage ejecutado en Gemini Notebook (`cadensa-fluidez-y-terapia-del`) cruzando `wiki/roadmap/multi_model_next_steps_review.md` (Nvidia NIM, Groq Cloud, Ollama local) contra el estado real del repositorio (`fa47cd2`).
> **Restricciones activas:** Dominio personalizado diferido por decisión del usuario; cero compras; cero cuentas nuevas; cero PII o voz fuera del dispositivo (Zero Trust).
> **Horizontes de mediano/largo plazo:** Ver [`wiki/roadmap/gemini_notebook_prioritized_roadmap.md`](wiki/roadmap/gemini_notebook_prioritized_roadmap.md).

---

| Estado | Ítem | Prioridad | Esfuerzo | Riesgo | Criterio de Aceptación Medible |
| :---: | :--- | :---: | :---: | :---: | :--- |
| [ ] | **UAT en teléfono físico Android Chrome (PWA `19.46 MB`) — Plan 3 Capas** | **P0** | Bajo | Bajo | Seguir [wiki/operations/uat_protocol.md §7](wiki/operations/uat_protocol.md): Capa 1 (Playwright CI + AVD local gratis) + Capa 2 (BrowserStack trial `100 min`, solo con autorización) + Capa 3 (teléfono propio). Verificar `14 MP4s` + `14 WebPs` en `cadensa-v2.6.0`, Modo Avión, `/?quick=60s` (audio + háptica) y `/techniques/easy-onset`. *(Sin crear cuentas ni activar trials sin autorización).* |
| [ ] | **UAT en teléfono físico iOS Safari (iPhone) — Plan 3 Capas** | **P0** | Bajo | Medio | Seguir [wiki/operations/uat_protocol.md §7](wiki/operations/uat_protocol.md): Capa 2 (BrowserStack `100 min` si se autoriza; Firebase Spark `5` corridas físicas/día solo aplica a Capacitor P3; LambdaTest `5×2 min` descartado) + Capa 3 (iPhone propio). Verificar cuota `< 50 MB`, Modo Avión, `AudioContext.resume()` con interruptor lateral y `/techniques/prolonged-speech`. |
| [ ] | **Indexación manual en GSC de las 6 rutas `/techniques/<slug>`** | **P0** | Bajo | Bajo | Solicitud enviada en Google Search Console para `syllable-timed-speech`, `light-contact`, `prolonged-speech`, `box-breathing`, `pull-out` y `cancellation`; estado cambia de `INDEXING_STATE_UNSPECIFIED` a rastreada/indexada con `VideoObject` válido (`PASS`) como en `easy-onset`. |
| [ ] | **Cerrar verificación en vivo de `quick_practice_completed` en GA4 (`560646502`)** | **P0** | Bajo | Bajo | `video_played` (`6` Realtime / `2` día), `technique_viewed` (`2` / `1`) y `quick_practice_started` (`1` Realtime) ya verificados en vivo el `2026-12-27`; completar 1 sesión de 60s (o clic en "Terminar y guardar") para confirmar `quick_practice_completed >= 1` en Realtime y consolidación 24–48h con `0` PII. |
| [ ] | **Reconexión amigable en Duo WebRTC (sin TURN pago)** | **P1** | Medio | Bajo | Ante desconexión de red simulada (`iceConnectionState` en `disconnected`/`failed`), `TelehealthRoom.tsx` muestra estado no punitivo en `<= 2 s`, permite regenerar señalización SDP en 1 clic sin perder el BPM/técnica activa y pasa pruebas Vitest/BDD. |
| [ ] | **Verificación de UX mínima y privacidad en UAT móvil** | **P1** | Bajo | Bajo | `0` pop-ups intrusivos de analítica en sesión móvil; layout en 1 columna sin scroll horizontal; enlace a `/privacy` y borrado local verificados en pantalla de teléfono real. |
