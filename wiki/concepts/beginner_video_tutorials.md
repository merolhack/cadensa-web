---
title: "Tutoriales Audiovisuales para Principiantes (Coherencia 7/7 y Enlace UI)"
category: "concepts"
tags: [clinical, tutorials, video-generation, accessibility, non-punitive, asr-validation]
last_updated: "2026-12-27"
---

# Tutoriales Audiovisuales para Principiantes (Coherencia 7/7)

## 1. Hallazgo Clínico-Pedagógico y Coherencia en Dos Versiones
Los videos cortos de estación (`7.48–16.00 s`) cumplen la función de **demostración rápida**, pero no bastan para que una persona principiante con tartamudez comprenda qué hacer con la respiración, la laringe y el volumen al practicar por primera vez.

Para cubrir esa brecha con coherencia total en toda la aplicación (consolidado en el commit `c099b1e`), las **7 técnicas clínicas** cuentan con **dos versiones certificadas y enlazadas**:

| Técnica (`slug`) | Estación (`*_avatar_final.mp4`) | Tutorial (`*_tutorial.mp4`) | Iter. Tutorial | Ejemplo Imitable (ASR Limpio) |
|---|---|---|---|---|
| `syllable-timed-speech` | `7.48 s` (`657.9 KB`) | `46.12 s` (`1,739.7 KB`) | 1 | `Caminamos.` (sílabas parejas) |
| `easy-onset` | `9.36 s` (`939.6 KB`) | `46.40 s` (`1,697.1 KB`) | 2 *(fix `ooola` → `Hola`)* | `Hola.` (inicio suave sin golpe duro) |
| `light-contact` | `7.48 s` (`772.5 KB`) | `46.16 s` (`1,713.7 KB`) | 1 | `Puerta.` (roce de pluma) |
| `prolonged-speech` | `9.16 s` (`1,015.6 KB`) | `47.08 s` (`1,739.7 KB`) | 1 | `Hola, ¿cómo estás?` (hilo continuo) |
| `box-breathing` | `16.00 s` (`1,514.3 KB`) | `47.36 s` (`1,773.6 KB`) | 1 | `Inhala suave / Mantén tranquilo / Exhala lento` |
| `pull-out` | `9.36 s` (`1,018.8 KB`) | `46.84 s` (`1,729.1 KB`) | 1 | `Tiempo.` (aflojar y deslizar) |
| `cancellation` | `9.56 s` (`1,137.8 KB`) | `46.16 s` (`1,708.8 KB`) | 1 | `Camino.` (pausa 2 s y repite suave) |

---

## 2. Estructura Pedagógica en 5 Fases (Español Llano, Sin Castigos)
Cada tutorial se adapta clínicamente a su técnica (sin copiar el guion de otra) siguiendo 5 fases:
1. **Qué es (1 frase simple):** Mecanismo físico explicado sin jerga clínica sin traducir.
2. **Contraste breve no burlesco:** Lado a lado el patrón a evitar (`EJEMPLO A EVITAR`) frente a la ejecución recomendada (`FORMA RECOMENDADA`), sin tono de burla.
3. **Paso a paso con tiempos visibles:** Tarjetas numeradas con duración explícita (`2 s`, `4 s`, `75 BPM`, etc.).
4. **Ejemplo imitable × 3 con pausa:** Palabra o frase real visible en tamaño focal justo cuando suena, seguida de pausa cronometrada (`1.80 s`) con barra de turno para imitar junto al avatar.
5. **Cierre sin castigo:** Meta diaria acotada e instrucción explícita de autocuidado ante bloqueo (*"sin castigo"*).

---

## 3. Enlace en UI, Caché Offline y Cobertura de Pruebas (`c099b1e`)
1. **Catálogo Tipado ([`src/lib/clinicalTechniques.ts`](../../src/lib/clinicalTechniques.ts)):** Cada una de las 7 técnicas define `videoDurationLabel`, `tutorialVideoUrl`, `tutorialThumbnailUrl`, `tutorialDurationLabel`, `tutorialDurationIso` y `tutorialSummary` específico.
2. **Páginas de Detalle ([`src/app/techniques/[slug]/page.tsx`](../../src/app/techniques/%5Bslug%5D/page.tsx)):** Muestran la demostración rápida arriba y la sección `#tutorial-principiantes` abajo con texto, duración y `VideoObject` JSON-LD dinámicos por técnica.
3. **Catálogo y Modal en Home (`TechniquesCatalogHome.tsx` + `TechniqueVideoModal.tsx`):** Distintivo `🎓 + Tutorial <dur>` en tarjeta del catálogo y selector accesible (`aria-pressed`) entre `Demostración rápida` y `Tutorial principiantes`.
4. **Service Worker Offline ([`public/sw.js`](../../public/sw.js)):** `cadensa-v2.6.0` precachea los **14 MP4** (`7` estaciones + `7` tutoriales) y las **14 portadas WebP**.
5. **Verificación CI/CD en Verde:** `pytest` (`49/49` con validación parametrizada de los 14 MP4 en `tests/python/test_production_avatar_videos.py`), `Vitest` (`88/88` archivos, `425/425` pruebas), `Cucumber BDD` (`126/126` escenarios, `484/484` pasos), `Cadensa CI` (`52121676618` `success`) y `CI & Deploy to Cloudflare Pages` (`52121676653` `success` incluyendo Playwright E2E `17 passed`).

---

## Referencias
- [Pipeline de Generación de Video, ASR y Quality Gate](../architecture/video_generation_pipeline.md)
- [Entidad: Recursos Multimedia de Técnicas](../entities/technique_media.md)
- [Bitácora de Operaciones](../log.md)
