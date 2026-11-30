> Antecedente conservado. Versión vigente 0.6.2: README.md, UPDATE-0.6.2.md y TEST-REPORT.md.

> Antecedente 0.6.0. Cambios y resultados vigentes de 0.6.1: ver UPDATE-0.6.1.md y TEST-REPORT.md.

# Arquitectura de Thousand Sunny

21 módulos ES internos se concatenan en plugin.js mediante scripts/build.mjs. El instalable único contiene manifiesto, entry, icono y metadatos de exportación. No carga JavaScript remoto ni módulos de terceros.

| Responsabilidad Hydra | Implementación |
| --- | --- |
| CORE | core.js, util.js, plugin.js: inicio por invocación, huella de ajustes, presupuestos, frontera de exports |
| SHIELD | shield.js: admisión HTTPS, hosts explícitos, estructura JSON, exclusión de credenciales/protocolos privados, formatos |
| FUSION | fusion.js, connectors.js, catalog-json.js: carga aislada, ranking, deduplicación conservadora, catálogo autorizado |
| HEALTH | health.js: circuito persistente acotado, cuarentena, prueba de recuperación única, señales de playback separadas |
| RESOLVER | resolver.js: fuentes declaradas, calidad, caducidad, refresco, HEAD opcional y alternativas por ref |
| VISION | vision.js: datos declarados por proveedor y datos del reproductor; no inferir HDR/códec desde nombres |
| AUDIO / SUBS | tracks.js: validación de pistas y correspondencia de edición/episodio, prioridad por idioma |
| CINEINFO | cineinfo.js: datos locales y consulta opcional a mecanismo TMDB de Kino; identidad/año comprobados |
| CONTENT | catalog.js, artwork.js, content.js: obras oficiales, snapshot de medios e imágenes, categorías disponibles |
| CACHE | cache.js: LRU temporal, single-flight, copias defensivas e invalidación por configuración |
| UI | screen.js, ui.js, library.js: pantalla JSON, panel nativo y favoritos/recientes locales |
| DIAGNOSTICS | diagnostics.js: códigos locales y contadores; sin URLs, tokens, títulos ni identificadores de usuario |
| UPDATER | scripts/package.py y hashes: instalación manual reproducible; sin actualización automática |

## Flujos y límites

`screen()` devuelve un esqueleto o renderiza un modelo ya acotado; el evento reservado `open` carga los datos. Los eventos invocan el núcleo y guardan un modelo de presentación, sin streams ni catálogos completos en estado de pantalla. `detail` abre una ruta; Back usa pop/cierre de Kino. `go.play` delega reproducción/episodios al host. Las tarjetas poseen claves distintas por carrusel para permitir que una obra aparezca en favoritos y recientes.

Páginas de 12, carruseles de 6–8, texto y URLs de imagen limitados, modelo de presentación objetivo ≤50000 bytes. En las 76 comprobaciones SDK se midieron hasta 156 nodos y 6473 bytes de estado frente a límites oficiales 600 nodos, profundidad 10 y 65536 bytes. Una prueba sintética adicional tensiona el estado con metadatos largos. No demuestra FPS ni foco nativo.

Transporte: 1–3 solicitudes simultáneas globales (2 por defecto), máximo 2 por host, cola 32; cada intento consume presupuesto. Catálogo 12 s, resolver 15 s, cada petición ≤3 s, máximo 12 intentos por operación. Un reintento máximo para network/timeout/500 con espera de 200 ms; 403/404/410/429 no se reintentan automáticamente. La cancelación de transporte pertenece al timeout nativo, no a Promise.race.

JSON ≤524288 bytes nativos y ≤262144 caracteres; se rechaza `truncated`. LRU: 262144 bytes contabilizados y 40 entradas; la contabilidad no equivale al RSS real del proceso. TTL 0/5/15/60 min. Catálogo máximo 300 obras, colección fusionada máxima 400, máximo 9 referencias/candidatos de reproducción.

Las copias `copy:<ref>:<huella>` se vuelven a resolver y se exige la huella exacta: no hay sustitución silenciosa por índice. Cada alternativa trae sus propias pistas. La salud de playback no abre el circuito de red y el éxito de red no borra fallos de reproducción.

El estado persistente contiene códigos de salud, hasta 40 registros, hasta 80 IDs favoritos y 24 IDs recientes. Preferencias y URLs que configura el usuario permanecen en ajustes de Kino. No se añade permiso de biblioteca global ni sincronización por usuario.

## Delta vigente 0.6.1

Módulo nuevo context.js y campo backup de authorizedHosts: - Hasta dos espejos autorizados del mismo catálogo JSON. En «Servidores autorizados» se indica el origen y opcionalmente su URL de respaldo. Si falla el catálogo principal con error recuperable, se consulta el espejo en orden, dentro del mismo presupuesto. No hay solicitudes adicionales si el principal funciona.
- Los IDs mantienen el namespace del catálogo principal. Los espejos deben representar las mismas obras, IDs, montajes y episodios. No son proveedores independientes ni equivalen a integrar sitios de Xuper.
- Las redirecciones/infracciones de seguridad interrumpen el flujo y mantienen la cuarentena; no se usa otro origen para eludirla. Solo se aceptan espejos HTTPS del origen configurado, máximo dos. Comparten la salud del conector catalog; salud individual por espejo queda pendiente.
- Créditos propios de reparto, personajes, canciones y artistas aportados por un catálogo autorizado mediante `cineInfo`. Se informa procedencia y que no hay verificación independiente.
- Intervalos temporales opcionales, con contentId, edición exacta y temporada/episodio cuando corresponde. La posición procede de `positionMs` de Kino al abrir/actualizar el panel. Intervalos [startMs,endMs), hasta 100; IDs de personas/canciones tienen que existir en los créditos. Sin edición exacta solo se admiten créditos generales.
- El panel lee caché local, no descarga información ni envía progreso. No reconoce rostros/música ni consulta actores por minuto en TMDB. No hay datos por escena de películas reales incluidos: el ejemplo se etiqueta ficticio y debe sustituirse por créditos y tiempos documentados.


## Delta vigente 0.6.2

24 módulos internos. NASA es fuente independiente con seis documentales y un solo host adicional, images-assets.nasa.gov. No se amplía hOfficial de Blender. Búsqueda y resolución locales desde snapshot generado, sin API/identidad/telemetría en runtime. Datos de escenas de 0.6.1 siguen declarativos. No hay paridad Xuper ni decodificador propio. Pruebas vigentes: TEST-REPORT.md; detalles de uso/derechos/límites: UPDATE-0.6.2.md. Para rollback usar backup/retrokino-hydra-0.6.1.kinoplugin.
