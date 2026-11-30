# Respaldo y recuperación

## Archivos originales

`backup/retrokino-hydra-0.2.0-source.zip` y `backup/retrokino-hydra-0.2.0.kinoplugin` son copias byte a byte del material actualizado proporcionado por el usuario. `backup/SHA256.json` permite verificarlo. Las referencias comunitarias y APK originales no se modificaron y no se incorporan al runtime.

## Fallos de un conector

Prueba primero «Limpiar caché». Un catálogo en cuarentena requiere revisar sus datos/hosts y pulsar «Restablecer conectores». Si solo quieres apartarlo, usa «Desactivar catálogo remoto». Eso no modifica tu URL configurada. «Restablecer» vuelve a habilitarlo de forma explícita.

El catálogo local sigue disponible cuando el remoto falla. Un 403/404/429 no debe disparar un bucle de consultas. Tres fallos consecutivos abren el circuito; tras la espera se permite una prueba gradual. Las autorizaciones de red que recuerda Kino pertenecen a la app y no se borran desde Hydra.

## Regresar a 0.2.0

Para regresar a la base inmediata **0.5.0**, usa `backup/retrokino-hydra-0.5.0.kinoplugin`; la fuente completa se entrega como `retrokino-hydra-0.5.0-original-backup.zip`. Exporta primero ajustes/instalación desde Kino e importa manualmente el paquete previo. Kino puede pedir confirmación o rechazar downgrades. No se promete conservación de ajustes ni se borra información automáticamente. Los nuevos límites pertenecen al runtime y no migran tus URLs.

1. Exporta primero tu instalación actual desde Kino y anota tus ajustes. No se promete que una reinstalación conserve datos.
2. Importa el `.kinoplugin` original de `backup/`. Kino puede pedir confirmar una versión inferior.
3. Si la app lo rechaza, revisa el error; no elimines la instalación ni sus datos automáticamente. Una transición entre paquete firmado/sin firma puede ser rechazada por diseño.
4. Si finalmente decides reinstalar, conserva antes toda configuración necesaria: desinstalar puede borrar storage y ajustes. Ese paso destructivo no se realizó en esta entrega.

## Futuras versiones firmadas

La firma de Kino vincula el entry al repositorio del autor. Conserva la misma clave y verifica con `sdk/validate.mjs --repo owner/repo`; custódiala fuera del código y los ZIP. Una firma nueva o la falta de firma no deben usarse para sobreescribir silenciosamente una identidad instalada. El SHA-256 del paquete se publica después de empaquetar y se verifica por un canal confiable.
