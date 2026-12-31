# Catálogo Maestro del LLM Wiki — Cadensa

> **Índice de Contenidos y Navegación Rápida**  
> Última actualización: 2026-12-27  
> Esquema de gobernanza: [SCHEMA.md](SCHEMA.md) | Bitácora de operaciones: [log.md](log.md)

Este catálogo resume e indexa de forma modular todas las páginas del conocimiento persistente de Cadensa. Los agentes LLM deben consultar este índice como paso previo antes de explorar páginas individuales.

---

## 🏛️ Gobernanza & Operaciones

| Documento | Descripción Breve | Categoría |
|---|---|---|
| [SCHEMA.md](SCHEMA.md) | Reglas de gobierno, las 3 capas del wiki y protocolos Ingest/Query/Lint para LLMs. | `governance` |
| [log.md](log.md) | Registro cronológico append-only de modificaciones, ingestas y auditorías. | `log` |
| [zero_hang_unattended_protocol.md](operations/zero_hang_unattended_protocol.md) | Protocolo Zero-Hang: prevención de bloqueos desatendidos, timeouts defensivos, desacople de stdin y watchdog. | `operations`, `reliability` |
| [deployment_runbook.md](operations/deployment_runbook.md) | Runbook de despliegue en Cloudflare Pages, variables de entorno y estrategia CDN/R2. | `operations`, `deployment` |
| [developer_handoff.md](operations/developer_handoff.md) | Guía de onboarding, mapa de repositorio, comandos de prueba y regeneración audiovisual. | `operations`, `handoff` |
| [uat_protocol.md](operations/uat_protocol.md) | Protocolo de pruebas de aceptación de usuario (UAT) y escenarios clínicos fonoaudiológicos. | `operations`, `uat` |
| [browserstack_uat_2026_12_28.md](operations/browserstack_uat_2026_12_28.md) | Ejecución parcial UAT BrowserStack (bloqueada por Chrome remote debugging), evidencia pre-flight 19.585 MiB, GA4 560646502 y fix SW Range 206 Safari iOS. | `operations`, `uat`, `browserstack`, `safari-ios` |
| [browserstack_trial_runner.md](operations/browserstack_trial_runner.md) | Runner determinista Python para BrowserStack trial: cola priorizada, presupuesto, timeout duro, reintentos, ledger y parada automática. | `operations`, `browserstack`, `python`, `budget` |
| [accessibility_and_monitoring.md](operations/accessibility_and_monitoring.md) | Estándares de accesibilidad WCAG 2.1 AA/AAA y telemetría de rendimiento Core Web Vitals. | `operations`, `accessibility` |
| [community_outreach_and_campaigns.md](operations/community_outreach_and_campaigns.md) | Estrategia de difusión comunitaria, historial de campañas de prueba, copys para Facebook/WhatsApp y prompts para Nano Banana. | `operations`, `community`, `outreach` |
| [gemini_notebook_integration.md](operations/gemini_notebook_integration.md) | Integración bidireccional con Gemini Notebook (`015dcad0-c2a3-4512-97eb-59ac4293d8c0`), sincronización automática de LLM Wiki y purga RPC. | `operations`, `notebooklm`, `mcp`, `sync` |
| [token_budget_and_context_efficiency.md](operations/token_budget_and_context_efficiency.md) | Auditoría semanal de gasto de tokens (Antigravity vs GPU local vs APIs externas) y reglas de eficiencia de contexto. | `operations`, `tokens`, `efficiency`, `mcp` |

---

## 🏗️ Arquitectura del Sistema (`wiki/architecture/`)

| Documento | Descripción Breve | Etiquetas |
|---|---|---|
| [overview.md](architecture/overview.md) | Visión holística de la arquitectura Jamstack desacoplada: Edge CDN + BaaS + Zero Trust. | `architecture`, `jamstack`, `overview` |
| [frontend.md](architecture/frontend.md) | Implementación en Next.js 16, React 19, Tailwind CSS v4, exportación estática y Client Components. | `frontend`, `nextjs`, `react`, `tailwind` |
| [backend_database.md](architecture/backend_database.md) | Diseño de base de datos en Supabase PostgreSQL, funciones PL/pgSQL, triggers y tipado estricto. | `backend`, `database`, `supabase`, `rls` |
| [cicd_deployment.md](architecture/cicd_deployment.md) | Automatización del ciclo de vida con GitHub Actions y despliegue inmutable a Cloudflare Pages. | `cicd`, `github-actions`, `cloudflare-pages` |
| [containerization.md](architecture/containerization.md) | Contenedor Docker multi-stage con Node 20 Slim + Nginx Alpine y configuración de SPA. | `docker`, `containers`, `nginx` |
| [testing.md](architecture/testing.md) | Pirámide de pruebas unitarias con Vitest y escenarios BDD con Cucumber y Gherkin. | `testing`, `vitest`, `cucumber`, `bdd` |
| [audio_engine.md](architecture/audio_engine.md) | Motor de metrónomo de precisión Web Audio API, scheduler lookahead y sincronía visual. | `web-audio`, `metronome`, `timing` |
| [audio_worklet_low_latency.md](architecture/audio_worklet_low_latency.md) | Procesador Audio Worklet en hilo independiente (<5ms) para detección VAD y sincronía foniátrica. | `web-audio`, `audio-worklet`, `vad`, `latency` |
| [telehealth_p2p_webrtc.md](architecture/telehealth_p2p_webrtc.md) | Telesalud fonoaudiológica P2P cifrada E2EE y sincronización de metrónomo por WebRTC DataChannel. | `webrtc`, `telehealth`, `e2ee`, `datachannel` |
| [cross_browser_compatibility.md](architecture/cross_browser_compatibility.md) | Compatibilidad multi-navegador (Chromium, WebKit, Gecko), safe areas, desbloqueo de audio y pruebas con Playwright. | `cross-browser`, `playwright`, `safari`, `firefox`, `edge` |
| [multi_device_cloud_sync.md](architecture/multi_device_cloud_sync.md) | Sincronización multi-dispositivo de frases de desafío con Supabase PostgreSQL Zero Trust RLS. | `supabase`, `sync`, `zero-trust`, `rls` |
| [auth_and_data_budget.md](architecture/auth_and_data_budget.md) | Diagnóstico de GitHub Actions, flujos OAuth/Magic Link, Soft Confirmation y dimensionamiento de datos por usuario. | `auth`, `oauth`, `ci-cd`, `database-budget` |
| [layout_and_responsive_standards.md](architecture/layout_and_responsive_standards.md) | Jerarquía de anchos homogéneos (max-w-5xl marco exterior, max-w-4xl contenido central, max-w-2xl componentes). | `frontend`, `layout`, `responsive`, `design-system` |
| [supabase_audit_and_schema_state.md](architecture/supabase_audit_and_schema_state.md) | Diagnóstico de tablas en Supabase, estado 404 del schema cache, aislamiento de pruebas y guía de migración SQL. | `supabase`, `database`, `audit`, `migrations` |
| [admin_dashboard.md](architecture/admin_dashboard.md) | Arquitectura del Dashboard Privado (/admin), modelo de roles RBAC en PostgreSQL, Zero Trust RLS y telemetría unificada. | `admin`, `security`, `rbac`, `zero-trust`, `rls` |
| [exercises_cms_and_export.md](architecture/exercises_cms_and_export.md) | CMS ligero en Supabase sobre public.exercises, exportación CSV cliente y soporte PWA offline. | `architecture`, `cms`, `csv`, `pwa`, `rls` |
| [hl7_fhir_interoperability.md](architecture/hl7_fhir_interoperability.md) | Interoperabilidad fonoaudiológica bajo estándar internacional HL7 FHIR R4 (DiagnosticReport, LOINC 77150-1, SNOMED-CT). | `fhir`, `interoperability`, `loinc`, `snomed-ct`, `ehr` |
| [about_and_roadmap_sync.md](architecture/about_and_roadmap_sync.md) | Arquitectura de la página Acerca de (/about), perfil del autor Lenin Meza y regla mandatoria de sincronización de TODO/ROADMAP. | `about`, `roadmap`, `governance`, `author` |
| [multimedia_and_video_facade.md](architecture/multimedia_and_video_facade.md) | Reproducción de video nativo con patrón Façade, cero CLS, lazy transfer y streaming HTTP 206. | `architecture`, `multimedia`, `video`, `player`, `performance` |
| [ai_video_generation_mcp.md](architecture/ai_video_generation_mcp.md) | Pipeline de generación de video asistido por servidores MCP (Ollama, Gemini GenMedia y FFmpeg) para cadencia rítmica. | `architecture`, `multimedia`, `video-generation`, `mcp`, `ffmpeg`, `ollama` |
| [video_generation_pipeline.md](architecture/video_generation_pipeline.md) | Pipeline parametrizado (SadTalker 30 FPS + Wav2Lip + GFPGAN 2×), Pillow UTF-8, auditoría ASR obligatoria, Quality Gate y certificación 14/14 (`c099b1e`). | `architecture`, `multimedia`, `video-generation`, `lipsync`, `tts`, `ffmpeg`, `guardrails` |
| [google_oauth_live_validation.md](architecture/google_oauth_live_validation.md) | Validación en vivo sin mocks de Google OAuth 2.0 (GCP cadensa-web-dev), 302 Handshake y adopción de sesiones huérfanas. | `architecture`, `auth`, `google-oauth`, `zero-trust`, `e2e` |
| [client_error_telemetry_and_observability.md](architecture/client_error_telemetry_and_observability.md) | Arquitectura híbrida de observabilidad de cliente y telemetría de errores (GA4 exception + Supabase Zero Trust RLS). | `architecture`, `observability`, `telemetry`, `errors`, `ga4`, `supabase` |
| [sitemap_and_gsc_indexing.md](architecture/sitemap_and_gsc_indexing.md) | Arquitectura de sitemap dinámico estático (11 URLs canónicas), robots.txt optimizado y alta en Google Search Console. | `architecture`, `seo`, `sitemap`, `search-console`, `indexing` |
| [proactive_error_alerting.md](architecture/proactive_error_alerting.md) | Despacho de alertas proactivas en tiempo real vía Webhooks (Discord, Slack, genérico) ante incidentes críticos fatales. | `architecture`, `alerts`, `webhooks`, `discord`, `slack` |
| [production_live_validation.md](architecture/production_live_validation.md) | Validación continua sobre Cloudflare Pages en caliente: GA4, Google OAuth y patrón PostgREST Blind-Drop (return=minimal). | `architecture`, `e2e`, `production`, `playwright`, `supabase` |
| [comfyui_workflow_validator_and_runner.md](architecture/comfyui_workflow_validator_and_runner.md) | Validador estructural contra /object_info, auto-remediación de tipos (SadTalker vs SaveVideo), WebSockets y auditoría Wiki. | `architecture`, `comfyui`, `automation`, `validation`, `websockets` |
| [comfyui_production_pipeline.md](architecture/comfyui_production_pipeline.md) | Pipeline secuencial de producción de alta definición (Audio Clínico GCP TTS con SSML IPA + SadTalker 512px + Wav2Lip GAN + GFPGAN 2x + Compositor 1920x1080). | `architecture`, `multimedia`, `comfyui`, `sadtalker`, `wav2lip`, `gfpgan`, `opencv`, `ffmpeg` |
| [internationalization_en.md](architecture/internationalization_en.md) | Internacionalización Fase 1–3 inicial: `/en`, `/en/techniques/[slug]`, auditoría `es`/`pt`/`en` (`12/12` claves), YMYL, `hreflang` y flags `false`. | `architecture`, `i18n`, `english`, `seo`, `hreflang` |

---

## 💡 Conceptos Clínicos & Patrones (`wiki/concepts/`)

| Documento | Descripción Breve | Etiquetas |
|---|---|---|
| [clinical_techniques_overview.md](concepts/clinical_techniques_overview.md) | Compendio y taxonomía de las 7 técnicas fonoaudiológicas: Fluency Shaping, Van Riper y Regulación Autónoma. | `clinical`, `overview`, `speech-therapy`, `fluency` |
| [syllable_timed_speech.md](concepts/syllable_timed_speech.md) | Fundamento clínico del habla rítmica silábica (STS), compensación de ganglios basales y fases de fluidez. | `clinical`, `speech-therapy`, `rhythm` |
| [clinical_report_and_jitter.md](concepts/clinical_report_and_jitter.md) | Generador de informe fonoaudiológico formal en PDF, métrica de jitter vocal inter-silábico y niveles de adherencia. | `clinical`, `reporting`, `jitter`, `pdf-export` |
| [altered_auditory_feedback_daf_faf.md](concepts/altered_auditory_feedback_daf_faf.md) | Fundamento neurobiológico y procesador acústico de retroalimentación auditiva retardada (DAF) y alterada en tono (FAF). | `clinical`, `daf`, `faf`, `altered-auditory-feedback`, `choral-effect` |
| [clinical_certificates_and_positive_reinforcement.md](concepts/clinical_certificates_and_positive_reinforcement.md) | Diplomas fonoaudiológicos de mérito y refuerzo positivo contingente para adherencia y reducción de ansiedad vocal. | `clinical`, `gamification`, `certificates`, `positive-reinforcement` |
| [diadochokinesis_assessment.md](concepts/diadochokinesis_assessment.md) | Evaluación estandarizada de diadococinesia oral (/pa-ta-ka/), tasa articulatoria (síl/s) y regularidad temporal. | `clinical`, `diadochokinesis`, `ddk`, `speech-therapy` |
| [phonetic_recognition_on_device.md](concepts/phonetic_recognition_on_device.md) | Validador fonético on-device Zero Trust comparando la articulación real vs frase objetivo. | `clinical`, `phonetic`, `zero-trust`, `levenshtein` |
| [formant_acoustics_biofeedback.md](concepts/formant_acoustics_biofeedback.md) | Biofeedback visual 2D de formantes F1/F2 para apertura mandibular y posición lingual. | `clinical`, `formants`, `biofeedback`, `acoustics` |
| [pediatric_fluency_gamification.md](concepts/pediatric_fluency_gamification.md) | Fluidez pediátrica gamificada para niños con avatares acústicos (Tortuga Zen, Castor, Colibrí). | `clinical`, `pediatric`, `gamification`, `children` |
| [easy_onset.md](concepts/easy_onset.md) | Inicio Vocal Suave: descomposición en 3 pasos (suspiro, subida, fonación) y control del espasmo aductor. | `clinical`, `easy-onset`, `laryngeal-control` |
| [light_articulatory_contact.md](concepts/light_articulatory_contact.md) | Contacto Articular Ligero: despresurización de consonantes oclusivas (/p, t, k, b, d, g/) y tacto de pluma (≤30%). | `clinical`, `light-contact`, `articulation`, `plosives` |
| [prolonged_speech.md](concepts/prolonged_speech.md) | Habla Prolongada y Fonación Continua: ligado vocal en legato (2.2s), eliminación de cortes glóticos y escala 2×. | `clinical`, `prolonged-speech`, `legato` |
| [box_breathing.md](concepts/box_breathing.md) | Respiración Cuadrada Diafragmática (4-4-4-4): estimulación del nervio vago y prevención del habla sin reserva aérea. | `clinical`, `breathing`, `autonomic-nervous-system` |
| [pull_out_technique.md](concepts/pull_out_technique.md) | Desactivación Activa en Bloqueo (Pull-Out de Van Riper): 3 etapas para congelar la fuerza, aflojar y deslizar. | `clinical`, `pull-out`, `van-riper`, `stuttering-modification` |
| [cancellation_technique.md](concepts/cancellation_technique.md) | Cancelación Post-Bloqueo de Van Riper: pausa reflexiva de 3s para cortar el reflejo de escape y reintentar con inicio suave. | `clinical`, `cancellation`, `van-riper`, `post-block` |
| [feedback_and_quality_reports.md](concepts/feedback_and_quality_reports.md) | Canal de retroalimentación comunitaria y reporte de errores en videos y técnicas con patrón Zero-Leak RLS. | `feedback`, `quality`, `clinical-telemetry`, `zero-trust`, `rls` |
| [custom_phrases_training.md](concepts/custom_phrases_training.md) | Entrenamiento personalizado de frases de desafío, palabras temidas y silabación STS local. | `clinical`, `custom-phrases`, `sts`, `local-storage` |
| [audio_self_monitoring.md](concepts/audio_self_monitoring.md) | Auto-escucha propioceptiva diferida con MediaRecorder API y aislamiento de audio Zero Trust. | `clinical`, `audio`, `self-monitoring`, `zero-trust` |
| [zero_trust_rls.md](concepts/zero_trust_rls.md) | Seguridad delegada a PostgreSQL: por qué el cliente es untrusted y cómo opera Row Level Security. | `security`, `postgres`, `rls`, `zero-trust` |
| [static_spa_paradigm.md](concepts/static_spa_paradigm.md) | Justificación técnica de `output: 'export'`, eliminación de servidores Node.js y restricciones. | `jamstack`, `spa`, `performance`, `edge` |
| [acoustic_block_detection.md](concepts/acoustic_block_detection.md) | Detección acústica on-device Zero Trust de bloqueos tónicos, prolongaciones y repeticiones clónicas. | `clinical`, `acoustics`, `disfluency`, `tonic-block`, `zero-trust` |
| [acoustic_ai_laryngeal_tension.md](concepts/acoustic_ai_laryngeal_tension.md) | Inferencia acústica on-device de micro-tensión laríngea, WebGPU y calibración fonética dialectal. | `clinical`, `acoustic-ai`, `laryngeal-tension`, `webgpu`, `dialect-presets` |
| [virtual_slp_avatar.md](concepts/virtual_slp_avatar.md) | Agente Avatar de IA Fonoaudiológico 3D: motor facio-articular en cliente, modelado respiratorio y visemas de técnicas clínicas. | `clinical`, `virtual-slp`, `avatar`, `threejs`, `facio-articular` |
| [phonetic_text_generator.md](concepts/phonetic_text_generator.md) | Generador dinámico de textos fonéticamente balanceados por dialecto (Client-Side NLP) clasificado por grupos consonánticos diana. | `clinical`, `nlp`, `phonetics`, `dialects`, `zero-trust` |
| [emotional_checkin_act_cbt.md](concepts/emotional_checkin_act_cbt.md) | Autorregistro emocional (escala 1–5 + situación temida), defusión cognitiva ACT/CBT, tendencia semanal y sync Zero Trust RLS. | `clinical`, `act`, `cbt`, `emotional-regulation`, `zero-trust`, `rls` |
| [beginner_video_tutorials.md](concepts/beginner_video_tutorials.md) | Coherencia 7/7 en dos versiones, metodología en 5 fases sin castigo, enlace en UI (`/techniques/<slug>`, modal, catálogo, JSON-LD, SW) y evidencias (`c099b1e`). | `clinical`, `tutorials`, `video-generation`, `non-punitive`, `asr-validation` |

---

## 🧩 Entidades & Componentes (`wiki/entities/`)

| Documento | Descripción Breve | Etiquetas |
|---|---|---|
| [supabase.md](entities/supabase.md) | Instancia singleton del cliente, variables de entorno requeridas y flujo de Supabase CLI. | `entities`, `supabase`, `postgres`, `auth` |
| [cloudflare_pages.md](entities/cloudflare_pages.md) | Infraestructura de edge hosting Anycast, configuración del action y distribución global. | `entities`, `cloudflare`, `hosting`, `edge` |
| [profiles_table.md](entities/profiles_table.md) | Esquema de la tabla `public.profiles`, foreign keys en cascada, triggers y políticas RLS. | `entities`, `database`, `schema`, `profiles` |
| [technique_media.md](entities/technique_media.md) | Contrato de los 14 activos MP4 (`*_avatar_final.mp4` + `*_tutorial.mp4`, `< 2.0 MB`), portadas WebP/PNG y campos tipados en `clinicalTechniques.ts`. | `entities`, `media`, `video`, `storage` |
| [comfyui_local_environment.md](entities/comfyui_local_environment.md) | Topología de rutas híbrida (Windows ComfyUI Desktop y WSL), custom nodes (SadTalker, Wav2Lip), modelos y endpoints REST/WS. | `entities`, `comfyui`, `local-environment`, `windows`, `wsl`, `nodes` |
| [google_cloud_tts.md](entities/google_cloud_tts.md) | Síntesis fonética silábica con Google Cloud Text-to-Speech, esquemas SSML con fonemas IPA y resiliencia offline. | `entities`, `gcp`, `tts`, `ssml`, `ipa`, `audio` |

---

## 🚀 Producto & Roadmap (`wiki/roadmap/`)

| Documento | Descripción Breve | Etiquetas |
|---|---|---|
| [activity_plan.md](roadmap/activity_plan.md) | Plan maestro detallado en 6 fases con desglose de actividades, criterios de calidad y entregables. | `roadmap`, `planning`, `backlog`, `activities` |
| [evolution_v2_plan.md](roadmap/evolution_v2_plan.md) | Plan de evolución v2: 10 mejoras clínicas, banner comunitario AMTTM y optimizaciones de audio y accesibilidad. | `roadmap`, `evolution`, `community`, `features` |
| [next_steps_plan.md](roadmap/next_steps_plan.md) | Plan de siguientes pasos para evolución clínica: ejercicios fonéticos, reportes para fonoaudiólogos y análisis vocal. | `roadmap`, `clinical`, `reporting`, `next-steps` |
| [product_evolution.md](roadmap/product_evolution.md) | Ruta de evolución técnica del PoC actual hacia el MVP interactivo (Web Audio, silabador, rachas). | `roadmap`, `product`, `mvp`, `audio` |
| [platform_telemetry_and_seo_plan.md](roadmap/platform_telemetry_and_seo_plan.md) | Auditoría de métricas y errores en GA4, Search Console, AdSense y Bing Webmaster Tools, con plan de remediación y nuevas funcionalidades. | `roadmap`, `analytics`, `seo`, `adsense`, `bing` |
| [strategic_roadmap_2026_2027.md](roadmap/strategic_roadmap_2026_2027.md) | Plan estratégico y hoja de ruta mensual 2026-2027: Agente Avatar Fonoaudiológico, NLP dialectal, WebXR, telepráctica y FHIR R4. | `roadmap`, `strategic`, `virtual-slp`, `avatar`, `2026-2027` |
| [gemini_notebook_prioritized_roadmap.md](roadmap/gemini_notebook_prioritized_roadmap.md) | Hoja de ruta priorizada (P0–P3) sintetizada con Gemini Notebook: Core Loop móvil ético, dominio TLD diferido, ACT/CBT, WebXR, Modo Dúo WebRTC, Lidcombe/RESTART-DCM, SMART on FHIR y Capacitor. | `roadmap`, `gemini-notebook`, `p0-p3`, `clinical` |
| [multi_model_next_steps_review.md](roadmap/multi_model_next_steps_review.md) | Revisión cruzada de siguientes pasos de Nvidia NIM, Groq Cloud y Ollama local (acuerdos, desacuerdos y descartes post P0–P3). | `roadmap`, `multi-model`, `nvidia-nim`, `groq-cloud`, `ollama` |
| [iteration_review_2026_12_28.md](roadmap/iteration_review_2026_12_28.md) | Validación cruzada 2026-12-28 (Nvidia NIM, Groq, Ollama), bloqueo honesto de NotebookLM y fix seguro UTC→local en `emotionalCheckinService.ts`. | `roadmap`, `multi-model`, `timezone`, `uat` |
| [iteration_review_2026_12_30.md](roadmap/iteration_review_2026_12_30.md) | Iteración autónoma 2026-12-30: fix `tmp_path` en pytest para `HISTORY_DIR`/`WIKI_LOG_PATH`, validación cruzada NIM/Groq/Ollama y bloqueadores externos. | `roadmap`, `multi-model`, `pytest`, `hygiene` |
| [iteration_review_2026_12_30_iter2.md](roadmap/iteration_review_2026_12_30_iter2.md) | Iteración 2 (2026-12-30): cobertura Playwright Capa 1 (`360 px`, `/en`, `ES↔EN`, `Range 206/416`), `vitest-axe` y `design_system_consistency` en `/en`. | `roadmap`, `playwright`, `e2e`, `a11y`, `range-206` |
| [iteration_review_2026_12_30_iter3.md](roadmap/iteration_review_2026_12_30_iter3.md) | Iteración 3 (2026-12-30): evidencia read-only GA4 (`page_view=1353`, `quick_practice_completed=0`), GSC (`HTTP 403` `siteRestrictedUser`), Bing (`En cola`) y blindaje P1.3 (`WeeklyTensionChart` + `TelehealthRoom`). | `roadmap`, `ga4`, `gsc`, `p1-3`, `webrtc` |
| [iteration_review_2026_12_30_iter4.md](roadmap/iteration_review_2026_12_30_iter4.md) | Iteración 4 (2026-12-30): calibración FACS offline `iBUG 60-67`, resiliencia `webglcontextlost`/cleanup GPU en `WebGLAvatar3DCanvas.tsx` (`P1.4`, flag `false`). | `roadmap`, `p1-4`, `webgl`, `facs`, `resilience` |

---

## 📂 Fuentes Crudas Inmutables (`wiki/raw/`)

| Documento | Descripción Breve | Tipo de Fuente |
|---|---|---|
| [clinical_foundations.md](raw/clinical_foundations.md) | Documento original sobre la terapia del habla, técnica de metrónomo y problema de abandono. | `clinical-spec` |
| [poc_specifications.md](raw/poc_specifications.md) | Requisitos originales de ingeniería, decisiones de stack y restricciones del PoC. | `engineering-spec` |
| [Plan_Estratgico_y_Hoja_de_Ruta_de_Evolucin.md](raw/Plan_Estratgico_y_Hoja_de_Ruta_de_Evolucin.md) | Plan estratégico mensual detallado de 12 meses basado en el análisis maestro y Virtual SLP Agent. | `strategic-analysis` |
| [comfyui/video-avatar.json](raw/comfyui/video-avatar.json) | Grafo API JSON de ComfyUI para la animación del Avatar Maestro con SadTalker. | `workflow-spec` |

## Income Automation & Passive-Income Validation
- [passive-income-validation-prompt.md](passive-income-validation-prompt.md) — Validation prompt (`2026-12-31`)
- [passive-income-validation-response.md](passive-income-validation-response.md) — Grounded Gemini Notebook validation response (`2026-12-31`)
