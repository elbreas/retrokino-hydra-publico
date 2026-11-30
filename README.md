# RetroKino Hydra 0.5.1 - alpha

Continuación de Hydra 0.2.0: conserva su identidad, catálogo y referencias estables. Fuentes divididas en 18 módulos; un único `plugin.js` legible y un `.kinoplugin` instalable. La estrategia ONE PIECE mantiene Xuper como referencia central y YojaTV como segunda referencia. Esta entrega mejora la base técnica; la paridad completa con esos productos continúa pendiente.

Esta revisión parte de 0.5.0 y aplica hallazgos del análisis real con REA: presupuestos por operación, cola por host, identidad conservadora, respuestas obsoletas y recuperación de copias. Ver `REA-AUDIT.md`.

Esta es la publicación pública de Hydra 0.5.1. El repositorio privado original se mantiene por separado.

## Archivos de esta publicación

Descarga `retrokino-hydra-0.5.1.kinoplugin` para instalar. El ZIP `retrokino-hydra-0.5.1-source.zip` contiene la estructura completa de desarrollo (`src/`, `scripts/`, `tests/`, `examples/` y evidencias REA). Extráelo y entra en su carpeta antes de ejecutar los comandos de compilación/pruebas de este README. Los archivos sueltos de esta raíz permiten revisar el entry y los informes; el respaldo 0.5.0 permite recuperación manual. `SHA256SUMS.txt` verifica los tres paquetes descargables.

## Qué puedes probar

- Cine abierto de Blender: seis cortos y Caminandes con tres episodios.
- Hasta 20 videos y 20 canales HLS propios, como en 0.2.0.
- Conector opcional para un catálogo JSON autorizado: películas, series/episodios y canales.
- Búsqueda simultánea, deduplicación conservadora, títulos alternativos y tolerancia a errores de escritura.
- Caché temporal acotada, circuito de protección por conector y cuarentena ante destinos inesperados.
- CineInfo optativo, panel local del reproductor, datos técnicos que el reproductor realmente informa y preferencias de idioma.
- Diagnóstico local y sin telemetría propia. Ninguna app externa es obligatoria.

**Estado:** alpha. Los ensayos automatizados y el SDK no prueban instalación ni reproducción física. No es 1.0 estable ni un reemplazo con el catálogo comercial de Xuper. Consulta `TEST-REPORT.md`, `FEATURES.md` y `PENDING.md` para el alcance exacto.

## Instalación

Abre `dist/retrokino-hydra-0.5.1.kinoplugin` con Kino o usa Plugins > Agregar > Importar plugin desde un archivo. Revisa los permisos y conserva las consultas de metadatos desactivadas en la primera prueba. El paquete es local y sin firma de autor; no se actualiza automáticamente. Los originales 0.2.0 y el instalable 0.5.0 están en `backup/`; el respaldo completo 0.5.0 se entrega por separado.

La API mínima es 9, por el panel y la búsqueda de metadatos por título. La documentación sitúa esas funciones en Kino 0.9.55. Para importar un archivo `.kinoplugin` se necesita Kino 0.9.74 o posterior. La instalación declarada por el usuario es 0.9.93 build 1309; la APK disponible para análisis es 0.9.93 build 1302 ARM64. No se sustituyen esas dos evidencias.

## Catálogo personal

`examples/catalog.schema1.json` documenta el formato mediante datos ficticios. Sustituye las URLs y las declaraciones de licencia por información real; los ejemplos no se anuncian como fuentes disponibles. Hospeda ese JSON en tu propio HTTPS público y escribe su dirección en `catalogUrl`. Añade los orígenes HTTPS de sus videos, pistas e imágenes en `authorizedHosts`. El host del JSON se admite por haber sido configurado explícitamente.

No se admiten credenciales en URL, parámetros, protocolos inseguros, direcciones IP ni servidores de red local en esta versión. Las URLs firmadas, autenticación de Jellyfin/Plex/Emby, importación M3U/XMLTV y DRM no están implementados. Una videoteca publicada mediante enlaces HTTPS directos puede integrarse con el catálogo JSON.

## Desarrollo y comprobación

Requiere Node.js moderno con `node:test` (verificado con 24.22.3) y Python 3.9+; no necesita `npm install`.

```sh
node scripts/build.mjs
node scripts/build.mjs --check
npm test
python3 scripts/package.py
python3 -m unittest discover -s tests -p '*_test.py' -v
python3 scripts/hydra_preflight.py dist/retrokino-hydra-0.5.1.kinoplugin
```

Para repetir las verificaciones oficiales, clona `https://github.com/kinotvapp/kino-plugin-sdk.git`, selecciona el commit de `evidence/upstream-pins.json` y ejecuta:

```sh
node /ruta/kino-plugin-sdk/sdk/validate.mjs .
node scripts/sdk-check.mjs /ruta/kino-plugin-sdk/sdk
```

`node --expose-gc scripts/benchmark.mjs` mide V8 con fuentes simuladas, no Android. `python3 scripts/network-check.py` realiza consultas públicas reales y lee hasta 1024 bytes por video: úsalo solo cuando quieras repetir pruebas de red.

Ver `INSTALL.md`, `ROLLBACK.md`, `DEVICE-TESTS.md`, `ARCHITECTURE.md`, `SECURITY.md` y `DECISIONS.md`.
