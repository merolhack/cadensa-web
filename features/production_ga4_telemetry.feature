# language: es
Característica: Verificación BDD de Eventos GA4 Zero-PII en Producción (Modal, Detalle y Práctica Rápida 60s)
  Como equipo clínico y de producto de Cadensa
  Quiero verificar que los flujos reales de demostración, tutorial y práctica rápida 60s despachan eventos GA4 válidos a window.gtag
  Para medir adopción real sin exponer datos personales ni audio de voz

  Escenario: Reproducción de demostración y tutorial desde el modal de Home despacha video_played con variante y superficie
    Dado que el usuario tiene habilitado gtag en el navegador para la propiedad GA4
    Cuando reproduce la demostración rápida y luego el tutorial de Inicio Vocal Suave desde el modal
    Entonces se deben despachar eventos "video_played" con techniqueId "easy_onset", surface "modal" y video_variant "demo" y "tutorial"
    Y ningún evento despachado debe contener PII ni datos de voz

  Escenario: Reproducción de demostración y tutorial en página de detalle despacha video_played con surface detail_page
    Dado que el usuario tiene habilitado gtag en el navegador para la propiedad GA4
    Cuando reproduce la demostración rápida y el tutorial en la página de detalle "/techniques/easy-onset"
    Entonces se deben despachar eventos "video_played" con techniqueId "easy_onset", surface "detail_page" y video_variant "demo" y "tutorial"
    Y ningún evento despachado debe contener PII ni datos de voz

  Escenario: Práctica Rápida de 60 segundos despacha quick_practice_started y quick_practice_completed
    Dado que el usuario tiene habilitado gtag en el navegador para la propiedad GA4
    Cuando inicia y completa la Práctica Rápida de 60 segundos
    Entonces se deben despachar los eventos "quick_practice_started" y "quick_practice_completed" con métricas numéricas seguras
    Y ningún evento despachado debe contener PII ni datos de voz
