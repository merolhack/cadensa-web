---
title: Resultados Reales UAT BrowserStack Live (iPhone OK, Fix Overflow Android 360px) y Fix SW Range 206
category: operations
tags: [uat, browserstack, pwa, service-worker, safari-ios, android, responsive, overflow, ga4, range-206]
date: 2026-12-28
status: android-reverification-pending
---

# Resultados Reales UAT — Capa 2 BrowserStack Live (2026-12-28)

## 1. Estado General por Dispositivo (Ronda Real BrowserStack Live)

- **BrowserStack Live trial:** **ACTIVO** (sin compras, sin tarjeta, sin cuentas nuevas adicionales).
- **Resultados reales reportados por dispositivo:**

| Dispositivo | Home | Tutorial / STS | Quick Practice | Observaciones |
| :--- | :---: | :---: | :---: | :--- |
| **iPhone 15 (iOS 17.5, Safari)** | ✅ OK | — | ✅ OK | Sin incidencias reportadas. |
| **iPhone 14 (iOS Safari)** | — | ✅ OK | — | Tutorial STS sin recorte. |
| **Android Galaxy S23 / S22 (Chrome, ~360 px)** | ⚠️ Recorte derecha | ⚠️ Recorte derecha | ⏳ Pendiente | Texto y botones se recortaban en el borde derecho. Quick Practice no verificado por minuto de trial y prompt de *Translate*. |

### 1.1 Defecto Visual Android (360 px) — Causa Raíz y Corrección
- **Causa raíz:**
  1. Las barras de navegación superiores en `TechniquesCatalogHome.tsx` (`<header>`) y en la vista de práctica/STS de `src/app/page.tsx` (`<nav>`), así como el `<nav>` interno en `src/app/techniques/[slug]/page.tsx`, usaban `flex` **sin `flex-wrap`**. En viewports angostos Android Galaxy S22/S23 (`360 px` CSS, frente a `390–393 px` de iPhone 14/15), la suma de marca + insignia + métricas + PWA + Acerca de + Estadísticas + Sesión excedía el ancho disponible y recortaba texto y botones a la derecha.
  2. La 4.ª pestaña principal de `TechniquesCatalogHome.tsx` mostraba el texto completo `"Laboratorio y Herramientas Clínicas"` sin variante compacta en móvil (`< sm`).
  3. La fila de 3 botones en tarjetas de técnicas (`Guía & Video`, `Ver Video`, `Entrenar`) no tenía `flex-wrap`.
  4. El contenedor `<div>` del `<h1>` en `/techniques/[slug]` no tenía `min-w-0` y el CTA usaba `p-8` en móvil.
  5. Nota sobre prompt *Translate* en Android: no se añadió `translate="no"` global para no impedir la traducción a usuarios que sí la requieran; el aviso aparece cuando el idioma del sistema operativo del dispositivo remoto está en inglés (`en-US`).
- **Corrección aplicada:**
  - `src/components/TechniquesCatalogHome.tsx`: `overflow-x-clip` en `<main>`; `flex-wrap gap-2` en `<header>` y grupo de acciones con `min-w-0`; etiqueta compacta `<span className="sm:hidden">Clínico</span>` (preservando `hidden sm:inline` + `aria-label="Laboratorio y Herramientas Clínicas"`); `hidden sm:inline` en `"Acerca de"` y variante corta `"Entrar"` en móvil para sesión; `flex-wrap` en fila de botones de tarjeta; `max-w-full` en CTAs hero.
  - `src/app/page.tsx`: `overflow-x-clip` en `<main>` y `flex-wrap gap-2` en `<nav>` de Práctica/STS y sus subcontenedores.
  - `src/app/techniques/[slug]/page.tsx`: `overflow-x-clip` en `<main>`, `flex-wrap` en `<header>`/`<nav>`, `min-w-0 flex-1` en el encabezado hero, y `p-5 sm:p-8` en CTA.
  - `src/app/globals.css`: `html, body { max-width: 100%; overflow-x: clip; }` (defensivo sin romper `position: sticky`).
  - Pruebas añadidas: `src/tests/design_system_consistency.test.ts` y BDD `features/android_responsive_overflow.feature` + `features/step_definitions/android_responsive_overflow_steps.ts`.

### 1.2 Pendiente de Reverificación en Android
- Reverificar en **Galaxy S23 / S22 (Chrome)** tras despliegue:
  - Home (`/`): cabecera, 4 pestañas (`Ruta`, `Práctica`, `Logros`, `Clínico`) y botones hero sin recorte horizontal.
  - Vista de práctica STS (`/?view=practice`) y `/techniques/syllable-timed-speech`: barra superior, título y botones sin recorte.
  - Completar **Quick Practice (`/?quick=60s`)** descartando el prompt *Translate* (o con idioma `es-MX`), verificando audio y cierre.
  - Confirmar en GA4 propiedad `560646502` si aumenta `quick_practice_completed` (baseline previo: `0`).

## 2. Evidencia Pre-Flight Recopilada sin Chrome (`https://cadensa-web.pages.dev/`)

### 2.1 Disponibilidad HTTP de Rutas Críticas
| Ruta | HTTP Status | Content-Type | Cache-Control |
| :--- | :---: | :--- | :--- |
| `/` | `200` | `text/html; charset=utf-8` | `public, max-age=0, must-revalidate` |
| `/manifest.json` | `200` | `application/json` | `public, max-age=0, must-revalidate` |
| `/sw.js` | `200` | `application/javascript` | `public, max-age=0, must-revalidate` |
| `/techniques/easy-onset` | `200` | `text/html; charset=utf-8` | `public, max-age=0, must-revalidate` |
| `/techniques/prolonged-speech` | `200` | `text/html; charset=utf-8` | `public, max-age=0, must-revalidate` |
| `/privacy` | `200` | `text/html; charset=utf-8` | `public, max-age=0, must-revalidate` |

### 2.2 Peso Exacto del Precache Offline (`cadensa-v2.6.0`) y Cuota Safari iOS
| Grupo | Cantidad | Bytes exactos | MiB | MB decimal |
| :--- | :---: | ---: | ---: | ---: |
| App shell (`/`, `manifest.json`, `favicon.ico`, 4 iconos) | 7 | `129,069` | `0.123` | `0.129` |
| Portadas WebP (`*_portada.webp` + `*_tutorial_portada.webp`) | 14 | `788,810` | `0.752` | `0.789` |
| **Subtotal atómico (`cache.addAll`)** | **21** | **`917,879`** | **`0.875`** | **`0.918`** |
| Videos MP4 (`*_avatar_final.mp4` + `*_tutorial.mp4`) | 14 | `19,617,977` | `18.709` | `19.618` |
| **Total precache** | **35** | **`20,535,856`** | **`19.585`** | **`20.536`** |

- **Evaluación de cuota Safari iOS (~50 MB por origen):** `19.585 MiB` representa **~39.2%** de la cuota estimada de 50 MB, dejando **~30.42 MiB** de margen libre. (Pendiente de confirmación en hardware iPhone real).
- **Detalle de los 14 MP4s (todos HTTP `200`, `Content-Type: video/mp4`):**
  - `syllable-timed-speech`: demo `673,705 B` (`0.642 MiB`), tutorial `1,781,500 B` (`1.699 MiB`)
  - `easy-onset`: demo `962,145 B` (`0.918 MiB`), tutorial `1,737,819 B` (`1.657 MiB`)
  - `light-contact`: demo `791,077 B` (`0.754 MiB`), tutorial `1,754,782 B` (`1.673 MiB`)
  - `prolonged-speech`: demo `1,039,933 B` (`0.992 MiB`), tutorial `1,781,423 B` (`1.699 MiB`)
  - `box-breathing`: demo `1,550,646 B` (`1.479 MiB`), tutorial `1,816,161 B` (`1.732 MiB`)
  - `pull-out`: demo `1,043,270 B` (`0.995 MiB`), tutorial `1,770,623 B` (`1.689 MiB`)
  - `cancellation`: demo `1,165,114 B` (`1.111 MiB`), tutorial `1,749,779 B` (`1.669 MiB`)

### 2.3 Telemetría GA4 (Propiedad `560646502`)
Auditoría en vivo ejecutada el `2026-12-28T23:53:59Z` vía `scripts/deep_audit_telemetry.cjs` (`reports/deep_telemetry_and_server_audit.json`):
- **`quick_practice_completed`:** **`0`** eventos (no aparece en la lista de eventos GA4).
- **`quick_practice_started`:** **`1`** evento (`1` usuario).
- **`voice_tap_recorded`:** **`1`** evento (`1` usuario).
- Otros eventos relevantes: `page_view` (`580` / `441` usuarios), `video_played` (`38` / `19` usuarios), `technique_viewed` (`18` / `18` usuarios), `metronome_start` (`10` / `3` usuarios), `technique_select` (`10` / `4` usuarios), `metronome_stop` (`8` / `2` usuarios).
- Dispositivos registrados: `desktop` (`433` usuarios / `446` sesiones), `mobile` (`8` usuarios / `90` sesiones).

## 3. Defecto Real Detectado y Corregido (`public/sw.js`)

Durante la sonda HTTP con cabecera `Range: bytes=0-1` (y User-Agent de iPhone Safari) sobre `https://cadensa-web.pages.dev/media/techniques/easy-onset_avatar_final.mp4` y `easy-onset_tutorial.mp4`:
1. **Origen Cloudflare Pages:** respondió `HTTP 200 OK` con el cuerpo completo (`962,145 B` y `1,737,819 B`) y sin `Accept-Ranges` ni `Content-Range`.
2. **Defecto en `public/sw.js`:**
   - Intentaba ejecutar `cache.put()` sobre respuestas con estado `206`, lo cual lanza `TypeError` según la especificación W3C Cache API.
   - No sintetizaba respuestas `206 Partial Content` (`Content-Range`, `Accept-Ranges: bytes`, `Content-Length`) cuando Safari iOS solicita `Range` sobre un MP4 almacenado como `200` en caché.
3. **Corrección aplicada:**
   - Agregada función `buildRangeResponse(response, rangeHeader)` en `public/sw.js` con soporte para rangos cerrados (`bytes=0-1`), abiertos (`bytes=7-`), sufijos (`bytes=-3`) y rechazo `416 Range Not Satisfiable` (`bytes */<total>`).
   - Restringido `cache.put()` estrictamente a `networkResponse.status === 200`.
   - Búsqueda de caché normalizada por `url.pathname` para no fallar por encabezados `Range` distintos.
   - Cobertura añadida: pruebas unitarias en `src/lib/pwaManifest.test.ts` y BDD en `features/sw_safari_range.feature` + `features/step_definitions/sw_safari_range_steps.ts`.

## 4. Sincronización con Gemini Notebook

- Compilado local generado: `81` archivos Wiki (`513,549` caracteres, SHA-256: `24edaf0e0739...`).
- Publicación remota a Gemini Notebook (`015dcad0-c2a3-4512-97eb-59ac4293d8c0`): **BLOQUEADA** — `npm run wiki:sync-notebook` devolvió `notebooklm-mcp is not authenticated. Run setup_auth first.` (requiere sesión interactiva del usuario). Conteo y verificación de duplicados pendientes para cuando se autentique `notebooklm-mcp`.

## 5. Pasos Exactos para Retomar BrowserStack y UAT Real

1. En Chrome local, abrir `chrome://inspect/#remote-debugging` y aprobar el diálogo **"Allow remote debugging?"** cuando aparezca.
2. Abrir `https://www.browserstack.com/users/sign_up` (solo trial gratuito, **sin tarjeta**; detener si pide pago o tarjeta o si aparece CAPTCHA).
3. En **iPhone Safari real** (BrowserStack Live):
   - Abrir `https://cadensa-web.pages.dev/`, esperar `15 s` para instalación de `cadensa-v2.6.0`.
   - Verificar almacenamiento/cuota Safari iOS (`19.585 MiB` vs `~50 MB`).
   - Probar reproducción de un video demo (`easy-onset_avatar_final.mp4`) y un tutorial (`easy-onset_tutorial.mp4`) verificando audio y búsqueda (`Range 206`).
   - Probar corte de red/offline si la sesión BrowserStack lo permite.
   - Completar `/?quick=60s` (`60 s` reales o `"Terminar sesión"`).
4. En **Android Chrome real** (BrowserStack Live):
   - Abrir `https://cadensa-web.pages.dev/`, confirmar opción de instalación PWA (`Añadir a pantalla de inicio` / `Instalar app`).
   - Esperar `15 s`, verificar caché `cadensa-v2.6.0` (35 entradas, `~19.585 MiB`).
   - Reproducir video demo + tutorial con audio, probar corte de red/offline y completar `/?quick=60s`.
5. Confirmar en GA4 propiedad `560646502` si `quick_practice_completed` aumenta de `0` a `>= 1` (o `>= 2` si ambos dispositivos completan).
6. Registrar minutos de trial consumidos (`<= 25 min` objetivo por ronda) y evidencia por dispositivo en esta página.
