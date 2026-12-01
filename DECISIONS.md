# Actualización 0.6.5

La adición actual y sus límites están en README.md y CONNECTOR-STATUS.md; API 19 se conserva. Dos módulos propios, sin nuevas dependencias externas ni credenciales incluidas. Los documentos anteriores describen la base y se conservan a continuación. Las cifras/evidencias de versiones anteriores no son pruebas de esta versión.

# Decisiones 0.6.3

| Definición | Estado / resolución |
| --- | --- |
| Conteo Xuper | Resuelto sobre export 3.1.17: 12 adaptadores live, 10 familias agrupando slots; proveedores backend desconocidos |
| Tandas | Resuelto: 6 + 6; análisis de todas, implementación separada |
| Primera tanda | Parcial: una selección experimental, cinco bloqueadas/pendientes |
| PremiumTV completa | No integrada: 1.938 entradas públicas no acreditan autorización |
| Activación | Implementada: origen exacto y texto ACTIVAR; host solo no activa |
| HLS | Implementado perfil claro acotado; master conservado; hijos/decodificador por validar |
| Caracol | Bloqueada: 403 observado, DRM/entitlements y acceso autorizado pendientes |
| Segunda tanda | No aplicada; espera revisión del usuario |
| API / dependencia | API 19; sin Xuper instalado obligatorio, Telegram, helper o APK requerida |
| Distribución | Manual para revisión; versión anterior conservada |
| Seguridad | No se copian sesiones, cuentas compartidas, salts ni identidad de app |
| Licencia | Original Hydra UNLICENSED conservada; sin atribuir derechos sobre terceros |
| Pruebas físicas | Pendientes; fixtures/SDK/red diferenciados |
