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

/* En móviles y tabletas se dibuja con menos detalle, sobre todo en el vuelo de entrada,
   que es lo que más cuesta porque se ve el aula entera */
export const MOVIL = {
  resolucionInicial: 1.5,         // píxeles dibujados por punto de pantalla al entrar
  fotoPizarra: 2048,              // en el vuelo, la pizarra es una foto de este ancho. 0 = se dibuja entera
  resolucion: 2,                  // y al acabar el vuelo, si ha ido fluido. Si el móvil no puede, baja sola
  sombras: 1024,                  // tamaño del mapa de sombras (en ordenador, 2048)
  sombrasCada: 3,                 // con el robot quieto, las sombras se recalculan uno de cada tantos fotogramas
};

/* La línea negra que sigue el robot, como las de los circuitos de siguelíneas */
export const LINEA = {
  ancho: 0.1,                     // 1 ≈ 16 cm
  curvas: 0.2,                    // lo que se desvía en las eses que hay entre parada y parada
};

/* Mesas con ordenadores. No tapan la pizarra porque su borde de abajo queda a la altura de los monitores */
export const MESAS = {
  ancha: { distancia: 6, filas: 3 },    // ordenador. distancia: de la pizarra a la primera fila
  alta: { distancia: 8, filas: 5 },     // móvil en vertical
  entreFilas: 8.5,
  porFila: 6,                           // ordenadores en cada fila, todos seguidos
};

/* Hacia dónde va el sol que entra por la ventana: izquierda, abajo y a la pared.
   Si lo cambias, repite la luz guardada: node _build/luz/hornear.mjs */
export const LUZ = { hacia: [-0.76, -0.62, -0.07] };

/* Qué hora es en el aula: 'auto' (la del reloj de quien entra) o siempre una: 'dia', 'tarde' o 'noche'.
   Para probarlas, añade ?momento=noche a la dirección */
export const HORA = 'auto';

/* Cómo se ve cada momento. luz: qué luz guardada usa (pizarra/luz/), y tinte, el color que se le da.
   sol: color y fuerza de la luz que da en la pizarra. entorno: cuánto reflejan las cosas. manchas: sol que se mueve
   por la pizarra. rayos: los que entran por la ventana. neon y pantallas: cuánto brillan. foco: la lámpara de
   encima de la pizarra, que deja lo de abajo algo más oscuro. marco: la claridad de los marcos de la ventana */
export const MOMENTOS = {
  dia: { luz: 'dia', tinte: '#ffffff', sol: ['#fff8ee', 2.55], entorno: 0.66, manchas: 0.55, rayos: ['#fff0cf', 0.034], neon: 0.55, pantallas: 0.62, foco: 0, marco: 0.9 },
  tarde: { luz: 'dia', tinte: '#f3c9a2', sol: ['#ffdcb8', 2.45], entorno: 0.5, manchas: 0.9, rayos: ['#ff9d4d', 0.075], neon: 0.8, pantallas: 0.7, foco: 0, marco: 0.6 },
  noche: { luz: 'noche', tinte: '#ffffff', sol: ['#fff4e6', 2.75], entorno: 0.24, manchas: 0, rayos: ['#000000', 0], neon: 1, pantallas: 0.8, foco: 0.22, marco: 0.16 },
};

export const MOVIMIENTO = {
  pantallasPorParada: 1.35,       // cuánto scroll hay entre paradas
  suavidad: 5.5,                  // más alto = la cámara sigue más deprisa
  giroCamara: 0.13,               // inclinación de la cámara en cada parada
  arrastrarImanes: false,         // true = las etiquetas de Tecnologías se mueven con el dedo o el ratón
  entrada: 3.2,                   // segundos del vuelo inicial desde el aula
};

/* Al tocar el robot, pita y empieza BreakABot. La melodía se escribe con el nombre de las notas: do re mi fa
   sol la si, con # si es sostenida, la octava (de 2 a 7) y, si dura más, :pulsos.
   El guion es silencio, y pulso, lo que dura cada nota en segundos */
export const ROBOT = { volumen: 0.5, pulso: 0.06, pitido: 'la5 mi6' };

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
