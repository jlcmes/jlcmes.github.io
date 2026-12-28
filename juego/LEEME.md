# BreakABot, el minijuego

Empieza al tocar el robot 841 de la clase 3D, o su captura en la parada de juegos. Se juega
en la misma pizarra, con lo escrito de fondo, y los robots pequeños que ya estaban en ella
son los primeros en ir a por ti. Al acabar, la cámara enfoca la tele con las fotos y los
pósits. Para compartirlo: `https://jlcmes.github.io/#breakabot`.

## Quiero cambiar…

Todo está en [`ajustes.js`](ajustes.js). Al guardarlo en `master`, en un par de minutos está publicado.

| Qué | Dónde |
|---|---|
| Que sea más fácil o más difícil | `ENEMIGOS` (vida, velocidad y golpe) y `OLEADAS` (cuánto crece todo en cada oleada) |
| Cuánta energía y cuántas mejoras sueltan, y cuánto valen | `energia` y `mejora` en cada enemigo, y `MEJORAS` |
| Tu energía, lo que gastas al moverte y al disparar, y tu velocidad | `JUGADOR` |
| El disparo: alcance, cadencia, anchura | `DISPARO` |
| Cuánto estorban las piezas | `PIEZAS` |
| Las ruedas que te lanzan: velocidad, daño y aviso | `LANZADAS`. Quién lanza y cada cuánto, `tira` y `piezas` en `ENEMIGOS` |
| Cuánto se aclara lo escrito al jugar | `FONDO` |
| La música | `MUSICA`: una melodía por oleada, en orden. Para añadir otra, copia un bloque. La del jefe es `MUSICA_JEFE` |
| El volumen y cuántas veces se repite cada melodía | `SONIDO` |
| El nombre y los textos, en tres idiomas | `TEXTOS` |

Ejemplos:

- Más tranquilo: en `OLEADAS`, `rapidez: 0.02` y `aLaVez: [2, 8]`.
- Que suelten más energía: sube `energia` de los enemigos. Para más ruedas y sensores, `mejora`.
- Que moverse y disparar no gasten: pon a `0` `gastaMoverse` y `gastaDisparar`.
- Un jefe cada tres oleadas: `jefeCada: 3`.

## Cómo está hecho

| Archivo | Qué hace |
|---|---|
| `js/motor.js` | Las reglas, sin dibujo. Cada paso devuelve lo que ha ocurrido |
| `js/escena.js` | El dibujo en 3D: robots, piezas sueltas, ondas, anillo de energía y cámara |
| `js/sonidos.js` | Efectos y música, sintetizados en el navegador |
| `js/principal.js` | Teclado, táctil, marcador y paneles |
| `estilo.css` | El aspecto del marcador, los mandos y los paneles |

La cámara, la luz, el robot y la pizarra los pone `pizarra/js/principal.js`, que carga
todo esto solo cuando alguien toca el robot: la web no tarda más por tener el juego.

El récord se guarda solo en el navegador de cada persona.
