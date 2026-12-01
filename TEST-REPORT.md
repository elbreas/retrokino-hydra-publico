# Pruebas 0.6.3 alpha — primera tanda parcial

| Ejecución | Resultado |
| --- | --- |
| Node: núcleo, seguridad, integración y regresión | 184/184, cero fallos/omitidas |
| Python: Preflight/manifiesto/paquete | 32/32 |
| SDK clásico | 34 comprobaciones, cero descartes |
| SDK pantalla móvil/TV | 94, cero descartes |
| SDK panel contextual | 4, cero descartes |
| SDK primera tanda experimental | 34, cero descartes |
| Validador oficial | Acepta manifiesto API 19 |
| Compilado | 26 módulos, comprobado --check |

Los casos nuevos cubren M3U/EPG inerte, selección exacta, credenciales/opciones rechazadas, URI/host/DRM/variables HLS, cuerpo truncado, activación explícita, categorías/liveSearch/resolve/panel, 403 sin retry, cuarentena y continuidad de Blender/NASA. Los tests de red del plugin usan fixtures y el SDK V8; no son decodificación ni mando físico. La confirmación ACTIVAR se exige además del host; la tanda segunda no se activa.

## Red real del análisis

PremiumTV lista: GET 200 (397865 bytes), 1938 entradas observadas. El selector propio, ejecutado sobre ese texto real, produjo una entrada. Caracol listado: 403, causa exacta no determinada. TV en Vivo portada: 200 con muestra 64 KiB; CablevisionHD/Fútbol Libre/DeporTV: 301 no seguidos; Nuvio: manifest público 200, sin streams. Índice público VOD referenciado: 404. Página DW histórica: 404. No se contactaron backend/portal/cuentas/perfiles privados.

DW master: 200, HLS con cinco variantes declaradas; no se infiere resolución desde un nombre. Primer probe con muestra parcial de playlist dio un 404 y no permite determinar caducidad/truncamiento. Tras obtener una playlist completa acotada: 200, 42677 bytes y 302 referencias; marcadores de clave METHOD=NONE. La muestra del segmento recién referenciado devolvió 206, 1024 bytes y sincronía MPEG-TS. Esto no prueba reproducción completa, disponibilidad desde Chile, sonido o derechos. No se descargó un video completo.

Detalle en reports/xuper/evidence/. No sumar las comprobaciones de referencia como pruebas nuevas del runtime de Hydra. REA y los dos probes puros del proveedor son otra clase de evidencia; ver el informe profundo. Los probes usaron solo datos FAKE y no el plugin completo.

## Pendientes

Primera tanda incompleta: una selección experimental, cinco fuentes no integradas. Segunda tanda solo analizada. Faltan importación en KinoTV 0.9.93 (1309), render/foco/mando, reproducción/pistas prolongadas, memoria/temperatura, recuperación y rollback reales. No hay firma de autor; SHA-256 solo comprueba integridad. Nunca declarar aprobado un caso físico por estos resultados.

Las latencias de algunas consultas públicas de desarrollo superaron el timeout de 3 s del perfil del plugin. No equivalen a RTT Android: esa limitación puede impedir iniciar la selección en redes lentas y debe medirse en el dispositivo; no se presenta como rendimiento aprobado.
