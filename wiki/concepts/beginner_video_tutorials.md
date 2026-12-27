---
title: "Tutoriales Audiovisuales para Principiantes (Metodología Clínica y Coherencia 7/7)"
category: "concepts"
tags: [clinical, tutorials, video-generation, accessibility, non-punitive, asr-validation]
last_updated: "2026-12-27"
---

# Tutoriales Audiovisuales para Principiantes (Coherencia 7/7)

## 1. Hallazgo Clínico-Pedagógico y Coherencia en Dos Versiones
Los videos cortos de estación (`7.48–16.00 s`) cumplen la función de **demostración rápida**, pero no bastan para que una persona principiante con tartamudez comprenda qué hacer con la respiración, la laringe y el volumen al practicar por primera vez.

Para cubrir esa brecha con coherencia total en toda la aplicación, las **7 técnicas clínicas** cuentan con **dos versiones certificadas y enlazadas** en `/techniques/<slug>`, en el modal de la Home (`TechniqueVideoModal.tsx`), en las tarjetas del catálogo (`TechniquesCatalogHome.tsx`) y en el Service Worker (`public/sw.js`):

| Técnica (`slug`) | Estación (`*_avatar_final.mp4`) | Tutorial (`*_tutorial.mp4`) | Ejemplo Imitable (ASR Limpio) |
|---|---|---|---|
| `syllable-timed-speech` | `7.48 s` | `46.12 s` (`1.74 MB`) | `Caminamos.` (sílabas parejas) |
| `easy-onset` | `9.36 s` | `46.40 s` (`1.70 MB`) | `Hola.` (inicio suave sin golpe duro) |
| `light-contact` | `7.48 s` | `46.16 s` (`1.71 MB`) | `Puerta.` (roce de pluma) |
| `prolonged-speech` | `9.16 s` | `47.08 s` (`1.74 MB`) | `Hola, cómo estás.` (hilo continuo) |
| `box-breathing` | `16.00 s` | `47.36 s` (`1.77 MB`) | `Inhala suave / Mantén tranquilo / Exhala lento` |
| `pull-out` | `9.36 s` | `46.84 s` (`1.73 MB`) | `Tiempo.` (aflojar y deslizar) |
| `cancellation` | `9.56 s` | `46.16 s` (`1.71 MB`) | `Camino.` (pausa 2 s y repite suave) |

---

## 2. Estructura Obligatoria en 5 Fases (Español Llano, Sin Castigos)
1. **Qué es (1 frase simple):** Explicar el mecanismo físico sin jerga clínica sin traducir.
2. **Contraste breve no burlesco:** Mostrar lado a lado el patrón a evitar (`EJEMPLO A EVITAR`) frente a la ejecución recomendada (`FORMA RECOMENDADA`), sin tono de burla.
3. **Paso a paso con tiempos visibles:** Tarjetas numeradas con duración explícita (`2 s`, `4 s`, `75 BPM`, etc.).
4. **Ejemplo imitable × 3 con pausa:** Palabra o frase concreta visible en tamaño focal justo cuando suena, seguida de una pausa cronometrada (`1.80 s`) con barra de turno para imitar junto al avatar.
5. **Cierre sin castigo:** Meta diaria acotada e instrucción explícita de autocuidado ante bloqueo (*"sin castigo"*).

---

## 3. Reglas de Oro de TTS, ASR y Quality Gate
- **Cero respellings fuera de diccionario en Google Cloud TTS (`es-US-Neural2-B`):** Prohibido usar `ooola`, `hhho-la`, `Hoooola` o letras separadas. En español la `H` es muda. Durante la auditoría ASR con `openai/whisper-small` se detectó que `ooola` en `easy-onset_tutorial.mp4` provocaba deletreo literal (`"Oh oh oh, el ea"` / `"O-O-L-A"`), por lo que se reemplazó por la palabra real `"Hola"` con `<prosody rate="60%" volume="-1dB">Hola.</prosody>` y se recertificó completo.
- **Validación ASR obligatoria de los 14 MP4 finales:** Todo audio nuevo o editado debe transcribirse con `openai/whisper-small` antes y después del render para garantizar pronunciación continua y correspondencia 1:1 con subtítulos y tarjetas en pantalla.
- **Tipografía UTF-8 y presupuesto `< 2.0 MB`:** Renderizado con **Pillow TrueType** (`segoeui.ttf` / `segoeuib.ttf`), duración `46–48 s`, SadTalker nativo → `30 FPS` → Wav2Lip GAN → `25 FPS` → GFPGAN 2×, sellado labial solo en reposo (`t ≤ 2.05 s`, `practice_imitate` y pausas `≥ 0.249 s` con `dark_thresh = 50`), y Quality Gate completo (`LSE-D ≤ 11.0`, `LSE-C ≥ 0.25`, `|offset_ms| ≤ 120`, `r ≥ +0.40`, `max_rest ≤ 8.0 px`, `LUFS -16 ± 1.5`, `TP ≤ -1.5 dBFS`).

---

## Referencias
- [Pipeline de Generación de Video y Quality Gate](../architecture/video_generation_pipeline.md)
- [Bitácora de Operaciones](../log.md)
