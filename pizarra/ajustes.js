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
