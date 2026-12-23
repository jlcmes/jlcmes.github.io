# Cómo actualizar la web y el CV

1. Edita los textos en `contenido.py` (español, inglés y francés juntos).
2. Ejecuta `python3 _build/build.py --pdf` desde la raíz del repositorio.
   Genera la portada en 3D (`index.html`), la web clásica (`clasica.html`), el CV (`cv.html`),
   sus versiones en `en/` y `fr/`, las páginas sueltas y los PDF del CV en `archivo/`.
   Los PDF necesitan Google Chrome o Chromium instalado.
3. Haz commit de los archivos generados.

GitHub Pages ignora esta carpeta porque empieza por `_`.

## Dónde está cada texto

| Texto | Archivo |
|---|---|
| Web clásica, CV, barra de arriba, título y descripción de las páginas | `_build/contenido.py` |
| Lo escrito en la pizarra de la portada en 3D | `pizarra/contenido.js` (guía en `pizarra/LEEME.md`) |
| Páginas sueltas (traducciones, Eyes Shield, aviso legal) | `_build/paginas/` |

Si solo cambias algo de `pizarra/`, no hace falta ejecutar nada.
