/* Dibuja la partida encima de la pizarra de la clase: su robot 841, los robots pequeños
   con sus piezas y la tinta de rotulador. La cámara, la luz y el aula las pone la clase. */
import * as T from '../../pizarra/js/three.min.js';
import { TINTA } from '../../pizarra/ajustes.js';
import { conSol } from '../../pizarra/js/luz.js';
import { iman, plastico } from '../../pizarra/js/objetos.js';
import { crearTinta, escribir, rodeo } from '../../pizarra/js/tinta.js';
import { MODELOS } from '../../pizarra/js/visitas.js';
import { DISPARO, FONDO, LANZADAS } from '../ajustes.js';

const lim = (v, a, b) => Math.min(b, Math.max(a, v)), suave = (k) => { k = lim(k, 0, 1); return k * k * (3 - 2 * k); };
const MODELO = { dosruedas: 'dosruedas', lanzador: 'dosruedas', siguelineas: 'siguelineas', bicho: 'bicho', jefe: 'bicho' };
const TALLA = { dosruedas: 1.5, lanzador: 1.6, siguelineas: 1.5, bicho: 1.62, jefe: 4 };
const TODOS = 44;                                                       // robots de un tipo a la vez, entre enteros y desmontados

/* ---- los modelos, por piezas ----
   Cada robot de la clase se separa en cuerpo, ruedas, patas, placa y ojos. Todas las piezas
   iguales se dibujan de una vez, así que da igual que haya tres robots o veinte desmontados */
function porPiezas(tipo) {
  const b = MODELOS[tipo](), raiz = new T.Group(); raiz.add(b.g); raiz.updateMatrixWorld(true);
  const NOMBRES = ['rueda', 'pata', 'placa', 'ojos'], grupos = { cuerpo: { mallas: [], sitios: [{ x: 0, y: 0, z: 0, a: 0 }], inv: new T.Matrix4() } }, luces = [];
  const mira = (o, dentro) => {
    if (o.isMesh && o.userData.suelto) { const q = new T.Vector3().setFromMatrixPosition(o.matrixWorld); luces.push([q.x, q.y, q.z]); return; }
    if (NOMBRES.includes(o.name)) {
      const q = new T.Vector3().setFromMatrixPosition(o.matrixWorld), sitio = { x: q.x, y: q.y, z: q.z, a: o.rotation.z, par: o.userData.par || 0 };
      if (grupos[o.name]) { grupos[o.name].sitios.push(sitio); return; }
      dentro = grupos[o.name] = { mallas: [], sitios: [sitio], inv: o.matrixWorld.clone().invert() };
    }
    if (o.isMesh) dentro.mallas.push(o);
    for (const h of o.children) mira(h, dentro);
  };
  mira(b.g, grupos.cuerpo);
  for (const g of Object.values(grupos)) {                              // una sola malla por pieza, con el color en cada vértice
    const P = [], N = [], C = [], m = new T.Matrix4();
    for (const o of g.mallas) {
      const q = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(m.multiplyMatrices(g.inv, o.matrixWorld)), c = o.material.color;
      P.push(...q.attributes.position.array); N.push(...q.attributes.normal.array);
      for (let i = 0; i < q.attributes.position.count; i++) C.push(c.r, c.g, c.b);
    }
    g.geo = new T.BufferGeometry();
    g.geo.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.geo.setAttribute('normal', new T.BufferAttribute(new Float32Array(N), 3)); g.geo.setAttribute('color', new T.BufferAttribute(new Float32Array(C), 3));
  }
  return { grupos, luces };
}

/* ---- trazos que cambian: la línea verde y las ondas ---- */
const QUAD = new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]);
function mallaViva(n, campos, vert, frag, uniforms) {
  const g = new T.InstancedBufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(QUAD, 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const at = {};
  for (const [k, t] of Object.entries(campos)) { at[k] = new T.InstancedBufferAttribute(new Float32Array(n * t), t).setUsage(T.DynamicDrawUsage); g.setAttribute(k, at[k]); }
  g.instanceCount = n;
  const m = new T.Mesh(g, new T.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms, transparent: true, depthWrite: false, toneMapped: false }));
  m.frustumCulled = false;
  return { m, at };
}
const RUIDO = `float az(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float ru(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(az(i), az(i + vec2(1, 0)), f.x), mix(az(i + vec2(0, 1)), az(i + vec2(1, 1)), f.x), f.y); }`;

export function crearEscena(quieto) {
  /* todo lo del juego va en este grupo, justo encima de lo escrito, que al jugar se queda plano */
  const escena = new T.Group(), TAM = 1.32, ALTO = 0.06; escena.position.z = ALTO; escena.visible = false;
  let robot = null, W = 26, H = 15, tam0 = 1;
  /* un velo blanco aclara lo escrito para que se distinga lo que se mueve */
  const velo = new T.Mesh(new T.PlaneGeometry(1, 1), conSol(new T.MeshStandardMaterial({ color: '#f6f7f5', roughness: 0.35, envMapIntensity: 0.32, transparent: true, opacity: 0, depthWrite: false })));
  velo.position.z = -0.004; velo.renderOrder = 3; velo.receiveShadow = true; escena.add(velo);

  /* línea verde: cada tramo se afina con el tiempo hasta borrarse */
  const NL = 220, linea = mallaViva(NL, { iA: 2, iB: 2, iT: 1 }, `
    attribute vec2 iA, iB; attribute float iT; uniform float uT; varying vec2 vP, vB, vM; varying float vR;
    void main() {
      float e = (uT - iT) / 8.5, r = .05 * (1. - smoothstep(.55, 1., e));
      if (iT <= 0. || e > 1.) { gl_Position = vec4(2., 2., 2., 1.); return; }
      vec2 d = iB - iA; float L = length(d); vec2 u = L > 1e-5 ? d / L : vec2(1., 0.), n = vec2(-u.y, u.x); float q = r * 1.6 + .02;
      vec2 p = (position.x > 0. ? iB + u * q : iA - u * q) + n * q * position.y;
      vP = p - iA; vB = d; vM = p; vR = r;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 0., 1.);
    }`, `varying vec2 vP, vB, vM; varying float vR; uniform vec3 uC; ${RUIDO}
    void main() {
      float h = clamp(dot(vP, vB) / max(dot(vB, vB), 1e-9), 0., 1.), d = length(vP - vB * h), aa = fwidth(d), r = vR * (.92 + .16 * ru(vM * 26.));
      float a = 1. - smoothstep(r - aa, r + aa, d); if (a < .01) discard;
      gl_FragColor = vec4(uC * (.9 + .35 * ru(vM * 14.)), a * .95);
      #include <colorspace_fragment>
    }`, { uT: { value: 0 }, uC: { value: new T.Color(TINTA.verde) } });
  linea.m.position.z = 0.006; linea.m.renderOrder = 4; escena.add(linea.m);
  let il = 0, ultimo = null;

  /* ondas: tres arcos a rotulador que se abren al avanzar */
  const NO = 48, ondas = mallaViva(NO, { iO: 2, iA: 1, iR: 1, iC: 3 }, `
    attribute vec2 iO; attribute float iA, iR; attribute vec3 iC; uniform float uAbre; varying vec2 vP; varying float vR, vA; varying vec3 vC;
    void main() {
      if (iR <= 0.) { gl_Position = vec4(2., 2., 2., 1.); return; }
      float ab = min(uAbre, 3.2), lado = ab > 1.5 ? iR + .1 : iR * sin(ab) + .12, x0 = ab > 1.5 ? -iR - .1 : max(0., iR * cos(ab) - .75), x1 = iR + .1;
      vec2 q = vec2(position.x > 0. ? x1 : x0, position.y * lado); vP = q; vR = iR; vA = iA; vC = iC;
      float c = cos(iA), s = sin(iA);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(iO + vec2(q.x * c - q.y * s, q.x * s + q.y * c), 0., 1.);
    }`, `varying vec2 vP; varying float vR, vA; varying vec3 vC; uniform float uAbre, uLejos; ${RUIDO}
    void main() {
      float r = length(vP), an = abs(atan(vP.y, vP.x)), a = 0., aa = fwidth(r);
      float fin = 1. - smoothstep(.72, 1., vR / uLejos);
      for (int i = 0; i < 3; i++) {
        float ri = vR - float(i) * .23, g = (.055 - float(i) * .012) * (.85 + .3 * ru(vP * 9. + vA * 7.)) * (.35 + .65 * fin), ab = uAbre * (1. - float(i) * .16);
        if (ri < .12) continue;
        float corte = 1. - smoothstep(ab - .03, ab + .01, an);
        a = max(a, (1. - smoothstep(g - aa, g + aa, abs(r - ri))) * corte * (1. - float(i) * .18));
      }
      if (a < .01) discard;
      gl_FragColor = vec4(vC, a * .95);
      #include <colorspace_fragment>
    }`, { uAbre: { value: DISPARO.abre }, uLejos: { value: DISPARO.alcance } });
  ondas.m.position.z = 0.32; ondas.m.renderOrder = 8; escena.add(ondas.m);
  const azul = new T.Color(TINTA.azul), rojo = new T.Color(TINTA.rojo);

  /* anillos: la energía del 841 a su alrededor, la de los robots tocados y el aviso de las mejoras */
  const NA = 64, anillos = mallaViva(NA, { iP: 3, iD: 3, iC: 3 }, `
    attribute vec3 iP, iD, iC; varying vec2 vP; varying vec3 vD, vC;
    void main() {
      if (iD.x <= 0.) { gl_Position = vec4(2., 2., 2., 1.); return; }
      vP = position.xy * (iD.x + iD.y * 2.); vD = iD; vC = iC;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(iP + vec3(vP, 0.), 1.);
    }`, `varying vec2 vP; varying vec3 vD, vC; ${RUIDO}
    void main() {
      float r = length(vP), aa = fwidth(r), an = 1. - (atan(-vP.x, -vP.y) / 6.28318 + .5), g = vD.y * (.93 + .14 * ru(vP * 13.));
      float a = 1. - smoothstep(g - aa, g + aa, abs(r - vD.x)); if (a < .01) discard;
      float lleno = 1. - smoothstep(vD.z - .004, vD.z + .004, an);
      gl_FragColor = vec4(mix(vec3(.62, .64, .63), vC, lleno), a * mix(.4, .96, lleno));
      #include <colorspace_fragment>
    }`, {});
  anillos.m.renderOrder = 9; escena.add(anillos.m);
  let na = 0; const c1 = new T.Color();
  const anillo = (x, y, z, radio, grosor, valor, color) => { if (na >= NA) return; c1.set(color); anillos.at.iP.setXYZ(na, x, y, z); anillos.at.iD.setXYZ(na, radio, grosor, valor); anillos.at.iC.setXYZ(na, c1.r, c1.g, c1.b); na++; };

  /* piezas repetidas */
  const pinta = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.42 }), mallas = {}, modelos = {};
  for (const tipo of ['dosruedas', 'siguelineas', 'bicho']) {
    modelos[tipo] = porPiezas(tipo);
    for (const [parte, g] of Object.entries(modelos[tipo].grupos)) {
      const m = new T.InstancedMesh(g.geo, pinta, TODOS * g.sitios.length + (parte === 'rueda' ? 60 : 4));
      m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.count = 0; m.setColorAt(0, c1.set('#fff')); m.instanceColor.setUsage(T.DynamicDrawUsage); escena.add(m);
      mallas[tipo + parte] = m;
    }
  }
  const leds = new T.InstancedMesh(new T.SphereGeometry(0.02, 8, 6), new T.MeshBasicMaterial(), TODOS * 3); leds.frustumCulled = false; leds.count = 0; leds.setColorAt(0, c1.set('#fff')); escena.add(leds);
  const mt = new T.Matrix4(), m1 = new T.Matrix4(), m2 = new T.Matrix4(), qt = new T.Quaternion(), eu = new T.Euler(), v3 = new T.Vector3(), v4 = new T.Vector3(), BLANCO = new T.Color(1, 1, 1), TOCADO = new T.Color(2.1, 0.95, 0.85), TINTE = { lanzador: new T.Color(1.5, 0.62, 0.3) };      // el que lanza piezas es naranja
  const suma = (m, mat, color) => { if (m.count >= m.instanceMatrix.count) return; m.setMatrixAt(m.count, mat); m.setColorAt(m.count, color); m.count++; };

  /* un robot entero: x, y, z, rumbo, tamaño, lo andado (u) y el paso de las patas */
  function pintaRobot(tipo, x, y, z, a, tam, achata, u, paso, color, encendido) {
    const { grupos, luces } = modelos[tipo];
    m1.compose(v3.set(x, y, z), qt.setFromEuler(eu.set(0, 0, a)), v4.set(tam, tam, tam * achata));
    for (const [parte, g] of Object.entries(grupos)) for (const q of g.sitios) {
      if (parte === 'cuerpo') { suma(mallas[tipo + parte], m1, color); continue; }
      let gz = q.a, gy = 0, dz = 0;
      if (parte === 'rueda') gy = u / 0.09;
      if (parte === 'pata') { gz += Math.sin(paso + q.par) * 0.3 * Math.sign(Math.cos(q.a)); dz = Math.max(0, Math.cos(paso + q.par)) * 0.02; }
      m2.compose(v3.set(q.x, q.y, q.z + dz), qt.setFromEuler(eu.set(0, gy, gz)), v4.set(1, 1, 1));
      suma(mallas[tipo + parte], mt.multiplyMatrices(m1, m2), color);
    }
    for (const [lx, ly, lz] of luces) { m2.makeTranslation(lx, ly, lz); suma(leds, mt.multiplyMatrices(m1, m2), encendido); }
  }
  /* una pieza suelta: salta, da vueltas y se queda tumbada */
  const TUMBADA = { cuerpo: [0, 0, 0], rueda: [Math.PI / 2, 0, 0.026], placa: [0, 0, 0.012], ojos: [0, -Math.PI / 2, 0.02], pata: [0, 0, 0.05] };
  function pintaPieza(q, queda) {
    const tipo = MODELO[q.tipo], tam = TALLA[q.tipo] * q.talla * queda, [rx, ry, rz] = TUMBADA[q.parte], k = suave(q.t / 0.55), aire = Math.sin(lim(q.t / 0.5, 0, 1) * Math.PI) * (q.parte === 'cuerpo' ? 0.5 : 1.1), cae = q.cae === -2;
    q.vueltas = (q.vueltas || 0) + (cae ? 0.12 : 0);
    eu.set(rx + (1 - k) * 5 * (q.id % 2 ? 1 : -1) + q.vueltas, ry + (1 - k) * 3 + (q.parte === 'cuerpo' ? ((q.id % 5) - 2) * 0.05 * k : 0), q.a, 'ZYX');
    mt.compose(v3.set(q.x, q.y, 0.014 + rz * tam + aire + (q.id % 7) * 0.006 + (cae ? 0.75 : 0)), qt.setFromEuler(eu), v4.set(tam, tam, tam)); eu.order = 'XYZ';
    suma(mallas[tipo + q.parte], mt, TINTE[q.tipo] && q.parte === 'cuerpo' ? TINTE[q.tipo] : BLANCO);
  }
  /* una rueda lanzada: vuela girando, con un cerco rojo debajo para verla venir */
  function pintaTiro(q, t, queda) {
    const tam = TALLA[q.tipo] * q.talla * 1.25 * queda;
    mt.compose(v3.set(q.x, q.y, 0.34), qt.setFromEuler(eu.set(Math.PI / 2 + Math.sin(t * 9 + q.id) * 0.5, t * 14, 0)), v4.set(tam, tam, tam));
    suma(mallas[MODELO[q.tipo] + 'rueda'], mt, BLANCO); anillo(q.x, q.y, 0.03, 0.3, 0.05, 1, TINTA.rojo);
  }

  /* mejoras: una pila, una rueda y un sensor, sobre un imán de su color */
  const MEJORA = { energia: { color: '#1f9070', tinta: 'verde' }, rapidez: { color: '#2f6fd6', tinta: 'azul' }, potencia: { color: '#dc3b2e', tinta: 'rojo' } }, enMesa = new Map();
  function premio(que) {
    const g = new T.Group(), base = iman(MEJORA[que].color, 0.42); base.scale.z = 0.16; g.add(base);
    const pon = (geo, m, x, y, z) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
    if (que === 'energia') {
      const h = (r, l, c, x) => pon(new T.CylinderGeometry(r, r, l, 20).rotateZ(Math.PI / 2), plastico(c, 0.35), x, 0, 0.24);
      h(0.13, 0.32, '#22252a', -0.06); h(0.131, 0.12, '#f2bd1d', 0.16); h(0.05, 0.06, '#d5d8da', 0.25);
      pon(new T.BoxGeometry(0.16, 0.045, 0.02), plastico('#7dff9a', 0.5), -0.07, 0, 0.37); pon(new T.BoxGeometry(0.045, 0.16, 0.02), plastico('#7dff9a', 0.5), -0.07, 0, 0.37);
    } else {
      const o = pon(que === 'rapidez' ? modelos.siguelineas.grupos.rueda.geo : modelos.dosruedas.grupos.ojos.geo, pinta, 0, 0, 0.2);
      if (que === 'rapidez') { o.scale.setScalar(3.9); o.rotation.x = Math.PI / 2; } else { o.scale.setScalar(2.5); o.rotation.y = -Math.PI / 2; }
    }
    g.visible = false; escena.add(g); return g;
  }
  const premios = Object.fromEntries(Object.keys(MEJORA).map((k) => [k, Array.from({ length: k === 'energia' ? 12 : 5 }, () => premio(k))]));

  /* rótulos escritos en la pizarra, que luego se borran deshaciendo el trazo */
  const rotulos = [];
  function rotula(texto, { x = 0, y = 0, tam = 1, ancho = 0, color = 'negro', escribe = 0.4, dura = 0.9, borra = 0.3, z = 0.008, giro = 0 }) {
    const t = escribir(texto, { x: 0, y: 0, tam, ancho, color, centro: true, grosor: 1.15 }), g = new T.Group();
    for (const q of t.trazos) for (let i = 1; i < q.p.length; i += 2) q.p[i] += t.h / 2;
    /* con un borde blanco, para que se lea encima de lo que haya en la pizarra */
    const m = [t.trazos.map((q) => ({ ...q, r: q.r * 2.7, color: 'blanco' })), t.trazos].map((trazos) => crearTinta([{ trazos, ini: 0, dur: escribe }]));
    m.forEach((x, i) => { x.renderOrder = (z > 0.1 ? 10 : 5) + i; g.add(x); }); g.position.set(x, y, z); g.rotation.z = giro; escena.add(g);
    const r = { g, m, t: 0, escribe, dura, borra }; rotulos.push(r); return r;
  }
  function marca(x, y, r) {                                             // redondel donde va a caer un robot
    const m = crearTinta([{ trazos: rodeo(0, 0, r * 2.6, r * 2.6, 'rojo', 0.03), ini: 0, dur: 0.3 }]), g = new T.Group();
    m.renderOrder = 4; g.add(m); g.position.set(x, y, 0.007); escena.add(g); rotulos.push({ g, m: [m], t: 0, escribe: 0.3, dura: 0.55, borra: 0.2 });
  }

  const visto = new WeakMap(), ve = (e) => { let r = visto.get(e); if (!r) visto.set(e, r = { u: Math.random() * 9, paso: Math.random() * 6, pega: 0 }); return r; };

  const s = { grupo: escena, tiempo: 0, temblor: 0, foco: new T.Vector3(), vista: { w: 10, h: 10 }, sombra: 12, pose: { x: 0, y: 0, d: 20, yaw: 0, pit: -0.4 }, rotula };
  let u = 0, girando = 0, luces = 0, energiaV = 1;

  /* fov: el de la cámara de la clase. Se ven al menos 9,2 de ancho y 10,4 de alto */
  s.medida = (ancho, alto, fov) => {
    const tan = Math.tan((fov * Math.PI) / 360), asp = ancho / alto, d = Math.max(10.4 / (2 * tan), 9.2 / (2 * tan * asp));
    s.pose.d = d; s.vista = { w: 2 * tan * d * asp, h: 2 * tan * d }; s.sombra = Math.min(17, Math.max(s.vista.w, s.vista.h) * 0.62);
  };
  /* antes de cada partida: el robot de la clase y el tamaño de la pizarra */
  s.prepara = (o) => { robot = o.robot; W = o.W; H = o.H; tam0 = robot.grupo.scale.x; velo.scale.set(W, H, 1); escena.visible = true; u = 0; };
  /* al volver a la clase, todo queda como estaba */
  s.recoge = () => {
    s.vacia(); escena.visible = false;
    for (const r of rotulos.splice(0)) quita(r);
    const { cuello, cuerpo } = robot.partes;
    cuello.scale.setScalar(1); cuerpo.rotation.z = 0; girando = luces = s.temblor = 0; robot.grupo.visible = true; robot.grupo.scale.setScalar(tam0);
  };
  const quita = (r) => { escena.remove(r.g); for (const m of r.m) { m.geometry.dispose(); m.material.dispose(); } };
  /* hacia dónde mira la cámara: sigue al 841 sin salirse mucho de la pizarra */
  const centra = (j) => {
    const mx = Math.max(0, W / 2 + 0.9 - s.vista.w / 2), my = Math.max(0, H / 2 + 1.4 - s.vista.h / 2);
    return [lim(j.x + (j.vx || 0) * 0.22, -mx, mx), lim(j.y + (j.vy || 0) * 0.16, -my, my)];
  };
  s.enfoca = (j) => { [s.foco.x, s.foco.y] = centra(j); };

  s.vacia = () => {
    for (const [, q] of enMesa) q.g.visible = false;
    enMesa.clear(); linea.at.iT.array.fill(0); linea.at.iT.needsUpdate = true; ultimo = null;
    for (const r of rotulos) if (r.t < r.escribe + r.dura) r.t = r.escribe + r.dura;
  };

  /* lo que ha pasado en las reglas, en dibujo */
  s.sucesos = (lista, textos) => {
    for (const q of lista) {
      if (q.que === 'traza') {
        if (ultimo && Math.hypot(q.x - ultimo[0], q.y - ultimo[1]) < 1.2) { linea.at.iA.setXY(il, ...ultimo); linea.at.iB.setXY(il, q.x, q.y); linea.at.iT.setX(il, s.tiempo); il = (il + 1) % NL; for (const k of ['iA', 'iB', 'iT']) linea.at[k].needsUpdate = true; }
        ultimo = [q.x, q.y];
      } else if (q.que === 'aparece') marca(q.e.x, q.e.y, q.e.c.radio);
      else if (q.que === 'toca') ve(q.e).pega = 1;
      else if (q.que === 'dispara') luces = 1;
      else if (q.que === 'desmonta') {
        const gordo = q.e.tipo === 'jefe';
        rotula(textos.rompe[(Math.random() * textos.rompe.length) | 0], { x: q.e.x, y: q.e.y + 0.9 * q.e.talla, tam: gordo ? 1.7 : 0.66, color: ['rojo', 'azul', 'negro'][(Math.random() * 3) | 0], escribe: 0.13, dura: gordo ? 1.2 : 0.5, borra: 0.22, z: 0.6, giro: (Math.random() - 0.5) * 0.4 });
        if (gordo) s.temblor = 1;
      } else if (q.que === 'desvia') rotula(textos.rompe[(Math.random() * textos.rompe.length) | 0], { x: q.t.x, y: q.t.y + 0.5, tam: 0.5, color: 'negro', escribe: 0.1, dura: 0.35, borra: 0.18, z: 0.6 });
      else if (q.que === 'golpe') { s.temblor = 0.75; girando = 1; }
      else if (q.que === 'aterriza' && q.e.tipo === 'jefe') s.temblor = Math.max(s.temblor, 0.5);
      else if (q.que === 'mejora') { const g = premios[q.c.que].find((x) => !x.visible); if (g) { g.visible = true; enMesa.set(q.c.id, { g, c: q.c, t: 0 }); } }
      else if (q.que === 'coge') rotula(textos.mejoras[q.c.que], { x: q.c.x, y: q.c.y + 1.3, tam: 0.75, color: MEJORA[q.c.que].tinta, escribe: 0.18, dura: 0.8, z: 0.9 });
    }
  };

  /* p: partida. k: 0 en la clase, 1 ya jugando. activo: false mientras se vuelve a la clase */
  s.dibuja = (dt, p, k, activo) => {
    s.tiempo += dt; const t = s.tiempo, j = p.j, queda = activo ? 1 : k;
    velo.material.opacity = FONDO.velo * k;
    robot.grupo.scale.setScalar(tam0 + (TAM - tam0) * k);
    /* el 841 */
    if (activo) {
      u += j.avance || 0;
      robot.grupo.position.set(j.x, j.y, 0.012 + ALTO * k); robot.grupo.rotation.z = j.a; robot.derecho(j.a);
      robot.mover(u / TAM, t, Math.max(dt, 0.001), 0);
      const { cuello, cabeza, cuerpo } = robot.partes;
      cuello.rotation.z = j.cabeza - j.a; cabeza.rotation.y = 0;
      luces = Math.max(0, luces - dt * 5);
      cuello.scale.setScalar(1 + (0.35 + luces * 0.25) * k);
      if (girando > 0) { girando = Math.max(0, girando - dt / 0.7); cuerpo.rotation.z = suave(1 - girando) * Math.PI * 4; cuerpo.position.z += Math.sin(girando * Math.PI) * 0.3; }
      robot.grupo.visible = !(j.inv > 0 && !p.fin && Math.floor(t * 11) % 2);
    } else { robot.grupo.visible = true; robot.partes.cuello.scale.setScalar(1 + 0.35 * k); robot.partes.cuerpo.rotation.z = 0; }
    na = 0; for (const m of Object.values(mallas)) m.count = 0; leds.count = 0;
    /* los demás */
    for (const e of p.enemigos) {
      const r = ve(e), cae = suave(e.cae), al = Math.sin(lim(e.salto, 0, 1) * Math.PI) * (e.tipo === 'jefe' ? 1.5 : 0.9), tam1 = TALLA[e.tipo] * e.talla, tam = (e.tam0 ? e.tam0 + (tam1 - e.tam0) * k : tam1) * queda;
      r.pega = Math.max(0, r.pega - dt * 6); r.u += e.avance / tam1; r.paso += (e.avance / tam1 + Math.abs(e.giro) * 0.12) * 34 + (e.salto > 0 ? dt * 20 : 0);
      const enciende = c1.set(r.pega > 0 || e.carga > 0 ? '#ff3b2a' : (t * 1.8 + e.id * 0.37) % 1 < 0.45 ? '#ff5a4a' : '#40464a');
      pintaRobot(MODELO[e.tipo], e.x, e.y, 0.012 + (1 - cae) * 7 + al, e.a + (1 - cae) * 3 + Math.sin(r.pega * 9) * r.pega * 0.3, tam * (1 + r.pega * 0.1), 1 - r.pega * 0.25, r.u, r.paso, r.pega > 0.35 ? TOCADO : TINTE[e.tipo] || BLANCO, enciende);
      if (e.carga > 0) { const q = 1 - e.carga / LANZADAS.avisa; anillo(e.x, e.y, 0.03, e.c.radio * (2.6 - q * 1.3), 0.05 + q * 0.05, 1, TINTA.rojo); }   // avisa de que va a lanzar
      if (e.cae >= 1 && e.vida < e.c.vida) anillo(e.x, e.y, 0.02, e.c.radio * 1.3 + 0.12, 0.035, lim(e.vida / e.c.vida, 0, 1), TINTA.rojo);
    }
    for (const q of p.piezas) pintaPieza(q, queda);
    for (const q of p.tiros) pintaTiro(q, t, queda);
    for (const m of [...Object.values(mallas), leds]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
    /* la energía, alrededor del 841 */
    if (activo) {
      energiaV += (j.energia / j.tope - energiaV) * Math.min(1, dt * 9);
      const poca = j.energia / j.tope < 0.3, late = poca ? 1 + Math.sin(t * 9) * 0.035 : 1;
      anillo(j.x, j.y, 0.3, 1.02 * late * k, 0.075 * k, energiaV, energiaV > 0.6 ? '#1f9070' : energiaV > 0.3 ? '#e09a00' : '#c3261c');
    }
    /* ondas */
    const o = ondas.at; o.iR.array.fill(0);
    p.ondas.slice(-NO + 1).forEach((q, i) => { o.iO.setXY(i, q.x, q.y); o.iA.setX(i, q.a); o.iR.setX(i, q.r); const c = c1.copy(azul).lerp(rojo, Math.min(1, (j.potencia || 0) / 7)); o.iC.setXYZ(i, c.r, c.g, c.b); });
    for (const k of ['iO', 'iA', 'iR', 'iC']) o[k].needsUpdate = true;
    /* línea, mejoras y rótulos */
    linea.m.material.uniforms.uT.value = t;
    for (const [id, q] of enMesa) {
      q.t += dt;
      if (!p.mejoras.includes(q.c)) { q.g.visible = false; enMesa.delete(id); continue; }
      const sube = suave(q.t / 0.45), acaba = q.c.queda < 3 && Math.floor(t * 7) % 2;
      q.g.position.set(q.c.x, q.c.y, 0.06 + (1 - sube) * 2.4 + Math.abs(Math.sin(t * 2.6 + id)) * 0.14); q.g.rotation.z = Math.sin(t * 1.3 + id) * 0.35 + (1 - sube) * 5; q.g.scale.setScalar((acaba ? 0.85 : 1.08) * queda + 0.001);
      anillo(q.c.x, q.c.y, 0.02, 0.66 + Math.sin(t * 4 + id) * 0.05, 0.04, 1, MEJORA[q.c.que].color);
    }
    anillos.at.iD.array.fill(0, na * 3); for (const k of ['iP', 'iD', 'iC']) anillos.at[k].needsUpdate = true;
    for (let i = rotulos.length - 1; i >= 0; i--) {
      const r = rotulos[i]; r.t += dt;
      const b = r.t - r.escribe - r.dura;
      for (const m of r.m) m.poner(b > 0 ? m.total * (1 - b / r.borra) : r.t);
      if (b > r.borra) { quita(r); rotulos.splice(i, 1); }
    }

    /* hacia dónde mira la cámara: lo sigue con suavidad y tiembla con los golpes */
    const [px, py] = centra(j), q = 1 - Math.exp(-dt * 5);
    s.foco.x += (px - s.foco.x) * q; s.foco.y += (py - s.foco.y) * q;
    s.temblor = Math.max(0, s.temblor - dt * 1.9);
    const te = quieto ? 0 : s.temblor ** 2 * 0.28;
    s.pose.x = s.foco.x + Math.sin(t * 61) * te; s.pose.y = s.foco.y + Math.cos(t * 53) * te;
  };
  return s;
}
