# language: es
Característica: Cobertura Playwright Capa 1 para Viewport 360px, Rutas /en y Range 206 en Service Worker
  Como equipo de QA automatizado en CI
  Quiero que la suite E2E mobile_pwa_uat.spec.ts verifique overflow 360px, rutas /en, navegación ES/EN y Range 206/416
  Para detectar regresiones en Chromium y WebKit antes de llegar a dispositivos físicos

  Escenario: La suite mobile_pwa_uat.spec.ts protege 360px, rutas /en, cambio ES/EN y Range 206/416
    Dado que se inspecciona el archivo tests/e2e/mobile_pwa_uat.spec.ts
    Cuando se revisan las aserciones de Capa 1 para Android 360px y Service Worker
    Entonces debe validar viewport 360x780 sobre "/", "/en", "/en/techniques/easy-onset" y "/en/techniques/syllable-timed-speech"
    Y debe comprobar navegación bidireccional ES/EN, aviso YMYL y respuestas Range 206 y 416 en public/sw.js
