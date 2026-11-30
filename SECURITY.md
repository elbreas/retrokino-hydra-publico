> Antecedente conservado. Versión vigente 0.6.2: README.md, UPDATE-0.6.2.md y TEST-REPORT.md.

> Antecedente 0.6.0. Cambios y resultados vigentes de 0.6.1: ver UPDATE-0.6.1.md y TEST-REPORT.md.

# Seguridad y privacidad

## Fronteras

Entrada no confiable: configuración, JSON de proveedores, enlaces, imágenes, pistas, respuestas de red y eventos. El proveedor y el dispositivo/reproductor de Kino son fronteras distintas. Hydra no certifica el servidor ni los derechos por el hecho de recibir `license`.

- Solo HTTPS y hosts exactos admitidos. Dominios fijos: video.blender.org (publicación del titular) y upload.wikimedia.org (episodio histórico, ahora devuelve 403). Orígenes personales adicionales requieren configuración explícita y aprobación de Kino.
- Se rechazan credenciales embebidas, IP privadas/literales restringidas, protocolos ejecutables, rutas/formatos no admitidos y árboles JSON peligrosos. Redirecciones del fetch de Hydra se rechazan. No hay eval, Function, ejecución de descargas, APK, torrent ni código remoto.
- Límite nativo de cuerpo JSON 512 KiB; respuestas cortadas, incluso un prefijo JSON válido, se rechazan antes de parsear. Reintentos y cola limitados. Las pruebas incluyen 403, 404, 410, 429, 500, JSON inválido, cambios de ajustes y concurrencia.
- Pistas se asocian con obra, edición y episodio según datos declarados. No se transfieren de una alternativa a otra ni se inventan propiedades por el nombre del archivo.
- La pantalla usa nodos declarativos del host, sin HTML/JS remoto. Fuentes de reproducción no se guardan en estado de pantalla ni favoritos. Referencias de botones se vuelven a comprobar.
- Registros locales con códigos cerrados; sin stack remoto, búsquedas, títulos, URLs, credenciales, ID publicitario ni ID persistente de seguimiento. Sin telemetría ni jobs.
- Favoritos y recientes son datos locales de uso; se guardan solo referencias, no identidad de la persona. La protección y separación de perfiles dependen de la instalación de Kino. No se anuncia cifrado propio.

## Límites reales

Las conexiones a videos/imágenes revelan IP y datos de transporte al proveedor como cualquier reproducción HTTPS. El chequeo lexical de host no controla DNS rebinding ni redirecciones/subrecursos de todos los reproductores, manifiestos HLS, subtítulos o cargadores de imágenes de Kino. Hydra no analiza recursivamente un HLS ni promete aislamiento de esos componentes: configure exclusivamente fuentes propias/de confianza. TLS, sandbox y permisos nativos dependen del host.

Un 2xx con muestra parcial no demuestra seguridad de un archivo, autorización, decodificación ni disponibilidad futura. No se elude el 403 de Caminandes 1. Se informa su estado pendiente.

El paquete manual no tiene firma de autor. SHA-256 verifica bytes al compararlo con una copia fiable del hash; no prueba quién publicó el archivo. No hay descarga/ejecución silenciosa ni sistema propio de firma inventado. Mantener respaldo y actualizar voluntariamente.

## Incidentes

Desactivar el conector del catálogo, limpiar caché/registros y restablecer conectores desde ajustes. Una infracción de admisión pone el conector en cuarentena; no desaparece por cambiar otra preferencia. El restablecimiento es explícito. Ante un paquete sospechoso, desinstalar y volver al respaldo verificado. No publicar ajustes personales ni logs sin revisar su contenido.

## Delta vigente 0.6.1

Consultar UPDATE-0.6.1.md y TEST-REPORT.md. Proveedores externos aún pendientes; créditos/tiempos son declaraciones del catálogo, no identificación independiente. Mantener montajes e IDs equivalentes en espejos y probar en dispositivo físico. El reproductor sigue siendo el nativo de Kino.

## Delta vigente 0.6.2

24 módulos internos. NASA es fuente independiente con seis documentales y un solo host adicional, images-assets.nasa.gov. No se amplía hOfficial de Blender. Búsqueda y resolución locales desde snapshot generado, sin API/identidad/telemetría en runtime. Datos de escenas de 0.6.1 siguen declarativos. No hay paridad Xuper ni decodificador propio. Pruebas vigentes: TEST-REPORT.md; detalles de uso/derechos/límites: UPDATE-0.6.2.md. Para rollback usar backup/retrokino-hydra-0.6.1.kinoplugin.
