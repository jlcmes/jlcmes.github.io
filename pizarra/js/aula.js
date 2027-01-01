/* El aula: pared de azulejo con la franja verde, suelo de terrazo, mesas
   con ordenadores y la pizarra blanca con su marco. Las medidas salen de plano.js, y la luz
   de paredes, suelo y mesas está calculada de antes (_build/luz/hornear.mjs). */
import * as T from './three.min.js';
import { COLOR } from '../ajustes.js';
import { TACTIL } from './base.js';
import { cargarLuz, conSol, crearCielo, horneado, rayosDeSol } from './luz.js';
import { ATLAS, huella, regiones } from './plano.js';
import { ALTO_MESA, PANTALLA, crearPuesto } from './puesto.js';
import { azar } from './tinta.js';
import { cajaRedonda, fundir, plastico, rotulador } from './objetos.js';

const std = (o) => new T.MeshStandardMaterial(o);
function lienzo(w, h, f, rep) {
  const c = document.createElement('canvas');
  const k = TACTIL ? 0.5 : 1;                         // en el móvil, texturas a la mitad: no se nota y pesan la cuarta parte
  c.width = w * k; c.height = h * k;
  const x = c.getContext('2d', { willReadFrequently: true }); x.scale(k, k); f(x, w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace; t.anisotropy = TACTIL ? 2 : 8;
  if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...rep); }
  return t;
}
const caja = (w, h, d, m, x, y, z, padre, sombra = true) => {
  const o = new T.Mesh(new T.BoxGeometry(w, h, d), m);
  o.position.set(x, y, z); o.castShadow = sombra; o.receiveShadow = true; padre.add(o);
  return o;
};

function azulejos(base, junta, n, semilla) {
  return (x, w) => {
    const rnd = azar(semilla), k = w / n;
    x.fillStyle = junta; x.fillRect(0, 0, w, w);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const c = new T.Color(base).offsetHSL(0, 0, (rnd() - 0.5) * 0.025);
      x.fillStyle = '#' + c.getHexString(); x.fillRect(i * k + 1.5, j * k + 1.5, k - 3, k - 3);
      x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(i * k + 2, j * k + 2, k - 4, 1.5);
    }
  };
}

/* lo que hay en los monitores: ocho pantallas en una sola imagen, de cuatro en cuatro */
const PANTALLAS = [4, 2];
const pantallas = () => lienzo(1024, 288, (x, W, H) => {
  const w = W / PANTALLAS[0], h = H / PANTALLAS[1], rnd = azar(40);
  const caja = (c, a, b, l, m) => { x.fillStyle = c; x.fillRect(a, b, l, m); };
  const texto = (a0, b0, ancho, filas, colores, paso = 7, alto = 2.4) => {
    for (let i = 0; i < filas; i++) for (let a = a0 + (rnd() * 3 | 0) * 7; a < a0 + ancho * (0.3 + rnd() * 0.6);) { const l = 5 + rnd() * 17; caja(colores[(rnd() * colores.length) | 0], a, b0 + i * paso, l, alto); a += l + 4; }
  };
  const PINTA = [
    () => { caja('#12252d', 0, 0, w, h); texto(6, 8, w, 11, ['#9fc3c4', '#7fb0a8', '#d9e4df'], 11); },                                // terminal
    () => { caja('#1e2127', 0, 0, w, h); caja('#16181d', 0, 0, 40, h); texto(5, 12, 34, 9, ['#6c7684'], 11); texto(52, 10, w - 70, 17, ['#c586c0', '#9cdcfe', '#ce9178', '#8fae7a', '#d4d4d4']); },   // editor
    () => { caja('#dfe5ea', 0, 0, w, h); caja('#f8f9fa', 0, 0, w, 16); caja('#ffffff', 46, 24, w - 92, h); caja('#3f6fb0', 58, 32, 90, 7); texto(58, 48, w - 110, 11, ['#8a929a'], 8); },         // documento
    () => { caja('#f4f6f5', 0, 0, w, h); caja('#2e7d55', 0, 0, w, 13); for (let i = 0; i < 9; i++) caja('#d3d9d6', i * 30, 13, 1, h); for (let j = 2; j < 14; j++) { caja('#d3d9d6', 0, j * 10, w, 1); for (let i = 0; i < 6; i++) if (rnd() < 0.7) caja('#7d8a84', i * 30 + 5, j * 10 + 4, 8 + rnd() * 14, 2.4); } },   // hoja de cálculo
    () => { caja('#e9eef5', 0, 0, w, h); caja('#ffffff', 0, 12, 52, h); caja('#4c77c9', 0, 0, w, 12); [['#4c97ff', 0], ['#ffab19', 1], ['#59c059', 2], ['#cf63cf', 3], ['#ff8c1a', 4]].forEach(([c, i]) => { caja(c, 7, 22 + i * 21, 34, 11); caja(c, 76 + (i % 2) * 8, 26 + i * 15, 60 + (i * 23) % 40, 13); }); caja('#ffffff', w - 74, 22, 66, 46); },   // bloques
    () => { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#234a7d'); g.addColorStop(1, '#4f9a9a'); x.fillStyle = g; x.fillRect(0, 0, w, h); for (let i = 0; i < 5; i++) caja('rgba(255,255,255,.75)', 9, 10 + i * 23, 11, 11); },   // escritorio
    () => { caja('#f6f3ee', 0, 0, w, h); caja('#12322b', 0, 0, w, 40); texto(20, 14, 150, 2, ['#e7efe9'], 11, 4); for (let i = 0; i < 3; i++) { caja('#dcd6cb', 16 + i * 78, 54, 66, 40); texto(16 + i * 78, 102, 60, 3, ['#9a948a']); } },   // página web
    () => { caja('#0a0c0f', 0, 0, w, h); },                                                                                                      // apagado
  ];
  PINTA.forEach((pinta, i) => {
    x.save(); x.translate((i % PANTALLAS[0]) * w, Math.floor(i / PANTALLAS[0]) * h); x.beginPath(); x.rect(0, 0, w, h); x.clip(); pinta();
    if (i < 7) { caja('rgba(20,24,30,.8)', 0, h - 8, w, 8); ['#2f6fd6', '#dc3b2e', '#1f9070', '#f2bd1d'].forEach((c, k) => caja(c, w / 2 - 20 + k * 10, h - 6, 5, 4)); }
    x.restore();
  });
});
const ORDEN = [1, 2, 0, 5, 4, 7, 6, 1, 3, 0, 2, 5, 4, 1, 7, 2, 6, 0, 3, 5, 1, 4, 2, 7, 0, 6, 1, 3, 5, 2];     // qué pantalla toca en cada puesto

const madera = () => lienzo(512, 256, (x, w, h) => {
  const rnd = azar(19);
  x.fillStyle = COLOR.madera; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) {
    const y = rnd() * h, k = rnd() * 6;
    x.strokeStyle = rnd() < 0.6 ? 'rgba(120,72,32,.10)' : 'rgba(255,226,180,.12)'; x.lineWidth = 0.6 + rnd() * 2.2;
    x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(w * 0.3, y + k, w * 0.7, y - k, w, y); x.stroke();
  }
}, [1, 1]);

/* p: el plano del aula (plano.js) */
export function crearAula(p) {
  const { W, H, suelo, fondo, vx, izquierda: I, largo: L, techo } = p, g = new T.Group(), alto = 11.5, R = regiones(p), [AN, AL] = ATLAS;
  const conLuz = [];                                     // los materiales que usan la imagen de la luz

  /* una superficie plana iluminada por la imagen. o: esquina de arriba a la izquierda; a y b: sus lados; n: hacia dónde
     mira; q: la textura se repite cada tantas unidades. region y [u, v]: en qué parte de la imagen está su luz */
  const blanco = new T.DataTexture(new Uint8Array([188, 188, 188, 255]), 1, 1); blanco.channel = 1; blanco.colorSpace = T.SRGBColorSpace; blanco.needsUpdate = true;
  const plana = (o, a, b, n, mas, region, [u, v], q = 1) => {
    const geo = new T.BufferGeometry(), la = Math.hypot(...a), lb = Math.hypot(...b), r = R[region];
    const e = [[0, 0], [1, 0], [1, 1], [0, 1]];
    geo.setAttribute('position', new T.Float32BufferAttribute(e.flatMap(([s, t]) => o.map((c, i) => c + a[i] * s + b[i] * t)), 3));
    geo.setAttribute('normal', new T.Float32BufferAttribute(e.flatMap(() => n), 3));
    geo.setAttribute('uv', new T.Float32BufferAttribute(e.flatMap(([s, t]) => [(s * la) / q, (-t * lb) / q]), 2));
    geo.setAttribute('uv1', new T.Float32BufferAttribute(e.flatMap(([s, t]) => [(r.x + ((u + la * s) / r.u) * r.w) / AN, (r.y + ((v + lb * t) / r.v) * r.h) / AL]), 2));
    const cara = new T.Vector3(...b).cross(new T.Vector3(...a)).dot(new T.Vector3(...n)) > 0;      // en qué sentido van las esquinas para que se vea por dentro
    geo.setIndex(cara ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]);
    const m = horneado(std({ ...mas, lightMap: blanco, lightMapIntensity: 2 * Math.PI })), o2 = new T.Mesh(geo, m);
    if (m.map) m.map.wrapS = m.map.wrapT = T.RepeatWrapping;
    o2.userData.suelto = true; conLuz.push(m); g.add(o2);
    return o2;
  };

  /* las tres paredes: pintura arriba, azulejo abajo y la franja verde */
  const blancos = lienzo(512, 512, azulejos(COLOR.azulejo, '#c9cac3', 4, 5));
  const verdes = lienzo(512, 128, (x, w) => azulejos(COLOR.azulejoVerde, '#a9b0a6', 4, 9)(x, w));
  const X = vx - I, T0 = suelo + techo, azulejo = { map: blancos, roughness: 0.16, envMapIntensity: 0.55 }, verde = { map: verdes, roughness: 0.16, envMapIntensity: 0.55 };
  const pared = (region, o, a, n) => {
    const ancho = Math.hypot(...a), sube = (y, e) => [o[0] + n[0] * e, y, o[2] + n[2] * e];
    plana(sube(T0, 0), a, [0, -(techo - alto), 0], n, { color: COLOR.pared, roughness: 0.95 }, region, [0, 0]);
    plana(sube(suelo + alto, 0.02), a, [0, -alto, 0], n, azulejo, region, [0, techo - alto], 4);
    const f = plana(sube(suelo + 8.5, 0.04), a, [0, -1, 0], n, verde, region, [0, techo - 8.5]), uv = f.geometry.attributes.uv;
    for (let i = 0; i < 4; i++) uv.setX(i, uv.getX(i) ? ancho / 4 : 0);
  };
  pared('frente', [I, 0, fondo], [X, 0, 0], [0, 0, 1]);
  pared('lateral', [vx, 0, fondo], [0, 0, L], [-1, 0, 0]);
  pared('izquierda', [I, 0, fondo], [0, 0, L], [1, 0, 0]);

  /* suelo de terrazo y techo, con los tubos */
  const terrazo = lienzo(1024, 1024, (x, w) => {
    const rnd = azar(77);
    x.fillStyle = '#cdbfae'; x.fillRect(0, 0, w, w);
    const c = ['#e9e1d4', '#b59c84', '#a08670', '#8d8177', '#d8c9b5', '#75675b', '#f1ece2'];
    for (let i = 0; i < 2600; i++) {
      const a = rnd() * w, b = rnd() * w, r = 2 + rnd() ** 3 * 13;
      x.fillStyle = c[(rnd() * c.length) | 0]; x.beginPath();
      for (let k = 0; k < 6; k++) x.lineTo(a + Math.cos(k + rnd()) * r, b + Math.sin(k + rnd()) * r);
      x.fill();
    }
    x.strokeStyle = 'rgba(80,65,50,.5)'; x.lineWidth = 2; x.strokeRect(0, 0, w, w);
  });
  plana([I, suelo, fondo], [X, 0, 0], [0, 0, L], [0, 1, 0], { map: terrazo, roughness: 0.28, envMapIntensity: 0.5 }, 'suelo', [0, 0], 5);
  plana([I, T0, fondo], [X, 0, 0], [0, 0, L], [0, -1, 0], { color: '#eceae3', roughness: 0.95 }, 'techo', [0, 0]);
  const tubos = new T.MeshBasicMaterial({ color: '#ffffff', toneMapped: false });
  for (const z of [12, 28, 44]) for (const x of [I + 9, (I + vx) / 2, vx - 9]) { const o = new T.Mesh(new T.PlaneGeometry(8, 1.6).rotateX(Math.PI / 2), tubos); o.position.set(x, T0 - 0.05, z); g.add(o); }

  /* pizarra */
  const superficie = lienzo(1024, 1024, (x, w) => {        // restos de lo que se borró ayer
    const rnd = azar(31);
    x.fillStyle = '#f7f8f6'; x.fillRect(0, 0, w, w);
    x.lineCap = 'round';
    for (let i = 0; i < 46; i++) {
      const a = rnd() * w, b = rnd() * w, l = 60 + rnd() * 190, an = (rnd() - 0.5) * 0.7;
      x.strokeStyle = `rgba(${rnd() < 0.5 ? '70,85,110' : '95,95,95'},${0.006 + rnd() * 0.013})`;
      x.lineWidth = 16 + rnd() * 46;
      x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + l / 2, b + l * an + 24, a + l, b + l * an); x.stroke();
    }
  });
  const tabla = new T.Mesh(new T.PlaneGeometry(W, H), conSol(std({ map: superficie, roughness: 0.3, envMapIntensity: 0.32 })));
  tabla.receiveShadow = true; g.add(tabla);
  const mm = std({ color: COLOR.marcoPizarra, roughness: 0.42, metalness: 0.25 }), m = 0.42;
  caja(W + 2 * m, m, 0.42, mm, 0, H / 2 + m / 2, -0.06, g);
  caja(W + 2 * m, m, 0.42, mm, 0, -H / 2 - m / 2, -0.06, g);
  caja(m, H, 0.42, mm, -W / 2 - m / 2, 0, -0.06, g);
  caja(m, H, 0.42, mm, W / 2 + m / 2, 0, -0.06, g);

  /* bandeja con rotuladores y borrador */
  const ban = new T.Group(); ban.position.set(0, -H / 2 - 0.36, 0.1); g.add(ban);
  const alu = std({ color: '#c4c8c8', roughness: 0.35, metalness: 0.8 }), bw = 10.5;
  caja(bw, 0.07, 0.75, alu, 0, 0, 0.38, ban); caja(bw, 0.2, 0.06, alu, 0, 0.07, 0.75, ban);
  ['negro', 'azul', 'rojo', 'verde'].forEach((c, i) => {
    const r = rotulador(); for (let k = 0; k < 40; k++) r.userData.color(c);
    r.rotation.set(0, 0, -Math.PI / 2); r.position.set(-bw * 0.47 + i * 1.05, 0.14, 0.32 + (i % 2) * 0.16); ban.add(r);
  });
  const bor = new T.Group(); bor.position.set(bw * 0.41, 0.05, 0.36); ban.add(bor);
  caja(1.1, 0.16, 0.42, std({ color: '#3b3f45', roughness: 1 }), 0, 0.08, 0, bor);
  const lomo = new T.Mesh(cajaRedonda(1.06, 0.4, 0.2, 0.06), plastico('#1f63b5', 0.4)); lomo.rotation.x = -Math.PI / 2; lomo.position.set(0, 0.16, 0); lomo.castShadow = true; bor.add(lomo);

  /* la ventana, a la derecha: lo de fuera, los marcos y la persiana */
  const ven = new T.Group(); ven.position.set(vx, suelo, 0); g.add(ven);
  const cielo = crearCielo(), al = horneado(std({ color: '#d9dbd8', roughness: 0.5 }), true), lama = horneado(std({ color: '#a3a69f', roughness: 0.8 }), true);
  const { v0, corte, v1, ventanas, cristales } = p.ventana;
  for (const z of ventanas) {
    const c = new T.Mesh(new T.PlaneGeometry(11, v1 - v0).rotateY(-Math.PI / 2), cielo.material); c.position.set(-0.1, (v0 + v1) / 2, z); ven.add(c);
    for (const y of [v0, corte, v1]) caja(0.35, 0.35, 11.4, al, -0.2, y, z, ven, false);
    for (const zz of [-5.6, -1.9, 1.9, 5.6]) caja(0.35, v1 - v0 + 0.4, 0.35, al, -0.2, (v0 + v1) / 2, z + zz, ven, false);
    for (let y = v1 - 0.4; y > corte + 0.2; y -= 0.5) caja(0.18, 0.42, 11, lama, -0.22, y, z, ven, false);
  }
  const rayos = rayosDeSol({ x: -0.3, cristales: cristales.map(([a, b]) => [ventanas[0] + a, ventanas[0] + b]), y0: v0 + 0.2, y1: corte - 0.2, pared: fondo, laminas: TACTIL ? 1 : 3 });
  ven.add(rayos);

  /* mesas con ordenadores. Todo el puesto es una sola malla que se repite; los tableros y las pantallas van aparte */
  const mesas = new T.Group(); g.add(mesas);
  const sitios = p.zs.flatMap((z) => p.xs.map((x) => [x, z])), mtx = new T.Matrix4();
  const repite = (geo, ma, [x, y, z]) => {
    const o = new T.InstancedMesh(geo, ma, sitios.length);
    sitios.forEach(([sx, sz], i) => o.setMatrixAt(i, mtx.makeTranslation(sx + x, suelo + y, sz + z)));
    o.frustumCulled = false; mesas.add(o);
    return o;
  };
  const puesto = crearPuesto(p.puesto), colores = puesto.attributes.color.array.slice();
  const equipos = repite(puesto, horneado(std({ vertexColors: true, roughness: 0.48, envMapIntensity: 0.5 })), [0, 0, 0]);
  const veta = madera(), largo = p.puesto * p.xs.length;
  p.zs.forEach((z, i) => mesas.add(plana([-W / 2, suelo + ALTO_MESA, z - 2.1], [largo, 0, 0], [0, 0, 4.2], [0, 1, 0], { map: veta, roughness: 0.42, envMapIntensity: 0.5 }, 'mesa' + i, [0, 0], 9)));
  const geoP = new T.PlaneGeometry(PANTALLA.w, PANTALLA.h), celdas = sitios.map((_, i) => ORDEN[i % ORDEN.length]);
  geoP.setAttribute('celda', new T.InstancedBufferAttribute(new Float32Array(celdas.flatMap((c) => [c % PANTALLAS[0], PANTALLAS[1] - 1 - Math.floor(c / PANTALLAS[0])])), 2));
  const brillo = new T.MeshBasicMaterial({ map: pantallas(), toneMapped: false });
  brillo.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 celda;').replace('#include <uv_vertex>', `#include <uv_vertex>\nvMapUv = (vMapUv + celda) / vec2(${PANTALLAS.map((n) => n.toFixed(1))});`);
  };
  repite(geoP, brillo, PANTALLA.en);
  mesas.userData.caja = new T.Box3(new T.Vector3(-W / 2, suelo, p.zs[0] - 2.2), new T.Vector3(-W / 2 + largo, suelo + 7.7, p.zs.at(-1) + 5));      // para no dibujarlas cuando no se ven
  for (const o of [g, ban, bor, ven]) fundir(o);

  /* pone la luz de un momento del día. M: su ficha de ajustes.js */
  let puesta = null;
  async function momento(nombre, M) {
    const l = await cargarLuz(p.vertical ? 'alta' : 'ancha', M.luz, huella(p)), tinte = new T.Color(M.tinte), c = new T.Color();
    for (const m of conLuz) { m.lightMap = l ? l.imagen : blanco; m.lightMapIntensity = (l ? l.tope : 1.6) * Math.PI; if (!m.userData.color) m.userData.color = m.color.clone(); m.color.copy(m.userData.color).multiply(tinte); }
    const a = puesto.attributes.color;                   // el color de cada pieza, por la luz que le llega a ese punto
    for (let i = 0; i < a.array.length; i++) a.array[i] = colores[i] * (l ? (l.puesto[i] / 255) ** 2 * 4 : 1);
    a.needsUpdate = true;
    sitios.forEach((_, i) => equipos.setColorAt(i, l ? c.fromArray(l.sitios[i]).multiply(tinte) : c.setScalar(0.8)));
    equipos.instanceColor.needsUpdate = true;
    cielo.pon(nombre); rayos.pon(M.rayos); brillo.color.setScalar(M.pantallas); tubos.color.setScalar(nombre === 'noche' ? 0.07 : 1);
    if (puesta && puesta !== l?.imagen) puesta.dispose();
    puesta = l?.imagen;
  }
  return { grupo: g, mesas, suelo, fondo, momento };
}
