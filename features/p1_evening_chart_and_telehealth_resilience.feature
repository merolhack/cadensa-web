# language: es
Característica: Resiliencia P1.3 — Tendencia Nocturna Local y Reconexión WebRTC sin TURN
  Como paciente o fonoaudiólogo usando Cadensa en horario nocturno o red móvil inestable
  Quiero que los registros emocionales nocturnos caigan en mi fecha local y que TelehealthRoom recupere la sesión sin coste
  Para mantener continuidad clínica y visual sin regresiones

  Escenario: Registro nocturno cerca de medianoche se agrupa en la fecha local dentro de los 7 días
    Dado un reloj local fijado al "2026-12-28" a las 22:30 horas
    Cuando se calcula la tendencia semanal con un registro creado en ese instante ISO
    Entonces el último bucket de la gráfica debe ser "2026-12-28" con 1 registro y promedio 4

  Escenario: Estado ICE failed se mapea a failed y regenera instantánea SDP sin TURN pago
    Dado una sala P2P "CAD-7777" con 95 BPM y técnica "pull_out"
    Cuando se evalúa el estado ICE "failed" y se solicita reconexión
    Entonces el estado mapeado debe ser "failed" y la instantánea debe conservar "CAD-7777", 95 BPM, "pull_out" e iceRestart activo
