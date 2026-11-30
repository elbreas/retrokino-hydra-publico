> Antecedente conservado. Versión vigente 0.6.2: README.md, UPDATE-0.6.2.md y TEST-REPORT.md.

> Antecedente 0.6.0. Cambios y resultados vigentes de 0.6.1: ver UPDATE-0.6.1.md y TEST-REPORT.md.

# Auditoría y correcciones — 0.6.0 alpha

Auditoría de desarrollo sobre la base 0.5.1 respaldada, fuentes actuales, manifiesto, paquete, SDK y contrato oficial fijados. Se conservan evidencias históricas; no se certifica Android ni todos los componentes de Kino. Xuper y YojaTV se estudiaron con REA previamente; esta iteración analiza nuestro entry de nuevo.

| Hallazgo comprobado | Corrección aplicada | Evidencia |
| --- | --- | --- |
| La base carecía de pantalla propia y arte de las fichas | screen.js y snapshot first-party; fallback nativo preservado | 31 tests Sunny y 76 verificaciones SDK |
| UUID de videos y archivos distintos; URLs inferidas fallaban | Usar fileUrl de API retenida en artwork.js | Prueba de UUID distinto; 17 medios oficiales 2xx |
| Una misma obra en dos carruseles repetía key | Prefijo por identidad del carrusel | SDK detectó duplicación; regresión ahora pasa |
| Espaciados/tamaños fuera de escalas del contrato | Tokens ajustados al SDK | screen-first/second documentan fallos; final cero drops |
| Alternativas fusionadas podían perder sus pistas | Resolver diferido por ref de cada copia | Regresión con dos proveedores y pistas distintas |
| Elegir por posición podía reproducir otra copia | Huella estable, resolución exacta y error si desaparece | Selección, caducidad y evento forjado probados |
| Copia opaca no normalizada en ficha/panel | hContentRef en exports/contextos | Prueba de ficha/panel de copy |
| Fallos de reproducción podían cerrar el circuito del catálogo | Contadores de playback separados | 5 fallos no bloquean búsqueda; éxitos no borran otro circuito |
| Favoritos podían aparentar guardarse ante cuota/error | hStorageSet boolean + mensaje de error | Prueba de storage que lanza excepción |
| Metadatos por título sin año pueden asociar homónimos | Enriquecer por identidad o título con año comprobado | Prueba de HERO sin año; sin reparto inventado |
| Cambio de ajustes podía dejar vista anterior | Firma de configuración y esqueleto hasta recarga | Prueba de invalidación |
| Un cuerpo truncado podría ser un prefijo JSON válido | Rechazo explícito de r.truncated | truncated-before falla antes; final 143/143 |
| Caminandes 1 responde 403 | Nota de disponibilidad pendiente en lista/ficha | Medición real y regresión; no bypass |

REA final: 0 errores de sintaxis, semántica unknown, grafo parcial sin truncamiento, 7280 incógnitas; ver REA-AUDIT.md. Los 21 findings de su resumen no son 21 vulnerabilidades verificadas. El examen manual y las pruebas de red/mocks cubren aspectos que REA no modela, especialmente kino.fetch y APIs nativas.

Permanecen abiertos: validación del instalador en build 1309, render/foco real TV, reproducción prolongada/audio/subtítulos en hardware, agotamiento de memoria en TV, cobertura de configuraciones reales autorizadas, auditoría del host y limitaciones HLS/DNS descritas en SECURITY.md. La ampliación autorizada del catálogo no equivale a obtener fuentes comerciales de Xuper.

## Delta vigente 0.6.1

Consultar UPDATE-0.6.1.md y TEST-REPORT.md. Proveedores externos aún pendientes; créditos/tiempos son declaraciones del catálogo, no identificación independiente. Mantener montajes e IDs equivalentes en espejos y probar en dispositivo físico. El reproductor sigue siendo el nativo de Kino.

## Delta vigente 0.6.2

24 módulos internos. NASA es fuente independiente con seis documentales y un solo host adicional, images-assets.nasa.gov. No se amplía hOfficial de Blender. Búsqueda y resolución locales desde snapshot generado, sin API/identidad/telemetría en runtime. Datos de escenas de 0.6.1 siguen declarativos. No hay paridad Xuper ni decodificador propio. Pruebas vigentes: TEST-REPORT.md; detalles de uso/derechos/límites: UPDATE-0.6.2.md. Para rollback usar backup/retrokino-hydra-0.6.1.kinoplugin.
