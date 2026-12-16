# ScanBrowser

Una experiencia web inspirada en los navegadores de escritorio, con pestañas,
barra de direcciones, marcadores y una nueva pestaña para explorar.

## Ejecutar

Abre `index.html` en un navegador moderno o sirve esta carpeta con cualquier
servidor estático, por ejemplo:

```sh
python3 -m http.server 8000
```

Después visita `http://localhost:8000`.

## Búsqueda y páginas web

Las búsquedas se dirigen a la página pública de Bing (`bing.com/search`). La
API clásica de Bing Search fue retirada por Microsoft en 2025, por lo que este
proyecto no requiere ni expone una clave API.

ScanBrowser es una aplicación web, no un motor de navegador independiente. El
navegador limita la carga de sitios externos dentro de marcos; si una página no
se muestra, usa «Abrir en una pestaña nueva».

## Funciones

- Pestañas con navegación atrás, adelante y recarga.
- Búsqueda Bing desde la página de inicio o la barra de direcciones.
- Accesos rápidos y marcadores guardados localmente.
- Tema claro/oscuro y atajos `Ctrl/⌘ + L` y `Ctrl/⌘ + T`.
- Autor: Darklord523
