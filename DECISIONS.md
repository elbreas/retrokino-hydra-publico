> Antecedente conservado. Versión vigente 0.6.2: README.md, UPDATE-0.6.2.md y TEST-REPORT.md.

> Antecedente 0.6.0. Cambios y resultados vigentes de 0.6.1: ver UPDATE-0.6.1.md y TEST-REPORT.md.

# Decisiones

| Definición | Resolución / estado |
| --- | --- |
| API definitiva | Implementada API 19 por barra integrada/Back; compatibilidad física 1309 pendiente |
| Arquitectura | Implementada: 21 módulos internos, único instalable |
| Distribución | Resuelta manual; tienda privada pendiente |
| Actualizaciones | Implementados versión/hash/paquete reproducible y rollback manual; firma pendiente |
| Torcino | Experimental futuro, no integrado ni obligatorio |
| Resolver propio | Descartado para esta entrega por coste/superficie nativa |
| Fuentes | Implementadas Blender, personal y JSON; 17/18 muestras de medios 2xx, un episodio pendiente |
| Metadatos | Implementados locales y TMDB opcional de Kino; IMDb como identidad declarada, no scraping |
| CineInfo | Implementado contexto local y enriquecimiento comprobado; escenas/minutos bloqueados por falta de datos |
| Audio | Implementada prioridad/pistas declaradas; decodificación/detección real pendiente |
| Subtítulos | Implementada correspondencia SRT/VTT; sincronización real pendiente |
| IPTV | Implementadas entradas HLS autorizadas; M3U/EPG pendiente |
| Servidores personales | URLs HTTPS/exportación JSON implementadas; clientes login pendientes |
| Android TV | Implementada UI adaptable y comprobaciones SDK; mando/hardware pendiente |
| Caché | Implementada LRU 256 KiB/40 entradas, TTL 15 min por defecto |
| Concurrencia | Implementada 2 por defecto, ajustable 1–3; óptimo de hardware pendiente |
| Diagnóstico | Implementados códigos locales; exportación voluntaria por UI pendiente |
| Seguridad | Implementadas fronteras y cuarentena; límites del host/DNS/HLS documentados |
| Interfaz | Implementadas pantalla, ficha, fuentes, carruseles; tema global descartado para esta entrega |
| Dependencias | Sin dependencias de producción añadidas; herramientas fijadas y documentadas |
| Recuperación | Implementados limpieza/restablecimiento y rollback manual; restauración automática pendiente |
| Identidad | Resuelta provisional: RetroKino Hydra / Thousand Sunny alpha, icono anterior conservado |
| Licencia | Resuelta conservadoramente UNLICENSED; apertura de licencia requiere decisión del autor |
| Pruebas reales | Pendientes de 0.6.0; video anterior muestra solo evidencia parcial de 0.5.1 móvil |
| Mantenimiento | Implementados snapshot reproducible/fixtures/tests/hashes; calendario y responsables pendientes |
| Referencias | Xuper central y YojaTV secundaria; código propio, sin backends/credenciales ajenos |

Los valores de rendimiento se eligen como límites conservadores reversibles, no como números óptimos medidos en Android. La API no se subió para funciones futuras. Ninguna opción activa un experimento vacío ni pide instalar APK externas.

## Delta vigente 0.6.1

Consultar UPDATE-0.6.1.md y TEST-REPORT.md. Proveedores externos aún pendientes; créditos/tiempos son declaraciones del catálogo, no identificación independiente. Mantener montajes e IDs equivalentes en espejos y probar en dispositivo físico. El reproductor sigue siendo el nativo de Kino.

## Delta vigente 0.6.2

24 módulos internos. NASA es fuente independiente con seis documentales y un solo host adicional, images-assets.nasa.gov. No se amplía hOfficial de Blender. Búsqueda y resolución locales desde snapshot generado, sin API/identidad/telemetría en runtime. Datos de escenas de 0.6.1 siguen declarativos. No hay paridad Xuper ni decodificador propio. Pruebas vigentes: TEST-REPORT.md; detalles de uso/derechos/límites: UPDATE-0.6.2.md. Para rollback usar backup/retrokino-hydra-0.6.1.kinoplugin.
