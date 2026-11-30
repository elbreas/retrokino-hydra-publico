# Pruebas reales en móvil y Android TV

Estado inicial de todas las filas: **PENDIENTE**. Este archivo es una guía para registrar evidencia, no una aprobación.

| Escenario | Evidencia que registrar | Condición de aprobación |
| --- | --- | --- |
| Identidad del aparato | Modelo, Android, ABI, versión/build de Kino | Separar build 1302 de 1309; no deducir una por la otra |
| Importación/actualización | Hoja de permisos, resultado y versión instalada | Sin permisos amplios ni dependencias externas inesperadas |
| Inicio frío/caliente | Tiempo hasta filas en 10 repeticiones | Registrar mediana/p95 y comparar en el mismo aparato |
| Búsqueda | Sintel, Sintell, tildes, título alternativo, vacío y sin resultados | Resultados coherentes; vacío sin consultas innecesarias |
| Catálogo autorizado | Fuente propia y JSON bajo control del usuario | Concurrencia y caché observables; fallos no eliminan el catálogo local |
| Película y serie | Iniciar, pausar, seek, final, siguiente episodio | Video/audio correctos y correspondencia exacta del episodio |
| Caminandes 1/2/3 | Resultado por episodio y código de error si falla | No dar por reproducido un enlace solo por ser HTTPS |
| Calidad y características | Copias realmente disponibles, stats, HDR/codec del aparato | No mostrar un formato deducido del nombre como confirmado |
| Audio y subtítulos | Pista latina/castellana/original, SRT y VTT correctos | Sin cruce de contenido/edición; sincronización medible |
| Canales HLS | Canal autorizado, cambio, reconexión y app al fondo | Sin catálogo precargado no autorizado; describir ausencia de EPG |
| CineInfo | Abrir durante película/episodio y después de cambiar copia | Mantener reproducción; reparto general, sin datos de escena inventados |
| Mando TV | D-pad, Atrás, foco, listas largas y panel | Todos los controles alcanzables; texto legible a distancia |
| Conexión lenta/offline | Desconexión antes y durante reproducción | Mensajes claros; sin tormenta de reintentos ni bloqueo de navegación |
| Seguridad de red | Captura voluntaria depurada en un entorno controlado | Hosts/redirects/segmentos HLS solo según permisos; no logs con tokens |
| Recursos | RAM/RSS, CPU, almacenamiento, temperatura y red en 30-60 min | Registrar consumo, GC/cierres y variación con concurrencia 1/2 |
| Recuperación | Limpiar caché, desactivar/resetear fuente y rollback | Resultado reproducible; datos conservados o pérdida advertida antes de acción |
| Cambios durante carga | Cambiar/desactivar catálogo antes de finalizar una petición lenta | Respuesta vieja descartada sin reactivar ni poner en cuarentena el nuevo estado |
| Copias y plazo | Tres copias inválidas y cuarta válida en servidor controlado; red lenta y cola | Verificar recuperación, límites nativos y ausencia de trabajo persistente al salir |

No envíes tráfico ni registros privados automáticamente. Si compartes resultados, elimina tokens, URLs personales, identificadores, nombres de red y datos de cuenta. Las pruebas de video en TV, Chromecast, DLNA y reproducción de descargas son escenarios distintos.
