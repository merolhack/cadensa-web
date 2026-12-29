# language: es
Característica: Reconexión Amigable WebRTC en Modo Dúo sin Servidor TURN Pago
  Como fonoaudiólogo o paciente en una sesión de telesalud P2P
  Quiero recibir un aviso empático si se interrumpe la conexión ICE y poder regenerar la señalización en 1 clic
  Para continuar mi práctica preservando el BPM y la técnica activa sin depender de servidores pagos

  Escenario: Estados ICE interrumpidos se traducen a estados amigables y permiten reintento conservando contexto
    Dado que la sesión de telesalud P2P se encuentra en sala "CAD-4040" con 85 BPM y técnica "easy_onset"
    Cuando el estado ICE cambia a "disconnected" y luego a "failed"
    Entonces el estado de UI debe pasar por "reconnecting" y luego "failed"
    Y al regenerar la señalización SDP se deben preservar "CAD-4040", 85 BPM y "easy_onset" con iceRestart activo
