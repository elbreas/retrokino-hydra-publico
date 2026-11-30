# Dependencias, licencias y procedencia

| Elemento | Uso | Versión / licencia / estado |
| --- | --- | --- |
| Código Hydra 0.2.0 | Base funcional preservada | Original del proyecto, SHA en backup/SHA256.json |
| Código Hydra 0.5.1 | Runtime y herramientas propias | Privado, `UNLICENSED`; no se otorgan derechos sobre terceros |
| REA | Auditoría estática externa de desarrollo | 6.10.1, MIT; paquete publicado instalado aisladamente, lockfile/licencia en evidence/rea/; no se incluye runtime de REA |
| Node.js | Compilar y ejecutar pruebas de desarrollo | Ejecutado con 24.22.3; ninguna dependencia npm añadida |
| Python | Empaquetado, auditoría y pruebas | Solo biblioteca estándar; Python 3.9+ |
| SDK oficial de Kino | Validador/sandbox de desarrollo externo | Commit fijado en evidence/upstream-pins.json; no se incluye en el paquete instalable |
| Documentación de Kino | Referencia de contrato | Repositorio/commit fijados; copia de su LICENSE en evidence/official-LICENSE |
| Icono original | Identidad visual preservada | Mismos bytes; derechos/procedencia del proyecto original, sin nueva licencia atribuida |
| Xuper/YojaTV y cinco plugins secundarios | Investigación estática | No copiados, ejecutados ni incluidos en Hydra; licencias individuales no se presuponen |
| Torcino/libtorrent4j/FFmpeg | Investigación | No son dependencias del runtime; no se instaló APK ni se descargó un torrent |

## Contenido multimedia

No se empaquetan videos, música, subtítulos de terceros ni fotografías de actores. Los enlaces de Blender apuntan a publicaciones del titular y las obras abiertas conservan su procedencia; consulta las condiciones de cada obra antes de redistribuir archivos. Las etiquetas `licence: Unknown` de algunos registros PeerTube se conservan en evidencia: no se transforman en una licencia confirmada por inventarla.

Referencias de autoría: Blender Foundation/Blender Studio y los equipos de cada película; las fichas originales conservan sus directores. Fuentes: https://studio.blender.org/films/ y https://studio.blender.org/remixing/ . Caminandes 1 se distribuye en Commons con atribución a Pablo Vazquez, Beorn Leonard, Francesco Siddi y música/sonido de Jan Morgenstern; la ficha indica CC BY 3.0: https://commons.wikimedia.org/wiki/File:Caminandes-_Llama_Drama_-_Short_Movie.ogv .

Los catálogos JSON deben incluir `license` y `sourceUrl` por obra o por serie. Esos campos son declaraciones del proveedor, no una certificación de derechos realizada por Hydra. Quien configura un canal necesita autorización de retransmisión o una fuente oficial para su uso. CineInfo aporta metadatos, no derechos de reproducción ni acceso a una película.

## Vulnerabilidades y revisión de suministro

No existe árbol de dependencias npm de producción que pasar por `npm audit`; no se presenta una ejecución inexistente de esa herramienta. Se revisaron permisos, código propio, imports y paquetes mediante pruebas y Preflight. El SDK, Node, Kino y Android tienen sus propios ciclos de seguridad; no se certificaron todos sus componentes. Las dependencias nativas estudiadas para Torcino no se incorporaron sin evaluar mantenimiento y licencias de cada build de FFmpeg.
