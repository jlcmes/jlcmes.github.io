/* Los pitidos del robot. Las melodías se escriben en ajustes.js con el nombre de
   las notas y suenan con el sintetizador del navegador: no hay archivos de audio. */
const SEMITONOS = { do: 0, re: 2, mi: 4, fa: 5, sol: 7, la: 9, si: 11 };
export const NOTA = /^(?:-|(do|re|mi|fa|sol|la|si)(#?)([2-7]))(?::(\d+))?$/;

/* 'mi5:2 - fa#5' → [{ t, dur, f }], con los tiempos en segundos */
export function leerMelodia(texto, pulso) {
  const notas = [];
  let t = 0;
  for (const n of texto.trim().split(/\s+/)) {
    const m = NOTA.exec(n);
    if (!m) { console.warn(`Melodía: no entiendo «${n}»`); continue; }
    const dur = (+m[4] || 1) * pulso;
    if (m[1]) notas.push({ t, dur, f: 440 * 2 ** ((SEMITONOS[m[1]] + (m[2] ? 1 : 0) - 9) / 12 + (+m[3] - 4)) });
    t += dur;
  }
  return { notas, total: t };
}

let audio = null;
export const sonido = () => { audio ||= new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); return audio; };
/* devuelve cómo callarla antes de que acabe */
export function tocar({ notas }, volumen) {
  if (!(volumen > 0)) return () => {};
  try {
    sonido();
    const filtro = audio.createBiquadFilter(), salida = audio.createGain(), t0 = audio.currentTime + 0.03;
    filtro.type = 'lowpass'; filtro.frequency.value = 2800;                    // que no chirríe
    salida.gain.value = 0.16 * Math.min(1, volumen);
    filtro.connect(salida).connect(audio.destination);
    for (const n of notas) {
      const o = audio.createOscillator(), g = audio.createGain(), a = t0 + n.t, b = a + n.dur * 0.86;
      o.type = 'square'; o.frequency.value = n.f;
      g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(1, a + 0.008);
      g.gain.setValueAtTime(0.8, Math.max(a + 0.01, b - 0.03)); g.gain.linearRampToValueAtTime(0, b);
      o.connect(g).connect(filtro); o.start(a); o.stop(b + 0.02);
    }
    return () => { salida.gain.setTargetAtTime(0, audio.currentTime, 0.04); };
  } catch (e) { console.warn('Sin sonido:', e); return () => {}; }
}
