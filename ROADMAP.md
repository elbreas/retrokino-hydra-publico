# Hoja de ruta basada en evidencia

## Entrega actual: 0.5.1 alpha

Consolida en un solo release la seguridad/núcleo previstos para 0.3, conectores/estado de 0.4 y búsqueda/deduplicación de 0.5. Incluye una primera implementación de panel, CineInfo y pistas, sin declararlas completas en dispositivo. El historial no inventa releases intermedios publicados.

0.5.1 incorpora la revisión REA y corrige identidad, concurrencia, respuesta obsoleta y validación de copias con regresiones reproducibles. No supone haber cumplido la fase de dispositivo.

## 0.6 - compatibilidad y experiencia

Completar la matriz móvil/TV y la comprobación específica de build 1309. Medir frío/caliente, tiempo real hasta video, navegación con mando, memoria/RSS y sesiones prolongadas. Resolver fuentes que no se puedan verificar en el entorno de desarrollo. Importación M3U/EPG y conectores personales requieren fixtures autorizadas.

## 0.7 - contenido y metadatos

Ampliar las fuentes legítimas y el catálogo con atribución por obra. Metadatos/reparto con ids, recomendaciones y trailers autorizados. Comprobar pistas integradas, idiomas, ediciones, SDH/forzados y sincronización, sin atribuir capacidades a partir de nombres de archivo.

## 0.8 - resolución opcional

Experimento separado y desactivado con Torcino únicamente tras consentimiento y revisión de IPC, almacenamiento y ancho de banda. No hace falta añadirlo al perfil base. API 11 sería el mínimo del experimento; el perfil HTTPS puede seguir con API 9.

## 0.9 - candidato de auditoría

Regresión completa, conflictos de ids, expiración, interrupciones del sistema, DNS/redirects/HLS reales, integridad/firma y procedimientos de recuperación. Revisar licencias y obtener procedencia verificable de cada dependencia.

## 1.0 - puerta de aceptación

Solo después de cerrar las pruebas críticas de DEVICE-TESTS.md, confirmar compatibilidad real, documentar limitaciones aceptadas y contar con una distribución mantenible. Ningún porcentaje o puntuación sustituye esa evidencia. La paridad funcional con Xuper y YojaTV se revisa por funciones concretas, no por el tamaño del código.
