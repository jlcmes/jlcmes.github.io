/* ============================================================================
   LOS ESCENARIOS DE MATCHABOT
   Cada juego tiene su lista y el primero es el clásico, plano. Para hacer uno
   nuevo, copia un bloque y cambia las medidas. El centro es 0, 0: x crece hacia
   la derecha, y hacia arriba y z es la altura. 1 = 20 cm; los ángulos, en grados.

   W, H     media pista de ancho y de alto
   grande   true si conviene verlo siguiendo al robot
   relieve  loma {x, y, r, h} · cuna (rampa que sube hacia a) {x, y, a, l, w, h} ·
            libro (plataforma) {x, y, l, w, h, color} · borde (paredes curvas) {ancho, h}
   zonas    hielo, barro, turbo, cinta {x, y, w, h, a} · muelle {x, y, f: fuerza}
   trastos  caja, cono, rueda, balon: [tipo, x, y]. Se empujan y salen volando
   poderes  dónde aparecen los power-ups: [x, y]
   aspas    barras que giran: {x, y, largo, vel}
   En las carreras: ancho (media pista), nudos por los que pasa [x, y, altura] y
   saltos, trozos sin suelo {x, y, largo}.
   ========================================================================== */
const enCruz = (t, x, y) => [[t, x, y], [t, -x, y], [t, x, -y], [t, -x, -y]];

export const ESCENARIOS = {
  futbol: [
    { nombre: 'Clásico', nota: 'Plano y sin trucos', W: 8, H: 5, por: 1.5 },
    { nombre: 'Parque de skate', nota: 'Paredes curvas, lomas y muelles', W: 12, H: 7.6, por: 2, grande: true, base: 'verde',
      relieve: [{ t: 'borde', ancho: 2.6, h: 1.5 }, { t: 'loma', x: 0, y: 4, r: 2.1, h: 0.8 }, { t: 'loma', x: 0, y: -4, r: 2.1, h: 0.8 }],
      zonas: [...[[6, 3.6], [-6, 3.6], [6, -3.6], [-6, -3.6]].map(([x, y]) => ({ t: 'muelle', x, y, f: 5.4 }))],
      trastos: enCruz('cono', 3.4, 2.2), poderes: [[0, 4], [0, -4], [4.6, 0], [-4.6, 0]] },
    { nombre: 'Lago helado', nota: 'Hielo, nieve y bolas gigantes', W: 12, H: 7.6, por: 2, grande: true, base: 'blanco', linea: 'rojo', tema: 'nieve',
      relieve: [{ t: 'loma', x: 6.2, y: 5, r: 2.4, h: 1 }, { t: 'loma', x: -6.2, y: -5, r: 2.4, h: 1 }, { t: 'loma', x: -6.2, y: 5, r: 2, h: 0.7 }, { t: 'loma', x: 6.2, y: -5, r: 2, h: 0.7 }],
      zonas: [{ t: 'hielo', x: 0, y: 0, r: 4.4 }], trastos: [['balon', 3, 5.4], ['balon', -3, -5.4]], poderes: [[0, 5.6], [0, -5.6], [6.2, 5], [-6.2, -5]] },
  ],
  sumo: [
    { nombre: 'Clásico', nota: 'El círculo de siempre', W: 8, H: 5, R: 4.6 },
    { nombre: 'Volcán', nota: 'Una cima, dos cráteres y muelles', W: 9, H: 8, R: 7.2, caida: true, grande: true,
      relieve: [{ t: 'loma', x: 0, y: 0, r: 5.4, h: 1.6 }], agujeros: [{ x: 0, y: 4.3, r: 1.15 }, { x: 0, y: -4.3, r: 1.15 }],
      zonas: enCruz('muelle', 3, 4.6).map(([t, x, y]) => ({ t, x, y, f: 5 })), poderes: [[0, 0], [-6, 0], [6, 0]] },
    { nombre: 'Molino', nota: 'Salta el aspa o te barre', W: 9, H: 8, R: 7, caida: true, grande: true,
      relieve: [{ t: 'libro', x: 0, y: 0, l: 1.2, w: 1.2, h: 0.7, color: '#c3261c' }], aspas: [{ x: 0, y: 0, largo: 5.6, vel: 0.85 }],
      zonas: [{ t: 'hielo', x: 0, y: 5, r: 1.5 }, { t: 'hielo', x: 0, y: -5, r: 1.5 }], trastos: [['caja', 3, 3], ['caja', -3, -3]], poderes: [[-3.2, 3.2], [3.2, -3.2], [6.1, 0], [-6.1, 0]] },
  ],
  latas: [
    { nombre: 'Clásico', nota: 'Plano y sin trucos', W: 8, H: 5 },
    { nombre: 'Almacén', nota: 'Cintas, rampas y cajas', W: 13, H: 8, grande: true, base: 'verde', tema: 'almacen',
      relieve: [{ t: 'libro', x: 0, y: 0, l: 5, w: 4, h: 0.8, color: '#2f6fd6' }, { t: 'cuna', x: -3.75, y: 0, a: 0, l: 2.5, w: 3, h: 0.8 }, { t: 'cuna', x: 3.75, y: 0, a: 180, l: 2.5, w: 3, h: 0.8 }],
      zonas: [{ t: 'cinta', x: 0, y: 5, w: 14, h: 2, a: 0, v: 2.2 }, { t: 'cinta', x: 0, y: -5, w: 14, h: 2, a: 180, v: 2.2 }],
      trastos: [...enCruz('caja', 7.4, 3.2), ['rueda', 0, 7], ['rueda', 0, -7], ...enCruz('cono', 8.6, 6)], latas: [[-1.5, 1], [0, 1], [1.5, 1], [-1.5, -1], [0, -1], [1.5, -1], [-4, 5], [4, 5], [-4, -5], [4, -5], [-6.4, 0], [6.4, 0]],
      poderes: [[0, 2.8], [0, -2.8], [-6.4, 6.9], [6.4, -6.9]] },
    { nombre: 'Colinas', nota: 'Las latas, en lo alto', W: 13, H: 8, grande: true, base: 'verde',
      relieve: [{ t: 'loma', x: -4, y: 3.4, r: 3, h: 1.3 }, { t: 'loma', x: 4, y: -3.4, r: 3, h: 1.3 }, { t: 'loma', x: 4, y: 3.8, r: 2.4, h: 0.9 }, { t: 'loma', x: -4, y: -3.8, r: 2.4, h: 0.9 }],
      zonas: [{ t: 'barro', x: 0, y: 0, r: 2.1 }, { t: 'muelle', x: 8, y: 0, f: 5.6 }, { t: 'muelle', x: -8, y: 0, f: 5.6 }], trastos: [['balon', 0, 5.6], ['balon', 0, -5.6]],
      latas: [[-4, 3.4], [4, -3.4], [4, 3.8], [-4, -3.8], [0, 0.7], [0, -0.7], [-0.7, 0], [0.7, 0], [0, 3], [0, -3], [-1.5, 6.6], [1.5, -6.6]], poderes: [[-7.4, 5.4], [7.4, -5.4], [0, 7], [0, -7]] },
  ],
  carrera: [
    { nombre: 'Clásico', nota: 'Corto y plano', W: 8, H: 5, ancho: 1.45,
      nudos: [[-1, -3.3], [3, -3.3], [5.9, -2.7], [6.3, -0.2], [5.2, 2.6], [2.6, 3.2], [0.9, 1.6], [-0.9, 0.7], [-2.4, 2.3], [-4.6, 3.3], [-6.3, 1.6], [-6.2, -1.6], [-4.4, -3.2]] },
    { nombre: 'Gran Premio', nota: 'Plano y largo, con turbos', W: 27, H: 17, ancho: 2, grande: true, vel: 1.25,
      nudos: [[-6, -13.5], [4, -13.5], [14, -13.5], [21, -12], [23.5, -6.5], [19.5, -1.5], [12, -1.8], [6.5, -6], [1.4, -4.6], [1.4, 0.4], [7, 4], [16, 3.6], [22.5, 6.5], [21, 12], [13, 13.5], [4, 10.5], [-4, 12.5], [-13, 13.6], [-21, 12], [-23.5, 6], [-18.5, 1.8], [-11, 3.4], [-6.4, 0.2], [-7, -4], [-11.5, -5.5], [-18, -4.5], [-23.2, -7], [-22, -12], [-14, -13.5]],
      enPista: [['turbo', 0.09], ['turbo', 0.4], ['turbo', 0.62], ['barro', 0.3, 0.9], ['barro', 0.52, -0.9], ['hielo', 0.8]], conosEn: [0.14, 0.27, 0.35, 0.47, 0.57, 0.69, 0.75, 0.88], poderesEn: [0.12, 0.33, 0.55, 0.78] },
    { nombre: 'Montaña rusa', nota: 'Puente, salto y curvas en alto', W: 30, H: 19, ancho: 2, grande: true, vel: 1.25, tema: 'mesa',
      nudos: [[-9, -10.4, 0], [0, -10.4, 0], [8, -10.4, 0], [16, -10, 0.4], [21, -6.5, 1.2], [18.5, -1.5, 2.2], [10.5, 1, 3], [1, 3, 3.4], [-8, 5, 3.4], [-15, 8.8, 2.8], [-22, 7.5, 1.8], [-22.5, 1.5, 0.9], [-16.5, -1.8, 0.2], [-9, -3, 0], [-2, -2.2, 0], [1.6, 3, 0], [4.5, 9, 0], [11, 12.6, 0], [19, 11, 0.4], [25.5, 6.5, 0.6], [27, -2, 0.4], [26.5, -10, 0], [21, -15.4, 0], [14, -16, 0], [9.5, -16, 0.3], [6, -16, 1.3], [3, -16, 0.45], [-2, -16, 0.05], [-10, -16, 0], [-17, -16.2, 0], [-21.6, -15.6, 0], [-22.6, -12.8, 0], [-20.6, -10.6, 0], [-15, -10.2, 0]],
      saltos: [{ x: 4.8, y: -16, largo: 3 }], enPista: [['turbo', 0.05], ['turbo', 0.745], ['turbo', 0.779], ['hielo', 0.55]], conosEn: [0.12, 0.42, 0.5, 0.6, 0.93], poderesEn: [0.08, 0.3, 0.47, 0.68] },
  ],
};

/* Los power-ups. duran: segundos */
export const PODERES = {
  turbo:   { nombre: 'Turbo',   dura: 3,   color: '#ff7a1a', juegos: ['futbol', 'sumo', 'latas', 'carrera'] },
  muelle:  { nombre: 'Salto',   dura: 0,   color: '#1f9070', juegos: ['futbol', 'sumo', 'latas', 'carrera'] },
  gigante: { nombre: 'Gigante', dura: 7,   color: '#8a4fc8', juegos: ['futbol', 'sumo', 'latas', 'carrera'] },
  aceite:  { nombre: 'Aceite',  dura: 12,  color: '#2b2e33', juegos: ['futbol', 'sumo', 'latas', 'carrera'] },
  iman:    { nombre: 'Imán',    dura: 6,   color: '#d8322a', juegos: ['futbol', 'latas'] },
};
