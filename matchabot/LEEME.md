# MatchABot, el simulador

Robots educativos en 3D que se programan con bloques o se conducen con teclas y palanca
táctil, en partidas de 1 contra 1 a 4 contra 4. La página es https://jlcmes.github.io/matchabot/
(`matchabot/index.html`). La dirección antigua, `simulador.html`, solo lleva a la nueva.

## Quiero cambiar…

| Qué | Dónde |
|---|---|
| Los textos de la página | `textos.js` |
| Juegos y robots, con sus textos (velocidad, giro, peso), duración, apodos y servidores | `ajustes.js` |
| La música: un tema para la portada y uno por juego | `musica.js`; la banda que los toca está en `js/ambiente.js` |
| Los escenarios: medidas, relieve, zonas, trastos, circuitos y power-ups | `escenarios.js` |
| Reglas, física y sensores | `js/mundo.js` |
| Cómo juegan los bots, también en la sala de espera | `js/bots.js`; `FUERZA` es su nivel, de 0 a 100 |
| El modo práctica: sin bots, sin reloj y sin final | `prac` en `js/sala.js` y `libre` en `js/mundo.js` |
| Las misiones del entrenamiento: textos, campo y objetivo; y qué robots salen | `misiones.js` |
| Cómo se vigila una misión (cumplida, fallada, rondas) y qué bloques no valen | `js/entreno.js` |
| La pantalla del entrenamiento, el progreso y el aviso de resultado | `js/panel-entreno.js` |
| El certificado | `js/certificado.js` |
| Los bloques y los programas de ejemplo | `js/bloques.js`, y lo que hace cada uno en `js/interprete.js` |
| El dibujo de la pista, los trastos y la clase del fondo | `js/decorado.js` |
| Las cámaras, la luz y los efectos | `js/escena.js` |
| Los modelos de los robots | `js/modelos.js`, que reutiliza los de `pizarra/js/` |

## Cómo funciona el multijugador

No hay servidor propio. Los jugadores se mandan mensajes cortos a través de un servidor MQTT
público. Quien crea la partida hace de anfitrión: aplica las reglas y manda la foto de la
partida 15 veces por segundo. Si se va, le releva otro jugador y el partido sigue.

- El primer número del código indica qué servidor de `SERVIDORES` se usa.
- Los servidores públicos son gratuitos y de prueba: pueden caerse o ir lentos. Para usarlo en
  clase con regularidad, monta un Mosquitto con WebSocket y TLS y ponlo el primero.
- La red del centro puede cortar alguno. El de shiftr.io usa el puerto 443, el de cualquier web.
- No se piden nombres ni hay chat: solo viajan apodos hechos con dos palabras y un número, el
  modelo de robot y las posiciones. Aun así, cualquiera que conozca el código puede entrar.
- El programa de cada uno se queda en su navegador. Con **Guardar** se descarga en un archivo.

## El modo entrenamiento

Diez misiones para un solo robot, de tres niveles, sin rivales, sin red y sin reloj a la vista. Se
entra con el botón de la portada o con un enlace directo: `matchabot/?lang=es#training`.

- Solo cuenta el programa: no se puede conducir, y no salen los bloques que dan la respuesta
  hecha (`NO_VALEN`), como «dirección hacia la lata».
- En las misiones de sensores el campo cambia en cada ronda y el mismo programa tiene que
  superar varias seguidas, así que no basta con medir a ojo.
- El programa y la física van a la par, a paso fijo. Un ordenador lento lo ve más despacio, pero
  obtiene el mismo resultado.
- El progreso y el programa de cada misión se guardan solo en ese navegador (`localStorage`,
  clave `matchabot.entreno`). Si el navegador no deja guardar, la lista lo avisa. En un ordenador compartido, **Empezar de nuevo** lo borra todo.
- El certificado es una imagen en A4. El nombre no se guarda ni se envía. Es un diploma para
  motivar, no una prueba: quien sepa tocar `localStorage` puede sacarlo sin hacer las misiones.

Para añadir una misión, copia un bloque de `misiones.js`, donde está explicado cada campo. Ponle
una solución en `_build/matchabot/prueba-misiones.mjs` y ejecuta
`node _build/matchabot/prueba-misiones.mjs`: comprueba en segundos que se puede resolver con los
cuatro robots. Ese archivo sirve de solucionario y está a la vista en el repositorio.

## Los idiomas

Se abre en inglés. Con ES, EN o FR se cambia, y el navegador recuerda la elección. Para mandar
un enlace directamente en español, añade `?lang=es`; en francés, `?lang=fr`. Cada jugador lo ve en su idioma aunque compartan partida, y los programas de bloques
valen en los tres. Cada texto es `{ es: '…', en: '…', fr: '…' }`; en los bloques, `tr('…', '…', '…')`,
en ese orden. Los `data-t` de `index.html` son los nombres de los textos de `textos.js`.

## La música

Son temas propios, escritos con notas en `musica.js`: uno para la portada y uno por juego. Los toca
`js/ambiente.js` con teclado, bajo, acordes y batería; en `SOLISTA` se cambia el teclado por una trompeta. El volumen y cuándo se acelera están en
`SONIDO`, en `ajustes.js`. Los navegadores no dejan sonar nada hasta que se toca la página.

## Añadir un escenario

Copia un bloque de `escenarios.js` en la lista de su juego y cambia los números. No hay que
tocar nada más: la física, los sensores, los bots, el dibujo y el plano salen de ahí.

- En las carreras, separa los tramos que van juntos al menos dos anchos de pista y medio. Si se
  cruzan, uno tiene que pasar 2,5 por encima del otro.
- Un salto necesita una rampa que suba justo antes y, mejor, una zona de turbo.
- Los colores de `base` y `linea` son los que verá el sensor de color.

## Añadir un juego

1. En `ajustes.js`, copia un bloque de `JUEGOS` y cambia los textos.
2. En `escenarios.js`, ponle al menos un escenario; en `js/mundo.js`, añade su `SUELO`, dónde empieza cada robot (`colocaRobot`) y sus `reglas`.
3. En `js/bots.js`, cómo juegan los bots; en `js/decorado.js`, `pintaSuelo`; en
   `js/principal.js`, su `DIBUJO`; y en `js/bloques.js`, al menos un ejemplo.

## Probarlo

```
python3 -m http.server 8000
```

- http://localhost:8000/matchabot/?local conecta pestañas del mismo navegador, sin internet.
- `?mqtt=ws://localhost:9001/mqtt` usa ese servidor en vez de los públicos.

Los bloques son [Blockly](https://blockly.com) 13.5.1 (licencia Apache 2.0, en `lib/blockly/LICENSE`),
el motor sobre el que se hizo Scratch 3. No es Scratch ni está asociado al MIT.
