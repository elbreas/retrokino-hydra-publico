> Antecedente conservado. Versión vigente 0.6.2: README.md, UPDATE-0.6.2.md y TEST-REPORT.md.

> Antecedente 0.6.0. Cambios y resultados vigentes de 0.6.1: ver UPDATE-0.6.1.md y TEST-REPORT.md.

# Guía de pruebas reales — pendiente 0.6.0

Registrar Kino/build, Android, modelo, tipo de red y fecha. No publicar datos de cuenta ni URLs privadas. Ejecutar en móvil y Android TV, especialmente TV con poca RAM. Marcar cada caso ejecutado/aprobado/fallido/no ejecutado con evidencia; no completar por suposición.

| Caso | Qué verificar |
| --- | --- |
| Instalación | Importa .kinoplugin, versión 0.6.0, permisos esperados, reinicio sin crash |
| Inicio | Una sola barra compacta, imágenes reales y fallback al fallar red, sin espacio vacío excesivo |
| Navegación | 5 pestañas, scroll vertical/horizontal, foco visible D-pad, sin saltos ni tarjetas inaccesibles |
| Back | Ficha → página anterior; búsqueda → anterior; raíz → cerrar Hydra, sin bucles |
| Búsqueda | Sintel/typo/título inexistente, filtro proveedor/tipo/orden, teclado, páginas 1 y 2 |
| Películas | Sintel, Charge y otra obra: inicio, sonido, avance/retroceso, pausa, completar y reabrir |
| Fuentes | Elegir otra calidad/copia y confirmar que se reproduce esa; copia retirada produce error claro |
| Series | Caminandes lista episodios en orden; probar 2/3; 1 indica pendiente y puede fallar 403 |
| Guardados | Añadir/quitar, cerrar/reabrir Kino; recientes solo tras started, borrar recientes |
| Datos personales | Configurar URL propia y catálogo autorizado mínimo; categorías vacías no inventan títulos |
| Audio/subs | Fixture propio con idiomas distintos y episodio/edición; comprobar correspondencia real, SRT/VTT, forzados si declarados |
| Fallos | Sin red, red lenta, JSON malformado, 403/404/429/500 de servidor controlado; otras fuentes siguen accesibles |
| Recuperación | Cambiar ajustes, recargar, limpiar caché, reset de fuente, desactivar catálogo, rollback |
| Recursos | Inicio en frío/caliente, búsqueda, tiempo hasta video, RSS, almacenamiento y sesión larga |

Anotar tiempos observados con método constante; no comparar benchmark Node con Android. Revisar legibilidad en pantalla pequeña y TV lejana, imágenes cargando, estados vacíos y retorno desde reproductor. El SDK no valida foco nativo, decodificador, HDR ni calidad de audio.

El video aportado de 33 s corresponde a la experiencia anterior 0.5.1: permite observar navegación y algunos fotogramas de Sintel, pero no valida esta versión ni película completa/pistas. No se distribuye el video privado con el código.

## Delta vigente 0.6.1

Consultar UPDATE-0.6.1.md y TEST-REPORT.md. Proveedores externos aún pendientes; créditos/tiempos son declaraciones del catálogo, no identificación independiente. Mantener montajes e IDs equivalentes en espejos y probar en dispositivo físico. El reproductor sigue siendo el nativo de Kino.

## Delta vigente 0.6.2

24 módulos internos. NASA es fuente independiente con seis documentales y un solo host adicional, images-assets.nasa.gov. No se amplía hOfficial de Blender. Búsqueda y resolución locales desde snapshot generado, sin API/identidad/telemetría en runtime. Datos de escenas de 0.6.1 siguen declarativos. No hay paridad Xuper ni decodificador propio. Pruebas vigentes: TEST-REPORT.md; detalles de uso/derechos/límites: UPDATE-0.6.2.md. Para rollback usar backup/retrokino-hydra-0.6.1.kinoplugin.

Caso adicional: abrir NASA, buscar «color del espacio», seleccionar dos copias distintas, probar subtítulos sin suponer idioma, y verificar NASA en el panel Fuentes tras un error de reproducción. Confirmar que Sintel sigue accesible.
