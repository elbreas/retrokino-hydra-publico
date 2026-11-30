# Seguridad y privacidad

## Modelo de amenazas

Entradas no confiables: datos remotos, enlaces del catálogo, metadatos, ajustes, referencias y paquetes de actualización. Activos: dispositivo, red local, credenciales, biblioteca personal y continuidad de reproducción. Fronteras: JavaScript Hydra, puente Kino, red/DNS y reproductor nativo.

| Amenaza | Control de esta entrega | Límite residual |
| --- | --- | --- |
| Destino arbitrario / SSRF | HTTPS, sin userinfo/query/fragmento/puerto no estándar, DNS con etiquetas válidas; IP y nombres locales rechazados; allowlist exacta | JavaScript no resuelve DNS. La protección DNS/rebinding y los segmentos HLS dependen de Kino |
| Redirección inesperada en fetch | `redirect: manual`; se rechazan 3xx y cambio de URL final | La reproducción nativa puede seguir redirecciones autorizadas por Kino |
| Datos o JSON malicioso | Límites, tipos, profundidad y rechazo de claves de prototipo | El host descarga hasta 5 MB antes de que API 9 pueda inspeccionarlos |
| Código remoto | Catálogo de datos, sin eval/import remoto, sin resolutor opaco | No se certifica toda la aplicación anfitriona |
| Filtración de registros | Solo fuente fija, código enumerado, tiempo redondeado y latencia; 40 entradas | No se audita aquí la telemetría propia de Kino o Android |
| Saturación | Semaphore, tamaños, páginas, TTL y breaker | Las cuotas JavaScript no controlan el consumo del decodificador nativo |
| Catálogo comprometido | Orígenes explícitos, cuarentena ante URLs no admitidas y restablecimiento manual | Una declaración de licencia remota no es una verificación jurídica independiente |
| Manipulación de paquete | SHA-256 externo opcional y hashes de cada payload; inventario exacto | Un hash recibido con un paquete del mismo atacante no autentica al autor |

## Comportamiento del código entregado

El runtime no contiene publicidad, identificadores de dispositivo, Telegram, tracking, jobs, WebView, sockets, comunicación con otros plugins, credenciales compartidas, DRM ni descargas de código. No contiene dependencias npm de ejecución. No se ejecutó código de los plugins de referencia.

Dominios fijos: `video.blender.org` (fuente y metadatos oficiales de películas abiertas) y `upload.wikimedia.org` (compatibilidad y referencias heredadas). CineInfo usa la función optativa `kino.meta`, con su propio transporte de metadatos administrado por Kino; las fotos admitidas se restringen a `image.tmdb.org` y los dos dominios anteriores. Un proveedor de metadatos no se convierte en fuente de reproducción.

Los hosts adicionales deben proceder del catálogo configurado o de `authorizedHosts`; no se amplía el manifiesto a `any`. Los enlaces manuales están explícitamente escritos por el usuario. Reproducir contacta al proveedor y expone IP y solicitudes: privacidad del plugin no equivale a anonimato.

## Incidentes y revisión

Desde 0.5.1 se acotan cola, intentos por operación y concurrencia por host. Plazo agotado y cola llena se registran como `budget`/`busy`, sin atribuir fallo remoto. Respuestas tardías se descartan tras cambio/desactivación/restablecimiento. El pool espera trabajos iniciados antes de propagar un fallo, sin aparentar cancelación.

Fichas remotas no pueden reemplazar IDs/año conocidos por otros incompatibles. No se consulta un episodio por la API de películas. La fusión conserva el año conocido y separa identidades ambiguas. Son controles de asociación, no verificación audiovisual binaria de las copias.

Un cambio de destino o una clave estructural peligrosa pone el conector remoto en cuarentena. No se reintenta hasta pulsar «Restablecer conectores». Antes de hacerlo, revisa el catálogo y sus dominios. Los fallos HTTP no se consideran prueba de malware. `clearLogs` y `clearCache` eliminan sus respectivos registros. No hay exportación automática de diagnósticos.

## Publicación

Esta versión es local y sin firma. No se generó una identidad de autor ni se publicó el código en una tienda. Para distribuir un release firmado debe seleccionarse un repositorio del propietario, custodiar la clave fuera del ZIP, firmar con el SDK y verificar contra ese mismo repositorio. No se incluyen claves privadas. Ver `ROLLBACK.md`.
