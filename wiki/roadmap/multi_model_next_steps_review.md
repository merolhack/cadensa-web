---
title: "Revisión Cruzada Multi-Modelo de Siguientes Pasos (P0–P3)"
category: "roadmap"
tags: [roadmap, multi-model, nvidia-nim, groq-cloud, ollama, gemini-notebook, triage]
last_updated: "2026-12-27"
sources:
  - "Nvidia NIM (nvidia/nemotron-3.5-lightning-30b)"
  - "Groq Cloud (openai/gpt-oss-120b)"
  - "Ollama Local (qwen3:8b-agent)"
  - "Gemini Notebook (cadensa-fluidez-y-terapia-del)"
---

# Revisión Cruzada Multi-Modelo de Siguientes Pasos (Post P0–P3)

Este documento registra literalmente los aportes de **Nvidia NIM**, **Groq Cloud** y **Ollama local** obtenidos al cerrar los bloques P0–P3, junto con los **acuerdos**, **desacuerdos** y **descartes** validados frente al repositorio real y el Gemini Notebook.

---

## 1. Hallazgos por Proveedor

### A) Nvidia NIM (`nvidia/nemotron-3.5-lightning-30b`)
- **Sugerencias emitidas:**
  1. Obtener un dominio propio HTTPS (TLS + HSTS).
  2. Implementar streaming adaptativo (HLS/DASH) y versiones low-res para redes 2G/3G.
  3. Activar y probar calibración WebGL/FACS con fallback a CPU.
  4. Añadir servidor TURN propio y reconexión automática en Duo WebRTC.
  5. Habilitar los flags de i18n (`es`/`pt`/`en`) con detección automática del navegador.
  6. Definir eventos de analítica anónimos (`video-play`, `practice-start/stop`, `calibration-success`).
- **Descartes y por qué:**
  - *Dominio propio HTTPS:* **Descartado** por decisión explícita del usuario de diferir compra de dominio.
  - *TURN server propio / HLS-DASH:* **Descartado** por restricción de cero compras/infraestructura paga; los 14 MP4s pesan `< 2.0 MB` cada uno (`657.9 KB`–`1.77 MB`) y ya usan HTTP 206 + precache `cadensa-v2.6.0`.
  - *Activar WebGL/i18n por defecto de inmediato:* **Descartado** por política de estabilidad; permanecen tras feature flags (`false`) hasta validación en hardware real y auditoría lingüística completa.
- **Acuerdo aplicable:** Analítica anónima orientada a práctica (ya implementada en `src/lib/telemetry.ts` con `window.gtag` Zero-PII) y manejo amigable de reconexión WebRTC.

### B) Groq Cloud (`openai/gpt-oss-120b`)
- **Sugerencias emitidas:**
  1. Control cómodo de reproducción de videos (velocidad `0.75×`, pausa automática, botón repetir).
  2. Subtítulos claros y personalizables (toggle accesible offline).
  3. Interfaz mínima y sin interrupciones inesperadas: mantener todos los flags experimentales (`WebGL`/`WebXR`/`rPPG`/`BLE`/`i18n`) apagados por defecto, cero pop-ups de analytics y layout de una columna en móvil.
  4. Feedback inmediato y no intrusivo (toast silencioso sin sonido forzado, opción modo silencioso, acceso rápido a ayuda).
  5. Privacidad y confianza sin barreras de registro (cero compras, sesión anónima local-first, enlace visible a privacidad y borrado local de sesión en 1 clic).
- **Acuerdos:** Mantener flags experimentales OFF por defecto, cero pop-ups intrusivos, feedback no punitivo y visibilidad clara de privacidad Zero Trust.
- **Descartes parciales:** Subtítulos externos separados no son necesarios como prioridad inmediata porque los 14 MP4s ya integran subtítulos UTF-8 Pillow de alto contraste, y el reproductor `<video controls>` nativo ya incluye pausa y velocidad.

### C) Ollama Local (`qwen3:8b-agent`)
- **Sugerencias emitidas (validación en teléfono físico real):**
  1. Rendimiento y fluidez de los 14 MP4s (cero lag, tiempo de carga inicial, compatibilidad iOS/Android).
  2. UX táctil en práctica (respuesta inmediata al toque, controles accesibles, retroalimentación visual).
  3. Consumo de recursos en dispositivos de gama media/baja (CPU, RAM, batería, datos móviles).
  4. Compatibilidad multi-resolución y orientación (vertical/horizontal, soporte PWA instalada).
- **Acuerdo:** Todo el checklist coincide 100% con el protocolo UAT en hardware real pendiente.
- **Descarte puntual:** Mención genérica a "movilidad de la cámara" en práctica estándar (la práctica principal usa micrófono on-device Zero Trust, no cámara).

---

## 2. Síntesis de Acuerdos y Desacuerdos

| Eje | Acuerdo Mayoritario | Desacuerdo / Tensión | Decisión Vigente |
|---|---|---|---|
| **Flags experimentales (`WebGL`, `WebXR`, `rPPG`, `BLE`, `i18n`)** | Groq + Gemini Notebook: mantenerlos OFF por defecto en producción estable. | Nvidia NIM propone activarlos ya. | **Se mantienen OFF (`false`)** hasta superar UAT en hardware real. |
| **UAT en teléfono físico real** | Ollama + Gemini Notebook: validar fluidez, audio y caché `19.46 MB` en iOS/Android reales. | — | **Prioridad inmediata en `TODO.md`**. |
| **Dominio / TURN / HLS** | Groq + Ollama: cero compras ni infraestructura paga. | Nvidia NIM sugiere dominio propio, TURN y HLS. | **Descartado** (dominio diferido, cero compras). |
