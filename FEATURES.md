> Antecedente conservado. Versión vigente 0.6.2: README.md, UPDATE-0.6.2.md y TEST-REPORT.md.

> Antecedente 0.6.0. Cambios y resultados vigentes de 0.6.1: ver UPDATE-0.6.1.md y TEST-REPORT.md.

# Inventario de funciones implementadas

Implementado significa código y pruebas de desarrollo presentes, no aceptación física de esta alpha.

- Núcleo modular, validación central, presupuestos y aislamiento por conector.
- Tres tipos de conector: Blender integrado, entradas personales HTTPS/HLS, catálogo JSON autorizado.
- 15 películas/cortos y una serie Caminandes con tres referencias de episodios; el primero no supera la prueba de red.
- Catálogo con imágenes de fotogramas oficiales, sinopsis editorial local, año/dirección/duración cuando se conocen.
- Inicio, carruseles, cinco pestañas, ficha, búsqueda con filtros/orden, paginación, fuentes/preferencias y mensajes vacíos.
- Hasta 80 favoritos y 24 recientes locales, sin sincronización ni posición de reproducción.
- Deduplicación por identidad/año/tipo/edición/episodio; ranking y tolerancia acotada a errores.
- Resolución de copias y alternativas HTTPS, selección por calidad declarada, vencimiento y refresco de catálogo.
- Audio/subtítulos declarados y validación de correspondencia, preferencias con fallback. No detección binaria de pistas ni sincronización automática.
- CineInfo local y opcional mediante TMDB de Kino, control de identidad, panel con datos de contexto/estadísticas disponibles.
- LRU, TTL, single-flight, limpieza, invalidación por ajustes.
- Salud de red, cuarentena, desactivación/restablecimiento y señales separadas de playback; registros locales redactados.
- Empaquetado reproducible, SHA-256, respaldo y rollback manual; ninguna actualización silenciosa.

Las categorías solo aparecen con entradas reales. Anime, deportes, documentales o educativos pueden aparecer desde el catálogo autorizado si existen; no se anuncia una colección comercial integrada. Jellyfin/Plex/Emby solo pueden aportar URLs/exportaciones HTTPS compatibles: no hay cliente de login nativo para ellos.

## Delta vigente 0.6.1

Consultar UPDATE-0.6.1.md y TEST-REPORT.md. Proveedores externos aún pendientes; créditos/tiempos son declaraciones del catálogo, no identificación independiente. Mantener montajes e IDs equivalentes en espejos y probar en dispositivo físico. El reproductor sigue siendo el nativo de Kino.

## Delta vigente 0.6.2

24 módulos internos. NASA es fuente independiente con seis documentales y un solo host adicional, images-assets.nasa.gov. No se amplía hOfficial de Blender. Búsqueda y resolución locales desde snapshot generado, sin API/identidad/telemetría en runtime. Datos de escenas de 0.6.1 siguen declarativos. No hay paridad Xuper ni decodificador propio. Pruebas vigentes: TEST-REPORT.md; detalles de uso/derechos/límites: UPDATE-0.6.2.md. Para rollback usar backup/retrokino-hydra-0.6.1.kinoplugin.
