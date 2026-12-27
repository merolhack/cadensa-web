---
title: "Entidad: Recursos Multimedia y Activos Audiovisuales de Técnicas"
category: "entities"
tags: [entities, media, video, thumbnails, assets, storage]
last_updated: "2026-12-27"
sources:
  - "wiki/architecture/multimedia_and_video_facade.md"
  - "wiki/architecture/video_generation_pipeline.md"
related:
  - "wiki/concepts/beginner_video_tutorials.md"
  - "wiki/concepts/clinical_techniques_overview.md"
  - "wiki/entities/cloudflare_pages.md"
---

# Entidad: Recursos Multimedia de Técnicas Fonoaudiológicas

Este documento define la estructura de almacenamiento, estándares de formato y contrato de datos de los **14 activos de video** (7 demostraciones de estación + 7 tutoriales para principiantes) y sus portadas en Cadensa.

---

## 1. Convención de Almacenamiento y Rutas

Todos los activos multimedia estáticos publicados residen en `public/media/techniques/` (2 versiones certificadas por cada uno de los 7 slugs canónicos):

```text
public/media/techniques/
├── <slug>_avatar_final.mp4            # Demostración rápida de estación (7.48–16.00 s)
├── <slug>_portada.webp / .png         # Portada 16:9 de la demostración
├── <slug>_tutorial.mp4                # Tutorial paso a paso para principiantes (46.12–47.36 s)
└── <slug>_tutorial_portada.webp / .png# Portada 16:9 del tutorial
```

* **Slugs canónicos (7):** `syllable-timed-speech`, `easy-onset`, `light-contact`, `prolonged-speech`, `box-breathing`, `pull-out`, `cancellation`.
* **Audios y timelines fuente (14 pares):** `public/media/audio/<slug>_sample.wav`, `<slug>_timeline.json`, `<slug>_tutorial_sample.wav`, `<slug>_tutorial_sample_48k.wav` y `<slug>_tutorial_timeline.json`.
* **URL servida en producción:** `/media/techniques/<archivo>` (precacheados offline en `public/sw.js` `cadensa-v2.6.0`).

---

## 2. Especificación Técnica Canónica (Quality Gate)

| Tipo de Recurso | Formato | Códec / Perfil | Resolución | Límite de Peso (Gate) |
|---|---|---|---|---|
| **Video Estación (`*_avatar_final.mp4`)** | `.mp4` | H.264 (`yuv420p`) + AAC `48 kHz` | `1920 × 1080` (16:9) | `< 2.0 MB` (`657.9 KB`–`1.51 MB`) |
| **Video Tutorial (`*_tutorial.mp4`)** | `.mp4` | H.264 (`yuv420p`) + AAC `48 kHz` | `1920 × 1080` (16:9) | `< 2.0 MB` (`1.70 MB`–`1.77 MB`) |
| **Portada / Poster** | `.webp` / `.png` | RGB 8-bit 16:9 | `1920 × 1080` | `< 500 KB` (WebP) |

* **Justificación:** H.264 (`yuv420p`) + AAC `48 kHz` garantiza compatibilidad en WebKit (iOS Safari), Blink (Android/Chrome) y Gecko (Firefox), con `16:9` fijo para cero CLS (`0`).

---

## 3. Prevención de Contaminación por Metadatos de SO

Al manipular archivos desde Windows sobre particiones WSL, se excluyen flujos alternos NTFS (`*:Zone.Identifier`, `*.Zone.Identifier`, `Thumbs.db`, `desktop.ini`) mediante `.gitignore` y `npm run ops:clean-ntfs`.

---

## 4. Contrato en el Modelo de Datos ([`src/lib/clinicalTechniques.ts`](../../src/lib/clinicalTechniques.ts))

Cada técnica en `CLINICAL_TECHNIQUES` vincula ambas versiones de forma tipada:

```typescript
export interface ClinicalTechnique {
  // ... campos clínicos previos ...
  videoUrl?: string;
  thumbnailUrl?: string;
  videoDurationLabel?: string;
  tutorialVideoUrl?: string;
  tutorialThumbnailUrl?: string;
  tutorialDurationLabel?: string;
  tutorialDurationIso?: string;
  tutorialSummary?: string;
}
```

Los detalles de síntesis TTS/ASR y Quality Gate residen en [`video_generation_pipeline.md`](../architecture/video_generation_pipeline.md), y la guía pedagógica y de UI en [`beginner_video_tutorials.md`](../concepts/beginner_video_tutorials.md).
