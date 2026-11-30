> Antecedente conservado. Versión vigente 0.6.2: README.md, UPDATE-0.6.2.md y TEST-REPORT.md.

# 0.6.1 alpha — respaldo y CineInfo contextual

Esta entrega mantiene el reproductor nativo de Kino y su panel CineInfo. No sustituye el decodificador ni promete un reproductor propio.

## Implementado

- Hasta dos espejos autorizados del mismo catálogo JSON. En «Servidores autorizados» se indica el origen y opcionalmente su URL de respaldo. Si falla el catálogo principal con error recuperable, se consulta el espejo en orden, dentro del mismo presupuesto. No hay solicitudes adicionales si el principal funciona.
- Los IDs mantienen el namespace del catálogo principal. Los espejos deben representar las mismas obras, IDs, montajes y episodios. No son proveedores independientes ni equivalen a integrar sitios de Xuper.
- Las redirecciones/infracciones de seguridad interrumpen el flujo y mantienen la cuarentena; no se usa otro origen para eludirla. Solo se aceptan espejos HTTPS del origen configurado, máximo dos. Comparten la salud del conector catalog; salud individual por espejo queda pendiente.
- Créditos propios de reparto, personajes, canciones y artistas aportados por un catálogo autorizado mediante `cineInfo`. Se informa procedencia y que no hay verificación independiente.
- Intervalos temporales opcionales, con contentId, edición exacta y temporada/episodio cuando corresponde. La posición procede de `positionMs` de Kino al abrir/actualizar el panel. Intervalos [startMs,endMs), hasta 100; IDs de personas/canciones tienen que existir en los créditos. Sin edición exacta solo se admiten créditos generales.
- El panel lee caché local, no descarga información ni envía progreso. No reconoce rostros/música ni consulta actores por minuto en TMDB. No hay datos por escena de películas reales incluidos: el ejemplo se etiqueta ficticio y debe sustituirse por créditos y tiempos documentados.

## Uso

Importar dist/retrokino-hydra-0.6.1.kinoplugin en Kino y usar su reproductor habitual. Abrir el panel CineInfo durante playback. Configurar mirrors con examples/catalog-backup.settings.json. Estructura de créditos en examples/cineinfo.schema1.json; agregar el origen de los créditos a servidores autorizados.

## Fuentes de otros plugins: situación exacta

Se inventariaron los hosts y puertas declarados por siete referencias en evidence/reference-providers.json. Ninguno se incorporó como conector operativo en 0.6.1. Xuper usa su backend/sesión Telegram; su puerta catalog publica búsqueda, no streams. YojaTV tiene adaptadores distintos que requieren implementación independiente, acceso permitido y pruebas. No se copiaron tokens/código propietario ni se llamó a los backends privados. Los dominios no son suficientes para obtener reproducción.

Queda pendiente elegir e integrar proveedores concretos cuyo acceso autorizado pueda comprobarse. Esta versión no promete ese catálogo ni equivalencia con Prime Video X-Ray.

## Compatibilidad y límites

API 19, sin permisos nuevos; formulario reorganizado para mantener máximo 12 ajustes. El SDK rechazó un primer intento de añadir otro ajuste; por eso los espejos usan un campo opcional en la lista existente. Host/documentación fijados por commit, mínimo documental Kino 0.9.81; build 1309 y Android TV físicos pendientes.

0.6.0 y sus paquetes permanecen intactos. backup/ incluye su instalador. La documentación histórica y análisis REA previos conservan su versión explícita; TEST-REPORT.md contiene las mediciones actuales. No se hicieron nuevas pruebas de red de películas: las 39/40 de 0.6.0 son históricas.
