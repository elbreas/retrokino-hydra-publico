# Actualización 0.6.5

La adición actual y sus límites están en README.md y CONNECTOR-STATUS.md; API 19 se conserva. Dos módulos propios, sin nuevas dependencias externas ni credenciales incluidas. Los documentos anteriores describen la base y se conservan a continuación. Las cifras/evidencias de versiones anteriores no son pruebas de esta versión.

# Compatibilidad 0.6.3

Objetivo: KinoTV 0.9.93 (1309) móvil/TV. API 19 conservada, por barra compacta/Back; mínimo documental 0.9.81. No se elevó a 30 por la versión del plugin estudiado. SDK oficial fijado en evidence/upstream-pins.json; validación de JSON/V8 aprobada, no render/DRM/decodificación nativos.

El transporte text usa maxBytes/truncated disponibles en el perfil actual. Un único campo opcional se añade a la lista existente de servidores; se mantienen 12 ajustes nativos. Sin consumes/provides, identidad, browser, DRM ni resolutores externos. La selección soporta HLS claro por HTTPS; Caracol usa otro mecanismo y no se simula su soporte.

Pendientes físicos: importación en 1309, mando, Back, persistencia, reproducción/sonido/subtítulos, RTT real, memoria y recuperación. Un master/segmento 2xx no prueba reproducción prolongada. Rollback: backup/retrokino-hydra-0.6.2.kinoplugin.
