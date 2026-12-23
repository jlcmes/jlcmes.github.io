# Cómo actualizar la web y el CV

1. Edita los textos en `contenido.py` (español, inglés y francés juntos).
2. Ejecuta `python3 _build/build.py --pdf` desde la raíz del repositorio.
   Genera `index.html`, `en/`, `fr/`, `cv.html` (y sus versiones) y los PDF del CV en `archivo/`.
   Los PDF necesitan Google Chrome o Chromium instalado.
3. Haz commit de los archivos generados.

GitHub Pages ignora esta carpeta porque empieza por `_`.

La pizarra 3D no se genera con este programa: tiene su propio contenido en `pizarra/contenido.js`
y su guía en `pizarra/LEEME.md`. Aquí solo está el texto del botón que lleva a ella (`btn_pizarra`).
