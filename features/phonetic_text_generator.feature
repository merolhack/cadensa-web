# language: es
Característica: Generador Fonético Balanceado por Fonema Objetivo, Dialecto y Progresión Graduada

  Como usuario o fonoaudiólogo que entrena fluidez del habla en español
  Quiero elegir un grupo fonético objetivo y mi variedad dialectal con progresión graduada 100% local
  Para practicar las consonantes o inicios vocálicos de mayor dificultad sin salir de mi dispositivo.

  Escenario: Progresión graduada de 4 niveles para sinfones consonánticos en los 5 dialectos
    Dado que el generador fonético procesa el fonema "consonant_clusters" en los 5 dialectos
    Cuando genera la progresión graduada local
    Entonces entrega 4 niveles desde sílabas aisladas hasta prosa fluida
    Y cada dialecto obtiene frases diferenciadas en el nivel de oraciones

  Escenario: Selección de fonema y dialecto desde la UI de práctica
    Dado que el usuario visualiza el selector fonético de práctica
    Entonces observa los 8 grupos articulatorios incluyendo sinfones consonánticos
    Y observa los 5 dialectos hispanohablantes soportados
