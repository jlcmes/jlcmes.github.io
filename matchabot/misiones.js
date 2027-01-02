/* ============================================================================
   LAS MISIONES DEL MODO ENTRENAMIENTO
   Una detrás de otra, de fácil a difícil. Solo cuentan los programas: aquí no se conduce.
   Para hacer una nueva, copia un bloque y cambia los números. Las medidas son las de
   escenarios.js: el centro es 0, 0; 1 = 20 cm; los ángulos, en grados y hacia la izquierda.

   id        con este nombre se guarda el progreso: no lo cambies una vez publicada
   nivel     0, 1 o 2: el número de NIVELES
   nombre, objetivo, pista      los textos. La pista está plegada hasta que se pide
   segundos  lo que dura como mucho cada ronda (no se enseña ningún reloj)
   rondas    cuántas veces seguidas tiene que salirle al mismo programa. Como el campo cambia
             de una a otra, no vale medir a ojo: hay que usar los sensores
   pide      bloques obligatorios [tipo de bloque]. maxBloques: con cuántos hay que resolverla
   campo     función (ronda, suerte) → cómo es la mesa. «suerte» va de 0 a 1 y cambia en cada
             intento. Devuelve:
     W, H     medidas, si no son 8 y 5 (como en escenarios.js). base: color del suelo
     salida   [x, y, ángulo] del robot
     manchas  [color, x, y, ancho, alto] o [color, x, y, radio]. Pinta cada una sobre la anterior
     camino   [[x, y], …] por donde pasa la línea que ve el siguelíneas
     linea    color que ve el siguelíneas: 'negro' si no se pone
     muros    [x, y, ancho, alto]
     latas    [[x, y], …]
     logro    qué hay que conseguir. Se cumple cuando se cumple todo lo que lleva:
       meta      [x, y, ancho, alto]: estar dentro y parado. Con paso: true basta con llegar
       visita    [[x, y], …]: pasar antes por esos sitios, en cualquier orden
       error     [x, y, ancho, alto]: si entra aquí, se ha equivocado
       paraEn    color del suelo en el que tiene que quedarse parado
       frena     [mínimo, máximo]: parado a esos centímetros de lo que tenga delante
       semaforo  segundos quieto con el LED rojo antes de salir con el LED verde
       despeja   radio del círculo negro del que hay que sacar las latas sin salirse
       sinTocar  true si no puede tocar ningún muro
   Después de cambiar algo, comprueba que se puede resolver: node _build/matchabot/prueba-misiones.mjs
   ========================================================================== */
import { traducir } from './js/idioma.js';

/* los robots de este modo, con su placa. Son los de base Arduino y el de micro:bit (ajustes.js) */
export const ROBOTS_ENTRENO = { coche: 'Arduino', mbot: 'Arduino', arana: 'Arduino', micro: 'micro:bit' };

export const NIVELES = traducir([
  { es: 'Moverse', en: 'Moving', fr: 'Se déplacer' },
  { es: 'Usar los sensores', en: 'Using sensors', fr: 'Utiliser les capteurs' },
  { es: 'Retos', en: 'Challenges', fr: 'Défis' },
]);

const mezcla = (a, b, s) => a + (b - a) * s;                    // un número entre a y b
const otro = (s, k) => (s * 7.13 + k * 0.381) % 1;              // otra suerte distinta para cada ronda

export const MISIONES = traducir([
  { id: 'primeros', nivel: 0, segundos: 30,
    nombre: { es: 'Primeros pasos', en: 'First steps', fr: 'Premiers pas' },
    objetivo: { es: 'Avanza y aparca dentro de la zona verde.', en: 'Drive forward and park inside the green area.', fr: 'Avancez et garez-vous dans la zone verte.' },
    pista: { es: 'Usa «ir hacia adelante al 60 % durante 1 s» y cambia los segundos hasta que llegue.', en: 'Use “go forward at 60 % for 1 s” and change the seconds until it gets there.', fr: 'Utilisez « aller en avant à 60 % pendant 1 s » et changez les secondes jusqu’à ce qu’il arrive.' },
    campo: () => ({ salida: [-5, 0, 0], manchas: [['verde', 3, 0, 2.8, 2.8]], logro: { meta: [3, 0, 2.8, 2.8] } }) },

  { id: 'giro', nivel: 0, segundos: 40,
    nombre: { es: 'La curva', en: 'The corner', fr: 'Le virage' },
    objetivo: { es: 'Pasa por la zona azul, gira y aparca en la verde.', en: 'Go through the blue area, turn and park in the green one.', fr: 'Passez par la zone bleue, tournez et garez-vous dans la verte.' },
    pista: { es: 'Son tres órdenes seguidas: avanzar, girar 90 grados y volver a avanzar. ¿Hacia qué lado gira el robot?', en: 'Three steps in a row: go forward, turn 90 degrees and go forward again. Which way does the robot turn?', fr: 'Trois ordres de suite : avancer, tourner de 90 degrés et avancer encore. De quel côté tourne le robot ?' },
    campo: () => ({ salida: [-5, -2.8, 0], manchas: [['azul', 2.5, -2.8, 2.4, 2.4], ['verde', 2.5, 2.8, 2.8, 2.8]], logro: { visita: [[2.5, -2.8]], meta: [2.5, 2.8, 2.8, 2.8] } }) },

  { id: 'cuadrado', nivel: 0, segundos: 60, pide: ['r_repite'], maxBloques: 6,
    nombre: { es: 'El cuadrado', en: 'The square', fr: 'Le carré' },
    objetivo: { es: 'Pasa por las tres esquinas azules y vuelve a la verde. Usa «repetir» y 6 bloques como mucho.', en: 'Go through the three blue corners and back to the green one. Use “repeat” and 6 blocks at most.', fr: 'Passez par les trois coins bleus et revenez au vert. Utilisez « répéter » et 6 blocs au maximum.' },
    pista: { es: 'Los cuatro lados son iguales: avanzar y girar. Escríbelo una vez y repítelo 4 veces.', en: 'All four sides are the same: go forward and turn. Write it once and repeat it 4 times.', fr: 'Les quatre côtés sont identiques : avancer et tourner. Écrivez-le une fois et répétez-le 4 fois.' },
    campo: () => ({ salida: [-2.6, -2.6, 0], manchas: [['verde', -2.6, -2.6, 2.6, 2.6], ['azul', 2.6, -2.6, 2, 2], ['azul', 2.6, 2.6, 2, 2], ['azul', -2.6, 2.6, 2, 2]], logro: { visita: [[2.6, -2.6], [2.6, 2.6], [-2.6, 2.6]], meta: [-2.6, -2.6, 2.6, 2.6] } }) },

  { id: 'semaforo', nivel: 0, segundos: 40,
    nombre: { es: 'El semáforo', en: 'The traffic light', fr: 'Le feu tricolore' },
    objetivo: { es: 'Enciende el LED rojo y espera 3 segundos. Ponlo en verde y entonces aparca en la zona verde.', en: 'Turn the LED red and wait 3 seconds. Turn it green and then park in the green area.', fr: 'Allumez la LED rouge et attendez 3 secondes. Passez-la au vert, puis garez-vous dans la zone verte.' },
    pista: { es: 'El LED está en «Luz y sonido» y la espera, en «Control». El orden importa.', en: 'The LED is in “Lights and sound” and the wait is in “Control”. Order matters.', fr: 'La LED est dans « Lumière et son » et l’attente dans « Contrôle ». L’ordre compte.' },
    campo: () => ({ salida: [-5, 0, 0], manchas: [['negro', -3.6, 0, 0.35, 3.4], ['verde', 3, 0, 2.8, 2.8]], logro: { semaforo: 3, meta: [3, 0, 2.8, 2.8] } }) },

  { id: 'freno', nivel: 1, segundos: 30, rondas: 3,
    nombre: { es: 'Freno automático', en: 'Automatic brake', fr: 'Freinage automatique' },
    objetivo: { es: 'Párate a entre 5 y 20 cm del muro, sin tocarlo. En cada ronda el muro está en otro sitio.', en: 'Stop between 5 and 20 cm from the wall without touching it. The wall moves every round.', fr: 'Arrêtez-vous entre 5 et 20 cm du mur, sans le toucher. Le mur change de place à chaque manche.' },
    pista: { es: 'Avanza, espera hasta que el ultrasonido marque menos de un número y para los motores. Si frena tarde, sube el número o baja la velocidad.', en: 'Go forward, wait until the ultrasonic distance is less than a number and stop the motors. If it brakes late, raise the number or go slower.', fr: 'Avancez, attendez que la distance ultrasons soit inférieure à un nombre et arrêtez les moteurs. S’il freine tard, augmentez le nombre ou ralentissez.' },
    campo: (k, s) => { const x = [mezcla(-1.5, 0.5, s), mezcla(4.5, 6, s), mezcla(1, 4, s)][k]; return { salida: [-6, 0, 0], muros: [[x + 0.5, 0, 1, 6]], logro: { frena: [5, 20], sinTocar: true } }; } },

  { id: 'rojo', nivel: 1, segundos: 30, rondas: 3,
    nombre: { es: 'Alto en el rojo', en: 'Stop on red', fr: 'Arrêt sur le rouge' },
    objetivo: { es: 'Párate encima de la franja roja. ¡Que no te engañe la azul!', en: 'Stop on the red strip. Don’t let the blue one fool you!', fr: 'Arrêtez-vous sur la bande rouge. Ne vous laissez pas piéger par la bleue !' },
    pista: { es: 'El sensor de color mira el suelo, debajo del morro. Avanza y espera hasta que el suelo sea rojo.', en: 'The colour sensor looks at the floor under the robot’s nose. Go forward and wait until the floor is red.', fr: 'Le capteur de couleur regarde le sol, sous l’avant du robot. Avancez et attendez que le sol soit rouge.' },
    campo: (k, s) => { const x = [mezcla(0, 1.5, s), mezcla(4.5, 6, s), mezcla(2, 4, s)][k]; return { salida: [-6, 0, 0], manchas: [['azul', x - mezcla(2, 3.5, otro(s, k)), 0, 1, 6], ['rojo', x, 0, 1.2, 6]], logro: { paraEn: 'rojo' } }; } },

  { id: 'cruce', nivel: 1, segundos: 40, rondas: 3,
    nombre: { es: 'El cruce', en: 'The crossroads', fr: 'Le carrefour' },
    objetivo: { es: 'Al llegar al cuadro de color, decide: si es azul, a la derecha; si es amarillo, a la izquierda. Aparca en la zona verde de ese lado.', en: 'When you reach the coloured square, decide: if it’s blue, go right; if it’s yellow, go left. Park in the green area on that side.', fr: 'En arrivant au carré de couleur, décidez : s’il est bleu, à droite ; s’il est jaune, à gauche. Garez-vous dans la zone verte de ce côté.' },
    pista: { es: 'Avanza hasta que el suelo no sea blanco. Después usa «si… entonces… si no» para elegir el giro.', en: 'Go forward until the floor is not white. Then use “if… then… else” to choose the turn.', fr: 'Avancez jusqu’à ce que le sol ne soit plus blanc. Utilisez ensuite « si… alors… sinon » pour choisir le virage.' },
    campo: (k, s) => {
      const azul = k < 2 ? (s < 0.5) === (k === 0) : otro(s, k) < 0.5, x = [1, 3, 2][k], lado = azul ? -3.3 : 3.3;      // las dos primeras son siempre de distinto color
      return { base: 'blanco', salida: [-5.5, 0, 0], manchas: [['verde', x + 0.3, 3.3, 3, 2.6], ['verde', x + 0.3, -3.3, 3, 2.6], [azul ? 'azul' : 'amarillo', x, 0, 2, 2]], logro: { meta: [x + 0.3, lado, 3, 2.6], error: [x + 0.3, -lado, 3, 2.6] } };
    } },

  { id: 'linea', nivel: 2, segundos: 90, rondas: 2,
    nombre: { es: 'Siguelíneas', en: 'Line follower', fr: 'Suiveur de ligne' },
    objetivo: { es: 'Sigue la línea negra hasta el final y párate en el rojo.', en: 'Follow the black line to the end and stop on the red.', fr: 'Suivez la ligne noire jusqu’au bout et arrêtez-vous sur le rouge.' },
    pista: { es: 'Repite hasta que el suelo sea rojo: si el sensor izquierdo ve la línea, gira un poco a la izquierda; si la ve el derecho, a la derecha; si la ven los dos, recto.', en: 'Repeat until the floor is red: if the left sensor sees the line, turn a little to the left; if the right one does, to the right; if both do, go straight.', fr: 'Répétez jusqu’à ce que le sol soit rouge : si le capteur gauche voit la ligne, tournez un peu à gauche ; si c’est le droit, à droite ; si ce sont les deux, tout droit.' },
    campo: (k, s) => {
      const m = (k === 0) === (s < 0.5) ? 1 : -1, c = [[-6.6, -2.8], [-3.6, -2.8], [-1.6, -1], [-2.6, 1.6], [-0.4, 3.2], [2, 1.6], [2, -1.2], [4, -2.8], [6.2, -1.2], [6.2, 2]].map(([x, y]) => [x, y * m]);
      return { base: 'blanco', salida: [-6.4, -2.8 * m, 0], camino: c, manchas: [['rojo', 6.2, 2.9 * m, 2.2, 1.8]], logro: { visita: [c[3], c[5], c[7]], paraEn: 'rojo' } };
    } },

  { id: 'laberinto', nivel: 2, segundos: 120, rondas: 2,
    nombre: { es: 'El laberinto', en: 'The maze', fr: 'Le labyrinthe' },
    objetivo: { es: 'Llega a la zona verde sin saber de antemano hacia dónde gira el pasillo.', en: 'Reach the green area without knowing in advance which way the corridor turns.', fr: 'Atteignez la zone verte sans savoir à l’avance de quel côté tourne le couloir.' },
    pista: { es: 'Avanza hasta tener un muro cerca y gira 90 grados a la derecha. Si ahí también hay un muro, date la vuelta con un giro de 180.', en: 'Go forward until a wall is close and turn 90 degrees right. If there is a wall there too, turn around with a 180-degree turn.', fr: 'Avancez jusqu’à ce qu’un mur soit proche et tournez de 90 degrés à droite. S’il y a aussi un mur, faites demi-tour avec un virage de 180.' },
    campo: (k, s) => {
      const m = (k === 0) === (s < 0.5) ? 1 : -1;
      return { salida: [-6.6, 0, 0], manchas: [['verde', 6.7, 0, 2.6, 2.4]], muros: [[0, -3.1, 16, 3.8], [0, 0.55, 3.2, 3.5], [-6, 3.1, 4, 3.8], [6, 3.1, 4, 3.8]].map(([x, y, w, h]) => [x, y * m, w, h]), logro: { meta: [6.7, 0, 2.6, 2.4], paso: true } };
    } },

  { id: 'circulo', nivel: 2, segundos: 150,
    nombre: { es: 'Limpia el círculo', en: 'Clear the circle', fr: 'Videz le cercle' },
    objetivo: { es: 'Saca las tres latas del círculo negro sin salirte tú. Nunca están en el mismo sitio.', en: 'Push the three cans out of the black circle without leaving it yourself. They are never in the same place.', fr: 'Sortez les trois canettes du cercle noir sans en sortir vous-même. Elles ne sont jamais au même endroit.' },
    pista: { es: 'Gira despacio hasta que el ultrasonido vea algo cerca, gira un pelín más para apuntar al centro de la lata y empújala. Cuando veas la línea blanca del borde, da marcha atrás hasta el centro y busca otra.', en: 'Turn slowly until the ultrasonic sensor sees something close, turn a tiny bit more to aim at the middle of the can and push it. When you see the white line at the edge, back up to the centre and look for another.', fr: 'Tournez lentement jusqu’à ce que les ultrasons voient quelque chose de proche, tournez encore un tout petit peu pour viser le milieu de la canette et poussez-la. Quand vous voyez la ligne blanche du bord, reculez jusqu’au centre et cherchez-en une autre.' },
    campo: (k, s) => ({ H: 5.8, base: 'verde', linea: 'blanco', salida: [0, 0, 0], manchas: [['blanco', 0, 0, 4.2], ['negro', 0, 0, 3.8]], latas: [0, 1, 2].map((i) => { const a = (s + i / 3 + (otro(s, i) - 0.5) * 0.12) * 2 * Math.PI, r = 1.8 + otro(s, i + 3) * 0.6; return [Math.cos(a) * r, Math.sin(a) * r]; }), logro: { despeja: 3.8 } }) },
]);
