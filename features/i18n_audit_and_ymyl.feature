# language: es
Característica: Auditoría Lingüística i18n (ES/PT/EN), Avisos YMYL y Flags Apagados por Defecto
  Como evaluador clínico y de calidad de Cadensa
  Quiero verificar paridad 100% de claves en es/pt/en, etiquetas compactas para 360px, avisos YMYL y flags desactivados
  Para asegurar coherencia internacional y accesibilidad sin activar funciones beta prematuramente

  Escenario: El diccionario i18n mantiene paridad 12/12, avisos YMYL y etiquetas <= 28 caracteres con flags en false
    Dado que se carga CADENSA_DICTIONARY para "es", "pt" y "en"
    Cuando se auditan las claves, longitudes de CTA, avisos YMYL y los 5 feature flags
    Entonces los tres idiomas deben tener exactamente 12 claves no vacías
    Y las 6 etiquetas compactas deben medir como máximo 28 caracteres en cada idioma
    Y todos los avisos YMYL y aria-labels deben estar presentes con cadensa_flag_i18n_beta en false
