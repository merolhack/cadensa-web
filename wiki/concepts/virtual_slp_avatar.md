# Agente Avatar de IA Fonoaudiológico (Virtual SLP Agent 3D)

> **Tipo:** Concepto Clínico & Arquitectura  
> **Estado:** Implementado (Producción v2.1)  
> **Fecha:** Octubre 2026  
> **Componente Principal:** [`VirtualSLPAvatar.tsx`](file:////wsl$/Ubuntu-20.04/home/merolhack/fl/cadensa-web/src/components/VirtualSLPAvatar.tsx)  
> **Modal Integrador:** [`VirtualSLPAvatarModal.tsx`](file:////wsl$/Ubuntu-20.04/home/merolhack/fl/cadensa-web/src/components/VirtualSLPAvatarModal.tsx)

---

## 1. Justificación Clínica y Terapéutica

El entrenamiento de técnicas fonoaudiológicas como los Inicios Suaves (*Easy Onset*), la Respiración Diafragmática (4-4-4-4) y las técnicas de modificación de Van Riper (*Pull-Out* y *Cancelación*) tradicionalmente requería la presencia física del terapeuta o la visualización de videos estáticos pre-grabados.

Sin embargo, los videos estáticos presentan limitaciones severas:
- No se adaptan al tempo (BPM) seleccionado por el usuario en el metrónomo.
- No modelan la variación de fonemas de acuerdo con las consonantes temidas específicas de cada paciente.
- Resultan imposibles de escalar a cientos de combinaciones léxicas sin sobrecargar el ancho de banda y almacenamiento.

El **Virtual SLP Agent** resuelve esta barrera mediante un **modelo facio-articular y respiratorio fisiológico renderizado a 60 FPS directamente en el navegador del usuario** bajo el paradigma **Zero Trust** (sin enviar señales fónicas ni de imagen a servidores externos).

---

## 2. Subsistemas Fisiológicos Modelados

```
[ Virtual SLP Agent (Canvas 2D / WebGL) ]
  ├── 1. Aparato Respiratorio: Expansión torácica diafragmática (Inspiración 4s → Retención 4s → Espiración 4s → Pausa 4s)
  ├── 2. Complejo Laríngeo: Aproximación progresiva de cuerdas vocales (Ataque vocal suave sin golpe glótico)
  ├── 3. Zona Estomatognática: Apertura mandibular, protrusión labial y elevación lingual
  ├── 4. Mapa de Calor de Tensión: Gradiente cromático en labios/lengua (Verde: <40% presión, Ámbar: medio, Rojo: espasmo)
  └── 5. Aureola Biofeedback Espejo: Proyección luminosa acoplada a AcousticAiDetector (Verde, Ámbar, Rojo)
```

---

## 3. Modos Clínicos del Avatar

1. **Respiración Cuadrada (4-4-4-4):**
   - El avatar demuestra visualmente la inhalación nasal con expansión torácica visible, la retención serena, la exhalación suave por boca y la pausa de reposo.
2. **Inicios Suaves (Easy Onset):**
   - Muestra las cuerdas vocales en el cuello aproximándose suavemente antes de la emisión, coordinadas con un flujo expiratorio previo para evitar la hiperaducción glótica.
3. **Modificación en Bloqueo (Pull-Out / Van Riper):**
   - Simula la detención del empuje sobre el bloqueo articulatorio, la desaceleración consciente del músculo en espasmo y el deslizamiento suave hacia la vocal siguiente.
4. **Cancelación Post-Bloqueo:**
   - Guía la pausa voluntaria de 3 segundos tras un evento de disfluencia, la respiración de descompresión y el nuevo intento fónico con ataque suave.
5. **Contactos Articuladores Ligeros:**
   - Ilustra contactos bilabiales y dentolinguales apenas perceptibles, previniendo el cierre hermético excesivo en oclusivas (/p/, /b/, /m/, /t/, /d/).
6. **Espejo Vocal Biofeedback (Mirroring):**
   - Refleja la apertura fónica en tiempo real y colorea una aureola perimetral según el nivel de micro-tensión laríngea detectada.

---

## 4. Evaluación de Migración a WebGL 3D, Visemas FACS y Feature Flag (Prototipo 2026-12-23)

### 4.1 Plan Técnico y Presupuesto de Bundle PWA
Para evolucionar más allá de los videos MP4 estáticos hacia cualquier frase y BPM sin degradar la PWA offline:
- **Opción evaluada A (`three` / `@react-three/fiber`):** Añade ~600 KB minificados (~160 KB gzip) más assets GLB externos en Service Worker.
- **Opción seleccionada para prototipo (`WebGLAvatar3DCanvas.tsx` + `facsVisemeEngine.ts`):** Renderizado WebGL1/WebGL2 procedural nativo (**0 KB de dependencias externas**), manteniendo intacto el peso del bundle inicial y el precaching offline de `public/sw.js`.

### 4.2 Riesgos de Rendimiento Móvil y Mitigaciones
1. **Consumo de GPU y batería en gama baja:** Limitación a geometría procedural ligera (< 200 triángulos), `cancelAnimationFrame` y liberación explícita de buffers/shaders en `useEffect` cleanup.
2. **Pérdida de contexto WebGL (`WEBGL_lose_context`) o dispositivos sin soporte:** Detección previa con `detectWebGLSupport()` y fallback automático al renderizado Canvas 2D estable.
3. **Regresión en producción:** Aislado detrás del feature flag `cadensa_flag_webgl_avatar` / `NEXT_PUBLIC_ENABLE_WEBGL_AVATAR` (por defecto `false`).

### 4.3 Sincronización FACS con AudioWorklet y Web Speech API
- `phonemeToFacsViseme` y `buildPhraseVisemeTimeline` traducen sílabas en español a visemas (`PP`, `FF`, `DD`, `kk`, `SS`, `rr`, `aa`, `E`, `I`, `O`, `U`) y Action Units FACS (`au25LipsPart`, `au26JawDrop`, `au22LipFunneler`, `au20LipStretcher`, `au23LipTightener`, `tongueElevation`) a cualquier BPM (`50–180`).
- `modulateVisemeWithAudioRms` acopla la apertura labial/mandibular a la energía RMS del `AudioWorklet`, y el botón de escucha sincroniza `SpeechSynthesisUtterance` al tempo elegido.
- **Calibración P1 (`CERTIFIED_MP4_CALIBRATION` y `calibrateVisemeWeights`, commit `49c4151`):** acota el reposo (`au25LipsPart ≤ 0.08`, `au26JawDrop ≤ 0.06` cuando `RMS < 0.04`) frente a las métricas de los 14 MP4 certificados (reposo medio `2.29 px`, fonación `12.11 px`, ratio `≥ 3.5×`). `WebGLAvatar3DCanvas.tsx` maneja `webglcontextlost`/`webglcontextrestored` con fallback seguro a Canvas 2D; el flag `cadensa_flag_webgl_avatar` sigue apagado por defecto.

---

## 5. Enlaces Relacionados
- [`VirtualSLPAvatar.tsx`](file:////wsl$/Ubuntu-20.04/home/merolhack/fl/cadensa-web/src/components/VirtualSLPAvatar.tsx)
- [`WebGLAvatar3DCanvas.tsx`](file:////wsl$/Ubuntu-20.04/home/merolhack/fl/cadensa-web/src/components/WebGLAvatar3DCanvas.tsx)
- [`facsVisemeEngine.ts`](file:////wsl$/Ubuntu-20.04/home/merolhack/fl/cadensa-web/src/lib/facsVisemeEngine.ts)
- [`phoneticTextGenerator.ts`](file:////wsl$/Ubuntu-20.04/home/merolhack/fl/cadensa-web/src/lib/phoneticTextGenerator.ts)
- [`acousticAiDetector.ts`](file:////wsl$/Ubuntu-20.04/home/merolhack/fl/cadensa-web/src/lib/acousticAiDetector.ts)

