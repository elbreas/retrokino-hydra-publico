# Actualización 0.6.5

La adición actual y sus límites están en README.md y CONNECTOR-STATUS.md; API 19 se conserva. Dos módulos propios, sin nuevas dependencias externas ni credenciales incluidas. Los documentos anteriores describen la base y se conservan a continuación. Las cifras/evidencias de versiones anteriores no son pruebas de esta versión.

# Arquitectura 0.6.3

26 módulos ES → plugin.js legible/determinista → único .kinoplugin de cuatro archivos. Los módulos premium-data.js/premium.js son originales de Hydra. premium-data fija una sola URL HLS y describe la primera tanda; no contiene código, cuentas ni perfiles de Xuper. premium.js selecciona una entrada M3U por URL exacta, valida manifests y expone el conector experimental.

El conector está registrado pero no publica entradas hasta encontrar origen exacto y confirmación ACTIVAR en ajustes. La huella de configuración invalida caché/modelos; resolver vuelve a comprobar que siga activo. Solo al resolver se consulta el master HTTPS, sin cookies, redirects ni reintentos. Se valida el master y sus URIs contra el prefijo permitido; los recursos que posteriormente carga el reproductor son otra frontera. No se persisten segmentos de directo.

CORE: core/util/plugin. SHIELD: shield y validadores específicos. FUSION: connectors/fusion/content. HEALTH: health, con circuitos y playback separados. RESOLVER: resolver/premium/nasa. VISION/AUDIO/SUBS: vision/tracks. CINEINFO: cineinfo/context/ui. CACHE: LRU/single-flight. UI: screen/library. DIAGNOSTICS: códigos locales. UPDATER: scripts de paquete/hash, instalación manual.

Límites conservados: concurrencia 1–3 (2 por defecto), hasta 2/host y cola 32; presupuesto 12 s catálogo/15 s resolve, hasta 12 intentos, timeout por fetch ≤3 s. JSON/texto de transporte ≤512 KiB nativos y 262144 caracteres; texto truncado se rechaza. Selector M3U puro ≤512 KiB/10000 líneas; HLS ≤256 KiB/2000 líneas/200 URIs. LRU contabilizada 256 KiB/40 entradas, TTL configurable. Los límites no son mediciones de RAM Android.

CineInfo continúa usando datos declarados por edición/episodio, favoritos/recientes contienen referencias locales y no historia sincronizada global. El reproductor sigue siendo Kino. Segunda tanda presente solo en el informe de análisis, sin código/hosts activados.
