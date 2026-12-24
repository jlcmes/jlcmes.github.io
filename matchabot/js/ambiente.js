/* La música de fondo. Los temas están en musica.js; aquí está la banda que los toca: solista,
   bajo, acordes y batería. Se va escribiendo compás a compás, un poco antes de que suene */
import { FINAL, MUSICA, SOLISTA } from '../musica.js';
import { leerMelodia, sonido } from '../../pizarra/js/musica.js';
import { SONIDO } from '../ajustes.js';

/* 16 semicorcheas por compás. B: bombo, C: caja, h: platillo; en el bajo, 1: la fundamental,
   5: la quinta, 8: la octava, 3: la tercera; en los acordes, x: golpe corto, X: largo */
const RITMOS = {
  bossa: { bateria: 'B  h  B h B  h C|h h C h h C h h ', bajo: '1     5 1   5   ', acordes: '  x   x   X   x ', cajaSuave: true },
  samba: { bateria: 'B h hhB B h hhB |h Ch hC h hC hCh', bajo: '1  15   8  15  5', acordes: 'x  x  x   x  x  ' },
  taiko: { bateria: 'B     B B   C   |B  B  B B   C BB', bajo: '1   1   1   5 5 ', acordes: 'X       x   x   ' },
  swing: { bateria: 'B   h h C   h h |B   h h C   h hC', bajo: '1   3   5   8   ', acordes: '    x       x   ', swing: 0.33 },
  carrera: { bateria: 'B h C hBB h C h |B h C hBB hBC CC', bajo: '1 8 1 8 5 8 1 5 ', acordes: '  x   x   x  x x' },
};
const NOTAS = { Do: 0, Re: 2, Mi: 4, Fa: 5, Sol: 7, La: 9, Si: 11 }, hz = (m) => 440 * 2 ** ((m - 69) / 12);
const lee = (tema) => {
  const acordes = tema.acordes.trim().split(/\s+/).map((c) => { const [, n, s, m, k] = /^(Do|Re|Mi|Fa|Sol|La|Si)(#?)(m?)(7?)$/.exec(c), r = NOTAS[n] + (s ? 1 : 0); return { r, n: [0, m ? 3 : 4, 7, ...(k ? [10] : [])] }; });
  const compases = tema.melodia.trim().split('\n').map((l) => l.trim()).filter(Boolean).map((l) => leerMelodia(l, 1).notas.map((q) => ({ t: q.t, dur: q.dur, m: Math.round(69 + 12 * Math.log2(q.f / 440)) })));
  return { ...tema, acordes, compases };
};

export function crearBanda(c, salida) {
  const mezcla = c.createDynamicsCompressor(); mezcla.threshold.value = -16; mezcla.ratio.value = 5; mezcla.connect(salida);
  const ruido = c.createBuffer(1, c.sampleRate * 0.5, c.sampleRate); { const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const sobre = (a, v, dur, ataque = 0.004) => { const g = c.createGain(); g.gain.setValueAtTime(0.0001, a); g.gain.linearRampToValueAtTime(v, a + ataque); g.gain.exponentialRampToValueAtTime(0.0008, a + dur); return g; };
  const osc = (tipo, f, a, b, a2) => { const o = c.createOscillator(); o.type = tipo; o.frequency.value = f; o.connect(a2); o.start(a); o.stop(b); return o; };
  const filtro = (tipo, f, q = 0.7) => { const x = c.createBiquadFilter(); x.type = tipo; x.frequency.value = f; x.Q.value = q; return x; };
  /* dos sierras un poco desafinadas; el labio abre el sonido al atacar y vibra en las notas largas */
  function trompeta(m, a, dur, v) {
    const f = hz(m), b = a + Math.max(0.07, dur * 0.9), g = c.createGain(), x = filtro('lowpass', 700, 1.1);
    g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(v, a + 0.022); g.gain.linearRampToValueAtTime(v * 0.72, Math.min(b - 0.03, a + 0.12)); g.gain.setValueAtTime(v * 0.72, b - 0.03); g.gain.linearRampToValueAtTime(0, b + 0.02);
    x.frequency.setValueAtTime(f * 1.4, a); x.frequency.linearRampToValueAtTime(f * 5.5, a + 0.035); x.frequency.exponentialRampToValueAtTime(f * 3.2, a + 0.16);
    x.connect(g).connect(mezcla);
    for (const d of [-5, 5]) {
      const o = osc('sawtooth', f, a, b + 0.04, x); o.detune.setValueAtTime(d - 70, a); o.detune.linearRampToValueAtTime(d, a + 0.045);
      if (dur > 0.38) { const l = c.createGain(); l.gain.setValueAtTime(0, a + 0.18); l.gain.linearRampToValueAtTime(16, a + 0.4); l.connect(o.detune); osc('sine', 5.6, a + 0.18, b + 0.04, l); }
    }
  }
  /* un teclado de consola: onda cuadrada suave, con su octava por debajo */
  function teclado(m, a, dur, v) {
    const b = a + Math.max(0.07, dur * 0.9), g = c.createGain(), x = filtro('lowpass', 2600), z = c.createGain(); z.gain.value = 0.7;
    g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(v * 0.62, a + 0.008); g.gain.linearRampToValueAtTime(v * 0.4, Math.min(b - 0.03, a + 0.14)); g.gain.setValueAtTime(v * 0.4, b - 0.03); g.gain.linearRampToValueAtTime(0, b + 0.02);
    x.connect(g).connect(mezcla); z.connect(g); const o = osc('square', hz(m), a, b + 0.04, x); osc('triangle', hz(m - 12), a, b + 0.04, z);
    if (dur > 0.38) { const l = c.createGain(); l.gain.setValueAtTime(0, a + 0.2); l.gain.linearRampToValueAtTime(12, a + 0.4); l.connect(o.detune); osc('sine', 5.6, a + 0.2, b + 0.04, l); }
  }
  const solista = SOLISTA === 'trompeta' ? trompeta : teclado;
  function bajo(m, a, dur) { const g = sobre(a, 0.5, dur * 1.1, 0.008), x = filtro('lowpass', 620); x.connect(g).connect(mezcla); osc('triangle', hz(m), a, a + dur * 1.1, g); osc('square', hz(m), a, a + dur * 1.1, x); }
  function acorde(notas, a, dur, v) { const g = sobre(a, v, dur), x = filtro('lowpass', 2400); x.connect(g).connect(mezcla); for (const m of notas) osc('square', hz(m), a, a + dur, x); }
  function soplo(a, dur, v, tipo, f) { const s = c.createBufferSource(); s.buffer = ruido; s.connect(filtro(tipo, f)).connect(sobre(a, v, dur, 0.002)).connect(mezcla); s.start(a, Math.random() * 0.2); s.stop(a + dur); }
  // connect devuelve el destino, así que la cadena acaba en la mezcla
  const TAMBOR = {
    B(a, r) { const g = sobre(a, 0.95, r ? 0.34 : 0.2); g.connect(mezcla); const o = osc('sine', 150, a, a + 0.35, g); o.frequency.setValueAtTime(r ? 130 : 165, a); o.frequency.exponentialRampToValueAtTime(r ? 58 : 46, a + 0.12); },
    C(a, r, s) { soplo(a, s ? 0.05 : 0.15, s ? 0.22 : 0.42, 'highpass', s ? 2600 : 1300); if (!s) { const g = sobre(a, 0.3, 0.09); g.connect(mezcla); osc('triangle', 210, a, a + 0.1, g); } },
    h(a) { soplo(a, 0.045, 0.15, 'highpass', 7200); },
  };
  /* un compás; devuelve lo que dura */
  return function compas(tema, n, a, final = false) {
    const total = tema.compases.length, i = n % total, vuelta = Math.floor(n / total), T = 30 / (tema.pulso * (final ? FINAL.prisa : 1)), tono = tema.tono + (final ? FINAL.sube : 0), R = RITMOS[tema.ritmo], ac = tema.acordes[i % tema.acordes.length];
    const en = (u) => { const k = Math.floor(u), r = u - k; return a + (R.swing ? (k % 2 ? k + R.swing * (1 - r) + r : k + r * (1 + R.swing)) : u) * T; };      // u, en corcheas
    for (const q of tema.compases[i]) {
      const t = en(q.t), d = en(q.t + q.dur) - t; solista(q.m + tono, t, d, 0.4);
      if (vuelta % 2) { let m = q.m - 3; while (!ac.n.includes((((m - ac.r) % 12) + 12) % 12)) m--; solista(m + tono, t + 0.008, d, 0.22); }      // la segunda, por debajo
    }
    const grave = 36 + ((ac.r + tono + 60) % 12), medio = 60 + ((ac.r + tono + 60) % 12) - ((ac.r + tono + 60) % 12 > 5 ? 12 : 0);
    [...R.bajo].forEach((k, j) => { if (k !== ' ') { let l = 1; while (j + l < 16 && R.bajo[j + l] === ' ') l++; bajo(grave + { 1: 0, 3: ac.n[1], 5: 7, 8: 12 }[k], en(j / 2), Math.min(l, 4) * T / 2); } });
    [...R.acordes].forEach((k, j) => { if (k !== ' ') acorde(ac.n.map((v) => medio + v), en(j / 2), k === 'X' ? T * 2.4 : T * 0.75, 0.085); });
    const [normal, remate] = R.bateria.split('|'); [...(i % 4 === 3 ? remate : normal)].forEach((k, j) => TAMBOR[k]?.(en(j / 2), tema.ritmo === 'taiko', R.cajaSuave));
    return 8 * T;
  };
}

const TEMAS = Object.fromEntries(Object.entries(MUSICA).map(([k, v]) => [k, lee(v)]));
export const temas = TEMAS;
let listo = false, banda = null, puerta = null, suena = null, final = false, n = 0, hasta = 0;
/* el navegador no deja sonar nada hasta que se toca la pantalla o una tecla */
export function despierta() { if (listo) return; try { const c = sonido(), ya = () => { listo ||= c.state === 'running'; }; c.resume().then(ya, () => {}); ya(); } catch { /* sin sonido se juega igual */ } }
export function silencia() { if (puerta) { const p = puerta; p.gain.setTargetAtTime(0, sonido().currentTime, 0.05); setTimeout(() => p.disconnect(), 500); } puerta = banda = suena = null; }
export function otra() { silencia(); }
/* se llama en cada fotograma. que: 'inicio', el juego o nada */
export function musica(que, alFinal = false) {
  if (!que || !(SONIDO.musica > 0)) { if (suena) silencia(); return; }
  if (!listo) return;
  try {
    const c = sonido(), t = c.currentTime;
    if (suena !== que || final !== alFinal) { silencia(); suena = que; final = alFinal; n = 0; puerta = c.createGain(); puerta.gain.value = SONIDO.musica; puerta.connect(c.destination); banda = crearBanda(c, puerta); hasta = t + 0.08; }
    if (hasta < t) hasta = t + 0.05;                               // se ha parado un rato: sigue desde ahora
    while (hasta < t + 0.5) hasta += banda(TEMAS[suena], n++, hasta, final);
  } catch { /* sin sonido se juega igual */ }
}
export const queSuena = () => suena && `${TEMAS[suena].nombre}${final ? ' (final)' : ''}`;
