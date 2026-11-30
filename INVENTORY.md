> Antecedente conservado. Versión vigente 0.6.2: README.md, UPDATE-0.6.2.md y TEST-REPORT.md.

> Antecedente 0.6.0. Cambios y resultados vigentes de 0.6.1: ver UPDATE-0.6.1.md y TEST-REPORT.md.

# Inventario de entrega

- src/: 21 módulos originales; plugin.js compilado (sin ofuscación), kino-plugin.json e icon.png.
- scripts/: build, generador de snapshot, transporte de pruebas de red, benchmark V8, empaquetador y Hydra Preflight, validación clásica/pantalla del SDK; utilitario histórico de APK.
- tests/: unitarias/integración/regresión/seguridad y Preflight; fixtures sintéticos sin credenciales.
- examples/: catálogo multimedia autorizado de ejemplo y esquema/documentación conservados.
- evidence/: resultados actuales Node/Python/SDK/red/benchmark, respuestas oficiales retenidas, pins, hashes del original y REA de 0.6.0 con fuentes exactas.
- baseline-evidence-0.5.0 y baseline-evidence-0.5.1: resultados históricos, sin sumarlos como pruebas nuevas. Contienen informes de referencias estudiadas con REA.
- backup/: originales 0.2.0, preflight histórico y paquetes de rollback. El respaldo completo independiente 0.5.1 conserva todos los bytes anteriores.
- dist/: instalable 0.6.0; no incluye runtime de herramientas ni videos/APK.
- Documentos: README, CHANGELOG, ARCHITECTURE, SECURITY, AUDIT-REPORT, TEST-REPORT, COMPATIBILITY, ROADMAP, DECISIONS, INVENTORY, DEPENDENCIES-LICENSES, INSTALL, ROLLBACK, FEATURES, PENDING, DEVICE-TESTS, REA-AUDIT, RESEARCH y TORRENT-RESEARCH.
- PACKAGE-SHA256.txt: integridad del instalable; SOURCE-CONTENTS-SHA256.txt: hashes por archivo del árbol de fuente (excluye su propia lista, bytecode y temporales).

No se incluyen plugins propietarios de referencia, credenciales, video privado del usuario, tokens de GitHub, node_modules ni SDK completo. Las evidencias de análisis contienen observaciones del código propio y resúmenes de investigación, no acceso operativo a backends privados.

## Delta vigente 0.6.1

Consultar UPDATE-0.6.1.md y TEST-REPORT.md. Proveedores externos aún pendientes; créditos/tiempos son declaraciones del catálogo, no identificación independiente. Mantener montajes e IDs equivalentes en espejos y probar en dispositivo físico. El reproductor sigue siendo el nativo de Kino.

## Delta vigente 0.6.2

24 módulos internos. NASA es fuente independiente con seis documentales y un solo host adicional, images-assets.nasa.gov. No se amplía hOfficial de Blender. Búsqueda y resolución locales desde snapshot generado, sin API/identidad/telemetría en runtime. Datos de escenas de 0.6.1 siguen declarativos. No hay paridad Xuper ni decodificador propio. Pruebas vigentes: TEST-REPORT.md; detalles de uso/derechos/límites: UPDATE-0.6.2.md. Para rollback usar backup/retrokino-hydra-0.6.1.kinoplugin.
