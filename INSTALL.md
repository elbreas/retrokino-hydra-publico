> Antecedente conservado. Versión vigente 0.6.2: README.md, UPDATE-0.6.2.md y TEST-REPORT.md.

> Antecedente 0.6.0. Cambios y resultados vigentes de 0.6.1: ver UPDATE-0.6.1.md y TEST-REPORT.md.

# Instalación de prueba

1. Conserva el instalador 0.5.1 y copia voluntariamente tus ajustes personales a un lugar privado. No se exportan automáticamente.
2. Descarga **retrokino-hydra-0.6.0.kinoplugin**. El ZIP con source es para desarrollo y respaldo.
3. En KinoTV 0.9.93 (1309), Plugins → importar archivo local. Revisa permisos; este perfil usa API 19 y no solicita browser, identidad, jobs ni resolutor externo. La etiqueta exacta del menú puede variar.
4. Abre Hydra desde el menú. Verás un inicio con obras abiertas, carruseles y pestañas. Si acabas de cambiar ajustes, usa recargar para reconstruir la vista.
5. Prueba Sintel o Charge: abre ficha, elige copia o reproduce. Prueba favoritos; recientes se añade al comenzar realmente según el evento de Kino.
6. En Fuentes configura únicamente videos propios HTTPS, canales HLS autorizados o catálogo JSON con licencia/procedencia y hosts explícitos. Ver examples/. No introduzcas credenciales compartidas ni enlaces que no controles.
7. Mantén apagadas las consultas opcionales hasta verificar el funcionamiento básico. Actualizar fuentes añade datos API/captions de Blender; CineInfo usa el mecanismo TMDB de Kino; HEAD opcional no garantiza decodificación.

Si Kino rechaza API/manifiesto o la pantalla falla, guarda el mensaje y vuelve a 0.5.1 (ROLLBACK.md). No renombres el source ZIP ni instales un APK de terceros. Esta alpha necesita validación física en móvil y TV.

## Delta vigente 0.6.1

Consultar UPDATE-0.6.1.md y TEST-REPORT.md. Proveedores externos aún pendientes; créditos/tiempos son declaraciones del catálogo, no identificación independiente. Mantener montajes e IDs equivalentes en espejos y probar en dispositivo físico. El reproductor sigue siendo el nativo de Kino.

## Delta vigente 0.6.2

24 módulos internos. NASA es fuente independiente con seis documentales y un solo host adicional, images-assets.nasa.gov. No se amplía hOfficial de Blender. Búsqueda y resolución locales desde snapshot generado, sin API/identidad/telemetría en runtime. Datos de escenas de 0.6.1 siguen declarativos. No hay paridad Xuper ni decodificador propio. Pruebas vigentes: TEST-REPORT.md; detalles de uso/derechos/límites: UPDATE-0.6.2.md. Para rollback usar backup/retrokino-hydra-0.6.1.kinoplugin.
