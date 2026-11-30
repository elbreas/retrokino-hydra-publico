# Inventario de funciones

«Implementada» significa presente en código y comprobada en el entorno indicado, no validada en un teléfono o TV.

| Área | Estado | Alcance real |
| --- | --- | --- |
| CORE | Implementada | Entry, ajustes, invalidación y conectores con fallos aislados |
| SHIELD | Implementada | URLs, orígenes, JSON, permisos y cuarentena |
| FUSION | Implementada | Tres familias de fuente, búsqueda simultánea, ids/título/año/tipo/edición, fuzzy acotado y títulos Unicode |
| HEALTH | Implementada | Siete estados, breaker, backoff y restablecimiento; medición de llamadas diferenciada de reproducción |
| RESOLVER | Implementada | HTTPS MP4/WebM/HLS, copias, enlace base y recarga de catálogo caducado; HEAD optativo |
| VISION | Parcial / pendiente de validación | Campos técnicos de fuente y estadísticas nativas; no detección binaria propia ni garantía de HDR/codec |
| AUDIO | Parcial / pendiente de validación | Orden de pistas externas por idioma declarado y asociación con contenido; cambio físico en reproductor pendiente |
| SUBS | Parcial / pendiente de validación | SRT/VTT, idioma y correspondencia de episodio/edición; sincronización no medida |
| CINEINFO | Parcial / pendiente de validación | Sinopsis local, datos optativos de Kino y reparto disponible en panel; sin datos por escena |
| CONTENT | Implementada | Categorías muestran solo datos existentes; seis cortos/una serie y biblioteca autorizada configurable |
| CACHE | Implementada | LRU/TTL en memoria, single-flight, presupuesto e invalidación |
| UI | Parcial / pendiente de validación | Secciones/panel nativos y contraste comprobado con SDK; prueba de mando pendiente |
| DIAGNOSTICS | Implementada | Logs sanitizados y estados locales; sin telemetría ni exportación de archivos |
| UPDATER | Resuelta / implementada en herramientas | Paquetes manuales, hashes, versionado y rollback; firma/distribución privada pendientes |
| TORRENT | Experimental, no incorporado | Estudio técnico de Torcino; ningún magnet ni APK externa en runtime |

Las categorías Anime, Documentales, Clásicos, Deportes y Educación existen como organización del catálogo configurado: no se rellenan con supuestos proveedores disponibles. No se añade un título solo porque TMDB lo conoce. La declaración de calidad preferida de 2160p tampoco implica tener una copia 4K.

La versión 0.2.0 solo tenía catálogo y resolución básicos, búsqueda local, fuentes manuales y validación. Ni 0.2.0 ni esta alpha representan aún el catálogo/paridad final de XuperHydra.

0.5.1 añade cuota compartida de intentos/tiempo de admisión, cola por host, drenaje del pool, descarte de configuraciones antiguas, snapshots por consumidor, identidad acumulada/ambigua y recuperación HEAD por tandas, comprobados con fixtures. El panel muestra recursos activos/pendientes sin guardar hosts o URLs. Las ventanas no prometen cancelación dura del puente nativo.
