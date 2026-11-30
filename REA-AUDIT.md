# REA: auditoría real de nuestro plugin

Se analizó el entry de Hydra 0.5.0 antes de modificarlo y el entry final 0.5.1 después de probarlo, junto con sus manifiestos. Herramienta: REA 6.10.1 publicada en npm, checkout de referencia commit `23666ff3ca2ad267dbb6b791e4466d9e961a20d8`. No se compiló la herramienta desde cero ni se ejecutó `rea setup`. REA no forma parte del plugin.

## Resultados de las dos ejecuciones

| Destino | AST | Fallos sintaxis | Nodos / relaciones semánticas | Incógnitas | Cobertura |
| --- | ---: | ---: | ---: | ---: | --- |
| before | 10321 | 0 | 8007 / 7558 | 4727 | unknown / truncado: False |
| after | 11548 | 0 | 8986 / 8453 | 5295 | unknown / truncado: False |

**before**: `ev_133c35ad863df74d022ba511708fe666f2fe10ece548fa6bd06e7f95d750e9f7`; entry SHA-256 `9def0f6020b7a5d2043720636af65dd6e209db805acbe539f742653b19f75627`; tiempo del analizador 5.655 s.

**after**: `ev_ef3179e38e8511ca903b5a132e05a3b2bae606898197755fe9da2fc23a4eef44`; entry SHA-256 `923b79e560fc0955d5e98e3df58f60e046559f03fbef524c4bd3bdff53e078ca`; tiempo del analizador 5.870 s.

Ambos análisis terminaron con salida 0, sin omisiones por truncamiento y con semántica `unknown`; los grafos de aplicación son parciales. Las incógnitas adicionales de 0.5.1 reflejan un programa diferente/mayor y límites de inferencia, no una puntuación de seguridad. Cero fallos de sintaxis no prueba compatibilidad nativa. Los 19 findings de cada resumen no son 19 vulnerabilidades confirmadas. `kino.fetch` no es el fetch estándar de la familia de extracción de red: cero relaciones request no significa cero red.

## Consultas focalizadas realmente ejecutadas

Se consultaron los IDs exactos de hPool, hDeduplicate, hRunConnector, hResolve y hCineInfo en cada evidencia retenida. No se repitió el análisis para cambiar su presentación. Las diez consultas terminaron correctamente, todas con cobertura parcial; las relaciones son candidatos estáticos, no ejecución causal probada.

| Consulta | Nodos / relaciones / incógnitas | Evidence ID |
| --- | --- | --- |
| before-hCineInfo.trace.json | 4 / 3 / 8 | `ev_38802e8afd2039a952e86199302c08a1e707392e316e807e4e4132e2a649279c` |
| before-hDeduplicate.trace.json | 4 / 3 / 11 | `ev_0ac5b37f77b156c6b192ed25306fc3eee99cf6c66a0e7074c3395071ee487163` |
| before-hPool.trace.json | 5 / 4 / 5 | `ev_63c6e66dbb212ff3ee75c5e2f220e682ec4edf5d5f839740ea4462773f9a1018` |
| before-hResolve.trace.json | 2 / 1 / 15 | `ev_47db882b2d3d6b8fc66249c686caafd738d770f61db72718353839d8359776b8` |
| before-hRunConnector.trace.json | 3 / 2 / 8 | `ev_e6d65515bee35ce5cfd3997484758fbcfa2419d9c127f3a3374d5cfbe08959b0` |
| after-hCineInfo.trace.json | 4 / 3 / 9 | `ev_4f9105c15b6a61dfd754f852d3399d0fe0aa3c7930accbd410c14bed313f4415` |
| after-hDeduplicate.trace.json | 4 / 3 / 15 | `ev_71e9d3215ae26312c4e1da4736ecf381461dd6b8e1592498650f40bb4706b74c` |
| after-hPool.trace.json | 5 / 4 / 6 | `ev_93b32a3b461b97c5b97def00d936a755d4cc48ff856e1b9b1af0a2619f6a25cd` |
| after-hResolve.trace.json | 2 / 1 / 17 | `ev_a69898f14de9e514184a265c3de014e7869d3f22823a1dbcdf4fc1a6242e9855` |
| after-hRunConnector.trace.json | 3 / 2 / 12 | `ev_aec8b71811964dae38049802bb8c9e20f7d5d5fd7e7582308cf90c096597175a` |

Los comandos y peticiones están en evidence/rea/; before/ y after/ conservan los bytes analizados. Los bundles completos no se alteraron. release-checks.json verifica que el entry/manifiesto final coinciden exactamente con after/. La lectura de módulos y las pruebas corroboran las rutas que REA no resuelve; no se atribuye al grafo una demostración de taint, cancelación o comportamiento Android.

## De evidencia a modificación

Xuper orientó presupuestos explícitos, límites por host, single-flight y separación de salud/datos. YojaTV mostró por qué separar plazo/cancelación e identidad/parecido del título. Las referencias secundarias mostraron que 403/errores de política no deben considerarse reproducción validada. Se contrastaron esos patrones con fallos concretos de nuestra base: trece regresiones fallaron contra 0.5.0 y pasan con el código corregido. No se copiaron implementaciones ajenas.

AUDIT-REPORT.md enumera causas/cambios; TEST-REPORT.md separa tests y mediciones simuladas de pruebas físicas. Los informes previos de referencia están en evidence/rea/reference-reports/; describen otra ejecución y no se suman como nuevas consultas de Hydra.

## Reproducibilidad

El lockfile e integridad de la herramienta se guardan como rea-tool-package.json y rea-tool-package-lock.json. Para reinstalar en un directorio aislado, copiarlos como package.json/package-lock.json y ejecutar npm ci --ignore-scripts --omit=optional --no-audit --no-fund. Comprobar rea --version. No registrar MCP ni instalar motores nativos para leer este JavaScript.

Ejemplo equivalente (adaptar rutas y usar nombre de bundle nuevo):

```sh
/ruta/tool/node_modules/.bin/rea analyze-javascript-application evidence/rea/after \
  --detail summary --evidence_output /ruta/nueva.bundle.json --json --timings
/ruta/tool/node_modules/.bin/rea trace-javascript-semantics \
  evidence/rea/after-hPool.request.json \
  --evidence-bundle evidence/rea/hydra-after.bundle.json --json
```

La CLI procesa las entradas de análisis como texto inerte. Los tests propios sí ejecutan funciones con datos sintéticos y el sandbox del SDK; eso es evidencia funcional de desarrollo distinta. No hay análisis dinámico en Kino, backend o dispositivo físico, ni certificado de seguridad total. Se incluye la licencia MIT de REA; las otras licencias no se presuponen.
