# Instalación y primera prueba

1. Guarda tu exportación previa de Hydra y anota los ajustes que quieras conservar. El paquete de plugin no contiene ajustes ni contraseñas.
2. Comprueba el SHA-256 del `.kinoplugin` contra `SHA256SUMS.txt`. Para comprobar también su contenido usa `python3 scripts/hydra_preflight.py <paquete> --sha256 <hash_confiable>`.
3. En Kino 0.9.93 abre el archivo o elige Plugins > Agregar > Importar plugin desde un archivo. Confirma que el id es `retrokino-hydra`, versión 0.5.1, y revisa la hoja de permisos.
4. Deja desactivados «Consultar calidades al reproducir», «Enriquecer fichas con Kino» y «Comprobar enlaces antes de reproducir» para la primera prueba. Los valores antiguos podrían persistir: revísalos.
5. Abre Hydra, busca Sintel, prueba una reproducción y los tres episodios de Caminandes; registra exactamente los fallos. La comprobación HTTP de desarrollo no garantiza que el dispositivo abra cada formato.
6. Abre CineInfo. «Técnica» debe mostrar solo lo que el reproductor sabe. Activa el enriquecimiento opcional y repite la ficha/panel si deseas metadatos externos.
7. Añade una fuente propia autorizada o configura el JSON de `examples/`. Los dominios `example.org` son documentación y no un proveedor funcional. Autoriza únicamente servidores reales que controles o cuyo uso tengas permitido.
8. En una TV con pocos recursos usa concurrencia 1. Completa DEVICE-TESTS.md antes de considerar la instalación validada.

Si se rechaza la importación, conserva el mensaje exacto y la versión/build de Kino. No compartas URLs con tokens, cookies, contraseñas ni archivos de configuración privados. No desinstales tu versión anterior antes de tener una copia recuperable.

El ajuste HEAD es una comprobación adicional que recorre las copias por tandas hasta hallar alguna comprobable. Algunos servidores de descarga firman solicitudes GET y rechazan HEAD con 403 aunque GET funcione; ese ajuste puede reducir la compatibilidad y está desactivado por defecto.
