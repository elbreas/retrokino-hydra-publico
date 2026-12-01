# RetroKino Hydra 0.6.5 alpha — integración parcial

**No están integrados los doce adaptadores de Xuper.** Esta entrega añade una implementación independiente del protocolo Stremio TV para Nuvio Sports y CNCVerse, configurable por el usuario y desactivada sin configuración. Se conserva PremiumTV con su única selección experimental DW. Los otros nueve adaptadores siguen sin implementar en Hydra; ver CONNECTOR-STATUS.md. No se añadieron nombres vacíos para aparentar integración.

## Instalación y configuración

Instalar retrokino-hydra-0.6.5.kinoplugin. No existe el apartado Fuentes en la pantalla de Hydra. Abrir KinoTV → Ajustes → Plugins → Hydra y editar Servidores autorizados y experimentos.

1. Añadir la URL base HTTPS del addon para el que tengas autorización, sin `/manifest.json` al final. Nuvio puede requerir su configuración en la ruta; CNCVerse requiere la ruta de tu propio perfil. No se incluye el perfil compartido de Xuper ni se suministran cuentas.
2. En el campo `Addon y autorización`, escribir exactamente `nuvio-sports:AUTORIZADO` o `cncverse:AUTORIZADO`. Una entrada por conector, sin espejo/PremiumTV en esa misma fila. Esa confirmación declara que estás autorizado a utilizar sus emisiones.
3. Añadir en filas separadas los orígenes HTTPS exactos autorizados de reproducción y, opcionalmente, imágenes. Un dominio del addon no autoriza automáticamente a todos sus CDN.
4. Guardar y recargar. Los canales recibidos se muestran en En vivo y en la búsqueda interna; no se inventan canales si la fuente no responde.
5. Para desactivar, borrar la fila o su confirmación. Tras una cuarentena, revisar dominios/configuración y usar Restablecer conectores. El filtro de búsqueda incluye ambos conectores.

Ejemplo con dominios ficticios: examples/addons-settings.json. No es una cuenta ni un perfil funcional.

## Alcance comprobable

Se consultan el manifiesto y los dos primeros catálogos TV elegibles, hasta 100 canales por addon. La búsqueda opera sobre esa selección, no sobre todo el catálogo remoto. El presupuesto global de Hydra sigue limitando llamadas y resultados. Selección por ID opaco, caché hasta cinco minutos según ajustes, límites de respuesta, cero reintentos del addon y aislamiento por conector.

El resolutor admite HLS HTTPS explícito `.m3u8`, incluidas consultas firmadas en orígenes autorizados. No ejecuta páginas, torrents, resolutores externos, DRM ni proxies con cabeceras. No importa subtítulos del addon, ni todos los tipos de stream de Stremio. No verifica por completo la cadena futura de segmentos del reproductor nativo. No se declara compatibilidad completa con todos los eventos/proveedores de Nuvio o CNCVerse.

Pruebas: 199 Node + 32 Python; 210 comprobaciones SDK, todas ejecutadas y aprobadas. Respuestas externas simuladas para los nuevos addons: sin prueba de red ni reproducción física. API 19 conservada; objetivo KinoTV 0.9.93 (1309), hardware pendiente. El análisis REA histórico no corresponde a este nuevo bundle.

## Desarrollo y recuperación

`node scripts/build.mjs`, `npm test`, `python3 scripts/package.py`; las validaciones SDK reciben la ruta al SDK. Los módulos añadidos son src/addon-config.js y src/addons.js, desarrollados sin copiar código ni credenciales de Xuper. Se conservan las funciones de 0.6.4 y su instalador en backup/ para rollback. Guarda tus ajustes antes de instalar o volver a una versión anterior.
