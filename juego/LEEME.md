# BreakABot, el minijuego

Está escondido: se entra tocando el robot 841 en la clase 3D.

`juego.html` (y `en/`, `fr/`): el robot 841 se defiende en la pizarra de los demás robots
con las ondas de su sensor de ultrasonidos. Los robots, el aula y la letra son los de la
clase 3D: si cambias uno en `pizarra/js/`, cambia también aquí.

## Quiero cambiar…

Todo está en [`ajustes.js`](ajustes.js). Al guardarlo en `master`, en un par de minutos está publicado.

| Qué | Dónde |
|---|---|
| Que sea más fácil o más difícil | `ENEMIGOS` (vida, velocidad y golpe) y `OLEADAS` (cuánto crece todo en cada oleada) |
| Cuántas mejoras sueltan y cuánto valen | `mejora` en cada enemigo, y `MEJORAS` |
| Tu vida y tu velocidad | `JUGADOR` |
| El disparo: alcance, cadencia, anchura | `DISPARO` |
| Cuánto estorban las piezas | `PIEZAS` |
| Tamaño de la pizarra | `CAMPO` |
| La música | `MUSICA`: una melodía por oleada, en orden. Para añadir otra, copia un bloque. La del jefe es `MUSICA_JEFE` |
| El volumen y cuántas veces se repite cada melodía | `SONIDO` |
| El nombre y los textos, en tres idiomas | `TEXTOS` |
| Título de la pestaña y descripción | `titulo_juego` y `desc_juego` en `_build/contenido.py`, y generar la web |

Ejemplos:

- Más tranquilo: en `OLEADAS`, `rapidez: 0.02` y `aLaVez: [2, 8]`.
- Que salgan más pilas y sensores: sube `mejora` de los enemigos a `0.5`.
- Un jefe cada tres oleadas: `jefeCada: 3`.

## Cómo está hecho

| Archivo | Qué hace |
|---|---|
| `js/motor.js` | Las reglas, sin dibujo. Cada paso devuelve lo que ha ocurrido |
| `js/escena.js` | El dibujo en 3D: robots, piezas sueltas, ondas, anillo de vida y cámara |
| `js/sonidos.js` | Efectos y música, sintetizados en el navegador |
| `js/principal.js` | Teclado, táctil, marcador y paneles |
| `estilo.css` | El aspecto del marcador, los mandos y los paneles |

Con `juego.html?prueba` el juego no corre solo: se avanza desde la consola con
`juego.paso(1/60)`, y así se puede probar por programa.

El récord se guarda solo en el navegador de cada persona.
