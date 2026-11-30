# Pruebas de 0.6.2 alpha

| Ejecución real | Resultado |
| --- | --- |
| Node unitarias/integración/regresión/seguridad | 165/165, cero fallos/omitidas |
| Python Preflight/manifiesto/paquete | 32/32 |
| SDK clásico con seis resolves NASA nuevos | 34, cero descartes |
| SDK pantalla móvil/TV y flujo NASA | 94, cero descartes |
| SDK panel contextual con datos sintéticos | 4, cero descartes |
| Validador oficial del manifiesto | Aceptado; API 19 |
| Empaquetado | Dos ejecuciones idénticas, ver release-checks.json |

Las 12 pruebas nuevas verifican admisión host/ruta/obra, upgrade HTTPS acotado, límites/rendiciones, ausencia de calidad inferida, subtítulos und/off, búsqueda, carrusel, copias exactas, diagnóstico del plugin compilado e independencia de Blender. Un test inicial comparaba estados de dos instancias distintas (módulos fuente vs bundle): se corrigió para consultar el panel del mismo plugin compilado. No era un fallo confirmado de diagnóstico nativo.

Se ajustaron expectativas históricas de recuentos/hosts al nuevo contenido. Máximo medido en las pantallas fixture: 210 nodos y 9522 bytes de estado; límites 600 y 65536. Es validación V8/JSON, no Flutter, D-pad, FPS ni decodificación. El snapshot no provoca fetch JSON durante navegación/búsqueda/resolución por defecto; imágenes y reproducción son conexiones reales del host cuando se usan.

## Red nueva NASA

Dos consultas de búsqueda y seis manifests oficiales retenidos se usaron para generar seis entradas seleccionadas (sin trailers). Después se ejecutaron 19 GET HTTPS con lectura hasta 1024 bytes: **19/19 2xx**. Seis medios devolvieron 206, Content-Type video/mp4 y firma ftyp; seis imágenes devolvieron JPEG; siete subtítulos respondieron como VTT u octet-stream. La disponibilidad de un SRT no demuestra codificación/sincronía ni idioma.

Solo se probó un archivo de reproducción por obra. No se descargaron videos completos ni se probaron todos los renditions, sonido, traducciones, codecs/HDR o velocidad sostenida. No se probaron estos enlaces desde Kino/Chile. Los scripts de red son herramientas opt-in de desarrollo; los datos históricos Blender/Caminandes no se suman como resultados actuales.

## Estática y pendientes

REA sobre el entry/manifiesto exactos actuales: ver REA-AUDIT.md y evidence/rea. No es auditoría semántica total ni certificación. SDK oficial restaurado de kino-plugin-archive commit 2067cd3ca3c28a2fc6a822eb83084de150ccd946; el pin SDK histórico no se pudo recuperar de ese repositorio y no se atribuye la ejecución a él.

Pendientes físicos: importación de 0.6.2 en 0.9.93 (1309), mando y Back, reproducción prolongada, idiomas/subtítulos, persistencia/rollback, RAM/temperatura y fallos de red reales. Proveedores de Xuper/YojaTV siguen sin integrar. Paquete sin firma de autor: SHA-256 demuestra integridad comparada, no identidad.
