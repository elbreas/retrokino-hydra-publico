> Antecedente conservado. Versión vigente 0.6.2: README.md, UPDATE-0.6.2.md y TEST-REPORT.md.

> Antecedente 0.6.0. Cambios y resultados vigentes de 0.6.1: ver UPDATE-0.6.1.md y TEST-REPORT.md.

# HYDRA TORRENT - evaluación experimental

## Decisión actual

Se mantiene Hydra sin resolutores externos en el paquete 0.6.0 (decisión conservada desde 0.5.0). Torcino queda como opción para un experimento posterior, no como dependencia ni como función activable de esta entrega. No se incluyó un magnet, APK externa, cliente torrent, debrid, servidor local ni permiso `externalResolve`. No se descargó contenido BitTorrent durante esta auditoría.

| Alternativa | Resolución |
| --- | --- |
| Mantener perfil HTTPS sin helper | Elegida e implementada para el perfil base |
| Torcino opcional | Experimental; revisión en dispositivo, consentimiento explícito y conjunto de obras autorizadas antes de integrarlo |
| Resolutor propio | Descartado para esta entrega: coste y superficie nativa sin necesidad probada |
| Descartar definitivamente torrents | No se resuelve aún; la viabilidad técnica no basta para decidir confianza/recursos |

## Lo que soporta realmente Kino

El sandbox no es un cliente BitTorrent. La documentación oficial describe un protocolo genérico de resolutores externos desde API 11/Kino 0.9.66. Un plugin produce `{external:{protocol,ref,resolver}}`; Kino pide consentimiento y comunica con un servicio Android. La URL de respuesta se valida y no puede encadenar otro resolver ni DRM. El perfil actual API 19 se eligió por la interfaz, no para integrar un cliente torrent.

Fuentes: https://kinotvapp.github.io/kino-plugins/resolver/ ; contrato wire de Torcino en `resolver-contract/PROTOCOL.md` del commit fijado. No se confunden las restricciones de conversión de scrapers P2P de Nuvio/Stremio con la existencia de este protocolo genérico.

## Arquitectura observada en Torcino

- `core/`: elección de archivo, flujo de resolución, cancelación, servidor Range y planificación de conversión.
- `libtorrent/`: adaptador a libtorrent4j, priorización de piezas/deadlines. Gradle referencia 2.1.0-38.
- `android/`: servicio enlazado exportado, notificación foreground y reproducción/conversión. Gradle referencia ffmpeg-kit-full 2.2.3.
- El servidor se enlaza a `127.0.0.1` y genera un token de 16 bytes mediante SecureRandom. Es un bearer token local: otras apps alcanzan loopback si lo conocen.
- El servicio procura mantenerse vivo tras el unbind; limpieza tras inactividad y al detenerlo. El README describe comprobación de espacio libre y reserva, pero esas afirmaciones no se revalidaron con pruebas Android propias.

Se inspeccionaron manifiesto, `TorcinoService.kt`, `RangeServer.kt` y dependencias; no se certifica todo el proyecto ni sus binarios publicados.

## Riesgos y pruebas que faltan

| Aspecto | Observación / prueba requerida |
| --- | --- |
| IP y red | Peers/trackers pueden conocer la IP y el contenido solicitado; puede existir tráfico de subida. No hay anonimato garantizado |
| Disco y ancho de banda | Deben limitarse caché, archivo, conexiones y subida; medir en TV con poco espacio y datos móviles |
| FFmpeg | Probe/transcodificación consumen CPU, batería y temperatura; revisar licencias/build mantenida y vulnerabilidades de parser |
| Servicio exportado | El manifiesto examinado no exige un permiso propio de firma para TorcinoService; el punto de entrada examinado no comprueba UID del llamante. Superficie potencial de invocaciones/cancelaciones por otras apps; no se explotó |
| Autenticación | El consentimiento de Kino protege su lado; no equivale a autenticar cada llamante en el servicio del resolver. Evaluar allowlist de UID/certificados o handshake con capacidades de sesión |
| Servidor local | Mantener bind loopback, token impredecible, rutas normalizadas, métodos/Range acotados, cuotas de conexiones, expiración y resistencia a lectura/cancelación concurrente |
| Segundo plano | Medir inicio denegado de foreground service, pérdida de binding, kill del proceso, cambio de app, cierre/reapertura y botón Detener |
| Confianza del binario | SHA-256 comprueba bytes, no reputación ni firma Android; inspeccionar certificado y procedencia de cada release |

Fuentes primarias adicionales: https://github.com/aldenml/libtorrent4j ; https://www.libtorrent.org/reference-Settings.html ; https://www.libtorrent.org/features.html ; https://developer.android.com/privacy-and-security/security-tips . El manual de features consultado identifica una versión histórica 1.2.9: no se usa para afirmar defaults de libtorrent actual.

No se fabrica una integración que aparente funcionar con un toggle vacío. Un eventual experimento deberá declarar al menos API 11 según el contrato y sus otras necesidades reales, permisos y archivos separados del perfil base, permanecerá apagado por defecto y requerirá consentimiento antes de lanzar la app resolutora.
