/* Los robots en 3D. Cuatro son los mismos de la clase y de BreakABot, y uno es nuevo.
   Cada robot se junta en pocas piezas (cuerpo, ruedas y patas) con el color en los vértices,
   para que ocho robots a la vez vayan fluidos en un móvil. */
import * as T from '../../pizarra/js/three.min.js';
import { cajaRedonda, plastico } from '../../pizarra/js/objetos.js';
import { crearRobot } from '../../pizarra/js/robot.js';
import { MODELOS } from '../../pizarra/js/visitas.js';

function microbit() {
  const g = new T.Group(), pon = (geo, m, x = 0, y = 0, z = 0, padre = g) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); padre.add(o); return o; };
  const negro = plastico('#1b1d20', 0.5), azul = plastico('#1d8fc4', 0.35), blanco = plastico('#f3f4f2', 0.4), oro = plastico('#d9a93a', 0.3);
  pon(cajaRedonda(0.4, 0.24, 0.024, 0.05, 0.004), azul, 0, 0, 0.07);
  pon(cajaRedonda(0.14, 0.15, 0.05, 0.012, 0.004), blanco, -0.09, 0, 0.096);
  for (const s of [-1, 1]) { pon(new T.CylinderGeometry(0.022, 0.022, 0.02, 14).rotateX(Math.PI / 2), plastico('#ff5a4a', 0.4), 0.15, s * 0.09, 0.1); pon(new T.BoxGeometry(0.06, 0.03, 0.03), negro, 0.19, s * 0.05, 0.05); }
  pon(new T.SphereGeometry(0.028, 12, 10), blanco, 0.14, 0, 0.03);
  /* la placa, de pie, con su corazón de luces */
  const p = new T.Group(); p.name = 'placa'; p.position.set(0.02, 0, 0.215); p.rotation.y = -0.22; g.add(p);
  pon(new T.BoxGeometry(0.014, 0.25, 0.2), negro, 0, 0, 0, p); pon(new T.BoxGeometry(0.03, 0.26, 0.035), negro, 0, 0, -0.105, p);
  for (let i = 0; i < 5; i++) pon(new T.BoxGeometry(0.017, 0.03, 0.03), oro, 0, (i - 2) * 0.05, -0.08, p);
  ['01010', '11111', '11111', '01110', '00100'].forEach((f, j) => [...f].forEach((v, i) => { if (v === '1') for (const s of [-1, 1]) pon(new T.BoxGeometry(0.004, 0.013, 0.02), plastico('#ff3b2a', 0.3), s * 0.009, (i - 2) * 0.026, 0.055 - j * 0.026, p); }));
  for (const s of [-1, 1]) pon(new T.BoxGeometry(0.02, 0.026, 0.026), plastico('#d9dcdb', 0.4), 0, s * 0.098, 0, p);
  /* ultrasonido delante */
  pon(new T.BoxGeometry(0.02, 0.19, 0.08), plastico('#20639f', 0.4), 0.19, 0, 0.13);
  for (const s of [-1, 1]) { pon(new T.CylinderGeometry(0.036, 0.036, 0.05, 18).rotateZ(Math.PI / 2), plastico('#c6cacc', 0.35), 0.22, s * 0.05, 0.13); pon(new T.CylinderGeometry(0.026, 0.026, 0.054, 18).rotateZ(Math.PI / 2), plastico('#0d0e10', 0.3), 0.221, s * 0.05, 0.13); }
  for (const s of [-1, 1]) {
    const r = new T.Group(); r.name = 'rueda'; r.position.set(-0.06, s * 0.15, 0.09); g.add(r);
    pon(new T.CylinderGeometry(0.09, 0.09, 0.035, 26), negro, 0, 0, 0, r); pon(new T.CylinderGeometry(0.064, 0.064, 0.04, 26), plastico('#f2bd1d', 0.4), 0, 0, 0, r);
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; pon(new T.CylinderGeometry(0.013, 0.013, 0.044, 10), negro, Math.cos(a) * 0.038, 0, Math.sin(a) * 0.038, r); }
  }
  return g;
}
function r841() {
  const R = crearRobot(), g = R.grupo; R.partes.cabeza.name = 'ojos'; R.partes.antena.name = 'placa'; g.updateMatrixWorld(true);
  g.children[0].children.forEach((o) => { if (o.isGroup && Math.abs(Math.abs(o.position.y) - 0.235) < 1e-3) o.name = 'rueda'; });
  return g;
}
/* talla: para que todos midan lo que dice la física. */
const FABRICA = {
  coche: { haz: () => MODELOS.siguelineas().g, talla: 2.3, radio: 0.065 },
  mbot: { haz: () => MODELOS.dosruedas().g, talla: 2.45, radio: 0.09 },
  micro: { haz: microbit, talla: 2.4, radio: 0.09 },
  r841: { haz: r841, talla: 1.32, radio: 0.105 },
  arana: { haz: () => MODELOS.bicho().g, talla: 2.4, radio: 0.09 },
};
const SUELTAS = ['rueda', 'pata'], TROZOS = [...SUELTAS, 'placa', 'ojos'];      // lo que se mueve al andar, y en lo que se rompe
const hechos = {}, pinta = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.42 });
function piezas(tipo, nombres = SUELTAS) {
  const clave = tipo + nombres.length; if (hechos[clave]) return hechos[clave];
  const f = FABRICA[tipo], raiz = new T.Group(); raiz.add(f.haz()); raiz.updateMatrixWorld(true);
  const partes = [], luces = [], cuerpo = { que: 'cuerpo', mallas: [], inv: new T.Matrix4(), x: 0, y: 0, z: 0, a: 0 }; partes.push(cuerpo);
  const mira = (o, en) => {
    if (nombres.includes(o.name)) { const v = new T.Vector3().setFromMatrixPosition(o.matrixWorld); en = { que: o.name, mallas: [], inv: o.matrixWorld.clone().invert(), x: v.x, y: v.y, z: v.z, a: o.rotation.z, par: o.userData.par || 0 }; partes.push(en); }
    if (o.isMesh && !o.material.isShaderMaterial) { if (o.material.isMeshBasicMaterial) luces.push(new T.Vector3().setFromMatrixPosition(o.matrixWorld)); else en.mallas.push(o); }
    for (const h of o.children) mira(h, en);
  };
  mira(raiz, cuerpo);
  for (const g of partes) {
    const P = [], N = [], C = [], m = new T.Matrix4();
    for (const o of g.mallas) {
      const q = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(m.multiplyMatrices(g.inv, o.matrixWorld)), c = o.material.color;
      for (const v of q.attributes.position.array) P.push(v); for (const v of q.attributes.normal.array) N.push(v);
      for (let i = 0; i < q.attributes.position.count; i++) C.push(c.r, c.g, c.b);
    }
    g.geo = new T.BufferGeometry(); for (const [k, v] of [['position', P], ['normal', N], ['color', C]]) g.geo.setAttribute(k, new T.BufferAttribute(new Float32Array(v), 3));
    delete g.mallas;
  }
  return (hechos[clave] = { partes, luces, ...f });
}

/* el robot desmontado, como en BreakABot: cada trozo con su sitio */
export function trozos(tipo) {
  const d = piezas(tipo, TROZOS);
  return d.partes.map((p) => { const o = new T.Mesh(p.geo, pinta); o.castShadow = o.receiveShadow = true; o.scale.setScalar(d.talla); return { o, que: p.que, x: p.x * d.talla, y: p.y * d.talla, z: p.z * d.talla, a: p.a, talla: d.talla }; });
}

const LED = ['#40464a', '#ff3b2a', '#3dff7e', '#3f8bff', '#ffd23a', '#c56bff', '#ffffff', '#40464a'];
const esfera = new T.SphereGeometry(0.02, 10, 8);
export function robot3D(tipo) {
  const d = piezas(tipo), g = new T.Group(), k = new T.Group(); k.scale.setScalar(d.talla); g.add(k);
  const mov = d.partes.map((p) => { const o = new T.Mesh(p.geo, pinta); o.castShadow = o.receiveShadow = true; o.position.set(p.x, p.y, p.z); o.rotation.z = p.a; k.add(o); return { o, p }; });
  const mat = new T.MeshBasicMaterial({ color: LED[0] }); for (const v of d.luces) { const o = new T.Mesh(esfera, mat); o.position.copy(v); o.scale.setScalar(1.25); k.add(o); }
  let u = 0, paso = 0;
  return {
    grupo: g, tipo,
    mueve(avance, giro, led, t) {
      u += avance / d.talla; paso += (Math.abs(avance) / d.talla + Math.abs(giro) * 0.12) * 34;
      for (const { o, p } of mov) {
        if (p.que === 'rueda') o.rotation.y = u / d.radio;
        if (p.que === 'pata') { o.rotation.z = p.a + Math.sin(paso + p.par) * 0.3 * Math.sign(Math.cos(p.a)); o.position.z = p.z + Math.max(0, Math.cos(paso + p.par)) * 0.02; }
      }
      mat.color.set(led ? LED[led] : t % 1.6 < 0.2 ? '#7dff9a' : LED[0]);
    },
    quita() { mat.dispose(); },
  };
}
