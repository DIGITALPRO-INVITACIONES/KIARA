# Mi biblioteca

Lector de libros en PDF, fácil de usar: estantes, letra grande ajustable, fondo blanco, sepia o noche, marcadores, índice, búsqueda y memoria de la última página leída.

## Cómo abrirla

Es una página web sin instalación ni compilación. Desde esta carpeta:

```
python3 -m http.server 8000
```

y abre `http://localhost:8000`. No funciona abriendo `index.html` con doble clic.

## Dónde se guardan los libros

- **Como artefacto de Claude:** en la nube del artefacto, y se ven en todos los aparatos de la persona.
- **En cualquier otro sitio:** solo en el navegador de cada aparato (IndexedDB). No hay cuentas ni servidor.

Este repositorio no incluye los libros personales. Solo trae un ejemplo, *La Tabla de Esmeralda*, cuyo texto latino es de dominio público.

## Archivos

- `index.html`, `estilo.css`: la página y su diseño.
- `app.js`: biblioteca, guardado y lector.
- `texto.js`: convierte las páginas del PDF en párrafos.
- `pdf.min.js`, `pdf.worker.min.js`: [PDF.js](https://github.com/mozilla/pdf.js) 3.11.174, licencia Apache 2.0 (`LICENSE-pdfjs.txt`).
- `libro-ejemplo/`: el libro de ejemplo y el programa que lo genera.
