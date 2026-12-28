# Protocolo de Pruebas de Aceptación de Usuario (UAT) — Cadensa

**Versión:** 2.5.0  
**Audiencia:** Fonoaudiólogos / Terapeutas del Habla, Pacientes con Disfemia y QA Testers  
**Entorno de Validación:** Producción ([https://cadensa-web.pages.dev/](https://cadensa-web.pages.dev/))  
**Fecha de Publicación:** Noviembre 2026  

---

## 1. Propósito y Alcance Clínico

Este protocolo establece los criterios de aceptación rigurosos para validar en dispositivos físicos reales (smartphones iOS, Android, tablets y navegadores de escritorio) la experiencia de usuario (UX), la fidelidad fonoaudiológica, la resiliencia offline (PWA) y la privacidad de los datos (Zero Trust).

---

## 2. Requisitos Previos del Evaluador

| Requisito | Descripción | Estado |
| :--- | :--- | :--- |
| **Dispositivo Móvil A** | iPhone / iPad con iOS 16.4+ (Safari actualizado). | [ ] Verificado |
| **Dispositivo Móvil B** | Smartphone Android con Chrome 115+ o Firefox Mobile. | [ ] Verificado |
| **Auriculares** | Con cable o Bluetooth con micrófono integrado. | [ ] Verificado |
| **Conectividad Inicial** | Acceso a Internet para la primera visita y precarga del Service Worker. | [ ] Verificado |

---

## 3. Matriz de Casos de Prueba UAT

### Escenario 1: Instalación y Experiencia PWA (Mobile & Desktop)

*Objetivo:* Certificar que la aplicación web progresiva es instalable como una app nativa sin requerir tiendas de aplicaciones.

- [ ] **1.1 Prompt de Instalación en Android:**
  - Al acceder a `https://cadensa-web.pages.dev/` en Chrome para Android, se observa la opción "Añadir a pantalla de inicio" o "Instalar app".
  - El icono institucional (192px / 512px) y el splash screen en modo oscuro (`#09090b`) se cargan sin distorsión.
- [ ] **1.2 Instalación en iOS (Safari):**
  - Al pulsar el botón "Compartir" de Safari y seleccionar "Añadir a pantalla de inicio", se genera el icono con título "Cadensa".
  - Al abrirse desde la pantalla de inicio, la app se ejecuta en modo standalone (sin barras de navegación de Safari).
- [ ] **1.3 Welcome Tour Inicial (FTUE):**
  - En la primera visita, se despliega el modal de bienvenida en 4 pasos.
  - El paso 3 adapta dinámicamente las instrucciones según el sistema operativo detectado (iOS vs. Android/Escritorio).
  - Al pulsar "Comenzar mi práctica", el modal se cierra y no vuelve a aparecer en recargas subsecuentes (`localStorage`).

---

### Escenario 2: Navegación Clínica y Catálogo de Técnicas

*Objetivo:* Verificar que el paciente y el fonoaudiólogo pueden explorar y seleccionar cualquiera de las 7 técnicas terapéuticas sin fricción.

- [ ] **2.1 Exploración del Catálogo Maestro:**
  - El catálogo en la página de inicio muestra las 7 técnicas con sus respectivas portadas WebP optimizadas y etiquetas de dificultad.
- [ ] **2.2 Rutas Canónicas SEO Directas:**
  - Al acceder a una ruta dedicada (ej. `/techniques/syllable-timed-speech` o `/techniques/easy-onset`), la página carga directamente con encabezado `<h1>`, explicación terapéutica y reproductor de alta definición.
- [ ] **2.3 Transición a la Estación de Práctica:**
  - Al pulsar "Comenzar Práctica" desde el modal o la página de técnica, la aplicación navega fluidamente a la estación con el metrónomo configurado en el tempo sugerido para dicha técnica.

---

### Escenario 3: Reproducción Audiovisual y Biofeedback en Vivo

*Objetivo:* Certificar la sincronización labio-fonética, la presencia de audio directo y la operatividad de controles.

- [ ] **3.1 Audio Inmediato en Botón Play:**
  - Al pulsar el botón "Play" sobre el video de la técnica, el audio clínico sintetizado (Google Cloud TTS neuronal) se escucha de inmediato.
  - Si las políticas de autoplay del navegador bloquean el sonido, se visualiza de forma prominente el botón "Activar audio" en verde esmeralda.
- [ ] **3.2 Control Interactivo de Volumen / Mute:**
  - El botón de sonido permite alternar rápidamente entre "Audio activo" y "Silenciar" sin interrumpir la reproducción del video.
- [ ] **3.3 Widgets de Biofeedback Especializados:**
  - En *Easy Onset*, se aprecia la rampa gráfica de volumen suave.
  - En *Light Contact*, se observa el medidor de presión labial tipo pluma.
  - En *Box Breathing*, el orbe respiratorio realiza el ciclo 4-4-4-4 con guía visual clara.
  - En *Syllable-Timed Speech (STS)*, el metrónomo visual e isocrónico pulsa sincronizado con las sílabas.

---

### Escenario 4: Práctica de Auto-Escucha y Sincronización con Metrónomo

*Objetivo:* Comprobar la experiencia de propiocepción vocal sin interferencias sonoras indeseadas.

- [ ] **4.1 Consentimiento de Micrófono Zero Trust:**
  - Antes de la primera grabación, aparece el modal explicativo informando que el audio se procesa 100% en la memoria RAM del navegador y nunca viaja a servidores.
- [ ] **4.2 Grabación de Práctica y Metrónomo:**
  - Al pulsar "Grabar Práctica", el metrónomo inicia sus pulsos auditivos e isocrónicos.
- [ ] **4.3 Detención Sincronizada:**
  - Al pulsar "Detener Grabación", el metrónomo se detiene automáticamente sin requerir un clic adicional.
- [ ] **4.4 Reproducción Limpia de la Voz:**
  - Al pulsar "Escucharme", el audio del paciente se reproduce con claridad mientras el metrónomo permanece silenciado para permitir una evaluación limpia de la cadencia.

---

### Escenario 5: Exportación de Progreso Clínico en Formato CSV (Excel Ready)

*Objetivo:* Asegurar que el terapeuta pueda abrir el reporte de práctica sin errores de codificación de caracteres.

- [ ] **5.1 Generación del Archivo:**
  - En la sección de práctica o perfil, pulsar "Descargar Reporte para mi Fonoaudiólogo".
  - El navegador descarga un archivo nombrado con timestamp (ej. `cadensa_progreso_clinico_YYYY-MM-DD.csv`).
- [ ] **5.2 Compatibilidad de Caracteres en Microsoft Excel:**
  - Al hacer doble clic en el archivo descargado para abrirlo en Microsoft Excel (Windows o Mac), los textos con tildes y caracteres especiales ("Habla Rítmica Silábica", "Precisión", "Sílaba", "Fonoarticulación") se visualizan correctamente gracias al BOM UTF-8 (`\ufeff`).
- [ ] **5.3 Integridad de Datos Médicos:**
  - El reporte refleja con precisión: fecha, técnica practicada, BPM utilizado, duración de sesión y precisión fonoarticulatoria.

---

### Escenario 6: Navegación Accesible (a11y - WCAG 2.1 AA)

*Objetivo:* Garantizar la accesibilidad para pacientes con limitaciones motoras o que utilizan lectores de pantalla.

- [ ] **6.1 Navegación Exclusiva por Teclado:**
  - Es posible recorrer toda la interfaz utilizando únicamente las teclas `Tab` y `Shift + Tab`.
  - El indicador visual de foco (outline verde/cian) es visible en todos los botones y enlaces interactivos.
- [ ] **6.2 Focus Trap y Cierre en Modales:**
  - Al abrir un modal de video o el modal de técnicas, el foco queda atrapado dentro del modal.
  - Al presionar la tecla `Escape`, el modal se cierra y el foco regresa al botón que lo abrió.
- [ ] **6.3 Contraste y Legibilidad:**
  - Todos los textos (verde esmeralda, cian y blanco sobre fondo `#09090b`) cumplen con la relación de contraste mínima de 4.5:1.

---

### Escenario 7: Resiliencia Offline (PWA Offline-First)

*Objetivo:* Certificar que la terapia diaria puede continuar en áreas rurales, vuelos o sin cobertura de datos.

- [ ] **7.1 Activación del Service Worker:**
  - Tras navegar por la aplicación una vez con conexión a Internet, el Service Worker descarga y almacena en caché (`cadensa-v2.6.0`: `0.75 MB` en shell + 14 WebPs de forma atómica, y `18.71 MB` en 14 MP4s de forma resiliente con `Promise.allSettled`, total `19.46 MB`).
- [ ] **7.2 Modo Avión / Desconexión de Red:**
  - Activar el "Modo Avión" o apagar la conexión Wi-Fi y datos celulares del dispositivo.
  - Recargar la página `https://cadensa-web.pages.dev/`.
  - La aplicación carga instantáneamente sin pantalla de error de conexión.
- [ ] **7.3 Reproducción Offline de Videos y Metrónomo:**
  - Abrir la técnica *Habla Rítmica Silábica (STS)* y pulsar reproducir: el video MP4 y su audio se reproducen sin conexión.
  - El metrónomo Web Audio API funciona con tempo regular y respuesta sonora.

---

### Escenario 8: Tolerancia a Fallos y Error Boundary

*Objetivo:* Garantizar una experiencia empática que nunca deje al paciente frente a una pantalla en blanco.

- [ ] **8.1 Captura de Errores de Renderizado:**
  - Ante un fallo inesperado de un componente secundario, el `ErrorBoundary` clínico captura el error.
- [ ] **8.2 Mensaje Empático de Recuperación:**
  - Se presenta una tarjeta accesible con mensaje claro: "Ha ocurrido un contratiempo técnico, pero tu progreso está a salvo".
  - Se ofrece un botón visible "Reiniciar práctica" que restaura el estado sin pérdida de configuraciones locales.

---

## 4. Registro de Resultados del Evaluador

| Número de Prueba | Dispositivo / Navegador | Veredicto (Aprobado / Observaciones) | Firma / Fecha |
| :--- | :--- | :--- | :--- |
| **Prueba 01** | iPhone 14 Pro / iOS 17 (Safari PWA) |                                      |               |
| **Prueba 02** | Google Pixel 8 / Android 14 (Chrome) |                                      |               |
| **Prueba 03** | MacBook Pro / macOS (Chrome Desktop)|                                      |               |
| **Prueba 04** | Windows 11 PC (Edge / Firefox)      |                                      |               |

---

## 5. Criterio de Pase Final (Sign-Off Clínico)

Para declarar la versión 2.6.0 formalmente aceptada por el comité clínico, deben cumplirse el 100% de los escenarios críticos (Escenarios 1, 3, 4, 5 y 7).

---

## 6. Protocolo Breve UAT para Teléfono Real (iOS Safari y Android Chrome — Pendiente de Hardware Físico)

> **Nota de evidencia:** Las pruebas de caché PWA `cadensa-v2.6.0`, flujo `Demostración / Tutorial` y `Quick Practice` (`tests/e2e/mobile_pwa_uat.spec.ts`) corren en CI (`ubuntu-latest` Playwright Chromium/WebKit), ya que WSL2 Ubuntu 20.04 no soporta binarios de Playwright 1.64. Los siguientes pasos deben ejecutarse manualmente en teléfono físico real:

1. **Android Chrome (PWA):**
   - Abrir `https://cadensa-web.pages.dev/` con Wi-Fi, esperar 15 s y verificar en Chrome DevTools remoto (`Application → Cache Storage → cadensa-v2.6.0`) la presencia de los **14 MP4s** y **14 WebPs** (`~19.46 MB` total).
   - Activar **Modo Avión**, abrir `/?quick=60s`, tocar la pantalla para confirmar **sonido de metrónomo + vibración háptica**, y reproducir un video de demostración y un tutorial en `/techniques/easy-onset` sin conexión.
2. **iOS Safari (iPhone físico):**
   - Abrir `https://cadensa-web.pages.dev/`, agregar a pantalla de inicio (*Compartir → Añadir a pantalla de inicio*) y abrir la PWA instalada.
   - Comprobar que `cadensa-v2.6.0` no excede la cuota de Storage de iOS Safari (~50 MB por origen; `19.46 MB` queda por debajo del límite) y que el app shell + portadas cargan en **Modo Avión**.
   - Probar `/?quick=60s` con el interruptor lateral de silencio desactivado: verificar que tras el primer toque se escucha el pulso del metrónomo (`AudioContext.resume()`) y que al reproducir el tutorial de `/techniques/prolonged-speech` el audio suena sin error.

---

## 7. Plan UAT Gratuito por Capas (CI, Emulador Local y Dispositivos Reales con Trial)

> **Regla de autorización:** No se crean cuentas nuevas ni se activan pruebas gratuitas (*trials*) sin autorización explícita del usuario. Este plan queda listo para ejecutarse en cuanto se autorice.

### 7.1 Comparativa de Opciones de Prueba y Límites Gratuitos
| Capa / Servicio | Límite gratuito exacto | Rol en Cadensa | Veredicto |
| :--- | :--- | :--- | :---: |
| **Capa 1A — Playwright CI** (`tests/e2e/mobile_pwa_uat.spec.ts`) | Ilimitado dentro de cuota GitHub Actions (`ubuntu-latest`) | Emulación Pixel (Android Chrome) e iPhone (iOS WebKit) permanente en cada push a `main` | ✅ **Base permanente activa** |
| **Capa 1B — Emulador Android local (AVD)** | Ilimitado local (Android Studio / SDK) | Verificación local de instalación PWA Chrome, caché `19.46 MB` y modo offline en emulador | ✅ **Base local gratuita** |
| **Capa 2A — BrowserStack App Automate / Live (Trial)** | **100 minutos** en trial gratuito | **Opción principal en nube** para probar **iPhone (Safari real) y Android (Chrome real)** en la red física de dispositivos | ✅ **Principal (pendiente autorización)** |
| **Capa 2B — Firebase Test Lab (Plan Spark)** | **5 corridas físicas diarias** + **10 corridas virtuales diarias** | Orientado a **apps nativas (APK/IPA)**; útil en fase **Capacitor (P3)**, no para PWA directa en iOS Safari | 🔄 **Alternativa nativa (P3)** |
| **Capa 2C — LambdaTest (Plan gratuito)** | **5 sesiones de 2 minutos** cada una | Insuficiente: 2 minutos no alcanzan para precarga `19.46 MB` + Modo Avión + video + Quick Practice 60s | ❌ **Descartado** |
| **Capa 3 — Teléfono físico propio (iOS / Android)** | Sin límite | Hardware real: interruptor físico de silencio iOS, vibración háptica real, cuota Safari iOS (~50 MB) y audio en altavoz/auriculares | ✅ **Cierre físico obligatorio** |

### 7.2 Matriz de Qué se Prueba en Cada Capa
| Capacidad / Flujo | Capa 1 (Playwright CI + AVD) | Capa 2 (BrowserStack 100 min) | Capa 3 (Teléfono físico propio) |
| :--- | :---: | :---: | :---: |
| **Caché offline `cadensa-v2.6.0` (`19.46 MB`: 14 MP4s + 14 WebPs)** | ✅ Automatizado (SW + Cache Storage) | ✅ Validación en Chrome/Safari real | ✅ Validación en almacenamiento real |
| **Modo Avión / Offline (`/?quick=60s` y `/techniques/<slug>`)** | ✅ Simulado (`context.setOffline(true)`) | ⚠️ Limitado por túnel remoto | ✅ **Real (Wi-Fi + datos apagados)** |
| **Audio (`AudioContext.resume()` en primer toque + MP4)** | ⚠️ Sin salida acústica real | ✅ Audio remoto básico | ✅ **Real (altavoz, auriculares e interruptor silencio iOS)** |
| **Vibración háptica (`navigator.vibrate`)** | ⚠️ Mock / verificación de llamada API | ❌ No perceptible remotamente | ✅ **Real (motor háptico físico)** |
| **Cuota Safari iOS (~50 MB por origen vs `19.46 MB`)** | ⚠️ WebKit desktop (no límite iOS real) | ✅ Verificable en iPhone real | ✅ **Real (PWA instalada en iOS)** |
| **Demostración + Tutorial en 7 técnicas y Quick Practice 60s** | ✅ En CI por push | ✅ Recorrido guiado manual | ✅ Aceptación clínica final |

### 7.3 Pasos Exactos de Ejecución (Cuando se Autorice Capa 2/3)
1. **Capa 1 (Automática / Local sin cuenta nueva):**
   - CI ejecuta `tests/e2e/mobile_pwa_uat.spec.ts` en Pixel/iPhone emulados.
   - En AVD local: abrir Chrome → `https://cadensa-web.pages.dev/` → esperar precarga `cadensa-v2.6.0` → activar modo avión en barra rápida → abrir `/?quick=60s` y `/techniques/easy-onset`.
2. **Capa 2 (BrowserStack Trial 100 min — solo con autorización):**
   - Iniciar sesión en dispositivo real **iPhone (iOS Safari)** y **Android (Chrome)**: abrir `https://cadensa-web.pages.dev/`, esperar `15 s` para caché `cadensa-v2.6.0`, verificar cuota y reproducir demostración + tutorial de `/techniques/easy-onset` y `/?quick=60s` completo (`60s` o `"Terminar sesión"`). Consumir `<= 25 min` del trial por ronda (iOS + Android).
3. **Capa 3 (Teléfono físico propio):**
   - Instalar PWA en pantalla de inicio, activar **Modo Avión** real, probar interruptor lateral de silencio en iOS, sentir vibración háptica en `/?quick=60s` y verificar enlace `/privacy` sin scroll horizontal.

> **Estado de ejecución más reciente (2026-12-28):** Ver [browserstack_uat_2026_12_28.md](browserstack_uat_2026_12_28.md) — evidencia pre-flight completa, corrección de Range `206` en `public/sw.js` para Safari iOS, telemetría GA4 (`quick_practice_completed = 0`) y bloqueo operativo de BrowserStack por diálogo `"Allow remote debugging?"`.
