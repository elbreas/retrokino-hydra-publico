# Actualización 0.6.5

La adición actual y sus límites están en README.md y CONNECTOR-STATUS.md; API 19 se conserva. Dos módulos propios, sin nuevas dependencias externas ni credenciales incluidas. Los documentos anteriores describen la base y se conservan a continuación. Las cifras/evidencias de versiones anteriores no son pruebas de esta versión.

# Seguridad y privacidad 0.6.3

No hay publicidad añadida, telemetría externa de Hydra, jobs, browser, identidad, helper o APK externa obligatoria, eval ni código descargado/ejecutado. Esta selección no solicita ni reutiliza cuentas/keys/sesiones de Xuper. Las conexiones de imágenes/playback son tráfico del proveedor y exponen la conexión/IP como cualquier HTTPS.

PremiumTV queda experimental, desactivado salvo origen exacto + ACTIVAR. Se añade únicamente dwamdstream104.akamaized.net al manifiesto; hOfficial de Blender no se amplía. La URL raíz y el prefijo de rutas están fijados. No se aceptan HTTP, puertos, credentials, queries, fragmentos, redirecciones, URI externas, variables HLS, claves cifradas/DRM ni opciones M3U VLC/Kodi/EXTHTTP. Los atributos EPG son inertes y no se descargan.

Se comprueban cuerpo/cancelación nativa/presupuesto, texto truncado y esquema. No se copia el formato Xtream que serializa credenciales en IDs. Registros solo con códigos cerrados/contadores locales; sin URLs, títulos, búsquedas, tokens ni identidad de usuario.

Límites: la validación runtime cubre el master y sus referencias, no todos los manifests hijos futuros, DNS rebinding, el decodificador ni una CDN comprometida. No se certifica la titularidad por un 200 ni por una lista pública. La selección necesita revisión del usuario y no autoriza redistribución. Los otros cinco sitios de la tanda no son operativos ni se llaman desde Hydra. Los perfiles/secretos de la segunda tanda no se implementaron.

Un error de seguridad pone solo el conector en cuarentena, incluso después de cambiar ajustes; requiere revisión/restablecimiento explícito. Desactivar borrando ACTIVAR. Conservar paquete anterior. SHA-256 comprueba bytes, no identidad del autor: el paquete manual no lleva firma de autor.
