# 0.6.2 alpha — segundo proveedor integrado

## Implementado

NASA es una fuente adicional independiente de Blender. Se integraron seis documentales/publicaciones completas seleccionadas del catálogo oficial, con búsqueda local por título original/traducido, ficha, imágenes, selector de archivos y subtítulos publicados. No son trailers. La selección es fija y auditable; no se presenta como búsqueda de toda la biblioteca NASA.

- El color del espacio (The Color of Space).
- Secretos del Ártico.
- De cenizas y átomos (Of Ashes and Atoms).
- Nuestra Tierra alienígena: volcanes de Santorini.
- Artemis II: entrenamiento geológico en Islandia.
- Apollo 11: producciones históricas (compilación de archivo).

Los 15 títulos de Blender y Caminandes siguen presentes. NASA aparece en Documentales/Educación y un carrusel propio. Son contenidos distintos: NASA no constituye una copia alternativa de Sintel ni respalda automáticamente cualquier película de otro proveedor. Se mantienen los espejos de catálogo propio y alternativas exactas de 0.6.1.

El nuevo módulo nasa.js permite únicamente archivos del host exacto images-assets.nasa.gov y carpeta de su nasa_id. Los manifiestos oficiales anuncian HTTP; solo se generan sus equivalentes HTTPS, comprobados en red, y nunca hay fallback HTTP. No se admiten credenciales, puertos, queries, hashes, subdominios arbitrarios, cruces de obra ni rutas escapadas. El host nuevo no se añade a hOfficial: las fuentes Blender no adquieren permisos NASA implícitos.

Las etiquetas medium/large/small/mobile/orig proceden de las variantes publicadas, no confirman 720p/1080p/4K. No se inventan códec, duración ni HDR. date_created se conserva como publicación, no año de estreno. Subtítulos con idioma und: no se supone español por el título traducido. Puede desactivarse su entrega mediante la preferencia de subtítulos existente. No se verificó sincronía completa.

Se conserva CineInfo, incluidos créditos e intervalos declarados por catálogos autorizados, y el reproductor nativo de Kino. No hay identificación automática de personas/canciones; estas películas no reciben escenas o bandas sonoras inventadas. La atribución NASA se muestra en el panel, sin afirmar patrocinio.

## Red, privacidad y derechos

La API y manifiestos se consultaron en desarrollo; runtime navega/busca/resuelve el snapshot sin consultas API ni creación de cuenta. Al cargar imágenes/reproducir, Kino contacta el proveedor como cualquier URL HTTPS y este conoce la conexión. No hay telemetría de Hydra, anuncios añadidos, jobs ni descargas de código.

Se añadió un único host al manifiesto: images-assets.nasa.gov. images-api.nasa.gov se usó únicamente para investigación/generación y no se concede al runtime. La página de procedencia images.nasa.gov es un enlace que la persona puede abrir explícitamente, no un fetch oculto. Fuentes: https://images.nasa.gov/docs/images.nasa.gov_api_docs.pdf y https://www.nasa.gov/nasa-brand-center/images-and-media/ .

La selección se utiliza con atribución para información/educación conforme a las condiciones publicadas por NASA. Esto no convierte todo el catálogo NASA en dominio público ni concede derechos sobre material de terceros marcado como protegido. No se empaquetan imágenes, videos, logos nuevos ni subtítulos; se conservan URLs y metadatos. Revisar condiciones por obra antes de otros usos/redistribución. NASA no patrocina Hydra.

## Estado de Xuper y otros plugins

Xuper sigue siendo referencia arquitectónica central y YojaTV secundaria. Sus proveedores privados no están integrados; tampoco se reutilizan credenciales, sesiones ni se omite su activación. Los dominios inventariados de terceros no se anuncian como conectores funcionales. Conectar sus proveedores autorizados continúa pendiente de interfaces/acceso concretos y pruebas, no de añadir los nombres al manifiesto.

## Regeneración y mantenimiento

`scripts/build-nasa.mjs` lee seis registros de selection.json y sus manifests retenidos en evidence/nasa/; genera src/nasa-data.js sin tráfico de red. Revisar archivos/licencias y ejecutar pruebas antes de actualizar el snapshot. El acceso HTTPS se midió desde desarrollo, no en Chile ni Android. El índice no es un sistema de actualización silenciosa.

API 19, máximo 12 ajustes nativos, sin nuevos permisos generales ni servicios externos obligatorios. Las pantallas/reproductor real/build 1309 siguen pendientes de validar físicamente. SDK actual probado del repositorio oficial kino-plugin-archive, commit 2067cd3ca3c28a2fc6a822eb83084de150ccd946; los pins anteriores quedan históricos.
