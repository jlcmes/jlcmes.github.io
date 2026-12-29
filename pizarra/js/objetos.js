/* Las cosas que se pegan en la pizarra: fotos, papeles, imanes, notas, teléfono
   y el rotulador. Cada función devuelve un grupo de three.js mirando hacia +z. */
import * as T from './three.min.js';
import { COLOR, LETRA, TINTA } from '../ajustes.js';
import { mapaDeBits } from './adelanta.js';
import { recurso } from './base.js';
import { conSol } from './luz.js';
import { crearTinta, escribir, medir } from './tinta.js';

const std = (o) => new T.MeshStandardMaterial(o);
const cache = {};
const mat = (k, f) => (cache[k] ||= f());
export const plastico = (c, r = 0.32) => mat('p' + c + r, () => std({ color: c, roughness: r }));
const sombra = (m, da = true, recibe = true) => { m.castShadow = da; m.receiveShadow = recibe; return m; };

/* Junta en una sola malla las piezas quietas que comparten material: la tarjeta
   gráfica trabaja mucho menos, sobre todo en el móvil. */
export function fundir(g) {
  const lotes = new Map();
  for (const o of [...g.children]) {
    if (!o.isMesh || o.isInstancedMesh || o.material.isShaderMaterial || o.userData.suelto) continue;
    const k = o.material.uuid + o.castShadow;
    if (!lotes.has(k)) lotes.set(k, []);
    lotes.get(k).push(o);
  }
  for (const piezas of lotes.values()) {
    if (piezas.length < 2) continue;
    const P = [], NN = [], U = [];
    for (const o of piezas) {
      o.updateMatrix();
      const q = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(o.matrix);
      P.push(q.attributes.position.array); NN.push(q.attributes.normal.array); U.push(q.attributes.uv ? q.attributes.uv.array : new Float32Array(q.attributes.position.count * 2));
      g.remove(o);
    }
    const une = (l) => { const r = new Float32Array(l.reduce((s, a) => s + a.length, 0)); let n = 0; for (const a of l) { r.set(a, n); n += a.length; } return r; };
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(une(P), 3));
    geo.setAttribute('normal', new T.BufferAttribute(une(NN), 3));
    geo.setAttribute('uv', new T.BufferAttribute(une(U), 2));
    g.add(sombra(new T.Mesh(geo, piezas[0].material), piezas[0].castShadow, true));
  }
  return g;
}

/* ---- formas ---- */
export function cajaRedonda(w, h, d, r, bisel = 0.02) {
  const s = new T.Shape(), a = w / 2 - bisel, b = h / 2 - bisel;
  r = Math.min(r, a, b);
  s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.absarc(a - r, -b + r, r, -Math.PI / 2, 0);
  s.lineTo(a, b - r); s.absarc(a - r, b - r, r, 0, Math.PI / 2);
  s.lineTo(-a + r, b); s.absarc(-a + r, b - r, r, Math.PI / 2, Math.PI);
  s.lineTo(-a, -b + r); s.absarc(-a + r, -b + r, r, Math.PI, Math.PI * 1.5);
  const g = new T.ExtrudeGeometry(s, { depth: Math.max(d - 2 * bisel, 0.001), bevelSize: bisel, bevelThickness: bisel, bevelSegments: 3, curveSegments: 6 });
  g.translate(0, 0, bisel);
  return g;
}
/* hoja de papel que se despega un poco: comba(x, y) da la altura de cada punto */
function hoja(w, h, comba, nx = 8, ny = 10) {
  const g = new T.PlaneGeometry(w, h, nx, ny), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, comba(p.getX(i), p.getY(i)));
  g.computeVertexNormals();
  return g;
}

/* ---- imanes ---- */
let geoIman;
export function iman(color = 'rojo', tam = 0.13) {
  geoIman ||= new T.LatheGeometry([[0, 0], [1, 0], [1, 0.42], [0.93, 0.56], [0.78, 0.62], [0.7, 0.56], [0, 0.52]].map(([x, y]) => new T.Vector2(x, y)), 28).rotateX(Math.PI / 2);
  const m = sombra(new T.Mesh(geoIman, plastico(COLOR.imanes[color] || color, 0.22)));
  m.scale.setScalar(tam);
  return m;
}
/* etiqueta magnética con un texto escrito a rotulador */
export function etiqueta(texto, color, tam) {
  const g = new T.Group(), w = medir(texto, tam) + tam * 0.95, h = tam * 1.5, d = 0.07;
  const c = COLOR.imanes[color] || color;
  g.add(sombra(new T.Mesh(cajaRedonda(w, h, d, h * 0.28, 0.018), plastico(c, 0.36))));
  const t = crearTinta([{ trazos: escribir(texto, { x: 0, y: tam * 0.6, tam, centro: true, color: color === 'amarillo' ? 'negro' : 'blanco', grosor: 1.15 }).trazos, ini: 0, dur: 1 }]);
  t.position.z = d + 0.004; t.poner(2);
  g.add(t);
  g.userData.caja = [w, h];
  return g;
}

/* ---- papel, fotos y teléfono ---- */
const cargador = new T.TextureLoader();
export async function cargarFoto(url) {
  const b = await mapaDeBits(url);
  let t;
  if (b) {                                          // un ImageBitmap no se puede girar al subirlo: se le da la vuelta aquí
    t = new T.Texture(b); t.flipY = false; t.repeat.y = -1; t.offset.y = 1; t.needsUpdate = true;
  } else t = await cargador.loadAsync(url).catch(() => null);
  if (t) { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; }
  return t;
}

function celo(w = 0.42) {
  const m = new T.Mesh(new T.PlaneGeometry(w, 0.15), mat('celo', () => std({ color: '#efe6c2', roughness: 0.55, transparent: true, opacity: 0.72, depthWrite: false })));
  m.renderOrder = 3;
  return m;
}

/* f: la ficha de contenido.js, t: textura. Cabe dentro de w × h */
export function foto(f, t, w, h, n = 0) {
  const g = new T.Group(), como = f.como || 'foto', img = t.image, a = img.width / img.height;
  const b = como === 'foto' ? 0.085 : 0, tam = Math.min(0.2, w * 0.075), abajo = f.pie && como === 'foto' ? tam * 1.75 : b;
  let iw = w - 2 * b, ih = iw / a;
  if (ih + b + abajo > h) { ih = h - b - abajo; iw = ih * a; }
  const W = iw + 2 * b, H = ih + b + abajo;
  g.userData.caja = [W, H];
  if (como === 'movil') return telefono(g, t, h * 0.98 * a > w ? w : h * 0.98 * a, a);
  const cual = n % 2 ? 1 : -1;
  const comba = (x, y) => {                         // esquinas de abajo un poco levantadas
    const u = Math.min(1, Math.max(0, x / W + 0.5)), v = Math.max(0, 0.5 - y / H);
    return 0.012 + 0.058 * v * v * Math.pow(cual > 0 ? u : 1 - u, 2.4) + 0.02 * v * v * Math.pow(cual > 0 ? 1 - u : u, 3);
  };
  const papel = conSol(std({ color: '#fdfdfb', roughness: 0.75, side: T.DoubleSide }));
  g.add(sombra(new T.Mesh(hoja(W, H, comba), papel)));
  const cy = (abajo - b) / 2;
  const im = new T.Mesh(hoja(iw, ih, (x, y) => comba(x, y + cy) + 0.004), conSol(std({ map: t, roughness: como === 'foto' ? 0.42 : 0.8 })));
  im.position.y = cy; im.receiveShadow = true;
  g.add(im);
  // lo escrito a mano encima o en el borde
  const bloques = [];
  if (f.pie && como === 'foto') bloques.push({ trazos: escribir(f.pie, { x: 0, y: -H / 2 + abajo * 0.8, tam, centro: true }).trazos, ini: 0.6, dur: 0.7 });
  let ini = 0.7;
  for (const e of f.encima || []) {
    const X = (v) => (v - 0.5) * iw, Y = (v) => (0.5 - v) * ih + cy;
    let tr, dur = 0.12;
    if (e.texto) { tr = escribir(e.texto, { x: X(e.x), y: Y(e.y) + e.tam * iw * 0.45, tam: e.tam * iw, color: e.color, grosor: 1.3 }).trazos; dur = 0.45; }
    else if (e.tacha) { const [x1, y1, x2, y2] = e.tacha; tr = [{ p: [X(x1), Y(y1), X((x1 + x2) / 2), Y((y1 + y2) / 2), X(x2), Y(y2)], r: e.grosor * iw, color: e.color }]; dur = 0.4; }
    else tr = [{ p: [X(e.punto[0]), Y(e.punto[1])], r: e.grosor * iw, color: e.color }];
    bloques.push({ trazos: tr, ini, dur });
    ini += dur + 0.05;
  }
  if (bloques.length) {
    const tinta = crearTinta(bloques, (x, y) => comba(x, y) + 0.01);
    g.add(tinta);
    g.userData.tinta = tinta;
  }
  // cómo se sujeta
  const suj = new T.Group();
  if (como === 'papel') {
    for (const s of [-1, 1]) { const c = celo(Math.min(0.42, W * 0.3)); c.position.set(s * W * 0.46, H * 0.485, 0.02); c.rotation.z = s * -0.72; suj.add(c); }
  } else {
    const c = ['rojo', 'azul', 'amarillo', 'verde'][n % 4], i = iman(c, 0.115);
    i.position.set(0, H / 2 - 0.1, 0.014); suj.add(i);
  }
  g.add(fundir(suj));
  g.userData.sujecion = suj;
  g.userData.eje = H / 2 - 0.1;
  return g;
}

function telefono(g, t, w, a) {
  const h = w / a, m = 0.05;
  g.add(sombra(new T.Mesh(cajaRedonda(w + 2 * m, h + 2 * m, 0.11, 0.15, 0.022), plastico('#1d2024', 0.28))));
  const geo = cajaRedonda(w, h, 0.004, 0.1, 0.001), pos = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / w + 0.5, pos.getY(i) / h + 0.5);
  const p = new T.Mesh(geo, new T.MeshBasicMaterial({ map: t, toneMapped: false }));
  p.position.z = 0.111;
  g.add(p);
  const lente = new T.Mesh(new T.CircleGeometry(0.022, 14), plastico('#08090a', 0.1));
  lente.position.set(0, h / 2 - 0.06, 0.118);
  g.add(lente);
  g.userData.caja = [w + 2 * m, h + 2 * m];
  return g;
}

/* ---- notas adhesivas y fichas ---- */
/* un SVG de iconos/ como si estuviera pintado con rotulador */
async function pintura(nombre) {
  const im = new Image(); im.src = recurso(`iconos/${nombre}.svg`);
  try { await im.decode(); } catch { return null; }
  const c = document.createElement('canvas'), x = c.getContext('2d'), n = 256, m = 10;
  c.width = c.height = n;
  x.drawImage(im, m, m, n - 2 * m, n - 2 * m);
  x.globalCompositeOperation = 'source-in'; x.fillStyle = TINTA.negro; x.fillRect(0, 0, n, n);
  x.globalCompositeOperation = 'source-atop'; x.lineCap = 'round';             // pasadas del rotulador
  for (let i = -4; i < 24; i++) { x.strokeStyle = `rgba(255,255,255,${0.05 + 0.05 * Math.abs(Math.sin(i * 2.7))})`; x.lineWidth = 3 + 2 * Math.sin(i * 1.9); x.beginPath(); x.moveTo(i * 15 - 20, n); x.lineTo(i * 15 + 80, 0); x.stroke(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
export async function notaIcono(texto, icono, lado, tam, color) {
  const p = await pintura(icono);
  if (!p) return nota(texto, lado, lado * 0.96, tam, color);
  const h = lado * 0.96, g = nota(texto, lado, h, tam, color, -h * 0.29), s = lado * 0.5, y = h * 0.12;
  const m = new T.Mesh(hoja(s, s, (a, b) => g.userData.comba(a, b + y) + 0.007, 4, 10), conSol(std({ map: p, transparent: true, roughness: 0.6, depthWrite: false })));
  m.position.y = y; m.renderOrder = 1; m.receiveShadow = true; m.rotation.z = 0.03;
  g.add(m);
  return g;
}
export function nota(texto, w, h, tam, color, dy = 0) {
  const g = new T.Group();
  const comba = (x, y) => 0.008 + 0.13 * Math.pow(Math.max(0, 0.5 - y / h), 2.6);
  g.add(sombra(new T.Mesh(hoja(w, h, comba, 4, 10), conSol(std({ color, roughness: 0.82, side: T.DoubleSide })))));
  let k = tam, tx;
  do { tx = escribir(texto, { x: 0, y: 0, tam: k, ancho: w * 0.88, centro: true }); k *= 0.94; } while ((tx.h > h * 0.82 || tx.w > w * 0.93) && k > 0.04);
  for (const t of tx.trazos) for (let i = 1; i < t.p.length; i += 2) t.p[i] += tx.h / 2 + k * 0.05 + dy;
  const tinta = crearTinta([{ trazos: tx.trazos, ini: 0.35, dur: 0.7 }], (x, y) => comba(x, y) + 0.008);
  g.add(tinta);
  g.userData = { caja: [w, h], tinta, eje: h / 2, comba };
  return g;
}
/* ficha blanca con un contenido ya calculado (trazos con el centro en 0,0) */
export function ficha(trazos, w, h, n) {
  const g = new T.Group();
  const comba = (x, y) => 0.01 + 0.07 * Math.pow(Math.max(0, 0.5 - y / h), 2.2) * (n % 2 ? 0.5 + x / w : 0.5 - x / w);
  g.add(sombra(new T.Mesh(hoja(w, h, comba), conSol(std({ color: '#fffdf6', roughness: 0.8, side: T.DoubleSide })))));
  const tinta = crearTinta([{ trazos, ini: 0.3, dur: 1 }], (x, y) => comba(x, y) + 0.008);
  g.add(tinta);
  const i = iman(['azul', 'amarillo', 'verde', 'rojo'][n % 4], 0.095);
  i.position.set(0, h / 2 - 0.09, 0.012);
  g.add(i);
  g.userData = { caja: [w, h], tinta, eje: h / 2 - 0.09, sujecion: i };
  return g;
}

/* cartel de papel pegado en la pared, para escribirle encima */
export function cartel(w, h) {
  const g = new T.Group();
  g.add(sombra(new T.Mesh(hoja(w, h, () => 0.012, 1, 1), conSol(std({ color: '#fdfdfb', roughness: 0.8 })))));
  for (const s of [-1, 1]) { const c = celo(0.8); c.scale.y = 1.9; c.position.set(s * w * 0.485, h * 0.42, 0.03); c.rotation.z = s * -0.72; g.add(c); }
  return g;
}

/* mano de cartas en abanico. «alto» es la altura de cada carta; el abanico gira
   alrededor de (0, 0) y se abre un poco más cuando pasas por encima */
export async function cartas(nombres, alto) {
  const g = new T.Group(), w = alto * (200 / 308), giros = [];
  const tx = await Promise.all(nombres.map((n) => cargarFoto(recurso(`cartas/${n}.svg`))));
  tx.forEach((t, i) => {
    if (!t) return;
    const eje = new T.Group(), geo = cajaRedonda(w, alto, 0.012, alto * 0.055, 0.003), p = geo.attributes.position, uv = geo.attributes.uv;
    for (let k = 0; k < p.count; k++) uv.setXY(k, p.getX(k) / w + 0.5, p.getY(k) / alto + 0.5);
    const m = sombra(new T.Mesh(geo, conSol(std({ map: t, roughness: 0.45 }))));
    m.position.y = alto * 0.78;
    eje.position.z = i * 0.016;
    eje.add(m); g.add(eje); giros.push(eje);
  });
  const n = giros.length;
  let abre = 0;
  g.userData.animar = (t, desde, encima) => {
    abre += ((encima ? 1.2 : 1) - abre) * 0.12;
    const k = Math.min(1, Math.max(0, (desde - 0.7) / 0.6)), s = 1 - Math.pow(1 - k, 3);
    giros.forEach((e, i) => { e.rotation.z = -(i - (n - 1) / 2) * 0.43 * s * abre + Math.sin(t * 0.9 + i * 0.5) * 0.008; });
  };
  return g;
}

/* ---- rotulador: la punta está en el origen y el cuerpo sube por +y ---- */
export function rotulador() {
  const g = new T.Group();
  const torno = (p, m) => sombra(new T.Mesh(new T.LatheGeometry(p.map(([x, y]) => new T.Vector2(x, y)), 24), m), true, false);
  const tinta = std({ color: TINTA.negro, roughness: 0.35 });
  g.add(torno([[0, 0], [0.018, 0.004], [0.026, 0.05], [0.03, 0.09]], std({ color: '#111', roughness: 0.9 })));
  g.add(torno([[0.03, 0.08], [0.045, 0.09], [0.06, 0.2], [0.082, 0.26], [0.085, 0.3]], tinta));
  g.add(torno([[0.085, 0.3], [0.098, 0.31], [0.1, 0.36], [0.1, 1.28], [0.092, 1.32]], plastico('#f3f4f2', 0.3)));
  const banda = torno([[0.1015, 0.52], [0.1015, 0.98]], tinta); g.add(banda);
  g.add(torno([[0.092, 1.31], [0.088, 1.4], [0.07, 1.44], [0, 1.45]], tinta));
  fundir(g);
  g.userData.color = (c) => tinta.color.lerp(new T.Color(TINTA[c] || c), 0.35);
  return g;
}
