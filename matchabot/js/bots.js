/* Los robots que rellenan los huecos. Juegan con las mismas órdenes que cualquiera: la
   potencia de cada motor y el botón de acción. FUERZA es lo buenos que son, de 0 a 100 */
import { altura, aPunto, enCircuito, equipoDe, gira, NPOD, tengo } from './mundo.js';
const FUERZA = 78, lim = (v, a, b) => Math.min(b, Math.max(a, v)), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

/* se pone detrás del objeto, mirando a la meta, y luego lo empuja */
function lleva(q, o, gx, gy, fuerza) {
  const a = Math.atan2(gy - o.y, gx - o.x), cx = Math.cos(a), cy = Math.sin(a), rx = q.x - o.x, ry = q.y - o.y;
  const detras = -(rx * cx + ry * cy), lado = -rx * cy + ry * cx;
  if (detras > 0.35 && Math.abs(lado) < 0.34 + detras * 0.12) return aPunto(q, o.x + cx * 1.2 - cy * lado * -0.4, o.y + cy * 1.2 + cx * lado * -0.4, fuerza);
  if (detras < 0.4) { const s = Math.sign(lado) || 1; return aPunto(q, o.x - cx * 1.0 - cy * s * 1.15, o.y - cy * 1.0 + cx * s * 1.15, fuerza); }   // da un rodeo para no empujarlo al revés
  return aPunto(q, o.x - cx * 0.95, o.y - cy * 0.95, fuerza);
}
const JUEGA = {
  futbol(p, i, q, eq, s) {
    const { W, H } = p.e;
    const b = p.cosas[0], f = { x: b.x + b.vx * 0.25, y: b.y + b.vy * 0.25 };
    const mios = p.robots.map((r, j) => ({ r, j })).filter((o) => o.r.activo && equipoDe(p, o.j) === eq).sort((a, c) => dist(a.r, f) - dist(c.r, f));
    const puesto = mios.findIndex((o) => o.j === i), meta = -s * W;
    if (puesto === 0) {
      const gy = lim(-b.y * 0.25, -0.8, 0.8), alPalo = Math.abs(gira(Math.atan2(gy - q.y, meta - q.x) - q.a)) < 0.2;
      if (tengo(p, i) && alPalo && Math.abs(meta - q.x) < 6.5) q.ch = (q.ch + 1) & 255;
      return lleva(q, f, meta, gy, FUERZA);
    }
    if (puesto === mios.length - 1) return aPunto(q, s * (W - 1), lim(b.y * 0.55, 0.3 - p.e.por, p.e.por - 0.3), FUERZA);                              // el último, de portero
    return aPunto(q, lim(b.x + s * 2.6, 2.5 - W, W - 2.5), b.y > 0 ? lim(b.y - 2.4, -H + 1, 1) : lim(b.y + 2.4, -1, H - 1), FUERZA * 0.85);
  },
  sumo(p, i, q, eq) {
    const DOHYO = p.e.R, d = Math.hypot(q.x, q.y);
    if (p.e.caida) for (const k of [0, -0.6, 0.6]) if (altura(p.e, q.x + Math.cos(q.a + k) * 1.25, q.y + Math.sin(q.a + k) * 1.25) < -1) { const g = q.a + (k > 0 ? -1.6 : k < 0 ? 1.6 : Math.sin(p.t) > 0 ? 2 : -2); return d > DOHYO - 1.5 ? aPunto(q, 0, 0.01, FUERZA) : aPunto(q, q.x + Math.cos(g) * 2, q.y + Math.sin(g) * 2, 60); }   // hay un hueco delante
    if (d > DOHYO - 1.1 && Math.cos(Math.atan2(q.y, q.x) - q.a) > 0.1) return aPunto(q, 0, 0, FUERZA);
    let o = null; p.robots.forEach((r, j) => { if (r.activo && !(r.fuera > 0) && equipoDe(p, j) !== eq && (!o || dist(q, r) < dist(q, o))) o = r; });
    if (!o) return aPunto(q, 0, 0, FUERZA);
    if (dist(q, o) < 1.6 && d < DOHYO - 0.9 && q.cd <= 0 && Math.abs(gira(Math.atan2(o.y - q.y, o.x - q.x) - q.a)) < 0.3 && Math.random() < 0.06) q.ch = (q.ch + 1) & 255;
    return aPunto(q, o.x + o.vx * 0.2, o.y + o.vy * 0.2, FUERZA);
  },
  latas(p, i, q, eq, s) {
    const { W, H, BASE } = p.e;
    if (q.atras > 0) { q.atras--; return [-70, -70]; }
    if (tengo(p, i)) { if (q.x * s > BASE + 0.7) q.atras = 20; return aPunto(q, s * (W - 0.6), lim(q.y, 2.2 - H, H - 2.2), FUERZA); }   // con lata, a la base; allí la suelta dando marcha atrás
    let o = null, m = 1e9; p.cosas.forEach((c, j) => { if (c.t || c.x * s > BASE + 0.25) return; const v = dist(q, c) + ((j + i * 5) % 4) * 0.5 + (s * c.x < -BASE ? 3 : 0); if (v < m) { m = v; o = c; } });
    return o ? aPunto(q, o.x, o.y, FUERZA) : aPunto(q, s * (BASE - 0.8), 0, FUERZA);
  },
  carrera(p, i, q) { const [x, y] = enCircuito(p.e, q.f + (p.e.grande ? 3 : 1.5) / p.e.circ.largo, ((i % 3) - 1) * 0.55); if (Math.random() < 0.004 && !q.aire) q.ch = (q.ch + 1) & 255; return aPunto(q, x, y, FUERZA + (i % 4) * 4); },
};
export function piensa(p, i) {
  const q = p.robots[i], eq = equipoDe(p, i);
  if (p.fase !== 'juega') { q.l = q.r = 0; return; }
  /* si lleva un rato empujando sin moverse, da marcha atrás girando */
  q.lelo = Math.abs(q.l) + Math.abs(q.r) > 60 && Math.hypot(q.vx, q.vy) < 0.35 ? (q.lelo || 0) + 1 : Math.max(0, (q.lelo || 0) - 1);
  if (q.lelo > 40) { q.lelo = 0; q.huye = 24; }
  if (q.huye > 0) { q.huye--; q.l = i % 2 ? -80 : -30; q.r = i % 2 ? -30 : -80; return; }
  /* usa lo que haya cogido; el salto se lo guarda si no hay nada que esquivar */
  if (q.pw && !q.aire && Math.random() < (NPOD[q.pw] === 'muelle' ? 0.002 : 0.012)) q.us = (q.us + 1) & 255;
  const asp = p.e.aspas[0]; if (asp && NPOD[q.pw] === 'muelle') { const g = p.tt * asp.vel, v = -(q.x - asp.x) * Math.sin(g) + (q.y - asp.y) * Math.cos(g); if (Math.abs(v) < 1.1) q.us = (q.us + 1) & 255; }
  /* cada uno tiene ratos mejores y peores, para que no jueguen todos igual */
  const ganas = 0.82 + 0.18 * Math.sin(p.t * 0.37 + i * 2.1) + (Math.random() - 0.5) * 0.1;
  [q.l, q.r] = JUEGA[p.juego](p, i, q, eq, eq ? 1 : -1).map((v) => Math.round(v * ganas));
}
