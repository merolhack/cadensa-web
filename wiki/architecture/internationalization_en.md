---
title: Internacionalización Fase 1 — Página Estática en Inglés (/en) y Hreflang
category: architecture
tags: [i18n, english, seo, hreflang, sitemap, static-export]
date: 2026-12-29
status: active
---

# Internacionalización Fase 1 — Versión en Inglés (`/en`)

Para ampliar el alcance internacional sin romper la exportación estática (`output: 'export'`) ni duplicar assets pesados antes de contar con audio TTS en inglés, Cadensa implementa la **Fase 1 en inglés**:

## 1. Arquitectura Estática y SEO
- **Ruta dedicada:** `src/app/en/page.tsx` (`dynamic = 'force-static'`) + `src/components/EnglishLandingPage.tsx`.
- **Metadatos y `hreflang`:** `canonical: https://cadensa-web.pages.dev/en`, `openGraph.locale: 'en_US'` y `alternates.languages` (`es`, `en`, `x-default`) configurados tanto en `src/app/layout.tsx`, `src/app/en/page.tsx` como en `src/app/sitemap.ts` (`priority: 0.95`).
- **Selector bidireccional:** enlace compacto `🌐 EN` en la cabecera de `TechniquesCatalogHome.tsx` y enlace `🌐 ES` en `EnglishLandingPage.tsx` (ambos `flex-wrap` y seguros en viewport Android `360 px`).

## 2. Datos y Contenido (`src/lib/i18n.ts`)
- Mantiene retrocompatibilidad con `CADENSA_DICTIONARY` (`es`/`pt`/`en`) y `I18N_BETA_FLAG_KEY`.
- Incorpora `ENGLISH_TECHNIQUES` con las `7` técnicas fonoaudiológicas en inglés (`Syllable-Timed Speech`, `Easy Vocal Onset`, `Light Articulatory Contact`, `Prolonged Speech`, `Box Breathing`, `Pull-Out`, `Cancellation`), enlazadas a `/techniques/<slug>` y `/?view=practice` / `/?quick=60s`.
- Incluye aviso transparente indicando que los videos/frases guiadas siguen en español mientras se prepara la Fase 3 (audio y banco de frases en inglés).

## 3. Fase 2 y Fase 3 Inicial — Guías `/en/techniques/[slug]` y Frases en Inglés
- **7 rutas estáticas en inglés:** `src/app/en/techniques/[slug]/page.tsx` (`generateStaticParams` para las 7 técnicas canónicas), con `canonical`, `alternates.languages` (`es`, `en`, `x-default`), JSON-LD `MedicalWebPage` (`inLanguage: 'en'`), selector `🌐 ES` hacia `/techniques/[slug]` y diseño `max-w-5xl` + `overflow-x-clip` (`360 px` safe).
- **Contenido clínico completo:** `neurobiologicalBasis`, `practicalSteps` (4 pasos por técnica) y `practicePhrases` (banco inicial de 21 frases rítmicas en inglés, 3 por técnica) en `src/lib/i18n.ts`.
- **Sitemap:** `src/app/sitemap.ts` expone las 7 rutas `/en/techniques/[slug]` (`priority: 0.9`) y `alternates.languages` bidireccionales con `/techniques/[slug]`.
- **Enlaces en `/en`:** `EnglishLandingPage.tsx` apunta ahora cada tarjeta a `/en/techniques/[slug]` (`Full Guide`).

## 4. Cobertura de Pruebas
- Unitarias: `src/app/en/page.test.tsx` y `src/app/en/techniques/[slug]/page.test.tsx`.
- BDD: `features/english_landing_page.feature` y `features/english_technique_pages.feature`.
