/* Monta la pizarra y mueve la cámara y el robot con el scroll. */
import * as T from './three.min.js';
import { ANTES, PARADAS, TACTIL, TEXTOS, enlace, recurso } from './base.js';
import { CELDA, COLOR, LINEA, MOVIL, MOVIMIENTO as M, PROPORCION } from '../ajustes.js';
import { cargarLetra, crearTinta, escribir, medir, subrayado } from './tinta.js';
import { componer } from './componer.js';
import { crearAula } from './aula.js';
import { crearRobot } from './robot.js';
import { cartel } from './objetos.js';
import { rotuloNeon } from './neon.js';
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
  for (const f of e.fotos || []) { pon('p', `Foto: ${f.alt}`); if (f.texto) pon('p', f.texto); }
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
    const fotos = (e.fotos || []).filter((f) => f.url && !f.url.startsWith('#')).map((f) => ({ texto: f.pie || f.alt, url: f.url }));   // con #, solo en la pizarra
    for (const l of [...(e.enlaces || []), ...fotos, ...(e.tarjetas || []).map((t) => ({ texto: t.titulo, url: t.url }))]) {
      const a = document.createElement('a'); a.href = enlace(l.url); a.textContent = l.texto; a.className = 'boton'; d.append(a);
    }
  });
}

/* ---- escena ---- */
const v1 = new T.Vector3(), v2 = new T.Vector3(), mv = new T.Matrix4(), vista = new T.Frustum();
const YA = 1e6;                                        // toda la tinta está escrita desde el principio
const SOMBRAS = TACTIL ? MOVIL.sombras : 2048;
let render, escena, camara, sol, aula, robot, mundo = null;
const reloj = { t: 0 }, raton = { x: 0, y: 0, sx: 0, sy: 0 };

function preparar() {
  render = new T.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance' });
  render.shadowMap.enabled = true;
  render.shadowMap.autoUpdate = !TACTIL;
  render.shadowMap.type = T.PCFShadowMap;
  escena = new T.Scene();
  escena.background = new T.Color('#cfccc2');
  escena.environment = reflejos(render);
  escena.environmentIntensity = 0.7;
  camara = new T.PerspectiveCamera(35, 1, 0.3, 140);
  sol = new T.DirectionalLight('#fffaf2', 2.75);
  sol.castShadow = true;
  sol.shadow.mapSize.set(SOMBRAS, SOMBRAS);
  sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.012; sol.shadow.radius = 3.2 * SOMBRAS / 2048;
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
  const wt = 10.4, hueco = TELE >= 0 ? wt + (vertical ? 2.6 : 8) : 0;    // ancho de la tele y del sitio que ocupa con sus rótulos
  aula = crearAula(W, H, hueco, vertical);
  m.grupo.add(aula.grupo);
  m.suelo = aula.suelo;

  /* las paradas van en zigzag: izquierda a derecha, luego derecha a izquierda… */
  const centro = (i) => {
    const f = Math.floor(i / col), c = f % 2 ? col - 1 - (i % col) : i % col;
    return [(c - (col - 1) / 2) * V.paso, ((filas - 1) / 2 - f) * V.h, f % 2 ? -1 : 1];
  };
  const compuestas = await Promise.all(PARADAS.map((e, i) => (esTele(e) ? ponerTele(m, e, i, W / 2 + 0.42 + hueco / 2 - 0.1, wt) : componer(e, vertical, CASILLA[i]))));
  compuestas.forEach((c, i) => {
    if (i === TELE) { m.paradas.push(c); return; }
    const [cx, cy] = centro(CASILLA[i]), g = new T.Group();
    g.position.set(cx, cy, 0); m.grupo.add(g);
    const tinta = crearTinta(c.bloques);
    tinta.poner(YA); tinta.position.z = 0.005; g.add(tinta);
    const P = { i, g, cx, cy, objetos: [] };
    for (const o of c.objetos) colgar(m, P, o, c.enlaces.find((x) => x.obj === o.obj));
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
    else if (!primero) {                                              // una ese al cambiar de parada
      const bx = cx - (d * V.paso) / 2;
      for (let k = -6; k <= 6; k++) p3(bx + d * k * 0.13, y - Math.sin((k / 6) * Math.PI) * LINEA.curvas);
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

  /* la línea negra que sigue, dibujada entera desde el principio */
  const linea = m.curva.getSpacedPoints(Math.round(m.largo * 16)), tr = { p: linea.flatMap((v) => [v.x, v.y]), r: LINEA.ancho / 2, color: 'negro' };
  m.camino = crearTinta([{ trazos: [tr], ini: 0, dur: 1 }]); m.camino.poner(2);
  m.camino.position.z = 0.004; m.camino.renderOrder = 1; m.grupo.add(m.camino);

  robot = crearRobot(); m.grupo.add(robot.grupo);
  robot.grupo.scale.setScalar(vertical ? 0.92 : 1.12);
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
  if (ud.tinta) ud.tinta.poner(YA);
  P.objetos.push(q);
  ud.dueno = q;
  if (!o.iman || M.arrastrarImanes) m.tocables.push(o.obj);
  if (l) m.enlaces.push({ ...l, q, P, a: ancla(l, P.i) });
}

/* la última parada: la tele pasando fotos, un cartel encima y los enlaces en rótulos de neón.
   En pantallas anchas van a los lados; en el móvil, en fila entre el cartel y la tele */
async function ponerTele(m, e, i, x, w) {
  const h = (w * 9) / 16, v = m.vertical, y = m.suelo + (v ? 14.6 : 11.4), g = new T.Group(), tele = crearTele(e, w, v ? 0 : undefined);
  const en = e.enlaces || [], lado = v ? 2.2 : 2.6, mitad = v ? en.length : Math.ceil(en.length / 2);
  g.position.set(x, y, aula.fondo + 0.05); m.grupo.add(g); g.add(tele);
  const tam = Math.min(v ? 1.75 : 1.05, (w * 0.8) / medir(e.titulo, 1)), t = escribir(e.titulo, { x: 0, y: 0, tam, centro: true, grosor: 1.1 });
  const cw = t.w + tam * 1.1, ch = t.h + tam * 0.4, base = h / 2 + 0.42 + (v && en.length ? lado + 0.7 : 0), cy = base + ch / 2, c = cartel(cw, ch);
  c.position.set(0, cy, 0.12); g.add(c);          // por delante del cable
  for (const q of t.trazos) for (let k = 1; k < q.p.length; k += 2) q.p[k] += cy + t.h / 2;
  const tinta = crearTinta([{ trazos: t.trazos, ini: 0, dur: 0.9 }, { trazos: subrayado(-t.w * 0.46, cy - t.h / 2 + tam * 0.06, t.w * 0.9, e.color, tam * 0.05), ini: 1, dur: 0.25 }]);
  tinta.poner(YA); tinta.position.z = 0.14; g.add(tinta);
  tele.userData.dueno = { tele: tele.userData.tele };
  m.tocables.push(tele); m.tele = tele.userData.tele;
  const P = { i, g, cx: x, cy: y, objetos: [] };
  const rotulos = await Promise.all(en.map((l) => rotuloNeon(l, lado)));
  en.forEach((l, n) => {
    const primera = n < mitad, de = primera ? mitad : en.length - mitad, k = primera ? n : n - mitad, s = k - (de - 1) / 2;
    const px = v ? s * (w / de) : (primera ? -1 : 1) * (w / 2 + 0.75 + lado / 2) , py = v ? h / 2 + 0.62 + lado / 2 : -s * (lado + 0.7);
    colgar(m, P, { obj: rotulos[n], x: px, y: py, giro: 0, alza: 0, boton: true }, { ...l, obj: rotulos[n] });
  });
  const arriba = base + ch, abajo = h / 2 + (v ? 8 : 3);      // por debajo asoman los ordenadores
  P.marco = { w: v ? w * 1.5 : w + 2 * (lado + 3), h: arriba + abajo + 0.9, dx: v ? 1.8 : 1.5, dy: (arriba - abajo) / 2 };   // dx: hacia la ventana
  return P;
}

/* enlaces de verdad, colocados encima de las notas: así funcionan el teclado,
   abrir en otra pestaña y los lectores de pantalla */
function ancla(l, i) {
  const a = document.createElement('a');
  a.href = enlace(l.url); a.className = 'ancla'; a.setAttribute('aria-label', l.texto); a.title = l.texto;
  if (/^http/.test(l.url)) { a.target = '_blank'; a.rel = 'noopener'; }
  a.addEventListener('focus', () => { if (a.matches(':focus-visible') && Math.abs(pos.s - i) > 0.5) ir(i); });
  secciones[i].append(a);
  return a;
}

/* ---- cámara ---- */
let ancho = 1, alto = 1, encuadres = [];
/* en el móvil, la barra del navegador tapa un trozo del lienzo por abajo: esto mide lo que se ve seguro */
const seVe = document.createElement('div');
seVe.className = 'se-ve'; document.body.append(seVe);
const tapado = (px = 0) => (Math.max(0, alto - (seVe.offsetHeight || alto)) + px) / alto;   // lo que no se ve por abajo, de 0 a 1
function encuadrar() {
  const m = mundo, asp = ancho / alto, tan = Math.tan((camara.fov * Math.PI) / 360), barra = 58 / alto;
  /* abajo: parte de la pantalla que tapan la barra del navegador y, en la última parada, los botones */
  const dist = (w, h, abajo = 0) => Math.max(h / (2 * tan * (1 - barra - abajo)), w / (2 * tan * asp));
  m.marco = (i, abajo) => {
    const p = m.paradas[i], tele = p.marco;
    if (tele && alto < 480 && !m.vertical) abajo *= 0.75;             // móvil tumbado: los botones tapan ordenadores, y a cambio la tele sale más grande
    const d = tele ? dist(tele.w, tele.h, abajo) : dist(m.V.w * (m.vertical ? 1.0 : 1.02), m.V.h * 1.02, abajo);
    const y = p.cy + (tele ? tele.dy : 0) + tan * d * (barra - abajo);
    return tele ? { x: p.cx + tele.dx, y, d, yaw: -M.giroCamara * (m.vertical ? 0.4 : 1.1), pit: 0.02 }
      : { x: p.cx, y, d, yaw: (i % 2 ? 1 : -1) * M.giroCamara * (m.vertical ? 0.55 : 1), pit: 0.035 };
  };
  encuadres = m.paradas.map((p, i) => m.marco(i, tapado(i === N - 1 ? cierre.offsetHeight + 24 : 0)));
  /* el aula entera, de donde sale el vuelo de entrada. En el móvil la pizarra va arriba y debajo se ve la clase */
  const dF = dist(m.W * 1.1, m.H * 1.1);
  m.aula = m.vertical ? { x: 0.6, y: -tan * dF * 0.32, d: dF * 1.1, yaw: 0.2, pit: 0.15 }
    : { x: 2.4, y: -m.H * 0.13, d: dF * 1.22, yaw: 0.42, pit: 0.09 };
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
let cuadro = 0, posado = 0;                            // fotogramas dibujados, y segundos desde que acabó el vuelo
let vuelo = 0;                                         // 0 = en el aula, 1 = delante de la pizarra
export function ir(i, brusco) { scrollTo({ top: secciones[0].offsetTop + i * paso(), behavior: brusco || quieto.matches ? 'instant' : 'smooth' }); }
const paso = () => secciones[1].offsetTop - secciones[0].offsetTop;

/* ---- la pizarra en una foto: solo en el móvil y durante el vuelo de entrada ----
   Desde el fondo del aula se ven todas las paradas a la vez, y dibujarlas es lo que más cuesta. Mientras
   dura el vuelo, todas menos la primera se cambian por una foto de la pizarra hecha en ese momento */
let foto = null;
function ponFoto() {
  if (!TACTIL || !MOVIL.fotoPizarra || foto || quieto.matches) return;
  const m = mundo, { W, H, V } = m, w = Math.min(MOVIL.fotoPizarra, render.capabilities.maxTextureSize);
  const otras = m.paradas.filter((P) => P.i !== 0 && P.i !== TELE), estorban = [m.paradas[0].g, robot.grupo, m.camino, aula.mesas];
  const lienzoFoto = new T.WebGLRenderTarget(w, Math.round((w * H) / W), { type: T.HalfFloatType, samples: 4, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter });
  const deFrente = new T.OrthographicCamera(-W / 2, W / 2, H / 2, -H / 2, 0.1, 40);
  deFrente.position.z = 20;
  const veia = estorban.map((o) => o.visible);
  for (const o of estorban) o.visible = false;
  render.shadowMap.needsUpdate = true;
  render.setRenderTarget(lienzoFoto); render.render(escena, deFrente); render.setRenderTarget(null);
  estorban.forEach((o, i) => { o.visible = veia[i]; });
  const malla = new T.Group(), papel = new T.MeshBasicMaterial({ map: lienzoFoto.texture });
  for (const P of otras) {                               // un trozo de foto en cada casilla
    const g = new T.PlaneGeometry(V.paso, V.h), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, (P.cx + p.getX(i)) / W + 0.5, (P.cy + p.getY(i)) / H + 0.5);
    const o = new T.Mesh(g, papel);
    o.position.set(P.cx, P.cy, 0.003); malla.add(o);
    P.g.visible = false;
  }
  m.grupo.add(malla);
  render.shadowMap.needsUpdate = true;
  foto = () => {
    for (const P of otras) P.g.visible = true;
    m.grupo.remove(malla);
    for (const o of malla.children) o.geometry.dispose();
    papel.dispose(); lienzoFoto.dispose(); foto = null;
    render.shadowMap.needsUpdate = true;
  };
}
const quitaFoto = () => foto?.();

/* ---- un fotograma ---- */
/* dt: segundos que avanza la animación, sin saltos bruscos. real: los que han pasado de verdad, para que el
   vuelo de entrada no se alargue en un móvil lento */
export function fotograma(dt, real = dt) {
  const m = mundo, fijo = quieto.matches;
  reloj.t += dt; const t = reloj.t;
  uBrisa.value = fijo ? 0 : t;
  if (vuelo < 1) vuelo = fijo ? 1 : Math.min(1, vuelo + real / M.entrada);
  posado = vuelo < 1 ? 0 : posado + dt;
  pos.meta = lim((scrollY - secciones[0].offsetTop) / paso(), 0, N - 1);
  if (fijo) pos.s = Math.round(pos.meta);
  else pos.s += (pos.meta - pos.s) * (1 - Math.exp(-dt * M.suavidad));
  if (Math.abs(pos.meta - pos.s) < 0.0004) pos.s = pos.meta;
  uDia.value = pos.s * 0.018;
  if (vuelo === 1 || pos.s > 0.02) quitaFoto();

  /* si se está jugando, manda el juego: la cámara y el robot pasan de un sitio al otro sin cortes */
  const J = juego && (juego.activo || entra > 0) ? juego : null;
  if (J) entra = fijo ? +J.activo : lim(entra + (J.activo ? dt / 1.1 : -dt / 0.9), 0, 1);
  const k = J ? suave(entra) : 0;
  if (J) J.paso(dt, k);

  /* cámara */
  raton.sx += (raton.x - raton.sx) * Math.min(1, dt * 4); raton.sy += (raton.y - raton.sy) * Math.min(1, dt * 4);
  let e = poseEn(pos.s);
  if (vuelo < 1) e = mezcla(m.aula, e, suave(vuelo));
  if (J) {                                             // al acabar la partida, la cámara se va a la tele con sus fotos y sus pósits
    if (J.activo) alFin = fijo ? +(J.acabada && TELE >= 0) : lim(alFin + (J.acabada && TELE >= 0 ? dt / 1.6 : -dt / 1.1), 0, 1);
    e = mezcla(e, alFin > 0 ? mezcla(J.pose, m.marco(TELE, tapado((J.panel() || panel) + 24)), suave(alFin)) : J.pose, k);
    panel = J.panel() || panel;
  }
  const mece = 1 - k, yaw = e.yaw + (raton.sx * 0.07 + (fijo ? 0 : Math.sin(t * 0.35) * 0.006)) * mece, pit = e.pit + (-raton.sy * 0.045 + (fijo ? 0 : Math.sin(t * 0.27) * 0.004)) * mece;
  camara.position.set(e.x + Math.sin(yaw) * Math.cos(pit) * e.d, Math.max(m.suelo + 6.2 - k * 9, e.y + Math.sin(pit) * e.d), Math.cos(yaw) * Math.cos(pit) * e.d);
  camara.lookAt(e.x, e.y, 0);
  camara.updateMatrixWorld();
  /* las mesas: al jugar, la cámara baja y quedarían delante; y mirando la pizarra de cerca no se ven, así que no se dibujan */
  aula.mesas.visible = (!J || alFin > 0) && vista.setFromProjectionMatrix(mv.multiplyMatrices(camara.projectionMatrix, camara.matrixWorldInverse)).intersectsBox(aula.mesas.userData.caja);

  if (m.tele) m.tele.animar(dt, fijo, posado < 1);
  if (k < 1 && !foto) m.visitas.animar(dt, t, pos.s, fijo);
  if (J) for (const v of m.visitas.lista) { v.g.visible = !J.activo && k < 0.5; v.g.scale.setScalar(v.escala * suave(1 - k * 2) + 0.001); }   // se han ido a jugar

  /* sol: la zona con sombras sigue a la cámara */
  const S = k > 0.5 && alFin < 0.5 ? J.sombra : e.d > 22 ? 34 : e.d > 13 ? 16 : m.vertical ? 5.2 : 8.5;   // en el móvil se ve menos ancho: más juntas, más nítidas
  if (sol.shadow.camera.right !== S) {
    Object.assign(sol.shadow.camera, { left: -S, right: S, top: S, bottom: -S, near: 1, far: 120 });
    sol.shadow.camera.updateProjectionMatrix();
    sol.shadow.radius = 3.4 * 8.5 / S * SOMBRAS / 2048;
    render.shadowMap.needsUpdate = true;
  }
  const g = S / 16;
  sol.target.position.set(Math.round(e.x / g) * g, Math.round(e.y / g) * g, S > 20 ? 8 : 0);
  sol.position.copy(sol.target.position).add(v1.set(0.5, 0.62, 0.9).normalize().multiplyScalar(60));

  /* el robot, siguiendo su línea */
  const i = Math.max(0, Math.min(Math.floor(pos.s), N - 2)), f = pos.s - i;
  const u = m.aparca[i] + (m.aparca[i + 1] - m.aparca[i]) * suave((f - 0.04) / 0.86);
  if (!J || !J.activo) {
    const kr = lim(u / m.largo, 0, 1); m.curva.getPointAt(kr, v1); m.curva.getTangentAt(kr, v2);
    let rumbo = Math.atan2(v2.y, v2.x);
    if (J) { const j = J.lugar; v1.x += (j.x - v1.x) * k; v1.y += (j.y - v1.y) * k; rumbo += Math.atan2(Math.sin(j.a - rumbo), Math.cos(j.a - rumbo)) * k; }
    robot.grupo.position.set(v1.x, v1.y, 0.012 + k * 0.06);
    robot.grupo.rotation.z = rumbo;
    robot.derecho(rumbo);
    robot.mover(u, t, fijo ? 0.016 : dt, lim(raton.sx, -1, 1) * 0.6 * -Math.cos(rumbo));
  }
  if (globo.classList.contains('abierto')) colocaGlobo();

  /* las cosas colgadas se mecen un poco; solo hace falta mover las que se ven de cerca */
  for (const P of m.paradas) {
    if (J && P.i !== TELE) P.g.scale.z = 1 - 0.9 * k;                    // al jugar, todo se queda plano para poder pasar por encima
    if (P.puesta && !(alFin > 0 && P.i === TELE) && (k === 1 || Math.abs(pos.s - P.i) > 1.6)) continue;
    P.puesta = true;
    for (const o of P.objetos) {
      if (o.brinco > 0) o.brinco = Math.max(0, o.brinco - dt / 0.7);
      const br = Math.sin((1 - o.brinco) * Math.PI) * (o.brinco > 0 ? 1 : 0);
      o.alzado += ((o.encima || o.arrastra ? 1 : 0) - o.alzado) * Math.min(1, dt * 12);
      o.piv.position.set(o.x0 + (o.dx || 0), o.y0 + (o.dy || 0), o.z + br * 0.5 + o.alzado * (o.boton ? 0.035 : 0.12));
      const aire = fijo ? 0 : Math.sin(t * 1.1 + o.fase) * 0.5 + Math.sin(t * 2.3 + o.fase * 2) * 0.25;
      o.piv.rotation.set(o.iman ? 0 : Math.min(0, -0.012 + aire * -0.012) - o.alzado * (o.boton ? 0.16 : 0), 0, o.giro + (o.iman ? (1 - o.brinco) * (o.brinco > 0 ? Math.PI * 2 : 0) : aire * 0.0035));
      if (o.obj.userData.animar) o.obj.userData.animar(t, t + 2.4, o.encima);
    }
  }

  /* anclas sobre las notas */
  for (const l of m.enlaces) {
    const listo = J ? J.acabada && alFin > 0.95 && l.P.i === TELE : vuelo > 0.9 && Math.abs(pos.s - l.P.i) < 0.45;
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
  if (J) J.avisa();
  if (J && !J.activo && entra === 0) finJuego();
  /* en el móvil, con todo quieto o durante el vuelo, las sombras se recalculan solo de vez en cuando. Si el robot
     se mueve, en cada fotograma: si no, su sombra se queda atrás */
  const corre = vuelo === 1 && (pos.s !== pos.meta || J);
  if (TACTIL && (corre || ++cuadro % MOVIL.sombrasCada === 0)) render.shadowMap.needsUpdate = true;
  render.render(escena, camara);
}

/* ---- globo del robot: solo sale si BreakABot no ha podido arrancar ---- */
const globo = document.createElement('div');
globo.className = 'globo'; globo.setAttribute('role', 'alert');
globo.innerHTML = '<p></p><button class="boton" type="button"></button>';
globo.children[1].textContent = TEXTOS.cerrar;
globo.children[1].addEventListener('click', () => avisa(''));
document.body.append(globo);
let avisoEn = 0;
/* con un texto, abre el globo; sin texto, lo cierra */
function avisa(texto) {
  if (texto) { globo.children[0].textContent = texto; avisoEn = pos.meta; colocaGlobo(); }
  globo.classList.toggle('abierto', !!texto);
}
/* encima del robot, sin salirse de la pantalla. Si te vas a otra parada, se quita */
function colocaGlobo() {
  if (Math.abs(pos.meta - avisoEn) > 0.25) { avisa(''); return; }
  const w = globo.offsetWidth, h = globo.offsetHeight, m = 10;
  v1.copy(robot.grupo.position); v1.y += 0.42; v1.z = 0.3; v1.project(camara);
  const rx = ((v1.x + 1) / 2) * ancho, x = lim(rx - w / 2, m, ancho - w - m), y = lim(((1 - v1.y) / 2) * alto - h - 14, 66, alto - h - m);
  globo.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
  globo.style.setProperty('--pico', `${lim(rx - x, 26, w - 26).toFixed(1)}px`);
}

/* ---- BreakABot: se juega en esta misma pizarra, encima de lo escrito ----
   Se entra tocando el robot, su captura en la parada de juegos o con la dirección acabada en #breakabot */
const AQUI = '#breakabot';
let juego = null, preparando = null, entra = 0, alFin = 0, panel = 180, conSombra = [];
/* se carga al ir a jugar, así que la web no pesa más por tener el juego */
function preparaJuego() {
  return preparando ||= import('../../juego/js/principal.js')
    .then((x) => x.crearJuego({ grupo: escena, camara, render, mundo: escena, salir }))
    .then((j) => { j.medida(ancho, alto); return (juego = j); });
}
async function jugar() {
  robot.atento = true;                                                   // mientras carga, abre los ojos
  try { await preparaJuego(); } catch (e) {
    preparando = null; console.warn('BreakABot:', e);
    avisa(TEXTOS.sinJuego + (window.revisando ? `. Revisa juego/ajustes.js: ${e.message}` : '')); return;
  } finally { robot.atento = false; }
  avisa('');
  if (juego.activo || !mundo || montando) return;
  quitaFoto();
  if (entra > 0) finJuego();
  if (location.hash !== AQUI) history.pushState({ juego: true }, '', AQUI);
  doc.classList.add('jugando');
  for (const P of mundo.paradas) if (P.i !== TELE) P.g.traverse((o) => { if (o.castShadow) { o.castShadow = false; conSombra.push(o); } });   // planos no hacen sombra
  juego.empieza({ robot, W: mundo.W, H: mundo.H, vecinos: mundo.visitas.lista.map((v) => ({ tipo: v.que.que, x: v.P.cx + v.x, y: v.P.cy + v.y, a: v.a, tam: v.escala })) });
}
/* volver: con el botón del juego o con el de atrás del navegador */
function salir() { if (history.state?.juego) history.back(); else { history.replaceState(null, '', location.pathname + location.search); dejaJuego(); } }
function dejaJuego() { if (juego?.activo) { juego.para(); doc.classList.remove('jugando'); } }
function finJuego() {
  entra = alFin = 0; juego.recoge();
  for (const o of conSombra) o.castShadow = true;
  conSombra = [];
  medida();                                                              // por si se ha girado el móvil jugando
}
addEventListener('popstate', () => { if (location.hash === AQUI) jugar(); else dejaJuego(); });

/* ---- tocar cosas: el robot empieza BreakABot, la tele pasa de foto y los imanes, si quieres, se arrastran ---- */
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
  let q = null, dx = 0, dy = 0, mov = 0, enRobot = false;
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
    const b = bajo(ev); mov = 0; enRobot = b === 'robot';
    if (b && b.iman) {
      q = b; q.arrastra = true;
      if (rayo.ray.intersectPlane(plano, v1)) { dx = v1.x - (q.dx || 0); dy = v1.y - (q.dy || 0); }
      lienzo.setPointerCapture(ev.pointerId);
    }
  });
  const suelta = () => { if (q) { q.arrastra = false; if (mov < 5) q.brinco = 1; q = null; } };
  lienzo.addEventListener('pointerup', (ev) => {
    const b = q ? null : bajo(ev);
    if (juego?.activo) { if (b && b.tele) b.tele.siguiente(); return; }
    avisa('');
    if (b === 'robot' && enRobot) { robot.saluda(); jugar(); }           // hay que pulsar y soltar en el robot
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
    if (juego?.activo) return;
    if (ev.key === 'Escape') avisa('');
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
addEventListener('pagehide', () => { recuerda(Math.round(pos.meta)); avisa(''); });
/* los enlaces a un trozo de esta página viajan por la pizarra */
document.addEventListener('click', (ev) => {
  const a = !ev.defaultPrevented && ev.target.closest('a[href^="#"]');
  if (a && a.hash === AQUI) { ev.preventDefault(); jugar(); return; }
  const i = a ? parada(a.hash) : -1;
  if (i >= 0) { ev.preventDefault(); ir(i); }
});
/* repetir la clase: se vuelve a entrar por el aula */
function repetir(ev) {
  ev.preventDefault();
  doc.classList.add('cargando');
  setTimeout(() => {
    ir(0, true); pos.s = pos.meta = 0; vuelo = 0;
    fotograma(0.0001); ponFoto();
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
const TOPE = Math.min(devicePixelRatio || 1, TACTIL ? MOVIL.resolucion : 2);
let calidad = TACTIL ? Math.min(TOPE, MOVIL.resolucionInicial) : TOPE, montando = false;
async function medida() {
  ancho = lienzo.clientWidth; alto = lienzo.clientHeight;
  const vertical = ancho / alto < 0.95;
  if (!mundo || (mundo.vertical !== vertical && !(juego && (juego.activo || entra > 0)))) {   // la pizarra no cambia de forma a media partida
    if (montando) return;
    montando = true;
    const viejo = mundo;
    if (viejo) { quitaFoto(); escena.remove(viejo.grupo); viejo.enlaces.forEach((l) => l.a.remove()); mundo = null; }
    camara.fov = vertical ? 38 : 35;
    const nuevo = await montar(vertical);
    escena.add(nuevo.grupo); mundo = nuevo; montando = false;
    if (viejo) for (const l of mundo.enlaces) { l.a.onpointerenter = () => { l.q.encima = true; }; l.a.onpointerleave = () => { l.q.encima = false; }; }
  }
  camara.aspect = ancho / alto; camara.updateProjectionMatrix();
  render.setPixelRatio(calidad); render.setSize(ancho, alto, false);
  if (juego) juego.medida(ancho, alto);
  encuadrar();
}

/* manda ya las fotos a la tarjeta gráfica: así no hay tirones al llegar a cada parada */
function calentar() {
  mundo.grupo.traverse((o) => { for (const m of [o.material].flat()) if (m && m.map && m.map.image) render.initTexture(m.map); });
  fotograma(0.0001);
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
  if (vuelo < 1) ponFoto();
  doc.classList.remove('cargando');
  if (location.hash === AQUI) jugar();
  if (new URLSearchParams(location.search).has('prueba')) { window.pizarra = { jugar, salir, juego: () => juego, entra: () => entra, camara: () => camara, fotograma, pos, ir, mundo: () => mundo, vuela: (v) => { vuelo = v; }, render, robot: () => robot }; return; }

  /* si el dispositivo va justo, baja la resolución antes que la fluidez. En el móvil se entra con
     menos resolución y solo sube, al acabar el vuelo, si ha ido fluido (50 fotogramas por segundo o más) */
  const cambiaCalidad = (c) => { calidad = c; render.setPixelRatio(c); render.setSize(ancho, alto, false); };
  let ant = performance.now(), lento = 0, n = 0, suma = 0, volando = vuelo < 1;
  render.setAnimationLoop((ahora) => {
    const dt = Math.min(0.05, (ahora - ant) / 1000), ms = ahora - ant; ant = ahora;
    if (!mundo || document.hidden) return;
    fotograma(dt, Math.min(0.12, ms / 1000));
    if (ms < 500) { n++; suma += ms; if (ms > 25) lento++; }
    if (volando) {
      if (vuelo < 1) return;
      volando = false;
      if (TACTIL && suma / n < 20) cambiaCalidad(TOPE);
      n = lento = suma = 0;
    } else if (n >= 90 || (n >= 10 && suma > 1000)) {       // cada segundo, o cada 90 fotogramas si va muy fluido
      if (lento > n / 2 && calidad > 0.9) cambiaCalidad(Math.max(0.9, calidad * 0.8));
      else if (lento > n / 2 && sol.castShadow && sol.shadow.mapSize.x > 1024) { sol.shadow.mapSize.set(1024, 1024); sol.shadow.map?.dispose(); sol.shadow.map = null; }
      n = lento = suma = 0;
    }
  });
}
empezar().catch(sinPizarra);
if (window.revisando && location.search !== '?prueba') import('./revisar.js');
