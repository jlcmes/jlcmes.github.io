/* ============================================================================
   AJUSTES DEL JUEGO
   Dificultad, textos y música. Se juega en la pizarra de la clase, con sus modelos 3D (pizarra/js).
   Distancias en unidades de pizarra (1 ≈ 16 cm) y tiempos en segundos.
   ========================================================================== */

export const FONDO = {
  velo: 0.5,                                     // cuánto se aclara lo escrito al jugar: 0 = nada, 1 = pizarra en blanco
};

export const JUGADOR = {
  energia: 100,                                  // si llega a cero, se acaba la partida
  gastaMoverse: 0.35,                            // energía por segundo en marcha
  gastaDisparar: 0.12,                           // energía por cada onda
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
   golpe: energía que te quita. energia: probabilidad de que suelte una pila de energía, de 0 a 1.
   mejora: si no suelta energía, probabilidad de que suelte una rueda o un sensor. El boss, las dos cosas.
   tira: cada cuántos segundos lanza piezas, y piezas, cuántas de una vez */
export const ENEMIGOS = {
  dosruedas: { vida: 1, velocidad: 2.7, gira: 3.6, radio: 0.36, golpe: 14, puntos: 10, energia: 0.34, mejora: 0.14, desde: 1, peso: 5 },                      // va directo a por ti
  lanzador: { vida: 2, velocidad: 2.3, gira: 4.5, radio: 0.38, golpe: 12, puntos: 25, energia: 0.42, mejora: 0.2, desde: 2, peso: 3, tira: 2.6, piezas: 1 }, // guarda las distancias y te lanza ruedas
  siguelineas: { vida: 2, velocidad: 1.9, enLinea: 3.6, gira: 5, radio: 0.4, golpe: 16, puntos: 20, energia: 0.4, mejora: 0.2, desde: 3, peso: 3 },         // sigue tu línea verde
  bicho: { vida: 3, velocidad: 1.7, gira: 2.8, radio: 0.4, golpe: 20, puntos: 30, energia: 0.46, mejora: 0.26, desde: 4, peso: 2, salta: 2.4 },                // cada salta segundos, da un salto
  jefe: { vida: 26, velocidad: 1.35, gira: 1.9, radio: 0.9, golpe: 34, puntos: 200, energia: 1, mejora: 1, salta: 3.4, tira: 3.2, piezas: 5 },             // el boss: un bicho enorme que lanza cinco ruedas
};

/* Cada oleada trae más robots, y además más duros, más grandes y más rápidos */
export const OLEADAS = {
  primera: 5, suma: 1.3, maximo: 15,             // robots de cada oleada
  aLaVez: [2, 9],                                // a la vez en la pizarra: al principio y como mucho
  vida: 1,                                       // cuánta vida más en cada oleada (1 = un 100 %, 0.5 = un 50 %)
  talla: 0.05, tallaTope: 1.6,
  rapidez: 0.12, rapidezTope: 2.7,               // un 12 % más rápidos en cada oleada, hasta 2,7 veces
  golpe: 0.08,
  jefeCada: 5,
  descanso: 3,
};

/* Lo que sueltan al desmontarse. Se acumulan hasta el final de la partida */
export const MEJORAS = {
  duran: 14,                                     // segundos que esperan en la pizarra
  energia: 20,                                   // energía que recupera cada pila
  apuro: 1.4,                                    // con menos de la mitad de energía, las pilas salen más
  rapidez: 0.07, rapidezTope: 6,                 // cada rueda, un 7 % más rápido. Como mucho, seis
  potencia: 0.4, potenciaTope: 6,                // cada sensor, un poco más de daño
  cadencia: 0.05,                                // y dispara un 5 % más seguido
  dobles: [3, 6],                                // con tres sensores dispara doble, y con seis, triple
};

/* Las piezas de los robots desmontados estorban: cuánto frenan y cuánto cuesta empujarlas */
export const PIEZAS = { frena: 0.5, empuja: 0.6 };

/* Las piezas que te lanzan. Se pueden esquivar o tumbar con tus ondas, y luego se quedan estorbando */
export const LANZADAS = {
  avisa: 0.6,                                    // segundos que se prepara antes de lanzar
  velocidad: 6, alcance: 10,
  golpe: 9,                                      // energía que quitan, más el extra de cada oleada
};

export const SONIDO = {
  efectos: 0.6, musica: 0.22,                    // de 0 a 1
  repite: 2,                                     // veces que suena cada melodía antes de pasar a la siguiente
};

/* La música cambia en cada oleada, y también si una oleada se alarga. Suenan en este orden y
   luego vuelve a empezar: para añadir otra, copia un bloque. Son todas de dominio público.
   notas: 'do5:2' es un do de duración doble; '-', un silencio. pulso: segundos que dura una nota sencilla */
export const MUSICA = [
  { nombre: 'Guillermo Tell, de Rossini', pulso: 0.095, notas: `
    sol4 sol4 sol4:2 sol4 sol4 sol4:2 sol4 sol4 do5:2 re5:2 mi5:2 sol4 sol4 sol4:2 sol4 sol4 do5:2 mi5 mi5 re5:2 si4:2 sol4:2
    sol4 sol4 sol4:2 sol4 sol4 sol4:2 sol4 sol4 do5:2 re5:2 mi5:2 do5 mi5 sol5:5 fa5 mi5 re5 do5:2 mi5:2 do5:2` },
  { nombre: 'Cancán, de Offenbach', pulso: 0.115, notas: `
    do5:4 re5 fa5 mi5 re5 sol5:2 sol5:2 sol5 la5 mi5 fa5 re5:2 re5:2 re5 fa5 mi5 re5 do5 do6 si5 la5 sol5 fa5 mi5 re5
    do5:4 re5 fa5 mi5 re5 sol5:2 sol5:2 sol5 la5 mi5 fa5 re5:2 re5:2 re5 fa5 mi5 re5 do5 sol5 re5 mi5 do5:4` },
  { nombre: 'Marcha turca, de Mozart', pulso: 0.1, notas: `
    si4 la4 sol#4 la4 do5:2 -:2 re5 do5 si4 do5 mi5:2 -:2 fa5 mi5 re#5 mi5 si5 la5 sol#5 la5 si5 la5 sol#5 la5 do6:4
    la5:2 do6:2 si5:2 la5:2 sol5:2 la5:2 si5:2 la5:2 sol5:2 la5:2 si5:2 la5:2 sol5:2 fa#5:2 mi5:4
    mi5:2 fa5:2 sol5:2 sol5:2 la5 sol5 fa5 mi5 re5:4 mi5:2 fa5:2 sol5:2 sol5:2 la5 sol5 fa5 mi5 re5:4
    do5:2 re5:2 mi5:2 mi5:2 fa5 mi5 re5 do5 si4:4 do5:2 re5:2 mi5:2 mi5:2 fa5 mi5 re5 do5 si4:4` },
  { nombre: 'La primavera, de Vivaldi', pulso: 0.12, notas: `
    do5:2 mi5:2 mi5:2 mi5:2 re5 do5 sol5:6 sol5 fa5 mi5:2 mi5:2 mi5:2 re5 do5 sol5:6 sol5 fa5 mi5:2 fa5 sol5 fa5:2 mi5:2 re5:4 -:2
    do5:2 mi5:2 mi5:2 mi5:2 re5 do5 sol5:6 sol5 fa5 mi5:2 mi5:2 mi5:2 re5 do5 sol5:6 sol5 fa5 mi5:2 fa5 sol5 fa5:2 mi5:2 re5:4 -:2` },
  { nombre: 'Pequeña serenata nocturna, de Mozart', pulso: 0.15, notas: `
    sol5:2 - re5 sol5:2 - re5 sol5 re5 sol5 si5 re6:2 -:2 do6:2 - la5 do6:2 - la5 do6 la5 fa#5 la5 re5:2 -:2` },
  { nombre: 'Toreador, de Bizet', pulso: 0.105, notas: `
    sol5:4 la5:3 sol5 mi5:4 mi5:4 mi5:3 re5 mi5:3 fa5 mi5:8 fa5:4 re5:3 sol5 mi5:8 do5:4 la4:3 re5 sol4:8` },
  { nombre: 'Himno a la alegría, de Beethoven', pulso: 0.13, notas: `
    mi5:2 mi5:2 fa5:2 sol5:2 sol5:2 fa5:2 mi5:2 re5:2 do5:2 do5:2 re5:2 mi5:2 mi5:3 re5 re5:4
    mi5:2 mi5:2 fa5:2 sol5:2 sol5:2 fa5:2 mi5:2 re5:2 do5:2 do5:2 re5:2 mi5:2 re5:3 do5 do5:4` },
];
export const MUSICA_JEFE = { nombre: 'En la gruta del rey de la montaña, de Grieg', pulso: 0.14, notas: `
    la3 si3 do4 re4 mi4 do4 mi4:2 re#4 si3 re#4:2 re4 la#3 re4:2 la3 si3 do4 re4 mi4 do4 mi4 la4 sol4 mi4 do4 mi4 sol4:4
    la4 si4 do5 re5 mi5 do5 mi5:2 re#5 si4 re#5:2 re5 la#4 re5:2 la4 si4 do5 re5 mi5 do5 mi5 la5 sol5 mi5 do5 mi5 sol5:4` };

export const TEXTOS = {
  titulo: 'BreakABot',
  /* los mandos: se leen en la pausa */
  tactil: { es: 'Mueve con el pulgar izquierdo y dispara con el derecho.', en: 'Move with your left thumb and shoot with your right.', fr: 'Déplacez-vous avec le pouce gauche et tirez avec le droit.' },
  teclas: { es: 'Mueve con WASD o las flechas y dispara con la barra espaciadora o el ratón.', en: 'Move with WASD or the arrow keys and shoot with the space bar or the mouse.', fr: 'Déplacez-vous avec ZQSD, WASD ou les flèches et tirez avec la barre d’espace ou la souris.' },
  otra: { es: 'Otra partida', en: 'Play again', fr: 'Rejouer' },
  sigue: { es: 'Seguir', en: 'Resume', fr: 'Reprendre' },
  clase: { es: 'Volver a la clase', en: 'Back to the class', fr: 'Retour à la classe' },
  oleada: { es: 'Oleada', en: 'Wave', fr: 'Vague' },
  jefe: { es: '¡Viene el boss!', en: 'Boss incoming!', fr: 'Le boss arrive !' },
  superada: { es: '¡Bien!', en: 'Nice!', fr: 'Bravo !' },
  pausa: { es: 'Pausa', en: 'Paused', fr: 'Pause' },
  fin: { es: '¡Sin energía!', en: 'Out of energy!', fr: 'Plus d’énergie !' },
  puntos: { es: 'puntos', en: 'points', fr: 'points' },
  record: { es: 'Récord', en: 'Best', fr: 'Record' },
  nuevo: { es: '¡Récord nuevo!', en: 'New best!', fr: 'Nouveau record !' },
  sonido: { es: 'Sonido', en: 'Sound', fr: 'Son' },
  rompe: { es: ['¡Clonc!', '¡Clac!', '¡Plop!', '¡Boing!'], en: ['Clonk!', 'Clack!', 'Plop!', 'Boing!'], fr: ['Clonc !', 'Clac !', 'Plop !', 'Boing !'] },
  mejoras: {
    energia: { es: '¡Energía!', en: 'Energy!', fr: 'Énergie !' },
    rapidez: { es: '¡Rapidez!', en: 'Speed!', fr: 'Vitesse !' },
    potencia: { es: '¡Potencia!', en: 'Power!', fr: 'Puissance !' },
  },
};
