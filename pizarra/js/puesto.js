/* Un puesto del aula: silla, patas, torre, monitor, teclado y ratón, en una sola malla que se
   repite en todas las mesas. El tablero va aparte, en aula.js, porque lleva su propia luz.
   Lo usa también el script de la luz: aquí no puede haber nada del navegador */
import * as T from './three.min.js';
import { COLOR } from '../ajustes.js';
import { cajaRedonda } from './formas.js';

const NEGRO = '#1b1d20', GRIS = '#303439', TUBO = '#8f979b', HAYA = COLOR.madera;
export const PANTALLA = { w: 3.72, h: 2.1, en: [0.6, 6.53, 0.945] };
export const ALTO_MESA = 4.8;

/* cada pieza: tamaño, centro y color. r: esquinas redondeadas, vistas desde «cara» (z, x o y). tubo: es un cilindro */
export function piezas(puesto) {
  const p = (caja, en, color, mas) => ({ caja, en, color, ...mas });
  return [
    p([puesto, 0.19, 4.2], [0, 4.69, 0], HAYA),                                              // el canto del tablero
    ...[1.8, -1.8].map((z) => p([0.3, 4.6, 0.3], [0.35 - puesto / 2, 2.3, z], TUBO, { tubo: 10 })),
    /* la torre va detrás del monitor, de lado: por la izquierda asoma un poco el frontal, con sus rejillas */
    p([2.9, 2.45, 1.4], [-0.55, 6.03, -0.6], NEGRO, { r: 0.07, cara: 'x' }),
    p([0.02, 2.1, 1.1], [-2.01, 6.03, -0.6], GRIS), ...[0, 1, 2, 3, 4].map((i) => p([0.03, 0.05, 0.9], [-2.02, 5.25 + i * 0.22, -0.6], NEGRO)),
    p([3.94, 2.34, 0.16], [0.6, 6.5, 0.86], NEGRO, { r: 0.08, cara: 'z' }),
    p([0.4, 1.1, 0.14], [0.6, 5.35, 0.7], NEGRO), p([1.5, 0.07, 1], [0.6, 4.84, 0.7], NEGRO, { r: 0.25, cara: 'y' }),
    p([2.8, 0.1, 0.85], [0.5, 4.85, 1.58], NEGRO, { r: 0.07, cara: 'y' }), ...[0, 1, 2, 3].map((i) => p([2.6, 0.03, 0.13], [0.5, 4.91, 1.31 + i * 0.18], GRIS)),
    p([0.42, 0.24, 0.62], [2.3, 4.86, 1.55], NEGRO, { bola: true }),
    p([2.3, 0.12, 2.1], [0.35, 2.85, 3.5], HAYA, { r: 0.3, cara: 'y' }), p([2.2, 1.05, 0.12], [0.35, 5, 4.62], HAYA, { r: 0.22, cara: 'z' }),
    ...[[-0.65, 2.6, 2.8], [1.35, 2.6, 2.8], [-0.65, 4.52, 5.2], [1.35, 4.52, 5.2]].map(([x, z, h]) => p([0.14, h, 0.14], [x, h / 2, z], TUBO, { tubo: 6 })),
  ];
}

function geometria({ caja: [w, h, d], r, cara, tubo, bola }) {
  if (tubo) return new T.CylinderGeometry(w / 2, w / 2, h, tubo, 1, true);
  if (bola) return new T.SphereGeometry(0.5, 10, 6).scale(w, h, d);
  if (!r) return new T.BoxGeometry(w, h, d);
  const b = 0.03;
  if (cara === 'x') return cajaRedonda(d, h, w, r, b, 2, 1).translate(0, 0, -w / 2).rotateY(Math.PI / 2);
  if (cara === 'y') return cajaRedonda(w, d, h, r, Math.min(b, h / 3), 3, 1).translate(0, 0, -h / 2).rotateX(-Math.PI / 2);
  return cajaRedonda(w, h, d, r, b, 3, 1).translate(0, 0, -d / 2);
}

/* todas las piezas juntas. En el color de cada vértice va el de la pieza; la luz se multiplica después */
export function crearPuesto(puesto) {
  const P = [], N = [], C = [];
  for (const q of piezas(puesto)) {
    const g = geometria(q).translate(...q.en), s = g.index ? g.toNonIndexed() : g, c = new T.Color(q.color);
    P.push(...s.attributes.position.array); N.push(...s.attributes.normal.array);
    for (let i = 0; i < s.attributes.position.count; i++) C.push(c.r, c.g, c.b);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
  return g;
}
