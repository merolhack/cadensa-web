# language: es
Característica: Diseño Responsivo sin Desbordamiento Horizontal en Android (360px Galaxy S22/S23)
  Como usuario de Cadensa desde un teléfono Android de pantalla angosta (360px)
  Quiero que los encabezados, pestañas y botones se ajusten sin recortarse a la derecha
  Para navegar Home, Práctica STS y páginas de técnicas con comodidad

  Escenario: Home y Práctica STS permiten ajuste en múltiples líneas y recortan desbordamiento horizontal con overflow-x-clip
    Dado que se analizan los estilos de Home, Práctica STS, detalle de técnica y globals.css
    Cuando se verifican las reglas responsivas para viewport Android de 360px
    Entonces las cabeceras de Home, Práctica STS y detalle de técnica deben declarar flex-wrap
    Y la pestaña clínica debe mostrar etiqueta corta "Clínico" en móvil preservando su aria-label accesible
    Y globals.css debe aplicar overflow-x clip sin romper el posicionamiento sticky
