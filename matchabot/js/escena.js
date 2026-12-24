/* La escena en 3D: la mesa de la clase, los robots, los efectos y las tres cámaras (la pista
   entera, siguiendo al robot y desde el robot). La pista en sí la hace decorado.js */
import * as T from '../../pizarra/js/three.min.js';
import { conSol, reflejos, uBrisa } from '../../pizarra/js/luz.js';
import { nota, plastico, rotulador } from '../../pizarra/js/objetos.js';
import { EQUIPOS } from '../ajustes.js';
import { altura, cajaRedonda, crearClase, crearPista, madera, poder, trasto } from './decorado.js';
import { traducir } from './idioma.js';
import { TEXTOS } from '../textos.js';
import { robot3D, trozos } from './modelos.js';
import { equipoDe, FONDO, gira, NPOD, talla } from './mundo.js';

const T3 = traducir(TEXTOS);
const lim = (v, a, b) => Math.min(b, Math.max(a, v)), std = (o) => new T.MeshStandardMaterial(o);

export function crearEscena(lienzo, capa) {
  const render = new T.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance' });
  render.shadowMap.enabled = true; render.shadowMap.type = T.PCFShadowMap; render.toneMapping = T.NeutralToneMapping ?? T.ACESFilmicToneMapping;
  let densidad = Math.min(devicePixelRatio || 1, 2);
  const esc = new T.Scene(), cam = new T.PerspectiveCamera(34, 1, 0.12, 260); cam.up.set(0, 0, 1);
  esc.background = new T.Color('#d8a76f'); esc.environment = reflejos(render); esc.environmentIntensity = 0.42;
  esc.add(new T.HemisphereLight('#ffffff', '#c9a27a', 0.75));
  const sol = new T.DirectionalLight('#fff4e0', 2.3); sol.position.set(-9, 8, 18); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.02;
  Object.assign(sol.shadow.camera, { near: 4, far: 90 }); esc.add(sol, sol.target); esc.add(crearClase());
  const mesa = new T.Mesh(new T.PlaneGeometry(170, 170), conSol(std({ map: madera(13), roughness: 0.55 }))); mesa.position.z = -0.32; mesa.receiveShadow = true; esc.add(mesa);

  /* lo que hay por la mesa, alrededor de la pista */
  const trastos = new T.Group(); esc.add(trastos); const alrededor = [];
  const al = (o, sx, sy, dx, dy, a) => { trastos.add(o); o.rotation.z = a; alrededor.push([o, sx, sy, dx, dy]); };       // a dx, dy del borde de la pista
  [['azul', -0.6, 1, 0, 2, -0.95], ['rojo', 0.45, 1, 0, 2.3, -1.8], ['verde', 0.8, -1, 0, -2.2, -0.1], ['negro', -1, -0.2, -2.8, 0, -1.15]].forEach(([c, sx, sy, dx, dy, a]) => { const r = rotulador(); r.userData.color(c); r.position.z = 0.14; r.scale.setScalar(1.25); r.traverse((o) => { o.castShadow = true; }); al(r, sx, sy, dx, dy, a); });
  [[T3.notaLimpio, '#ffe45c', 1, 0.6, 2.9, 0, -0.12], [T3.notaSensores, '#8fe3c4', -1, 0.6, -3.1, 0, 0.14]].forEach(([t, c, sx, sy, dx, dy, a]) => { const n = nota(t, 1.9, 1.8, 0.36, c); n.userData.tinta.poner(9); n.position.z = 0.02; al(n, sx, sy, dx, dy, a); });
  { /* un cubilete con lápices y una pila de libros, para tener algo alto en el horizonte */
    const c = new T.Group(), m = (g, k, x, y, z, r = 0) => { const o = new T.Mesh(g, k); o.position.set(x, y, z); o.rotation.set(r, r * 0.6, 0); o.castShadow = o.receiveShadow = true; c.add(o); }; m(new T.CylinderGeometry(2.1, 1.9, 4.6, 40, 1, true).rotateX(Math.PI / 2), std({ color: '#2c463a', roughness: 0.4, side: T.DoubleSide }), 0, 0, 2.3);
    ['#f2bd1d', '#c3261c', '#2f6fd6', '#1f9070', '#ff7a1a'].forEach((q, i) => { const a = i * 1.26; m(new T.CylinderGeometry(0.26, 0.26, 7.5, 6).rotateX(Math.PI / 2), plastico(q, 0.45), Math.cos(a) * 1.1, Math.sin(a) * 1.1, 4.4, Math.sin(a) * 0.12); }); al(c, 1, 1, 7, 6, 0);
    const l = new T.Group(); [['#a8322a', 9, 6.4, 1], ['#2f6fd6', 8.4, 6, 0.8], ['#1f9070', 7.6, 5.6, 1.1]].reduce((z, [q, w, h, d], i) => { const g = new T.Group(); g.position.z = z + d / 2; g.rotation.z = i * 0.13 - 0.1; for (const [a, b, e, k] of [[w - 0.3, h - 0.2, d - 0.2, '#f4efdf'], [w, h, 0.1, q]]) { const o = new T.Mesh(new T.BoxGeometry(a, b, e), plastico(k, 0.6)); o.castShadow = o.receiveShadow = true; if (k === q) { o.position.z = d / 2 - 0.05; const u = o.clone(); u.position.z = -d / 2 + 0.05; g.add(u); } g.add(o); } l.add(g); return z + d; }, 0); al(l, -1, 1, -9, 5, 0.3);
  }

  /* la pista del escenario que toque */
  let pista = null, ide = '';
  function monta(e) {
    if (e.id === ide) return; ide = e.id; clave = ''; barre();
    if (pista) { esc.remove(pista.grupo); pista.quita(); } pista = crearPista(e); esc.add(pista.grupo);
    mesa.position.z = pista.hondo; trastos.position.z = pista.hondo + 0.01; for (const [o, sx, sy, dx, dy] of alrededor) { o.position.x = sx * (e.W + 1.4) + dx; o.position.y = sy * (e.H + 0.6) + dy; }
    for (const o of cajas) esc.remove(o); cajas = e.poderes.map(() => { const o = new T.Mesh(gPod, poder('turbo')); o.castShadow = true; o.scale.setScalar(0.8); esc.add(o); return o; });
  }
  let cajas = []; const gPod = cajaRedonda(0.62, 0.62, 0.62, 0.08, 0.02); { const uv = gPod.attributes.uv, q = gPod.attributes.position, n = gPod.attributes.normal; for (let i = 0; i < uv.count; i++) { const X = q.getX(i), Y = q.getY(i), Z = q.getZ(i), a = Math.abs(n.getX(i)), b = Math.abs(n.getY(i)), c = Math.abs(n.getZ(i)), [u, v] = c > a && c > b ? [X, Y] : a > b ? [Y * Math.sign(n.getX(i)), Z] : [-X * Math.sign(n.getY(i)), Z]; uv.setXY(i, u / 0.62 + 0.5, v / 0.62 + 0.5); } }
  const manchas = Array.from({ length: 6 }, () => { const s = new T.Shape(); for (let i = 0; i <= 28; i++) { const a = i / 14 * Math.PI, r = 0.86 + 0.13 * Math.sin(a * 5) + 0.05 * Math.sin(a * 3); i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } const o = new T.Mesh(new T.ShapeGeometry(s), std({ color: '#15171a', roughness: 0.06, metalness: 0.3, envMapIntensity: 1.8 })); o.visible = false; esc.add(o); return o; });

  /* robots */
  let robots = [], cosas = [], juegoC = '';
  const aro = new T.RingGeometry(0.56, 0.68, 48), aroYo = new T.RingGeometry(0.7, 0.76, 48), flecha = new T.ShapeGeometry(new T.Shape([[0.98, 0], [0.78, 0.15], [0.78, -0.15]].map((q) => new T.Vector2(...q))));
  const plana = (geo, color) => { const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color, transparent: true, opacity: 0.95, depthWrite: false, toneMapped: false })); m.renderOrder = 2; return m; };
  function viste(p) {
    p.robots.forEach((q, i) => {
      let r = robots[i];
      if (r && r.m.tipo === q.modelo && r.eq === equipoDe(p, i)) return;
      if (r) { esc.remove(r.g); r.m.quita(); }
      const g = new T.Group(), k = new T.Group(), m = robot3D(q.modelo), eq = equipoDe(p, i), a = plana(aro, EQUIPOS[eq].color), yo = new T.Group(); yo.add(plana(aroYo, '#ffffff'), plana(flecha, '#ffffff')); a.position.z = yo.position.z = 0.05; k.add(m.grupo, a, yo); g.add(k); esc.add(g);
      const fuego = new T.Group(); for (const s of [-1, 1]) for (const [c, r, l] of [['#ff7a1a', 0.1, 0.62], ['#ffe45c', 0.055, 0.4]]) { const o = new T.Mesh(new T.ConeGeometry(r, l, 12).rotateZ(Math.PI / 2).translate(-l / 2, 0, 0), new T.MeshBasicMaterial({ color: c, toneMapped: false })); o.position.set(-0.45, s * 0.17, 0.24); fuego.add(o); }
      const ondas = plana(aroYo, '#ff4a3a'); ondas.position.z = 0.3; k.add(fuego, ondas);
      const et = r?.et || document.createElement('span'); et.className = 'apodo'; if (!r) capa.append(et);
      robots[i] = { g, k, fuego, ondas, T: 1, cab: 0, lad: 0, m, eq, a, yo, et, x: q.x, y: q.y, gir: q.a, roto: r?.roto || false, nace: 1, cb: 9, sin: 9, morro: 0 };
    });
    while (robots.length > p.robots.length) { const r = robots.pop(); esc.remove(r.g); r.m.quita(); r.et.remove(); }
    const firma = p.e.id + p.cosas.length;
    if (juegoC !== firma) { juegoC = firma; cosas.forEach((c) => esc.remove(c)); cosas = p.cosas.map((o, i) => { const g = trasto(o.t, i, p.juego); esc.add(g); return g; }); }
  }

  /* papelitos para los goles */
  const NP = 140, papel = new T.InstancedMesh(new T.PlaneGeometry(0.15, 0.09), new T.MeshBasicMaterial({ side: T.DoubleSide, toneMapped: false }), NP), pv = []; papel.frustumCulled = false; papel.visible = false; esc.add(papel);
  const m4 = new T.Matrix4(), eu = new T.Euler(), qt = new T.Quaternion(), uno = new T.Vector3(1, 1, 1), v3 = new T.Vector3(), col = new T.Color();
  let pt = 0;
  function fiesta(x, y, eq) {
    pt = 2.4; papel.visible = true;
    for (let i = 0; i < NP; i++) { const a = Math.random() * 6.3, v = 1 + Math.random() * 3.4; pv[i] = { x, y, z: 0.7, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: 3.5 + Math.random() * 5, g: Math.random() * 6 }; papel.setColorAt(i, col.set(i % 3 ? EQUIPOS[eq].color : '#ffffff')); }
    papel.instanceColor.needsUpdate = true;
  }

  /* ---- en el sumo, el que se sale se rompe en trozos, con la animación de BreakABot: saltan,
     dan vueltas y se quedan tumbados en la mesa ---- */
  const TUMBADO = { cuerpo: [0, 0, 0], rueda: [Math.PI / 2, 0, 0.026], placa: [0, 0, 0.012], ojos: [0, -Math.PI / 2, 0.02], pata: [0, 0, 0.05] }, DURAN = 4.2;
  let rotos = []; const suave1 = (k) => k * k * (3 - 2 * k);
  const barre = () => { for (const q of rotos) esc.remove(q.o); rotos = []; };
  function desmonta(e, q, T0) {
    const pozo = e.agujeros.find((a) => Math.hypot(q.x - a.x, q.y - a.y) < a.r + 0.2), sale = pozo ? 0 : Math.atan2(q.y, q.x), c = Math.cos(q.a), s = Math.sin(q.a);
    trozos(q.modelo).forEach((p, i) => {
      const cuerpo = p.que === 'cuerpo', b = sale + (Math.random() - 0.5) * (pozo ? 6.3 : 3), v = cuerpo ? (e.caida ? 1.9 : 1) : 1.3 + Math.random() * 1.7;
      p.o.scale.multiplyScalar(T0); esc.add(p.o);
      rotos.push({ o: p.o, que: p.que, i, pozo, tam: p.talla * T0, x: q.x + (p.x * c - p.y * s) * T0, y: q.y + (p.x * s + p.y * c) * T0, z: q.z + p.z * T0, vx: Math.cos(b) * v + q.vx * 0.2, vy: Math.sin(b) * v + q.vy * 0.2, vz: (cuerpo ? 2.6 : 3.4 + Math.random() * 2) + Math.max(-1.5, q.vz * 0.3), a: q.a + p.a, w: (Math.random() - 0.5) * 14, k: 0, t: 0, suelo: false });
    });
    while (rotos.length > 90) esc.remove(rotos.shift().o);
    const cl = document.createElement('span'); cl.className = 'clonc'; cl.textContent = T3.rompe[(Math.random() * T3.rompe.length) | 0]; cl.setAttribute('aria-hidden', 'true');
    v3.set(q.x, q.y, Math.max(q.z, -0.4) + 1).project(cam); if (v3.z < 1 && Math.abs(v3.x) < 0.95 && Math.abs(v3.y) < 0.95) { cl.style.left = `${(v3.x + 1) * 50}%`; cl.style.top = `${(1 - v3.y) * 50}%`; capa.append(cl); setTimeout(() => cl.remove(), 900); }
  }
  function mueveRotos(e, dt) {
    if (!rotos.length) return;
    for (const q of rotos) {
      q.t += dt; q.vz -= 15 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.a += q.w * dt;
      const d = Math.hypot(q.x, q.y) || 1, alto = TUMBADO[q.que][2] * q.tam + 0.014 + (q.i % 7) * 0.006;
      if (q.pozo) { const x = q.x - q.pozo.x, y = q.y - q.pozo.y, l = Math.hypot(x, y), m = q.pozo.r - 0.25; if (l > m && q.z < 0) { q.x = q.pozo.x + x / l * m; q.y = q.pozo.y + y / l * m; } }
      else if (d < e.R + 0.3 && q.z < -0.05) { q.x *= (e.R + 0.3) / d; q.y *= (e.R + 0.3) / d; }      // no se mete por debajo del círculo
      const piso = (!q.pozo && d < e.R && q.z > -0.05 ? Math.max(0, altura(e, q.x, q.y)) : pista.hondo) + alto;
      if (q.z <= piso) { q.z = piso; q.vz = q.vz < -2.5 ? -q.vz * 0.28 : 0; q.suelo = true; const f = Math.exp(-dt * 4.2); q.vx *= f; q.vy *= f; q.w *= Math.exp(-dt * 3.4); }
      if (q.suelo) q.k = Math.min(1, q.k + dt / 0.3);
      const k = suave1(q.k), [rx, ry] = TUMBADO[q.que], g = q.suelo ? q.g : (q.g = q.t * 9);
      q.o.position.set(q.x, q.y, q.z); q.o.rotation.set(rx + (1 - k) * g * (q.i % 2 ? 1 : -1), ry + (1 - k) * g * 0.6 + (q.que === 'cuerpo' ? 0.08 * k : 0), q.a, 'ZYX');
      q.o.scale.setScalar(q.tam * lim((DURAN - q.t) / 0.4, 0.001, 1));
    }
    rotos = rotos.filter((q) => { if (q.t < DURAN) return true; esc.remove(q.o); return false; });
  }

  /* ---- cámara de pista entera: se ataca hacia arriba o hacia la derecha ---- */
  let ancho = 1, alto = 1, arriba = Math.PI / 2, dest = { up: Math.PI / 2, el: 1, d: 30, cx: 0, cy: 0 }, est = null, clave = '';
  function encuadra(e, equipo) {
    const k = [ancho, alto, e.id, equipo].join(); if (k === clave) return; clave = k;
    const pie = ancho / alto < 0.95, up = (pie ? 0 : Math.PI / 2) + (equipo === 1 && e.juego !== 'carrera' ? Math.PI : 0), el = pie ? 1.12 : 0.98;
    const mx = e.juego === 'sumo' ? e.R + 0.7 : e.juego === 'futbol' ? e.W + FONDO + 0.2 : e.W + 0.35, my = e.juego === 'sumo' ? e.R + 0.5 : e.H + 0.35, q = [];
    for (const a of [-1, 1]) for (const b of [-1, 1]) for (const z of [0, 0.6]) q.push(new T.Vector3(a * mx, b * my, z));
    const c = new T.PerspectiveCamera(34, ancho / alto, 1, 300); c.up.set(0, 0, 1);
    let best = null;
    for (const desp of [-0.1, -0.05, 0, 0.05].map((v) => v * e.W)) {   // un poco de margen arriba para el marcador
      let a = 8, b = 220;
      for (let i = 0; i < 24; i++) { const d = (a + b) / 2; pose(c, { up, el, d, cx: Math.cos(up) * desp, cy: Math.sin(up) * desp }); c.updateMatrixWorld(); const ok = q.every((v) => { const s = v.clone().project(c); return Math.abs(s.x) < 0.97 && s.y < (alto < 330 ? 0.86 : 0.88) && s.y > -0.97; }); if (ok) b = d; else a = d; }
      if (!best || b < best.d) best = { up, el, d: b, cx: Math.cos(up) * desp, cy: Math.sin(up) * desp };
    }
    dest = best; if (!est || Math.abs(Math.cos(est.up - best.up) - 1) > 1e-3 || Math.abs(est.d - best.d) > 12) est = { ...best };
  }
  const pose = (c, e) => { const h = Math.cos(e.el) * e.d; c.position.set(e.cx - Math.cos(e.up) * h, e.cy - Math.sin(e.up) * h, Math.sin(e.el) * e.d); c.lookAt(e.cx, e.cy, 0); };
  /* ---- cámaras pegadas a un robot: detrás, dentro o dando vueltas a su alrededor ---- */
  let sig = null;
  function persigue(e, q, r, modo, dt, t) {
    if (!sig || sig.modo !== modo || Math.hypot(sig.x - q.x, sig.y - q.y) > 3.5) sig = { modo, a: q.a, x: q.x, y: q.y, z: q.z, cab: 0 };
    const pie = ancho / alto < 0.95, k = (v) => 1 - Math.exp(-dt * v); sig.a = gira(sig.a + gira(q.a - sig.a) * k(modo === 'primera' ? 18 : 5)); sig.x = q.x; sig.y = q.y; sig.z += (q.z - sig.z) * k(modo === 'primera' ? 25 : 9); sig.cab += (r.cab + (r.morro || 0) * 0.3 - sig.cab) * k(6);
    const T1 = r.T, c = Math.cos(sig.a), s = Math.sin(sig.a); let fov;
    if (modo === 'primera') { fov = pie ? 84 : 70; cam.position.set(q.x + c * 0.2 * T1, q.y + s * 0.2 * T1, sig.z + 0.78 * T1); cam.lookAt(q.x + c * 6, q.y + s * 6, sig.z + 0.78 * T1 - 0.9 + Math.tan(sig.cab) * 5); }
    else {
      const g = modo === 'demo' ? sig.a + Math.PI + Math.sin(t * 0.14) * 1.5 : sig.a + Math.PI, d = (modo === 'demo' ? 6.5 : pie ? 4.6 : 4) * (0.6 + 0.4 * T1), x = q.x + Math.cos(g) * d, y = q.y + Math.sin(g) * d;
      fov = pie ? 68 : 54; cam.position.set(x, y, Math.max(sig.z + (modo === 'demo' ? 3 : 2.25) * (0.6 + 0.4 * T1), Math.max(-1, altura(e, x, y, sig.z + 1)) + 0.7)); const f = modo === 'demo' ? 0 : 2.4; cam.lookAt(q.x + c * f, q.y + s * f, sig.z + 0.55);
    }
    if (q.turbo > 0) fov += 7; if (Math.abs(cam.fov - fov) > 0.05) { cam.fov += (fov - cam.fov) * k(6); cam.updateProjectionMatrix(); }
  }
  /* el caballito: cuánto levanta el morro, en radianes, a los s segundos de coger el turbo */
  const CABALLITO = 0.72;
  const morro = (s) => (s < 0.2 ? Math.sin(s / 0.2 * Math.PI / 2) * 1.12 : s < 0.95 ? 1 + 0.12 * Math.cos((s - 0.2) * 11) * Math.exp(-(s - 0.2) * 2.5) : s < 1.15 ? 1 - ((s - 0.95) / 0.2) ** 2 : s < 1.4 ? 0.12 * Math.sin((s - 1.15) / 0.25 * Math.PI) : 0) * CABALLITO;
  let sombra = 0;
  function alumbra(x, y, l) { sol.position.set(x - 14, y + 12, 28); sol.target.position.set(x, y, 0); sol.target.updateMatrixWorld(); if (Math.abs(sombra - l) > 0.5) { sombra = l; Object.assign(sol.shadow.camera, { left: -l, right: l, top: l, bottom: -l }); sol.shadow.camera.updateProjectionMatrix(); } }

  let t = 0, media = 16, cuadros = 0, tiembla = 0;
  return {
    render, fiesta, alRomper() {}, golpe(v) { tiembla = Math.max(tiembla, v); },
    get arriba() { return arriba; },
    mide() { const r = lienzo.parentElement.getBoundingClientRect(); ancho = Math.max(2, r.width); alto = Math.max(2, r.height); render.setPixelRatio(densidad); render.setSize(ancho, alto, false); cam.aspect = ancho / alto; cam.updateProjectionMatrix(); clave = ''; },
    /* p: partida; yo: mi puesto; nombres: lo que se lee encima de cada uno; modo: pista, tercera, primera o demo */
    dibuja(dt, p, yo, nombres, modo = 'pista') {
      const e = p.e; t += dt; uBrisa.value = t; monta(e); viste(p); encuadra(e, yo >= 0 ? equipoDe(p, yo) : 0); arriba = dest.up; pista.mueve(p, dt);
      let foco = modo === 'pista' ? -1 : yo >= 0 ? yo : 0; if (foco >= 0 && !p.robots[foco]?.activo) foco = -1;
      p.robots.forEach((q, i) => {
        const r = robots[i]; r.g.visible = q.activo; if (!q.activo) { r.et.hidden = true; return; }
        const roto = p.juego === 'sumo' && (q.fuera > 0 || (e.caida && q.z < (r.roto ? -0.2 : -0.6)));
        if (roto && !r.roto) { desmonta(e, q, r.T); this.alRomper(i); } if (r.roto && !roto) r.nace = 0; r.roto = roto; r.nace = Math.min(1, r.nace + dt * 3);      // al volver, crece
        const dx = q.x - r.x, dy = q.y - r.y, giro = gira(q.a - r.gir); r.x = q.x; r.y = q.y; r.gir = q.a;
        const c = Math.cos(q.a), s = Math.sin(q.a), av = Math.hypot(dx, dy) < 0.6 ? dx * c + dy * s : 0, kk = 1 - Math.exp(-dt * 12); r.m.mueve(av, giro, q.led, t + i);
        if (!e.plano) {                                          // se inclina con el terreno
          const h = (u, v) => { const a = altura(e, q.x + c * u - s * v, q.y + s * u + c * v, q.z) - q.z; return Math.abs(a) < 0.45 ? a : 0; }, g = q.aire;
          r.cab += ((g ? lim(q.vz * 0.07, -0.4, 0.4) : Math.atan2(h(0.4, 0) - h(-0.4, 0), 0.8)) - r.cab) * kk; r.lad += ((g ? 0 : Math.atan2(h(0, 0.35) - h(0, -0.35), 0.7)) - r.lad) * kk;
        } else { r.cab += ((q.aire ? 0.2 : 0) - r.cab) * kk; r.lad = 0; }
        r.k.rotation.set(r.lad, -r.cab, 0, 'YXZ'); r.T += (talla(q) - r.T) * kk;
        r.g.position.set(q.x, q.y, q.z); r.g.rotation.z = q.a; r.g.scale.setScalar(r.T * Math.max(0.01, suave1(r.nace))); r.g.visible = !roto;
        const dentro = i === foco && modo === 'primera'; r.m.grupo.visible = !dentro; 
        let cb = 0; if (p.juego === 'carrera') {                 // con cualquier turbo: de la pista, del dado o del botón
          const tira = q.turbo > 0 || q.pega > 0.5; if (tira && r.sin > 0.25 && r.cb > 1.4) r.cb = 0; r.sin = tira ? 0 : r.sin + dt; r.cb += dt; cb = morro(r.cb);
        }
        r.morro = cb; for (const o of [r.m.grupo, r.fuego]) { o.rotation.y = -cb; o.position.set((o === r.fuego ? 0 : q.pega * 0.12) - 0.36 * (1 - Math.cos(cb)), 0, 0.36 * Math.sin(cb)); }      // gira sobre las ruedas de atrás
        r.a.visible = !dentro; r.yo.visible = i === yo && modo === 'pista';
        r.fuego.visible = q.turbo > 0 && !dentro; if (r.fuego.visible) r.fuego.scale.set(0.8 + Math.random() * 0.6, 1, 1); r.ondas.visible = q.iman > 0 && !dentro; if (r.ondas.visible) r.ondas.scale.setScalar(3.4 - ((t * 2.4) % 1) * 2.4);
      });
      mueveRotos(e, dt);
      p.cosas.forEach((o, i) => {
        const g = cosas[i], b = g.userData.bola, v = Math.hypot(o.vx, o.vy); g.position.set(o.x, o.y, o.z + (b || 0));
        if (b) { if (v > 0.02) g.quaternion.premultiply(qt.setFromAxisAngle(v3.set(-o.vy / v, o.vx / v, 0), (v * dt) / b)); }
        else if (o.aire) g.rotation.set(g.rotation.x + o.vy * dt * -0.9, g.rotation.y + o.vx * dt * 0.9, g.rotation.z); else if (g.rotation.x || g.rotation.y) { const k = 1 - Math.exp(-dt * 14); g.rotation.x -= gira(g.rotation.x) * k; g.rotation.y -= gira(g.rotation.y) * k; if (Math.abs(gira(g.rotation.x)) + Math.abs(gira(g.rotation.y)) < 0.01) g.rotation.x = g.rotation.y = 0; }
      });
      p.pus.forEach((o, i) => { const c = cajas[i]; c.visible = !(o.vuelve > 0); if (!c.visible) return; const m = poder(NPOD[o.tipo] || 'turbo'); if (c.material !== m) c.material = m; c.position.set(o.x, o.y, o.z + 0.72 + Math.sin(t * 2.4 + i) * 0.1); c.rotation.z = t * 1.5 + i; });
      manchas.forEach((m, i) => { const o = p.charcos[i]; m.visible = !!o; if (o) { m.position.set(o.x, o.y, altura(e, o.x, o.y) + 0.05); m.scale.setScalar(Math.min(1, o.t)); } });

      if (foco >= 0) {
        const q = p.robots[foco]; alumbra(q.x, q.y, 17);
        if (robots[foco].roto || (e.caida && q.z < -0.2)) { sig = null; const c = e.caida ? 0.5 : 0.2; cam.position.set(q.x * c, q.y * c, e.caida ? 3.4 : 3.8); cam.lookAt(q.x * 1.02, q.y * 1.02, Math.max(q.z, -2.5)); }      // se cae: se le ve desde el borde
        else persigue(e, q, robots[foco], modo, dt, t);
      }
      else {
        sig = null; const k = 1 - Math.exp(-dt * 5); for (const c of ['el', 'd', 'cx', 'cy']) est[c] += (dest[c] - est[c]) * k; est.up = dest.up; if (cam.fov !== 34) { cam.fov = 34; cam.updateProjectionMatrix(); }
        pose(cam, { ...est, up: est.up + (modo === 'demo' ? Math.sin(t * 0.25) * 0.07 : 0) }); alumbra(0, 0, Math.max(e.W, e.H) + 3);
      }
      tiembla = Math.max(0, tiembla - dt * 2.5); cam.position.x += Math.sin(t * 70) * tiembla * 0.08; cam.position.y += Math.cos(t * 61) * tiembla * 0.08; cam.updateMatrixWorld();
      p.robots.forEach((q, i) => {
        const r = robots[i], et = r.et, n = nombres[i]; let ver = q.activo && n && !r.roto && !(foco >= 0 && i === yo);
        if (ver) { v3.set(q.x, q.y, q.z + 1.05 * r.T); const l = v3.distanceTo(cam.position); v3.project(cam); ver = v3.z < 1 && Math.abs(v3.x) < 1.05 && Math.abs(v3.y) < 1.05 && (foco < 0 || l < 26); }
        et.hidden = !ver; if (!ver) return;
        if (et.textContent !== n) et.textContent = n; et.classList.toggle('yo', i === yo); const m = n.length * 3.7 + 10; et.style.transform = `translate(${lim((v3.x + 1) / 2 * ancho, m, ancho - m).toFixed(1)}px, ${((1 - v3.y) / 2 * alto).toFixed(1)}px) translate(-50%, -100%)`;
      });
      if (pt > 0) {
        pt -= dt; for (let i = 0; i < NP; i++) { const q = pv[i]; q.vz -= 9 * dt; q.vx *= 1 - dt; q.vy *= 1 - dt; if (q.vz < -1.8) q.vz = -1.8; q.x += q.vx * dt; q.y += q.vy * dt; q.z = Math.max(0.02, q.z + q.vz * dt); q.g += dt * 7; m4.compose(v3.set(q.x, q.y, q.z), qt.setFromEuler(eu.set(q.g, q.g * 0.7, i)), uno); papel.setMatrixAt(i, m4); }
        papel.instanceMatrix.needsUpdate = true; if (pt <= 0) papel.visible = false;
      }
      render.render(esc, cam);
      if (dt > 0 && dt < 0.2 && !document.hidden) { media += (dt * 1000 - media) * 0.03; if (++cuadros > 150 && media > 26 && densidad > 0.75) { densidad = Math.max(0.75, densidad * 0.75); if (densidad <= 1) sol.shadow.mapSize.set(1024, 1024), sol.shadow.map?.dispose(), sol.shadow.map = null; this.mide(); cuadros = 0; } }
    },
  };
}
