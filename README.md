# RetroKino Hydra 0.6.2 alpha — Thousand Sunny

Descarga **retrokino-hydra-0.6.2.kinoplugin** (en GitHub, abrir el archivo y Download raw file). En el ZIP de código está en dist/. Importarlo desde Plugins de KinoTV. No se necesita instalar APK ni descomprimir el source ZIP para usarlo.

Esta versión integra **seis documentales de NASA** además de las 15 películas/cortos de Blender y la colección Caminandes. Incluye búsqueda, imágenes, fichas, alternativas de archivos, subtítulos publicados y un carrusel documental independiente. Los sitios privados de Xuper/YojaTV aún no están integrados.

Mantiene la pantalla propia, favoritos/recientes, CineInfo contextual y espejos del catálogo personal. La reproducción usa Kino. Idiomas, actores por escena y características técnicas solo se muestran según datos disponibles; no se inventan al traducir un título.

**Pruebas:** 165 Node y 32 Python aprobadas; 34 comprobaciones SDK clásicas, 94 de pantalla y 4 del panel contextual, sin descartes. Red NASA: 19/19 respuestas 2xx, con muestras de seis videos MP4, seis imágenes y siete archivos de subtítulos. No significa películas completas reproducidas ni todas las alternativas verificadas. Móvil/TV físicos siguen pendientes.

## Desarrollo

```sh
node scripts/build-nasa.mjs
node scripts/build.mjs
npm test
python3 scripts/package.py
python3 -m unittest discover -s tests -p '*_test.py'
node scripts/sdk-check.mjs /ruta/sdk
node scripts/screen-check.mjs /ruta/sdk
node scripts/context-sdk-check.mjs /ruta/sdk
```

Sin dependencias npm de producción. SDK y REA son herramientas externas; pins/procedencia en evidence/. El ZIP completo incluye evidencias históricas, bundle REA actual y respaldos. GitHub contiene fuente modular, scripts, pruebas, snapshots y resultados pequeños; los bundles grandes están en el ZIP de la entrega, sin SDK/node_modules ni videos privados.

Ver UPDATE-0.6.2.md, TEST-REPORT.md, SECURITY.md, INSTALL.md y ROLLBACK.md. Objetivo KinoTV 0.9.93 (1309), perfil API 19; alpha, no estable ni paridad completa con Xuper. Los archivos 0.5.1 conservados en la raíz de GitHub son históricos; usar 0.6.2.
