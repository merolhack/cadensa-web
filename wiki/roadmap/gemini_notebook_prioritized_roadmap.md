---
title: "Hoja de Ruta Priorizada por Gemini Notebook (P0–P3)"
category: "roadmap"
tags: [roadmap, gemini-notebook, clinical, behavioral-design, p0, p1, p2, p3, webxr, fhir, act-cbt]
last_updated: "2026-12-27"
sources:
  - "Gemini Notebook: Cadensa: Fluidez y Terapia del Habla (015dcad0-c2a3-4512-97eb-59ac4293d8c0)"
  - "wiki/roadmap/multi_model_next_steps_review.md"
related:
  - "TODO.md"
  - "wiki/roadmap/next_steps_plan.md"
  - "wiki/roadmap/strategic_roadmap_2026_2027.md"
  - "wiki/architecture/about_and_roadmap_sync.md"
---

# Hoja de Ruta Priorizada por Gemini Notebook (Horizontes P0–P3)

> **Origen:** Triage estratégico ejecutado en Gemini Notebook (`015dcad0-c2a3-4512-97eb-59ac4293d8c0`) cruzando la LLM Wiki (`v2.6.0`), telemetría real (GA4/GSC/Bing) y la revisión multi-modelo ([multi_model_next_steps_review.md](multi_model_next_steps_review.md)).  
> **Separación operativa:** Los ítems accionables inmediatos residen en [`TODO.md`](../../TODO.md); este documento gobierna los hitos completados P0–P3 y los horizontes de mediano/largo plazo (sincronizado con `/about`).

---

## 1. Hitos Ejecutados en Bloques P0–P3 (2026-12-23 a 2026-12-27)

- **✅ Prioridad P0 — Core Loop Móvil, 14 Videos Certificados, PWA `v2.6.0` y Telemetría GA4 (`c099b1e`, `655c170`):**
  - Práctica Rápida 60s (`?quick=60s`), Retos Diarios con *Streak Freeze* y metas adaptativas sin penalización clínica.
  - **14 MP4s certificados** (7 demostraciones + 7 tutoriales, `openai/whisper-small` ASR limpio, Pillow TrueType UTF-8, Quality Gate 14/14), enlazados en detalle, modal, catálogo, JSON-LD y `public/sw.js` (`cadensa-v2.6.0`, `19.46 MB` resiliente con `Promise.allSettled`).
  - Despacho GA4 Zero-PII vía `window.gtag` (`video_played` con `video_variant`/`surface`, `quick_practice_started`, `quick_practice_completed`).
- **🔄 P1 — Calibración WebGL/FACS (`49c4151`), Fonética (`44b3119`) y ACT/CBT (`25604c0`):**
  - Generador fonético ampliado por fonema y 5 dialectos; autorregistro emocional ACT/CBT 1–5; calibración `CERTIFIED_MP4_CALIBRATION` y manejo `webglcontextlost`/`restored` detrás del flag `cadensa_flag_webgl_avatar` (**apagado por defecto**).
- **🔄 P2 — Exposición ACT/CBT, Flags Experimentales, Duo WebRTC y Kids 2.0 (`c4f7ab2`):**
  - Escala previa ACT/CBT 1–5 en `RealWorldSimulator.tsx`; flags `cadensa_flag_webxr_exposure`, `cadensa_flag_rppg_webcam` y `cadensa_flag_ble_emg` (**apagados por defecto**); `DUO_METRICS_SYNC` en `telehealthP2P.ts`; contingencias Lidcombe/RESTART-DCM en `pediatricFluency.ts`.
- **🔄 Prioridad P3 — SMART on FHIR PKCE, i18n Beta y Capacitor (`fa47cd2`):**
  - `smartOnFhir.ts` (PKCE S256 y `Bundle` EHR); `i18n.ts` (`es`/`pt`/`en` tras `cadensa_flag_i18n_beta` **apagado por defecto**); `capacitor.config.ts` offline-first.
- **⏸️ Dominio Canónico TLD Personalizado (Diferido):**
  - Mantenido diferido por decisión explícita del usuario (sin compras ni gastos de infraestructura).

---

## 2. Roadmap de Mediano y Largo Plazo (Post-UAT Físico)

| Ítem | Horizonte | Esfuerzo | Riesgo | Criterio de Aceptación Medible |
| :--- | :---: | :---: | :---: | :--- |
| **Encendido progresivo de `cadensa_flag_webgl_avatar` (WebGL/FACS)** | **P1** | Medio | Medio | `0` regresiones de FPS (`< 16 ms/frame` o fallback automático a Canvas 2D ante `webglcontextlost`) en gama media/baja; `0 KB` externos; pesos FACS validados contra los 14 MP4s. |
| **Auditoría lingüística y encendido de `cadensa_flag_i18n_beta` (ES/PT/EN)** | **P2** | Medio | Bajo | `100%` de cadenas de UI, avisos YMYL y etiquetas `aria-label` revisadas en `es`, `pt` y `en` sin claves faltantes ni desbordes en tarjetas. |
| **Validación y encendido progresivo de flags P2 (`WebXR`, `rPPG`, `BLE`)** | **P2** | Alto | Alto | Supera pruebas en hardware real compatible (cámara/sensor BLE), registra escala ACT/CBT 1–5 y degrada con mensaje claro si falta soporte del navegador. |
| **Empaquetado nativo offline-first con Capacitor (iOS / Android)** | **P3** | Alto | Medio | Builds iOS/Android operando 100% offline con los 14 MP4s embebidos, `AudioWorklet` funcional sin límite de cuota Safari y `0` errores de permisos. |
| **Piloto institucional SMART on FHIR (PKCE S256) con AMTTM / INR / IMSS** | **P3** | Alto | Medio | Flujo PKCE S256 validado contra sandbox FHIR R4 externo exportando `DiagnosticReport` + `Observation` (LOINC/SNOMED-CT) y protocolo firmado con especialista aliado. |

---

## 3. Propuestas Descartadas por Validación Cruzada
- **Compra de dominio propio, servidor TURN pago y streaming HLS/DASH (Nvidia NIM):** descartados por restricción de cero compras y suficiencia de los 14 MP4s `< 2.0 MB` con HTTP 206 + `cadensa-v2.6.0`.
- **Subtítulos externos separados (Groq Cloud) y pruebas de cámara en práctica estándar (Ollama):** descartados porque los 14 MP4s ya integran subtítulos Pillow UTF-8 y la práctica estándar usa únicamente micrófono on-device.
