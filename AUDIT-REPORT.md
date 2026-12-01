# Auditoría propia 0.6.3

Se continuó 0.6.2 en una copia y se analizó Xuper 3.1.17 antes de repartir fuentes. La revisión del proveedor y sus límites están en reports/xuper/, con conteo correcto y bloqueos; no es certificación ni ejecución de sus servicios privados.

Correcciones/controles propios: selección por URL exacta (no nombre de canal); parser de encabezados M3U con atributos inertes; sin opciones de cookies/VLC/Kodi/EPG; transporte de texto con límites y rechazo de truncamiento; HLS limitado a origen/prefijo, con URI externas, variables, claves cifradas y METHOD duplicados rechazados; master preservado para no perder grupos de pistas; activación doble y configuración invalidada; cuarentena limitada al conector.

La comparación del parser con la lista real detectó encabezados con atributos y se corrigió con regresión. El parser seleccionó una sola entrada de las 1.938 observadas. El probe de red inicial usaba una muestra parcial y confundía METHOD=NONE con cifrado; se corrigió el probe y se documentó el 404 sin atribuirle causa. La verificación completa posterior obtuvo playlist 200 y muestra de segmento 206; no se declara reproducción física.

Faltan las otras cinco integraciones de la tanda, acceso autorizado/DRM de Caracol, todos los hijos futuros HLS, validación de procedencia definitiva, hardware y pruebas prolongadas. El conector queda experimental por defecto. Segunda tanda no aplicada. Resultados propios: TEST-REPORT.md; análisis estático: REA-AUDIT.md.
