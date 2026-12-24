# MatchABot, el simulador

Robots educativos en 3D que se programan con bloques o se conducen con teclas y palanca
táctil, en partidas de 1 contra 1 a 4 contra 4. La página es `simulador.html`.

## Quiero cambiar…

| Qué | Dónde |
|---|---|
| Textos, robots (velocidad, giro, peso), duración, apodos y servidores | `ajustes.js` |
| Los escenarios: medidas, relieve, zonas, trastos, circuitos y power-ups | `escenarios.js` |
| Reglas, física y sensores | `js/mundo.js` |
| Cómo juegan los bots | `js/bots.js`; `FUERZA` es su nivel, de 0 a 100 |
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

- http://localhost:8000/simulador.html?local conecta pestañas del mismo navegador, sin internet.
- `?mqtt=ws://localhost:9001/mqtt` usa ese servidor en vez de los públicos.

Los bloques son [Blockly](https://blockly.com) 13.5.1 (licencia Apache 2.0, en `lib/blockly/LICENSE`),
el motor sobre el que se hizo Scratch 3. No es Scratch ni está asociado al MIT.
