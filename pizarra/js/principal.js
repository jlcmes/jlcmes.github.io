/* Monta la pizarra y mueve la cámara, el robot y el rotulador con el scroll. */
import * as T from './three.min.js';
import { ANTES, PARADAS, TEXTOS, enlace, recurso } from './base.js';
import { CELDA, COLOR, MOVIMIENTO as M, PROPORCION } from '../ajustes.js';
import { cargarLetra, crearTinta, escribir, medir, subrayado } from './tinta.js';
import { componer } from './componer.js';
import { crearAula } from './aula.js';
import { crearRobot } from './robot.js';
import { cartel, notaIcono, rotulador } from './objetos.js';
import { crearTele } from './tele.js';
import { crearVisitas } from './visitas.js';
import { reflejos, uBrisa, uDia } from './luz.js';

const N = PARADAS.length;
/* casilla de cada parada en la pizarra; la tele está en la pared y no ocupa ninguna */
const esTele = (e) => e.tipo === 'contacto';
const CASILLA = PARADAS.map((e, i) => (esTele(e) ? -1 : PARADAS.slice(0, i).filter((x) => !esTele(x)).length));
const NC = PARADAS.filter((e) => !esTele(e)).length, TELE = PARADAS.findIndex(esTele);
const doc = document.documentElement;
const quieto = matchMedia('(prefers-reduced-motion: reduce)');
const lienzo = document.querySelector('#escena'), rutas = document.querySelector('#recorrido');
const suave = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * t * (t * (t * 6 - 15) + 10); };
const lim = (v, a, b) => Math.min(b, Math.max(a, v));

/* ---- el texto, también en HTML: para buscadores y lectores de pantalla ---- */
const secciones = PARADAS.map((e) => {
  const s = document.createElement('section'), d = document.createElement('div');
  s.id = e.id; d.className = 'texto';
  const pon = (tag, txt) => { const o = document.createElement(tag); o.textContent = txt; d.append(o); return o; };
  pon('h2', e.titulo);
  if (e.subtitulo) pon('p', e.subtitulo);
  for (const l of e.lineas || []) pon('p', l);
  for (const g of e.grupos || []) pon('p', `${g.nombre}: ${g.imanes.join(', ')}`);
  for (const h of e.hitos || []) pon('p', `${h.fecha}: ${h.titulo}. ${h.texto}`);
  for (const f of e.fotos || []) pon('p', `Foto: ${f.alt}`);
  s.append(d); rutas.append(s);
  return s;
});
/* los botones de la última parada */
const cierre = document.createElement('div');
cierre.className = 'cierre';
cierre.innerHTML = '<a class="boton lleno" href="#"></a><a class="boton" href="clasica.html"></a><a class="aviso-legal"></a>';
cierre.children[0].textContent = TEXTOS.repetir;
cierre.children[1].textContent = TEXTOS.clasica;
cierre.children[2].textContent = rutas.dataset.legalTexto; cierre.children[2].href = rutas.dataset.legal;
cierre.children[0].addEventListener('click', repetir);
rutas.append(cierre);

function sinPizarra(motivo) {
  console.warn('Pizarra 3D no disponible:', motivo);
  doc.classList.add('plano');
  doc.classList.remove('cargando');
  PARADAS.forEach((e, i) => {
    const d = secciones[i].querySelector('.texto');
    for (const l of [...(e.enlaces || []), ...(e.tarjetas || []).map((t) => ({ texto: t.titulo, url: t.url }))]) {
      const a = document.createElement('a'); a.href = enlace(l.url); a.textContent = l.texto; a.className = 'boton'; d.append(a);
    }
  });
}

/* ---- escena ---- */
const v1 = new T.Vector3(), v2 = new T.Vector3(), Y = new T.Vector3(0, 1, 0), q1 = new T.Quaternion();
const LLEGADA = 0.7;                                   // segundos que tarda una foto o una nota en posarse
const LLEGA = 0.3;                                     // segundos que tarda el rotulador en llegar a escribir
const TUMBADO = new T.Vector3(0.998, 0.03, 0.02).normalize(), VOLANDO = new T.Vector3(0.55, 0.45, 0.7).normalize();
let render, escena, camara, sol, aula, robot, boli, mundo = null;
const reloj = { t: 0 }, raton = { x: 0, y: 0, sx: 0, sy: 0 };

function preparar() {
  render = new T.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance' });
  render.shadowMap.enabled = true;
  render.shadowMap.type = T.PCFShadowMap;
  escena = new T.Scene();
  escena.background = new T.Color('#cfccc2');
  escena.environment = reflejos(render);
  escena.environmentIntensity = 0.7;
  camara = new T.PerspectiveCamera(35, 1, 0.3, 140);
  sol = new T.DirectionalLight('#fffaf2', 2.75);
  sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048);
  sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.012; sol.shadow.radius = 3.2;
  escena.add(sol, sol.target);
}

/* Todo lo que depende de la forma de la pantalla */
async function montar(vertical) {
  const V = vertical ? CELDA.alta : CELDA.ancha, margen = 0.5, [pmin, pmax] = PROPORCION;
  const mide = (c) => { const f = Math.ceil(NC / c); return { c, f, W: c * V.paso + 2 * margen, H: f * V.h + 2 * margen, huecos: c * f - NC }; };
  /* siempre horizontal: descarta las formas altas y se queda con la que deja menos huecos */
  const { c: col, f: filas, W, H } = Array.from({ length: NC }, (_, i) => mide(i + 1))
    .map((x) => ({ ...x, mal: x.huecos + x.W / x.H * 0.1 + 50 * Math.max(0, pmin - x.W / x.H, x.W / x.H - pmax) }))
    .sort((a, b) => a.mal - b.mal)[0];
  const m = { vertical, V, W, H, grupo: new T.Group(), paradas: [], enlaces: [], tocables: [] };
  const wt = 10.4, hueco = TELE >= 0 ? wt + (vertical ? 2.6 : 9) : 0;    // ancho de la tele y del sitio que ocupa con sus notas
  aula = crearAula(W, H, hueco);
  m.grupo.add(aula.grupo);
  m.suelo = aula.suelo; m.bandeja = aula.bandeja;

  /* las paradas van en zigzag: izquierda a derecha, luego derecha a izquierda… */
  const centro = (i) => {
    const f = Math.floor(i / col), c = f % 2 ? col - 1 - (i % col) : i % col;
    return [(c - (col - 1) / 2) * V.paso, ((filas - 1) / 2 - f) * V.h, f % 2 ? -1 : 1];
  };
  const compuestas = await Promise.all(PARADAS.map((e, i) => (esTele(e) ? null : componer(e, vertical, CASILLA[i]))));
  if (TELE >= 0) compuestas[TELE] = await ponerTele(m, PARADAS[TELE], TELE, W / 2 + 0.42 + hueco / 2 - 0.1, wt);
  compuestas.forEach((c, i) => {
    if (i === TELE) { m.paradas.push(c); return; }
    const [cx, cy] = centro(CASILLA[i]), g = new T.Group();
    g.position.set(cx, cy, 0); m.grupo.add(g);
    const esc = Math.max(1, c.reloj / M.segundosEscribir);         // si hay mucho texto, escribe más deprisa
    const tinta = crearTinta(c.bloques.map((b) => ({ trazos: b.trazos, ini: b.ini / esc, dur: b.dur / esc })));
    tinta.position.z = 0.005; g.add(tinta);
    const P = { i, g, cx, cy, z: 0, tinta, t: -1, total: tinta.total, objetos: [] };
    for (const o of c.objetos) colgar(m, P, { ...o, ini: o.ini / esc }, c.enlaces.find((x) => x.obj === o.obj));
    m.paradas.push(P);
  });

  m.visitas = crearVisitas(m.paradas, compuestas, V, vertical);
  for (const v of m.visitas.lista) m.tocables.push(v.g);

  /* camino del robot, por la franja de abajo de cada parada */
  const pts = [], marcas = [], yR = (i) => centro(i)[1] - V.h / 2 + CELDA.carril * 0.5;
  const p3 = (x, y) => pts.push(new T.Vector3(x, y, 0));
  for (let i = 0; i < NC; i++) {
    const [cx, , d] = centro(i), y = yR(i), primero = i % col === 0;
    if (i === 0) { p3(cx - V.w * 0.44, y + 0.02); p3(cx - V.w * 0.36, y); }
    else if (!primero) {                                              // un rizo al cambiar de parada
      const bx = cx - (d * V.paso) / 2, R = 0.2;
      for (let k = 0; k <= 14; k++) { const a = -Math.PI / 2 + d * (k / 14) * Math.PI * 2; p3(bx + Math.cos(a) * R + d * (k / 14 - 0.5) * 0.34, y + R + Math.sin(a) * R); }
    }
    marcas.push(pts.length);
    p3(cx - d * V.w * (vertical ? 0.2 : 0.12), y + 0.015);
    if (i % col === col - 1 && i < NC - 1) {                           // baja a la fila siguiente por el margen
      const bx = cx + d * (V.paso / 2 + margen * 0.42), y2 = yR(i + 1);
      p3(cx + d * V.w * 0.3, y); p3(bx - d * 0.25, y - 0.12);
      const n = 4; for (let k = 1; k < n; k++) p3(bx + Math.sin(k * 2.1) * 0.06, y + (y2 - y) * (k / n));
      p3(bx - d * 0.25, y2 + 0.12); p3(cx + d * V.w * 0.3, y2);
    }
  }
  const [ux, , ud2] = centro(NC - 1);
  p3(ux + ud2 * V.w * 0.3, yR(NC - 1));
  m.curva = new T.CatmullRomCurve3(pts, false, 'centripetal');
  m.curva.arcLengthDivisions = 1600;
  const Ls = m.curva.getLengths(1600); m.largo = Ls[1600];
  const sitio = marcas.map((k) => Ls[Math.round((k / (pts.length - 1)) * 1600)]);
  m.aparca = PARADAS.map((e, i) => sitio[Math.max(0, esTele(e) ? NC - 1 : CASILLA[i])]);   // en la tele, el robot espera
  const linea = m.curva.getSpacedPoints(Math.round(m.largo * 16)), tr = { p: linea.flatMap((v) => [v.x, v.y]), r: 0.03, color: 'verde' };
  m.camino = crearTinta([{ trazos: [tr], ini: 0, dur: m.largo }]);
  m.camino.position.z = 0.004; m.camino.renderOrder = 1; m.grupo.add(m.camino);

  robot = crearRobot(); m.grupo.add(robot.grupo, robot.aire);
  robot.grupo.scale.setScalar(vertical ? 0.92 : 1.12);
  boli = rotulador(); m.grupo.add(boli);
  boli.scale.setScalar(vertical ? 0.95 : 1.25);
  m.boli = { p: aula.bandeja.clone(), q: new T.Quaternion().setFromUnitVectors(Y, v2.copy(TUMBADO)) };
  return m;
}

/* cuelga una cosa en una parada: foto, imán, nota… l: su enlace, si lo tiene */
function colgar(m, P, o, l) {
  const piv = new T.Group(), ud = o.obj.userData, eje = ud.eje || 0;
  piv.position.set(o.x, o.y + eje, (o.alza || 0) + 0.002);
  piv.rotation.z = o.giro;
  o.obj.position.y = -eje;
  piv.add(o.obj); P.g.add(piv);
  const q = { ...o, piv, eje, z: piv.position.z, x0: piv.position.x, y0: piv.position.y, fase: P.objetos.length * 1.7 + P.i, brinco: 0, alzado: 0 };
  P.total = Math.max(P.total, q.ini + Math.max(0.9, ud.tinta ? ud.tinta.total : 0));
  P.objetos.push(q);
  ud.dueno = q;
  if (!o.iman || M.arrastrarImanes) m.tocables.push(o.obj);
  if (l) m.enlaces.push({ ...l, q, P, a: ancla(l, P.i) });
}

/* la última parada: la tele pasando fotos, un cartel encima y las notas alrededor.
   En pantallas anchas van a los lados; en el móvil, encima y debajo */
async function ponerTele(m, e, i, x, w) {
  const h = (w * 9) / 16, v = m.vertical, y = m.suelo + (v ? 14.6 : 10.2), g = new T.Group(), tele = crearTele(e, w, v ? 0 : undefined);
  const en = e.enlaces || [], lado = v ? 3.7 : 2.9, mitad = Math.ceil(en.length / 2);
  g.position.set(x, y, aula.fondo + 0.05); m.grupo.add(g); g.add(tele);
  const tam = Math.min(v ? 1.75 : 1.05, (w * 0.8) / medir(e.titulo, 1)), t = escribir(e.titulo, { x: 0, y: 0, tam, centro: true, grosor: 1.1 });
  const cw = t.w + tam * 1.1, ch = t.h + tam * 0.4, base = h / 2 + 0.42 + (v && en.length ? lado + 0.45 : 0), cy = base + ch / 2, c = cartel(cw, ch);
  c.position.set(0, cy, 0.12); g.add(c);          // por delante del cable
  for (const q of t.trazos) for (let k = 1; k < q.p.length; k += 2) q.p[k] += cy + t.h / 2;
  const tinta = crearTinta([{ trazos: t.trazos, ini: 0, dur: 0.9 }, { trazos: subrayado(-t.w * 0.46, cy - t.h / 2 + tam * 0.06, t.w * 0.9, e.color, tam * 0.05), ini: 1, dur: 0.25 }]);
  tinta.position.z = 0.14; g.add(tinta);
  tele.userData.dueno = { tele: tele.userData.tele };
  m.tocables.push(tele); m.tele = tele.userData.tele;
  const P = { i, g, cx: x, cy: y, z: aula.fondo + 0.19, tinta, t: -1, total: tinta.total, objetos: [] };
  const notas = await Promise.all(en.map((l, n) => notaIcono(l.texto, l.icono, lado, lado * 0.2, COLOR.notas[n % COLOR.notas.length])));
  en.forEach((l, n) => {
    const primera = n < mitad, de = primera ? mitad : en.length - mitad, k = primera ? n : n - mitad, s = k - (de - 1) / 2;
    const px = v ? s * (w / de) * 0.96 : (primera ? -1 : 1) * (w / 2 + 0.75 + lado / 2) , py = v ? (primera ? 1 : -1) * (h / 2 + 0.5 + lado / 2) - (primera ? 0 : 0.15) : -s * (lado + 0.45);
    colgar(m, P, { obj: notas[n], x: px, y: py, giro: [-0.045, 0.035, 0.03, -0.04][n % 4], ini: 0.5 + n * 0.22, alza: 0.03, boton: true }, { ...l, obj: notas[n] });
  });
  const arriba = base + ch, abajo = v && en.length ? h / 2 + 0.65 + lado : h / 2 + 0.3;
  P.marco = { w: v ? w * 1.07 : w + 2 * (lado + 2.1), h: arriba + abajo + 0.9, dy: (arriba - abajo) / 2 };
  return P;
}

/* enlaces de verdad, colocados encima de las notas: así funcionan el teclado,
   abrir en otra pestaña y los lectores de pantalla */
function ancla(l, i) {
  const a = document.createElement('a');
  a.href = enlace(l.url); a.className = 'ancla'; a.setAttribute('aria-label', l.texto);
  if (/^http/.test(l.url)) { a.target = '_blank'; a.rel = 'noopener'; }
  a.addEventListener('focus', () => { if (a.matches(':focus-visible') && Math.abs(pos.s - i) > 0.5) ir(i); });
  secciones[i].append(a);
  return a;
}

/* ---- cámara ---- */
let ancho = 1, alto = 1, encuadres = [];
function encuadrar() {
  const m = mundo, asp = ancho / alto, tan = Math.tan((camara.fov * Math.PI) / 360), barra = 58 / alto;
  /* abajo: parte de la pantalla que tapan los botones; solo en la última parada */
  const dist = (w, h, abajo = 0) => Math.max(h / (2 * tan * (1 - barra - abajo)), w / (2 * tan * asp));
  encuadres = m.paradas.map((p, i) => {
    const abajo = i === N - 1 ? (cierre.offsetHeight + 14) / alto : 0, tele = p.marco;
    const d = tele ? dist(tele.w, tele.h, abajo) : dist(m.V.w * (m.vertical ? 1.0 : 1.02), m.V.h * 1.02, abajo);
    const y = p.cy + (tele ? tele.dy : 0) + tan * d * (barra - abajo);
    return tele ? { x: p.cx, y, d, yaw: -M.giroCamara * (m.vertical ? 0.4 : 1.1), pit: 0.02 }
      : { x: p.cx, y, d, yaw: (i % 2 ? 1 : -1) * M.giroCamara * (m.vertical ? 0.55 : 1), pit: 0.035 };
  });
  /* el aula entera, de donde sale el vuelo de entrada. En el móvil la pizarra va arriba y debajo se ve la clase */
  const dF = dist(m.W * 1.1, m.H * 1.1);
  m.aula = m.vertical ? { x: 0.6, y: -tan * dF * 0.32, d: dF * 1.1, yaw: 0.2, pit: 0.15 }
    : { x: 2.4, y: -m.H * 0.13, d: dF * 1.22, yaw: 0.42, pit: 0.09 };
  aula.mesas.position.z = Math.max(0, dF - 34);
}
const mezcla = (a, b, k) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, d: a.d + (b.d - a.d) * k, yaw: a.yaw + (b.yaw - a.yaw) * k, pit: a.pit + (b.pit - a.pit) * k });
function poseEn(s) {
  const i = Math.max(0, Math.min(Math.floor(s), N - 2)), f = s - i, k = suave((f - 0.12) / 0.78), e = mezcla(encuadres[i], encuadres[Math.min(i + 1, N - 1)], k);
  if (f > 0 && f < 1) {                                 // al viajar se aleja un poco y mira hacia donde va
    const o = Math.sin(k * Math.PI);
    const lejos = Math.hypot(encuadres[i + 1].x - encuadres[i].x, encuadres[i + 1].y - encuadres[i].y) / e.d;
    e.d *= 1 + o * lim(lejos * 0.25, 0.22, 0.9); e.pit += o * 0.05;
    e.yaw += o * -0.12 * Math.sign(encuadres[i + 1].x - encuadres[i].x);
  }
  return e;
}
const pos = { s: 0, meta: 0 };
let escribe = false;                                   // el rotulador está escribiendo
let vuelo = 0;                                         // 0 = en el aula, 1 = delante de la pizarra
export function ir(i, brusco) { scrollTo({ top: secciones[0].offsetTop + i * paso(), behavior: brusco || quieto.matches ? 'instant' : 'smooth' }); }
const paso = () => secciones[1].offsetTop - secciones[0].offsetTop;

/* ---- un fotograma ---- */
const rebote = (k) => 1 - Math.pow(1 - k, 3);
export function fotograma(dt) {
  const m = mundo, fijo = quieto.matches;
  reloj.t += dt; const t = reloj.t;
  uBrisa.value = fijo ? 0 : t;
  if (vuelo < 1) vuelo = fijo ? 1 : Math.min(1, vuelo + dt / M.entrada);
  pos.meta = lim((scrollY - secciones[0].offsetTop) / paso(), 0, N - 1);
  if (fijo) pos.s = Math.round(pos.meta);
  else pos.s += (pos.meta - pos.s) * (1 - Math.exp(-dt * M.suavidad));
  if (Math.abs(pos.meta - pos.s) < 0.0004) pos.s = pos.meta;
  uDia.value = pos.s * 0.018;

  /* cámara */
  raton.sx += (raton.x - raton.sx) * Math.min(1, dt * 4); raton.sy += (raton.y - raton.sy) * Math.min(1, dt * 4);
  let e = poseEn(pos.s);
  if (vuelo < 1) e = mezcla(m.aula, e, suave(vuelo));
  const yaw = e.yaw + raton.sx * 0.07 + (fijo ? 0 : Math.sin(t * 0.35) * 0.006), pit = e.pit - raton.sy * 0.045 + (fijo ? 0 : Math.sin(t * 0.27) * 0.004);
  camara.position.set(e.x + Math.sin(yaw) * Math.cos(pit) * e.d, Math.max(m.suelo + 6.2, e.y + Math.sin(pit) * e.d), Math.cos(yaw) * Math.cos(pit) * e.d);
  camara.lookAt(e.x, e.y, 0);
  camara.updateMatrixWorld();

  if (m.tele) m.tele.animar(dt, fijo);
  m.visitas.animar(dt, t, pos.s, fijo);

  /* sol: la zona con sombras sigue a la cámara */
  const S = e.d > 22 ? 34 : e.d > 13 ? 16 : 8.5;
  if (sol.shadow.camera.right !== S) {
    Object.assign(sol.shadow.camera, { left: -S, right: S, top: S, bottom: -S, near: 1, far: 120 });
    sol.shadow.camera.updateProjectionMatrix();
    sol.shadow.radius = 3.4 * 8.5 / S;
  }
  const g = S / 16;
  sol.target.position.set(Math.round(e.x / g) * g, Math.round(e.y / g) * g, S > 20 ? 8 : 0);
  sol.position.copy(sol.target.position).add(v1.set(0.5, 0.62, 0.9).normalize().multiplyScalar(60));

  /* robot y su línea */
  const i = Math.max(0, Math.min(Math.floor(pos.s), N - 2)), f = pos.s - i;
  const u = m.aparca[i] + (m.aparca[i + 1] - m.aparca[i]) * suave((f - 0.04) / 0.86), k = lim(u / m.largo, 0, 1);
  m.curva.getPointAt(k, v1); m.curva.getTangentAt(k, v2);
  robot.grupo.position.set(v1.x, v1.y, 0.012);
  const rumbo = Math.atan2(v2.y, v2.x);
  robot.grupo.rotation.z = rumbo;
  robot.derecho(rumbo);
  robot.mover(u, t, fijo ? 0.016 : dt, lim(raton.sx, -1, 1) * 0.6 * -Math.cos(rumbo));
  m.camino.poner(u + robot.cola * robot.grupo.scale.x);

  /* cada parada se escribe la primera vez que llegas */
  let activa = null;
  for (const P of m.paradas) {
    const cerca = Math.abs(pos.s - P.i) < 0.42 && vuelo > 0.72;
    if (P.t < 0 && (cerca || pos.s > P.i + 0.4)) P.t = 0;
    if (P.t >= 0 && P.t < P.total + LLEGA + 1) P.t += Math.abs(pos.s - P.i) > 0.9 ? dt * 4 : dt;
    if (fijo && P.t >= 0) P.t = P.total + LLEGA + 1;
    P.tinta.visible = P.t >= 0;
    if (P.t >= 0) P.tinta.poner(P.t - LLEGA);
    if (Math.abs(pos.s - P.i) < 0.5) activa = P;
    const ver = Math.abs(pos.s - P.i) < 1.6 || (TELE === N - 1 && pos.s > N - 1.95);   // camino de la tele se cruza toda la pizarra
    for (const o of P.objetos) {
      const lt = P.t - o.ini;
      o.piv.visible = lt > 0 && ver;
      if (!o.piv.visible) continue;
      const a = Math.min(1, lt / LLEGADA), b = rebote(a), tras = Math.max(0, lt - LLEGADA);
      /* al posarse, el papel levanta un poco el borde de abajo y se asienta. Siempre hacia fuera: hacia dentro se hundiría en la pizarra */
      const asienta = o.eje > 0 ? -12 * tras * tras * Math.exp(-11 * tras) : 0;
      if (o.brinco > 0) o.brinco = Math.max(0, o.brinco - dt / 0.7);
      const br = Math.sin((1 - o.brinco) * Math.PI) * (o.brinco > 0 ? 1 : 0);
      o.alzado += ((o.encima || o.arrastra ? 1 : 0) - o.alzado) * Math.min(1, dt * 12);
      o.piv.position.set(o.x0 + (o.dx || 0) + (1 - b) * 0.25, o.y0 + (o.dy || 0) - (1 - b) * 0.45, o.z + (1 - b) * 2 - asienta * 0.14 + br * 0.5 + o.alzado * (o.boton ? 0.035 : 0.12));
      const aire = fijo ? 0 : Math.sin(t * 1.1 + o.fase) * 0.5 + Math.sin(t * 2.3 + o.fase * 2) * 0.25;
      o.piv.rotation.set((1 - b) * -0.55 + asienta + (o.iman ? 0 : Math.min(0, -0.012 + aire * -0.012) - o.alzado * (o.boton ? 0.16 : 0)), (1 - b) * 0.22, o.giro + (1 - b) * 0.22 + (o.iman ? (1 - o.brinco) * (o.brinco > 0 ? Math.PI * 2 : 0) : aire * 0.0035));
      const ti = o.obj.userData.tinta;
      if (o.obj.userData.animar) o.obj.userData.animar(t, Math.max(0, lt), o.encima);
      if (ti) ti.poner(Math.max(0, lt));
    }
  }

  /* rotulador: sigue la tinta de la parada en la que estás y, al acabar, vuelve a la
     bandeja por el aire. Así nunca se queda en el camino del robot */
  const b = m.boli, pu = activa && activa.t >= 0 && activa.tinta.punta(Math.max(0, activa.t - LLEGA));
  escribe = !!pu;
  if (pu) {
    v1.set(activa.cx + pu.x, activa.cy + pu.y, activa.z + (pu.arriba ? 0.07 : 0.006));
    b.color = pu.color;
    if (b.p.distanceTo(v1) > 6) b.p.set(v1.x + 3.5, v1.y - 1, 6);
    b.p.lerp(v1, 1 - Math.exp(-dt * (b.p.distanceTo(v1) > 0.8 ? 11 : 42)));
    if (b.p.distanceTo(v1) < 0.8) b.p.z += (v1.z - b.p.z) * 0.5;
    const cr = lim(1 - Math.abs(v1.x - robot.grupo.position.x) / 3.2, 0, 1) * lim(1.6 - Math.abs(v1.y - robot.grupo.position.y) * 0.55, 0, 1);
    v2.set(0.42 + Math.sin(t * 9) * 0.03, -0.5 + cr * 1.1, 0.78).normalize();                        // cerca del robot se inclina hacia arriba
  } else {
    const d = Math.hypot(m.bandeja.x - b.p.x, m.bandeja.y - b.p.y);
    b.p.z += ((d > 1 ? 3.2 : m.bandeja.z + d * 2) - b.p.z) * (1 - Math.exp(-dt * 7));                // primero sube y luego va
    const kk = (1 - Math.exp(-dt * 4)) * (d > 1 ? lim((b.p.z - 1.6) / 0.8, 0, 1) : 1);
    b.p.x += (m.bandeja.x - b.p.x) * kk; b.p.y += (m.bandeja.y - b.p.y) * kk;
    v2.copy(d > 1 ? VOLANDO : TUMBADO);
  }
  b.q.slerp(q1.setFromUnitVectors(Y, v2), 1 - Math.exp(-dt * 7));
  if (m.boli.color) boli.userData.color(m.boli.color);
  boli.position.copy(m.boli.p); boli.quaternion.copy(m.boli.q);
  boli.visible = vuelo > 0.4;

  /* anclas sobre las notas */
  for (const l of m.enlaces) {
    const listo = l.q.piv.visible && l.P.t - l.q.ini > 0.45 && Math.abs(pos.s - l.P.i) < 0.45;
    if (listo !== l.listo) { l.listo = listo; l.a.classList.toggle('activa', listo); }
    if (!listo) { if (l.a.style.cssText) l.a.style.cssText = ''; continue; }
    const [w, h] = l.obj.userData.caja;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    l.obj.updateWorldMatrix(true, false);
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      v1.set(a * w / 2, b * h / 2, 0).applyMatrix4(l.obj.matrixWorld).project(camara);
      const X = (v1.x + 1) / 2 * ancho, Yy = (1 - v1.y) / 2 * alto;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Yy); y1 = Math.max(y1, Yy);
    }
    l.a.style.cssText = `transform:translate(${x0.toFixed(1)}px,${y0.toFixed(1)}px);width:${(x1 - x0).toFixed(1)}px;height:${(y1 - y0).toFixed(1)}px`;
  }
  doc.classList.toggle('en-final', pos.s > N - 1.3);
  doc.classList.toggle('empezado', pos.s > 0.15);
  apuntaIdiomas();
  render.render(escena, camara);
}

/* ---- tocar cosas: el robot hace trucos, la tele pasa de foto y los imanes, si quieres, se arrastran ---- */
const rayo = new T.Raycaster(), plano = new T.Plane(new T.Vector3(0, 0, 1), -0.06), p2 = new T.Vector2();
function apunta(ev) { p2.set((ev.clientX / ancho) * 2 - 1, 1 - (ev.clientY / alto) * 2); rayo.setFromCamera(p2, camara); }
function bajo(ev) {
  apunta(ev);
  if (rayo.intersectObject(robot.grupo, true).length) return 'robot';
  const c = rayo.intersectObjects(mundo.tocables.filter((o) => o.visible && o.parent.visible), true)[0];
  let o = c && c.object;
  while (o && !o.userData.dueno) o = o.parent;
  return o ? o.userData.dueno : null;
}
function interaccion() {
  let q = null, dx = 0, dy = 0, mov = 0;
  addEventListener('pointermove', (ev) => {
    if (ev.pointerType === 'mouse') { raton.x = (ev.clientX / ancho) * 2 - 1; raton.y = (ev.clientY / alto) * 2 - 1; }
    if (!mundo) return;
    if (q) {
      apunta(ev);
      if (rayo.ray.intersectPlane(plano, v1)) { q.dx = v1.x - dx; q.dy = v1.y - dy; mov += Math.abs(ev.movementX) + Math.abs(ev.movementY); }
    } else if (ev.pointerType === 'mouse') {
      const b = ev.target === lienzo || ev.target.closest('#recorrido') ? bajo(ev) : null;
      doc.classList.toggle('cogible', !!(b && b.iman));
      doc.classList.toggle('pulsable', b === 'robot' || !!(b && (b.tele || b.visita)));
    }
  }, { passive: true });
  lienzo.addEventListener('pointerdown', (ev) => {
    const b = bajo(ev); mov = 0;
    if (b && b.iman) {
      q = b; q.arrastra = true;
      if (rayo.ray.intersectPlane(plano, v1)) { dx = v1.x - (q.dx || 0); dy = v1.y - (q.dy || 0); }
      lienzo.setPointerCapture(ev.pointerId);
    }
  });
  const suelta = () => { if (q) { q.arrastra = false; if (mov < 5) q.brinco = 1; q = null; } };
  lienzo.addEventListener('pointerup', (ev) => {
    const b = q ? null : bajo(ev);
    if (b === 'robot') robot.saludar(escribe, quieto.matches);
    if (b && b.tele) b.tele.siguiente();
    if (b && b.visita) b.visita.tocar();
    suelta();
  });
  lienzo.addEventListener('pointercancel', () => { if (q) { q.arrastra = false; q = null; } });
  for (const l of mundo.enlaces) {
    const on = (v) => () => { l.q.encima = v; };
    l.a.onpointerenter = on(true); l.a.onpointerleave = on(false); l.a.onfocus = on(true); l.a.onblur = on(false);
  }
  addEventListener('keydown', (ev) => {
    const d = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[ev.key];
    if (d && !ev.ctrlKey && !ev.metaKey && !ev.altKey) { ev.preventDefault(); ir(lim(Math.round(pos.meta) + d, 0, N - 1)); }
  });
}

/* ---- ir y volver ---- */
const parada = (hash) => { const id = hash.slice(1); return secciones.findIndex((s) => s.id === (ANTES[id] || id)); };
const recuerda = (v) => { try { return v === undefined ? +sessionStorage.getItem('parada') : sessionStorage.setItem('parada', v); } catch { return 0; } };
/* si vuelves atrás o recargas, sigues donde estabas; si no, manda el #trozo de la dirección */
function llegada() {
  const como = performance.getEntriesByType('navigation')[0]?.type;
  return como === 'back_forward' || como === 'reload' ? recuerda() : parada(location.hash);
}
history.scrollRestoration = 'manual';
addEventListener('pagehide', () => recuerda(Math.round(pos.meta)));
/* los enlaces a un trozo de esta página viajan por la pizarra */
document.addEventListener('click', (ev) => {
  const a = !ev.defaultPrevented && ev.target.closest('a[href^="#"]'), i = a ? parada(a.hash) : -1;
  if (i >= 0) { ev.preventDefault(); ir(i); }
});
/* repetir la clase: se borra la pizarra y se vuelve a entrar por el aula */
function repetir(ev) {
  ev.preventDefault();
  doc.classList.add('cargando');
  setTimeout(() => {
    ir(0, true); pos.s = pos.meta = 0; vuelo = 0;
    for (const P of mundo.paradas) P.t = -1;
    doc.classList.remove('cargando');
  }, quieto.matches ? 0 : 900);
}
/* al cambiar de idioma sigues en la misma parada */
const idiomas = [...document.querySelectorAll('.idiomas a')].map((a) => [a, a.getAttribute('href')]);
let enIdioma = 0;
function apuntaIdiomas() {
  const i = Math.round(pos.meta);
  if (i === enIdioma) return;
  enIdioma = i;
  for (const [a, href] of idiomas) a.setAttribute('href', i ? `${href}#${PARADAS[i].id}` : href);
}

/* ---- arranque ---- */
let calidad = Math.min(devicePixelRatio || 1, 2), montando = false;
async function medida() {
  ancho = lienzo.clientWidth; alto = lienzo.clientHeight;
  const vertical = ancho / alto < 0.95;
  if (!mundo || mundo.vertical !== vertical) {
    if (montando) return;
    montando = true;
    const viejo = mundo;
    if (viejo) { escena.remove(viejo.grupo); viejo.enlaces.forEach((l) => l.a.remove()); mundo = null; }
    camara.fov = vertical ? 38 : 35;
    const nuevo = await montar(vertical);
    if (viejo) nuevo.paradas.forEach((P, i) => { P.t = viejo.paradas[i].t; });
    escena.add(nuevo.grupo); mundo = nuevo; montando = false;
    if (viejo) for (const l of mundo.enlaces) { l.a.onpointerenter = () => { l.q.encima = true; }; l.a.onpointerleave = () => { l.q.encima = false; }; }
  }
  camara.aspect = ancho / alto; camara.updateProjectionMatrix();
  render.setPixelRatio(calidad); render.setSize(ancho, alto, false);
  encuadrar();
}

/* pinta una vez todo lo que irá saliendo, aún con la pantalla de espera: así las fotos ya
   están en la tarjeta gráfica y no hay tirones cuando aparecen */
function calentar() {
  fotograma(0.0001);
  const m = mundo, ocultos = [];
  m.grupo.traverse((o) => { if (!o.visible) { ocultos.push(o); o.visible = true; } });
  render.render(escena, camara);
  for (const o of ocultos) o.visible = false;
}
async function empezar() {
  try { preparar(); } catch (e) { return sinPizarra(e); }
  await cargarLetra(recurso('letra.json'));
  await medida();
  interaccion();
  const h = llegada();
  if (h > 0) { ir(h, true); pos.s = h; vuelo = 1; }
  new ResizeObserver(() => medida()).observe(lienzo);
  await render.compileAsync(escena, camara);
  calentar();
  doc.classList.remove('cargando');
  if (new URLSearchParams(location.search).has('prueba')) { window.pizarra = { boli: () => boli, fotograma, pos, ir, mundo: () => mundo, vuela: (v) => { vuelo = v; }, render, robot: () => robot }; return; }

  /* si el dispositivo va justo, baja la resolución antes que la fluidez */
  let ant = performance.now(), lento = 0, n = 0;
  render.setAnimationLoop((ahora) => {
    const dt = Math.min(0.05, (ahora - ant) / 1000), ms = ahora - ant; ant = ahora;
    if (!mundo || document.hidden) return;
    fotograma(dt);
    if (ms < 200) { n++; if (ms > 25) lento++; }
    if (n === 90) {
      if (lento > 45 && calidad > 0.9) { calidad = Math.max(0.9, calidad * 0.8); render.setPixelRatio(calidad); render.setSize(ancho, alto, false); }
      else if (lento > 45 && sol.castShadow && sol.shadow.mapSize.x > 1024) { sol.shadow.mapSize.set(1024, 1024); sol.shadow.map?.dispose(); sol.shadow.map = null; }
      n = lento = 0;
    }
  });
}
empezar().catch(sinPizarra);
if (window.revisando && location.search !== '?prueba') import('./revisar.js');
