---
title: "Hoja de Ruta Priorizada por Gemini Notebook (P0–P3)"
category: "roadmap"
tags: [roadmap, gemini-notebook, clinical, behavioral-design, p0, p1, p2, p3, webxr, fhir, act-cbt]
last_updated: "2026-11-19"
sources:
  - "Gemini Notebook: Cadensa: Fluidez y Terapia del Habla (015dcad0-c2a3-4512-97eb-59ac4293d8c0)"
related:
  - "wiki/roadmap/next_steps_plan.md"
  - "wiki/roadmap/strategic_roadmap_2026_2027.md"
  - "wiki/operations/gemini_notebook_integration.md"
  - "wiki/architecture/about_and_roadmap_sync.md"
---

# Hoja de Ruta Priorizada por Gemini Notebook (Horizontes P0–P3)

> **Origen:** Síntesis estratégica generada por el Gemini Notebook oficial de Cadensa (`015dcad0-c2a3-4512-97eb-59ac4293d8c0`) cruzando la LLM Wiki local (`v2.5.0`), telemetría real (GA4, GSC, Cloudflare) y 208 fuentes clínicas y de diseño conductual (Fogg Behavior Model, Octalysis ético, ACT/CBT, STS y Van Riper).  
> **Estado:** Planificado en el ROADMAP activo para ejecución progresiva (sincronizado con `/about`).

---

## Prioridad P0 — Corto Plazo Inmediato (Semanas 1 a 4)
*Foco: Retención del hábito diario móvil, cero penalización clínica y desbloqueo de autoridad de dominio.*

1. **✅ [Implementado — 2026-12-23] Optimización del Core Loop Móvil sin Penalización Clínica (Fogg Behavior Model + Octalysis Ético)**
   - **Evidencia:** Telemetría GA4 confirma una recurrencia móvil de **3.76 sesiones/usuario** frente a 1.26 en escritorio.
   - **Acción ejecutada:** Consolidada la **Práctica Rápida en 1 Toque (60s)** directamente en el Hero de Home (`TechniquesCatalogHome.tsx`) y en los **Retos Diarios** (`DailyChallengeModal.tsx`) con **Streak Freeze** (`MAX_STREAK_FREEZES = 2`), **metas adaptativas** según historial (`computeAdaptiveDailyGoal` en `src/lib/streaks.ts`), feedback háptico configurable y cero penalizaciones por errores o disfluencias.
   - **Implementación técnica:** Reforzados los **Web App Manifest Shortcuts** (`public/manifest.json` con `id: "/"` y `/?quick=60s`, `/?quick=challenge`, `/?quick=kids`) y añadidos **recordatorios locales no intrusivos** 100% on-device (`src/lib/localReminders.ts`) con limpieza de query params tras el lanzamiento.

2. **Migración a Dominio Canónico TLD Personalizado (Desbloqueo SEO, AdSense y YMYL)**
   - **Diagnóstico:** El subdominio `cadensa-web.pages.dev` mantiene en cero las impresiones orgánicas en Google Search Console y bloquea la aprobación de Google AdSense por no ser un dominio de segundo nivel (TLD).
   - **Acción:** Configurar un registro CNAME en Cloudflare DNS hacia un dominio TLD propio (ej. `cadensa.app`), heredando SSL automático, indexación canónica prioritaria en Google/Bing bajo criterios de salud YMYL y habilitación formal de monetización ética.

---

## Prioridad P1 — Corto a Mediano Plazo (Meses 2 a 4)
*Foco: Evolución del avatar fisiológico interactivo, personalización fonética por dialecto y regulación emocional.*

1. **🔄 [Prototipo bajo Feature Flag — 2026-12-23] Evolución del Agente Avatar Fonoaudiológico Fisiológico en Tiempo Real (WebGL + Visemas FACS)**
   - **Problema resuelto:** Escalar más allá de videos MP4 pre-renderizados (ComfyUI + SadTalker + Wav2Lip + GFPGAN) hacia miles de frases personalizadas y tempos dinámicos en tiempo real sin inflar el bundle de la PWA offline.
   - **Avance implementado:** Motor FACS (`src/lib/facsVisemeEngine.ts`) + renderizado WebGL 3D procedural de 0 KB externos (`WebGLAvatar3DCanvas.tsx`) detrás del flag `cadensa_flag_webgl_avatar` / `NEXT_PUBLIC_ENABLE_WEBGL_AVATAR` en `VirtualSLPAvatar.tsx`, con sincronía de `AudioWorklet` RMS y `Web Speech API` a cualquier BPM.

2. **✅ [Implementado — 2026-12-23] Expansión del Generador Dinámico de Textos Fonéticamente Balanceados por Dialecto (`phoneticTextGenerator.ts`)**
   - **Acción ejecutada:** Ampliado `phoneticTextGenerator.ts` con `consonant_clusters` (sinfones consonánticos, 8 grupos en total), normalización de los 5 dialectos hispanohablantes (`normalizeDialectId`), priorización dialectal y `generateGraduatedProgression` (4 niveles: `isolated → bisyllables → sentences → prose`), integrado 100% local en la UI de práctica vía `PhoneticExerciseSelector.tsx`.

3. **✅ [Implementado — 2026-12-23] Módulo de Autorregistro Emocional y Defusión Cognitiva (ACT / CBT)**
   - **Acción ejecutada:** Integrada al cierre de sesión (`EmotionalCheckinModal.tsx` + `src/lib/emotionalCheckinService.ts`) la micro-escala subjetiva de **Nivel de Tensión Percibida 1–5**, tarjetas dinámicas de defusión cognitiva ACT/CBT, registro opcional de **Situación Temida**, gráfica semanal de 7 días (`WeeklyTensionChart.tsx`) en modal y `Dashboard.tsx`, almacenamiento local-first Zero Trust y sincronización multi-dispositivo vía Supabase RLS (`public.emotional_checkins`) solo con sesión activa.

---

## Prioridad P2 — Mediano Plazo (Meses 5 a 8)
*Foco: Transferencia ecológica al mundo real, telepráctica fonoaudiológica e infancias.*

1. **Desensibilización Fóbica en Realidad Virtual WebXR (Exposición Social Gradual)**
   - **Fundamento clínico:** Cerrar la brecha entre la fluidez en consultorio/app y la transferencia bajo estrés social real.
   - **Acción:** Implementar 3 escenarios inmersivos en navegador con Three.js / WebXR manteniendo el biofeedback de metrónomo en segundo plano:
     1. Llamada telefónica simulada.
     2. Pedido en comercio o cafetería con presión de tiempo.
     3. Entrevista laboral o exposición en aula.

2. **Modo Dúo Fonoaudiólogo-Paciente en Telesalud WebRTC E2EE**
   - **Acción:** Potenciar `TelehealthRoom.tsx` para que especialista y paciente compartan en vivo el metrónomo maestro-esclavo, el analizador de formantes F1/F2 y la Diadococinesia Oral (`/pa-ta-ka/`) en una sala P2P cifrada sin servidores de medios intermedios.

3. **Cadensa Kids 2.0 y Protocolos Indirectos (Lidcombe / RESTART-DCM)**
   - **Acción:** Ampliar el módulo pediátrico con avatares lúdicos de tempo lento y una interfaz orientada a padres para registrar contingencias verbales positivas ("eso sonó muy suave", "qué bien hablaste") sin generar presión comunicativa en niños de 2 a 6 años.

---

## Prioridad P3 — Mediano a Largo Plazo (Meses 9 a 12)
*Foco: Interoperabilidad hospitalaria, distribución nativa offline y expansión multilingüe.*

1. **Conector Hospitalario SMART on FHIR y Piloto Clínico Institucional**
   - **Acción:** Implementar autorización OAuth 2.0 / SMART on FHIR mapeando observaciones de fluidez (`Observation`, `DiagnosticReport` con LOINC y SNOMED-CT) hacia expedientes clínicos electrónicos (EHR).
   - **Validación:** Formalizar un estudio piloto de telepráctica junto a la **Asociación Mexicana de la Tartamudez (AMTTM)** y especialistas del INR o IMSS respaldado por métricas objetivas de Diadococinesia (SPS y jitter motor).

2. **Empaquetado Nativo Offline-First con Capacitor (iOS / Android)**
   - **Acción:** Compilar la SPA estática con Capacitor para distribución en Apple App Store y Google Play Store garantizando operación 100% offline con latencia cero en motor de audio, avatar 3D y banco de ejercicios.

3. **Expansión Fonética Multilingüe (Portugués e Inglés)**
   - **Acción:** Extender formantes F1/F2, silabación y visemas del motor acústico hacia comunidades bilingües de Brasil, Estados Unidos y Europa.
