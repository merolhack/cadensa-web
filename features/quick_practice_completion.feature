# language: es
Característica: Ejecución Completa y Anticipada de Quick Practice 60s con Telemetría GA4 Zero-PII
  Como usuario principiante de Cadensa
  Quiero completar la Práctica Rápida de 60 segundos o cerrarla anticipadamente con "Terminar sesión"
  Para recibir mi retroalimentación sin castigos y registrar eventos GA4 válidos sin PII ni audio de voz

  Escenario: Completar los 60 segundos de Quick Practice dispara quick_practice_started y quick_practice_completed
    Dado que el usuario abre el modal de Práctica Rápida de 60 segundos con reloj controlado y gtag activo
    Cuando transcurren los 3 segundos de preparación y los 60 segundos completos de la sesión
    Entonces la pantalla final debe mostrar "¡Excelente sesión!" y "+25 XP Ganados"
    Y gtag debe haber recibido "quick_practice_started" con source "quick_modal" y durationSec 60
    Y gtag debe haber recibido "quick_practice_completed" con durationSec 60 y earnedXp 25
    Y ningún evento de Quick Practice debe contener PII ni datos de voz

  Escenario: Terminar anticipadamente con "Terminar sesión" dispara quick_practice_completed con duración real
    Dado que el usuario abre el modal de Práctica Rápida de 60 segundos con reloj controlado y gtag activo
    Cuando transcurren los 3 segundos de preparación y 10 segundos de práctica activa
    Y el usuario pulsa el botón "Terminar sesión"
    Entonces la pantalla final debe mostrar "¡Excelente sesión!" y "+25 XP Ganados"
    Y gtag debe haber recibido "quick_practice_started" con source "quick_modal" y durationSec 60
    Y gtag debe haber recibido "quick_practice_completed" con durationSec 10 y earnedXp 25
    Y ningún evento de Quick Practice debe contener PII ni datos de voz
