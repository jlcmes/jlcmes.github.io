/* Formas que usan a la vez la web y el script de la luz. Aquí no puede haber nada del navegador */
import * as T from './three.min.js';

/* caja con las esquinas redondeadas. vueltas y cortes: cuántas caras tienen la curva y el bisel */
export function cajaRedonda(w, h, d, r, bisel = 0.02, vueltas = 6, cortes = 3) {
  const s = new T.Shape(), a = w / 2 - bisel, b = h / 2 - bisel;
  r = Math.min(r, a, b);
  s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.absarc(a - r, -b + r, r, -Math.PI / 2, 0);
  s.lineTo(a, b - r); s.absarc(a - r, b - r, r, 0, Math.PI / 2);
  s.lineTo(-a + r, b); s.absarc(-a + r, b - r, r, Math.PI / 2, Math.PI);
  s.lineTo(-a, -b + r); s.absarc(-a + r, -b + r, r, Math.PI, Math.PI * 1.5);
  const g = new T.ExtrudeGeometry(s, { depth: Math.max(d - 2 * bisel, 0.001), bevelSize: bisel, bevelThickness: bisel, bevelSegments: cortes, curveSegments: vueltas });
  g.translate(0, 0, bisel);
  return g;
}
