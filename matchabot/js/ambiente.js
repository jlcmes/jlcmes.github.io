/* La música de fondo: las mismas melodías que BreakABot, que están en juego/ajustes.js. Va
   cambiando, y en los últimos segundos de la partida suena la de su jefe */
import { MUSICA, MUSICA_JEFE } from '../../juego/ajustes.js';
import { leerMelodia, sonido, tocar } from '../../pizarra/js/musica.js';
import { SONIDO } from '../ajustes.js';

let listo = false, calla = () => {}, siguiente = 0, turno = (Math.random() * MUSICA.length) | 0, veces = 0, suena = null;
/* el navegador no deja sonar nada hasta que se toca la pantalla o una tecla */
export function despierta() { if (listo) return; try { const c = sonido(), ya = () => { listo ||= c.state === 'running'; }; c.resume().then(ya, () => {}); ya(); } catch { /* sin sonido se juega igual */ } }
export function silencia() { calla(); calla = () => {}; siguiente = 0; }
export function otra() { silencia(); veces = 0; suena = null; }
/* se llama en cada fotograma */
export function musica(sigue, final = false) {
  if (!sigue) { if (siguiente) silencia(); return; }
  if (!listo) return;
  if (final !== (suena === MUSICA_JEFE)) { silencia(); veces = 0; suena = final ? MUSICA_JEFE : null; }
  const t = performance.now(); if (t < siguiente) return;
  if (!suena || (veces >= SONIDO.repite && !final)) { suena = MUSICA[turno = (turno + 1) % MUSICA.length]; veces = 0; }
  const m = leerMelodia(suena.notas, suena.pulso); calla = tocar(m, SONIDO.musica); veces++; siguiente = t + m.total * 1000;
}
export const queSuena = () => (siguiente ? suena?.nombre : null);
