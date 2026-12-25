---
title: "Tutoriales Audiovisuales para Principiantes (Metodología Clínica y Técnica)"
category: "concepts"
tags: [clinical, tutorials, easy-onset, video-generation, accessibility, non-punitive]
last_updated: "2026-12-25"
---

# Tutoriales Audiovisuales para Principiantes

## 1. Hallazgo Clínico-Pedagógico
Los videos cortos de estación (`7.5–16.0 s`, como `easy-onset_avatar_final.mp4` de `9.36 s`) cumplen la función de **demostración rápida**, pero no bastan para que una persona principiante con tartamudez comprenda qué hacer con la respiración, la laringe y el volumen al practicar por primera vez.

Para cubrir esa brecha sin reemplazar los videos de estación, se define un formato complementario de **tutorial guiado (`45–60 s`, óptimo `46–48 s`)** enfocado en enseñar paso a paso.

---

## 2. Estructura Obligatoria en 5 Fases (Español Llano, Sin Castigos)
1. **Qué es (1 frase simple):** Explicar el mecanismo físico sin jerga clínica sin traducir (*"empezar a hablar con aire tibio, sin apretar la garganta"*).
2. **Contraste breve no burlesco:** Mostrar lado a lado el *golpe duro* (marcado explícitamente como `EJEMPLO A EVITAR`) frente al *inicio suave* (`INICIO SUAVE · Aire + voz`), sin tono de burla.
3. **Paso a paso con tiempos visibles:** Tarjetas numeradas con duración explícita (p. ej. `1. Inhala · 2 s`, `2. Suspiro · 1 s`, `3. Voz bajito`, `4. Voz normal`).
4. **Ejemplo imitable × 3 con pausa:** Palabra concreta iniciada en vocal/aspiración suave (`hhho-la`) visible en tamaño focal justo cuando suena, seguida de una pausa cronometrada (`1.20 s`) con barra de turno para imitar junto al avatar.
5. **Cierre sin castigo:** Meta diaria acotada (*"repite 5 veces, sin prisa"*) e instrucción explícita de autocuidado ante bloqueo (*"si te bloqueas, pausa y vuelve al suspiro, sin castigo"*).

---

## 3. Estándares Visuales y de Compresión (`< 2.0 MB`)
- **Tipografía UTF-8 real:** Renderizado del panel derecho con **Pillow TrueType** (`segoeui.ttf` / `segoeuib.ttf`) para preservar acentos españoles (`á, é, í, ó, ú, ñ, ¿, ¡`), evitando `cv2.putText` ASCII.
- **Cero solapes ni cortes:** Zonas verticales fijas para barra de 5 fases, tarjeta didáctica, subtítulos con ajuste automático de línea (`_wrap_text`) y barra de progreso temporal.
- **Presupuesto de duración vs bitrate:** Bajo el tope estricto de `2.0 MB` del Quality Gate (`1920×1080`, AAC `48 kHz`), una duración de **`46–48 s`** con audio mono `64 kbps` libera bitrate de video (`~265–310 kbps`) respecto a clips de `~59 s`.
- **Alineación Wav2Lip 30 → 25 FPS:** Generar la base facial en reposo cerrado a `30 FPS` (`512×512`) para empatar `mel_idx_multiplier = 80./30` de `wav2lip_node.py` antes de re-muestrear a `25 FPS`.

---

## Referencias
- [Pipeline de Generación de Video y Quality Gate](../architecture/video_generation_pipeline.md)
- [Inicio Vocal Suave (Easy Onset)](easy_onset.md)
