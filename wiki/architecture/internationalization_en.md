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

## 3. Cobertura de Pruebas
- Unitarias: `src/app/en/page.test.tsx` (renderizado de las 7 técnicas, selector `ES`, CTA `Quick Practice`, `max-w-5xl` + `overflow-x-clip`, `hreflang` y `sitemap.ts`).
- BDD: `features/english_landing_page.feature` + `features/step_definitions/english_landing_page_steps.ts`.
