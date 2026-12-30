# language: es
Característica: Resiliencia P1.4 — Calibración FACS Offline y Flag WebGL 3D Apagado por Defecto
  Como equipo de ingeniería y QA clínico de Cadensa
  Quiero verificar los límites de calibración FACS (iBUG 60-67) y clamping BPM/RMS manteniendo el flag WebGL en false
  Para asegurar un prototipo 3D libre de regresiones antes de evaluarlo en hardware físico

  Escenario: Calibración FACS respeta ratio de 14 MP4 certificados, límites BPM/RMS y flag false
    Dado que el motor FACS carga CERTIFIED_MP4_CALIBRATION y cadensa_flag_webgl_avatar
    Cuando se evalúan reposo (RMS 0.01), fonación (RMS 0.8) y clamping de BPM (30 y 240)
    Entonces el ratio fonación/reposo debe ser >= 3.5 y el reposo debe quedar acotado a au25 <= 0.08 y au26 <= 0.06
    Y los tiempos de pulso deben acotarse entre 50 y 180 BPM con cadensa_flag_webgl_avatar en false
