---
title: "Registro Emocional y Defusión Cognitiva (ACT / CBT)"
category: "concepts"
tags: [clinical, act, cbt, emotional-regulation, zero-trust, rls]
last_updated: "2026-12-23"
sources:
  - "wiki/roadmap/gemini_notebook_prioritized_roadmap.md"
related:
  - "wiki/concepts/zero_trust_rls.md"
  - "wiki/architecture/multi_device_cloud_sync.md"
  - "wiki/concepts/clinical_techniques_overview.md"
---

# Registro Emocional y Defusión Cognitiva (ACT / CBT)

Los adultos y jóvenes que tartamudean presentan un riesgo significativamente elevado de desarrollar ansiedad anticipatoria y evitación comunicativa. Para complementar el entrenamiento motor del habla (STS, *Easy Onset*, *Van Riper*), Cadensa integra un módulo breve de autorregistro emocional y defusión cognitiva al cierre de sesión.

---

## 1. Diseño Clínico (Sin Juicio ni Penalización)

1. **Micro-escala subjetiva de tensión (1 a 5):**
   - `1`: Muy en calma
   - `2`: Tensión leve
   - `3`: Tensión moderada
   - `4`: Tensión alta
   - `5`: Tensión muy alta
2. **Defusión cognitiva dinámica (ACT / CBT):**
   - Al seleccionar un nivel de tensión (`getDefusionPromptForTension`), se muestra una frase breve orientada a observar el pensamiento anticipatorio sin lucharlo ni obedecerlo (*"estoy teniendo el pensamiento de que podría trabarme"*), validando la experiencia sin penalizar XP ni racha.
3. **Situación temida contextual:**
   - Permite registrar de forma opcional el contexto asociado (*Llamada telefónica*, *Decir mi nombre*, *Pedir en cafetería o comercio*, *Reunión o exposición*, *Conversación cotidiana* o texto libre).

---

## 2. Arquitectura Local-First, Zero Trust y RLS

- **Almacenamiento primario on-device (`src/lib/emotionalCheckinService.ts`):** Todo registro se guarda de inmediato en `localStorage['cadensa_emotional_checkins']`, funcionando 100% offline sin exigir cuenta.
- **Sincronización condicional vía Supabase RLS (`supabase/migrations/20261223151500_emotional_checkins_rls.sql`):**
  - Solo si existe `userId` autenticado (`auth.uid()`), `recordEmotionalCheckin` y `syncEmotionalCheckinsWithCloud` sincronizan con `public.emotional_checkins`.
  - Las políticas RLS garantizan aislamiento estricto (`auth.uid() = user_id` en `select`, `insert` y `delete`).

---

## 3. Tendencia Semanal

`computeWeeklyTensionTrend` y `src/components/WeeklyTensionChart.tsx` calculan los últimos 7 días con promedio diario, tendencia agregada (`En descenso`, `Estable`, `Elevada`, `Construyendo historial`) y situación temida más frecuente, mostrados tanto al cerrar sesión (`EmotionalCheckinModal.tsx`) como en el Panel de Progreso (`Dashboard.tsx`).
