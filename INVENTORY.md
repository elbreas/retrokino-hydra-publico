# Inventario de entrega

## Material de partida

Se usó exclusivamente el respaldo ONE PIECE actualizado y el PDF actualizado proporcionados para esta ejecución. El ZIP anterior no fue utilizado como base. El respaldo contiene siete plugins comunitarios, una APK ARM64 y material propio 0.1/0.2 y MoviePlus Privacy. Estos originales se conservaron sin cambios.

SHA-256 del ZIP de contexto actualizado: `39489be6e1943d475c60b5d906b84057a4e4bb328e97a5eaa41146dd2883cd6d`.

APK analizada en la entrega 0.5.0 (no se repitió ese análisis): `base.apk`, 15988169 bytes, 1743 entradas, build 1302; hash y manifest en baseline-evidence-0.5.0/apk-inventory.json. No hay segunda APK distinta de TV en el material aportado. Los enlaces por arquitectura son referencias de descarga, no binarios ya comprobados por esta ejecución.

## Correspondencia de los 21 entregables

| Requisito | Archivo / ubicación |
| --- | --- |
| 1. Plugin para probar | dist/retrokino-hydra-0.5.1.kinoplugin |
| 2. Fuentes completas | Source ZIP: src/, plugin.js, manifiesto, icono, tests/, scripts/, examples/ y documentos |
| 3. Fuente original respaldada | backup/retrokino-hydra-0.2.0-source.zip; también se entrega copia independiente |
| 4. Manifiesto validado | kino-plugin.json; evidencia/sdk-validation.txt |
| 5. README | README.md |
| 6. Cambios | CHANGELOG.md |
| 7. Arquitectura | ARCHITECTURE.md |
| 8. Seguridad | SECURITY.md |
| 9. Auditoría | AUDIT-REPORT.md |
| 10. Pruebas | TEST-REPORT.md y evidence/ |
| 11. Compatibilidad | COMPATIBILITY.md |
| 12. Hoja de ruta | ROADMAP.md |
| 13. Decisiones | DECISIONS.md |
| 14. Inventario | INVENTORY.md |
| 15. Dependencias y licencias | DEPENDENCIES-LICENSES.md y LICENSE.txt |
| 16. Instalación | INSTALL.md |
| 17. Recuperación y rollback | ROLLBACK.md |
| 18. Hash SHA-256 | SHA256SUMS.txt externo para los paquetes; hashes internos/backup incluidos |
| 19. Funciones implementadas | FEATURES.md |
| 20. Funciones pendientes | PENDING.md |
| 21. Guía física móvil/TV | DEVICE-TESTS.md |

Investigación adicional: RESEARCH.md, TORRENT-RESEARCH.md, baseline-evidence-0.5.0/reference-inventory.json y baseline-evidence-0.5.0/official-community-blocklist.json.

## Reglas del paquete fuente

No contiene node_modules, claves, configuración del usuario, APK instalable de terceros ni el código de los siete plugins de referencia. Los originales propios Hydra 0.2.0 se incluyen como respaldo. Las pruebas usan datos ficticios y no acceden a proveedores privados. El source ZIP incluye el .kinoplugin final, pero para instalar se abre ese archivo individual.

Todos los análisis de terceros son estáticos salvo las comprobaciones explícitas de red sobre fuentes públicas propias del catálogo abierto. No se certifican firmas de autores a partir de hashes de exportación.

## Evidencia nueva 0.5.1

`REA-AUDIT.md` y `evidence/rea/` contienen dos análisis REA (antes/después), diez consultas focalizadas y hashes. `evidence/regressions-before.txt` conserva las trece regresiones fallidas contra 0.5.0. `baseline-evidence-0.5.0/` es evidencia histórica y no se cuenta como nueva validación. El respaldo completo 0.5.0 se entrega fuera de este ZIP; `backup/retrokino-hydra-0.5.0.kinoplugin` permite un rollback manual.
