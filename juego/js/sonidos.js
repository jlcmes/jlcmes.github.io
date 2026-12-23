/* Efectos y música, hechos con el sintetizador del navegador */
import { leerMelodia, sonido, tocar } from '../../pizarra/js/musica.js';
import { SONIDO } from '../ajustes.js';

let mudo = false, calla = () => {}, siguiente = 0, ruido = null;
const CORTAS = {
  oleada: leerMelodia('sol4 do5 mi5 sol5:3', 0.085), superada: leerMelodia('do5 mi5 sol5 do6:3', 0.09), as: leerMelodia('mi5 sol5 do6 mi6:2', 0.055),
  fin: leerMelodia('sol4:2 mi4:2 do4:2 sol3:5', 0.13), jefe: leerMelodia('do3:2 do#3:2 do3:2 do#3:2 do3:5', 0.11),
};
const vol = () => (mudo ? 0 : SONIDO.efectos);

/* un tono que va de una frecuencia a otra */
function tono(tipo, f0, f1, dur, v) {
  if (!vol()) return;
  try {
    const c = sonido(), o = c.createOscillator(), g = c.createGain(), t = c.currentTime;
    o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(v * vol(), t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
  } catch { /* sin sonido se juega igual */ }
}
function golpe(dur, corte, v) {
  if (!vol()) return;
  try {
    const c = sonido(), t = c.currentTime;
    if (!ruido) { ruido = c.createBuffer(1, c.sampleRate * 0.6, c.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = ruido; f.type = 'lowpass'; f.frequency.setValueAtTime(corte, t); f.frequency.exponentialRampToValueAtTime(120, t + dur);
    g.gain.setValueAtTime(v * vol(), t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    s.connect(f).connect(g).connect(c.destination); s.start(t); s.stop(t + dur);
  } catch { /* sin sonido se juega igual */ }
}

export const suena = {
  dispara() { tono('sine', 1500, 2700, 0.11, 0.12); },
  toca() { tono('square', 420, 190, 0.07, 0.09); },
  rompe() { golpe(0.32, 3200, 0.42); tono('square', 520, 70, 0.26, 0.09); },
  cae() { golpe(0.12, 900, 0.22); },
  aterriza() { golpe(0.14, 600, 0.24); },
  golpe() { golpe(0.4, 1500, 0.55); tono('sawtooth', 240, 50, 0.45, 0.2); },
  onda() { golpe(0.6, 1800, 0.6); tono('sine', 180, 40, 0.6, 0.35); },
  nota(que) { tocar(CORTAS[que], vol()); },
};

/* la música se repite, y corre un poco más en cada oleada */
export function musica(sigue, prisa = 1) {
  const c = performance.now();
  if (!sigue || mudo) { calla(); calla = () => {}; siguiente = 0; return; }
  if (c < siguiente) return;
  const m = leerMelodia(SONIDO.melodia, SONIDO.pulso / prisa);
  calla = tocar(m, SONIDO.musica);
  siguiente = c + m.total * 1000;
}
export function silencio(v) { if (v !== undefined) { mudo = v; if (mudo) musica(false); } return mudo; }
