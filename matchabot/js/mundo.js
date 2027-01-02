/* Las reglas y la física. No sabe nada de pantallas ni de redes: recibe la potencia de los
   motores y mueve los robots. Lo ejecutan todos los jugadores a la vez y manda el anfitrión.
   El azul defiende la izquierda (x negativas) y el amarillo la derecha. */
import { ROBOTS } from '../ajustes.js';
import { ESCENARIOS, PODERES } from '../escenarios.js';

export const R = 0.5, CM = 20, G = 11;                         // radio de un robot, centímetros por unidad y gravedad
export const FONDO = 1.1, CHAFLAN = 1.3, LINEA = 0.17, VUELTAS = 3;
export const FASES = ['espera', 'cuenta', 'juega', 'pausa', 'fin'];
export const NPOD = ['', ...Object.keys(PODERES)];             // un power-up viaja como su número
const lim = (v, a, b) => Math.min(b, Math.max(a, v)), RAD = Math.PI / 180;
export const gira = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/* ---- los circuitos: una curva cerrada, en puntos muy juntos [x, y, altura] ---- */
function curva(nudos, pule) {
  const n = nudos.length, p = [];
  for (let i = 0; i < n; i++) for (let k = 0; k < 24; k++) {
    const [a, b, c, d] = [-1, 0, 1, 2].map((j) => nudos[(i + j + n) % n]), t = k / 24;
    p.push([0, 1, 2].map((e) => { const [A, B, C, D] = [a, b, c, d].map((q) => q[e] || 0); return 0.5 * (2 * B + (C - A) * t + (2 * A - 5 * B + 4 * C - D) * t * t + (3 * B - A - 3 * C + D) * t * t * t); }));
    if (p.at(-1)[2] < 0) p.at(-1)[2] = 0;
  }
  for (let v = 0; v < pule; v++) { const q = p.map((a) => [a[0], a[1]]), m = q.length; p.forEach((a, i) => { for (const k of [0, 1]) a[k] = (q[(i + m - 1) % m][k] + 2 * q[i][k] + q[(i + 1) % m][k]) / 4; }); }   // redondea las curvas
  let total = 0; const s = [0];
  p.forEach((a, i) => { const q = p[(i + 1) % p.length]; total += Math.hypot(q[0] - a[0], q[1] - a[1]); s.push(total); });
  return { p, s: s.map((v) => v / total), largo: total };
}
/* rejilla: para cada casilla, los tramos que pasan cerca. Un puente deja dos en la misma */
function rejilla(e) {
  const { p } = e.circ, m = new Map(), lejos = e.ancho + 2.2;
  p.forEach((a, i) => { for (let x = Math.floor(a[0] - lejos); x <= a[0] + lejos; x++) for (let y = Math.floor(a[1] - lejos); y <= a[1] + lejos; y++) { const d = Math.hypot(x + 0.5 - a[0], y + 0.5 - a[1]); if (d > lejos) continue; const k = x * 1000 + y; if (!m.has(k)) m.set(k, []); m.get(k).push([i, d]); } });
  for (const [k, l] of m) {                                     // junta los seguidos y se queda con el más cercano de cada grupo
    const g = []; for (const q of l.sort((a, b) => a[0] - b[0])) { const u = g.at(-1); if (u && q[0] - u.fin < 14) { u.fin = q[0]; if (q[1] < u.d) { u.d = q[1]; u.i = q[0]; } } else g.push({ ini: q[0], fin: q[0], d: q[1], i: q[0] }); }
    if (g.length > 1 && g[0].ini + p.length - g.at(-1).fin < 14) { const u = g.pop(); if (u.d < g[0].d) g[0].i = u.i; }
    m.set(k, g.map((q) => q.i));
  }
  return m;
}
/* los tramos que hay bajo un punto: fracción, distancia al centro, lado y altura de cada uno */
export function vias(e, x, y) {
  const g = e.rej.get(Math.floor(x) * 1000 + Math.floor(y)); if (!g) return [];
  const { p, s } = e.circ, n = p.length;
  return g.map((c) => {
    let m = null;
    for (let j = c - 5; j <= c + 5; j++) {
      const i = (j + n) % n, a = p[i], b = p[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy, k = lim(((x - a[0]) * dx + (y - a[1]) * dy) / L, 0, 1), ex = x - a[0] - dx * k, ey = y - a[1] - dy * k, d = Math.hypot(ex, ey);
      if (!m || d < m.d) m = { d, f: s[i] + (s[i + 1] - s[i]) * k, z: a[2] + (b[2] - a[2]) * k, nx: -dy / Math.sqrt(L), ny: dx / Math.sqrt(L), lado: (dx * ey - dy * ex) / Math.sqrt(L) };
    }
    return m;
  });
}
const enHueco = (e, f) => e.huecos.some(([a, b]) => f > a && f < b);
/* la vía que pisa algo que está a la altura z: la más alta de las que tiene debajo */
export function via(e, x, y, z = 1e9) { let m = null; for (const v of vias(e, x, y)) if (v.z <= z + 0.5 && (!m || (Math.abs(v.z - m.z) > 0.8 ? v.z > m.z : v.d < m.d))) m = v; return m; }
/* punto a una fracción f del circuito: x, y, rumbo y altura */
export function enCircuito(e, f, lado = 0) {
  const { p, s } = e.circ; f = ((f % 1) + 1) % 1;
  let i = 0, j = p.length; while (j - i > 1) { const m = (i + j) >> 1; if (s[m] <= f) i = m; else j = m; }
  const a = p[i], b = p[(i + 1) % p.length], k = (f - s[i]) / (s[i + 1] - s[i]), r = Math.atan2(b[1] - a[1], b[0] - a[0]);
  return [a[0] + (b[0] - a[0]) * k - Math.sin(r) * lado, a[1] + (b[1] - a[1]) * k + Math.cos(r) * lado, r, a[2] + (b[2] - a[2]) * k];
}

/* ---- prepara un escenario: calcula lo que hace falta una sola vez ---- */
const hechos = {};
export function prepara(juego, n) {
  if (juego === 'mision') return prepara.mision(n);             // en el entrenamiento llega el campo ya hecho
  const l = ESCENARIOS[juego]; n = l[n] ? n : 0; const clave = juego + n; if (hechos[clave]) return hechos[clave];
  const o = l[n], e = { relieve: [], zonas: [], trastos: [], poderes: [], aspas: [], agujeros: [], saltos: [], vel: 1, por: 1.5, base: 'verde', linea: juego === 'carrera' ? 'negro' : 'blanco', ...o, juego, n, id: clave, BASE: o.W - 2.6 };
  e.zonas = [...e.zonas]; e.trastos = [...e.trastos]; e.poderes = [...e.poderes]; e.huecos = [];
  e.solidos = e.relieve.filter((r) => r.t === 'cuna' || r.t === 'libro'); e.suaves = e.relieve.filter((r) => r.t === 'loma' || r.t === 'borde');
  if (o.nudos) {
    e.circ = curva(o.nudos, o.grande ? 90 : 0); e.rej = rejilla(e);
    for (const h of e.saltos) { const f = vias(e, h.x, h.y).sort((a, b) => a.d - b.d)[0].f, m = h.largo / 2 / e.circ.largo; e.huecos.push([f - m, f + m]); }
    for (const [t, f, lado = 0] of o.enPista || []) { const [x, y, a, z] = enCircuito(e, f, lado); e.zonas.push({ t, x, y, z, w: 3, h: t === 'barro' ? 1.8 : t === 'turbo' ? 2.2 : 3.6, a: a / RAD }); }
    (o.conosEn || []).forEach((f, i) => { for (const s of [-1, 1]) { const [x, y] = enCircuito(e, f, s * (e.ancho - 0.35)); e.trastos.push([i % 3 ? 'cono' : 'rueda', x, y]); } });
    for (const f of o.poderesEn || []) for (const s of [-1, 0, 1]) { const [x, y] = enCircuito(e, f, s * 1.15); e.poderes.push([x, y]); }
  }
  for (const z of e.zonas) { z.c = Math.cos((z.a || 0) * RAD); z.s = Math.sin((z.a || 0) * RAD); if (z.t === 'muelle') z.r = 0.7; z.z ??= altura(e, z.x, z.y); }
  e.plano = !e.relieve.length && !e.caida && !(o.nudos || []).some((q) => q[2]);
  return (hechos[clave] = e);
}

/* el campo de una misión (misiones.js): manchas de color, una línea, muros y latas */
prepara.mision = (c) => {
  const e = { W: 8, H: 5, base: 'blanco', linea: 'negro', manchas: [], muros: [], latas: [], vel: 1, por: 0, trastos: [], poderes: [], aspas: [], agujeros: [], saltos: [], huecos: [], zonas: [], suaves: [], ...c, juego: 'mision', BASE: 99 };
  e.solidos = e.muros.map(([x, y, l, w]) => ({ t: 'libro', x, y, l, w, h: 0.7, color: '#2f6fd6' })); e.trazo = c.camino ? trazo(c.camino) : []; e.plano = !e.solidos.length;
  return e;
};
/* una línea abierta que pasa, redondeada, por esos puntos */
function trazo(n) {
  const l = [], en = (i) => n[lim(i, 0, n.length - 1)];
  for (let i = 0; i < n.length - 1; i++) for (let k = 0; k < 10; k++) { const t = k / 10; l.push([0, 1].map((e) => { const [A, B, C, D] = [-1, 0, 1, 2].map((j) => en(i + j)[e]); return 0.5 * (2 * B + (C - A) * t + (2 * A - 5 * B + 4 * C - D) * t * t + (3 * B - A - 3 * C + D) * t * t * t); })); }
  return [...l, n.at(-1)];
}
const enTrazo = (l, x, y) => l.some((a, i) => { const b = l[i + 1]; if (!b) return false; const dx = b[0] - a[0], dy = b[1] - a[1], k = lim(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy), 0, 1); return Math.hypot(x - a[0] - dx * k, y - a[1] - dy * k) < LINEA; });

/* ---- el terreno: la altura del suelo en un punto, vista desde la altura z ---- */
export function suave(e, x, y) {
  let h = 0;
  for (const r of e.suaves) {
    if (r.t === 'loma') { const d = Math.hypot(x - r.x, y - r.y); if (d < r.r) h += r.h * Math.cos(d / r.r * Math.PI / 2) ** 2; }
    else { const u = lim((Math.abs(x) - e.W + r.ancho) / r.ancho, 0, 1) * lim((Math.abs(y) - e.por - 0.3) / 1.6, 0, 1), v = lim((Math.abs(y) - e.H + r.ancho) / r.ancho, 0, 1); h += r.h * Math.min(1.25, u * u + v * v); }
  }
  return h;
}
export function altura(e, x, y, z = 1e9) {
  if (e.caida && (Math.hypot(x, y) > e.R || e.agujeros.some((a) => Math.hypot(x - a.x, y - a.y) < a.r))) return -9;
  let h = e.suaves.length ? suave(e, x, y) : 0;
  for (const r of e.solidos) {
    const c = Math.cos((r.a || 0) * RAD), s = Math.sin((r.a || 0) * RAD), u = (x - r.x) * c + (y - r.y) * s, v = -(x - r.x) * s + (y - r.y) * c;
    if (Math.abs(u) <= r.l / 2 && Math.abs(v) <= r.w / 2) h = Math.max(h, r.t === 'cuna' ? r.h * (u / r.l + 0.5) : r.h);
  }
  if (e.circ && !e.llano) { const v = via(e, x, y, z); if (v && v.d < e.ancho + 0.15 && v.z > h && !enHueco(e, v.f)) h = v.z; }
  return h;
}
const enZona = (z, x, y) => { const dx = x - z.x, dy = y - z.y; return z.r ? dx * dx + dy * dy < z.r * z.r : Math.abs(dx * z.c + dy * z.s) < z.w / 2 && Math.abs(-dx * z.s + dy * z.c) < z.h / 2; };

/* ---- qué color hay en el suelo: lo que ven el sensor de color y el siguelíneas ---- */
const casi = (v, c, g = 0.07) => Math.abs(v - c) < g;
const SUELO = {
  futbol(e, x, y) {
    const ax = Math.abs(x), ay = Math.abs(y), a = e.W - 0.8, b = e.H - 0.8, c = e.W - 2.2, d = e.por + 0.8;
    if (ax > e.W) return x < 0 ? 'azul' : 'amarillo';
    if ((casi(ax, a) && ay < b) || (casi(ay, b) && ax < a) || (casi(ax, 0) && ay < b) || casi(Math.hypot(x, y), 1.4)) return e.linea;
    if ((casi(ax, c) && ay < d) || (casi(ay, d) && ax > c && ax < a)) return e.linea;
    if (ax > c && ax < a && ay < d) return x < 0 ? 'azul' : 'amarillo';
    return e.base;
  },
  sumo(e, x, y) { const d = Math.hypot(x, y); return d > e.R ? 'rojo' : d > e.R - 0.32 || e.agujeros.some((a) => Math.hypot(x - a.x, y - a.y) < a.r + 0.3) ? 'blanco' : 'negro'; },
  latas(e, x, y) { const ax = Math.abs(x); return casi(ax, e.BASE) ? 'blanco' : ax > e.BASE ? (x < 0 ? 'azul' : 'amarillo') : e.base; },
  mision(e, x, y) { const m = e.manchas.findLast(([, a, b, w, h]) => (h === undefined ? Math.hypot(x - a, y - b) < w : Math.abs(x - a) < w / 2 && Math.abs(y - b) < h / 2)); return m ? m[0] : enTrazo(e.trazo, x, y) ? e.linea : e.base; },
  carrera(e, x, y, z) { const v = via(e, x, y, z); if (!v || v.d > e.ancho) return e.base; const m = Math.min(v.f, 1 - v.f) * e.circ.largo; return v.d < LINEA ? 'negro' : m < 0.29 ? 'rojo' : 'blanco'; },
};
export const suelo = (e, x, y, z) => SUELO[e.juego](e, x, y, z);

/* ---- una partida nueva ---- */
export const equipoDe = (p, i) => (i < p.n ? 0 : 1);
/* lo que se puede empujar: 0 es la pelota o la lata; lo demás, trastos */
export const TRASTOS = [{ r: 0.26 }, { nombre: 'caja', r: 0.38, m: 1.5, roza: 3 }, { nombre: 'cono', r: 0.24, m: 0.4, roza: 2.2 }, { nombre: 'rueda', r: 0.42, m: 1.1, roza: 1.8 }, { nombre: 'balon', r: 0.62, m: 0.35, roza: 0.6 }];
export function crearPartida(juego, n, segundos, esc = 0) {
  const p = { juego, e: prepara(juego, esc), n, dura: segundos, fase: 'espera', t: segundos, tt: 0, cuenta: 0, puntos: [0, 0], ganador: -1, atasco: 0, saca: -1, cosas: [], robots: [], pus: [], charcos: [] };
  for (let i = 0; i < 2 * n; i++) p.robots.push({ x: 0, y: 0, z: 0, a: 0, vx: 0, vy: 0, vz: 0, w: 0, l: 0, r: 0, ch: 0, hecho: 0, us: 0, usado: 0, pw: 0, turbo: 0, gig: 0, iman: 0, aire: false, cd: 0, pega: 0, patina: 0, fuera: 0, f: 0, prog: 0, mal: 0, led: 0, activo: true, modelo: 'coche' });
  p.pus = p.e.poderes.map(([x, y]) => ({ x, y, z: altura(p.e, x, y), tipo: sortea(p), vuelve: 0 }));
  coloca(p);
  return p;
}
function sortea(p) { const l = NPOD.map((k, i) => (i && PODERES[k].juegos.includes(p.juego) ? i : 0)).filter(Boolean); return l[(Math.random() * l.length) | 0]; }
export function coloca(p) { p.robots.forEach((_, i) => colocaRobot(p, i)); p.charcos = []; colocaCosas(p); }
function colocaCosas(p) {
  const e = p.e; p.atasco = 0;
  if (p.juego === 'futbol') p.cosas = [cosa(e, 0, (Math.random() - 0.5) * 0.6, 0)];
  else if (p.juego === 'latas' || p.juego === 'mision') p.cosas = e.latas ? e.latas.map(([x, y]) => cosa(e, x, y, 0)) : Array.from({ length: 12 }, (_, i) => cosa(e, ((i % 3) - 1) * 1.5, (((i / 3) | 0) - 1.5) * 2, 0));
  else p.cosas = [];
  for (const [t, x, y] of e.trastos) p.cosas.push(cosa(e, x, y, TRASTOS.findIndex((q) => q.nombre === t)));
}
const cosa = (e, x, y, t) => ({ x, y, z: altura(e, x, y), vx: 0, vy: 0, vz: 0, t, r: TRASTOS[t].r });
function colocaRobot(p, i) {
  const q = p.robots[i], e = p.e, eq = equipoDe(p, i), k = i % p.n, s = eq ? 1 : -1, y = (k - (p.n - 1) / 2);
  Object.assign(q, { vx: 0, vy: 0, vz: 0, w: 0, fuera: 0, cd: 0, hecho: q.ch, usado: q.us, pw: 0, turbo: 0, gig: 0, iman: 0, pega: 0, patina: 0, mal: 0, a: eq ? Math.PI : 0 });
  if (p.juego === 'futbol') {
    q.x = s * (k === p.n - 1 && p.n > 1 ? e.W - 1.6 : 2.6 + (k % 2) * 1.1); q.y = k === p.n - 1 && p.n > 1 ? 0 : p.n < 3 ? 0 : (k - (p.n - 2) / 2) * 2.4;
    if (p.saca >= 0 && p.saca !== eq && Math.abs(q.x) < e.W - 2) q.x += s * 1.7;                                  // saca quien ha encajado
  } else if (p.juego === 'sumo') { const g = y * 0.55, r = e.R * 0.67; q.x = s * r * Math.cos(g); q.y = r * Math.sin(g); q.a = Math.atan2(-q.y, -q.x); }
  else if (p.juego === 'latas') { q.x = s * (e.W - 1.4); q.y = y * 2; }
  else if (p.juego === 'mision') { [q.x, q.y] = e.salida; q.a = e.salida[2] * RAD; }
  else { q.prog = -(0.8 + (k * 2 + eq) * 1.15) / e.circ.largo; const [x, yy, a] = enCircuito(e, q.prog); q.x = x; q.y = yy; q.a = a; q.f = q.prog + 1; }       // en fila sobre la línea, un equipo y el otro
  q.z = altura(e, q.x, q.y);
}
export function empieza(p) { p.puntos = [0, 0]; p.ganador = -1; p.saca = -1; p.t = p.dura; coloca(p); for (const o of p.pus) o.vuelve = 0; p.fase = 'cuenta'; p.cuenta = 3.4; }

/* ---- física: la calculan todos ---- */
const chocan = (a, b, ra, rb, ma, mb, bote) => {
  const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-6, m = ra + rb - d;
  if (m <= 0 || Math.abs(a.z - b.z) > 0.65) return false;
  const nx = dx / d, ny = dy / d, s = ma + mb;
  a.x -= nx * m * mb / s; a.y -= ny * m * mb / s; b.x += nx * m * ma / s; b.y += ny * m * ma / s;
  const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
  if (v < 0) { const j = -(1 + bote) * v / (1 / ma + 1 / mb); a.vx -= j * nx / ma; a.vy -= j * ny / ma; b.vx += j * nx / mb; b.vy += j * ny / mb; }
  return true;
};
/* lo separa de un plano: nx, ny apuntan hacia dentro y c es la distancia al centro */
const plano = (o, nx, ny, c, r, bote) => {
  const m = o.x * nx + o.y * ny + c - r; if (m >= 0) return;
  o.x -= nx * m; o.y -= ny * m; const v = o.vx * nx + o.vy * ny; if (v < 0) { o.vx -= (1 + bote) * v * nx; o.vy -= (1 + bote) * v * ny; }
};
function bordes(p, o, r, bote, pelota) {
  const { W, H, por } = p.e;
  if (pelota && Math.abs(o.x) > W - r && Math.abs(o.y) < por && o.z < 0.7) {    // dentro de la portería
    const v = Math.abs(o.y) - (por - r); if (v > 0 && Math.abs(o.x) > W - 0.05) { o.y -= Math.sign(o.y) * v; o.vy *= -0.4; }
    if (Math.abs(o.x) > W + FONDO - r) { o.x = Math.sign(o.x) * (W + FONDO - r); o.vx *= -0.2; }
    return;
  }
  plano(o, 1, 0, W, r, bote); plano(o, -1, 0, W, r, bote); plano(o, 0, 1, H, r, bote); plano(o, 0, -1, H, r, bote);
  if (p.juego === 'futbol' || p.juego === 'latas') { const q = Math.SQRT1_2, c = (W + H - CHAFLAN) * q; for (const a of [-q, q]) for (const b of [-q, q]) plano(o, a, b, c, r, bote); }
}
/* cuánto sube el suelo hacia x y hacia y. Los escalones no cuentan */
function cuesta(e, o, g0) {
  if (e.plano) return [0, 0];
  const v = (dx, dy) => { const a = altura(e, o.x + dx, o.y + dy, o.z) - g0, b = altura(e, o.x - dx, o.y - dy, o.z) - g0, A = Math.abs(a) < 0.25, B = Math.abs(b) < 0.25; return A && B ? (a - b) / 0.4 : A ? a / 0.2 : B ? -b / 0.2 : 0; };
  return [v(0.2, 0), v(0, 0.2)];
}
/* avanza sin meterse en los escalones altos, y sube, baja o vuela según el suelo */
function mueve(e, o, dt, r, bote, gx, gy, tierra) {
  const paso = (dx, dy, k) => {
    if (!e.plano) { const s = Math.sign(dx || dy) * r * 0.85, h = altura(e, o.x + dx + (dx ? s : 0), o.y + dy + (dy ? s : 0), o.z); if (h > o.z + 0.3) { o[k] *= -bote; return; } }
    o.x += dx; o.y += dy;
  };
  paso(o.vx * dt, 0, 'vx'); paso(0, o.vy * dt, 'vy');
  const g = altura(e, o.x, o.y, o.z), vg = gx * o.vx + gy * o.vy;
  if (o.vz <= vg + 0.7 && (o.z <= g + 0.02 || (tierra && g >= o.z - 0.09))) { o.z = g; o.vz = vg; o.aire = false; return; }
  o.vz -= G * dt; o.z += o.vz * dt; o.aire = true;
  if (o.z <= g) { o.z = g; o.vz = o.vz < -1.4 && bote > 0.2 ? -o.vz * bote : vg; o.aire = o.vz > vg + 0.7; }
}
function enAspa(p, o, r) {
  let toca = false;
  for (const a of p.e.aspas) {
    if (o.z > altura(p.e, a.x + 2, a.y) + 0.5) continue;
    const g = p.tt * a.vel, c = Math.cos(g), s = Math.sin(g), dx = o.x - a.x, dy = o.y - a.y, u = dx * c + dy * s, v = -dx * s + dy * c, m = r + 0.17 - Math.abs(v);
    if (m <= 0 || Math.abs(u) > a.largo + r * 0.6) continue;
    const n = Math.sign(v) || 1; o.x -= s * n * m; o.y += c * n * m;
    const vt = a.vel * u, vn = -o.vx * s + o.vy * c, quiere = vt * 1.25; if ((quiere - vn) * n > 0) { o.vx -= s * (quiere - vn); o.vy += c * (quiere - vn); }
    toca = true;
  }
  return toca;
}
/* los tramos elevados llevan barandilla */
function barandilla(e, o, r) {
  if (!e.circ || e.plano) return;
  const v = via(e, o.x, o.y, o.z); if (!v || v.z < 0.35 || o.z < v.z - 0.3 || o.z > v.z + 0.8 || enHueco(e, v.f)) return;
  const m = Math.abs(v.lado) - (e.ancho - r * 0.8); if (m <= 0 || m > 1) return;
  const s = Math.sign(v.lado); o.x -= v.nx * s * m; o.y -= v.ny * s * m; const w = (o.vx * v.nx + o.vy * v.ny) * s; if (w > 0) { o.vx -= v.nx * s * w * 1.2; o.vy -= v.ny * s * w * 1.2; }
}
const LARGO = 0.5, ANCHO = 0.42;                                // medio robot, para empujar con el morro plano
export const talla = (q) => (q.gig > 0 ? 1.45 : 1);
const masa = (q) => ROBOTS[q.modelo].masa * (q.gig > 0 ? 3 : 1);

export function fisica(p, dt) {
  const quietos = p.fase === 'cuenta' || p.fase === 'fin', e = p.e, trucos = e.poderes.length > 0;
  p.tt += dt;
  if (p.charcos.length) { for (const c of p.charcos) c.t -= dt; p.charcos = p.charcos.filter((c) => c.t > 0); }
  p.robots.forEach((q, i) => {
    q.cd = Math.max(0, q.cd - dt); q.pega = Math.max(0, q.pega - dt * 4); q.patina = Math.max(0, q.patina - dt); q.turbo = Math.max(0, q.turbo - dt); q.gig = Math.max(0, q.gig - dt); q.iman = Math.max(0, q.iman - dt);
    if (!q.activo || q.fuera > 0) { q.hecho = q.ch; q.usado = q.us; return; }
    if (q.us !== q.usado) {                                      // gasta el power-up que lleva
      q.usado = q.us;
      if (q.pw && !quietos) {
        const k = NPOD[q.pw], D = PODERES[k]; q.pw = 0;
        if (k === 'turbo') q.turbo = D.dura; else if (k === 'gigante') q.gig = D.dura; else if (k === 'iman') q.iman = D.dura; else if (k === 'muelle') { q.vz = 6.2; q.z += 0.03; q.vx += Math.cos(q.a) * 1.5; q.vy += Math.sin(q.a) * 1.5; }
        else if (k === 'aceite' && p.charcos.length < 6) { let x = q.x - Math.cos(q.a) * 1.3, y = q.y - Math.sin(q.a) * 1.3; if (altura(e, x, y) < -1) { x = q.x; y = q.y; } p.charcos.push({ x, y, t: D.dura }); }
      }
    }
    const m = ROBOTS[q.modelo], l = quietos ? 0 : lim(q.l, -100, 100) / 100, r = quietos ? 0 : lim(q.r, -100, 100) / 100;
    const g0 = altura(e, q.x, q.y, q.z), tierra = q.z - g0 < 0.06 && q.vz < 2.5, [gx, gy] = tierra ? cuesta(e, q, g0) : [0, 0];
    let v = (l + r) / 2 * m.velocidad * e.vel, agarre = q.patina > 0 ? 1.4 : 7, ax = 0, ay = 0;
    if (p.juego === 'carrera') { const w = via(e, q.x, q.y, q.z); if (!w || w.d > e.ancho) v *= 0.5; }
    if (trucos || e.zonas.length) for (const z of e.zonas) {
      if (!tierra || !enZona(z, q.x, q.y) || Math.abs(z.z - q.z) > 0.9) continue;
      if (z.t === 'hielo') agarre = Math.min(agarre, 1.3); else if (z.t === 'barro' && !(q.gig > 0)) v *= 0.45; else if (z.t === 'turbo') q.turbo = Math.max(q.turbo, 0.7);
      else if (z.t === 'cinta') { ax = z.c * z.v; ay = z.s * z.v; } else if (z.t === 'muelle') { q.vz = z.f; q.z += 0.03; }
    }
    for (const c of p.charcos) if (tierra && Math.hypot(q.x - c.x, q.y - c.y) < 0.95) { q.patina = 0.6; q.w += (i % 2 ? 26 : -26) * dt; }
    if (q.turbo > 0) v *= 1.55;
    q.w += ((r - l) / 2 * m.giro - q.w) * (1 - Math.exp(-dt * (tierra ? 13 : 3))); q.a = gira(q.a + q.w * dt);
    const c = Math.cos(q.a), s = Math.sin(q.a);
    if (tierra) { const k = 1 - Math.exp(-dt * agarre), sube = gx * c + gy * s; v *= lim(1 - sube * Math.sign(v) * 0.7, 0.45, 1.4); q.vx += (c * v + ax - q.vx) * k - gx * G * 0.16 * dt; q.vy += (s * v + ay - q.vy) * k - gy * G * 0.16 * dt; }
    if (q.ch !== q.hecho) {
      q.hecho = q.ch;
      if (q.cd <= 0 && !quietos) {
        q.pega = 1; q.cd = 0.5;
        if (p.juego === 'sumo' || p.juego === 'carrera') { q.cd = p.juego === 'sumo' ? 1.6 : 4; q.vx += c * 5; q.vy += s * 5; }
        const T = talla(q);
        for (const o of p.cosas) {
          const lx = ((o.x - q.x) * c + (o.y - q.y) * s) / T, ly = (-(o.x - q.x) * s + (o.y - q.y) * c) / T;
          if (lx > 0.2 && lx < 0.84 + o.r && Math.abs(ly) < 0.24 + o.r && Math.abs(o.z - q.z) < 0.7) { const f = (o.t ? 6 : 8.5) * (T > 1 ? 1.25 : 1); o.vx = c * f + q.vx * 0.5; o.vy = s * f + q.vy * 0.5; if (!e.plano || trucos) { o.vz = 2.1; o.z += 0.03; } }
        }
      }
    }
    mueve(e, q, dt, R * 0.8, 0.1, gx, gy, tierra);
    if (q.iman > 0) for (const o of p.cosas) { if (o.t) continue; const dx = q.x + c * 0.8 - o.x, dy = q.y + s * 0.8 - o.y, d = Math.hypot(dx, dy); if (d < 5 && d > 0.15) { o.vx += dx / d * 26 * dt; o.vy += dy / d * 26 * dt; } }
  });
  for (const o of p.cosas) {
    const T = TRASTOS[o.t], bola = (p.juego === 'futbol' && !o.t) || o.t === 4, g0 = altura(e, o.x, o.y, o.z), tierra = o.z - g0 < 0.06 && o.vz < 1.5;
    if (tierra && !e.aspas.length && Math.abs(o.vx) + Math.abs(o.vy) < 0.01 && !bola && !e.zonas.some((z) => z.t === 'cinta')) { o.vx = o.vy = 0; continue; }
    const [gx, gy] = tierra ? cuesta(e, o, g0) : [0, 0];
    if (tierra) {
      let roza = T.roza || (p.juego === 'futbol' ? 0.7 : 3.6), ax = 0, ay = 0;
      for (const z of e.zonas) if (enZona(z, o.x, o.y) && Math.abs(z.z - o.z) < 0.9) { if (z.t === 'hielo') roza *= 0.35; else if (z.t === 'cinta') { ax = z.c * z.v; ay = z.s * z.v; } else if (z.t === 'muelle' && bola) { o.vz = z.f * 0.8; o.z += 0.03; } }
      const f = Math.exp(-dt * roza); o.vx = ax + (o.vx - ax) * f; o.vy = ay + (o.vy - ay) * f;
      if (bola || Math.hypot(gx, gy) > 0.45) { o.vx -= gx * G * 0.6 * dt; o.vy -= gy * G * 0.6 * dt; }
    }
    mueve(e, o, dt, o.r, bola ? 0.55 : 0.25, gx, gy, tierra);
    if (o.z < -4) Object.assign(o, cosa(e, 0, e.R * 0.55, o.t));
  }
  const vivos = p.robots.filter((q) => q.activo && !(q.fuera > 0));
  for (let i = 0; i < vivos.length; i++) for (let j = i + 1; j < vivos.length; j++) {
    const a = vivos[i], b = vivos[j], ra = R * talla(a), rb = R * talla(b);
    if (p.juego === 'sumo' && Math.hypot(a.x - b.x, a.y - b.y) < ra + rb) { if (a.pega > 0 && !(b.pega > a.pega)) b.patina = 0.55; else if (b.pega > 0) a.patina = 0.55; }   // la embestida hace patinar
    chocan(a, b, ra, rb, masa(a), masa(b), a.patina || b.patina ? 0.6 : 0.15);
  }
  for (let vez = 0; vez < 2; vez++) {
    for (let i = 0; i < p.cosas.length; i++) for (let j = i + 1; j < p.cosas.length; j++) { const a = p.cosas[i], b = p.cosas[j]; chocan(a, b, a.r, b.r, TRASTOS[a.t].m || 0.6, TRASTOS[b.t].m || 0.6, 0.3); }
    for (const q of vivos) {
      const c = Math.cos(q.a), s = Math.sin(q.a), T = talla(q), L = LARGO * T, A = ANCHO * T;
      for (const o of p.cosas) {
        const dx = o.x - q.x, dy = o.y - q.y; if (dx * dx + dy * dy > (0.7 * T + o.r) ** 2 + 0.2 || o.z > q.z + 0.62 * T || o.z < q.z - 0.62) continue;
        const lx = dx * c + dy * s, ly = -dx * s + dy * c, px = lim(lx, -L, L), py = lim(ly, -A, A);
        if ((p.juego === 'latas' || p.juego === 'mision') && !o.t && lx > L && lx < L + o.r + 0.15 && Math.abs(ly) < 0.38 * T && q.pega <= 0 && q.vx * c + q.vy * s > -0.4) {   // la pala sujeta la lata, hasta que das marcha atrás
          const f = 1 - Math.exp(-dt * 22), h = (L + o.r - lx) * 6, g = -ly * 6; o.vx += (q.vx - q.w * dy + c * h - s * g - o.vx) * f; o.vy += (q.vy + q.w * dx + s * h + c * g - o.vy) * f;
        }
        let ex = lx - px, ey = ly - py, d = Math.hypot(ex, ey), m;
        if (d > o.r) continue;
        if (d < 1e-4) { const ax = L - Math.abs(lx), ay = A - Math.abs(ly); if (ax < ay) { ex = Math.sign(lx) || 1; ey = 0; m = ax + o.r; } else { ex = 0; ey = Math.sign(ly) || 1; m = ay + o.r; } } else { ex /= d; ey /= d; m = o.r - d; }
        const nx = ex * c - ey * s, ny = ex * s + ey * c;
        o.x += nx * m; o.y += ny * m;
        const qx = q.vx - q.w * dy, qy = q.vy + q.w * dx, v = (o.vx - qx) * nx + (o.vy - qy) * ny;
        if (v < 0) { o.vx -= 1.15 * v * nx; o.vy -= 1.15 * v * ny; if (o.t && T === 1) { const f = v * TRASTOS[o.t].m * 0.12; q.vx += nx * f; q.vy += ny * f; if (v < -3.4 && !o.aire) { o.vz = 2.4; o.z += 0.03; } } }
        if (ex > 0.8 && Math.abs(ly) < 0.36 * T) {              // el parachoques es un poco cóncavo: ayuda a llevarla
          const lat = -(o.vx - qx) * s + (o.vy - qy) * c, f = (-lat * 9 - ly * 34) * dt; o.vx -= s * f; o.vy += c * f;
        }
      }
    }
  }
  for (const o of p.cosas) { enAspa(p, o, o.r); barandilla(e, o, o.r); if (!e.caida) bordes(p, o, o.r, 0.55, p.juego === 'futbol' && !o.t); }
  for (const q of vivos) {
    const r = R * talla(q); if (enAspa(p, q, r)) q.patina = Math.max(q.patina, 0.3);
    barandilla(e, q, r);
    if (e.caida) continue;
    if (p.juego === 'sumo') { plano(q, 1, 0, e.W, R, 0); plano(q, -1, 0, e.W, R, 0); plano(q, 0, 1, e.H + 0.6, R, 0); plano(q, 0, -1, e.H + 0.6, R, 0); } else bordes(p, q, r, 0, false);
  }
  if (p.juego === 'carrera') for (const q of vivos) {           // cuánto lleva recorrido, sin dejar atajar
    let m = null; for (const v of vias(e, q.x, q.y)) { let k = v.f - q.f; k -= Math.round(k); if (v.d < e.ancho + 0.35 && Math.abs(v.z - q.z) < 2.3 && Math.abs(k) < Math.min(0.06, 5 / e.circ.largo) && (!m || Math.abs(k) < Math.abs(m.k))) m = { k, f: v.f, z: v.z }; }
    if (m) { q.f = m.f; q.prog += m.k; }
  }
}

/* ---- reglas: solo las aplica el anfitrión ---- */
export function reglas(p, dt) {
  const juega = p.fase === 'juega', e = p.e;
  if (p.fase !== 'cuenta' && p.fase !== 'fin') for (const o of p.pus) {                            // coger power-ups
    if (o.vuelve > 0) { o.vuelve -= dt; if (o.vuelve <= 0) o.tipo = sortea(p); continue; }
    const q = p.robots.find((r) => r.activo && !(r.fuera > 0) && !r.pw && Math.hypot(r.x - o.x, r.y - o.y) < 0.95 && Math.abs(r.z - o.z) < 1.3);
    if (q) { q.pw = o.tipo; o.vuelve = 8; }
  }
  if (p.juego === 'carrera' && !e.plano || e.grande && p.juego === 'carrera') for (const q of p.robots) {     // a la pista otra vez
    if (!q.activo) continue; const v = via(e, q.x, q.y, q.z); if (v && v.d < e.ancho + 0.3 && Math.abs(gira((v.f - q.f) * 2 * Math.PI)) < 0.3 && q.z > v.z - 0.25) { if (!q.aire) q.mal = 0; } else q.mal += dt;
    if (q.mal > 2.4) { const [x, y, a, z] = enCircuito(e, q.f); Object.assign(q, { x, y, a, z, vx: 0, vy: 0, vz: 0, w: 0, mal: 0 }); if (e.huecos.some(([h, k]) => q.f > h - 0.004 && q.f < k)) { const [x2, y2, a2, z2] = enCircuito(e, e.huecos[0][1] + 0.006); Object.assign(q, { x: x2, y: y2, a: a2, z: z2 }); } }
  }
  if (p.fase === 'cuenta') { p.cuenta -= dt; if (p.cuenta <= 0) p.fase = 'juega'; return; }
  if (p.fase === 'pausa') { p.cuenta -= dt; if (p.cuenta <= 0) { coloca(p); p.fase = 'juega'; } return; }
  if (p.fase === 'fin') { p.cuenta -= dt; if (p.cuenta <= 0) { p.fase = 'espera'; p.t = p.dura; coloca(p); } return; }
  if (p.juego === 'futbol') {
    const b = p.cosas[0];
    if (Math.abs(b.x) > e.W + b.r * 0.6) { if (juega) { p.saca = b.x > 0 ? 1 : 0; p.puntos[1 - p.saca]++; p.fase = 'pausa'; p.cuenta = 1.8; } else coloca(p); return; }
    p.atasco = Math.hypot(b.vx, b.vy) < 0.35 ? p.atasco + dt : 0;                                 // pelota atascada: al centro
    if (p.atasco > 7) { Object.assign(b, cosa(e, 0, 0, 0)); p.atasco = 0; }
  } else if (p.juego === 'sumo') {
    p.robots.forEach((q, i) => {
      if (q.fuera > 0) { q.fuera -= dt; if (q.fuera <= 0) colocaRobot(p, i); return; }
      if (q.activo && (e.caida ? q.z < -3.5 : Math.hypot(q.x, q.y) > e.R + 0.22)) { q.fuera = e.caida ? 1.2 : 2.2; if (juega) p.puntos[1 - equipoDe(p, i)]++; }
    });
  } else if (p.juego === 'latas') {
    if (p.libre) { p.atasco = p.cosas.every((o) => o.t || Math.abs(o.x) > e.BASE) ? p.atasco + dt : 0; if (p.atasco > 4) colocaCosas(p); }      // en la práctica, recogidas todas, vuelven al centro
    if (juega) p.puntos = [0, 1].map((k) => p.cosas.filter((o) => !o.t && (k ? o.x : -o.x) > e.BASE).length); }
  else {
    p.puntos = [0, 1].map((k) => Math.max(0, ...p.robots.map((q, i) => (q.activo && equipoDe(p, i) === k ? Math.floor(q.prog + 1e-6) : 0))));
    if (juega && !p.libre) { const g = p.robots.findIndex((q) => q.activo && q.prog >= VUELTAS); if (g >= 0) { p.ganador = g; acaba(p); return; } } 
    else if (!juega) p.puntos = [0, 0];
  }
  if (juega && !p.libre) { p.t -= dt; if (p.t <= 0) { p.t = 0; if (p.juego === 'carrera') { p.ganador = p.robots.reduce((m, q, i) => (q.activo && (m < 0 || q.prog > p.robots[m].prog) ? i : m), -1); } acaba(p); } }
}
function acaba(p) { p.fase = 'fin'; p.cuenta = 9; }
/* 0 azul, 1 amarillo, -1 empate */
export const vencedor = (p) => (p.juego === 'carrera' && p.ganador >= 0 ? equipoDe(p, p.ganador) : p.puntos[0] === p.puntos[1] ? -1 : p.puntos[0] > p.puntos[1] ? 0 : 1);

/* ---- sensores ---- */
function rayo(p, yo, x, y, a) {                                 // distancia hasta lo primero que encuentra
  const c = Math.cos(a), s = Math.sin(a); let d = 1e9;
  const bola = (o, r) => { const dx = o.x - x, dy = o.y - y, b = dx * c + dy * s, q = b * b - dx * dx - dy * dy + r * r; if (q >= 0 && b > 0) d = Math.min(d, Math.max(0, b - Math.sqrt(q))); };
  for (const q of p.robots) if (q !== yo && q.activo && !(q.fuera > 0)) bola(q, R * 0.95);
  for (const o of p.cosas) bola(o, o.r);
  const fino = p.juego === 'mision' ? 0.05 : 0.2;                // en las misiones, los muros se miden al centímetro
  if (p.e.solidos.length) for (let k = fino; k < Math.min(d, 20); k += fino) if (altura(p.e, x + c * k, y + s * k, yo.z) > yo.z + 0.35) { d = k; break; }
  if (p.juego !== 'sumo') { const { W, H } = p.e;
    const pared = (nx, ny, k) => { const v = c * nx + s * ny; if (v < -1e-6) d = Math.min(d, Math.max(0, -(x * nx + y * ny + k) / v)); };
    pared(1, 0, W); pared(-1, 0, W); pared(0, 1, H); pared(0, -1, H);
  }
  return d;
}
export function ultrasonido(p, i) {
  const q = p.robots[i], x = q.x + Math.cos(q.a) * 0.42, y = q.y + Math.sin(q.a) * 0.42;
  return Math.min(400, Math.round(Math.min(...[-0.2, -0.1, 0, 0.1, 0.2].map((k) => rayo(p, q, x, y, q.a + k))) * CM));
}
const abajo = (p, i, lx, ly) => { const q = p.robots[i], c = Math.cos(q.a), s = Math.sin(q.a); return suelo(p.e, q.x + c * lx - s * ly, q.y + s * lx + c * ly, q.z); };
export const color = (p, i) => abajo(p, i, 0.34, 0);
export const linea = (p, i, lado) => abajo(p, i, 0.44, lado === 'izq' ? 0.12 : -0.12) === p.e.linea;
/* a dónde apuntar: la pelota o lata más cercana, la portería rival, la base propia, el rival más cercano o el centro */
export function destino(p, i, que) {
  const q = p.robots[i], eq = equipoDe(p, i), s = eq ? 1 : -1;
  const cerca = (l) => l.reduce((m, o) => (!m || Math.hypot(o.x - q.x, o.y - q.y) < Math.hypot(m.x - q.x, m.y - q.y) ? o : m), null);
  if (que === 'objeto') { const l = p.cosas.filter((o) => !o.t && (p.juego !== 'latas' || o.x * s < p.e.BASE + 0.1)); return cerca(l); }
  if (que === 'rival') return cerca(p.robots.filter((o, j) => o.activo && !(o.fuera > 0) && equipoDe(p, j) !== eq));
  if (que === 'poder') return cerca(p.pus.filter((o) => !(o.vuelve > 0)));
  const { W } = p.e;
  if (que === 'suya') return { x: -s * W, y: p.juego === 'futbol' ? 0 : lim(q.y, -3, 3) };
  if (que === 'mia') return { x: s * (p.juego === 'latas' ? W - 1.4 : W), y: p.juego === 'futbol' ? 0 : lim(q.y, -3, 3) };
  return { x: 0, y: 0 };
}
/* grados a la derecha (+) o a la izquierda (−) de donde mira, como una brújula */
export function direccion(p, i, que) { const q = p.robots[i], d = destino(p, i, que); return d ? Math.round(-gira(Math.atan2(d.y - q.y, d.x - q.x) - q.a) * 180 / Math.PI) || 0 : 0; }
export function distancia(p, i, que) { const q = p.robots[i], d = destino(p, i, que); return d ? Math.round(Math.max(0, Math.hypot(d.x - q.x, d.y - q.y) - R) * CM) : 400; }
export function tengo(p, i) { const q = p.robots[i], c = Math.cos(q.a), s = Math.sin(q.a); return p.cosas.some((o) => { if (o.t || Math.abs(o.z - q.z) > 0.6) return false; const lx = (o.x - q.x) * c + (o.y - q.y) * s, ly = -(o.x - q.x) * s + (o.y - q.y) * c; return lx > 0.3 && lx < 0.92 && Math.abs(ly) < 0.42; }); }

/* ---- llevar un robot a un rumbo o a un punto: lo usan la palanca, los bots y un bloque ---- */
export function aRumbo(q, a, potencia) {                        // [izquierda, derecha]
  const e = gira(a - q.a), g = lim(e * 95, -100, 100), v = potencia * Math.max(0, Math.cos(e)) ** 2;
  return [Math.round(lim(v - g * 0.75, -100, 100)), Math.round(lim(v + g * 0.75, -100, 100))];
}
export const aPunto = (q, x, y, potencia) => aRumbo(q, Math.atan2(y - q.y, x - q.x), potencia * lim(Math.hypot(x - q.x, y - q.y) * 1.6, 0, 1));

/* ---- la partida en una lista corta de números, para mandarla ---- */
const POR = 17, POC = 6, CAB = 7;
export function empaqueta(p, ecos) {
  const c = (v, k) => Math.round(v * k), f = [FASES.indexOf(p.fase), c(p.t, 10), c(p.cuenta, 10), p.puntos[0], p.puntos[1], p.ganador, c(p.tt, 100)];
  for (const q of p.robots) f.push(c(q.x, 100), c(q.y, 100), c(q.a, 500), c(q.vx, 50), c(q.vy, 50), q.l, q.r, q.ch, c(q.fuera, 10), c(p.juego === 'carrera' ? q.prog : 0, 1000) * 8 + q.led, c(q.z, 100), c(q.vz, 50), q.us, q.pw, c(q.turbo, 10), c(q.gig, 10), c(q.iman, 10));
  for (const o of p.cosas) f.push(c(o.x, 100), c(o.y, 100), c(o.vx, 50), c(o.vy, 50), c(o.z, 100), c(o.vz, 50));
  for (const o of p.pus) f.push(o.vuelve > 0 ? 0 : o.tipo);
  for (const o of p.charcos) f.push(c(o.x, 100), c(o.y, 100), c(o.t, 10));
  return [f, ecos];
}
export function desempaqueta(p, f) {
  const nr = p.robots.length, nc = p.cosas.length, np = p.pus.length, fijo = CAB + nr * POR + nc * POC + np, nch = Array.isArray(f) ? (f.length - fijo) / 3 : -1;
  if (!(nch >= 0 && nch <= 6 && Number.isInteger(nch)) || !f.every(Number.isFinite) || !FASES[f[0]]) return null;
  const s = { fase: FASES[f[0]], t: f[1] / 10, cuenta: f[2] / 10, puntos: [f[3], f[4]], ganador: p.robots[f[5]] ? f[5] : -1, tt: f[6] / 100, robots: [], cosas: [], pus: [], charcos: [] };
  let k = CAB;
  for (let i = 0; i < nr; i++, k += POR) { const z = Math.floor(f[k + 9] / 8); s.robots.push({ x: f[k] / 100, y: f[k + 1] / 100, a: f[k + 2] / 500, vx: f[k + 3] / 50, vy: f[k + 4] / 50, l: lim(f[k + 5], -100, 100), r: lim(f[k + 6], -100, 100), ch: f[k + 7] & 255, fuera: f[k + 8] / 10, prog: z / 1000, led: f[k + 9] - z * 8, z: f[k + 10] / 100, vz: f[k + 11] / 50, us: f[k + 12] & 255, pw: NPOD[f[k + 13]] ? f[k + 13] : 0, turbo: f[k + 14] / 10, gig: f[k + 15] / 10, iman: f[k + 16] / 10 }); }
  for (let i = 0; i < nc; i++, k += POC) s.cosas.push({ x: f[k] / 100, y: f[k + 1] / 100, vx: f[k + 2] / 50, vy: f[k + 3] / 50, z: f[k + 4] / 100, vz: f[k + 5] / 50 });
  for (let i = 0; i < np; i++, k++) s.pus.push(NPOD[f[k]] ? f[k] : 0);
  for (let i = 0; i < nch; i++, k += 3) s.charcos.push({ x: f[k] / 100, y: f[k + 1] / 100, t: f[k + 2] / 10 });
  return s;
}
