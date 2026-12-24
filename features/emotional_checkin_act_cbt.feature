# language: es
Característica: Registro Emocional y Defusión Cognitiva ACT/CBT al Cierre de Sesión

  Como usuario de Cadensa que entrena su fluidez del habla
  Quiero registrar mi nivel subjetivo de tensión (1 a 5) y la situación temida al cerrar una sesión
  Para entrenar defusión cognitiva ACT/CBT y observar mi tendencia semanal con privacidad Zero Trust.

  Escenario: Registro emocional post-sesión con escala 1–5, defusión cognitiva y situación temida
    Dado que el usuario abre el modal de cierre emocional ACT/CBT
    Entonces se muestra la micro-escala subjetiva de tensión percibida del 1 al 5
    Y se presenta una guía de defusión cognitiva ACT/CBT sin juicio
    Y se ofrecen opciones de situación temida para contextualizar el registro
    Y se indica explícitamente el almacenamiento local-first Zero Trust

  Escenario: Visualización de tendencia semanal de tensión emocional
    Dado que el usuario cuenta con registros emocionales recientes
    Cuando consulta la gráfica de tendencia semanal
    Entonces visualiza el promedio semanal de tensión y los últimos 7 días
