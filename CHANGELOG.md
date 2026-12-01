# 0.6.5 alpha

Añade dos conectores Stremio TV configurables para Nuvio Sports y CNCVerse, originales y opt-in. Admisión de orígenes explícitos, referencias opacas, respuestas acotadas, caché/health/reset y reproducción HLS sin cabeceras externas. Mantiene interfaz sin Fuentes. Integración de los doce adaptadores incompleta; ver CONNECTOR-STATUS.md.

# 0.6.4

- Elimina Fuentes de la navegación y su pantalla redundante.
- Las rutas antiguas vuelven a Inicio al recargar o navegar.
- Conserva ajustes nativos, conectores y selección de reproducción.

# Cambios

## 0.6.3 alpha

Revisión de los 12 adaptadores Xuper y dos tandas de seis. Primera implementación parcial: perfiles con bloqueos explícitos y selección PremiumTV opt-in. Parser propio M3U con encabezados/EPG inertes y selección por URL exacta; validación HLS con host/prefijo, cuerpo acotado y rechazo de claves/URIs externas/variables. Transporte de texto con maxBytes y rechazo de truncamiento. Conserva el master para no perder grupos de pistas. Diecinueve pruebas Node nuevas y 34 checks SDK experimentales adicionales. Segunda tanda no aplicada.

0.6.2: NASA documental; 0.6.1: espejos y CineInfo contextual; 0.6.0: pantalla/favoritos/recientes. Antecedentes de documentación en history/; resultados viejos no se suman como pruebas nuevas.
