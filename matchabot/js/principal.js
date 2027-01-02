/* Une todo: la primera pantalla, la sala, los mandos, los bloques y el bucle del juego */
import { cargarLetra, escribir } from '../../pizarra/js/tinta.js';
import { leerMelodia, sonido, tocar } from '../../pizarra/js/musica.js';
import { recurso } from '../../pizarra/js/base.js';
import { EQUIPOS, JUEGOS, PARTIDA, ROBOTS, SONIDO, TITULO } from '../ajustes.js';
import { ESCENARIOS, PODERES } from '../escenarios.js';
import { piensa } from './bots.js';
import { ICONOS } from './decorado.js';
import { crearEscena } from './escena.js';
import { Interprete } from './interprete.js';
import { aRumbo, color, crearPartida, direccion, distancia, empieza, equipoDe, fisica, gira, linea, NPOD, reglas, tengo, ultrasonido, vencedor, VUELTAS } from './mundo.js';
import { despierta, musica, otra, queSuena, silencia } from './ambiente.js';
import { idioma, IDIOMAS, traducir } from './idioma.js';
import { TEXTOS } from '../textos.js';
import { crearPanelEntreno } from './panel-entreno.js';
import { conecta, limpiaCodigo } from './red.js';
import { apodo, nuevoApodo, Sala } from './sala.js';

/* t('clave', a, b): el texto en el idioma elegido, con {0} y {1} cambiados por a y b */
const T = traducir(TEXTOS), t = (k, ...v) => T[k].replace(/\{(\d)\}/g, (_, i) => v[i]);
for (const e of document.querySelectorAll('[data-t]')) e.textContent = T[e.dataset.t];
for (const e of document.querySelectorAll('[data-a]')) e.setAttribute('aria-label', T[e.dataset.a]);
for (const e of document.querySelectorAll('[data-p]')) e.placeholder = T[e.dataset.p];
await cargarLetra(recurso('letra.json'));                        // la escena también escribe a mano
const $ = (id) => document.getElementById(id), cuerpo = document.body, NJUE = Object.keys(JUEGOS);
const guarda = { lee(k, d) { try { return JSON.parse(localStorage.getItem('matchabot.' + k)) ?? d; } catch { return d; } }, pon(k, v) { try { localStorage.setItem('matchabot.' + k, JSON.stringify(v)); } catch { /* sin sitio donde guardar */ } } };
const crea = (tag, texto, clase) => { const e = document.createElement(tag); if (texto !== undefined) e.textContent = texto; if (clase) e.className = clase; return e; };

const yo = { nom: guarda.lee('apodo', null) || nuevoApodo(), modelo: guarda.lee('modelo', 'coche') };
if (!ROBOTS[yo.modelo]) yo.modelo = 'coche'; guarda.pon('apodo', yo.nom);
let practica = guarda.lee('practica', false) === true, juego = guarda.lee('juego', 'futbol'), red = null, sala = null, mudo = guarda.lee('mudo', false), mando = guarda.lee('mando', 'directo'), demo = null;
if (!JUEGOS[juego]) juego = 'futbol';
let esce = guarda.lee('escenario', 1), camara = guarda.lee('camara', ''), piEsc = '';     // camara vacía: la que mejor vaya con el escenario
let conMusica = guarda.lee('musica', true);

/* ---- sonidos ---- */
const CANTOS = { gol: leerMelodia('do5 mi5 sol5 do6:3', 0.09), pita: leerMelodia('la5:2 - la5:4', 0.07), tic: leerMelodia('mi5', 0.12), ya: leerMelodia('mi6:3', 0.12), fin: leerMelodia('la5:2 - la5:2 - la5:6', 0.08), fuera: leerMelodia('mi5 do5 la4:2', 0.08), lata: leerMelodia('sol5 do6:2', 0.07), coge: leerMelodia('mi5 sol5 si5', 0.05), usa: leerMelodia('do5 sol5 do6 mi6', 0.045) };
const canta = (q) => { if (!mudo) tocar(typeof q === 'string' ? CANTOS[q] : q, SONIDO.efectos); };
function golpe(f0 = 320, f1 = 80) {
  if (mudo) return;
  try { const c = sonido(), o = c.createOscillator(), g = c.createGain(), a = c.currentTime; o.type = 'triangle'; o.frequency.setValueAtTime(f0, a); o.frequency.exponentialRampToValueAtTime(f1, a + 0.12); g.gain.setValueAtTime(0.25 * SONIDO.efectos, a); g.gain.exponentialRampToValueAtTime(0.001, a + 0.14); o.connect(g).connect(c.destination); o.start(a); o.stop(a + 0.15); } catch { /* sin sonido se juega igual */ }
}
/* el ruido de desmontarse, el mismo de BreakABot */
function crujido() {
  if (mudo) return;
  try {
    const c = sonido(), t = c.currentTime, v = SONIDO.efectos, une = (o, g0, d) => { const g = c.createGain(); g.gain.setValueAtTime(g0 * v, t); g.gain.exponentialRampToValueAtTime(0.0008, t + d); o.connect(g).connect(c.destination); };
    const b = c.createBuffer(1, c.sampleRate * 0.35, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = c.createBufferSource(), f = c.createBiquadFilter(); s.buffer = b; f.type = 'lowpass'; f.frequency.setValueAtTime(3200, t); f.frequency.exponentialRampToValueAtTime(120, t + 0.32); s.connect(f); une(f, 0.42, 0.32); s.start(t); s.stop(t + 0.34);
    const o = c.createOscillator(); o.type = 'square'; o.frequency.setValueAtTime(520, t); o.frequency.exponentialRampToValueAtTime(70, t + 0.26); une(o, 0.09, 0.26); o.start(t); o.stop(t + 0.28);
  } catch { /* sin sonido se juega igual */ }
}

/* ---- la primera pantalla ---- */
const DIBUJO = {
  futbol: '<circle cx="24" cy="24" r="15"/><path d="M24 16l7 5-3 8h-8l-3-8zM24 9v7M38 20l-7 1M33 36l-5-7M15 36l5-7M10 20l7 1"/>',
  sumo: '<circle cx="24" cy="24" r="18"/><path d="M10 19h10v10H10zM21 24h13M34 24l-5-5M34 24l-5 5"/>',
  latas: '<path d="M16 12h16v26H16zM16 17h16M16 33h16M20 8h8l4 4M20 8l-4 4"/>',
  carrera: '<path d="M12 42V7M12 8c8-4 14 5 25 1v17c-11 4-17-5-25-1M20 7v18M29 10v17M12 17c8-4 14 5 25 1"/>',
};
function pintaJuegos() {
  $('juegos').replaceChildren(...NJUE.map((k) => {
    const b = crea('button', undefined, 'nota'), J = JUEGOS[k]; b.style.setProperty('--c', J.color); b.setAttribute('aria-pressed', k === juego);
    b.innerHTML = `<svg viewBox="0 0 48 48" fill="none" stroke="#16181b" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${DIBUJO[k]}</svg>`;
    b.append(crea('b', J.nombre), crea('small', J.lema)); b.onclick = () => { juego = k; guarda.pon('juego', k); pintaJuegos(); nuevaDemo(); }; return b;
  }));
  if (!ESCENARIOS[juego][esce]) esce = 0;
  $('escenarios').replaceChildren(...ESCENARIOS[juego].map((E, i) => { const b = crea('button', E.nombre); b.setAttribute('aria-pressed', i === esce); b.onclick = () => { esce = i; guarda.pon('escenario', i); pintaJuegos(); nuevaDemo(); }; return b; })); $('esc-nota').textContent = ESCENARIOS[juego][esce].nota;
}
/* partida o práctica: vale para cualquier juego */
function pintaModo() {
  $('modos').replaceChildren(...[false, true].map((k) => { const b = crea('button', k ? T.practica : T.modoPartida); b.setAttribute('aria-pressed', k === practica); b.onclick = () => { practica = k; guarda.pon('practica', k); pintaModo(); }; return b; }));
  $('modo-nota').textContent = practica ? T.modoPracticaNota : T.modoPartidaNota; $('solo').textContent = practica ? T.practicarSolo : T.practicar;
}
function nuevaDemo() { demo = crearPartida(juego, 3, 90, esce); const m = Object.keys(ROBOTS); demo.robots.forEach((q, i) => { q.modelo = m[(i * 2 + 1) % m.length]; }); empieza(demo); demo.cuenta = 0.4; }
const avisa = (v) => { $('aviso').hidden = !v; $('aviso').textContent = v || ''; if (v) $('aviso').scrollIntoView({ block: 'nearest' }); };

const vistas = new Map();
function pintaLista() {
  const ya = performance.now(); for (const [c, v] of vistas) if (ya - v.t > 6500) vistas.delete(c);
  const l = [...vistas].filter(([, v]) => v.hum < 2 * v.n).sort((a, b) => a[1].fase - b[1].fase);
  const firma = JSON.stringify(l.map(([c, v]) => [c, v.j, v.esc, v.n, v.hum, v.fase, v.prac])); if (firma !== pintaLista.f) {
    pintaLista.f = firma;
    $('partidas').replaceChildren(...l.map(([c, v]) => { const li = crea('li'), b = crea('button'), i = crea('i'), d = crea('span'), J = JUEGOS[v.j]; i.style.setProperty('--c', J.color); d.append(crea('b', `${J.nombre}, ${v.prac ? T.practica.toLowerCase() : t('contra', v.n)}`), crea('small', `${ESCENARIOS[v.j][v.esc].nombre} · ${apodo(v.nom)}${v.fase ? ` · ${T.empezada}` : ''}`)); b.append(i, d, crea('em', `${v.hum}/${2 * v.n}`)); b.onclick = () => entra(c); li.append(b); return li; }));
  }
  $('sin-partidas').hidden = l.length > 0;
  $('sin-partidas').textContent = red?.tipo === 'local' || (red?.vivo && !red.vivo()) || (!red && performance.now() > 14000) ? T.sinRed : red ? T.ninguna : T.conectando;
}
const listo = conecta().then((r) => {
  red = r; pintaLista();
  red.lista((c, d) => { const e = (v, a, b) => Number.isInteger(v) && v >= a && v <= b; if (!Array.isArray(d) || !e(d[0], 0, 3) || !e(d[1], 1, 4) || !e(d[2], 0, 8) || !Array.isArray(d[4]) || !e(d[4][0], 0, 15) || !e(d[4][1], 0, 15) || !e(d[4][2], 0, 99) || vistas.size > 60) return; vistas.set(c, { t: performance.now(), j: NJUE[d[0]], n: d[1], hum: d[2], prac: d[6] === 1, fase: d[3] ? 1 : 0, nom: d[4], esc: ESCENARIOS[NJUE[d[0]]][d[5]] ? d[5] : 0 }); if (!sala) pintaLista(); });
  return r;
});
setInterval(() => { if (!sala) pintaLista(); }, 1000);

let ocupado = false;
async function abreSala(codigo, conf, solo) {
  if (ocupado) return; ocupado = true; avisa(solo ? '' : T.conectando);
  try {
    if (!solo) { if (!await Promise.race([listo, new Promise((s) => setTimeout(s, 10000))])) { avisa(T.sinRed); return; } codigo ||= red.codigo(); }
    const s = new Sala(solo ? null : red, codigo, yo, conf); s.solo = solo;
    if (!await s.abre()) { avisa(T.noExiste); return; }
    avisa(''); sala = s; faseVista = ''; s.alCambiar = pintaSala; vista('sala'); pintaSala(); $('panel').scrollTop = 0;
  } finally { ocupado = false; }
}
const nueva = (pub, solo) => abreSala(null, { juego, esc: esce, n: PARTIDA.porEquipo, min: PARTIDA.minutos, bots: true, pub, prac: practica }, solo);
const entra = (c) => abreSala(c, null);
$('crea-codigo').onclick = () => nueva(false); $('crea-lista').onclick = () => nueva(true); $('solo').onclick = () => nueva(false, true);
$('entrar').onsubmit = (e) => { e.preventDefault(); const c = limpiaCodigo($('pon-codigo').value); if (c) entra(c); else avisa(T.malCodigo); };
function sal() { if (!sala) return; const entrenaba = sala.entreno; if (entrenaba) panelE.sal(); sala.cierra(); sala = null; para(); if (entrenaba) { cargaPrograma(programa); if (editor) { editor.caja(false); editor.pon(programaDe()); } } silencia(); vista('inicio'); nuevaDemo(); pintaLista(); }

/* ---- la sala ---- */
/* con el móvil en horizontal, la sala se abre a pantalla completa y el panel sale con el botón de ajustes */
const apaisado = matchMedia('(max-height: 480px) and (orientation: landscape)'); let plegado = null;
const panelDe = (v) => (v === 'partido' || (v === 'sala' && (plegado ?? apaisado.matches)) ? 'nada' : v);
function ponPanel(q) { cuerpo.dataset.panel = q; $('b-bloques').setAttribute('aria-pressed', q === 'bloques'); $('b-ajustes').setAttribute('aria-pressed', q === 'sala'); $('b-salir').setAttribute('aria-label', q === 'bloques' && cuerpo.dataset.vista === 'entreno' ? T.eLista : q === 'entreno' ? T.eVolver : T.salir); }
function vista(v) { cuerpo.dataset.vista = v; $('inicio').hidden = v !== 'inicio'; $('entreno').hidden = $('encargo').hidden = v !== 'entreno'; $('sala').hidden = v === 'inicio' || v === 'entreno'; if (v === 'inicio') plegado = null; if (cuerpo.dataset.panel !== 'bloques' || v === 'inicio') ponPanel(panelDe(v)); }
apaisado.addEventListener('change', () => { if (cuerpo.dataset.vista === 'sala' && cuerpo.dataset.panel !== 'bloques') ponPanel(panelDe('sala')); });
$('b-ajustes').onclick = () => { if (cuerpo.dataset.panel === 'bloques') editor?.cierra(); if (cuerpo.dataset.vista === 'partido') { plegado = false; sala.reune(); ponPanel('sala'); return; } plegado = cuerpo.dataset.panel === 'sala'; ponPanel(panelDe('sala')); };
let faseVista = '';
function pintaSala() {
  if (!sala?.p || sala.entreno) return;
  const { conf, plazas, p, manda } = sala, J = JUEGOS[conf.juego], fase = p.fase;
  $('ayuda').hidden = fase === 'juega' || fase === 'pausa' || fase === 'fin';
  if (fase !== faseVista) {
    const antes = faseVista; faseVista = fase;
    if (fase === 'espera') { vista('sala'); } else if (antes === 'espera' || !antes) vista('partido');
    if (fase === 'juega' && antes === 'cuenta') { canta('ya'); if (corriendo) inter.empieza(); }
    if (fase === 'fin') { silencia(); canta('fin'); }
    if (fase === 'cuenta') otra();
  }
  $('codigo').textContent = sala.solo ? T.solo : sala.codigo; $('que-codigo').textContent = sala.solo ? (conf.prac ? T.modoPracticaNota : T.modoPartidaNota) : conf.pub ? T.codigoLista : T.codigoPasa; $('copiar').hidden = $('b-codigo').hidden = !!sala.solo; if (!$('b-codigo').classList.contains('hecho')) $('b-codigo').textContent = sala.codigo;
  $('sala-juego').textContent = `${J.nombre}, ${conf.prac ? T.practica.toLowerCase() : t('contra', conf.n)}`; $('sala-lema').textContent = `${ESCENARIOS[conf.juego][conf.esc].nombre}. ${J.lema}.`;
  if (piEsc !== conf.juego) { piEsc = conf.juego; $('a-esc').replaceChildren(...ESCENARIOS[conf.juego].map((E, i) => new Option(E.nombre, i))); } $('a-esc').value = conf.esc; pintaCamara(); pintaMapa();
  $('accion').textContent = J.accion; $('ayuda-accion').textContent = J.accion.toLowerCase();
  const mia = sala.plaza;
  $('equipos').replaceChildren(...[0, 1].map((e) => {
    const d = crea('div', undefined, 'equipo'), ul = crea('ul'); d.style.setProperty('--e', EQUIPOS[e].color); d.append(crea('h3', EQUIPOS[e].nombre), ul);
    const suyos = plazas.slice(e * conf.n, (e + 1) * conf.n);
    suyos.forEach((q, i) => ul.append(crea('li', q.id ? apodo(q.nom || [0, 0, 0]) + (e * conf.n + i === mia ? ` ${T.tuEnLista}` : '') : sala.conBots ? T.bot : T.libre, q.id ? (e * conf.n + i === mia ? 'yo' : '') : 'bot')));
    if (mia >= 0 && equipoDe(p, mia) !== e && suyos.some((q) => !q.id)) { const b = crea('button', T.pasar, 'enlace'); b.onclick = () => sala.yoCambio({ equipo: e }); d.append(b); }
    return d;
  }));
  $('mi-apodo').textContent = apodo(yo.nom);
  $('robots').replaceChildren(...Object.entries(ROBOTS).map(([k, r]) => { const b = crea('button'); b.append(crea('span', r.nombre), crea('small', r.nota)); b.setAttribute('aria-pressed', k === yo.modelo); b.onclick = () => { yo.modelo = k; guarda.pon('modelo', k); sala.yoCambio({ modelo: k }); pintaSala(); }; return b; }));
  $('ajustes').hidden = !manda; $('a-juego').value = conf.juego; $('a-n').value = conf.n; $('a-min').value = conf.min; $('a-bots').checked = conf.bots; $('a-modo').value = +!!conf.prac; $('a-bots').parentNode.hidden = $('a-min').parentNode.hidden = !!conf.prac; cuerpo.toggleAttribute('data-practica', !!conf.prac && manda);
  for (const b of [$('empezar'), $('b-empezar')]) { b.disabled = !manda; b.textContent = manda ? (conf.prac ? T.empezarPractica : T.empezar) : T.esperaAnfitrion; }
  ponEjemplos();
}
$('a-juego').append(...NJUE.map((k) => new Option(JUEGOS[k].nombre, k))); for (const e of $('a-n').options) e.textContent = t('contra', e.value); $('a-min').append(...PARTIDA.opcionesMinutos.map((m) => new Option(`${m} min`, m)));
$('a-juego').onchange = (e) => { sala.cambia({ juego: e.target.value, esc: ESCENARIOS[e.target.value][sala.conf.esc] ? sala.conf.esc : 0 }); }; $('a-esc').onchange = (e) => sala.cambia({ esc: +e.target.value }); $('a-n').onchange = (e) => { const n = +e.target.value; if (sala.humanos() > 2 * n) { pregunta(T.muchos, null); e.target.value = sala.conf.n; return; } sala.cambia({ n }); };
$('a-min').onchange = (e) => sala.cambia({ min: +e.target.value }); $('a-bots').onchange = (e) => sala.cambia({ bots: e.target.checked }); $('a-modo').onchange = (e) => sala.cambia({ prac: e.target.value === '1' });
$('a-mando').value = mando; $('a-mando').onchange = (e) => { mando = e.target.value; guarda.pon('mando', mando); };
$('otro-apodo').onclick = () => { yo.nom = nuevoApodo(); guarda.pon('apodo', yo.nom); sala.yoCambio({ nom: yo.nom }); pintaSala(); };
$('empezar').onclick = $('b-empezar').onclick = () => { sonido(); sala.empieza(); };
$('salir').onclick = sal;
$('a-musica').checked = conMusica; $('a-musica').onchange = (e) => { conMusica = e.target.checked; guarda.pon('musica', conMusica); };
for (const q of ['pointerdown', 'pointerup', 'keydown']) addEventListener(q, despierta, true);
/* los idiomas: recarga la página en el elegido, sin perder el código de la sala */
$('idiomas').append(...Object.entries(IDIOMAS).map(([k, n]) => { const a = crea('a', k.toUpperCase()); a.href = `?lang=${k}`; a.title = n; a.lang = k; a.setAttribute('aria-label', n); if (k === idioma) a.setAttribute('aria-current', 'true'); a.onclick = (e) => { e.preventDefault(); try { localStorage.setItem('matchabot.idioma', k); } catch { /* va en la dirección */ } if (window.claude) { location.reload(); return; } const u = new URL(location.href); u.searchParams.set('lang', k); location.replace(u); }; return a; }));
$('b-salir').onclick = async () => { if (sala?.entreno && cuerpo.dataset.panel === 'bloques') { cierraBloques(); return; } if (sala?.entreno || sala?.p.fase === 'espera' || await pregunta(T.seguroSalir, false)) sal(); };
$('copiar').onclick = $('b-codigo').onclick = async () => { const c = $('b-codigo'), dice = (s) => { $('copiar').textContent = c.textContent = s; c.classList.add('hecho'); }, enlace = !window.claude && /^https?:/.test(location.protocol) ? `${location.origin}${location.pathname}#room-${sala.codigo}` : sala.codigo; try { await navigator.clipboard.writeText(enlace); dice(enlace === sala.codigo ? T.copiado : T.enlaceCopiado); } catch { dice(T.noCopia); } setTimeout(() => { $('copiar').textContent = T.copiar; c.classList.remove('hecho'); if (sala) c.textContent = sala.codigo; }, 1800); };
for (const b of [$('b-sonido'), $('i-sonido')]) { b.onclick = () => { mudo = !mudo; guarda.pon('mudo', mudo); for (const o of [$('b-sonido'), $('i-sonido')]) o.setAttribute('aria-pressed', !mudo); }; b.setAttribute('aria-pressed', !mudo); }

/* un cuadro de diálogo propio. valor: texto → pide otro; null → solo avisa; false → sí o no */
function pregunta(texto, valor) {
  const d = $('dialogo'), i = $('d-valor'); $('d-texto').textContent = String(texto); i.hidden = typeof valor !== 'string'; i.value = valor || ''; d.querySelector('[value=no]').hidden = valor === null;
  return new Promise((si) => { d.returnValue = 'no'; d.onclose = () => { const ok = d.returnValue === 'si'; si(typeof valor === 'string' ? (ok ? i.value : null) : ok); }; d.showModal(); if (!i.hidden) i.select(); });
}
$('dialogo').querySelector('form').onsubmit = (e) => { e.preventDefault(); $('dialogo').close(e.submitter?.value || 'si'); };
$('dialogo').querySelector('[value=no]').type = 'button'; $('dialogo').querySelector('[value=no]').onclick = () => $('dialogo').close('no');

/* ---- mandos: teclas, palanca y botones ---- */
const teclas = new Set(), FL = { ArrowUp: 'w', ArrowDown: 's', ArrowLeft: 'a', ArrowRight: 'd', KeyW: 'w', KeyS: 's', KeyA: 'a', KeyD: 'd' };
const escribe = (e) => e.target.closest?.('input, select, textarea, dialog, .blocklyWidgetDiv, .blocklyDropDownDiv');
addEventListener('keydown', (e) => {
  if (!sala || escribe(e) || e.ctrlKey || e.metaKey || e.altKey) return;
  if (sala.entreno && !/^(Digit|Numpad)[12]$|^KeyC$/.test(e.code)) return;      // en el entrenamiento no se conduce
  if (FL[e.code]) { teclas.add(FL[e.code]); e.preventDefault(); e.stopPropagation(); }
  else if (e.code === 'Space') { if (!e.repeat && cuerpo.dataset.panel !== 'sala') acciona(); if (cuerpo.dataset.panel !== 'sala') { e.preventDefault(); e.stopPropagation(); } }
  else if (e.code === 'KeyE' && !e.repeat) usa(); else if (e.code === 'KeyC' && !e.repeat) otraCamara();
  else if (/^Digit[12]$|^Numpad[12]$/.test(e.code) && !e.repeat) boton(e.code.slice(-1));
}, true);
addEventListener('keyup', (e) => { if (FL[e.code]) teclas.delete(FL[e.code]); }); addEventListener('blur', () => teclas.clear());
let dedo = null, px = 0, py = 0;
const pal = $('palanca'), bola = pal.firstElementChild;
const mueveP = (e) => { const r = pal.getBoundingClientRect(), R = r.width / 2; px = (e.clientX - r.left - R) / R; py = -(e.clientY - r.top - R) / R; const m = Math.hypot(px, py); if (m > 1) { px /= m; py /= m; } bola.style.transform = `translate(${px * R * 0.62}px, ${-py * R * 0.62}px)`; };
const sueltaP = (e) => { if (e.pointerId !== dedo) return; dedo = null; px = py = 0; bola.style.transform = ''; };
pal.addEventListener('pointerdown', (e) => { dedo = e.pointerId; pal.setPointerCapture(dedo); mueveP(e); e.preventDefault(); }); pal.addEventListener('pointermove', (e) => { if (e.pointerId === dedo) mueveP(e); }); pal.addEventListener('pointerup', sueltaP); pal.addEventListener('pointercancel', sueltaP);
function acciona() { sala?.accion(); }
function usa() { if (sala?.mio?.pw && sala.p.fase !== 'cuenta') { canta('usa'); sala.usa(); } }
$('b-poder').addEventListener('pointerdown', (e) => { e.preventDefault(); usa(); });
/* las cámaras */
const CAMARAS = { pista: T.camPista, tercera: T.camTercera, primera: T.camPrimera };
const camaraAhora = () => camara || (sala?.p?.e.grande ? 'tercera' : 'pista');
function pintaCamara() { $('a-camara').value = camaraAhora(); cuerpo.dataset.camara = camaraAhora(); }
function ponCamara(c) { camara = c; guarda.pon('camara', c); pintaCamara(); const r = $('rotulo'); r.textContent = CAMARAS[c]; r.classList.remove('va'); void r.offsetWidth; r.classList.add('va'); }
function otraCamara() { const l = Object.keys(CAMARAS); ponCamara(l[(l.indexOf(camaraAhora()) + 1) % l.length]); }
$('a-camara').append(...Object.entries(CAMARAS).map(([k, v]) => new Option(v, k))); $('a-camara').onchange = (e) => ponCamara(e.target.value); $('b-camara').onclick = otraCamara;
function boton(n) { if (corriendo) inter.boton(n); }
$('accion').addEventListener('pointerdown', (e) => { e.preventDefault(); sonido(); acciona(); }); $('b1').addEventListener('pointerdown', () => boton('1')); $('b2').addEventListener('pointerdown', () => boton('2'));
$('juego').addEventListener('contextmenu', (e) => e.preventDefault());
/* lo que piden las manos: [izquierda, derecha] o null si no tocan nada */
function manos() {
  let x = px, y = py; if (teclas.size) { x = (teclas.has('d') ? 1 : 0) - (teclas.has('a') ? 1 : 0); y = (teclas.has('w') ? 1 : 0) - (teclas.has('s') ? 1 : 0); }
  const m = Math.min(1, Math.hypot(x, y)); if (m < 0.14 || !sala.mio || sala.entreno) return null;
  if (mando === 'tanque' || camaraAhora() !== 'pista') { const c = (v) => Math.round(Math.max(-100, Math.min(100, v * 100))); return [c(y + x * 0.7), c(y - x * 0.7)]; }
  return aRumbo(sala.mio, escena.arriba - Math.atan2(x, y), 100 * m);
}

/* ---- bloques ---- */
let motor = [0, 0], editor = null, corriendo = false, programa = guarda.lee('programa', null);
const P = () => sala?.p, I = () => sala?.plaza ?? -1, si = (f, d) => (P() && P().robots[I()] ? f(P(), I()) : d);
const inter = new Interprete({
  motores(l, r) { motor = [Math.round(l), Math.round(r)]; }, accion: acciona, usa, poder: () => !!sala?.mio?.pw, led(c) { if (sala) sala.led = c; }, nota(n) { canta(leerMelodia(n, 0.18)); },
  ultrasonido: () => si(ultrasonido, 400), color: () => si(color, 'verde'), linea: (l) => si((p, i) => linea(p, i, l), false), direccion: (q) => si((p, i) => direccion(p, i, q), 0), distancia: (q) => si((p, i) => distancia(p, i, q), 400), tengo: () => si(tengo, false),
  rumbo: () => si((p, i) => Math.round(-gira(p.robots[i].a - (equipoDe(p, i) ? Math.PI : 0)) * 180 / Math.PI) || 0, 0), tiempo: () => Math.ceil(P()?.t || 0),
});
function cargaPrograma(json) { inter.carga(json); for (const n of ['1', '2']) $('b' + n).hidden = !inter.pilas.some((b) => b.type === 'r_al_boton' && b.fields.N === n); }
function para() { corriendo = false; if (sala?.entreno) sala.para(); inter.para(); motor = [0, 0]; if (sala) sala.led = 0; pintaCorre(); }
function pintaCorre() { $('correr').setAttribute('aria-pressed', corriendo); $('correr').textContent = corriendo ? T.parar : T.ejecutar; }
$('correr').onclick = () => { sonido(); if (corriendo) { para(); if (sala?.entreno) panelE.pintaEstado(); } else if (!sala?.entreno || (editor && panelE.intenta(editor.lee()))) { corriendo = true; inter.empieza(); pintaCorre(); } };
async function abreBloques() {
  ponPanel('bloques');
  if (editor) { requestAnimationFrame(() => editor.ajusta()); return; }
  if (abreBloques.va) return; abreBloques.va = true;
  try {
    const m = await import('./bloques.js'); EJ = m; ponEjemplos();
    editor = await m.crearEditor($('blockly'), { pregunta, alCambiar(j) { if (sala?.entreno) { panelE.apunta(j); cargaPrograma(j); if (corriendo) { para(); panelE.pintaEstado(); } return; } programa = j; guarda.pon('programa', j); cargaPrograma(j); if (corriendo) inter.empieza(); } });
    editor.caja(!!sala?.entreno); editor.pon(programaDe()); cargaPrograma(editor.lee());
    new ResizeObserver(() => editor.ajusta()).observe($('taller'));
  } catch (e) { console.error(e); $('blockly').textContent = T.sinBloques; abreBloques.va = false; }
}
let EJ = null;
/* lo que toca enseñar en el editor: lo de la misión, lo último que se hizo o un ejemplo */
const programaDe = () => (sala?.entreno ? panelE.programa || EJ.VACIO : programa || EJ.EJEMPLOS[sala && !sala.entreno ? sala.conf.juego : 'futbol'][0][1]);
function ponEjemplos() {
  if (!EJ || !sala) return; const j = sala.conf.juego; if (ponEjemplos.j === j) return; ponEjemplos.j = j;
  const g = (rotulo, l, k) => { const o = document.createElement('optgroup'); o.label = rotulo; o.append(...l.map((n, i) => new Option(n, `${k}:${i}`))); return o; };
  $('ejemplos').replaceChildren(new Option(T.programas, ''), new Option(T.deCero, 'cero'), ...(EJ.EJEMPLOS[j] ? [g(t('ejemplosDe', JUEGOS[j].nombre), EJ.EJEMPLOS[j].map((e) => e[0]), j)] : []));
}
$('ejemplos').onchange = async (e) => { const v = e.target.value; e.target.value = ''; if (!v || !editor) return; if (editor.ws.getAllBlocks(false).length > 1 && !await pregunta(T.seBorra, false)) return; const [j, i] = v.split(':'); editor.pon(v === 'cero' ? EJ.VACIO : EJ.EJEMPLOS[j][+i][1]); };
const cierraBloques = () => { editor?.cierra(); ponPanel(panelDe(cuerpo.dataset.vista)); if (sala?.entreno) panelE.vuelve(); };      // en el entrenamiento, de la lección a la lista
$('programar').onclick = abreBloques; $('cerrar').onclick = cierraBloques; $('b-bloques').onclick = () => (cuerpo.dataset.panel === 'bloques' ? cierraBloques() : abreBloques());
/* guardar y abrir el programa en un archivo, para entregarlo o llevarlo a otro ordenador */
$('guardar').onclick = () => {
  if (editor) descarga(T.archivo, new Blob([JSON.stringify({ matchabot: 1, programa: editor.lee() })], { type: 'application/json' }));
};
async function descarga(nombre, blob) {
  if (window.claude?.use) { const d = await window.claude.use('downloads'); if (!d) { pregunta(T.noGuarda, null); return; } d.save({ filename: nombre, data: blob }).catch(() => {}); return; }
  const a = crea('a'); a.href = URL.createObjectURL(blob); a.download = nombre; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
$('abrir').onclick = () => $('fichero').click();
$('fichero').onchange = async (e) => { const f = e.target.files[0]; e.target.value = ''; if (!f || !editor) return; const antes = editor.lee(); try { if (f.size > 5e5) throw 0; const j = JSON.parse(await f.text()); if (!j.matchabot || !j.programa || !editor.pon(j.programa)) throw 0; } catch { editor.pon(antes); pregunta(T.noPrograma, null); } };

/* ---- el entrenamiento: misiones con un solo robot, que solo se mueve con el programa ---- */
const panelE = crearPanelEntreno({
  t, T, crea, guarda, pregunta, descarga, sal, abreBloques, frena: para, suena: canta,
  arranca() { motor = [0, 0]; inter.empieza(); },
  cargaMision() { if (editor) { editor.caja(true); editor.pon(programaDe()); cargaPrograma(editor.lee()); } },
  celebra(q) { canta('gol'); if (!quieto) escena.fiesta(q.x, q.y, 0); },
});
function entrena() { avisa(''); sala = panelE.sesion; cuerpo.removeAttribute('data-practica'); vista('entreno'); panelE.entra(); ponEjemplos(); pintaCamara(); $('panel').scrollTop = 0; }
$('a-entreno').onclick = entrena;

/* ---- el plano, cuando la cámara va con el robot ---- */
let mapa = null;
function pintaMapa() {
  const e = sala.p.e; if (mapa?.id === e.id) return; const c = $('mapa'), L = 132, k = (L - 12) / (2 * Math.max(e.W, e.H)); c.width = 2 * L; c.height = 2 * Math.round(2 * e.H * k + 12); c.style.height = c.height / 2 + 'px';
  const f = document.createElement('canvas'); f.width = c.width; f.height = c.height; const x = f.getContext('2d'), X = (v) => c.width / 2 + v * k * 2, Y = (v) => c.height / 2 - v * k * 2; x.lineJoin = 'round';
  if (e.circ) { const l = [...e.circ.p.entries()], tramo = (alto) => { for (const [col, w] of [['#16181b', 2 * e.ancho + 0.9], ['#f4f4ef', 2 * e.ancho]]) { x.strokeStyle = col; x.lineWidth = w * k * 2; x.beginPath(); let va = false; l.concat([l[0]]).forEach(([, q]) => { if ((q[2] > 1.6) !== alto) { va = false; return; } if (va) x.lineTo(X(q[0]), Y(q[1])); else x.moveTo(X(q[0]), Y(q[1])); va = true; }); x.stroke(); } }; tramo(false); tramo(true); const q = e.circ.p[0]; x.fillStyle = '#c3261c'; x.fillRect(X(q[0]) - 3, Y(q[1]) - e.ancho * k * 2, 6, e.ancho * k * 4); }
  else if (e.juego === 'sumo') { x.fillStyle = '#23262a'; x.strokeStyle = '#fff'; x.lineWidth = 4; x.beginPath(); x.arc(X(0), Y(0), e.R * k * 2, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#ff6a1f'; for (const a of e.agujeros) { x.beginPath(); x.arc(X(a.x), Y(a.y), a.r * k * 2, 0, 7); x.fill(); } }
  else { x.fillStyle = e.base === 'blanco' ? '#e6eff5' : '#2f7d4a'; x.fillRect(X(-e.W), Y(e.H), 4 * e.W * k, 4 * e.H * k); const b = e.juego === 'latas' ? e.W - e.BASE : 0.8, h = e.juego === 'latas' ? e.H : e.por; for (const s of [-1, 1]) { x.fillStyle = EQUIPOS[s < 0 ? 0 : 1].color; x.fillRect(s < 0 ? X(-e.W) : X(e.W - b), Y(h), b * k * 2, h * k * 4); } }
  mapa = { id: e.id, f, X, Y };
}
function dibujaMapa(p) {
  const ver = camaraAhora() !== 'pista' && p.fase !== 'espera'; $('mapa').hidden = !ver; if (!ver || !mapa || mapa.id !== p.e.id) return;
  const c = $('mapa'), x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); x.drawImage(mapa.f, 0, 0);
  const punto = (o, r, col, bor) => { x.beginPath(); x.arc(mapa.X(o.x), mapa.Y(o.y), r, 0, 7); x.fillStyle = col; x.fill(); if (bor) { x.lineWidth = 3; x.strokeStyle = bor; x.stroke(); } };
  for (const o of p.pus) if (!(o.vuelve > 0)) punto(o, 3.5, '#8a4fc8'); for (const o of p.cosas) if (!o.t) punto(o, p.juego === 'futbol' ? 7 : 4.5, '#ff7a1a', '#fff');
  p.robots.forEach((q, i) => { if (q.activo && !(q.fuera > 0) && i !== sala.plaza) punto(q, 7, EQUIPOS[equipoDe(p, i)].color, '#16181b'); });
  const m = sala.mio; if (m && !(m.fuera > 0)) { x.save(); x.translate(mapa.X(m.x), mapa.Y(m.y)); x.rotate(-m.a); x.beginPath(); x.moveTo(15, 0); x.lineTo(-9, 10); x.lineTo(-9, -10); x.closePath(); x.fillStyle = '#fff'; x.strokeStyle = '#16181b'; x.lineWidth = 3.5; x.fill(); x.stroke(); x.restore(); }
}

const LECT = [[T.ultrasonido, (p, i) => `${ultrasonido(p, i)} cm`], [T.suelo, (p, i) => T.colores[color(p, i)]], [T.linea, (p, i) => (linea(p, i, 'izq') ? '●' : '○') + (linea(p, i, 'der') ? '●' : '○')], [T.objeto, (p, i) => (p.cosas.some((o) => !o.t) ? `${direccion(p, i, 'objeto')}°, ${distancia(p, i, 'objeto')} cm` : T.noHay)], [T.rival, (p, i) => `${direccion(p, i, 'rival')}°, ${distancia(p, i, 'rival')} cm`]];
const casillas = LECT.map(([n]) => { const d = crea('div'), v = crea('dd'); d.append(crea('dt', n), v); $('lecturas').append(d); return v; });

/* ---- el bucle ---- */
let escena;
try { escena = crearEscena($('lienzo'), $('nombres')); } catch (e) {          // sin WebGL no hay pista en 3D: se avisa y lo demás sigue en pie
  console.error(e); escena = { arriba: Math.PI / 2, mide() {}, dibuja() {}, fiesta() {}, golpe() {} };
  $('juego').append(crea('p', T.sin3d, 'sin3d'));
}
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
escena.alRomper = (i) => { if (sala) { crujido(); if (i === sala.plaza) escena.golpe(0.7); } };
new ResizeObserver(() => escena.mide()).observe($('juego')); escena.mide();
let apura = false, ult = 0, antes = {}, acum = 0, lento = 0;
const reloj = (v) => { const s = Math.ceil(v); return `${(s / 60) | 0}:${String(s % 60).padStart(2, '0')}`; }, pon = (id, v) => { const e = typeof id === 'string' ? $(id) : id; if (e.textContent !== String(v)) e.textContent = v; };
const puesto = (p, i) => p.robots.filter((q, k) => q.activo && k !== i && q.prog > p.robots[i].prog).length + 1;

function novedades(p) {                                          // sonidos, papelitos y rótulos, comparando con el instante anterior
  const j = sala.conf.juego, a = antes, eq = sala.plaza >= 0 ? equipoDe(p, sala.plaza) : -1;
  let g = '', sub = '';
  if (a.p === p) {
    [0, 1].forEach((e) => { if (p.puntos[e] > a.pts[e] && p.fase !== 'cuenta') { if (j === 'futbol') { escena.fiesta((e ? -1 : 1) * p.e.W, 0, e); escena.golpe(0.6); canta('gol'); } else if (j === 'sumo') canta('fuera'); else canta('lata'); } });
    p.robots.forEach((q, i) => { if (q.pega > a.pega[i] + 0.3 && (i === sala.plaza || p.fase === 'juega')) golpe(i === sala.plaza ? 340 : 230); });
    const m = p.robots[sala.plaza]; if (m && m.pw && !a.pw) canta('coge'); if (m && m.vz > 4 && a.vz < 2) golpe(180, 620);
    const n = Math.ceil(p.cuenta); if (p.fase === 'cuenta' && n !== a.n && n >= 1 && n <= 3) canta('tic');
  }
  if (p.fase === 'fin' && a.fase === 'juega' && vencedor(p) >= 0) escena.fiesta(0, 0, vencedor(p));
  antes = { p, pts: [...p.puntos], pega: p.robots.map((q) => q.pega), n: Math.ceil(p.cuenta), fase: p.fase, pw: p.robots[sala.plaza]?.pw, vz: p.robots[sala.plaza]?.vz || 0 };
  if (p.fase === 'cuenta') g = p.cuenta > 3 ? '' : Math.max(1, Math.ceil(p.cuenta));
  else if (p.fase === 'pausa') g = T.gol;
  else if (p.fase === 'fin') {
    const v = vencedor(p); g = v < 0 ? T.empate : v === eq ? T.victoria : T.ganaEquipo[v];
    if (j === 'carrera' && p.ganador >= 0) { const q = sala.plazas[p.ganador]; g = p.ganador === sala.plaza ? T.victoria : T.finCarrera; sub = sala.plaza >= 0 && p.ganador !== sala.plaza ? t('otroPrimero', q.id ? apodo(q.nom) : T.unBot, T.puesto[puesto(p, sala.plaza) - 1]) : T.primeroMeta; } else sub = t('tanteo', ...p.puntos);
  }
  pon($('grito').children[0], g); pon($('grito').children[1], sub);
}

function cuadro(ahora) {
  requestAnimationFrame(cuadro);
  const dt = Math.min(0.25, (ahora - ult) / 1000 || 0); ult = ahora;
  if (!sala) {
    musica(conMusica && !mudo && 'inicio');
    acum = Math.min(acum + dt, 0.2); while (acum >= 1 / 60) { acum -= 1 / 60; demo.robots.forEach((_, i) => piensa(demo, i)); fisica(demo, 1 / 60); reglas(demo, 1 / 60); }
    if (demo.fase === 'espera') nuevaDemo();
    if (!quieto || !cuadro.ya) { cuadro.ya = 1; escena.dibuja(dt, demo, -1, [], quieto ? 'pista' : 'demo'); } return;
  }
  const p = sala.p; if (!p) return;
  if (sala.entreno) {
    /* programa y física van a la par, a paso fijo: en un ordenador lento todo va más despacio, pero el resultado es el mismo */
    acum = Math.min(acum + dt, 0.2);
    for (; acum >= 1 / 60; acum -= 1 / 60) { if (corriendo && (cuadro.e = !cuadro.e)) inter.paso(1 / 30); [sala.l, sala.r] = corriendo ? motor : [0, 0]; sala.avanza(1 / 60, inter.corre); }
    panelE.pintaEstado(); musica(conMusica && !mudo && 'inicio'); escena.dibuja(dt, sala.p, 0, [''], camaraAhora()); lee(sala.p); return;
  }
  lento += dt; if (corriendo && lento >= 1 / 30) { inter.paso(lento); lento = 0; } else if (!corriendo) lento = 0;
  const m = manos() || (corriendo ? motor : [0, 0]); sala.l = m[0]; sala.r = m[1];
  sala.avanza(dt); novedades(sala.p);
  if (p.fase !== 'juega') apura = false; else apura ||= !p.libre && (p.t < SONIDO.final || (p.juego === 'carrera' && p.robots.some((q, i) => q.activo && (i === sala.plaza || sala.plaza < 0) && q.prog >= VUELTAS - 1)));      // últimos segundos, o mi última vuelta
  musica(conMusica && !mudo && p.fase !== 'fin' && p.juego, apura);
  escena.dibuja(dt, sala.p, sala.plaza, sala.plazas.map((q, i) => (i === sala.plaza ? T.tu : q.id && q.nom ? apodo(q.nom) : '')), camaraAhora());
  const me = sala.mio, pw = me?.pw ? NPOD[me.pw] : '';
  if ($('b-poder').dataset.k !== pw) { const b = $('b-poder'); b.dataset.k = pw; b.hidden = !pw; if (pw) { b.style.setProperty('--c', PODERES[pw].color); b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONOS[pw]}"/></svg>`; b.append(crea('span', PODERES[pw].nombre)); } }
  const vivo = me && p.fase !== 'espera', est = !vivo ? '' : [p.juego === 'carrera' ? `${T.puesto[puesto(p, sala.plaza) - 1]} · ${p.libre ? t('vueltaLibre', Math.max(1, Math.floor(me.prog) + 1)) : t('vuelta', Math.min(VUELTAS, Math.max(1, Math.floor(me.prog) + 1)), VUELTAS)}` : '', camaraAhora() === 'primera' ? `${T.ultrasonido} ${ultrasonido(p, sala.plaza)} cm` : ''].filter(Boolean).join(' · '); pon('estado', est); $('estado').hidden = !est;
  dibujaMapa(p);
  pon('p0', p.puntos[0]); pon('p1', p.puntos[1]); pon('reloj', p.libre ? '∞' : reloj(p.t));
  lee(p);
}
/* lo que marcan los sensores, debajo de los bloques, y el bloque que manda */
function lee(p) {
  const me = sala.mio;
  if (cuerpo.dataset.panel === 'bloques') { cuadro.k = (cuadro.k || 0) + 1; if (cuadro.k % 6 === 0) { casillas.forEach((e, i) => pon(e, me ? LECT[i][1](p, sala.plaza) : '–')); if (editor) editor.brilla(corriendo ? inter.recientes() : new Set()); } }
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { teclas.clear(); silencia(); if (sala) { sala.l = sala.r = 0; sala.seEsconde(); } } });
addEventListener('pagehide', () => sala?.cierra());

/* ---- en marcha ---- */
document.title = TITULO; $('titulo').setAttribute('aria-label', TITULO);
{                                                               // el título, con la letra de la pizarra
  const { trazos, w } = escribir(TITULO, { tam: 100, grosor: 1.7 }), d = trazos.map((t) => 'M' + t.p.map((v, i) => (i % 2 ? -v : v).toFixed(1)).join(' ')).join('');
  $('titulo').innerHTML = `<svg viewBox="-8 4 ${(w + 16).toFixed(0)} 88" aria-hidden="true"><path d="${d}" fill="none" stroke="#16181b" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
pintaJuegos(); pintaModo(); nuevaDemo(); pintaLista(); if (programa) cargaPrograma(programa);
requestAnimationFrame(cuadro);
/* un enlace con #room-1KRTB entra directamente */
{ const c = limpiaCodigo(location.hash.replace(/^#(room|sala)-/, '')); if (c && /^#(room|sala)-/.test(location.hash)) entra(c); else if (/^#(training|entrenamiento)$/.test(location.hash)) entrena(); }      // y con #training, el entrenamiento
if (new URLSearchParams(location.search).has('prueba')) window.MB = { get sala() { return sala; }, get editor() { return editor; }, inter, escena, queSuena };   // para las pruebas
