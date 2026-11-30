# Pruebas de Hydra 0.5.1 alpha

Fecha: 30-11-2026. Pruebas ejecutadas sobre el código y el paquete entregados; evidencia histórica en baseline-evidence-0.5.0/ no se cuenta como aprobación nueva.

| Grupo ejecutado | Resultado | Alcance |
| --- | --- | --- |
| Regresión base antes de editar | 82/82 | Comportamiento existente bajo fixtures |
| Trece regresiones nuevas contra fuente original 0.5.0 | 13 fallan / 0 pasan | Reproduce los defectos seleccionados; no aprobación |
| Node final | 110/110, cero omitidas/canceladas | 82 anteriores + 28 casos nuevos; módulos y entry compilado |
| Python/Preflight | 29/29 | Incluye comparación del paquete 0.5.1 con sus archivos actuales |
| SDK oficial fijado | 28 controles, sin drops, cero llamadas de red | Manifiesto, outputs, tres pestañas y ajustes con assertions |
| Compilación | 18 módulos, 59344 bytes; igualdad byte a byte | Entry generado determinista |
| Empaquetado | Dos ejecuciones con mismo SHA-256 | 25967 bytes; hashes internos/estructura correctos |
| REA | Dos análisis, diez consultas | JS parseado sin errores; semántica parcial/unknown, no prueba funcional |
| Red real nueva | No ejecutada | URLs del catálogo no cambiaron; resultados 0.5.0 históricos, no disponibilidad actual |
| Móvil/TV/QuickJS real | Pendiente | Sin dispositivo conectado ni aprobación implícita |

Son **139 tests automatizados distintos** Node/Python, más 28 controles del SDK. Las repeticiones y consultas REA no se suman como tests nuevos. Los trece fallos iniciales están en evidence/regressions-before.txt; la suite final en evidence/node-tests.txt. Antes de cambiar código se guardó el resultado base de 82 pruebas.

## Nuevas comprobaciones

Drenaje de workers con promesas controladas; snapshots single-flight; sustituciones oversized/TTL cero; acumulación y conflicto de IDs; título/año ambiguo y remake; año conocido conservado; CineInfo con ID/año incompatible; episodio no consultado como película; cambios/reset/desactivación durante trabajo; budget sin strike/sonda retenida; cuota compartida entre hosts; timeout nativo reducido con reloj virtual; cola vencida y sin iniciar fetch; equidad por host; cola llena y limpieza; revocación sin retry ni respuesta aceptada; retry máximo pese a parámetro excesivo; HTTP 401/403/404/410/416/429/500 nunca validado como éxito; cuarta copia disponible; episodio huérfano/serie vacía y categorías por tipo.

Las pruebas anteriores siguen cubriendo JSON inválido, 302 y URL final ajena, límites de cuerpo/profundidad, prototipos, pistas ajenas, caché/cuarentena, 300 títulos y configuración. Reloj virtual, HTTP simulado y promesas controladas son simulaciones ejecutadas realmente en Node, no mediciones de red lenta Android ni cancelación nativa.

## Métricas ejecutadas en este host

Node v24.22.3 Linux x64, V8, HTTP simulado en memoria; evidencia completa en evidence/benchmark.json.

| Medida | Resultado |
| --- | --- |
| Importación de módulo | 1,829 ms |
| 100 búsquedas locales: mediana / p95 | 0,078 / 0,396 ms; cero consultas |
| Catálogo 300 títulos, primera búsqueda | 21,664 ms |
| 100 búsquedas calientes: mediana / p95 | 3,854 / 11,222 ms |
| Lecturas remotas simuladas en toda la secuencia | 1 |
| Heap antes/después con GC final | 11145560 / 7795432 bytes |

Las copias y comprobaciones añaden coste de CPU frente a la base. No se afirma una mejora de velocidad/RAM a partir de mediciones aisladas ni ausencia universal de fugas. Las cuotas serializadas no representan memoria total. No se midieron RSS/CPU Android, calor, decodificación o tiempo hasta video.

## Reproducir

Seguir README: build/check, npm test, package.py, unittest y SDK. Para reproducir los fallos previos, extraer el backup 0.5.0 y ejecutar desde esta fuente:

```sh
HYDRA_TEST_ROOT=/ruta/retrokino-hydra-0.5.0 node --test --test-name-pattern 'regression:' tests/hardening.test.mjs
```

Debe fallar en los trece casos seleccionados; sin esa variable la suite usa la fuente corregida. El backup original permanece intacto, verificado por SHA-256 en 83 archivos. No promover a estable sin DEVICE-TESTS.md.
