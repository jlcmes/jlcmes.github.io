# Cómo actualizar la web y el CV

1. Edita los textos en `contenido.py` (español, inglés y francés juntos).
2. Ejecuta `python3 _build/build.py --pdf` desde la raíz del repositorio.
   Genera `index.html`, `en/`, `fr/`, `cv.html` (y sus versiones) y los PDF del CV en `archivo/`.
   Los PDF necesitan Google Chrome o Chromium instalado.
3. Haz commit de los archivos generados.

GitHub Pages ignora esta carpeta porque empieza por `_`.
