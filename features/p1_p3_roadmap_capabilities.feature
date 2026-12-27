# language: es
Característica: Capacidades Avanzadas P1 a P3 con Feature Flags Seguros y Zero Trust
  Como plataforma clínica Zero Trust
  Quiero contar con calibración WebGL/FACS, módulos experimentales protegidos por feature flags apagados por defecto y preparación SMART on FHIR / i18n
  Para evolucionar de forma segura sin degradar la experiencia estable del paciente

  Escenario: P1 mantiene el avatar WebGL apagado por defecto y calibra visemas contra MP4 certificados
    Dado que se consulta la configuración inicial del motor FACS
    Entonces el feature flag WebGL debe iniciar apagado por defecto
    Y la calibración de reposo debe acotar la apertura labial en silencio

  Escenario: P2 mantiene flags experimentales apagados por defecto y sincroniza Modo Dúo y Kids
    Dado que se consultan los flags experimentales de WebXR, rPPG y BLE EMG
    Entonces todos los flags experimentales deben iniciar apagados por defecto
    Y el motor de telesalud debe serializar métricas de Modo Dúo sin PII

  Escenario: P3 prepara SMART on FHIR PKCE y diccionarios ES, PT y EN con paridad
    Dado que se prepara un lanzamiento SMART on FHIR con PKCE S256
    Entonces debe generar un Bundle FHIR transaction válido y mantener paridad de claves entre ES, PT y EN
