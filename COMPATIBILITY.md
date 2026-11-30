# Compatibilidad

| Evidencia | Resultado / alcance |
| --- | --- |
| Plataforma declarada por el usuario | KinoTV 0.9.93 build 1309; móvil y Android TV como objetivos |
| APK realmente adjunta | 0.9.93 build 1302, paquete `com.arkiv.player.light`, ARM64-v8a |
| Android mínimo de esa APK | API 24 / Android 7.0, leído de AndroidManifest binario |
| API del plugin | 9; justificada por `panel`, eventos de reproducción y metadatos por título |
| Mínimo documentado para API 9 | Kino 0.9.55 |
| Mínimo documentado para importar `.kinoplugin` | Kino 0.9.74 |
| SDK fijado | Commit en `evidence/upstream-pins.json`; validador y sandbox ejecutados |
| Prueba física | Pendiente: no hay ADB ni dispositivo/emulador Android conectado en este entorno |

Se analizó la APK sin modificarla ni instalarla. Sus servicios exportados no se consideran vulnerables solo por estar exportados. El inventario estático no sustituye un análisis de permisos de cada llamada Binder.

## Funciones usadas y alternativas

- `details`: API 8; sigue disponible. `panel` eleva el mínimo a 9 y no se exige para obtener una URL de reproducción.
- `kino.storage`, `kino.config`, `kino.fetch`, `kino.sleep`: empleados conforme al contrato. No existen setters de configuración en el plugin; las preferencias las guarda el formulario de Kino.
- `kino.meta`: se comprueba su existencia. Consulta por título únicamente cuando `kino.meta.byTitle === true`; si falta, continúan la ficha local y la reproducción.
- `media`: información técnica declarada por proveedor; no acredita que el dispositivo decodifique el archivo. La pestaña Técnica usa `context.stats` cuando existe.
- Audio/SRT/VTT: forma de Stream validada; decodificación, selección nativa y sincronización pendientes de prueba física.
- UI: sección, categorías y panel nativos. Foco, tamaño y desplazamiento quedan a cargo de Kino; no se ha medido una experiencia real de mando.
- No se declaran `screen`/library API 14, `pluginStore` API 15, protocolo API 20 ni files API 21. Las funciones adicionales que exigirían esos permisos se documentan como pendientes.
- Exportar un diagnóstico a un archivo desde el dispositivo exigiría una solución nativa/permiso adicional; se ofrece diagnóstico local sin inventar soporte de archivo en API 9.
- El formato instalado tiene exactamente manifiesto, entry, icono y `kino-export.json`; el source ZIP lleva la documentación y no se importa como plugin.

## Límites verificados

Manifiesto <=16 KiB, entry <=1 MiB, icono <=128 KiB, paquete <=8 MiB. Doce ajustes con valor; listas de hasta cuatro campos. Panel con tres pestañas y contenido acotado. Sin imports en el entry, sin globales exclusivos de Node/navegador en runtime. El SDK es V8 adaptado: no reproduce los límites reales de memoria/pila ni certifica QuickJS en esa APK.

La revisión 0.5.1 conserva API 9. Los presupuestos son propios para `kino.fetch`: timeout nativo reducido a 1–3000 ms y cuotas de admisión. No añade un argumento timeout inexistente a `kino.meta` ni promete cancelar segmentos del reproductor. Las series de catálogo deben aportar 1–300 episodios (máximo 500 total); no se aceptan episodios huérfanos. No cambia la forma instalable ni los permisos.
