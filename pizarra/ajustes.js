/* ============================================================================
   AJUSTES DE ASPECTO Y MOVIMIENTO
   Cambia aquí colores, tamaños y velocidades. Los textos están en contenido.js
   ========================================================================== */

/* Tinta de los rotuladores */
export const TINTA = {
  negro: '#16181b',
  azul: '#1a479e',
  rojo: '#c3261c',
  verde: '#0b6a55',
  blanco: '#ffffff',
};

/* Plástico y papel */
export const COLOR = {
  marcoPizarra: '#2c463a',        // el marco verde del aula
  azulejo: '#e9ebe6',
  azulejoVerde: '#2f5742',
  pared: '#dcd9cf',
  madera: '#c98f56',              // mesas de haya
  corcho: '#b27a45',
  imanes: { azul: '#2f6fd6', rojo: '#dc3b2e', verde: '#1f9070', amarillo: '#f2bd1d', negro: '#2a2c30' },
  notas: ['#ffe45c', '#8fe3c4', '#ffab9c', '#a9d3ff'],
  parachoques: '#c9231d',         // el rojo del 841
  robot: '#f4c21a',               // el amarillo de las camisetas
};

/* Tamaño de cada trozo de pizarra, en unidades 3D (1 ≈ 16 cm).
   paso: lo que hay del centro de un trozo al del siguiente */
export const CELDA = {
  ancha: { w: 8, h: 5, paso: 8 },              // ordenador
  alta: { w: 3.7, h: 6.9, paso: 5.4 },         // móvil en vertical
  carril: 0.95,                                // franja de abajo para el robot
};

/* La pizarra es siempre horizontal: el número de columnas se elige solo para que
   el ancho sea entre 1,4 y 3,2 veces el alto y queden los menos huecos posibles */
export const PROPORCION = [1.4, 3.2];

/* Letra, en las mismas unidades */
export const LETRA = {
  ancha: { titulo: 0.56, sub: 0.25, texto: 0.25, nota: 0.2, iman: 0.225 },
  alta: { titulo: 0.43, sub: 0.2, texto: 0.205, nota: 0.17, iman: 0.17 },
  grosor: 0.052,                  // grosor del trazo respecto al tamaño de la letra
  temblor: 1,                     // 0 = todas las letras iguales, 2 = muy irregular
};

export const MOVIMIENTO = {
  pantallasPorParada: 1.35,       // cuánto scroll hay entre paradas
  suavidad: 5.5,                  // más alto = la cámara sigue más deprisa
  segundosEscribir: 3.4,          // lo que tarda en escribirse una parada
  giroCamara: 0.13,               // inclinación de la cámara en cada parada
  arrastrarImanes: false,         // true = las etiquetas de Tecnologías se mueven con el dedo o el ratón
  entrada: 3.2,                   // segundos del vuelo inicial desde el aula
};

/* Lo que hace el robot al tocarlo: un truco cada vez, por orden, con su melodía.
   que       'caballito', 'trompo' o 'baile'
   melodia   notas separadas por espacios: do re mi fa sol la si, con # si es sostenida,
             la octava (de 2 a 7) y, si dura más de un pulso, :pulsos. El guion es silencio
   pulso     lo que dura un pulso, en segundos. El truco dura lo mismo que la melodía */
export const ROBOT = {
  volumen: 0.5,                   // de 0 (mudo) a 1
  trucos: [
    {                             // galope de Guillermo Tell, de Rossini
      que: 'caballito', pulso: 0.1,
      melodia: 'sol4 sol4 sol4:2 sol4 sol4 sol4:2 sol4 sol4 do5:2 re5:2 mi5:2 sol4 sol4 sol4:2 sol4 sol4 do5:2 mi5 mi5 re5:2 si4:2 sol4:2 do5:4',
    },
    { que: 'trompo', pulso: 0.09, melodia: 'do6 mi6 sol6:2 - mi6 do6 la5 do6 mi6 - sol6:3' },
    {                             // Himno a la alegría, de Beethoven
      que: 'baile', pulso: 0.13,
      melodia: 'mi5:2 mi5:2 fa5:2 sol5:2 sol5:2 fa5:2 mi5:2 re5:2 do5:2 do5:2 re5:2 mi5:2 mi5:3 re5 re5:4',
    },
  ],
};

/* Robots pequeños que aparecen al azar en los huecos libres de la pizarra. No pisan
   nada: si en una parada no caben, no salen. La melodía es la que suena al tocarlos */
export const VISITAS = {
  cuantas: 0.7,                   // 0 = ninguno, 1 = uno en cada parada con hueco
  velocidad: 0.22,                // lo rápido que pasean
  volumen: 0.35,
  robots: [                       // quita el que no quieras
    { que: 'dosruedas', pulso: 0.08, melodia: 'do6 sol6 mi6 do7:2' },
    { que: 'siguelineas', pulso: 0.09, melodia: 'mi5 - mi5 - si5:3' },
    { que: 'bicho', pulso: 0.07, melodia: 'la5 re6 la5 re6 fa#6 la6:2' },
  ],
};
