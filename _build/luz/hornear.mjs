/* Calcula cómo rebota la luz en el aula y la guarda en pizarra/luz/, para que la web solo tenga que pintarla.

     node _build/luz/hornear.mjs            calidad normal, unos minutos
     node _build/luz/hornear.mjs --rapido   con más ruido, para probar
     node _build/luz/hornear.mjs alta-noche  solo una de las cuatro

   Hay que repetirlo si cambian el número de paradas, CELDA, PROPORCION, MESAS, LUZ.hacia o los muebles.
   La web avisa con ?revisar si la luz guardada ya no corresponde.

   Cómo funciona: trazado de caminos. Desde cada punto de cada superficie salen muchos rayos al azar que
   rebotan hasta tres veces y, en cada rebote, se mira cuánta luz llega de las ventanas, del sol y de las
   lámparas. Todo son cajas, guardadas en un árbol (BVH) para encontrar rápido con cuál choca cada rayo.
   Necesita Node 22 o posterior y Google Chrome o Chromium, que solo se usa para comprimir las imágenes a WebP. */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { availableParallelism, tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { deflateSync } from 'node:zlib';
import { COLOR, LUZ } from '../../pizarra/ajustes.js';
import { PARADAS } from '../../pizarra/contenido.js';
import { ATLAS, crearPlano, huella, regiones } from '../../pizarra/js/plano.js';
import { ALTO_MESA, PANTALLA, crearPuesto, piezas } from '../../pizarra/js/puesto.js';

const DESTINO = join(dirname(fileURLToPath(import.meta.url)), '../../pizarra/luz');
const TOPE = 2;                                          // la luz más fuerte que cabe en la imagen (1 = el color tal cual)

/* ---- luces de cada momento. r, g, b: cuánta luz da cada unidad de superficie.
   Solo importa la proporción entre ellas: al final se ajusta todo para que la pared del frente quede, de media, en «pared» */
const MOMENTOS = {
  dia: { cielo: [2.3, 2.6, 3.0], sol: [5, 4.4, 3.4], lamparas: [1.5, 1.5, 1.42], pantallas: [0.05, 0.08, 0.1], tele: [0.15, 0.17, 0.2], neon: 0.25, foco: [0, 0, 0], pared: 0.64, suave: 3 },
  noche: { cielo: [0.02, 0.03, 0.07], sol: [0, 0, 0], lamparas: [0, 0, 0], pantallas: [0.2, 0.33, 0.42], tele: [2.2, 2.5, 3.1], neon: 5, foco: [5.2, 4.3, 3.1], pared: 0.26, suave: 9 },
};

/* ---- la escena, en cajas ---- */
const lineal = (hex) => [1, 3, 5].map((i) => { const c = parseInt(hex.slice(i, i + 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
function escena(p, neones) {
  const cajas = [], luces = [], S = p.suelo;
  const pon = (x0, y0, z0, x1, y1, z1, color) => cajas.push([Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1), Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1), ...lineal(color)]);
  const centro = ([w, h, d], [x, y, z], color) => pon(x - w / 2, y - h / 2, z - d / 2, x + w / 2, y + h / 2, z + d / 2, color);
  /* luz: rectángulo con esquina o, lados a y b, y normal n */
  const luz = (o, a, b, n, que) => luces.push({ o, a, b, n, area: Math.hypot(...a) * Math.hypot(...b), que });
  const { izquierda: I, vx, fondo: F, largo: L } = p, T = S + p.techo, { v0, corte, v1, ventanas, cristales } = p.ventana;
  pon(I - 1, S - 1, F - 1, vx + 1, S, L + 1, '#b9ab9a');                    // suelo
  pon(I - 1, T, F - 1, vx + 1, T + 1, L + 1, '#e8e6df');                    // techo
  pon(I - 1, S + 11.5, F - 1, vx + 1, T, F, COLOR.pared); pon(I - 1, S, F - 1, vx + 1, S + 11.5, F, COLOR.azulejo);
  pon(I - 1, S, F - 1, I, T, L, COLOR.azulejo); pon(I, S, L, vx, T, L + 1, COLOR.pared);
  pon(vx, S, F, vx + 0.6, S + v0, L, COLOR.azulejo); pon(vx, S + v1, F, vx + 0.6, T, L, COLOR.pared);
  let z = F;                                             // los macizos entre ventana y ventana, las persianas y las hojas
  for (const c of ventanas) { pon(vx, S + v0, z, vx + 0.6, S + v1, c - 5.6, COLOR.pared); z = c + 5.6; }
  pon(vx, S + v0, z, vx + 0.6, S + v1, L, COLOR.pared);
  for (const c of ventanas) {
    pon(vx - 0.3, S + corte - 0.15, c - 5.7, vx + 0.2, S + v1, c + 5.7, '#a9aca6');
    pon(vx - 0.35, S + v0 - 0.2, c - 5.7, vx, S + v0 + 0.15, c + 5.7, '#d9dbd8');
    for (const d of [-5.6, -1.9, 1.9, 5.6]) pon(vx - 0.35, S + v0, c + d - 0.18, vx, S + v1, c + d + 0.18, '#d9dbd8');
    for (const [a, b] of cristales) luz([vx + 0.05, S + v0 + 0.15, c + a], [0, corte - v0 - 0.3, 0], [0, 0, b - a], [-1, 0, 0], 'cielo');
  }
  const { W, H } = p, m = 0.42;
  pon(-W / 2, -H / 2, F, W / 2, H / 2, 0, '#eceeec');
  for (const s of [-1, 1]) { pon(-W / 2 - m, s * (H / 2), F, W / 2 + m, s * (H / 2 + m), 0.15, COLOR.marcoPizarra); pon(s * (W / 2), -H / 2, F, s * (W / 2 + m), H / 2, 0.15, COLOR.marcoPizarra); }
  pon(-5.25, -H / 2 - 0.4, 0, 5.25, -H / 2 - 0.3, 0.88, '#b5b9b9');
  if (p.tele) {
    const { x, y, w, h, lado, rotulos } = p.tele, f = F + 0.05;
    centro([w + 0.42, h + 0.42, 0.44], [x, y - 0.04, f + 0.32], '#121416');
    luz([x - w / 2, y - h / 2, f + 0.56], [w, 0, 0], [0, h, 0], [0, 0, 1], 'tele');
    rotulos.forEach(([a, b], i) => {
      centro([lado, lado, 0.13], [x + a, y + b, f + 0.16], '#14161b');
      const k = lado * 0.55, c = lineal(neones[i] || '#ff5fa2');
      luz([x + a - k / 2, y + b - k / 2, f + 0.27], [k, 0, 0], [0, k, 0], [0, 0, 1], { neon: c });
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]])            // lo que se escapa por los cantos y tiñe la pared
        luz([x + a + dx * lado * 0.56 - (dy ? lado * 0.4 : 0), y + b + dy * lado * 0.56 - (dx ? lado * 0.4 : 0), f + 0.75], dx ? [0, lado * 0.8, 0] : [lado * 0.8, 0, 0], [dx * 0.25, dy * 0.25, 0], [0, 0, -1], { neon: c });
    });
  }
  const forma = piezas(p.puesto);
  for (const sz of p.zs) for (const sx of p.xs) {
    for (const q of forma) centro(q.caja, [sx + q.en[0], S + q.en[1], sz + q.en[2]], q.color);
    const { w, h, en } = PANTALLA; luz([sx + en[0] - w / 2, S + en[1] - h / 2, sz + en[2] + 0.02], [w, 0, 0], [0, h, 0], [0, 0, 1], 'pantallas');
  }
  /* tubos en el techo, y de noche el foco de encima de la pizarra, que también ilumina la pared */
  for (const lz of [12, 28, 44]) for (const lx of [I + 9, (I + vx) / 2, vx - 9]) luz([lx - 4, T - 0.05, lz - 0.8], [8, 0, 0], [0, 0, 1.6], [0, -1, 0], 'lamparas');
  const g = Math.SQRT1_2;
  luz([-W * 0.42, H / 2 + 2.6, 5.2], [W * 0.84, 0, 0], [0, 0.5 * g, 0.5 * g], [0, -g, -g], 'foco');
  return { cajas, luces };
}

/* ---- árbol de cajas ---- */
function arbol(cajas) {
  const orden = cajas.map((_, i) => i), nodos = [];
  const haz = (ini, fin) => {
    const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9], n = nodos.length / 8;
    for (let i = ini; i < fin; i++) { const c = cajas[orden[i]]; for (let k = 0; k < 3; k++) { b[k] = Math.min(b[k], c[k]); b[k + 3] = Math.max(b[k + 3], c[k + 3]); } }
    nodos.push(...b, ini, fin);
    if (fin - ini <= 3) return n;
    let eje = 0;
    for (let k = 1; k < 3; k++) if (b[k + 3] - b[k] > b[eje + 3] - b[eje]) eje = k;
    const trozo = orden.slice(ini, fin).sort((x, y) => cajas[x][eje] + cajas[x][eje + 3] - cajas[y][eje] - cajas[y][eje + 3]);
    trozo.forEach((v, i) => { orden[ini + i] = v; });
    const medio = (ini + fin) >> 1;
    haz(ini, medio); const der = haz(medio, fin);
    nodos[n * 8 + 6] = -der; nodos[n * 8 + 7] = 0;       // negativo: no es una hoja, y el hijo izquierdo es el siguiente
    return n;
  };
  haz(0, cajas.length);
  return { nodos: new Float64Array(nodos), cajas: new Float64Array(orden.flatMap((i) => cajas[i])) };
}

function trazador({ nodos, cajas }) {
  const pila = new Int32Array(64), q = { t: 0, c: -1, eje: 0, ejeC: 0, signo: 0 };
  /* el primer choque desde (ox, oy, oz) hacia (dx, dy, dz). basta: con saber si hay alguno, vale */
  const choca = (ox, oy, oz, dx, dy, dz, max, basta) => {
    const ix = 1 / dx, iy = 1 / dy, iz = 1 / dz;
    let n = 1, mejor = max; pila[0] = 0; q.c = -1;
    const corta = (A, i) => {
      const a = (A[i] - ox) * ix, b = (A[i + 3] - ox) * ix, c = (A[i + 1] - oy) * iy, d = (A[i + 4] - oy) * iy, e = (A[i + 2] - oz) * iz, f = (A[i + 5] - oz) * iz;
      const x0 = a < b ? a : b, x1 = a < b ? b : a, y0 = c < d ? c : d, y1 = c < d ? d : c, z0 = e < f ? e : f, z1 = e < f ? f : e;
      const ent = x0 > y0 ? (x0 > z0 ? x0 : z0) : (y0 > z0 ? y0 : z0), sal = x1 < y1 ? (x1 < z1 ? x1 : z1) : (y1 < z1 ? y1 : z1);
      if (ent > sal || sal < 0 || ent >= mejor) return -1;
      q.eje = ent === x0 ? 0 : ent === y0 ? 1 : 2;
      return ent > 0 ? ent : 0;
    };
    while (n) {
      const i = pila[--n] * 8;
      if (corta(nodos, i) < 0) continue;
      if (nodos[i + 6] < 0) { pila[n++] = -nodos[i + 6]; pila[n++] = i / 8 + 1; continue; }
      for (let k = nodos[i + 6]; k < nodos[i + 7]; k++) {
        const t = corta(cajas, k * 9);
        if (t < 0) continue;
        if (basta) { q.c = k; return true; }
        mejor = t; q.t = t; q.c = k; q.ejeC = q.eje;
      }
    }
    if (q.c < 0) return false;
    q.eje = q.ejeC; q.signo = (q.eje === 0 ? dx : q.eje === 1 ? dy : dz) > 0 ? -1 : 1;
    return true;
  };
  return { choca, trazo: q };                            // en «trazo» queda el último choque
}

/* ---- cuánta luz llega a un punto ---- */
function iluminador({ cajas, luces }, M) {
  const A = arbol(cajas), { choca, trazo } = trazador(A);
  let semilla = 1;
  const azar = () => { semilla = (semilla + 0x6d2b79f5) | 0; let t = Math.imul(semilla ^ (semilla >>> 15), 1 | semilla); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const activas = luces.map((l) => ({ ...l, c: l.que.neon ? l.que.neon.map((v) => v * M.neon) : M[l.que] })).filter((l) => Math.max(...l.c) > 0);
  let suma = 0;                                          // las que más luz dan se miran más veces
  for (const l of activas) { l.peso = l.area * (l.c[0] + l.c[1] + l.c[2]); suma += l.peso; }
  let ac = 0; const acum = activas.map((l) => (ac += l.peso / suma));
  const LS = Math.hypot(...LUZ.hacia), sol = LUZ.hacia.map((v) => -v / LS), haySol = M.sol[0] > 0;

  const soleado = (x, y, z, nx, ny, nz) => {             // sol directo, con el borde un poco borroso
    const a = sol[0] + (azar() - 0.5) * 0.016, b = sol[1] + (azar() - 0.5) * 0.016, c = sol[2] + (azar() - 0.5) * 0.016, k = a * nx + b * ny + c * nz;
    return k > 0 && !choca(x, y, z, a, b, c, 1e6, true) ? k : 0;
  };
  const deLuces = (x, y, z, nx, ny, nz, r, f) => {       // una lámpara al azar
    const u = azar(); let i = 0; while (i < acum.length - 1 && acum[i] < u) i++;
    const l = activas[i]; if (!l) return;
    const s = azar(), t = azar();
    let dx = l.o[0] + l.a[0] * s + l.b[0] * t - x, dy = l.o[1] + l.a[1] * s + l.b[1] * t - y, dz = l.o[2] + l.a[2] * s + l.b[2] * t - z;
    const d2 = dx * dx + dy * dy + dz * dz, d = Math.sqrt(d2); dx /= d; dy /= d; dz /= d;
    const c1 = dx * nx + dy * ny + dz * nz, c2 = -(dx * l.n[0] + dy * l.n[1] + dz * l.n[2]);
    if (c1 <= 0 || c2 <= 0 || choca(x, y, z, dx, dy, dz, d - 0.03, true)) return;
    const k = Math.min(40, (c1 * c2 * l.area * suma) / (Math.max(d2, 0.02) * Math.PI * l.peso)) * f;
    r[0] += l.c[0] * k; r[1] += l.c[1] * k; r[2] += l.c[2] * k;
  };
  const e = 0.01;
  /* { directa: del sol, resto: lo demás }, ya divididas entre las muestras */
  return (px, py, pz, nx0, ny0, nz0, muestras, s) => {
    semilla = s;
    const r = [0, 0, 0], tinte = [0, 0, 0], paso = [0, 0, 0]; let d = 0;
    for (let m = 0; m < muestras; m++) {
      let x = px + nx0 * e, y = py + ny0 * e, z = pz + nz0 * e, nx = nx0, ny = ny0, nz = nz0;
      if (haySol) d += soleado(x, y, z, nx, ny, nz);
      tinte[0] = tinte[1] = tinte[2] = 1;
      for (let b = 0; b < 4; b++) {
        paso[0] = paso[1] = paso[2] = 0;
        deLuces(x, y, z, nx, ny, nz, paso, 1);
        if (b && haySol) { const k = soleado(x, y, z, nx, ny, nz); paso[0] += k * M.sol[0]; paso[1] += k * M.sol[1]; paso[2] += k * M.sol[2]; }
        for (let c = 0; c < 3; c++) r[c] += tinte[c] * (b ? Math.min(paso[c], 5) : paso[c]);      // un rebote suelto muy fuerte solo dejaría un punto blanco
        if (b === 3) break;
        const a = azar() * 2 * Math.PI, u = azar() * 2 - 1, q = Math.sqrt(1 - u * u);      // rebote: normal + punto en la esfera
        let dx = nx + q * Math.cos(a), dy = ny + q * Math.sin(a), dz = nz + u; const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l;
        if (!choca(x, y, z, dx, dy, dz, 1e6, false)) break;                                // se ha ido por la ventana
        const h = trazo;
        x += dx * h.t; y += dy * h.t; z += dz * h.t; nx = ny = nz = 0;
        if (h.eje === 0) nx = h.signo; else if (h.eje === 1) ny = h.signo; else nz = h.signo;
        x += nx * e; y += ny * e; z += nz * e;
        const c = h.c * 9 + 6; tinte[0] *= A.cajas[c]; tinte[1] *= A.cajas[c + 1]; tinte[2] *= A.cajas[c + 2];
      }
    }
    return { directa: d / muestras, resto: r.map((v) => v / muestras) };
  };
}

/* ---- qué punto del aula es cada píxel: devuelve [x, y, z, nx, ny, nz] ---- */
function punto(p, r, nombre, i, j) {
  const u = ((i + 0.5) / r.w) * r.u, v = ((j + 0.5) / r.h) * r.v, T = p.suelo + p.techo;
  if (nombre === 'frente') return [p.izquierda + u, T - v, p.fondo, 0, 0, 1];
  if (nombre === 'lateral') return [p.vx, T - v, u, -1, 0, 0];
  if (nombre === 'izquierda') return [p.izquierda, T - v, u, 1, 0, 0];
  if (nombre === 'suelo') return [p.izquierda + u, p.suelo, v, 0, 1, 0];
  if (nombre === 'techo') return [p.izquierda + u, T, v, 0, -1, 0];
  return [-p.W / 2 + u, p.suelo + ALTO_MESA, p.zs[+nombre.slice(4)] - 2.1 + v, 0, 1, 0];
}

/* ---- reparto: cada hilo calcula una de cada tantas filas ---- */
function trabajo({ vertical, momento, muestras, hilo, hilos, neones, paradas }) {
  const p = crearPlano(paradas, neones.length, vertical), M = MOMENTOS[momento], E = escena(p, neones), ilumina = iluminador(E, M), R = regiones(p), filas = [], vertices = [];
  const dentro = (x, y, z) => E.cajas.some((c) => x > c[0] && x < c[3] && y > c[1] && y < c[4] && z > c[2] && z < c[5]);
  let n = 0;
  for (const [nombre, r] of Object.entries(R)) for (let j = 0; j < r.h; j++) {
    if (n++ % hilos !== hilo) continue;
    const fila = new Float32Array(r.w * 4);              // rojo, verde, azul y si se ve (0 = lo tapa un mueble)
    for (let i = 0; i < r.w; i++) {
      const [x, y, z, nx, ny, nz] = punto(p, r, nombre, i, j);
      if (dentro(x + nx * 0.02, y + ny * 0.02, z + nz * 0.02)) continue;
      const { directa, resto } = ilumina(x, y, z, nx, ny, nz, muestras, n * 7919 + i * 104729);
      fila.set([resto[0], resto[1], resto[2], 1 + directa], i * 4);
    }
    filas.push([nombre, j, fila]);
  }
  /* la luz de un puesto del centro, punto por punto, y la de cada sitio. Sin sol, que cambia de uno a otro */
  const g = crearPuesto(p.puesto).attributes, sx = p.xs[2], sz = p.zs[p.zs.length >> 1], total = g.position.count, media = [];
  for (let i = hilo; i < total; i += hilos) {
    const N = [g.normal.getX(i), g.normal.getY(i), g.normal.getZ(i)];
    vertices.push([i, ilumina(sx + g.position.getX(i) + N[0] * 0.03, p.suelo + g.position.getY(i) + N[1] * 0.03, sz + g.position.getZ(i) + N[2] * 0.03, ...N, muestras * 3, i * 31 + 5).resto]);
  }
  const sitios = p.zs.flatMap((z) => p.xs.map((x) => [x, z]));
  sitios.forEach(([x, z], i) => {
    if (i % hilos !== hilo) return;
    const s = [0, 0, 0];
    for (const d of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, 0, 1], [0, 0, -1]]) ilumina(x, p.suelo + 8.3, z, ...d, muestras * 20, i * 17 + 3).resto.forEach((v, k) => { s[k] += v / 5; });
    media.push([i, s]);
  });
  return { filas, vertices, media };
}

/* ---- de números a imagen ---- */
const hombro = (x) => (x < 0.55 ? x : 0.55 + 0.47 * (1 - Math.exp(-(x - 0.55) / 0.47)));      // que el sol no queme: nunca pasa de 1,02
function suaviza(d, { w, h }, suave) {                          // quita el ruido, sin mezclar con lo que tapan los muebles
  const sale = new Float32Array(d.length), R = suave > 4 ? 5 : 3;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const s = [0, 0, 0]; let t = 0;
    for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) {
      const x = i + a, y = j + b; if (x < 0 || y < 0 || x >= w || y >= h) continue;
      const q = (y * w + x) * 4; if (!d[q + 3]) continue;
      const k = Math.exp(-(a * a + b * b) / suave); t += k; for (let c = 0; c < 3; c++) s[c] += d[q + c] * k;
    }
    const q = (j * w + i) * 4; if (t) for (let c = 0; c < 3; c++) sale[q + c] = s[c] / t;
    sale[q + 3] = d[q + 3] ? d[q + 3] - 1 : 0;
  }
  return sale;
}
function png(w, h, rgb) {
  const crc = (b) => { let c = -1; for (const v of b) { c ^= v; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0); } return (c ^ -1) >>> 0; };
  const trozo = (t, d) => { const b = Buffer.alloc(12 + d.length); b.writeUInt32BE(d.length); b.write(t, 4, 'latin1'); d.copy(b, 8); b.writeUInt32BE(crc(b.subarray(4, 8 + d.length)), 8 + d.length); return b; };
  const cab = Buffer.alloc(13); cab.writeUInt32BE(w); cab.writeUInt32BE(h, 4); cab.set([8, 2, 0, 0, 0], 8);
  const filas = Buffer.alloc(h * (w * 3 + 1)); for (let j = 0; j < h; j++) filas.set(rgb.subarray(j * w * 3, (j + 1) * w * 3), j * (w * 3 + 1) + 1);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), trozo('IHDR', cab), trozo('IDAT', deflateSync(filas)), trozo('IEND', Buffer.alloc(0))]);
}
const CHROME = [process.env.CHROME, '/opt/pw-browsers/chromium', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find((r) => r && existsSync(r));
function webp(imagen) {                                  // el navegador ya sabe hacer WebP: se le pide a él
  if (!CHROME) throw new Error('No encuentro Chrome. Pon su ruta en la variable CHROME');
  const html = join(mkdtempSync(join(tmpdir(), 'luz-')), 'a.html');
  writeFileSync(html, `<canvas></canvas><script>const i=new Image();i.onload=()=>{const c=document.querySelector('canvas');c.width=i.width;c.height=i.height;c.getContext('2d').drawImage(i,0,0);document.title='listo';document.body.textContent=c.toDataURL('image/webp',.92)};i.src='data:image/png;base64,${imagen.toString('base64')}'</script>`);
  const sale = execFileSync(CHROME, ['--headless', '--no-sandbox', '--disable-gpu', '--virtual-time-budget=10000', '--dump-dom', html], { maxBuffer: 1e9, stdio: ['ignore', 'pipe', 'ignore'] }).toString();
  const b = /data:image\/webp;base64,([A-Za-z0-9+/=]+)/.exec(sale);
  if (!b) throw new Error('Chrome no ha devuelto la imagen');
  return Buffer.from(b[1], 'base64');
}
const gamma = (v) => 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);

async function hornear(vertical, momento, muestras) {
  const t0 = Date.now(), contacto = PARADAS.find((x) => x.tipo === 'contacto'), neones = (contacto?.enlaces || []).map((l) => l.neon), paradas = PARADAS.filter((x) => x.tipo !== 'contacto').length;
  const p = crearPlano(paradas, contacto ? neones.length : null, vertical), R = regiones(p), hilos = availableParallelism(), M = MOMENTOS[momento];
  const partes = await Promise.all(Array.from({ length: hilos }, (_, hilo) => new Promise((si, no) => {
    new Worker(fileURLToPath(import.meta.url), { workerData: { vertical, momento, muestras, hilo, hilos, neones, paradas } }).once('message', si).once('error', no);
  })));
  const D = Object.fromEntries(Object.entries(R).map(([n, r]) => [n, new Float32Array(r.w * r.h * 4)]));
  for (const q of partes) for (const [n, j, fila] of q.filas) D[n].set(fila, j * R[n].w * 4);
  for (const n in D) D[n] = suaviza(D[n], R[n], M.suave);
  const luma = (a, i = 0) => 0.3 * a[i] + 0.59 * a[i + 1] + 0.11 * a[i + 2];
  let s = 0, k = 0;
  for (let i = 0; i < D.frente.length; i += 4) { const l = luma(D.frente, i); if (l > 0) { s += l; k++; } }
  const expo = M.pared / (s / k), [AN, AL] = ATLAS, rgb = new Uint8Array(AN * AL * 3);
  for (const [n, r] of Object.entries(R)) for (let j = -1; j <= r.h; j++) for (let i = -1; i <= r.w; i++) {      // con un píxel más por cada lado, para que no se mezclen
    const X = r.x + i, Y = r.y + j; if (X < 0 || Y < 0 || X >= AN || Y >= AL) continue;
    const q = (Math.min(r.h - 1, Math.max(0, j)) * r.w + Math.min(r.w - 1, Math.max(0, i))) * 4, d = D[n];
    for (let c = 0; c < 3; c++) rgb[(Y * AN + X) * 3 + c] = Math.round(gamma(Math.min(1, hombro((d[q + c] + d[q + 3] * M.sol[c]) * expo) / TOPE)));
  }
  const nombre = `${vertical ? 'alta' : 'ancha'}-${momento}`, imagen = webp(png(AN, AL, rgb));
  writeFileSync(join(DESTINO, nombre + '.webp'), imagen);
  const sitios = [], V = []; for (const q of partes) { for (const [i, v] of q.media) sitios[i] = v; for (const [i, v] of q.vertices) V[i] = v; }
  const centro = sitios[(p.zs.length >> 1) * p.xs.length + 2], claro = luma(centro);
  const puesto = Buffer.from(V.flatMap((v) => v.map((x) => Math.round(Math.min(1, Math.sqrt(x / claro / 4)) * 255)))).toString('base64');
  writeFileSync(join(DESTINO, nombre + '.json'), JSON.stringify({ huella: huella(p), tope: TOPE, puesto, sitios: sitios.map((v) => v.map((x) => +hombro(x * expo).toFixed(3))) }) + '\n');
  console.log(`${nombre}: ${Math.round(imagen.length / 1024)} KB, ${Math.round((Date.now() - t0) / 1000)} s`);
}

if (!isMainThread) parentPort.postMessage(trabajo(workerData));
else {
  const muestras = process.argv.includes('--rapido') ? 12 : 160, solo = process.argv.slice(2).filter((a) => !a.startsWith('--'));
  for (const vertical of [false, true]) for (const momento of Object.keys(MOMENTOS)) if (!solo.length || solo.includes(`${vertical ? 'alta' : 'ancha'}-${momento}`)) await hornear(vertical, momento, muestras);
}
