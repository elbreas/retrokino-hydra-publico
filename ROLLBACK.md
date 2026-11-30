> Antecedente conservado. Versión vigente 0.6.2: README.md, UPDATE-0.6.2.md y TEST-REPORT.md.

> Antecedente 0.6.0. Cambios y resultados vigentes de 0.6.1: ver UPDATE-0.6.1.md y TEST-REPORT.md.

# Recuperación y rollback

La versión 0.5.1 original permanece intacta y cuenta con un ZIP completo independiente. backup/retrokino-hydra-0.5.1.kinoplugin es el instalable anterior API 9. También se conservan originales históricos 0.2.0 y sus hashes.

Para un fallo de una fuente: limpiar caché, revisar su origen/configuración y restablecer conectores desde ajustes. Un reinicio no debe borrar la cuarentena silenciosamente. No restablecer un conector sospechoso hasta revisar su configuración.

Para un fallo de pantalla: cerrar Hydra y abrir sus ajustes desde Plugins; probar el perfil clásico si Kino lo expone. Si no basta, reinstalar manualmente el paquete 0.5.1. Si Kino impide bajar versión, quitar el plugin y volver a importar el anterior; esto puede borrar ajustes y almacenamiento local. Guardar antes solo las configuraciones necesarias de forma privada. No se promete rollback atómico ni conservación de favoritos de 0.6.0 en 0.5.1.

Comparar SHA-256 con el manifiesto de entrega fiable antes de importar. No hay firma de autor en estos paquetes. No se ejecuta descarga automática de rescate, ni se carga código de otra versión durante playback. Repetir las pruebas mínimas después del rollback y conservar el mensaje del error sin tokens ni URLs privadas.

## Delta vigente 0.6.1

Consultar UPDATE-0.6.1.md y TEST-REPORT.md. Proveedores externos aún pendientes; créditos/tiempos son declaraciones del catálogo, no identificación independiente. Mantener montajes e IDs equivalentes en espejos y probar en dispositivo físico. El reproductor sigue siendo el nativo de Kino.

## Delta vigente 0.6.2

24 módulos internos. NASA es fuente independiente con seis documentales y un solo host adicional, images-assets.nasa.gov. No se amplía hOfficial de Blender. Búsqueda y resolución locales desde snapshot generado, sin API/identidad/telemetría en runtime. Datos de escenas de 0.6.1 siguen declarativos. No hay paridad Xuper ni decodificador propio. Pruebas vigentes: TEST-REPORT.md; detalles de uso/derechos/límites: UPDATE-0.6.2.md. Para rollback usar backup/retrokino-hydra-0.6.1.kinoplugin.
