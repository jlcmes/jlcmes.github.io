/* BreakABot. Une las reglas (motor.js), el dibujo (escena.js), el sonido y los mandos.
   Se juega dentro de la clase 3D: pizarra/js/principal.js carga este archivo cuando el
   robot pregunta si quieres jugar, y le presta la escena, el robot y la pizarra. */
import { recurso, traducir } from '../../pizarra/js/base.js';
import { escribir } from '../../pizarra/js/tinta.js';
import { Vector3 } from '../../pizarra/js/three.min.js';
import { TEXTOS } from '../ajustes.js';
import { crearEscena } from './escena.js';
import { crearPartida } from './motor.js';
import { despierta, musica, otraMusica, queSuena, silencio, suena } from './sonidos.js';

const X = traducir(TEXTOS), raiz = document.createElement('div'), $ = (q) => raiz.querySelector(q);
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches, tactil = matchMedia('(pointer: coarse)').matches;
let escena, partida, estado = '', record = 0, alSalir = () => {}, ancho = 1, alto = 1;
try { record = +localStorage.getItem('juego-record') || 0; } catch { /* sin récord guardado */ }

/* ---- lo que va encima de la pizarra: marcador, mandos y paneles ---- */
raiz.id = 'juego';
raiz.innerHTML = `
  <div id="mando"></div><div id="flechas"></div><div id="palanca"><i></i></div>
  <div id="dispara"><svg viewBox="0 0 24 24"><path d="M5 9v6M9.5 6.5c2 3.2 2 7.8 0 11M14 4c3.2 4.8 3.2 11.2 0 16M18.5 2c4.4 6 4.4 14 0 20"/></svg></div>
  <div id="marcador">
    <div>
      <div class="post"><div id="puntos" role="img"></div><p id="oleada"></p></div>
      <span class="mejora" id="m-rapidez" style="--c:#2f6fd6" hidden><b></b></span><span class="mejora" id="m-potencia" style="--c:#dc3b2e" hidden><b></b></span>
    </div>
    <div class="redondos">
      <button id="sonido" type="button" aria-label="${X.sonido}"><svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path class="ondas" d="M15.5 9c1.4 1.8 1.4 4.2 0 6M18.5 6.5c2.8 3.4 2.8 7.6 0 11"/><path class="tacha" d="M16 9.5l5 5M21 9.5l-5 5"/></svg></button>
      <button id="pausa" type="button" aria-label="${X.pausa}"><svg viewBox="0 0 24 24"><path d="M9 6v12M15 6v12"/></svg></button>
    </div>
  </div>
  <section class="panel" id="parado"><p>${tactil ? X.tactil : X.teclas}</p><div class="botones"><button class="boton lleno" id="sigue" type="button">${X.sigue}</button><button class="boton vuelve" type="button">${X.clase}</button></div></section>
  <section class="panel" id="fin"><h2 role="img"></h2><div id="final" role="img"></div><p id="detalle"></p><div class="botones"><button class="boton lleno" id="otra" type="button">${X.otra}</button><button class="boton vuelve" type="button">${X.clase}</button></div></section>`;

/* textos con la letra del rotulador, en SVG */
function manuscrito(el, texto, tam = 34, grosor = 1.25) {
  const t = escribir(texto, { x: 0, y: 0, tam, grosor }), w = t.w + 8, h = tam * 1.22;
  const d = t.trazos.map((q) => { let s = ''; for (let i = 0; i < q.p.length; i += 2) s += `${i ? 'L' : 'M'}${(q.p[i] + 3).toFixed(1)} ${(-q.p[i + 1] + 1).toFixed(1)}`; return q.p.length === 2 ? s + 'l0.1 0' : s; }).join('');
  el.innerHTML = `<svg viewBox="0 0 ${w.toFixed(0)} ${h.toFixed(0)}" style="height:${(h / 16).toFixed(3)}rem" aria-hidden="true"><path d="${d}" stroke-width="${(t.trazos[0].r * 2).toFixed(2)}"/></svg>`;
  el.setAttribute('aria-label', texto);
}

/* ---- mandos ---- */
const mando = { x: 0, y: 0, dispara: false }, teclas = new Set(), dedos = new Map();
/* por su sitio en el teclado: en uno francés, WASD son ZQSD */
const TECLAS = { KeyW: [0, 1], ArrowUp: [0, 1], KeyS: [0, -1], ArrowDown: [0, -1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
const palanca = $('#palanca'), boton = $('#dispara'), RECORRIDO = 52;
function lee() {
  let x = 0, y = 0;
  for (const k of teclas) if (TECLAS[k]) { x += TECLAS[k][0]; y += TECLAS[k][1]; }
  const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; }
  let tiro = teclas.has('Space') || teclas.has('raton');
  for (const d of dedos.values()) if (d.que === 'mueve') { x = d.x; y = d.y; } else tiro = true;
  mando.x = x; mando.y = y; mando.dispara = tiro;
  boton.classList.toggle('pulsado', tiro);
}
addEventListener('keydown', (e) => {
  if (!estado) return;
  if (e.code === 'KeyP' || e.code === 'Escape') { if (estado === 'juego') pausa(); else if (estado === 'pausa') sigue(); return; }
  if (estado !== 'juego') return;
  if (TECLAS[e.code] || e.code === 'Space') { e.preventDefault(); teclas.add(e.code); lee(); }
});
addEventListener('keyup', (e) => { if (teclas.delete(e.code)) lee(); });
const zona = $('#mando');
zona.addEventListener('pointerdown', (e) => {
  if (estado !== 'juego') return;
  e.preventDefault();
  if (e.pointerType === 'mouse') { teclas.add('raton'); lee(); return; }
  zona.setPointerCapture(e.pointerId);
  const libre = ![...dedos.values()].some((d) => d.que === 'mueve');
  if (e.clientX < innerWidth * 0.55 && libre) {
    dedos.set(e.pointerId, { que: 'mueve', x0: e.clientX, y0: e.clientY, x: 0, y: 0 });
    palanca.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`; palanca.classList.add('activa'); palanca.firstElementChild.style.transform = '';
  } else dedos.set(e.pointerId, { que: 'dispara' });
  lee();
});
zona.addEventListener('pointermove', (e) => {
  const d = dedos.get(e.pointerId); if (!d || d.que !== 'mueve') return;
  let dx = e.clientX - d.x0, dy = e.clientY - d.y0; const m = Math.hypot(dx, dy);
  if (m > RECORRIDO) {                                                   // si el dedo se va lejos, la palanca le sigue
    const s = (m - RECORRIDO) / m; d.x0 += dx * s; d.y0 += dy * s; dx -= dx * s; dy -= dy * s;
    palanca.style.transform = `translate(${d.x0}px, ${d.y0}px)`;
  }
  const f = m < 7 ? 0 : 1 / RECORRIDO; d.x = dx * f; d.y = -dy * f;
  palanca.firstElementChild.style.transform = `translate(${dx}px, ${dy}px)`; lee();
});
/* sin tocarla, la palanca espera abajo a la izquierda, a la altura del botón de disparo */
function reposa() { palanca.classList.remove('activa'); palanca.style.transform = `translate(92px, ${innerHeight - 96}px)`; palanca.firstElementChild.style.transform = ''; }
const suelta = (e) => { teclas.delete('raton'); const d = dedos.get(e.pointerId); dedos.delete(e.pointerId); if (d && d.que === 'mueve') reposa(); lee(); };
zona.addEventListener('pointerup', suelta); zona.addEventListener('pointercancel', suelta); addEventListener('mouseup', () => { if (teclas.delete('raton')) lee(); });
zona.addEventListener('contextmenu', (e) => e.preventDefault());
const sueltaTodo = () => { teclas.clear(); dedos.clear(); reposa(); lee(); };

/* ---- pantallas ---- */
function cambia(a) { estado = a; raiz.dataset.estado = a; if (a !== 'juego') sueltaTodo(); }
/* o: { robot, W, H, vecinos } para la primera partida desde la clase; sin nada, otra partida donde estés */
let sitio = null;
function juega(o) {
  const nueva = !!o, { x, y, a } = nueva ? { x: o.robot.grupo.position.x, y: o.robot.grupo.position.y, a: o.robot.grupo.rotation.z } : partida.j;
  if (nueva) { sitio = { W: o.W, H: o.H }; escena.prepara(o); } else escena.vacia();
  partida = crearPartida({ ...sitio, inicio: { x, y, a }, vecinos: nueva ? o.vecinos : [] }); visto = {}; cambia('juego'); marcador(true);
  if (nueva) {                                                            // el nombre se escribe en la pizarra y luego llega la primera oleada
    partida.entre = 2.8; escena.enfoca(partida.j);
    const v = escena.vista, w = v.w * 0.86;
    escena.rotula(X.titulo, { x: escena.foco.x, y: escena.foco.y + v.h * 0.2, tam: Math.min(2.1, w / 4.6), ancho: w, escribe: quieto ? 0.01 : 0.9, dura: quieto ? 1.9 : 1.1, color: 'negro', z: 0.5 });
  } else { partida.entre = 1.8; suena.nota('superada'); }
}
function pausa() { if (estado !== 'juego') return; cambia('pausa'); musica(false); $('#sigue').focus(); }
function sigue() { cambia('juego'); }
function acaba() {
  cambia('fin'); musica(false); suena.nota('fin');
  const p = Math.round(partida.puntos), nuevo = p > record;
  if (nuevo) { record = p; try { localStorage.setItem('juego-record', p); } catch { /* no se guarda */ } }
  manuscrito($('#fin h2'), X.fin, 32); manuscrito($('#final'), `${p} ${X.puntos}`, 32);
  $('#detalle').textContent = `${X.oleada} ${partida.oleada}. ${nuevo ? X.nuevo : `${X.record}: ${record}`}`;
  setTimeout(() => { if (estado === 'fin') $('#otra').focus(); }, 600);
}

/* ---- marcador ---- */
let visto = {};
function marcador(todo) {
  const j = partida.j, p = Math.round(partida.puntos);
  const pon = (k, v, f) => { if (todo || visto[k] !== v) { visto[k] = v; f(v); } };
  pon('puntos', p, (v) => manuscrito($('#puntos'), String(v), 34));
  pon('oleada', partida.oleada, (v) => { $('#oleada').textContent = v ? `${X.oleada} ${v}` : ''; });
  pon('rapidez', j.rapidez, (v) => { $('#m-rapidez b').textContent = v; $('#m-rapidez').hidden = !v; });
  pon('potencia', j.potencia, (v) => { $('#m-potencia b').textContent = v; $('#m-potencia').hidden = !v; });
}
/* flechas en el borde hacia los robots que no se ven */
const flechas = Array.from({ length: 8 }, () => { const f = document.createElement('i'); f.className = 'flecha'; f.hidden = true; $('#flechas').append(f); return f; });
const v3 = new Vector3();
function avisa(camara) {
  let n = 0; const W = ancho, H = alto, m = 26;
  if (estado === 'juego') for (const e of partida.enemigos) {
    if (n >= flechas.length) break;
    v3.set(e.x, e.y, 0.2).project(camara);
    const x = ((v3.x + 1) / 2) * W, y = ((1 - v3.y) / 2) * H; if (x > -10 && x < W + 10 && y > -10 && y < H + 10) continue;
    const f = flechas[n++], a = Math.atan2(y - H / 2, x - W / 2);
    f.hidden = false; f.style.transform = `translate(${Math.min(W - m, Math.max(m, x))}px, ${Math.min(H - m, Math.max(m, y))}px) rotate(${a}rad)`;
  }
  for (; n < flechas.length; n++) flechas[n].hidden = true;
}

/* ---- bucle ---- */
function oye(lista) {
  for (const q of lista) {
    if (q.que === 'oleada') { suena.nota(q.jefe ? 'jefe' : 'oleada'); otraMusica(q.jefe, q.jefe ? 1.5 : 0.6); escena.rotula(q.jefe ? X.jefe : `${X.oleada} ${q.n}`, { x: escena.foco.x, y: escena.foco.y + escena.vista.h * 0.2, tam: Math.min(1.6, escena.vista.w / 6.5), ancho: escena.vista.w * 0.9, color: q.jefe ? 'rojo' : 'azul', escribe: 0.55, dura: 1.3 }); }
    else if (q.que === 'superada') { suena.nota('superada'); escena.rotula(X.superada, { x: escena.foco.x, y: escena.foco.y + escena.vista.h * 0.2, tam: Math.min(1.5, escena.vista.w / 6.5), color: 'verde', escribe: 0.35, dura: 1 }); }
    else if (q.que === 'coge') suena.nota('as');
    else if (q.que === 'desmonta') suena.rompe();
    else if (q.que === 'fin') { const esta = partida; setTimeout(() => { if (estado === 'juego' && partida === esta) acaba(); }, 900); }
    else if (suena[q.que]) suena[q.que]();
  }
  escena.sucesos(lista, X);
}
/* k: 0 en la clase, 1 ya jugando */
function paso(dt, k) {
  if (estado === 'juego' && !partida.fin) {
    const n = Math.ceil(dt / 0.0168); for (let i = 0; i < n; i++) oye(partida.actualiza(dt / n, mando));
    marcador();
  }
  escena.dibuja(estado === 'pausa' ? 0 : dt, partida, k, !!estado);
  musica(estado === 'juego' && !partida.fin && partida.oleada > 0, Math.min(1.35, 1 + partida.oleada * 0.02));
}

/* ---- lo que usa la clase ---- */
export async function crearJuego({ grupo, camara, render, mundo, salir }) {
  const css = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: recurso('../juego/estilo.css') });
  const puesto = new Promise((si) => { css.onload = css.onerror = si; });
  document.head.append(css); alSalir = salir;
  escena = crearEscena(quieto); grupo.add(escena.grupo);
  await Promise.all([puesto, render.compileAsync(escena.grupo, camara, mundo)]);
  document.body.append(raiz);
  for (const q of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(q, () => { if (estado) despierta(); }, true);
  $('#otra').addEventListener('click', () => juega()); $('#sigue').addEventListener('click', sigue); $('#pausa').addEventListener('click', pausa);
  raiz.querySelectorAll('.vuelve').forEach((b) => b.addEventListener('click', () => alSalir()));
  const s = $('#sonido'), ponSonido = (m) => { silencio(m); s.setAttribute('aria-pressed', String(!m)); try { localStorage.setItem('juego-mudo', m ? 1 : ''); } catch { /* nada */ } };
  let mudo = ''; try { mudo = localStorage.getItem('juego-mudo'); } catch { /* nada */ }
  ponSonido(!!mudo); s.addEventListener('click', () => { ponSonido(!silencio()); s.blur(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pausa(); }); addEventListener('blur', pausa);
  return {
    get activo() { return !!estado; },
    get acabada() { return estado === 'fin'; }, panel: () => $('#fin').offsetHeight,        // al acabar, la clase enfoca la tele
    pose: escena.pose, get sombra() { return escena.sombra; }, get lugar() { return partida.j; },
    medida(w, h) { ancho = w; alto = h; escena.medida(w, h, camara.fov); reposa(); },
    empieza(o) { despierta(); juega(o); }, paso, avisa: () => avisa(camara),
    para() { cambia(''); musica(false); avisa(camara); },                 // deja de jugar: la clase vuelve a su sitio…
    recoge() { escena.recoge(); },                                        // …y al llegar se quita todo lo del juego
    prueba: { mando, X, acaba, queSuena, escena, get partida() { return partida; }, get estado() { return estado; } },
  };
}
