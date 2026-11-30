# Cambios

## 0.6.2 alpha

Fuente NASA con seis documentales oficiales, búsqueda/fichas/carrusel, MP4 alternativos y subtítulos declarados; separación de hosts por proveedor y salud/diagnóstico para NASA. Doce pruebas Node nuevas, seis salidas resolve y 18 transiciones de pantalla adicionales. 19 muestras HTTPS de red.

# Cambios

## 0.6.1 alpha

Respaldo de catálogo con dos espejos explícitos; CineInfo con créditos musicales, personajes y tiempos declarados asociados a edición/episodio. Diez regresiones nuevas y cuatro paneles contextuales validados con SDK. Ver UPDATE-0.6.1.md.

# Registro de cambios

## 0.6.0 — Thousand Sunny alpha

- Pantalla propia, cinco destinos de navegación, inicio con imágenes, fichas, búsqueda filtrada y paginación.
- Favoritos y recientes locales con límites y validación; fallo de persistencia comunicado al guardar favoritos.
- Catálogo abierto ampliado de 6 a 15 películas, conservando referencias anteriores y Caminandes.
- Snapshot de imágenes y archivos desde API del titular: corregidas URLs que confundían UUID del video con UUID del archivo.
- Selector de copias con huella de URL: si la copia desaparece, se informa en vez de reproducir otra por posición.
- Alternativas diferidas con pistas propias; normalización de referencias de copias para fichas, panel y eventos del reproductor.
- Separación de fallos de reproducción y circuito de catálogo/red. Una copia fallida no pone en pausa todo el catálogo.
- API 19 para `AppBar.mergeWithKinoBar` y `Scaffold.onBack`; uso de `kino.fetch.maxBytes`, rechazo de respuestas truncadas, límites de estado y claves únicas en carruseles.
- 33 nuevos tests Node respecto de 0.5.1, 3 nuevos tests Python, 76 comprobaciones de pantallas. Nuevas mediciones de red y REA, sin afirmar pruebas Android inexistentes.

## 0.5.1 — Base preservada

110 tests Node, 29 Python y 28 salidas verificadas con SDK. Correcciones de identidad/año, invalidación, aislamiento de resultados, presupuestos y transporte. Respaldo completo externo y paquete previo en backup/.

## 0.5.0 y 0.2.0

Antecedentes conservados en respaldos y evidencias históricas; no se reconstruyó el proyecto desde cero. No sumar esos resultados como pruebas nuevas de 0.6.0.
