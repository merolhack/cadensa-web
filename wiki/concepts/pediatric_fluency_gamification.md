---
title: "Fluidez Pediátrica Gamificada y Abordaje de Disfemia Infantil Temprana"
category: "concepts"
tags: [clinical, pediatric, gamification, turtle-speech, lidcombe, children]
last_updated: "2026-10-28"
sources:
  - "src/lib/pediatricFluency.ts"
  - "src/components/PediatricFluencyTrainer.tsx"
related:
  - "wiki/concepts/syllable_timed_speech.md"
  - "wiki/concepts/easy_onset.md"
---

# Fluidez Pediátrica Gamificada y Abordaje de Disfemia Infantil Temprana

El tratamiento de la tartamudez en niños de 4 a 10 años requiere un marco pedagógico libre de exigencia y ansiedad, fundamentado en programas como **Lidcombe** y la técnica fonoaudiológica del **"Habla de Tortuga" (Turtle Speech)**.

---

## 1. Principios Clínicos Infantiles

1. **Desaceleración sin Esfuerzo**:
   - Tempos reducidos entre 55 y 75 BPM para dar tiempo suficiente a la planeación motora fonológica.
   - Enfoque en la cadencia melódica y silábica sin resaltar el "error" o la disfluencia.
2. **Avatares Acústicos de Modelado**:
   - 🐢 **Tortuga Zen (60 BPM)**: Modelado de pausas respiratorias y habla paso a paso.
   - 🦫 **Cadensín el Castor (70 BPM)**: Construcción de sílabas regulares como bloques.
   - 🐦 **Colibrí Cantor (75 BPM)**: Fonación suave sin compresión laríngea.
3. **Refuerzo Positivo Inmediato**:
   - Recompensas con estrellas mágicas (1 a 3) y retroalimentación verbal alentadora para incentivar el hábito diario sin frustración.
4. **Contingencias Positivas Lidcombe / RESTART-DCM (P2, commit `c4f7ab2`)**:
   - `recordPediatricContingency` y `getPediatricContingencySummary` en `src/lib/pediatricFluency.ts` registran en `localStorage` elogios suaves (`elogio_suave`), peticiones de calma (`peticion_calma`) y turnos pausados (`turno_pausado`), sin contadores punitivos.

