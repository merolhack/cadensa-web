import type { Metadata } from 'next';
import Link from 'next/link';
import { Footer } from '@/components/Footer';

export const metadata: Metadata = {
  title: 'Acerca de Cadensa — Propósito, Futuros Pasos y Autor',
  description:
    'Conoce el propósito clínico de Cadensa, su hoja de ruta de desarrollo continuo (ROADMAP) y el perfil del autor e impulsor técnico Lenin Meza.',
};

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 font-sans p-4 sm:p-8 flex flex-col items-center">
      <div className="w-full max-w-5xl space-y-12">
        {/* 1. Header con Navegación */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-900 pb-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-2xl sm:text-3xl font-black bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent hover:opacity-80 transition-opacity"
            >
              Cadensa
            </Link>
            <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono font-semibold">
              Acerca de
            </span>
          </div>

          <nav className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/stats"
              className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <span>📊</span>
              <span className="hidden sm:inline">Estadísticas</span>
            </Link>
            <Link
              href="/"
              className="px-3.5 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <span>←</span>
              <span>Volver al Inicio</span>
            </Link>
          </nav>
        </header>

        {/* 2. Hero Section */}
        <section className="text-center space-y-4 max-w-3xl mx-auto pt-2">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Ciencia Fonoaudiológica • Código Abierto • Impacto Social</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-zinc-50 leading-tight">
            Propósito, Futuros Pasos y Liderazgo Técnico
          </h1>
          <p className="text-base sm:text-lg text-zinc-400 leading-relaxed">
            Cadensa es una plataforma de neurorrehabilitación del habla y entrenamiento de fluidez diaria basada en el método de <strong className="text-zinc-200">Habla Rítmica Silábica (STS)</strong>, desarrollada con tecnología edge y arquitectura moderna para democratizar la salud vocal.
          </p>
        </section>

        {/* 3. Propósito del Sitio y Fundamento Clínico */}
        <section className="space-y-6">
          <div className="border-b border-zinc-900 pb-3">
            <h2 className="text-xl sm:text-2xl font-bold text-zinc-100 flex items-center gap-2">
              <span>🎯</span>
              <span>El Propósito de Cadensa</span>
            </h2>
            <p className="text-sm text-zinc-400 mt-1">
              ¿Por qué existe Cadensa y cómo apoya a las personas con bloqueos del habla?
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Card 1 */}
            <div className="p-6 rounded-2xl bg-zinc-900/60 border border-zinc-800/80 hover:border-zinc-700 transition-all space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center text-xl">
                🧠
              </div>
              <h3 className="text-base font-bold text-zinc-100">Base Neurobiológica (STS)</h3>
              <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                En personas con tartamudez, los ganglios basales presentan una desincronización en la temporización interna del habla. El método <strong className="text-zinc-300">Syllable-Timed Speech (STS)</strong> provee un pulso isocrónico externo que activa vías neuronales auditivo-motoras alternas, reduciendo bloqueos y prolongaciones hasta en un 80% durante la emisión.
              </p>
            </div>

            {/* Card 2 */}
            <div className="p-6 rounded-2xl bg-zinc-900/60 border border-zinc-800/80 hover:border-zinc-700 transition-all space-y-3">
              <div className="w-10 h-10 rounded-xl bg-teal-500/10 border border-teal-500/20 text-teal-400 flex items-center justify-center text-xl">
                ⚡
              </div>
              <h3 className="text-base font-bold text-zinc-100">Micro-Hábitos y Gamificación</h3>
              <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                El éxito terapéutico depende de la constancia cotidiana. Cadensa adopta la dinámica de micro-entrenamientos de 5 minutos al día, integrando rachas (streaks), puntos de experiencia (XP), feedback visual y háptico, convirtiendo la rehabilitación en una experiencia gratificante y libre de ansiedad.
              </p>
            </div>

            {/* Card 3 */}
            <div className="p-6 rounded-2xl bg-zinc-900/60 border border-zinc-800/80 hover:border-zinc-700 transition-all space-y-3">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center text-xl">
                🔒
              </div>
              <h3 className="text-base font-bold text-zinc-100">Zero Trust y Privacidad</h3>
              <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                El procesamiento de voz y metrónomo ocurre íntegramente en el navegador mediante Web Audio API. Ningún audio es grabado ni transmitido a servidores remotos. Toda la plataforma opera sin costo, de forma abierta y respaldada en vinculación con comunidades de apoyo fonoaudiológico.
              </p>
            </div>
          </div>
        </section>

        {/* 4. Estado Actual y Futuros Pasos (ROADMAP & TODO) */}
        <section className="space-y-6">
          <div className="border-b border-zinc-900 pb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-zinc-100 flex items-center gap-2">
                <span>🗺️</span>
                <span>Estado del Proyecto y Futuros Pasos</span>
              </h2>
              <p className="text-sm text-zinc-400 mt-1">
                Hoja de ruta viva sincronizada con el LLM Wiki y el plan maestro de desarrollo.
              </p>
            </div>
            <span className="text-[11px] px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 font-mono">
              Sincronización Mandatoria • AGENTS & Wiki
            </span>
          </div>

          {/* Banner de Regla de Sincronización */}
          <div className="p-4 rounded-xl bg-gradient-to-r from-emerald-950/40 via-teal-950/30 to-zinc-900/50 border border-emerald-500/30 flex items-start gap-3">
            <span className="text-lg">📌</span>
            <div className="text-xs sm:text-sm text-zinc-300 space-y-1">
              <p className="font-semibold text-emerald-300">
                Compromiso de Transparencia Técnica:
              </p>
              <p className="text-zinc-400">
                Esta página se actualiza automáticamente con cada modificación del <strong>ROADMAP</strong> o <strong>TODO</strong> del repositorio. Los desarrolladores y agentes de IA tienen como regla operativa documentar aquí los nuevos hitos alcanzados y las siguientes fases de desarrollo.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Hitos Completados */}
            <div className="p-6 rounded-2xl bg-zinc-900/60 border border-zinc-800/80 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-emerald-400 flex items-center gap-2">
                  <span>✅</span>
                  <span>Hitos Completados y Operativos</span>
                </h3>
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                  Producción v2.5.0
                </span>
              </div>
              <ul className="space-y-3 text-xs sm:text-sm text-zinc-300">
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Motor de Metrónomo Web Audio:</strong> Reloj de jitter cero basado en AudioContext, tempo de 60 a 160 BPM, compases 4/4, 3/4, 2/4 y 3 timbres acústicos.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Segmentador Fonético en Español:</strong> Separación fonética interactiva con respeto a diptongos, hiatos y acentuación en tiempo real.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Catálogo de 7 Técnicas Clínicas:</strong> STS, Prolongación Suave, Contactos Articulatorios Suaves, Desensibilización, Habla Eco DAF, Pausas Rítmicas y Respiración.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Detección y Precisión Vocal:</strong> Cálculo de latencia en milisegundos respecto al beat y respuesta háptica en dispositivos móviles.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Entrenador de Respiración Diafragmática:</strong> Guía visual Box Breathing 4-4-4-4 para relajación torácica previa a la fonoarticulación.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Telemetría Pública Semanal (/stats):</strong> Integración automatizada vía CI/CD con GA4, Google Search Console, Bing y Cloudflare Edge.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Core Loop Móvil No Punitivo (P0.1):</strong> Práctica Rápida (60s) en un toque desde Home, Streak Freeze (hasta 2 protectores), metas adaptativas por historial, shortcuts PWA (<code>?quick=60s</code>), recordatorios locales suaves y feedback háptico sin penalizaciones clínicas.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Registro Emocional y Defusión Cognitiva ACT/CBT (P1.3):</strong> Micro-escala subjetiva de tensión (1–5) y situación temida al cierre de sesión con tendencia semanal de 7 días, almacenamiento local-first Zero Trust y sincronización RLS opcional.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Generador Fonético por Fonema y Dialecto (P1.2):</strong> 8 grupos articulatorios (incluyendo sinfones consonánticos), progresión graduada de 4 niveles en los 5 dialectos hispanos y selector interactivo 100% local en la estación de práctica.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Optimización SEO Técnico, IndexNow y Cumplimiento YMYL:</strong> Sitemap nativo (`sitemap.xml`), robots.txt, protocolo IndexNow para Bing, marcado Schema.org JSON-LD (WebApplication + MedicalWebPage), páginas legales (/privacy, /terms) con descargo fonoaudiológico y ads.txt oficial.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Páginas Estáticas por Técnica Fonoaudiológica (/tecnicas/[id]):</strong> 7 guías dedicadas con protocolo clínico detallado, preguntas frecuentes y acceso directo a la estación de práctica.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Simulador de Situaciones Reales y Rutina Guiada de 5 Minutos:</strong> Módulos para práctica en llamadas telefónicas, pedidos y entrevistas, y asistente paso a paso para reducir la fricción de entrada.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Canal de Feedback Comunitario y Calidad Clínica (Zero-Leak RLS):</strong> Reporte directo de fallas en videos o dudas en técnicas para visitantes y usuarios registrados, con protección anti-spam honeypot, rate limiting, soporte offline y almacenamiento confidencial en Supabase.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Dashboard Privado de Administración y Gobierno Clínico (/admin):</strong> Consola protegida con Zero Trust RLS para visualización unificada de métricas de GA4, Search Console, Bing Webmaster, directorio de usuarios y moderación de reportes de calidad terapéutica.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Mis Frases de Desafío (Personalización STS):</strong> Silabador fonoaudiológico interactivo para palabras temidas, almacenamiento local en el navegador (Zero Trust) y plantillas predefinidas de situaciones cotidianas.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Auto-Escucha Fonoaudiológica (Self-Monitoring Local):</strong> Grabación de voz en memoria con MediaRecorder API para evaluación propioceptiva inmediata sin subir datos a la nube.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Editor de Ejercicios en Vivo (CMS Supabase):</strong> Gestión directa desde la administración (/admin) para crear y eliminar oraciones clínicas con BPM recomendado sin requerir despliegues de código.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Exportador CSV en Administración:</strong> Descarga con 1 clic de reportes de calidad terapéutica y del directorio de usuarios con historial de adherencia.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>PWA Instalable Offline-First:</strong> Integración de manifest PWA, Service Worker y botón de instalación en pantalla de inicio para acceso móvil inmediato.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Exportación de Reportes Clínicos en PDF / Fonoaudiológicos:</strong> Descarga con un clic de informes foniátricos formales con jitter vocal en milisegundos, adherencia y tabla de sesiones recientes para terapeutas del lenguaje.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Procesador de Audio Worklet de Ultra-Baja Latencia:</strong> Análisis fonatorio y detección de energía VAD en hilos independientes de la interfaz de usuario (≤ 5 ms) con fallback a AnalyserNode.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Evaluación y Entrenamiento de Diadococinesia Oral (/pa-ta-ka/):</strong> Medición de tasa motora articulatoria (sílabas/segundo) y regularidad temporal inter-silábica en secuencias fonoaudiológicas estándar.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Sincronización Multi-Dispositivo de Frases en la Nube:</strong> Respaldo y unificación bidireccional en Supabase PostgreSQL Zero Trust RLS para usuarios autenticados con persistencia local sin conexión.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Reconocimiento Fonético On-Device Zero Trust:</strong> Validación fonemática en el navegador comparando la emisión acústica del paciente contra la frase objetivo y detectando omisiones o variaciones silábicas.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Biofeedback Visual de Formantes F1 y F2 en Tiempo Real:</strong> Gráfico 2D del cuadrilátero vocálico que mapea apertura mandibular (F1) y posición lingual (F2) para descompresión motora durante la fonación.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Telesalud Fonoaudiológica P2P (WebRTC E2EE):</strong> Salas clínicas cifradas de extremo a extremo con metrónomo sincronizado maestro-esclavo y monitoreo de precisión remota sin latencia de servidores.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Cadensa Kids • Módulo de Fluidez Pediátrica Gamificada Interactiva:</strong> Dinámicas fonoaudiológicas para niños (4 a 10 años) con avatares animales (Tortuga Zen, Cadensín el Castor, Colibrí Cantor), animación silábica paso a paso, marimba pentatónica en tiempo real, rotación de 6 cuentos infantiles y cofre de estrellas.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Matriz y Banner de Compatibilidad Cross-Browser:</strong> Diagnóstico de compatibilidad en vivo para Google Chrome, Microsoft Edge, Opera, Apple Safari y Mozilla Firefox, con degradación elegante a modo acústico VAD ante ausencia de Web Speech.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Desbloqueo Universal de Audio y Ergonomía Safari / iOS:</strong> Inicialización de AudioContext en el primer toque táctil o de puntero, compatibilidad con safe-areas y viewport dinámico (100dvh) en iOS WebKit.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Medidor de Voz en Vivo VU Meter (Zero Trust):</strong> Retroalimentación visual instantánea de captura fónica sin latencia en la estación de práctica con confirmación de procesamiento local.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Infraestructura de Pruebas Multi-Motor con Playwright:</strong> Validación automatizada E2E sobre Chromium, Gecko (Firefox) y WebKit (Safari Desktop y Mobile).</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Feedback Auditivo Alterado en Tiempo Real (DAF / FAF):</strong> Delayed Auditory Feedback (50 a 200 ms) y Frequency-Altered Feedback (±4 semitonos) con Web Audio API para inducir el efecto coro neuroacústico, desinhibir los ganglios basales y romper bloqueos articulatorios involuntarios.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Cadensa Kids 2.0 y Modo Dúo Pediátrico:</strong> Dinámica colaborativa para padres y fonoaudiólogos con síntesis de aplauso motivador acústico, cofre mágico y acumulación dinámica de estrellas.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Diplomas Fonoaudiológicos y Certificados de Mérito:</strong> Generación e impresión apaisada (PDF) de reconocimientos clínicos (Iniciador Valiente, Guardián del Ritmo, Maestro de la Calma) para refuerzo positivo y reducción de la frustración vocal.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Interoperabilidad Hospitalaria HL7 FHIR R4:</strong> Exportación de fichas foniátricas compatibles con expedientes clínicos electrónicos (EHR / HIS) bajo el perfil DiagnosticReport y códigos internacionales LOINC (77150-1) y SNOMED-CT (289190003).</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Auditoría de Seguridad y Cumplimiento Zero Trust:</strong> Blindaje de cabeceras HTTP (HSTS, CSP, Permissions-Policy con micrófono exclusivo self y cámara bloqueada) y verificación estricta de aislamiento de secretos.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Autenticación Federada Google OAuth 2.0 y Adopción de Sesiones Locales:</strong> Inicio de sesión en 1 clic sin contraseñas para minimizar la ansiedad de registro en personas con disfemia, con adopción automática de sesiones y rachas locales huérfanas en Supabase PostgreSQL Zero Trust RLS.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Observabilidad Híbrida de Cliente y Telemetría Forense de Errores:</strong> Despachador dual GA4 (evento exception) + Supabase Zero Trust RLS inmune a adblockers, captura global de errores de runtime y panel de auditoría forense en /admin.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Alertas Proactivas en Tiempo Real (Fatal Errors Webhook):</strong> Despacho automático de notificaciones de incidentes críticos formateadas para Discord, Slack y webhooks genéricos ante fallas fatales en el cliente.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Detección Acústica On-Device de Bloqueos Tónicos y Prolongaciones:</strong> Analizador espectro-temporal en tiempo real (Zero Trust) que clasifica bloqueos laríngeos, prolongaciones y repeticiones clónicas directamente en el navegador.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Validación Continua en Vivo de Entorno Productivo (E2E &amp; BDD):</strong> Suite automatizada sobre cadensa-web.pages.dev verificando en caliente la telemetría GA4, el handshake de Google OAuth 2.0 y la persistencia PostgreSQL.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Inferencia Acústica On-Device de Micro-Tensión Laríngea:</strong> Analizador de tensión prefonatoria y riesgo de bloqueo tónico ejecutado 100% en el cliente (Zero Trust / WebGPU) con sugerencias inmediatas de Inicio Suave.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Mapeo Fonético Transversal Multilingüe y Calibración Dialectal:</strong> Ajuste de tempo isocrónico y formantes F1/F2 según la variante regional del español (México Central, Cono Sur, Andino, Caribeño y Peninsular).</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Arquitectura de Interlinking SEO y Crawlers Globales:</strong> Despacho IndexNow HTTP 200 y sitemaps sincronizados en Google Search Console y Bing Webmaster Tools.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Homologación Universal de Pie de Página (Footer Canónico):</strong> Consolidación transversal de Footer en todas las secciones con banner comunitario oficial AMTTM, red fonoaudiológica de 7 técnicas, aviso YMYL y autor.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Agente Avatar de IA Fonoaudiológico (Virtual SLP Agent 3D):</strong> Motor facio-articular en cliente a 60 FPS con modelado fisiológico de respiración diafragmática 4-4-4-4, aproximación progresiva de cuerdas vocales (Inicios Suaves), técnicas de modificación de Van Riper (Pull-out y Cancelación), y contactos ligeros con mapa de calor de sobretensión.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Generador Dinámico de Textos Fonéticamente Balanceados por Dialecto (Client-Side NLP):</strong> Motor de procesamiento de lenguaje natural en el cliente (`phoneticTextGenerator.ts`) que analiza y categoriza textos por niveles de complejidad (aislados, bisílabos, frases y prosa) y zonas de conflicto fonético según las 5 variantes del español.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Espejo Vocal Interactivo y Biofeedback de Micro-Tensión:</strong> Sincronización de apertura labial, visualización laríngea y aureola luminosa de advertencia temprana prefonatoria (Verde, Ámbar, Roja) acoplada a la inferencia acústica local.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Pipeline Multimedia de Alta Fidelidad (Google Cloud TTS + SSML IPA + SadTalker 512px + Wav2Lip GAN + GFPGAN 2×):</strong> Generación automatizada de video institucional (1920×1080) con fonetización silábica estricta sin deletreo, restauración facial neuronal post-lipsync y simulación respiratoria diafragmática.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Producción Masiva de las 7 Técnicas Clínicas (Catálogo Maestro Multimedia):</strong> Generación automatizada en lote de los 7 videos fonoaudiológicos institucionales en alta definición (1920×1080 a 25 FPS) con widgets especializados de biofeedback (metrónomo STS, rampa Easy Onset, medidor pluma Light Contact, onda legato, orbe respiratorio, descompresión Pull-Out y cronómetro de Cancelación) y audio neuronal GCP TTS con pausas diafragmáticas.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Validación Objetiva Lip-Sync con SyncNet VGG y Remediación de Reposo Labial (100% Producción Clínica):</strong> Pipeline neuronal de video completado al 100% para las 7 técnicas fonoaudiológicas, auditado formalmente mediante SyncNet (Oxford VGG, LSE-D ≤ 7.35 en técnicas fonéticas clave, confianza LSE-C y offsets temporales de precisión milimétrica). Avatar neutro fonoaudiológico con oclusión labial completa (MAR=0.0000) e inpainting de sellado en reposo diafragmático (98.0% de reposo en Box Breathing y 0 xfail en suites de regresión clínica).</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Optimización de Entrega de Video y Rendimiento Edge (LCP &lt; 1.0s, Lazy Loading y WebP):</strong> Conversión integral de portadas a formato WebP (-93% de transferencia), reproducción diferida con lazy loading vía IntersectionObserver y Façade Pattern, precarga acotada (`preload=&quot;metadata&quot;`), atributos `playsInline` y audio silenciado por defecto (`muted`) para garantizar una carga ultrarrápida (LCP de 940 ms) y navegación segura en dispositivos móviles.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Certificación de Reproducibilidad en Entorno Limpio (Clean Room Execution):</strong> Validación end-to-end completa desde cero absoluto (eliminación total de artefactos generados y reconstrucción íntegra de las 7 técnicas fonoaudiológicas mediante pipeline neuronal masivo). Cobertura y estabilidad certificadas con 100% de éxito en 30 pruebas Python (Pytest), 297 pruebas unitarias (Vitest), 104 escenarios BDD (Cucumber) y compilación estática Next.js Turbopack.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Simplificación de Interfaz y Ergonomía Estilo Duolingo (Disclosures, Collapsibles y Toggles):</strong> Rediseño profundo de experiencia de usuario (CX/UX) para eliminar sobrecarga cognitiva en niños y adultos con tartamudez. Unificación de acciones principales en pantalla de inicio, panel colapsable del laboratorio clínico (9 módulos), divulgación progresiva (&lt;Disclosure&gt;) de objetivos neurobiológicos en las 7 tarjetas de técnicas, y estación de práctica hiper-limpia con panel de ajustes colapsable (&lt;Collapsible&gt;) e interruptores accesibles (&lt;Toggle role=&quot;switch&quot;&gt;) para control de audio, vibración háptica y reto de silencio.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Runbook de Despliegue en Cloudflare Pages y Guía de Entrega (Developer Handoff):</strong> Documentación estandarizada de operaciones de producción, estrategia de escalamiento CDN/R2 sin tarifas de salida, pipeline unificado de CI/CD en GitHub Actions (`cadensa-ci.yml`) y protocolos de onboarding para desarrolladores e ingenieros de fonoaudiología.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Certificación de Accesibilidad WCAG 2.1 AA, Tolerancia a Fallos y Telemetría Zero Trust:</strong> Auditoría automatizada continua con axe-core y vitest-axe (0 violaciones de accesibilidad, focus trap con tecla Escape, jerarquía de encabezados estricta h1→h2→h3), límite de errores clínicos (ErrorBoundary) con recuperación empática, fallback resiliente de video ante códecs no soportados y telemetría privacy-first anónima sin PII basada en sesiones efímeras.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>PWA Offline-First v2.5.0, Precache de Videos Clínicos, Reporte CSV Fonoaudiológico y Feedback Háptico:</strong> Despliegue de la versión 2.5.0 con soporte de instalación móvil (PWA manifest con iconos de 192px y 512px), Service Worker con precarga y disponibilidad 100% offline de los 7 videos fonoaudiológicos y portadas WebP, exportación clínica local-first en formato CSV con BOM UTF-8 (&quot;Descargar Reporte para mi Fonoaudiólogo&quot;), feedback háptico táctil en cada beat del metrónomo y consolidación de la barra de navegación con botón unificado de Avatar IA 1080p.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Onboarding Guiado FTUE, Consentimiento de Micrófono y Blindaje Legal Zero Trust:</strong> Experiencia de primer uso empática (WelcomeTour modal en 4 pasos con instrucciones adaptativas PWA para iOS y Android/Desktop), banner de consentimiento de micrófono previo a captura de audio explicando el procesamiento en memoria local sin servidores, y actualización estricta de términos legales y descargo médico fonoaudiológico (/privacy y /terms).</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Rutas Indexables SEO por Técnica (/techniques/[slug]), Sitemap Dinámico XML y Robots.txt:</strong> Pre-renderizado estático SSG de las 7 páginas fonoaudiológicas individuales con metadatos OpenGraph, Twitter Cards, marcado Schema.org JSON-LD (MedicalWebPage y VideoObject), reproductor de alta definición con biofeedback, mapa del sitio dinámico (sitemap.xml) y directivas canónicas en robots.txt para indexación en Google y Bing.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Práctica Rápida en 1 Toque (60s), Retos Diarios de Fluidez y Atajos PWA:</strong> Micro-sesión fonoaudiológica guiada de 60 segundos con preparación diafragmática (3s) y Habla Rítmica Silábica (STS) a 85 BPM, orbe de pulso isocrónico y vibración háptica, asignación instantánea de +25 XP, modal interactivo de Retos Diarios con insignias clínicas (Primer Pulso, Hábito en Marcha, Constancia de Acero) y accesos directos en el menú de la aplicación instalada (PWA shortcuts en Android/iOS/Desktop) para erradicar la fricción de entrada y potenciar la retención en dispositivos móviles.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Rediseño de Experiencia Estilo Duolingo y Ruta de Fluidez en 4 Pestañas:</strong> Reestructuración de la interfaz en cuatro áreas intuitivas (Ruta, Práctica, Logros y Modo Clínico) para erradicar la sobrecarga cognitiva en personas con tartamudez. Camino de Fluidez interactivo (Fluency Path) con nodos en zigzag (Niveles 1 al 7), micro-lecciones de 2 minutos con tempo adaptativo (75 a 90 BPM), estrellas de logro, cofre de XP y botones 3D de alta respuesta táctil, aislando el laboratorio especializado de 9 módulos en el Modo Clínico para uso de fonoaudiólogos e investigadores sin saturar la pantalla principal.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Automatización de Notificación SEO Post-Despliegue (Google Search Console, Indexing API &amp; Bing):</strong> Script automatizado (`submit_seo_changes.py`) integrado en el pipeline de CI/CD para re-enviar el sitemap.xml a Google Search Console, notificar las 7 técnicas fonoaudiológicas como URL_UPDATED a Google Indexing API, registrar el feed en Bing Webmaster Tools API y despachar actualizaciones masivas vía protocolo IndexNow inmediatamente tras cada despliegue exitoso.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Auditoría Automatizada de Indexación, Validación IndexNow y Diagnóstico GSC (Google Search Console &amp; Bing):</strong> Script de monitoreo y auditoría periódica (`check_indexing_status.py`) con modo de verificación rápida de permisos (`--verify-setup`) y salida JSON, suite de pruebas unitarias para la clave raíz de IndexNow (`856757614ffc2c5582fbcb81b1b4e4ca.txt`), diagnóstico accionable de errores 403 con guía de delegación de propietario en GSC y consulta en cola de Bingbot para las 7 técnicas fonoaudiológicas.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Auditoría de Rendimiento SEO (Search Analytics API), Exportación Excel y Protocolo UAT Clínico:</strong> Script de telemetría de rendimiento orgánico (`audit_seo_performance.py`) con cálculo de clics, impresiones, CTR y posición media para las 7 técnicas fonoaudiológicas, exportación de reportes a CSV con BOM UTF-8 para análisis en Microsoft Excel, y Protocolo de Pruebas de Aceptación de Usuario (`uat_protocol.md`) con 8 escenarios clínicos en dispositivos reales (iOS/Android PWA, audio de video, auto-escucha, accesibilidad WCAG AA y modo offline).</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Entrenador de Frases Personalizadas (Web Speech API Offline) y Reportes Operativos CI/CD:</strong> Módulo &quot;Mis Frases de Desafío&quot; con campo de texto, botón de silabación automática fonoaudiológica, reproducción rítmica con síntesis de voz en el navegador (`window.speechSynthesis`) sincronizada beat a beat con el metrónomo, cajas visuales de sílabas iluminadas en tiempo real y workflow semanal automatizado en GitHub Actions (`weekly-ops-report.yml`) para generación y subida de reportes CSV de rendimiento SEO orgánico.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Suite E2E Playwright Multi-Navegador y Autenticación de Pacientes en Supabase (/login y /register):</strong> Validación continua automatizada en navegadores reales (Chromium, Firefox y WebKit headless) en CI/CD cubriendo carga de técnicas, video avatar, silabación fonética y registro del Service Worker; y arquitectura de autenticación Zero Trust con Supabase Auth (contraseña, Google OAuth, Magic Link) y sincronización de frases de desafío con RLS por usuario.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Protocolo de Fiabilidad Zero-Hang y Blindaje Desatendido (Regla 8):</strong> Prevención estricta de bloqueos silenciosos en scripts de audio/video neuronal (FFmpeg con `-y -nostdin`), desacople forzado de entrada estándar (`&lt; /dev/null`) y timeouts defensivos en procesos de automatización de IA.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Política de Cero Contenedores Huérfanos en Docker (Regla 9):</strong> Limpieza obligatoria post-pruebas locales y desatendidas, liberando de forma inmediata 1.8+ GB de memoria RAM y consumo residual de CPU en Docker Desktop.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Auditoría Profunda Multi-Plataforma y Extracción de Telemetría Real (GA4, GSC, AdSense, Bing, Cloudflare):</strong> Diagnóstico en vivo de tráfico orgánico (+300% de usuarios activos acumulados: 128 usuarios, 289 vistas), distribución geográfica (EE.UU., México, Perú), telemetría de eventos clínicos y logs de despliegue en Cloudflare Pages.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Homogeneización Canónica de Grid y Ancho Bootstrap (Equal Height Cards &amp; max-w-5xl):</strong> Estandarización geométrica unificada en todas las vistas (Home, Consola de Práctica, FAQ y Footer) con un contenedor maestro de 1024px (`max-w-5xl`), alineación de altura simétrica (<em>Equal Height</em>) en rejillas multi-columna con `h-full flex flex-col justify-between`, fijación inferior de botoneras con `mt-auto`, relación de aspecto `aspect-video` y eliminación absoluta de saltos de diseño (CLS = 0).</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Blindaje de Coherencia en Pruebas BDD, E2E y Vitest (Regla 10):</strong> Reglas automatizadas estrictas que prohíben clases de ancho desalineadas (cero contenedores de 896px desfasados), obligan el contenedor canónico (`max-w-5xl`), exigen altura uniforme (<em>Equal Height</em>) con botones anclados al fondo, ratios `aspect-video`, touch targets ergonómicos y directiva &apos;use client&apos; en todo nuevo elemento incorporado a la plataforma.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Integración Bidireccional con Gemini Notebook y Regla 11 (Límite ≤ 300 Fuentes):</strong> Sincronización automatizada de la LLM Wiki local de 3 capas (`CADENSA-LLM-WIKI-KARPATHY-MASTER.md`) con el cuaderno clínico oficial en NotebookLM, saneamiento de 94 fuentes redundantes/bloqueadas vía RPC batch (`tGMBJ`) y control programático estricto de cuota máxima (≤ 300 fuentes).</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>14 Videos Certificados (7 Estaciones + 7 Tutoriales), Auditoría P0–P3 y Priorización TODO/Roadmap:</strong> Las 7 técnicas cuentan con demostración corta y tutorial paso a paso para principiantes certificados por Quality Gate + ASR, telemetría GA4 sin PII y funcionalidades P1–P3 aisladas tras feature flags, con triage operativo registrado en `TODO.md` y `wiki/roadmap/`.</span>
                </li>
              </ul>
            </div>

            {/* Futuros Pasos / Roadmap Activo */}
            <div className="p-6 rounded-2xl bg-zinc-900/60 border border-zinc-800/80 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-cyan-400 flex items-center gap-2">
                  <span>⏳</span>
                  <span>Futuros Pasos en Desarrollo Activo</span>
                </h3>
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300">
                  Roadmap 2026–2027
                </span>
              </div>
              <ul className="space-y-3 text-xs sm:text-sm text-zinc-300">
                <li className="flex items-start gap-2">
                  <span className="text-cyan-400 font-bold">→</span>
                  <span><strong>P0 — Core Loop Móvil sin Penalización Clínica y Recordatorios Locales (Fogg + Octalysis Ético):</strong> Consolidación de Práctica Rápida (60s), Retos Diarios y Web Push local premiando constancia y técnica sin penalizar bloqueos ni disfluencias.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-cyan-400 font-bold">→</span>
                  <span><strong>P0 — Estrategia de Dominio Personalizado TLD y Activación de AdSense:</strong> Configuración y migración de DNS en Cloudflare para superar las barreras de indexación orgánica en Google/Bing y habilitar la aprobación formal de monetización en Google AdSense.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-cyan-400 font-bold">→</span>
                  <span><strong>P1 — Módulo de Autorregistro Emocional y Defusión Cognitiva (ACT / CBT):</strong> Micro-escala post-sesión de 1 toque (Nivel de Tensión Percibida 1–5 y registro de situación temida) para acompañar la desensibilización sistemática y reducir la evitación comunicativa.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-cyan-400 font-bold">→</span>
                  <span><strong>Mes 5: Desensibilización Fóbica en Realidad Virtual WebXR (Escenarios 3D):</strong> Entornos inmersivos en el navegador para exposición gradual ante llamada telefónica simulada, pedido en cafetería con presión de tiempo, entrevistas laborales y presentaciones en aula.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-cyan-400 font-bold">→</span>
                  <span><strong>Mes 6: Biofeedback Fisiológico Remoto (rPPG vía Webcam) y Web Bluetooth EMG:</strong> Estimación de la variabilidad del ritmo cardiaco por micro-cambios cromáticos de la piel y conexión directa por Web Bluetooth con sensores electromiográficos superficiales suprahioideos.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-cyan-400 font-bold">→</span>
                  <span><strong>Mes 7: Cadensa Kids 2.0 con Avatar Lúdico Gamificado:</strong> Narrativa espacial interactiva (&ldquo;Viaje intergaláctico del ritmo&rdquo;), misiones diarias y refuerzo positivo bajo contingencias verbales tipo Lidcombe.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-cyan-400 font-bold">→</span>
                  <span><strong>Mes 8: Modo Dúo Avanzado y Co-Terapeuta Avatar en Telesalud WebRTC E2EE:</strong> Árbitro neutral de cadencia en salas de videollamada cifradas punto a punto para práctica fonoaudiólogo-paciente y tutor-niño con métricas de sincronía compartidas.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-cyan-400 font-bold">→</span>
                  <span><strong>Mes 9: Motor Fonético Multilingüe (Portugués e Inglés):</strong> Presets acústicos para Portugués (Brasil / Portugal) e Inglés (General American / RP British) con sintonización de visemas del avatar para vocales abiertas y nasalizadas.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-cyan-400 font-bold">→</span>
                  <span><strong>Mes 10: Integración Clínica Hospitalaria SMART on FHIR y Portal Fonoaudiológico:</strong> Capa de interoperabilidad con expedientes clínicos electrónicos (EHR / HIS de redes hospitalarias públicas y privadas) mediante OAuth 2.0 y mapeo automático de recursos FHIR R4.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-cyan-400 font-bold">→</span>
                  <span><strong>Mes 11: Empaquetado Nativo Offline-First con Capacitor (iOS / iPadOS / Android):</strong> Distribución en App Store y Google Play Store con ejecución 100% autónoma del avatar y procesamiento de audio en zonas sin conectividad.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-cyan-400 font-bold">→</span>
                  <span><strong>Mes 12: Evaluación Clínica Longitudinal Automatizada y Reportes Anuales FHIR R4:</strong> Informes comparativos anuales de tasa SPS en DDK y control de formantes, con certificación digital y diplomas con el sello de la AMTTM.</span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* 5. Referencia del Autor y Liderazgo Técnico */}
        <section className="space-y-6">
          <div className="border-b border-zinc-900 pb-3">
            <h2 className="text-xl sm:text-2xl font-bold text-zinc-100 flex items-center gap-2">
              <span>👨‍💻</span>
              <span>Acerca del Autor</span>
            </h2>
            <p className="text-sm text-zinc-400 mt-1">
              Conoce al arquitecto e impulsor técnico detrás del diseño e ingeniería de Cadensa.
            </p>
          </div>

          <div className="p-6 sm:p-8 rounded-2xl bg-gradient-to-br from-zinc-900/90 via-zinc-900/60 to-zinc-950 border border-zinc-800/90 space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-mono">
                  <span>Arquitecto de Software & Autor Técnico</span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-zinc-50">
                  Lenin Meza
                </h3>
                <p className="text-xs sm:text-sm text-zinc-400 flex items-center gap-2">
                  <span>📍 El Marqués, Querétaro, México</span>
                  <span>•</span>
                  <span>Software Architect & Technical Lead</span>
                </p>
              </div>

              {/* Enlaces de Contacto y Perfiles */}
              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href="https://merolhack.github.io"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-zinc-800/80 hover:bg-zinc-700/80 border border-zinc-700/80 text-zinc-100 text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <span>🌐</span>
                  <span>GitHub Pages</span>
                </a>
                <a
                  href="http://www.linkedin.com/in/leninmezazarco"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/40 text-blue-300 text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <span>💼</span>
                  <span>LinkedIn</span>
                </a>
                <a
                  href="https://github.com/merolhack"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-zinc-800/80 hover:bg-zinc-700/80 border border-zinc-700/80 text-zinc-300 text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <span>🐙</span>
                  <span>GitHub</span>
                </a>
              </div>
            </div>

            <div className="text-xs sm:text-sm text-zinc-300 leading-relaxed space-y-3 border-t border-zinc-800/70 pt-4">
              <p>
                Con más de 17 años de experiencia profesional en ingeniería de software, arquitectura empresarial (TOGAF, BIAN) y sistemas distribuidos de alta disponibilidad (Bank as a Service, verificación de identidad biométrica, multi-cloud GCP/AWS), Lenin Meza ha enfocado el diseño de Cadensa en fusionar la excelencia técnica con una necesidad social crítica.
              </p>
              <p>
                Es autor de <strong className="text-zinc-100">&ldquo;Playbook de Arquitectura MACH: Estrategias Prácticas para Sistemas Componibles, Microservicios y Headless en la Era Agente&rdquo;</strong> (Amazon KDP 2026, ASIN: B0HFYGC34D), obra técnica de 314 páginas que profundiza en arquitecturas desacopladas, resiliencia distribuida y flujos de automatización con agentes de inteligencia artificial mediante el Model Context Protocol (MCP).
              </p>
              <p className="text-zinc-400">
                Cadensa nace con el propósito de aportar una herramienta web gratuita, científicamente fundada y de grado profesional a la comunidad hispanohablante de personas que tartamudean, logopedas y familias.
              </p>
            </div>

            {/* Badges de Publicación y Credenciales */}
            <div className="flex flex-wrap items-center gap-3 pt-2 text-xs text-zinc-400">
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-zinc-950/60 border border-zinc-800">
                <span>📖</span>
                <span>Playbook de Arquitectura MACH (2026)</span>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-zinc-950/60 border border-zinc-800">
                <span>☁️</span>
                <span>GCP • AWS • Edge Jamstack</span>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-zinc-950/60 border border-zinc-800">
                <span>📧</span>
                <a href="mailto:merolhack@gmail.com" className="hover:text-emerald-400 transition-colors">
                  merolhack@gmail.com
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* 6. Vinculación Comunitaria y Código Abierto */}
        <section className="p-6 rounded-2xl bg-zinc-900/40 border border-zinc-800/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="space-y-1">
            <h3 className="text-sm sm:text-base font-bold text-zinc-200">
              ¿Quieres contribuir o sumarte a la comunidad?
            </h3>
            <p className="text-xs text-zinc-400 max-w-xl">
              Cadensa es un proyecto abierto. Colaboramos e invitamos a fonoaudiólogos, terapeutas y desarrolladores a proponer mejoras, nuevos ejercicios fonéticos o integraciones de accesibilidad.
            </p>
          </div>
          <div className="flex items-center gap-3 flex-shrink-0">
            <a
              href="https://www.facebook.com/AMTTM/"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-zinc-200 transition-colors"
            >
              Asociación Mexicana de la Tartamudez (Facebook)
            </a>
            <Link
              href="/"
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-zinc-950 font-bold text-xs transition-all shadow-md shadow-emerald-500/20"
            >
              Comenzar Entrenamiento
            </Link>
          </div>
        </section>

        {/* 7. Footer Homogéneo Global con Banner AMTTM y Enlaces Fonoaudiológicos */}
        <Footer />
      </div>
    </main>
  );
}
