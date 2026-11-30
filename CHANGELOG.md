# Cambios

## 0.5.1 - alpha privada, 30-11-2026

- Auditoría REA de nuestra entrada antes/después y regresiones reproducidas contra 0.5.0; sin declarar cobertura semántica completa.
- Presupuesto compartido por operación: 12 intentos HTTP y ventana de admisión 12 s (15 s para resolver); timeout nativo ajustado al tiempo restante y un retry máximo.
- Cola de 32 pendientes y hasta dos operaciones por host; respeta el ajuste global 1–3. El pool drena trabajos iniciados tras fallar y deja de programar nuevos.
- Deduplicación con IDs acumulados, año conocido y separación de candidatos ambiguos, sin mutar entradas.
- Descarte de respuestas de configuraciones/conectores antiguos; agotar recursos locales no penaliza al proveedor ni bloquea la sonda de recuperación.
- Single-flight con copias independientes; una sustitución no retenible elimina el valor anterior.
- CineInfo rechaza IDs/años incompatibles y no consulta episodios como películas. Catálogos rechazan episodios huérfanos y series sin episodios; categorías principales corresponden al tipo real.
- HEAD opcional recorre copias por tandas hasta hallar alguna comprobable. Errores HTTP o de política nunca equivalen a validación positiva.
- Contadores locales de solicitudes/cola en el panel. API 9 y perfil de permisos conservados; sin dependencias de ejecución nuevas.

## 0.5.0 - alpha privada, 30-11-2026

- Refactorización sobre la base 0.2.0; conservación del id `retrokino-hydra`, seis películas, Caminandes y referencias de fuentes propias.
- Fuentes en módulos y compilación determinista sin dependencias; entry único legible.
- Conector explícito JSON schemaVersion 1 para bibliotecas autorizadas. Series/episodios, canales HLS, atribución, licencias, pistas y orígenes permitidos.
- Búsqueda multifuente con fallos aislados, tildes y alfabetos no latinos, títulos alternativos, corrección limitada y separación de tipos/ediciones.
- Circuit breaker persistente y pequeño; cuarentena ante cambios de destino y datos peligrosos; desactivación/restablecimiento manuales.
- Caché LRU en memoria con TTL, presupuesto, supresión de consultas simultáneas e invalidación por ajustes.
- Preferencias de audio/subtítulos; correspondencia explícita de pistas con contenido y episodio. Sin inferir idiomas inexistentes.
- CineInfo optativo por la API de Kino, panel API 9 y estadísticas verificables del reproductor; sin inventar información de escenas.
- Comprobación HEAD opcional de hasta tres copias, alternativas y actualización de referencias caducadas del catálogo.
- Preflight reforzado: inventario exacto, hashes internos/externos, rutas, tamaños, permisos y estructura.
- Paquete reproducible, copias originales, evidencia de pruebas y guía de rollback.

## 0.2.0 - base preservada

Privacy alpha API 8: búsqueda local, catálogo de Blender/Caminandes, fuentes manuales, metadatos opcionales y validación de configuración. Los originales están respaldados sin cambios.
