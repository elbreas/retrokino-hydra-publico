# Pruebas 0.6.5

- 199 pruebas Node aprobadas, cero fallos/omisiones.
- 32 pruebas Python Preflight aprobadas.
- SDK en sandbox: 34 clásicas, 94 pantallas móvil/TV, 4 paneles, 34 PremiumTV y 44 addons = 210 comprobaciones, cero descartes.
- Manifiesto API 19 aceptado por el validador oficial; empaquetado aprobado por Preflight.
- Nuevas regresiones: consentimiento desactivado por defecto, entradas duplicadas, HTTP/credenciales/escapes, metadatos repetidos/finalizados, referencias opacas, catálogo/búsqueda/details/play, URLs firmadas, dominios no autorizados, proxyHeaders/DRM/torrents/web rechazados, HTTP 403/404/429/500, JSON inválido, invalidación al quitar configuración y recuperación de cuarentena.
- Todas las respuestas de los addons son fixtures. Sin nuevas pruebas de red, de latencia real ni de reproducción física móvil/TV. Los nueve adaptadores restantes no se probaron porque no están implementados.
- REA anterior archivado; no se ejecutó un nuevo análisis REA del entry 0.6.5. Cero resultados de tests no demuestra seguridad absoluta ni compatibilidad física.
