# jlcmes.github.io

Mi web personal. La portada es una clase en 3D con mis proyectos escritos en una
pizarra, y hay una versión clásica. Todo en español, inglés y francés, y sin
depender de ningún servicio externo.

## Quiero cambiar…

| Qué | Dónde | Después |
|---|---|---|
| Lo escrito en la pizarra: textos, enlaces, tecnologías, proyectos | [`pizarra/contenido.js`](pizarra/contenido.js) | Nada |
| Las fotos de la pizarra | carpeta `pizarra/fotos/`, y su nombre en `contenido.js` | Nada |
| Las fotos de la tele | carpeta `img/carrusel/`, y su nombre en `contenido.js` | Nada |
| Colores, velocidad, tamaño de la letra y robots pequeños | [`pizarra/ajustes.js`](pizarra/ajustes.js) | Nada |
| BreakABot, el juego que empieza al tocar el robot: dificultad, textos y música | [`juego/ajustes.js`](juego/ajustes.js) | Nada |
| MatchABot, el simulador de robots (`matchabot/`, en inglés, español y francés): juegos, robots, apodos y servidores | [`matchabot/ajustes.js`](matchabot/ajustes.js) | Nada |
| La versión clásica, el CV y la barra de arriba | [`_build/contenido.py`](_build/contenido.py) | Generar |
| Páginas sueltas: traducciones, Eyes Shield, aviso legal | carpeta `_build/paginas/` | Generar |

**Nada**: basta con guardar el cambio en la rama `master`. En uno o dos minutos está publicado.

**Generar**: hay que ejecutar esto y subir también los archivos que cambien. Solo
necesita Python; para los PDF del CV, además, Chrome.

```
python3 _build/build.py --pdf
```

No edites a mano `index.html`, `clasica.html`, `cv.html` ni las carpetas `en/` y
`fr/`: se vuelven a crear cada vez que se genera la web.

## Cambiar un texto desde GitHub, sin instalar nada

1. Abre [`pizarra/contenido.js`](pizarra/contenido.js) y pulsa el lápiz.
2. Cambia el texto que está entre comillas, en los tres idiomas.
3. Pulsa **Commit changes**.
4. Espera un par de minutos y abre https://jlcmes.github.io/?revisar

Con `?revisar` la web repasa el contenido y te avisa de lo que no cuadre: una foto
que no existe, una traducción que falta o la línea en la que sobra una coma. Eso
solo lo ves tú: si la pizarra no puede arrancar, las visitas pasan a la versión clásica.

## Añadir un proyecto

1. En `pizarra/contenido.js`, copia un bloque entero, desde `{` hasta `},`, y cambia el
   `id` y los textos. La pizarra crece y el robot cambia de ruta sin tocar nada más.
2. Para que salga también en la versión clásica, añádelo a `DESTACADOS` en
   `_build/contenido.py` y genera la web.

## Añadir un juego

1. En `pizarra/contenido.js`, la parada `juegos` tiene una captura por juego, con su
   descripción (`texto`) y su enlace (`url`). Caben cuatro capturas, así que para un quinto juego, copia la parada entera y cambia el `id`.
2. En la versión clásica, añádelo a `JUEGOS` en `_build/contenido.py` y genera la web.

Las capturas están en `pizarra/fotos/` y las usan las dos versiones.

## Probarlo antes de publicar

```
python3 -m http.server 8000
```

y abre http://localhost:8000. En tu ordenador los avisos salen siempre, sin `?revisar`.

## Si algo sale mal

Cada cambio queda guardado en el historial de GitHub (**Commits**). Abre el último y
pulsa **Revert** para volver a como estaba.

## Más detalle

- [`pizarra/LEEME.md`](pizarra/LEEME.md): la clase en 3D, con ejemplos, los idiomas y cómo cambiar la letra.
- [`juego/LEEME.md`](juego/LEEME.md): BreakABot, el minijuego.
- [`matchabot/LEEME.md`](matchabot/LEEME.md): MatchABot, el simulador multijugador.
- [`_build/LEEME.md`](_build/LEEME.md): la versión clásica y el CV.
