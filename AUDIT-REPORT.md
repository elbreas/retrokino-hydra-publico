# Auditoría de Hydra 0.5.1 alpha

Fecha: 30-11-2026. Base: fuente funcional 0.5.0, respaldada antes de editar. Se mantuvo `retrokino-hydra`, API 9, catálogo y referencias. Se contrastó con la evidencia REA de Xuper/YojaTV y cinco referencias secundarias; se reimplementaron criterios propios, sin copiar conectores, credenciales o evaluadores de código remoto.

## Método y alcance

REA 6.10.1 analizó nuestra entrada instalable y manifiesto antes/después; diez consultas de llamadores sobre funciones exactas corroboran su estructura estática. Se inspeccionaron los 18 módulos y se crearon regresiones dirigidas. Trece casos seleccionados fallaron realmente contra 0.5.0 y pasan en 0.5.1. El detalle de cobertura, hashes, comandos y Evidence IDs está en REA-AUDIT.md y evidence/rea/.

## Hallazgos corregidos

| Problema confirmado | Cambio | Evidencia reproducible |
| --- | --- | --- |
| `Promise.all` del pool propagaba un fallo dejando otros trabajadores vivos/programando tareas | Detener asignaciones y drenar iniciados antes de rechazar | Regresión de pool con promesa controlada |
| Consumidores single-flight compartían el objeto cargado | Snapshots independientes por consumidor | Regresión de mutación cruzada |
| Un reemplazo demasiado grande o TTL cero dejaba un valor anterior | Eliminar entrada anterior antes de decidir admisión | Dos regresiones de reemplazo |
| Fusión no acumulaba IDs y podía absorber un conflicto posterior | Identidad acumulada y conjuntos de candidatos | Regresión IMDb → TMDB 1 → TMDB 2 |
| Una entrada sin ID elegía entre obras de igual título/año | Procesar identificadas primero; ambigüedad separada | Regresión de tres obras/candidatos |
| ID repetido podía unir años incompatibles | Año conocido como restricción de grupo independiente de la tarjeta primaria | Regresión de remake y caso de año primario ausente |
| CineInfo aceptaba IDs distintos si el título local ya tenía ID | Rechazar conflicto de IDs y año conocido | Regresión de respuesta TMDB equivocada y año diferente |
| Un episodio podía consultarse a Kino como película | Ficha local para episodio hasta disponer de contrato apropiado | Regresión que exige cero consultas de ese tipo |
| Respuesta antigua podía afectar salud después de cambiar ajustes/desactivar/restablecer | Comprobar configuración y generación antes de aceptar resultado/error | Regresiones con respuestas diferidas y reset |
| Agotar presupuesto local podía penalizar proveedor y bloquear recuperación | Códigos locales diferenciados y liberación de sonda sin strike | Regresión de half-open |
| HEAD examinaba sólo primeras tres copias | Tandas acotadas hasta primera tanda con éxito, dentro del presupuesto | Regresión con cuarta copia válida |
| Episodio sin serie o serie sin episodios podía anunciarse | Rechazo estructural y categorías principales por tipo | Pruebas de catálogo y etiquetas contradictorias |

## Protección y recursos añadidos

Presupuesto explícito por operación: hasta 12 intentos `kino.fetch`, ventana de admisión 12 s (15 s al resolver), timeout nativo 1–3000 ms ajustado al tiempo restante y como máximo un retry. Cola global hasta 32, concurrencia global 1–3 y por host hasta dos. Se verifican cola llena, espera vencida, slots liberados y ausencia de retry al revocar la configuración. Los contadores del panel no almacenan hosts ni URLs.

La ventana no garantiza retorno duro: se espera trabajo ya iniciado y el timeout depende del puente. No se usa una carrera de promesas para fingir cancelación. `kino.meta`, imágenes, segmentos HLS y decodificador pertenecen al host y quedan fuera del contador HTTP. Una llamada a metadatos tiene revisión de presupuesto antes/después, sin inventar un argumento de timeout.

## Lo que no se trasladó

Telegram obligatorio, reporte remoto/identificadores, aporte de sesiones, hosts `any`, HTTP permisivo, validación optimista de errores y `new Function` con respuestas externas. No se añadió Torcino, navegador, actualización silenciosa ni código de proveedores comunitarios. La ausencia de rutas propias de telemetría no audita la aplicación anfitriona.

## Límites pendientes

Build 1309 y dispositivos móvil/TV sin probar físicamente; APK histórica disponible build 1302. DNS/rebinding, permisos efectivos, redirecciones/segmentos del reproductor, codec/HDR, sincronización de pistas y rendimiento Android pendientes. La disponibilidad de Caminandes 1 sigue sin confirmación nueva: no se repitió la red pública en esta sesión. Firma de autor, tienda privada, nuevos conectores autorizados y paridad amplia siguen pendientes. No se certifica seguridad total ni versión 1.0.
