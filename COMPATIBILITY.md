> Antecedente conservado. Versión vigente 0.6.2: README.md, UPDATE-0.6.2.md y TEST-REPORT.md.

> Antecedente 0.6.0. Cambios y resultados vigentes de 0.6.1: ver UPDATE-0.6.1.md y TEST-REPORT.md.

# Compatibilidad

| Función / contrato | Estado |
| --- | --- |
| Objetivo KinoTV 0.9.93 (1309) móvil y TV | Pendiente de validación física de 0.6.0 |
| Perfil API 19 | Manifiesto y salidas verificados con SDK fijado; documentación desde Kino 0.9.81 |
| Pantallas básicas | API 14; se usa 19 por mergeWithKinoBar y Scaffold.onBack |
| kino.fetch.maxBytes / truncated | API 14; disponible en perfil 19, probado con fixtures |
| Fichas y rutas, menú, búsqueda, formularios nativos | Verificados como JSON en sandbox; render Flutter pendiente |
| home/browse/search/details/episodes/resolve/channels/panel | 28 comprobaciones SDK del perfil clásico; fallback conservado |
| Un .kinoplugin | ZIP con cuatro entradas; Preflight y metadatos/hash verificados |
| Preferencias y almacenamiento local | APIs de Kino; persistencia/reinicio real por probar |
| Subtítulos SRT/VTT, audio externo, HLS/MP4/WebM admitidos | Validación de contrato; soporte efectivo depende de decodificador/servidor |
| HDR10+/Dolby Vision/AV1/HEVC por dispositivo | No se garantiza; no hay detección nativa de capacidades implementada |
| TMDB de Kino opcional | No implica fuente de películas; sin credenciales propias compartidas |
| Comunicación con plugins y bibliotecas globales | No solicitadas ni implementadas |
| Pantallas/paneles/temas | Pantalla y panel propios; no tema global ni reemplazo del reproductor |
| Torcino/externalResolve/browser/jobs/identity | Ausentes en manifiesto y runtime |
| Tienda privada y firma de actualización | No implementadas; instalación manual |

No elevar API a 30 por imitar Xuper. API 19 tiene una necesidad concreta de interfaz. Para instalaciones antiguas se conserva el paquete 0.5.1 API 9 como rollback; no se afirma que acepte las nuevas pantallas. `enhancements` no se usa en este perfil.

Contrato y SDK: commits en evidence/upstream-pins.json. Fuentes oficiales: https://kinotvapp.github.io/kino-plugins/manifest/ , https://kinotvapp.github.io/kino-plugins/screens/ , https://kinotvapp.github.io/kino-plugins/kino-api/ . Sus textos fijados, junto al SDK externo, sustentan el mínimo; no sustituyen las pruebas del APK exacto.

## Delta vigente 0.6.1

Consultar UPDATE-0.6.1.md y TEST-REPORT.md. Proveedores externos aún pendientes; créditos/tiempos son declaraciones del catálogo, no identificación independiente. Mantener montajes e IDs equivalentes en espejos y probar en dispositivo físico. El reproductor sigue siendo el nativo de Kino.

## Delta vigente 0.6.2

24 módulos internos. NASA es fuente independiente con seis documentales y un solo host adicional, images-assets.nasa.gov. No se amplía hOfficial de Blender. Búsqueda y resolución locales desde snapshot generado, sin API/identidad/telemetría en runtime. Datos de escenas de 0.6.1 siguen declarativos. No hay paridad Xuper ni decodificador propio. Pruebas vigentes: TEST-REPORT.md; detalles de uso/derechos/límites: UPDATE-0.6.2.md. Para rollback usar backup/retrokino-hydra-0.6.1.kinoplugin.
