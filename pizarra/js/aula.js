/* El aula: pared de azulejo con la franja verde, suelo de terrazo, mesas
   con ordenadores y la pizarra blanca con su marco. Medidas: 1 unidad ≈ 16 cm. */
import * as T from './three.min.js';
import { COLOR, MESAS } from '../ajustes.js';
import { TACTIL } from './base.js';
import { conSol, rayosDeSol } from './luz.js';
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

/* lo que hay en los monitores: un terminal, y en los de n = 1 también una ventana blanca al lado */
const monitor = (n) => lienzo(512, 290, (x, w, h) => {
  const rnd = azar(40 + n), texto = (x0, y0, ancho, filas, colores) => {
    for (let i = 0; i < filas; i++) for (let a = x0 + (rnd() * 3 | 0) * 12; a < x0 + ancho * (0.35 + rnd() * 0.6);) {
      const l = 8 + rnd() * 34; x.fillStyle = colores[(rnd() * colores.length) | 0]; x.fillRect(a, y0 + i * 11, l, 4); a += l + 7;
    }
  };
  x.fillStyle = '#12323d'; x.fillRect(0, 0, w, h);
  texto(12, 14, n ? 250 : 480, 22, ['#9fc3c4', '#7fb0a8', '#d9e4df', '#c9a95c']);
  if (n) { x.fillStyle = '#eef1f2'; x.fillRect(278, 0, w, h); x.fillStyle = '#c9d2d8'; x.fillRect(278, 0, w, 16); texto(292, 30, 210, 9, ['#7d8890', '#4a545c']); x.fillStyle = '#17323c'; x.fillRect(296, 140, 190, 110); }
  x.fillStyle = '#dfe6ea'; x.fillRect(0, h - 14, w, 14);
  ['#2f6fd6', '#dc3b2e', '#1f9070', '#f2bd1d'].forEach((c, i) => { x.fillStyle = c; x.fillRect(w / 2 - 40 + i * 20, h - 11, 9, 8); });
});

/* hueco: sitio que hay que dejar a la derecha de la pizarra para la tele */
export function crearAula(W, H, hueco = 0, vertical = false) {
  const g = new T.Group(), suelo = -H / 2 - 7.6, alto = 11.5, fondo = -0.32;

  /* pared */
  const pared = new T.Mesh(new T.PlaneGeometry(110, 70), conSol(std({ color: COLOR.pared, roughness: 0.95 })));
  pared.position.set(0, suelo + alto + 35, fondo); pared.receiveShadow = true; g.add(pared);
  const blancos = lienzo(512, 512, azulejos(COLOR.azulejo, '#c9cac3', 4, 5), [110 / 4, alto / 4]);
  const zocalo = new T.Mesh(new T.PlaneGeometry(110, alto), conSol(std({ map: blancos, roughness: 0.16, envMapIntensity: 0.7 })));
  zocalo.position.set(0, suelo + alto / 2, fondo + 0.02); zocalo.receiveShadow = true; g.add(zocalo);
  const verdes = lienzo(512, 128, (x, w, h) => { x.save(); azulejos(COLOR.azulejoVerde, '#a9b0a6', 4, 9)(x, w); x.restore(); }, [110 / 4, 1]);
  const franja = new T.Mesh(new T.PlaneGeometry(110, 1), conSol(std({ map: verdes, roughness: 0.16, envMapIntensity: 0.7 })));
  franja.position.set(0, suelo + 8, fondo + 0.04); franja.receiveShadow = true; g.add(franja);

  /* suelo de terrazo */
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
  }, [22, 15]);
  const piso = new T.Mesh(new T.PlaneGeometry(110, 75).rotateX(-Math.PI / 2), std({ map: terrazo, roughness: 0.28, envMapIntensity: 0.55 }));
  piso.position.set(0, suelo, 75 / 2 + fondo); piso.receiveShadow = true; g.add(piso);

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

  /* pared de las ventanas, a la derecha */
  const vx = W / 2 + hueco + 1.5, ven = new T.Group(); ven.position.set(vx, suelo, 0); g.add(ven);
  const lat = new T.Mesh(new T.PlaneGeometry(75, 70).rotateY(-Math.PI / 2), std({ color: COLOR.pared, roughness: 0.95, emissive: COLOR.pared, emissiveIntensity: 0.3 })); lat.position.set(0, 35, 75 / 2); ven.add(lat);
  /* los mismos azulejos que al frente. Como está a contraluz, brillan un poco por sí solos */
  for (const [mapa, h, y, x] of [[blancos, alto, alto / 2, -0.02], [verdes, 1, 8, -0.04]]) {
    const geo = new T.PlaneGeometry(75, h).rotateY(-Math.PI / 2), uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 75 / 110);
    const o = new T.Mesh(geo, std({ map: mapa, roughness: 0.3, emissive: '#ffffff', emissiveMap: mapa, emissiveIntensity: 0.3 }));
    o.position.set(x, y, 75 / 2); ven.add(o);
  }
  const cielo = new T.MeshBasicMaterial({ color: new T.Color('#f4f8ff').multiplyScalar(1.5) }), al = std({ color: '#d9dbd8', roughness: 0.5, metalness: 0.4 });
  const lama = std({ color: '#a9aca6', roughness: 0.7 });
  /* alturas desde el suelo: el cristal empieza por encima de los monitores, y la persiana, por encima de la pizarra y la tele */
  const v0 = 9.6, corte = 7.6 + H - 1.5, v1 = corte + 5;
  for (let i = 0; i < 3; i++) {
    const z = 6 + i * 13;
    caja(0.1, v1 - v0, 11, cielo, -0.1, (v0 + v1) / 2, z, ven, false);
    for (const y of [v0, corte, v1]) caja(0.35, 0.35, 11.4, al, -0.2, y, z, ven, false);
    for (const zz of [-5.6, -1.9, 1.9, 5.6]) caja(0.35, v1 - v0 + 0.4, 0.35, al, -0.2, (v0 + v1) / 2, z + zz, ven, false);
    for (let y = v1 - 0.4; y > corte + 0.2; y -= 0.5) caja(0.18, 0.42, 11, lama, -0.22, y, z, ven, false);
  }
  ven.add(rayosDeSol({ x: -0.3, cristales: [[0.6, 3.9], [4.3, 7.7], [8.1, 11.4]], y0: v0 + 0.2, y1: corte - 0.2, pared: fondo, laminas: TACTIL ? 1 : 3 }));

  /* mesas con ordenadores: se repiten con instancias para que no pesen */
  const mesas = new T.Group(); g.add(mesas);
  const negro = std({ color: '#17191c', roughness: 0.45 }), frontal = std({ color: '#2b2e32', roughness: 0.6 }), haya = std({ color: COLOR.madera, roughness: 0.42 });
  const tubo = std({ color: '#8f979b', roughness: 0.4, metalness: 0.6 });
  /* las filas van del borde izquierdo de la pizarra a la ventana, con un pasillo en medio */
  const n = MESAS.porFila, izq = -W / 2, puesto = (vx - 2 - izq - MESAS.pasillo) / n;
  const PIEZAS = [                                          // geometría, material, posición dentro del puesto
    [new T.BoxGeometry(puesto, 0.2, 4.2), haya, [0, 4.7, 0]],
    [new T.CylinderGeometry(0.16, 0.16, 4.6, 10), tubo, [0.35 - puesto / 2, 2.3, 1.8]], [new T.CylinderGeometry(0.16, 0.16, 4.6, 10), tubo, [0.35 - puesto / 2, 2.3, -1.8]],
    /* la torre va detrás del monitor, de lado: por la izquierda asoma un poco el frontal, con sus rejillas */
    [new T.BoxGeometry(2.9, 2.45, 1.4), negro, [-0.55, 6.03, -0.6]], [new T.PlaneGeometry(1.15, 2.2).rotateY(-Math.PI / 2), frontal, [-2.01, 6.03, -0.6]],
    ...[0, 1, 2, 3, 4].map((i) => [new T.BoxGeometry(0.03, 0.05, 0.9), negro, [-2.02, 5.25 + i * 0.22, -0.6]]),
    [new T.BoxGeometry(3.9, 2.3, 0.14), negro, [0.6, 6.5, 0.85]],
    [new T.BoxGeometry(0.4, 1.1, 0.16), negro, [0.6, 5.3, 0.7]], [new T.BoxGeometry(1.4, 0.07, 1), negro, [0.6, 4.84, 0.7]],
    [new T.BoxGeometry(2.8, 0.13, 0.85), negro, [0.5, 4.88, 1.58]], [new T.SphereGeometry(0.22, 12, 8).scale(1, 0.55, 1.5), negro, [2.3, 4.86, 1.55]],
    [new T.BoxGeometry(2.3, 0.12, 2.1), haya, [0.35, 2.85, 3.5]], [new T.BoxGeometry(2.2, 1.05, 0.12), haya, [0.35, 5, 4.6]],
    ...[[-0.65, 2.6], [1.35, 2.6], [-0.65, 4.55], [1.35, 4.55]].map(([x, z]) => [new T.CylinderGeometry(0.075, 0.075, z > 4 ? 5.2 : 2.8, 8), tubo, [x, z > 4 ? 2.6 : 1.4, z]]),
  ];
  const { distancia, filas } = vertical ? MESAS.alta : MESAS.ancha, sitios = [];
  const xs = Array.from({ length: n }, (_, i) => izq + puesto * (i + 0.5) + (i < n / 2 ? 0 : MESAS.pasillo));
  for (let f = 0; f < filas; f++) for (const x of xs) sitios.push([x, distancia + f * MESAS.entreFilas]);
  const mtx = new T.Matrix4();
  const repite = (geo, ma, [x, y, z], donde, sombra) => {
    const o = new T.InstancedMesh(geo, ma, donde.length);
    donde.forEach(([sx, sz], i) => o.setMatrixAt(i, mtx.makeTranslation(sx + x, suelo + y, sz + z)));
    o.castShadow = o.receiveShadow = sombra; o.frustumCulled = false; mesas.add(o);
  };
  for (const [geo, ma, lugar] of PIEZAS) repite(geo, ma, lugar, sitios, !TACTIL);
  for (const k of [0, 1]) repite(new T.PlaneGeometry(3.74, 2.12), new T.MeshBasicMaterial({ map: monitor(k), toneMapped: false }), [0.6, 6.52, 0.93], sitios.filter((_, i) => (i * 7) % 3 % 2 === k), false);
  mesas.userData.caja = new T.Box3().setFromObject(mesas);      // para no dibujarlas cuando no se ven
  for (const o of [g, ban, bor, ven]) fundir(o);
  return { grupo: g, mesas, suelo, fondo, bandeja: new T.Vector3(bw * 0.05, -H / 2 - 0.36 + 0.17, 0.1 + 0.42) };   // bandeja: donde se deja el rotulador
}
