/* Todo lo que no se mueve solo: el suelo pintado, el relieve, la carretera, las zonas, los
   trastos y la clase del fondo. Las medidas salen de escenarios.js, las mismas que usa la física */
import * as T from '../../pizarra/js/three.min.js';
import { conSol } from '../../pizarra/js/luz.js';
import { cajaRedonda as conBisel, plastico } from '../../pizarra/js/objetos.js';
import { EQUIPOS } from '../ajustes.js';
import { PODERES } from '../escenarios.js';
import { TEXTOS } from '../textos.js';
import { traducir } from './idioma.js';
import { altura, CHAFLAN, enCircuito, FONDO, LINEA, suave, via, vias } from './mundo.js';

export const cajaRedonda = (...a) => conBisel(...a).center();
const std = (o) => new T.MeshStandardMaterial(o), RAD = Math.PI / 180;
export const lienzo = (w, h, f, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...rep); } return t; };
/* dibujos de los power-ups, en una caja de 24 × 24. También los usa el botón */
export const ICONOS = {
  turbo: 'M13.5 2L5 13.5h5.5L9.5 22 19 10h-6z', muelle: 'M12 3l7 7h-4v4H9v-4H5zM6 16.5h12v2H6zM8 20h8v2H8z', gigante: 'M3 3h7L7.5 5.5l4.5 4.5 4.5-4.5L14 3h7v7l-2.500-2.500L14 12l4.500 4.500L21 14v7h-7l2.500-2.500L12 14l-4.500 4.500L10 21H3v-7l2.500 2.500L10 12 5.500 7.500 3 10z',
  aceite: 'M12 2c4 5.500 6.500 8.700 6.500 12.500a6.500 6.500 0 01-13 0C5.500 10.700 8 7.500 12 2z', iman: 'M4 3h5v9a3 3 0 006 0V3h5v9a8 8 0 01-16 0zM4 6h5v2H4zM15 6h5v2h-5z',
};
const COL = { verde: '#3f9a5c', blanco: '#eef4f8', azul: '#3b78dd', amarillo: '#f0c132', rojo: '#d8432f', negro: '#1c1e21' };

function pintaSuelo(e, TX, TY) {
  const PX = Math.min(110, 2600 / TX), { W, H, por } = e;
  return lienzo(TX * PX, TY * PX, (x) => {
    x.scale(PX, PX); x.translate(TX / 2, TY / 2); x.scale(1, -1);
    const caja = (a, b, w, h, c) => { x.fillStyle = c; x.fillRect(a, b, w, h); }, raya = (...q) => { x.beginPath(); q.forEach((v, i) => (i ? x.lineTo(...v) : x.moveTo(...v))); x.stroke(); };
    x.lineWidth = 0.14; x.strokeStyle = e.linea === 'rojo' ? COL.rojo : '#f8f8f4';
    const fondo = () => {
      if (e.tema === 'mesa' || e.tema === 'almacen') {           // un tapete de corte, con su cuadrícula
        caja(-TX / 2, -TY / 2, TX, TY, '#2c7a63'); x.save(); x.lineWidth = 0.035; x.strokeStyle = 'rgba(235,255,240,.32)'; for (let i = -Math.ceil(TX / 2); i < TX / 2; i++) { x.lineWidth = i % 5 ? 0.03 : 0.07; raya([i, -TY / 2], [i, TY / 2]); } for (let i = -Math.ceil(TY / 2); i < TY / 2; i++) { x.lineWidth = i % 5 ? 0.03 : 0.07; raya([-TX / 2, i], [TX / 2, i]); } x.restore();
      } else { caja(-TX / 2, -TY / 2, TX, TY, COL[e.base]); if (e.juego !== 'mision') for (let i = -Math.ceil(TX / 2 / 2) * 2; i < TX / 2; i += 2) caja(i, -TY / 2, 1, TY, e.base === 'blanco' ? 'rgba(120,170,210,.09)' : 'rgba(255,255,255,.055)'); }
    };
    if (e.juego === 'futbol') {
      const a = W - 0.8, b = H - 0.8, c = W - 2.2, d = por + 0.8; fondo();
      caja(-a, -d, 1.4, 2 * d, COL.azul); caja(c, -d, 1.4, 2 * d, COL.amarillo); caja(-TX / 2, -por, TX / 2 - W, 2 * por, COL.azul); caja(W, -por, TX / 2 - W, 2 * por, COL.amarillo);
      x.strokeRect(-a, -b, 2 * a, 2 * b); x.strokeRect(-a, -d, 1.4, 2 * d); x.strokeRect(c, -d, 1.4, 2 * d);
      raya([0, -b], [0, b]); x.beginPath(); x.arc(0, 0, 1.4, 0, 7); x.stroke(); x.fillStyle = x.strokeStyle; x.beginPath(); x.arc(0, 0, 0.12, 0, 7); x.fill();
    } else if (e.juego === 'latas') {
      fondo(); caja(-TX / 2, -TY / 2, TX / 2 - e.BASE, TY, COL.azul); caja(e.BASE, -TY / 2, TX / 2 - e.BASE, TY, COL.amarillo); for (const s of [-1, 1]) raya([s * e.BASE, -TY / 2], [s * e.BASE, TY / 2]);
    } else if (e.juego === 'mision') {                           // lo mismo que ven los sensores, con SUELO en mundo.js
      fondo(); x.strokeStyle = COL[e.linea]; x.lineWidth = 2 * LINEA; x.lineJoin = x.lineCap = 'round'; if (e.trazo.length) raya(...e.trazo);
      for (const [c, a, b, w, h] of e.manchas) { if (h !== undefined) caja(a - w / 2, b - h / 2, w, h, COL[c]); else { x.fillStyle = COL[c]; x.beginPath(); x.arc(a, b, w, 0, 7); x.fill(); } }
    } else if (e.juego === 'sumo') {
      x.fillStyle = '#23262a'; x.beginPath(); x.arc(0, 0, e.R + 0.02, 0, 7); x.fill();
      if (e.caida && e.suaves.length) { const g = x.createRadialGradient(0, 0, 0.4, 0, 0, 5); g.addColorStop(0, '#8e3b22'); g.addColorStop(0.5, '#4a2c26'); g.addColorStop(1, '#23262a'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 5, 0, 7); x.fill(); }
      x.lineWidth = 0.34; x.beginPath(); x.arc(0, 0, e.R - 0.15, 0, 7); x.stroke();
      for (const a of e.agujeros) { x.beginPath(); x.arc(a.x, a.y, a.r + 0.14, 0, 7); x.stroke(); }
      x.lineWidth = 0.12; for (const s of [-1, 1]) { x.strokeStyle = s < 0 ? COL.azul : COL.amarillo; raya([s * e.R * 0.45, -0.8], [s * e.R * 0.45, 0.8]); }
      x.globalCompositeOperation = 'destination-out'; for (const a of e.agujeros) { x.beginPath(); x.arc(a.x, a.y, a.r, 0, 7); x.fill(); } x.globalCompositeOperation = 'source-over'; return;
    } else {
      fondo(); if (e.grande) return;
      const via = () => { x.beginPath(); e.circ.p.forEach((q, i) => (i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]))); x.closePath(); x.stroke(); };
      x.lineJoin = 'round'; x.strokeStyle = COL.rojo; x.lineWidth = 2 * e.ancho + 0.3; via(); x.setLineDash([0.55, 0.55]); x.strokeStyle = '#f8f8f4'; via(); x.setLineDash([]);
      x.lineWidth = 2 * e.ancho; x.strokeStyle = '#f4f4ef'; via(); x.strokeStyle = COL.negro; x.lineWidth = 2 * LINEA; via();
      const [a, b] = e.circ.p; x.save(); x.translate(a[0], a[1]); x.rotate(Math.atan2(b[1] - a[1], b[0] - a[0])); const l = (2 * e.ancho) / 10; for (let i = 0; i < 10; i++) for (let k = 0; k < 2; k++) caja((k - 1) * l, -e.ancho + i * l, l, l, (i + k) % 2 ? '#c3261c' : '#ffffff'); x.restore();
    }
    x.globalAlpha = 0.05; for (let i = 0; i < 2600; i++) caja((Math.random() - 0.5) * TX, (Math.random() - 0.5) * TY, 0.05, 0.05, i % 2 ? '#000' : '#fff');
  });
}
export const madera = (n = 7) => lienzo(512, 512, (x) => { x.fillStyle = '#d8a76f'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 260; i++) { x.strokeStyle = `rgba(${i % 3 ? '120,72,30' : '255,226,180'},${0.04 + Math.random() * 0.07})`; x.lineWidth = 1 + Math.random() * 3; const y = Math.random() * 512, a = Math.random() * 8; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(170, y + a, 340, y - a, 512, y); x.stroke(); } }, [n, n]);
const flechas = (fondo, tinta) => lienzo(128, 128, (x) => { x.fillStyle = fondo; x.fillRect(0, 0, 128, 128); x.strokeStyle = tinta; x.lineWidth = 20; x.lineJoin = 'miter'; for (const a of [-64, 0, 64]) { x.beginPath(); x.moveTo(a + 10, -6); x.lineTo(a + 58, 64); x.lineTo(a + 10, 134); x.stroke(); } }, [2, 1]);

/* pone una figura plana sobre el terreno, pegada a él */
function mantel(e, geo, x, y, a, z, alza = 0.03) {
  const q = geo.attributes.position, c = Math.cos(a), s = Math.sin(a);
  for (let i = 0; i < q.count; i++) { const u = q.getX(i), v = q.getY(i), X = x + u * c - v * s, Y = y + u * s + v * c; q.setXYZ(i, X, Y, Math.max(altura(e, X, Y, z + 0.4), -1) + alza); }
  geo.computeVertexNormals(); return geo;
}
const cinta3 = (puntos, uvs, cierra) => {                       // una tira entre dos bordes: [[a, b], …]
  const P = [], U = [], I = []; puntos.forEach(([a, b], i) => { P.push(...a, ...b); U.push(uvs[i], 0, uvs[i], 1); }); for (let i = 0; i < puntos.length - 1; i++) if (cierra[i]) { const k = i * 2; I.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
};

/* devuelve el grupo de la pista y una función que mueve lo que tenga movimiento */
export function crearPista(e) {
  const g = new T.Group(), { W, H } = e, TX = 2 * W + 2.8, TY = 2 * H + 1.2, canto = std({ color: '#f1efe8', roughness: 0.6 }), mueven = [];
  const pon = (geo, m, x = 0, y = 0, z = 0, a = 0, padre = g) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.rotation.z = a; o.castShadow = o.receiveShadow = true; padre.add(o); return o; };
  const mat = conSol(std({ map: pintaSuelo(e, TX, TY), roughness: e.base === 'blanco' ? 0.5 : 0.82, alphaTest: e.juego === 'sumo' ? 0.5 : 0 }));
  /* suelo, con su relieve */
  const nx = e.suaves.length ? Math.round(TX * 3.2) : 1, ny = e.suaves.length ? Math.round(TY * 3.2) : 1, piso = new T.PlaneGeometry(TX, TY, nx, ny);
  if (nx > 1) { const q = piso.attributes.position; for (let i = 0; i < q.count; i++) q.setZ(i, suave(e, q.getX(i), q.getY(i))); piso.computeVertexNormals(); }
  const o = pon(piso, mat); o.castShadow = nx > 1; 
  if (e.juego === 'sumo') {
    const falda = (cx, cy, r, z0, m) => pon(cinta3(Array.from({ length: 65 }, (_, i) => { const a = i / 32 * Math.PI, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; return [[x, y, suave(e, x, y)], [x, y, z0]]; }), Array(65).fill(0), Array(65).fill(true)), m);
    const hondo = e.caida ? -4.2 : -0.32, rojo = std({ color: '#a8322a', roughness: 0.6, side: T.DoubleSide }); falda(0, 0, e.R, hondo, rojo);
    for (const a of e.agujeros) { falda(a.x, a.y, a.r, hondo, std({ color: '#5a2418', roughness: 0.9, side: T.DoubleSide })); const l = pon(new T.CircleGeometry(a.r, 32), new T.MeshBasicMaterial({ color: '#ff6a1f', toneMapped: false }), a.x, a.y, -2.4); l.castShadow = false; }
  } else {
    pon(new T.BoxGeometry(TX, TY, 0.31), std({ color: '#e9d2b0', roughness: 0.7 }), 0, 0, -0.158);
    const GR = 0.16, borde = e.suaves.find((r) => r.t === 'borde'), ALTO = 0.42 + (borde ? borde.h : 0);
    const muro = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), n = [dy / l, -dx / l]; pon(new T.BoxGeometry(l + GR, GR, ALTO), canto, (a[0] + b[0]) / 2 + n[0] * GR / 2, (a[1] + b[1]) / 2 + n[1] * GR / 2, ALTO / 2, Math.atan2(dy, dx)); };
    const k = e.juego === 'carrera' || e.juego === 'mision' ? 0 : CHAFLAN, P = k ? [[-W + k, -H], [W - k, -H], [W, -H + k], [W, H - k], [W - k, H], [-W + k, H], [-W, H - k], [-W, -H + k]] : [[-W, -H], [W, -H], [W, H], [-W, H]];
    P.forEach((a, i) => { const b = P[(i + 1) % P.length]; if (e.juego === 'futbol' && Math.abs(a[0]) === W && a[0] === b[0]) { const s = Math.sign(b[1] - a[1]); muro(a, [a[0], -s * e.por]); muro([a[0], s * e.por], b); } else muro(a, b); });
  }
  if (e.juego === 'futbol') for (const s of [-1, 1]) {
    const m = plastico(EQUIPOS[s < 0 ? 0 : 1].color, 0.4), x0 = s * W, x1 = s * (W + FONDO), z = 0.95, p = e.por;
    pon(new T.BoxGeometry(0.14, 2 * p + 0.28, z), m, x1 + s * 0.07, 0, z / 2); for (const y of [-1, 1]) { pon(new T.BoxGeometry(FONDO, 0.14, z), m, (x0 + x1) / 2, y * (p + 0.07), z / 2); pon(new T.BoxGeometry(0.16, 0.16, z), canto, x0, y * (p + 0.07), z / 2); }
    pon(new T.BoxGeometry(0.16, 2 * p + 0.3, 0.13), canto, x0, 0, z);
  }
  /* libros y rampas */
  const tabla = std({ map: madera(1), roughness: 0.6 });
  for (const r of e.solidos) {
    const a = (r.a || 0) * RAD;
    if (r.t === 'libro') { const m = plastico(r.color, 0.5); pon(new T.BoxGeometry(r.l - 0.12, r.w - 0.12, r.h - 0.1), std({ color: '#f4efdf', roughness: 0.9 }), r.x, r.y, r.h / 2, a); pon(cajaRedonda(r.l, r.w, 0.06, 0.05, 0.01), m, r.x, r.y, r.h - 0.03, a); pon(new T.BoxGeometry(r.l, 0.08, r.h), m, r.x, r.y + r.w / 2 - 0.04, r.h / 2, a); continue; }
    const f = new T.Shape([[-r.l / 2, 0], [r.l / 2, 0], [r.l / 2, r.h]].map((q) => new T.Vector2(...q))), w = new T.ExtrudeGeometry(f, { depth: r.w, bevelEnabled: false }).rotateX(Math.PI / 2).translate(0, r.w / 2, 0); pon(w, tabla, r.x, r.y, 0.005, a);
  }
  if (e.circ && e.grande) carretera(e, g, pon, canto);
  /* zonas */
  const tTurbo = flechas('#ff7a1a', '#fff2c9'), tCinta = flechas('#4a5054', '#aab2b5');
  for (const z of e.zonas) {
    if (z.t === 'muelle') {
      const m = new T.Group(); m.position.set(z.x, z.y, z.z); g.add(m); pon(new T.CylinderGeometry(0.72, 0.78, 0.05, 32).rotateX(Math.PI / 2), plastico('#2c463a', 0.5), 0, 0, 0.03, 0, m);
      const s = new T.Group(); m.add(s); for (let i = 0; i < 3; i++) pon(new T.TorusGeometry(0.36, 0.035, 8, 28), std({ color: '#cfd3d5', metalness: 0.8, roughness: 0.3 }), 0, 0, 0.07 + i * 0.05, 0, s); pon(new T.CylinderGeometry(0.6, 0.6, 0.06, 32).rotateX(Math.PI / 2), plastico('#c9231d', 0.35), 0, 0, 0.22, 0, s); pon(new T.CylinderGeometry(0.3, 0.3, 0.065, 28).rotateX(Math.PI / 2), plastico('#ffffff', 0.4), 0, 0, 0.222, 0, s);
      let b = 0; mueven.push((p, dt) => { if (p.robots.some((q) => q.activo && q.vz > 3 && Math.hypot(q.x - z.x, q.y - z.y) < 1 && q.z - z.z < 1.2)) b = 1; b = Math.max(0, b - dt * 2); s.scale.z = 1 + Math.abs(Math.sin(b * 9)) * b * 2.4; }); continue;
    }
    const a = (z.a || 0) * RAD, geo = mantel(e, z.r ? new T.RingGeometry(0, z.r, 48, 8) : new T.PlaneGeometry(z.w, z.h, Math.ceil(z.w * 1.5), 4), z.x, z.y, a, z.z, z.t === 'turbo' || z.t === 'cinta' ? 0.045 : 0.035);
    let m; if (z.t === 'hielo') m = std({ color: '#a9dcf5', roughness: 0.04, metalness: 0.1, transparent: true, opacity: 0.78, envMapIntensity: 1.6 }); else if (z.t === 'barro') m = std({ color: '#6b4527', roughness: 0.35 });
    else { const t = (z.t === 'turbo' ? tTurbo : tCinta).clone(); t.repeat.set(z.t === 'cinta' ? z.w / 1.6 : 2, 1); t.needsUpdate = true; m = z.t === 'turbo' ? new T.MeshBasicMaterial({ map: t, toneMapped: false }) : std({ map: t, roughness: 0.7 }); const v = z.t === 'turbo' ? 1.6 : z.v / 1.6; mueven.push((p, dt) => { t.offset.x = (t.offset.x - v * dt) % 1; }); }
    const o = pon(geo, m); o.castShadow = false; if (z.t === 'cinta') for (const s of [-1, 1]) pon(new T.BoxGeometry(z.w, 0.1, 0.1), plastico('#f2bd1d', 0.4), z.x - Math.sin(a) * s * (z.h / 2 + 0.05), z.y + Math.cos(a) * s * (z.h / 2 + 0.05), 0.05, a);
  }
  /* aspas */
  for (const a of e.aspas) {
    const t = lienzo(256, 32, (x) => { x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 32); x.fillStyle = '#c9231d'; for (let i = 0; i < 256; i += 64) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 32, 0); x.lineTo(i + 48, 32); x.lineTo(i + 16, 32); x.fill(); } }, [a.largo, 1]);
    const o = pon(cajaRedonda(2 * a.largo, 0.34, 0.36, 0.1, 0.03), std({ map: t, roughness: 0.4 }), a.x, a.y, 0.3); const uv = o.geometry.attributes.uv, q = o.geometry.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, q.getX(i) / (2 * a.largo), q.getY(i) * 2.5 + q.getZ(i) * 2.5);
    mueven.push((p) => { o.rotation.z = p.tt * a.vel; });
  }
  return { grupo: g, hondo: e.caida ? -4.2 : -0.32, mueve(p, dt) { for (const f of mueven) f(p, dt); }, quita() { g.traverse((o) => { o.geometry?.dispose(); if (o.material?.map) { o.material.map.dispose(); o.material.dispose(); } }); } };
}

function carretera(e, g, pon, canto) {
  const { p, s, largo } = e.circ, n = p.length, A = e.ancho + 0.15, hueco = (f) => e.huecos.some(([a, b]) => f > a && f < b);
  const lado = (i, d, z) => { const a = p[(i - 1 + n) % n], b = p[(i + 1) % n], q = p[i % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [q[0] - (b[1] - a[1]) / l * d, q[1] + (b[0] - a[0]) / l * d, q[2] + z]; };
  const ids = Array.from({ length: n + 1 }, (_, i) => i), U = ids.map((i) => s[i] * Math.round(largo / 1.2)), si = ids.map((i) => !hueco(s[i % n])), alto = ids.map((i) => p[i % n][2] > 0.06);
  const tex = lienzo(128, 512, (x) => {                          // a lo largo, 1,2 unidades; a lo ancho, bordillo, pista, línea, pista y bordillo
    const k = 512 / (2 * A); x.fillStyle = '#f1f0ea'; x.fillRect(0, 0, 128, 512); x.fillStyle = '#1c1e21'; x.fillRect(0, 256 - LINEA * k, 128, 2 * LINEA * k); x.globalAlpha = 0.06; for (let i = 0; i < 500; i++) x.fillRect(Math.random() * 128, Math.random() * 512, 2, 2); x.globalAlpha = 1;
    for (const y of [0, 512 - 0.17 * k]) { x.fillStyle = '#fff'; x.fillRect(0, y, 128, 0.17 * k); x.fillStyle = '#d8432f'; x.fillRect(0, y, 64, 0.17 * k); }
  }); tex.wrapS = T.RepeatWrapping;
  const o = pon(cinta3(ids.map((i) => [lado(i, -A, 0.02), lado(i, A, 0.02)]), U, si), conSol(std({ map: tex, roughness: 0.8, side: T.DoubleSide }))); o.castShadow = false;
  const tabla = std({ color: '#c98f56', roughness: 0.7, side: T.DoubleSide }), alz = ids.map((_, i) => si[i] && (alto[i] || alto[(i + 1) % n]));
  for (const d of [-A, A]) pon(cinta3(ids.map((i) => [lado(i, d, 0.02), lado(i, d, -Math.min(0.24, p[i % n][2]))]), U, alz), tabla);
  pon(cinta3(ids.map((i) => [lado(i, -A, -Math.min(0.24, p[i % n][2])), lado(i, A, -Math.min(0.24, p[i % n][2]))]), U, alz), tabla);
  const bar = ids.map((_, i) => si[i] && p[i % n][2] > 0.35 && p[(i + 1) % n][2] > 0.35), am = std({ color: '#f2bd1d', roughness: 0.4, side: T.DoubleSide }); for (const d of [-A, A]) pon(cinta3(ids.map((i) => [lado(i, d, 0.14), lado(i, d, 0.36)]), U, bar), am);
  /* se apoya en lápices */
  const lapiz = ['#f2bd1d', '#c3261c', '#2f6fd6', '#1f9070'].map((c) => plastico(c, 0.45)); let ult = -9;
  for (let i = 0; i < n; i++) {
    const z = p[i][2]; if (z < 0.45 || hueco(s[i]) || (s[i] - ult) * largo < 3) continue; let ok = true;
    const q = [-1, 1].map((d) => lado(i, d * (e.ancho - 0.3), 0)); for (const [x, y] of q) if (vias(e, x, y).some((v) => v.z < z - 1 && v.d < e.ancho + 0.45)) ok = false;
    if (!ok) continue; ult = s[i]; q.forEach(([x, y], k) => { const c = pon(new T.CylinderGeometry(0.2, 0.2, z - 0.2, 6).rotateX(Math.PI / 2), lapiz[(i + k) % 4], x, y, (z - 0.2) / 2); c.rotation.z = i; });
  }
  /* arco de meta */
  const [x, y, a, z] = enCircuito(e, 0), arco = new T.Group(); arco.position.set(x, y, z); arco.rotation.z = a; g.add(arco);
  const cuadros = lienzo(512, 96, (c) => { for (let i = 0; i < 32; i++) for (let k = 0; k < 6; k++) { c.fillStyle = (i + k) % 2 ? '#16181b' : '#ffffff'; c.fillRect(i * 16, k * 16, 16, 16); } c.fillStyle = '#c3261c'; c.fillRect(150, 0, 212, 96); c.fillStyle = '#fff'; c.font = '900 76px Roboto, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(traducir(TEXTOS.meta), 256, 52, 196); });
  const ban = std({ map: cuadros, roughness: 0.6 }); for (const s2 of [-1, 1]) { pon(new T.CylinderGeometry(0.11, 0.11, 2.9, 14).rotateX(Math.PI / 2), canto, 0, s2 * (A + 0.2), 1.45, 0, arco); pon(new T.PlaneGeometry(2 * A + 0.5, 0.8).rotateX(Math.PI / 2).rotateZ(s2 * Math.PI / 2), ban, s2 * 0.045, 0, 2.5, 0, arco); } pon(new T.BoxGeometry(0.08, 2 * A + 0.54, 0.86), canto, 0, 0, 2.5, 0, arco);
  const l = e.ancho / 5, tab = lienzo(64, 320, (c) => { for (let i = 0; i < 10; i++) for (let k = 0; k < 2; k++) { c.fillStyle = (i + k) % 2 ? '#c3261c' : '#fff'; c.fillRect(k * 32, i * 32, 32, 32); } }); pon(mantel(e, new T.PlaneGeometry(2 * l, 2 * e.ancho, 2, 4), x, y, a, z, 0.045), std({ map: tab, roughness: 0.8 })).castShadow = false;
}

/* ---- lo que se empuja ---- */
export function trasto(t, i, juego) {
  const g = new T.Group(), pon = (geo, m, z = 0) => { const o = new T.Mesh(geo, m); o.position.z = z; o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  if (t === 1) { const m = std({ color: '#c98f56', roughness: 0.85 }); pon(cajaRedonda(0.66, 0.66, 0.6, 0.03, 0.01), m, 0.3); pon(new T.BoxGeometry(0.67, 0.13, 0.605), plastico('#e8d3a8', 0.4), 0.3); g.userData.alto = 0.3; }
  else if (t === 2) { pon(new T.BoxGeometry(0.46, 0.46, 0.05), plastico('#f0701a', 0.5), 0.025); pon(new T.CylinderGeometry(0.04, 0.17, 0.56, 20).rotateX(Math.PI / 2), plastico('#f0701a', 0.5), 0.32); pon(new T.CylinderGeometry(0.093, 0.128, 0.15, 20).rotateX(Math.PI / 2), plastico('#ffffff', 0.5), 0.34); g.userData.alto = 0.25; }
  else if (t === 3) { const n = plastico('#1b1d20', 0.8); pon(new T.TorusGeometry(0.28, 0.14, 12, 28), n, 0.14); pon(new T.TorusGeometry(0.28, 0.14, 12, 28), n, 0.4); pon(new T.TorusGeometry(0.3, 0.135, 8, 28), plastico('#ffffff', 0.7), 0.27).scale.z = 0.3; g.userData.alto = 0.27; }
  else if (t === 4) { const c = lienzo(192, 64, (x) => { ['#c3261c', '#fff', '#2f6fd6', '#fff', '#f2bd1d', '#fff'].forEach((q, k) => { x.fillStyle = q; x.fillRect(k * 32, 0, 32, 64); }); }); pon(new T.SphereGeometry(0.62, 32, 20), std({ map: c, roughness: 0.35 })); g.userData.bola = 0.62; }
  else if (juego === 'futbol') { const c = lienzo(128, 64, (x) => { x.fillStyle = '#ff7417'; x.fillRect(0, 0, 128, 64); x.fillStyle = '#fff'; for (let k = 0; k < 4; k++) { x.beginPath(); x.ellipse(16 + k * 32, 32, 7, 9, 0, 0, 7); x.fill(); } x.fillRect(0, 0, 128, 7); x.fillRect(0, 57, 128, 7); }); pon(new T.SphereGeometry(0.26, 32, 20), std({ map: c, roughness: 0.4 })); g.userData.bola = 0.26; }
  else {
    const h = 0.64, r = 0.27, c = ['#d8322a', '#1f9070', '#f3f4f2'][i % 3]; pon(new T.CylinderGeometry(r, r, h * 0.8, 28).rotateX(Math.PI / 2), plastico(c, 0.3), h / 2); pon(new T.CylinderGeometry(r * 1.01, r * 1.01, h * 0.16, 28).rotateX(Math.PI / 2), plastico(i % 3 === 2 ? '#2f6fd6' : '#f3f4f2', 0.3), h / 2);
    const alu = std({ color: '#cfd3d5', roughness: 0.3, metalness: 0.85 }); for (const s of [-1, 1]) pon(new T.CylinderGeometry(r * (s > 0 ? 0.84 : 1), r * (s > 0 ? 1 : 0.84), h * 0.1, 28).rotateX(Math.PI / 2), alu, h / 2 + s * h * 0.45); g.userData.alto = 0.32;
  }
  return g;
}

const mPod = {};
export function poder(k) {                                      // la caja que flota, con su dibujo en cada cara
  mPod[k] ||= std({ roughness: 0.25, map: lienzo(128, 128, (x) => { x.fillStyle = PODERES[k].color; x.fillRect(0, 0, 128, 128); x.strokeStyle = '#fff'; x.lineWidth = 9; x.strokeRect(7, 7, 114, 114); x.translate(28, 28); x.scale(3, 3); x.fillStyle = '#fff'; x.fill(new Path2D(ICONOS[k])); }), emissive: PODERES[k].color, emissiveIntensity: 0.25 });
  return mPod[k];
}

/* ---- la clase, alrededor de la mesa y desenfocada como el fondo de una foto ---- */
export function crearClase() {
  const g = new T.Group(), t = lienzo(4096, 640, (x, w, h) => {
    const b = document.createElement('canvas'); b.width = w / 4; b.height = h / 4; const y = b.getContext('2d'); y.scale(0.25, 0.25);
    y.fillStyle = '#e9e5da'; y.fillRect(0, 0, w, h); y.fillStyle = '#f4f4ef'; y.fillRect(0, 300, w, 340); y.fillStyle = '#4f8a73'; y.fillRect(0, 300, w, 34);
    for (let i = 0; i < w; i += 64) { y.fillStyle = 'rgba(0,0,0,.05)'; y.fillRect(i, 334, 3, 306); } for (let i = 334; i < h; i += 64) y.fillRect(0, i, w, 3);
    const marco = (a, c, l, k) => { y.fillStyle = c; y.fillRect(a, 90, l, 300); y.fillStyle = k; y.fillRect(a + 16, 106, l - 32, 268); };
    for (const a of [120, 560, 2200, 2640]) { marco(a, '#f7f7f3', 380, '#cfe9fb'); y.fillStyle = '#ffffff'; y.beginPath(); y.ellipse(a + 130, 180, 90, 34, 0, 0, 7); y.fill(); y.fillStyle = '#8fbf86'; y.beginPath(); y.ellipse(a + 260, 372, 150, 66, 0, 0, 7); y.fill(); y.fillStyle = '#f7f7f3'; y.fillRect(a + 182, 90, 16, 300); y.fillStyle = '#4f8a73'; y.fillRect(a, 390, 380, 40); }
    marco(1180, '#c9ccca', 780, '#fbfcfa'); y.strokeStyle = '#2f6fd6'; y.lineWidth = 9; y.beginPath(); y.moveTo(1260, 190); for (let i = 0; i < 44; i++) y.lineTo(1260 + i * 9, 190 + Math.sin(i * 1.9) * 18); y.stroke(); y.strokeStyle = '#c3261c'; y.strokeRect(1720, 170, 130, 110);
    marco(3180, '#b07a45', 700, '#c79a63'); ['#ffe45c', '#8fe3c4', '#ffab9c', '#a9d3ff', '#fff', '#ffe45c'].forEach((c, i) => { y.fillStyle = c; y.fillRect(3230 + i * 106, 140 + (i % 2) * 90, 78, 84); });
    x.filter = 'blur(5px)'; x.drawImage(b, 0, 0, w, h);
  });
  const o = new T.Mesh(new T.CylinderGeometry(82, 82, 44, 64, 1, true).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ map: t, side: T.BackSide, toneMapped: false })); t.wrapS = T.RepeatWrapping; t.repeat.x = -1; o.position.z = 14; g.add(o);
  const techo = new T.Mesh(new T.CircleGeometry(82, 40), new T.MeshBasicMaterial({ color: '#f1efe8', side: T.BackSide })); techo.position.z = 36; g.add(techo); return g;
}
export { altura, via };
