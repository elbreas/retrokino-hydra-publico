> Antecedente conservado. Versión vigente 0.6.2: README.md, UPDATE-0.6.2.md y TEST-REPORT.md.

> Antecedente 0.6.0. Cambios y resultados vigentes de 0.6.1: ver UPDATE-0.6.1.md y TEST-REPORT.md.

# Investigación de referencias - Operación ONE PIECE

## Método y alcance

Se inspeccionaron manifiestos, exports, límites, organización de funciones y patrones de caché/red/resolución de los siete `.kinoplugin` aportados. Sus hashes internos se recalcularon: 7/7 coinciden. Se consultaron el contrato y SDK oficiales fijados por commit en la entrega 0.5.0. Los paquetes de terceros no se ejecutaron y no se contactaron sus backends privados. Un patrón de texto es un indicio estático, no evidencia de que un servidor siga funcionando.

La implementación de Hydra es independiente: no se trasladaron código propietario, credenciales, protocolos de autenticación ajenos ni dependencias de servicios privados. Que una exportación contenga JavaScript legible o una firma no concede una licencia para copiarlo.

| Referencia | Versión / API / líneas JS | Patrón observado | Aplicación independiente en Hydra |
| --- | --- | --- | --- |
| Xuper, central | 3.1.17 / 30 / 13175 | Catálogo/pantallas, funciones con presupuestos de tiempo y retry, varios caminos VOD/live y preparación | Conectores aislados, presupuesto de concurrencia, separación catálogo/resolver y estados; pantalla, fichas y carruseles propios implementados en 0.6.0; paridad completa sigue pendiente |
| YojaTV, principal | 8.0.1 / 11 / 4493 | Cachés por fuente, presupuesto de fetch, fuentes paralelas, grupos, metadatos y panel | Single-flight/LRU, búsqueda multifuente y panel local sin su sistema de reportes. Su disponibilidad operativa no fue probada |
| GnulaHD | 8.2.1 / 20 / 1767 | Caché de metadatos/datos, búsquedas y ordenación mediante helper; manifiesto consume un proveedor | Cache/información desacopladas; no se importa el helper ni se amplían permisos de browser |
| Pelispanda | 1.0.2 / 6 / 486 | Cinco exports de catálogo/reproducción y estructura reducida | Interfaz pública pequeña y menos complejidad de runtime |
| CineHD PLUS | 0.5.14 / 30 / 1702 | Caché de metadatos, términos alternativos de búsqueda y resolución mediante helper | Reutilización de consultas y títulos alternativos; resolutor propio HTTPS sin helper obligatorio |
| MovieZone | 0.3.10 / 6 / 1627 | Secciones/categorías, búsqueda y colecciones | Categorías reales y navegación consistente, sin anunciar catálogo inexistente |
| Kino Resolver | 0.0.42 / 20 / 2661 | Resolución/normalización/ranking publicados como protocolo entre plugins | Frontera clara del resolver y validación central; sin consumir su puerta ni extraer credenciales |

Los manifiestos de Xuper y YojaTV incluyen permisos/campos más amplios que Hydra (por ejemplo identidad/jobs/telemetry o browser). Esas diferencias justifican revisar la exposición, no declarar malware ni atribuir una finalidad a cada servidor sin análisis dinámico. No se usan puntuaciones subjetivas de privacidad.

## Movie+ / Xuper MoviePlus

El ZIP actualizado aporta un prototipo propio `MoviePlus Privacy`, documentación y video; no aporta un export original separado llamado «Xuper MoviePlus». Se revisa como antecedente del proyecto, sin fingir una auditoría completa de un binario que no está identificado. La paridad de su catálogo privado exige fuentes autorizadas propias y no se obtiene eliminando autenticación ajena.

## TorrentClaw, Torcino, Stremio y Torrentio

Se localizaron las referencias concretas de Kino en su índice oficial y se clonaron `torcino/kino-plugin-torrentclaw` y `torcino/torcino`. El primero declara API 11 y delega a `com.kino.torcino`; el catálogo y el motor son responsabilidades distintas. Torcino contiene Kotlin/JVM, libtorrent4j, un servicio Android y un servidor loopback; detalles en TORRENT-RESEARCH.md.

Stremio ofrece contratos separados de catálogo, metadatos y streams; es una referencia útil para evitar mezclar datos descriptivos con disponibilidad de reproducción. Torrentio separa su addon del proceso de scraping y devuelve streams por ids: patrón de frontera de proveedor, sin incorporar esos proveedores ni asumir sus derechos de contenido.

Fuentes primarias: https://github.com/Stremio/stremio-addon-sdk ; https://github.com/TheBeastLT/torrentio-scraper ; https://github.com/torcino/kino-plugin-torrentclaw ; https://github.com/torcino/torcino . Los commits realmente clonados están en `evidence/upstream-pins.json`; no se asigna un commit inventado a los proyectos consultados solo por web.

## Lista oficial de bloqueos

Se leyó `community-blocklist.json` del repositorio oficial, revisión declarada 2026-11-13. Copia en `baseline-evidence-0.5.0/official-community-blocklist.json`. Contiene ocho entradas, con motivos codificados, no explicaciones forenses individuales:

| Repositorio | Motivo publicado |
| --- | --- |
| YxhelZvl/plugin-harrypotter | rules |
| xuper-plugin/mubis | broken |
| xuper-plugin/mubis-x | broken |
| xuper-plugin/kino-plugin-nauta | broken |
| baskettv23/Gnula | broken |
| Susejing/Tubekino | broken |
| xuper-plugin/kino-plugin-adultvideo | rules |
| xuper-plugin/kino-plugin-multicine | author_request |

Son repositorios concretos. La lista no establece que todos los productos llamados Xuper estén bloqueados, ni que `broken` signifique malware. Los overrides de clasificación para adultos son otra sección y no se cuentan como bloqueos. Hydra evita repetir problemas mediante funcionamiento comprobable, permisos explícitos y mantenimiento; no intenta eludir la lista.

## Herramienta REA: actualización 0.5.1

El primer intento histórico contra el checkout falló por falta de runtime compilado. Posteriormente se instaló aisladamente la distribución publicada `rea-agents@6.10.1` y se ejecutó REA sobre los siete plugins aportados: sus evidencias se entregaron en Hydra_REA_Analisis_y_Evidencias.zip. La revisión 0.5.1 analiza además nuestro entry antes/después y aplica correcciones propias con pruebas, ver REA-AUDIT.md. No se ejecutaron plugins completos ni backends de terceros. Los tres informes de referencias se conservan en baseline-evidence-0.5.1/rea/reference-reports/.

La investigación de sitios, APK y lista de bloqueos anterior sigue siendo histórica; esta sesión no la presenta como una consulta de red nueva.

## Aplicación en Thousand Sunny 0.6.0

Xuper sigue siendo la referencia central: trasladamos responsabilidades de inicio/carruseles/ficha/fuentes a una pantalla original del contrato de Kino, sin sus endpoints privados. YojaTV aporta la separación de proveedores, datos y pistas; preservamos la deduplicación más conservadora de Hydra ante remakes y datos ambiguos. No se repitió el análisis de aquellos binarios ni se afirma que funcionen actualmente. Los informes REA de referencias permanecen en los antecedentes.

En esta iteración se consultó el contrato oficial de pantallas/manifest/enhancements y API de Blender, y se contrastó con el SDK fijado. API 19 habilita una barra única sin elevar a 30 ni adoptar permisos globales. El snapshot usa URLs de fileUrl/thumbnailPath/previewPath, distingue identificador de video y archivo y retiene la incertidumbre de año/licencia. Las imágenes son fotogramas oficiales, no posters cinematográficos fabricados. Red medida y limitaciones en TEST-REPORT.md.
