/* Robots pequeños que aparecen al azar en la pizarra: uno de dos ruedas, un coche
   siguelíneas con su placa y sus cables, y un bicho de cuatro patas con servos.
   Buscan un hueco libre en cada parada, así que nunca pasan por encima de nada
   escrito ni pegado. Se mueven despacio y, si los tocas, hacen algo. */
import * as T from './three.min.js';
import { CELDA, VISITAS } from '../ajustes.js';
import { cajaRedonda, fundir, plastico } from './objetos.js';
import { leerMelodia, tocar } from './musica.js';

const std = (o) => new T.MeshStandardMaterial(o);
const suave = (k) => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };
const pon = (padre, geo, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; padre.add(o); return o; };
const luz = (padre, x, y, z, r = 0.016) => { const o = pon(padre, new T.SphereGeometry(r, 10, 8), new T.MeshBasicMaterial({ color: '#40464a' }), x, y, z); o.castShadow = false; o.userData.suelto = true; return o; };
const metal = std({ color: '#c6cacc', roughness: 0.35, metalness: 0.8 }), alu = () => metal;
const cable = (padre, pts, c, r = 0.0065) => pon(padre, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))), 12, r, 5), plastico(c, 0.5));

function rueda(padre, x, y, z, r, ancho, colorLlanta) {
  const g = new T.Group(); g.name = 'rueda'; g.position.set(x, y, z); padre.add(g);
  pon(g, new T.CylinderGeometry(r, r, ancho, 24), plastico('#1d1f22', 0.7));
  pon(g, new T.CylinderGeometry(r * 0.66, r * 0.66, ancho + 0.008, 24), plastico(colorLlanta, 0.4));
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; pon(g, new T.BoxGeometry(0.022, ancho + 0.012, 0.022), plastico('#1d1f22', 0.7), Math.cos(a) * r * 0.42, 0, Math.sin(a) * r * 0.42); }
  return fundir(g);
}
function ojos(padre, x, z) {                                         // sensor de ultrasonidos, mirando hacia delante
  const g = new T.Group(); g.name = 'ojos'; g.position.set(x, 0, z); padre.add(g);
  pon(g, new T.BoxGeometry(0.02, 0.2, 0.085), plastico('#20639f', 0.4));
  for (const s of [-1, 1]) {
    pon(g, new T.CylinderGeometry(0.036, 0.036, 0.05, 18).rotateZ(Math.PI / 2), alu(), 0.03, s * 0.053, 0);
    pon(g, new T.CylinderGeometry(0.026, 0.026, 0.054, 18).rotateZ(Math.PI / 2), plastico('#0d0e10', 0.3), 0.031, s * 0.053, 0);
  }
  return fundir(g);
}
/* placa de control: verde azulada, con chip, conectores y usb */
function placaControl(padre, x, y, z, w, h, giro = 0) {
  const g = new T.Group(); g.name = 'placa'; g.position.set(x, y, z); g.rotation.z = giro; padre.add(g);
  pon(g, cajaRedonda(w, h, 0.014, 0.012, 0.003), plastico('#0c7f86', 0.45));
  pon(g, new T.BoxGeometry(w * 0.34, h * 0.17, 0.022), plastico('#17191c', 0.4), w * 0.12, -h * 0.12, 0.022);
  pon(g, new T.BoxGeometry(w * 0.2, h * 0.26, 0.04), alu(), -w * 0.44, h * 0.24, 0.03);
  pon(g, new T.BoxGeometry(w * 0.2, h * 0.18, 0.04), plastico('#1b1d20', 0.5), -w * 0.42, -h * 0.28, 0.03);
  for (const s of [-1, 1]) pon(g, new T.BoxGeometry(w * 0.62, 0.02, 0.032), plastico('#1b1d20', 0.6), w * 0.12, s * h * 0.43, 0.026);
  return fundir(g);
}

/* Cada robot mira hacia +x. Devuelve su grupo, sus luces y cómo se anima:
   mueve(avance, giro, t) y truco(k, t), con k de 0 a 1 */
export const MODELOS = {
  dosruedas() {
    const g = new T.Group(), azul = plastico('#2f7fe0', 0.35);
    pon(g, cajaRedonda(0.36, 0.17, 0.03, 0.03, 0.006), azul, 0, 0, 0.07);
    pon(g, cajaRedonda(0.05, 0.24, 0.035, 0.015, 0.005), azul, 0.15, 0, 0.07);
    for (const s of [-1, 1]) pon(g, new T.BoxGeometry(0.15, 0.045, 0.055), plastico('#f4f5f3', 0.5), -0.07, s * 0.1, 0.06);
    pon(g, new T.SphereGeometry(0.028, 12, 10), alu(), 0.13, 0, 0.03);
    pon(g, cajaRedonda(0.2, 0.15, 0.05, 0.02, 0.006), plastico('#f7f8f7', 0.35), -0.04, 0, 0.115);
    pon(g, new T.CylinderGeometry(0.02, 0.02, 0.02, 14).rotateX(Math.PI / 2), plastico('#1b1d20', 0.4), -0.1, 0.035, 0.172);
    pon(g, new T.BoxGeometry(0.05, 0.03, 0.012), plastico('#17191c', 0.4), -0.05, -0.035, 0.168);
    cable(g, [[0.05, 0.05, 0.16], [0.1, 0.07, 0.2], [0.15, 0.05, 0.14]], '#e8402f'); cable(g, [[0.05, 0.03, 0.16], [0.1, 0.045, 0.21], [0.15, 0.03, 0.14]], '#f2bd1d');
    ojos(g, 0.175, 0.14);
    const r = [-1, 1].map((s) => rueda(g, -0.07, s * 0.165, 0.09, 0.09, 0.045, '#f28c1e')), l = [luz(g, 0.02, 0.045, 0.172, 0.018), luz(g, 0.02, -0.045, 0.172, 0.018)];
    return {
      g, l, radio: 0.28,
      mueve(d, w) { r.forEach((x, i) => { x.rotation.y += (d + (i ? 1 : -1) * w * 0.165) / 0.09; }); },
      truco(k, t, u) { u.rotation.z = suave(k) * Math.PI * 4; l.forEach((x, i) => x.material.color.setHSL((t * 0.9 + i * 0.5) % 1, 1, 0.6)); },
    };
  },

  siguelineas() {
    const g = new T.Group(), rojo = std({ color: '#d8392c', roughness: 0.3, transparent: true, opacity: 0.93 });
    pon(g, cajaRedonda(0.44, 0.21, 0.02, 0.04, 0.004), rojo, 0, 0, 0.075);
    for (const x of [-0.12, 0.12]) for (const s of [-1, 1]) pon(g, new T.BoxGeometry(0.12, 0.035, 0.045), plastico('#f2c21b', 0.5), x, s * 0.1, 0.06);
    placaControl(g, -0.09, 0, 0.115, 0.23, 0.17);
    pon(g, cajaRedonda(0.13, 0.17, 0.028, 0.008, 0.003), plastico('#f5f5f2', 0.6), 0.11, 0, 0.105);
    for (const y of [-0.03, 0.03]) pon(g, new T.BoxGeometry(0.115, 0.004, 0.004), plastico(y < 0 ? '#2f6fd6' : '#d8322a', 0.6), 0.11, y * 2.4, 0.136);
    [['#d8322a', 0.05], ['#1b1d20', 0.02], ['#f2bd1d', -0.02], ['#1f9070', -0.055]].forEach(([c, y], i) => cable(g, [[-0.04, y * 1.4, 0.15], [0.02, y * 1.2, 0.215 + i * 0.008], [0.08, y, 0.14]], c));
    pon(g, new T.BoxGeometry(0.03, 0.2, 0.012), plastico('#14532d', 0.5), 0.235, 0, 0.05);
    for (let i = -2; i <= 2; i++) pon(g, new T.BoxGeometry(0.014, 0.016, 0.014), plastico('#0d0e10', 0.3), 0.24, i * 0.04, 0.06);
    const r = []; for (const x of [-0.12, 0.12]) for (const s of [-1, 1]) r.push(rueda(g, x, s * 0.145, 0.065, 0.065, 0.04, '#f2c21b'));
    const l = [luz(g, 0.13, 0.045, 0.145), luz(g, 0.13, 0, 0.145), luz(g, 0.13, -0.045, 0.145)], c = ['#ff4a3a', '#ffd23a', '#4dff8e'];
    return {
      g, l, radio: 0.3,
      mueve(d, w) { r.forEach((x, i) => { x.rotation.y += (d + (i % 2 ? 1 : -1) * w * 0.145) / 0.065; }); },
      truco(k, t, u) { u.rotation.z = Math.sin(k * Math.PI * 6) * 0.75 * (1 - k * 0.6); l.forEach((x, i) => x.material.color.set(Math.floor(k * 18) % 3 === i ? c[i] : '#40464a')); },
    };
  },

  bicho() {
    const g = new T.Group(), cuerpo = new T.Group(); g.add(cuerpo);
    pon(cuerpo, new T.CylinderGeometry(0.115, 0.115, 0.02, 8).rotateX(Math.PI / 2).rotateZ(Math.PI / 8), plastico('#f2bd1d', 0.4), 0, 0, 0.1);
    placaControl(cuerpo, -0.01, 0, 0.135, 0.15, 0.13);
    ojos(cuerpo, 0.105, 0.15);
    cable(cuerpo, [[-0.03, 0.05, 0.16], [-0.07, 0.09, 0.2], [-0.08, 0.1, 0.12]], '#d8322a'); cable(cuerpo, [[-0.03, -0.05, 0.16], [-0.07, -0.09, 0.2], [-0.08, -0.1, 0.12]], '#f28c1e');
    const patas = [];
    for (const [i, a] of [0.72, -0.72, Math.PI - 0.72, Math.PI + 0.72].entries()) {
      const p = new T.Group(); p.name = 'pata'; p.position.set(Math.cos(a) * 0.1, Math.sin(a) * 0.1, 0.1); p.rotation.z = a; cuerpo.add(p);
      pon(p, new T.BoxGeometry(0.06, 0.032, 0.05), plastico('#2456b8', 0.4), 0.02, 0, 0);
      pon(p, new T.BoxGeometry(0.1, 0.022, 0.014), plastico('#f5f5f2', 0.5), 0.085, 0, 0.022);
      pon(p, new T.BoxGeometry(0.045, 0.03, 0.045), plastico('#2456b8', 0.4), 0.13, 0, 0.004);
      const q = pon(p, new T.ConeGeometry(0.02, 0.11, 8).rotateX(-Math.PI / 2), plastico('#f5f5f2', 0.5), 0.155, 0, -0.045); q.rotation.y = -0.3;
      patas.push(fundir(p)); p.userData.a = a; p.userData.par = i === 0 || i === 3 ? 0 : Math.PI;
    }
    const l = [luz(cuerpo, 0.03, 0.03, 0.165, 0.014)];
    let paso = 0;
    return {
      g, l, radio: 0.28,
      mueve(d, w) {
        paso += (Math.abs(d) + Math.abs(w) * 0.12) * 34;
        for (const p of patas) { const u = p.userData; p.rotation.z = u.a + Math.sin(paso + u.par) * 0.3 * Math.sign(Math.cos(u.a)); p.position.z = 0.1 + Math.max(0, Math.cos(paso + u.par)) * 0.02; }
      },
      truco(k, t, u) {
        u.position.z = Math.abs(Math.sin(k * Math.PI * 3)) * 0.22 * (1 - k * 0.5);
        for (const p of patas) p.rotation.z = p.userData.a + Math.sin(k * Math.PI * 12) * 0.35;
        l[0].material.color.set(Math.floor(k * 14) % 2 ? '#ff5aa0' : '#5ac8ff');
      },
    };
  },
};

/* ---- huecos libres ---- */
const PASO = 0.1;
/* Rejilla de los sitios donde cabe el centro de un robot de radio r sin tocar nada.
   Devuelve el hueco más grande, como lista de puntos, o null */
function hueco(c, V, vertical, r) {
  const x0 = -V.w / 2 + 0.06 + r, x1 = V.w / 2 - 0.06 - r, y0 = -V.h / 2 + CELDA.carril + r, y1 = V.h / 2 - 0.3 - r;
  const nx = Math.floor((x1 - x0) / PASO) + 1, ny = Math.floor((y1 - y0) / PASO) + 1, lleno = new Uint8Array(nx * ny), aire = 0.05;
  const tapa = (ax, ay, bx, by, rad) => {                            // tapa lo que quede a menos de rad del tramo a-b
    const i0 = Math.max(0, Math.floor((Math.min(ax, bx) - rad - x0) / PASO)), i1 = Math.min(nx - 1, Math.ceil((Math.max(ax, bx) + rad - x0) / PASO));
    const j0 = Math.max(0, Math.floor((Math.min(ay, by) - rad - y0) / PASO)), j1 = Math.min(ny - 1, Math.ceil((Math.max(ay, by) + rad - y0) / PASO));
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1e-9;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const x = x0 + i * PASO, y = y0 + j * PASO, k = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / L));
      if (Math.hypot(x - ax - dx * k, y - ay - dy * k) < rad) lleno[j * nx + i] = 1;
    }
  };
  for (const b of c.bloques) for (const t of b.trazos) for (let i = 0; i + 1 < t.p.length; i += 2) tapa(t.p[i], t.p[i + 1], t.p[i + 2] ?? t.p[i], t.p[i + 3] ?? t.p[i + 1], r + aire + t.r);
  for (const o of c.objetos) {
    const [w, h] = o.obj.userData.caja || [0.5, 0.5], co = Math.cos(o.giro), se = Math.sin(o.giro), m = o.obj.userData.margen || 0.06;
    const W = w / 2 + m, H = h / 2 + m, n = Math.max(2, Math.ceil((2 * H) / (r * 1.4)));
    for (let i = 0; i <= n; i++) { const y = -H + (2 * H * i) / n; tapa(o.x - W * co - y * se, o.y - W * se + y * co, o.x + W * co - y * se, o.y + W * se + y * co, r + aire); }
  }
  /* agrupa los libres que se tocan */
  const visto = new Uint8Array(nx * ny); let mejor = null;
  for (let s = 0; s < nx * ny; s++) {
    if (lleno[s] || visto[s]) continue;
    const pila = [s], grupo = []; visto[s] = 1;
    while (pila.length) {
      const q = pila.pop(), i = q % nx, j = (q / nx) | 0; grupo.push([x0 + i * PASO, y0 + j * PASO]);
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = i + a, v = j + b, w = v * nx + u; if (u >= 0 && v >= 0 && u < nx && v < ny && !lleno[w] && !visto[w]) { visto[w] = 1; pila.push(w); } }
    }
    if (!mejor || grupo.length > mejor.length) mejor = grupo;
  }
  if (!mejor || mejor.length < 5) return null;
  const libre = (x, y) => { const i = Math.round((x - x0) / PASO), j = Math.round((y - y0) / PASO); return i >= 0 && j >= 0 && i < nx && j < ny && !lleno[j * nx + i]; };
  return { puntos: mejor, recto: (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (PASO * 0.5)); for (let i = 0; i <= n; i++) if (!libre(a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n)) return false; return true; } };
}

/* ---- reparto y movimiento ---- */
const cualquiera = (l) => l[(Math.random() * l.length) | 0];
const baraja = (l) => l.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);

/* paradas: las ya montadas; compuestas: su contenido */
export function crearVisitas(paradas, compuestas, V, vertical) {
  const esc = vertical ? 0.84 : 1.05, lista = [], robots = VISITAS.robots.filter((r) => MODELOS[r.que]);
  if (!(VISITAS.cuantas > 0) || !robots.length) return { animar() {}, lista };
  const turno = baraja(robots);
  let n = 0;
  for (const P of baraja(paradas.filter((p) => compuestas[p.i]?.bloques))) {
    if (n >= 2 && Math.random() > VISITAS.cuantas) continue;           // dos salen siempre; el resto, según la suerte
    const que = turno[n % turno.length], h = hueco(compuestas[P.i], V, vertical, 0.3 * esc);
    if (!h) continue;
    const b = MODELOS[que.que](), giro = new T.Group(), g = new T.Group();
    giro.add(b.g); g.add(giro); P.g.add(g); fundir(b.g);
    const p = cualquiera(h.puntos), v = { que, b, g, giro, P, h, x: p[0], y: p[1], a: Math.random() * 6.3, meta: null, espera: 1, t: -1, sale: 0.8 + Math.random() * 2.2, truco: -1, son: leerMelodia(que.melodia, que.pulso) };
    g.visible = false; g.scale.setScalar(esc); g.userData.dueno = { visita: v };
    v.tocar = () => { tocar(v.son, VISITAS.volumen); v.truco = 0; };
    lista.push(v); n++;
  }
  return {
    lista,
    animar(dt, t, s, quieto) {
      for (const v of lista) {
        const { P, g, giro, b } = v, cerca = Math.abs(s - P.i) < 1.2;
        if (P.t < 0) v.t = -1;                                         // la clase empieza otra vez
        if (P.t > P.total + 0.3 && (cerca || v.t >= 0)) v.t = v.t < 0 ? 0 : v.t + dt;
        g.visible = v.t > v.sale && cerca;
        if (!g.visible) continue;
        const llega = suave((v.t - v.sale) / 0.7);                      // cae sobre la pizarra, como las fotos
        let d = 0, w = 0;
        if (llega >= 1 && !quieto && v.truco < 0) {
          if (v.espera > 0) {
            v.espera -= dt;
            if (v.espera <= 0) for (let i = 0; i < 12 && !v.meta; i++) { const q = cualquiera(v.h.puntos), l = Math.hypot(q[0] - v.x, q[1] - v.y); if (l > 0.25 && l < 1.6 && v.h.recto([v.x, v.y], q)) v.meta = q; }
            if (v.espera <= 0 && !v.meta) v.espera = 2;
          } else if (v.meta) {
            const dx = v.meta[0] - v.x, dy = v.meta[1] - v.y, l = Math.hypot(dx, dy);
            let e = Math.atan2(dy, dx) - v.a; e = Math.atan2(Math.sin(e), Math.cos(e));
            w = Math.sign(e) * Math.min(Math.abs(e), dt * 1.5);         // primero se orienta y luego avanza
            v.a += w;
            if (Math.abs(e) < 0.12) { d = Math.min(l, dt * VISITAS.velocidad * Math.min(1, 0.25 + l * 3)); v.x += (dx / l) * d; v.y += (dy / l) * d; }
            if (l < 0.02) { v.meta = null; v.espera = 2.5 + Math.random() * 5; }
          }
        }
        giro.position.z = 0; giro.rotation.z = v.a;
        b.mueve(d, w);
        b.l.forEach((x, i) => x.material.color.set((t * 0.7 + i * 0.33) % 1 < 0.12 ? '#7dff9a' : '#40464a'));
        if (v.truco >= 0) {
          v.truco += dt / Math.max(0.5, v.son.total);
          const k = Math.min(1, v.truco), u = { rotation: { z: 0 }, position: { z: 0 } };
          if (!quieto) b.truco(k, t, u);
          giro.rotation.z += u.rotation.z; giro.position.z += u.position.z;
          if (v.truco >= 1) { v.truco = -1; v.espera = Math.max(v.espera, 1.2); }
        }
        g.position.set(v.x, v.y, 0.012 + (1 - llega) * 3);
        giro.rotation.z += (1 - llega) * 1.4;
      }
    },
  };
}
