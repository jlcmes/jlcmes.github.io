# La clase en 3D

Es la portada de la web, en español (`index.html`), inglés (`en/`) y francés (`fr/`):
los proyectos escritos con rotulador en una pizarra que se recorre con el scroll.
La web de siempre está en `clasica.html`, y se llega desde la barra de arriba.

## Qué archivo toco para cada cosa

| Quiero cambiar… | Archivo |
|---|---|
| Textos, enlaces, fotos, imanes, orden de las paradas | `contenido.js` |
| Colores, tamaño de la letra, velocidad, cámara | `ajustes.js` |
| Las fotos | carpeta `fotos/` |
| La baraja española | carpeta `cartas/` (SVG de 200 × 308) |
| Los dibujos a rotulador | carpeta `dibujos/` (SVG de líneas, de 24 × 24) |
| Las fotos de la tele, lo que duran y los rótulos de neón (`neon` es su color) | la parada `contacto` de `contenido.js` |
| Los iconos de esos rótulos | carpeta `iconos/` (SVG cuadrado, de un solo color) |
| El pitido del robot y su volumen | `ROBOT`, en `ajustes.js` |
| La línea negra que sigue el robot | `LINEA`, en `ajustes.js` (ancho y curvas) |
| Las mesas con ordenadores: cuántos por fila y distancia a la pizarra | `MESAS`, en `ajustes.js` |
| La hora del aula (día, tarde o noche) y cómo se ve cada una | `HORA` y `MOMENTOS`, en `ajustes.js` |
| Hacia dónde entra el sol | `LUZ`, en `ajustes.js`, y después calcular la luz (ver «La luz del aula») |
| Los robots pequeños: cuántos salen, cuáles y a qué velocidad | `VISITAS`, en `ajustes.js` (`cuantas: 0` los quita) |
| Con cuánto detalle se dibuja en el móvil | `MOVIL`, en `ajustes.js` |
| Que las etiquetas de Tecnologías se puedan arrastrar | `arrastrarImanes`, en `ajustes.js` |
| Lo que enseña la pantalla de la placa electrónica | `PANTALLAS`, en `js/placa.js` |
| El tipo de letra | ver «Cambiar la letra» |
| La barra de arriba, el título de la página y el botón de la web clásica | `_build/contenido.py`, y después `python3 _build/build.py` |

`contenido.js` explica al principio todas las opciones. Nada se coloca a mano: las
fotos, el texto y el camino del robot se reparten solos, y si añades una parada la
pizarra crece. Es siempre horizontal, también en el móvil: el número de columnas se
elige solo (`PROPORCION`, en `ajustes.js`). Si escribes demasiado, la letra se hace más pequeña hasta que cabe.

## Ejemplos

**Añadir una foto.** Cópiala en `fotos/` (con 1000 píxeles de ancho basta, y en WebP
pesa la mitad que en JPG, aunque valen los dos) y añade
una línea en la parada, dentro de `fotos`. Caben hasta cuatro por parada:

```js
{ archivo: 'robot-vex.jpg', alt: 'Robot VEX con pinza' },
```

Con `pie: 'Nuestro robot VEX'` se escribe además un texto en el borde de la foto.
Con `url: 'https://…'`, la foto se puede pulsar y lleva a esa dirección.
Con `texto: '…'`, la descripción se escribe debajo de la foto. Así está hecha la parada de juegos.

**Añadir un proyecto.** Copia un bloque de `PARADAS` y cambia el `id`, que no puede
repetirse:

```js
{
  id: 'mi-proyecto',
  titulo: 'Mi proyecto',
  subtitulo: 'Una frase',
  color: 'azul',
  lineas: ['Primera idea', 'Segunda idea'],
  fotos: [{ archivo: 'mi-foto.jpg', alt: 'Qué se ve en la foto' }],
  enlaces: [{ texto: 'Ver', url: 'https://…' }],
},
```

**Cambiar la melodía de un robot pequeño.** En `ajustes.js`, con el nombre de las notas,
la octava y, si dura más de un pulso, los pulsos:

```js
{ que: 'bicho', pulso: 0.07, melodia: 'la5 re6 la5 re6 fa#6 la6:2' },
```

## BreakABot

Al tocar el robot 841 empieza BreakABot, y se juega en la misma pizarra, encima de lo
escrito. También se entra desde su captura, en la parada de juegos, y con la dirección
acabada en `#breakabot`. Para cambiarlo, ver [`juego/LEEME.md`](../juego/LEEME.md).

## Los tres idiomas

Los tres salen del mismo `contenido.js`. Un texto se escribe una vez si es igual en
todos, o uno por idioma:

```js
imanes: ['Python', { es: 'Redes', en: 'Networking', fr: 'Réseaux' }],
titulo: { es: 'Mi proyecto', en: 'My project', fr: 'Mon projet' },
```

Si falta un idioma, sale el español.

## Verla en tu ordenador

Al abrir la página con doble clic no funciona, porque el navegador bloquea los
módulos. Desde la carpeta del repositorio:

```
python3 -m http.server 8000
```

y abre http://localhost:8000/. Abajo a la izquierda sale un aviso si algo de `contenido.js` no cuadra.

## Cambiar la letra

La letra no es una fuente normal, sino el recorrido del rotulador en cada letra
(`letra.json`), para poder escribirla trazo a trazo. Con otra fuente manuscrita:

```
pip install fonttools brotli pillow scikit-image numpy
python3 _build/pizarra/letra.py otra-fuente.ttf pizarra/letra.json
python3 _build/build.py        # el botón de la web clásica usa la misma letra
```

Funcionan mejor las fuentes de trazo uniforme, como las que imitan un rotulador. Todas
quedan a la misma altura, así que no hay que retocar tamaños. Cada letra se deforma un
poco para que no haya dos iguales; cuánto, se cambia con `temblor` en `ajustes.js`.

## La luz del aula

Las sombras suaves y el sol de paredes, suelo, techo y mesas no se calculan en el navegador:
están guardados en `luz/`. Los calcula un script que sigue el camino de la luz por el aula,
con Node (sin instalar nada) y Google Chrome o Chromium para guardar la imagen:

```
node _build/luz/hornear.mjs             # las cuatro: unos 10 minutos
node _build/luz/hornear.mjs --rapido    # con más ruido, para probar: menos de un minuto
node _build/luz/hornear.mjs alta-noche  # solo una (ancha o alta, dia o noche)
```

Hay que repetirlo si cambian las medidas del aula, el número de paradas o de enlaces de la
tele, `MESAS`, `LUZ`, o el color de los neones o de las paredes. Con `?revisar` sale un aviso si
las medidas ya no coinciden; mientras tanto, el aula se ve con una luz uniforme. Los textos,
las fotos y `MOMENTOS` se pueden cambiar sin recalcular nada. Cuánta luz da cada cosa está
en `MOMENTOS`, al principio del script.

«Tarde» usa la luz de «día» con otro color. Para ver un momento concreto, añade
`?momento=dia`, `?momento=tarde` o `?momento=noche` a la dirección.

## Cómo está hecho

| Archivo de `js/` | Qué hace |
|---|---|
| `base.js` | Idioma y rutas de los archivos |
| `principal.js` | Cámara, scroll, robot, enlaces y bucle de dibujo |
| `componer.js` | Coloca el contenido de cada parada |
| `adelanta.js` | Pide y descomprime las fotos cuanto antes, sin parar la página |
| `tinta.js` | Los trazos de rotulador |
| `neon.js` | Los rótulos de neón de la última parada, a partir de un SVG |
| `plano.js`, `puesto.js`, `formas.js` | Las medidas del aula y las piezas de un puesto con ordenador. También los usa el script de la luz |
| `hora.js` | Qué momento del día es en el aula |
| `objetos.js` | Fotos, papeles, imanes, notas, teléfono y rotulador |
| `vigilar.js`, `revisar.js` | Avisan si hay un error al editar (en tu ordenador o con `?revisar`) |
| `musica.js` | Los pitidos del robot |
| `visitas.js` | Los robots pequeños: sus modelos, cómo buscan un hueco libre y cómo se mueven |
| `robot.js`, `placa.js`, `tele.js`, `aula.js`, `luz.js` | El robot, la placa, la tele, el aula y la luz |
| `three.min.js` | Biblioteca three.js r188, copiada aquí para no depender de nadie |

- Sin WebGL sale el mismo contenido como página normal, y sin JavaScript, la web clásica.
- Al cambiar de idioma o volver desde otra página, sigues en la misma parada.
- Si el dispositivo pide menos movimiento, todo aparece ya escrito y la cámara no vuela.
- En dispositivos lentos baja sola la resolución para que siga fluida.
- En el móvil, durante el vuelo de entrada, la pizarra es una foto de sí misma hecha en ese momento
  (`ponFoto`, en `principal.js`), con menos resolución y texturas más pequeñas. Al llegar se cambia por la de verdad.
- Las fotos de la tele acabadas en `-1600` se cambian en el móvil por las `-800`, si existen.

Licencias: three.js es MIT y la letra sale de Kalam (SIL Open Font License).
Los textos de las licencias están junto a cada archivo.
