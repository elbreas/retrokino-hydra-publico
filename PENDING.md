# Funciones pendientes y límites

| Función | Estado | Qué falta / alternativa actual |
| --- | --- | --- |
| Paridad funcional amplia con Xuper/YojaTV | Pendiente de validación/desarrollo | Nuevos conectores autorizados, colecciones, navegación avanzada; mapa en RESEARCH.md |
| Catálogos comerciales privados | Bloqueada por falta de acceso autorizado | No se reutilizan tokens, cuentas ni infraestructura ajena |
| Jellyfin/Plex/Emby autenticados y LAN | Pendiente | Modelo de credenciales y pruebas del servidor; hoy solo enlaces públicos HTTPS autorizados |
| Importación de listas M3U y programación XMLTV | Pendiente | Parser, permiso y correspondencia EPG; hoy canales HLS individuales/JSON |
| Deportes oficiales integrados | Pendiente | Proveedor legítimo concreto y validación; categoría no se rellena ficticiamente |
| Trailers y recomendaciones | Pendiente | Fuente autorizada, exactitud de ids y navegación de reproducción |
| Información por escena tipo X-Ray | Bloqueada por ausencia de datos verificables | Se muestra reparto general, nunca actores presentes por minuto |
| HDR10+/Dolby Vision y capacidad real del decodificador | Pendiente de validación | La API 9 expone estadísticas parciales; no se infiere del nombre |
| SDH/forzados, edición/sincronización de SRT/VTT | Pendiente | Metadatos, validación temporal y controles nativos; hoy asociación por id/episodio/edición |
| Selección automática de pista integrada | Pendiente de validación | Se ordenan las pistas externas; el reproductor selecciona las internas |
| Firma de autor y tienda privada | Pendiente | Repositorio/clave del propietario; hoy paquete manual local |
| URLs firmadas con tokens / redirecciones personales | Descartada en perfil base con justificación | No se relaja la admisión de datos sensibles; diseñar un conector autenticado separado |
| Registro exportado en dispositivo | Bloqueada por alcance API 9 elegido | Diagnóstico local; evaluar files/API 21 en una versión posterior |
| Torcino | Experimental, fuera del paquete | Resolver externo API 11, consentimiento y auditoría de IPC/recursos en dispositivo |
| Resolutor propio | Descartado para esta entrega | Complejidad nativa, mantenimiento y consumo sin necesidad demostrada |
| Estabilidad 1.0 | Pendiente de validación | Completar DEVICE-TESTS.md; reproducir realmente, mantener reproducción prolongada y medir recursos |

Estas pendientes no están implementadas mediante stubs que anuncien éxito. Las categorías vacías se omiten y las consultas fallidas conservan la navegación local.
