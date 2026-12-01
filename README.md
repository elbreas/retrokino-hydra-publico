# RetroKino Hydra 0.6.3 alpha — revisión experimental

Primera tanda parcialmente implementada: selección experimental de un canal DW Español, apagada por defecto. Cinco integraciones pendientes; segunda tanda no aplicada. El análisis de terceros se entrega por separado al propietario y no se publica aquí.

Instalar retrokino-hydra-0.6.3.kinoplugin. Se conservan las fuentes y funciones de 0.6.2. Para activar voluntariamente la selección: Fuentes → Servidores autorizados y experimentos, añadir https://dwamdstream104.akamaized.net/ y escribir ACTIVAR en el campo PremiumTV del mismo registro. Desactivar borrando esa confirmación. Ejemplo en examples/premiumtv-settings.json.

No se certifica integración oficial ni procedencia editorial definitiva. La selección queda experimental. No se copió código ni secretos de terceros. Los controles limitan URL, tamaño, protocolos, HLS y errores por conector; el reproductor nativo gestiona los segmentos posteriores.

184 pruebas Node y 32 Python; 166 comprobaciones del SDK. Ver TEST-REPORT.md, INSTALL.md y DEVICE-TESTS.md. Pendiente validación física móvil/TV. API 19, objetivo KinoTV 0.9.93 (1309). Código modular en src/; ejecutar node scripts/build.mjs y npm test.

0.6.2 se conserva como respaldo; main permanece sin cambios durante esta revisión.
