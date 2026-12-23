/* ============================================================================
   AJUSTES DEL JUEGO
   Dificultad, textos y música. Los modelos 3D son los de la clase (pizarra/js).
   Distancias en unidades de pizarra (1 ≈ 16 cm) y tiempos en segundos.
   ========================================================================== */

export const CAMPO = { w: 26, h: 15 };           // tamaño de la pizarra

export const JUGADOR = {
  vida: 100,
  velocidad: 4.4,
  respiro: 1,                                    // segundos sin recibir otro golpe
};

export const DISPARO = {
  cada: 0.36,                                    // entre una onda y la siguiente
  velocidad: 10,
  alcance: 5.4,
  abre: 0.26,                                    // media apertura de la onda, en radianes
  toca: 2,                                       // a cuántos robots da cada onda antes de deshacerse
};

/* Los perseguidores, tal como son en la oleada 1.
   desde: oleada en la que empieza a salir. peso: cuántos salen respecto a los demás.
   golpe: vida que te quita. mejora: probabilidad de que suelte una */
export const ENEMIGOS = {
  dosruedas: { vida: 1, velocidad: 2.5, gira: 3.4, radio: 0.36, golpe: 12, puntos: 10, mejora: 0.2, desde: 1, peso: 5 },                       // va directo a por ti
  siguelineas: { vida: 2, velocidad: 1.8, enLinea: 3.3, gira: 5, radio: 0.4, golpe: 15, puntos: 20, mejora: 0.28, desde: 2, peso: 3 },         // sigue tu línea verde
  bicho: { vida: 3, velocidad: 1.6, gira: 2.8, radio: 0.4, golpe: 18, puntos: 30, mejora: 0.35, desde: 3, peso: 2, salta: 2.6 },               // cada salta segundos, da un salto
  jefe: { vida: 22, velocidad: 1.25, gira: 1.8, radio: 0.9, golpe: 32, puntos: 200, mejora: 1, salta: 3.2 },                                   // un bicho enorme
};

/* Cada oleada trae más robots, y además más duros, más grandes y más rápidos */
export const OLEADAS = {
  primera: 5, suma: 1.6, maximo: 20,             // robots de cada oleada
  aLaVez: [3, 12],                               // a la vez en la pizarra: al principio y como mucho
  vida: 0.3,                                     // cuánta vida más en cada oleada (0.3 = un 30 %)
  talla: 0.05, tallaTope: 1.6,
  rapidez: 0.045, rapidezTope: 1.75,
  golpe: 0.05,
  jefeCada: 5,
  descanso: 3,
};

/* Lo que sueltan al desmontarse. Se acumulan hasta el final de la partida */
export const MEJORAS = {
  duran: 14,                                     // segundos que esperan en la pizarra
  vida: 25,                                      // vida que recupera la pila
  rapidez: 0.07, rapidezTope: 6,                 // cada rueda, un 7 % más rápido. Como mucho, seis
  potencia: 0.5, potenciaTope: 8,                // cada sensor, medio punto más de daño
  cadencia: 0.05,                                // y dispara un 5 % más seguido
  dobles: [3, 6],                                // con tres sensores dispara doble, y con seis, triple
};

/* Las piezas de los robots desmontados estorban: cuánto frenan y cuánto cuesta empujarlas */
export const PIEZAS = { frena: 0.5, empuja: 0.6 };

export const SONIDO = {
  efectos: 0.6, musica: 0.22,                    // de 0 a 1
  pulso: 0.095,
  /* galope de Guillermo Tell, de Rossini */
  melodia: 'sol4 sol4 sol4:2 sol4 sol4 sol4:2 sol4 sol4 do5:2 re5:2 mi5:2 sol4 sol4 sol4:2 sol4 sol4 do5:2 mi5 mi5 re5:2 si4:2 sol4:2 '
    + 'sol4 sol4 sol4:2 sol4 sol4 sol4:2 sol4 sol4 do5:2 re5:2 mi5:2 do5 mi5 sol5:4 fa5 mi5 re5 do5:2 mi5:2 do5:4',
};

/* El título de la pestaña y la descripción para buscadores están en _build/contenido.py */
export const TEXTOS = {
  titulo: { es: '¡Que vienen los robots!', en: 'The robots are coming!', fr: 'Les robots arrivent !' },
  reglas: {
    es: 'Los demás robots van a por el 841. Desmóntalos con las ondas de su sensor de ultrasonidos, que apunta solo al más cercano.',
    en: 'The other robots are after the 841. Take them apart with the waves of its ultrasonic sensor, which aims at the nearest one by itself.',
    fr: 'Les autres robots en veulent au 841. Démontez-les avec les ondes de son capteur à ultrasons, qui vise tout seul le plus proche.',
  },
  tactil: { es: 'Mueve con el pulgar izquierdo y dispara con el derecho.', en: 'Move with your left thumb and shoot with your right.', fr: 'Déplacez-vous avec le pouce gauche et tirez avec le droit.' },
  teclas: { es: 'Mueve con WASD o las flechas y dispara con la barra espaciadora o el ratón.', en: 'Move with WASD or the arrow keys and shoot with the space bar or the mouse.', fr: 'Déplacez-vous avec ZQSD, WASD ou les flèches et tirez avec la barre d’espace ou la souris.' },
  jugar: { es: 'Jugar', en: 'Play', fr: 'Jouer' },
  otra: { es: 'Otra partida', en: 'Play again', fr: 'Rejouer' },
  sigue: { es: 'Seguir', en: 'Resume', fr: 'Reprendre' },
  clase: { es: 'Ir a la clase 3D', en: 'Go to the 3D class', fr: 'Aller à la classe 3D' },
  oleada: { es: 'Oleada', en: 'Wave', fr: 'Vague' },
  jefe: { es: '¡El bicho gordo!', en: 'The big bug!', fr: 'La grosse bête !' },
  superada: { es: '¡Bien!', en: 'Nice!', fr: 'Bravo !' },
  pausa: { es: 'Pausa', en: 'Paused', fr: 'Pause' },
  fin: { es: '¡Sin pilas!', en: 'Out of battery!', fr: 'Plus de piles !' },
  puntos: { es: 'puntos', en: 'points', fr: 'points' },
  record: { es: 'Récord', en: 'Best', fr: 'Record' },
  nuevo: { es: '¡Récord nuevo!', en: 'New best!', fr: 'Nouveau record !' },
  sonido: { es: 'Sonido', en: 'Sound', fr: 'Son' },
  rompe: { es: ['¡Clonc!', '¡Clac!', '¡Plop!', '¡Boing!'], en: ['Clonk!', 'Clack!', 'Plop!', 'Boing!'], fr: ['Clonc !', 'Clac !', 'Plop !', 'Boing !'] },
  mejoras: {
    vida: { es: '¡Vida!', en: 'Life!', fr: 'Vie !' },
    rapidez: { es: '¡Rapidez!', en: 'Speed!', fr: 'Vitesse !' },
    potencia: { es: '¡Potencia!', en: 'Power!', fr: 'Puissance !' },
  },
};
