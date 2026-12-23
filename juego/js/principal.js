/* Une las reglas (motor.js), el dibujo (escena.js), el sonido y los mandos. */
import { recurso, traducir } from '../../pizarra/js/base.js';
import { cargarLetra, escribir } from '../../pizarra/js/tinta.js';
import { ENEMIGOS, TEXTOS } from '../ajustes.js';
import { crearEscena } from './escena.js';
import { crearPartida } from './motor.js';
import { musica, silencio, suena } from './sonidos.js';

const $ = (q) => document.querySelector(q), doc = document.documentElement, X = traducir(TEXTOS);
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches, tactil = matchMedia('(pointer: coarse)').matches, prueba = new URLSearchParams(location.search).has('prueba');
const lienzo = $('#escena');
let escena, partida, estado = 'espera', record = 0;
try { record = +localStorage.getItem('juego-record') || 0; } catch { /* sin récord guardado */ }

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
  if (e.code === 'KeyP' || e.code === 'Escape') { if (estado === 'juego') pausa(); else if (estado === 'pausa') sigue(); return; }
  if (estado !== 'juego') return;
  if (TECLAS[e.code] || e.code === 'Space') { e.preventDefault(); teclas.add(e.code); lee(); }
});
addEventListener('keyup', (e) => { teclas.delete(e.code); lee(); });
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
const suelta = (e) => { teclas.delete('raton'); const d = dedos.get(e.pointerId); dedos.delete(e.pointerId); if (d && d.que === 'mueve') palanca.classList.remove('activa'); lee(); };
zona.addEventListener('pointerup', suelta); zona.addEventListener('pointercancel', suelta); addEventListener('mouseup', () => { teclas.delete('raton'); lee(); });
zona.addEventListener('contextmenu', (e) => e.preventDefault());
const sueltaTodo = () => { teclas.clear(); dedos.clear(); palanca.classList.remove('activa'); lee(); };

/* ---- pantallas ---- */
function cambia(a) { estado = a; doc.dataset.estado = a; if (a !== 'juego') sueltaTodo(); }
function portada() {
  partida = crearPartida(); partida.j.y = -1.5; partida.j.cabeza = Math.PI / 2 + 0.25;
  const pon = (tipo, x, y, id) => partida.enemigos.push({ id, tipo, talla: 1, c: ENEMIGOS[tipo], vida: ENEMIGOS[tipo].vida, x, y, a: Math.atan2(-1.5 - y, -x), cae: 1, salto: 0, avance: 0, giro: 0 });
  pon('dosruedas', -2.6, 0, 1); pon('siguelineas', 2.7, 0.1, 2); pon('bicho', 0.2, 0.75, 3);
  const ancho = Math.min(escena.vista.w * 0.86, 15), tam = Math.min(1.5, ancho / 5.6);
  tituloTinta = escena.rotula(X.titulo, { x: 0, y: escena.vista.h > escena.vista.w ? 3.9 : 2.75, tam, ancho, escribe: quieto ? 0.01 : 1.5, dura: 1e9 });
  escena.portada = escena.vista.h > escena.vista.w ? 0.2 : -0.35;
}
let tituloTinta = null;
function juega() {
  if (tituloTinta) { tituloTinta.t = Math.max(tituloTinta.t, tituloTinta.escribe); tituloTinta.dura = tituloTinta.t - tituloTinta.escribe; tituloTinta = null; }
  escena.vacia(); partida = crearPartida(); visto = {}; cambia('juego'); suena.nota('superada'); marcador(true);
}
function pausa() { if (estado !== 'juego') return; cambia('pausa'); musica(false); $('#sigue').focus(); }
function sigue() { cambia('juego'); }
function acaba() {
  cambia('fin'); musica(false); suena.nota('fin');
  const p = Math.round(partida.puntos), nuevo = p > record;
  if (nuevo) { record = p; try { localStorage.setItem('juego-record', p); } catch { /* no se guarda */ } }
  manuscrito($('#fin h2'), X.fin, 40); manuscrito($('#final'), `${p} ${X.puntos}`, 52);
  $('#detalle').textContent = `${X.oleada} ${partida.oleada}. ${nuevo ? X.nuevo : `${X.record}: ${record}`}`;
  setTimeout(() => $('#otra').focus(), 600);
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
function avisa() {
  let n = 0; const W = escena.ancho, H = escena.alto, m = 26;
  if (estado === 'juego') for (const e of partida.enemigos) {
    if (n >= flechas.length) break;
    const [x, y] = escena.pantalla(e.x, e.y); if (x > -10 && x < W + 10 && y > -10 && y < H + 10) continue;
    const f = flechas[n++], a = Math.atan2(y - H / 2, x - W / 2);
    f.hidden = false; f.style.transform = `translate(${Math.min(W - m, Math.max(m, x))}px, ${Math.min(H - m, Math.max(m, y))}px) rotate(${a}rad)`;
  }
  for (; n < flechas.length; n++) flechas[n].hidden = true;
}

/* ---- bucle ---- */
function oye(lista) {
  for (const q of lista) {
    if (q.que === 'oleada') { suena.nota(q.jefe ? 'jefe' : 'oleada'); escena.rotula(q.jefe ? X.jefe : `${X.oleada} ${q.n}`, { x: escena.foco.x, y: escena.foco.y + escena.vista.h * 0.2, tam: Math.min(1.6, escena.vista.w / 6.5), ancho: escena.vista.w * 0.9, color: q.jefe ? 'rojo' : 'azul', escribe: 0.55, dura: 1.3 }); }
    else if (q.que === 'superada') { suena.nota('superada'); escena.rotula(X.superada, { x: escena.foco.x, y: escena.foco.y + escena.vista.h * 0.2, tam: Math.min(1.5, escena.vista.w / 6.5), color: 'verde', escribe: 0.35, dura: 1 }); }
    else if (q.que === 'coge') suena.nota('as');
    else if (q.que === 'desmonta') suena.rompe();
    else if (q.que === 'fin') setTimeout(acaba, prueba ? 0 : 900);
    else if (suena[q.que]) suena[q.que]();
  }
  escena.sucesos(lista, X);
}
function paso(dt) {
  if (estado === 'juego' && !partida.fin) {
    const n = Math.ceil(dt / 0.0168); for (let i = 0; i < n; i++) oye(partida.actualiza(dt / n, mando));
    marcador();
  }
  escena.dibuja(estado === 'pausa' ? 0 : dt, partida, estado === 'juego' || estado === 'pausa' || estado === 'fin');
  avisa();
  if (!prueba) musica(estado === 'juego' && !partida.fin, Math.min(1.35, 1 + partida.oleada * 0.02));
}

let calidad = Math.min(devicePixelRatio || 1, 2);
async function empezar() {
  $('.barra').classList.add('sobre');
  await cargarLetra(recurso('letra.json'));
  escena = await crearEscena(lienzo, quieto);
  const mide = () => escena.medida(lienzo.clientWidth, lienzo.clientHeight, calidad);
  mide(); new ResizeObserver(mide).observe(lienzo);
  portada(); escena.calienta(partida);
  document.querySelectorAll('[data-texto]').forEach((b) => { b.textContent = X[b.dataset.texto]; });
  document.querySelectorAll('[data-etiqueta]').forEach((b) => b.setAttribute('aria-label', X[b.dataset.etiqueta]));
  $('#reglas').textContent = X.reglas; $('#como').textContent = tactil ? X.tactil : X.teclas;
  $('#juega').addEventListener('click', juega); $('#otra').addEventListener('click', juega); $('#sigue').addEventListener('click', sigue); $('#pausa').addEventListener('click', pausa);
  const s = $('#sonido'), ponSonido = (m) => { silencio(m); s.setAttribute('aria-pressed', String(!m)); try { localStorage.setItem('juego-mudo', m ? 1 : ''); } catch { /* nada */ } };
  let mudo = ''; try { mudo = localStorage.getItem('juego-mudo'); } catch { /* nada */ }
  ponSonido(!!mudo); s.addEventListener('click', () => { ponSonido(!silencio()); s.blur(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pausa(); }); addEventListener('blur', () => { if (!prueba) pausa(); });
  cambia('portada'); doc.classList.remove('cargando');
  /* ?prueba: el juego avanza a mano desde la consola, para probarlo por programa */
  if (prueba) { window.juego = { paso, escena, juega, acaba, mando, X, get partida() { return partida; }, set estado(v) { cambia(v); }, get estado() { return estado; } }; escena.dibuja(0.016, partida, false); return; }
  let ant = performance.now(), n = 0, lento = 0;
  escena.render.setAnimationLoop((ahora) => {
    const ms = ahora - ant; ant = ahora;
    if (document.hidden) return;
    paso(Math.min(0.05, ms / 1000));
    if (ms < 200) { n++; if (ms > 24) lento++; }                         // si va justo, menos resolución antes que menos fluidez
    if (n === 80) { if (lento > 36 && calidad > 0.85) { calidad = Math.max(0.85, calidad * 0.8); mide(); } n = lento = 0; }
  });
}
empezar().catch((e) => { console.warn('El juego no puede arrancar:', e); window.falla(e.message); });
