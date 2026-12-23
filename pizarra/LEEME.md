# La pizarra 3D

Versión divertida de la web: los proyectos escritos con rotulador en una pizarra
blanca que se recorre con el scroll. Se entra desde el botón «Hazlo divertido» de
la portada.

## Qué archivo toco para cada cosa

| Quiero cambiar… | Archivo |
|---|---|
| Textos, enlaces, fotos, imanes, orden de las paradas | `contenido.js` |
| Colores, tamaño de la letra, velocidad, cámara | `ajustes.js` |
| Las fotos | carpeta `fotos/` |
| La baraja española | carpeta `cartas/` (SVG de 200 × 308) |
| Los dibujos a rotulador | carpeta `dibujos/` (SVG de líneas, de 24 × 24) |
| Las fotos de la tele, lo que duran y las notas de alrededor | la parada `contacto` de `contenido.js` |
| Los iconos de esas notas | carpeta `iconos/` (SVG cuadrado, de un solo color) |
| Que las etiquetas de Tecnologías se puedan arrastrar | `arrastrarImanes`, en `ajustes.js` |
| Lo que enseña la pantalla de la placa electrónica | `PANTALLAS`, en `js/placa.js` |
| El tipo de letra | ver «Cambiar la letra» |
| El botón de la portada | `btn_pizarra`, en `_build/contenido.py` |

`contenido.js` explica al principio todas las opciones. Nada se coloca a mano: las
fotos, el texto y el camino del robot se reparten solos, y si añades una parada la
pizarra crece. Es siempre horizontal, también en el móvil: el número de columnas se
elige solo (`PROPORCION`, en `ajustes.js`). Si escribes demasiado, la letra se hace más pequeña hasta que cabe.

## Ejemplos

**Añadir una foto.** Cópiala en `fotos/` (con 1000 píxeles de ancho basta) y añade
una línea en la parada, dentro de `fotos`. Caben hasta tres por parada:

```js
{ archivo: 'robot-vex.jpg', alt: 'Robot VEX con pinza' },
```

Con `pie: 'Nuestro robot VEX'` se escribe además un texto en el borde de la foto.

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

**Que escriba más despacio.** Sube `segundosEscribir` en `ajustes.js`.

## Verla en tu ordenador

Al abrir `index.html` con doble clic no funciona, porque el navegador bloquea los
módulos. Desde la carpeta del repositorio:

```
python3 -m http.server 8000
```

y abre http://localhost:8000/pizarra/

## Cambiar la letra

La letra no es una fuente normal, sino el recorrido del rotulador en cada letra
(`letra.json`), para poder escribirla trazo a trazo. Con otra fuente manuscrita:

```
pip install fonttools brotli pillow scikit-image numpy
python3 _build/pizarra/letra.py otra-fuente.ttf pizarra/letra.json
python3 _build/build.py        # el botón de la portada usa la misma letra
```

Funcionan mejor las fuentes de trazo uniforme, como las que imitan un rotulador. Todas
quedan a la misma altura, así que no hay que retocar tamaños. Cada letra se deforma un
poco para que no haya dos iguales; cuánto, se cambia con `temblor` en `ajustes.js`.

## Cómo está hecho

| Archivo de `js/` | Qué hace |
|---|---|
| `principal.js` | Cámara, scroll, robot, enlaces y bucle de dibujo |
| `componer.js` | Coloca el contenido de cada parada |
| `tinta.js` | Los trazos de rotulador |
| `objetos.js` | Fotos, papeles, imanes, notas, teléfono y rotulador |
| `robot.js`, `placa.js`, `tele.js`, `aula.js`, `luz.js` | El robot, la placa, la tele, el aula y la luz |
| `three.min.js` | Biblioteca three.js r188, copiada aquí para no depender de nadie |

- Sin tarjeta gráfica o sin WebGL sale el mismo contenido como página normal.
- Si el dispositivo pide menos movimiento, todo aparece ya escrito y la cámara no vuela.
- En dispositivos lentos baja sola la resolución para que siga fluida.

Licencias: three.js es MIT y la letra sale de Kalam (SIL Open Font License).
Los textos de las licencias están junto a cada archivo.
