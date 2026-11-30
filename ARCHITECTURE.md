# Arquitectura

La aplicación carga un solo archivo JavaScript. Los módulos fuente se ordenan por dependencias y se unen sin minificación con `scripts/build.mjs`. Este compilador admite únicamente imports relativos de nombres, sin alias, reexports encadenados, imports dinámicos ni ciclos. `--check` exige igualdad byte a byte entre fuentes y entry publicado. No se descarga código.

| Módulo | Responsabilidad implementada |
| --- | --- |
| `util.js` | Texto acotado, normalización Unicode, ids, claves locales y pool |
| `catalog.js` | Catálogo original y referencias de episodios |
| `settings.js` | Lectura, validación, fuentes manuales y orígenes explícitos |
| `shield.js` | Admisión HTTPS/DNS, allowlist, formatos y validación estructural |
| `core.js` | Inicio de invocación e invalidación cuando cambian ajustes |
| `network.js` | Semaphore global, timeout nativo, peticiones manuales y retry acotado |
| `health.js` | Estados, circuit breaker, prueba gradual y cuarentena |
| `cache.js` | LRU, TTL, single-flight y pequeños estados persistentes |
| `connectors.js` | Blender local, fuentes manuales y catálogo autorizado remoto |
| `fusion.js` | Recogida simultánea, búsqueda y deduplicación |
| `resolver.js` | Copias HTTPS/HLS, consultas opcionales Blender y recuperación |
| `vision.js` | Metadatos técnicos de fuente y estadísticas nativas |
| `tracks.js` | Audio y subtítulos con asociación y preferencias |
| `cineinfo.js` | Enriquecimiento optativo, validación y saneamiento |
| `content.js` | Categorías reales, tarjetas, paginación y alternativas fusionadas |
| `ui.js` | Panel CineInfo/técnica/fuentes adaptado por Kino |
| `diagnostics.js` | Errores locales sanitizados y estado de recursos |
| `plugin.js` | Únicos puntos de entrada públicos |

HYDRA AUDIO y SUBS comparten `tracks.js`, pues ambos necesitan el mismo contrato de asociación. HYDRA UPDATER reside en herramientas de publicación (`package.py`, Preflight y rollback), no en un descargador dentro del plugin. Se evita duplicar decisiones de URL, formato y concurrencia.

## Límites y propiedad de recursos

- Dos solicitudes simultáneas por defecto; ajuste de 1 a 3, por debajo del máximo nativo de 6.
- Dos operaciones activas por host (una con límite global 1), hasta 32 en cola. La cola busca otro host admisible sin bloquearlo detrás de un host ocupado; libera sus contadores antes de resolver/rechazar al consumidor.
- `hBegin` crea y pasa un presupuesto explícito: 12 intentos HTTP y ventana de admisión de 12 s, 15 s para `resolve`. Cada intento/retry consume una unidad; el timeout nativo se reduce al tiempo restante. Presupuesto por invocación, transporte/cuotas globales al sandbox.
- Timeout nativo de hasta 3000 ms por solicitud; un retry como máximo para fallo de red/timeout/5xx, espera de 200 ms con fórmula exponencial acotada. 403, 404 y 429 no se reintentan en esa llamada.
- `search` consulta como máximo el catálogo configurado; la navegación local no pide metadatos por título. No hay un fetch por cada tarjeta.
- Caché de 262144 bytes serializados, hasta 40 entradas; una entrada no ocupa más del 75% del presupuesto. TTL configurable: 0/5/15/60 minutos. El exceso se sirve sin retener. Este presupuesto no es una medición de RAM total.
- Hasta 300 títulos y 500 episodios en el catálogo remoto; fuentes manuales mantienen el límite de 20+20. Página de 12, nueve copias como máximo, 12 pistas externas.
- Límite previo a JSON: 262144 caracteres / 524288 bytes. API 9 recibe el cuerpo después del límite nativo de descarga de 5 MB: no hay streaming de JSON ni `maxBytes` de API 14. Dos respuestas pueden coexistir; no se asegura que solo se descarguen 512 KB.
- La caché multimedia no guarda videos. Los registros (40 entradas) y el breaker se guardan en `kino.storage`; URLs, títulos, búsquedas y pistas no se persisten allí.

Con caché desactivada tampoco se retienen los vínculos entre fuentes fusionadas: la referencia primaria sigue resolviendo y conserva las alternativas de su propio proveedor, pero las alternativas de otros conectores pueden perderse entre búsqueda y reproducción. Es una limitación explícita del modo sin retención, no se oculta una caché para mantenerlas.

La cancelación pertenece al host Kino, que descarta el sandbox. No se usan temporizadores de navegador, AbortController ni carreras de promesas que dejen peticiones huérfanas. No se afirma cancelar segmentos del reproductor desde JavaScript.

La ventana de admisión no garantiza un plazo duro de retorno: las entradas en cola se revisan al liberarse un slot; el puente aplica el timeout y el pool espera los trabajos iniciados. `kino.meta` usa el plazo del host, sin un timeout propio añadido por Hydra; se verifica presupuesto antes/después. La cuota HTTP no cuenta solicitudes internas del reproductor, imágenes o metadatos de Kino. La coalescencia comparte trabajo/presupuesto del primer solicitante, sin alargar su vida por cada consumidor.

Al fallar un trabajador, `hPool` detiene asignaciones nuevas y espera los ya iniciados. Un conector verifica configuración y generación de estado antes de aceptar resultados o registrar salud. Cambiar ajustes impide nuevos intentos del presupuesto antiguo; no se afirma abortar físicamente una petición ya enviada.

La fusión procesa primero elementos identificados y mantiene candidatos, IDs acumulados y año conocido. La ambigüedad se conserva separada. Mantiene primera referencia/orden y no muta entradas: puede mostrar dos tarjetas antes que asociar obras equivocadas.

## Contrato de extensión

Para añadir un proveedor: implementar un conector en código fuente revisable, declarar sus dominios, normalizar al modelo existente, aportar licencia/origen, ejecutar fallos simulados y pruebas reales, y actualizar el inventario. El JSON configura datos; no registra código ejecutable ni evade la revisión del conector.
