# language: es
Característica: Compatibilidad HTTP Range 206 en Service Worker para Video en Safari iOS
  Como paciente usando Cadensa desde iPhone con Safari
  Quiero que el Service Worker sirva respuestas parciales 206 válidas desde caché y nunca almacene respuestas 206 crudas
  Para reproducir los videos de demostración y tutorial sin fallos incluso en modo offline

  Escenario: Service Worker responde 206 Partial Content ante una petición Range bytes=0-1
    Dado que public/sw.js contiene el manejador buildRangeResponse para multimedia clínica
    Cuando llega una petición Range "bytes=0-1" sobre un MP4 en caché de 10 bytes
    Entonces la respuesta debe tener estado 206 y Content-Range "bytes 0-1/10"
    Y la respuesta debe incluir Accept-Ranges "bytes" y longitud 2 bytes

  Escenario: Service Worker rechaza rangos inválidos con 416 y evita cache.put en respuestas 206
    Dado que public/sw.js contiene el manejador buildRangeResponse para multimedia clínica
    Cuando llega una petición Range "bytes=50-60" fuera de límite sobre un MP4 de 10 bytes
    Entonces la respuesta debe tener estado 416 con Content-Range "bytes */10"
    Y public/sw.js no debe intentar ejecutar cache.put sobre respuestas con estado 206
