# language: es
Característica: Versión Estática en Inglés (/en) con SEO Hreflang y Selector ES/EN
  Como usuario angloparlante buscando ejercicios para la tartamudez
  Quiero acceder a una página de entrada en inglés (/en) con las 7 técnicas y acceso rápido a práctica
  Para descubrir y usar Cadensa sin barrera de idioma inicial

  Escenario: La ruta /en expone las 7 técnicas clínicas en inglés y enlaces hreflang en sitemap
    Dado que el catálogo ENGLISH_TECHNIQUES y el sitemap estático están cargados
    Cuando se consulta la entrada "/en" en sitemap.ts y los datos de idioma inglés
    Entonces deben existir las 7 técnicas en inglés con slug canónico válido
    Y sitemap.ts debe incluir "https://cadensa-web.pages.dev/en" con alternates es, en y x-default
    Y la cabecera de Inicio en español debe enlazar a "/en"
