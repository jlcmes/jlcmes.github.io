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

Si solo cambias textos o fotos de `pizarra/`, no hace falta ejecutar nada. Si cambias las medidas
o la luz del aula, hay que volver a calcularla con `node _build/luz/hornear.mjs` (ver «La luz del
aula» en `pizarra/LEEME.md`).

## La web clásica (2D)

- Es una pizarra con marco verde, y de tiza si el dispositivo está en modo oscuro. Los estilos están
  en `assets/site.css`, en el apartado «versión 2D».
- Los títulos a rotulador se generan solos con los trazos de `pizarra/letra.json`.
- La línea negra que une las secciones es el borde de cada una, así que se adapta sola a su tamaño.
- Las fotos de la portada están en `img/carrusel/`, y las capturas del Corrector y el Anonimizador, en
  `img/capturas/`. Son copias reducidas de las de `pizarra/fotos/`.
