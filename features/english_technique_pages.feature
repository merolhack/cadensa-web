# language: es
Característica: Guías Clínicas Estáticas en Inglés (/en/techniques/[slug]) y Banco Inicial de Frases
  Como usuario angloparlante practicando una técnica específica para la tartamudez
  Quiero abrir la guía clínica completa en inglés con protocolo paso a paso y frases rítmicas
  Para entrenar cada técnica en mi idioma con SEO hreflang correcto

  Escenario: Todas las técnicas en inglés incluyen protocolo, neurobiología, frases y entrada en sitemap
    Dado que existen las 7 técnicas clínicas en ENGLISH_TECHNIQUES
    Cuando se inspecciona cada guía y su ruta "/en/techniques/<slug>" en sitemap.ts
    Entonces cada técnica debe incluir base neurobiológica, al menos 3 pasos y 3 frases en inglés
    Y sitemap.ts debe exponer las 7 URLs "/en/techniques/<slug>" con alternates es, en y x-default
