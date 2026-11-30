# Decisiones técnicas

Estados: Resuelta = criterio elegido; Implementada = existe y fue comprobado en el entorno indicado; Pendiente de validación = requiere evidencia adicional; Experimental = evaluada, sin compromiso de estabilidad; Bloqueada = falta una capacidad o un dato imprescindible; Descartada = no se adopta en esta entrega, con motivo.

| Definición | Estado | Resolución y evidencia |
| --- | --- | --- |
| API definitiva | Implementada / pendiente de validación física | API 9 por panel y metadatos por título; SDK acepta. Build 1309 aún no probada |
| Arquitectura interna | Implementada | 18 módulos fuente, un entry y un paquete; sin runtime externo |
| Distribución | Resuelta | Archivo manual privado; no se publica en tienda ni GitHub sin instrucción |
| Actualizaciones | Implementada parcialmente | Semver, hashes, Preflight, original respaldado y rollback manual. Firma pendiente de identidad/repositorio del propietario |
| Torcino | Experimental | No incorporado. Primero auditar IPC/recursos en dispositivo y consentimiento explícito; ver TORRENT-RESEARCH.md |
| Fuentes multimedia | Implementada / pendiente de expansión | Blender abierto, fuentes manuales y catálogo JSON autorizado; disponibilidad HTTP en evidencia separada |
| Metadatos | Implementada | `kino.meta` optativo; ids cuando existen o coincidencia de título/año; sin llaves embebidas |
| CineInfo | Implementada parcialmente | Datos generales y reparto verificable del proveedor; información por escena bloqueada sin datos |
| Audio | Implementada parcialmente | Preferencia por idioma declarado y asociación; pistas integradas requieren prueba nativa |
| Subtítulos | Implementada parcialmente | VTT/SRT por id/episodio/edición; sincronización/SDH/forzados pendientes |
| IPTV | Implementada parcialmente | HLS autorizado individual o por JSON. Importación M3U/XMLTV pendiente |
| Servidores personales | Resuelta para perfil base | Enlaces HTTPS públicos. Autenticación/LAN de Jellyfin/Plex/Emby pendientes de un conector específico |
| Android TV | Pendiente de validación | UI nativa y páginas de 12; no hay dispositivo conectado para medir foco, reproducción ni RAM |
| Caché | Implementada | 262144 bytes serializados en memoria, 40 entradas, TTL 0/5/15/60; sin caché de video |
| Concurrencia | Implementada | Dos peticiones por defecto, ajuste 1-3; ensayos de semaphore y recursos |
| Diagnóstico | Implementada parcialmente | Códigos/tiempos locales y saneados; archivo exportado en dispositivo bloqueado por alcance API 9 elegido |
| Seguridad | Implementada / validación nativa pendiente | Allowlist, validación, cuarentena y mínimo privilegio; DNS/reproductor pertenecen a Kino |
| Interfaz | Implementada parcialmente | Secciones/categorías y panel. `screen`/temas globales no se solicitan para evitar elevar API y permisos sin validación |
| Dependencias | Implementada | Cero paquetes npm runtime/build; SDK oficial solo como verificador de desarrollo fijado por commit |
| Recuperación | Implementada | Fallback local, breaker, restablecimiento manual y paquete original. Configuración no se exporta automáticamente |
| Identidad | Resuelta provisionalmente | Se conserva nombre/id/icono de RetroKino Hydra; XuperHydra/ONE PIECE sigue como identidad del proyecto |
| Licencia | Resuelta provisionalmente | Código privado `UNLICENSED`; sin conceder una licencia abierta sobre material de terceros |
| Pruebas reales | Pendiente de validación | HTTP público comprobado por separado; instalación y reproducción móvil/TV pendientes |
| Mantenimiento | Resuelta | Cambios de conectores mediante fuente revisada, pruebas, nuevo paquete y decisión manual de instalar |

No se solicitó una decisión sobre opciones reversibles de implementación. Elegir una clave de autor definitiva, publicar y probar en dispositivos propios queda fuera de esta ejecución local.

## Resoluciones 0.5.1 derivadas de REA

Implementadas y comprobadas con fixtures: cuota HTTP compartida, cola por host, descarte de generaciones antiguas, drenaje del pool, snapshots single-flight, grupos de identidad conservadores y recuperación por tandas. Se conserva API 9. Servir un catálogo anterior durante un refresh queda pendiente: no se anuncian enlaces caducados como confirmados para imitar una referencia.

Descartadas: telemetría/aporte de sesiones, evaluación de HTML externo, hosts `any` y validaciones que convierten 403/errores de política en éxito. No se copiaron conectores ajenos. REA 6.10.1 (MIT) es una herramienta externa de desarrollo, no dependencia de Hydra. Evidencia y límites en `REA-AUDIT.md`.
