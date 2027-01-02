/* Comprueba, sin navegador, que cada misión del entrenamiento se puede resolver con los cuatro
   robots, y que un programa a ciegas no cuela donde hay que usar sensores.
   Las soluciones de abajo valen también de solucionario. GitHub Pages no publica esta carpeta,
   pero en el repositorio se pueden leer.

   node _build/matchabot/prueba-misiones.mjs            todas
   node _build/matchabot/prueba-misiones.mjs linea      solo esa misión
*/
import { ROBOTS } from '../../matchabot/ajustes.js';
import { MISIONES, ROBOTS_ENTRENO } from '../../matchabot/misiones.js';
import { menor, pila, prog, q } from '../../matchabot/js/bloques.js';
import { Entreno, revisa } from '../../matchabot/js/entreno.js';
import { Interprete } from '../../matchabot/js/interprete.js';
import { color, linea, ultrasonido } from '../../matchabot/js/mundo.js';

const INTENTOS = 12;                                             // campos distintos por misión y robot
const haz = (...l) => ({ block: pila(...l) }), programa = (...l) => prog(pila(q('r_al_empezar'), ...l));
const va = (P, S) => q('r_avanza_s', { P, S }, { D: 'alante' }), atras = (P, S) => q('r_avanza_s', { P, S }, { D: 'atras' }), sigue = (P) => q('r_avanza', { P }, { D: 'alante' });
const gira = (D, G) => q('r_gira_g', { G }, { D }), para = () => q('r_para'), cerca = (cm) => menor(q('r_ultra'), cm);
const suelo = (C) => q('r_color', {}, { C }), ve = (L) => q('r_linea', {}, { L }), hasta = (C) => q('r_espera_hasta', { C }), no = (BOOL) => q('logic_negate', { BOOL });
const si = (C, ...l) => q('r_si', { C, DO: haz(...l) }), sino = (C, a, b) => q('r_sino', { C, DO: haz(...a), SINO: haz(...b) }), motores = (I, D) => q('r_motores', { I, D }), led = (C) => q('r_led', {}, { C: String(C) });

/* v: unidades por segundo del robot al 60 %. Sin sensores, cada robot necesita sus propios segundos */
const SOLUCIONES = {
  primeros: (v) => programa(va(60, 8 / v)),
  giro: (v) => programa(va(60, 7.5 / v), gira('izq', 90), va(60, 5.6 / v)),
  cuadrado: (v) => programa(q('r_repite', { N: 4, DO: haz(va(60, 5.2 / v), gira('izq', 90)) })),
  semaforo: (v) => programa(led(1), q('r_espera', { S: 3 }), led(2), va(60, 8 / v)),
  freno: () => programa(sigue(40), hasta(cerca(20)), para()),
  rojo: () => programa(sigue(40), hasta(suelo('rojo')), para()),
  cruce: (v) => programa(sigue(40), hasta(no(suelo('blanco'))), va(40, 0.3), sino(suelo('azul'), [gira('der', 90)], [gira('izq', 90)]), va(60, 3.3 / v)),
  linea: () => programa(q('r_hasta', { C: suelo('rojo'), DO: haz(
    si(ve('dos'), motores(40, 40)),
    si(q('logic_operation', { A: ve('izq'), B: no(ve('der')) }, { OP: 'AND' }), motores(0, 40)),
    si(q('logic_operation', { A: ve('der'), B: no(ve('izq')) }, { OP: 'AND' }), motores(40, 0))) }), para()),
  laberinto: () => programa(q('r_siempre', { DO: haz(sigue(50), hasta(cerca(16)), para(), gira('der', 90), si(cerca(30), gira('izq', 180))) })),
  circulo: (v) => programa(q('r_siempre', { DO: haz(q('r_gira', { P: 25 }, { D: 'der' }), hasta(cerca(75)), q('r_espera', { S: 0.15 }), sigue(50), hasta(ve('alguno')), atras(50, 3.8 / v), gira('der', 40)) })),
};

/* lo mismo que hace principal.js en cada fotograma, a toda velocidad */
function prueba(num, modelo, json, suerte) {
  let fin = null, motor = [0, 0];
  const e = new Entreno(modelo, { alPasar: () => { motor = [0, 0]; inter.empieza(); }, alAcabar: (bien, motivo) => { fin = { bien, motivo }; } });
  const inter = new Interprete({ motores: (l, r) => { motor = [Math.round(l), Math.round(r)]; }, accion() {}, usa() {}, poder: () => false, led: (c) => { e.led = c; }, nota() {}, ultrasonido: () => ultrasonido(e.p, 0), color: () => color(e.p, 0), linea: (l) => linea(e.p, 0, l), direccion: () => 0, distancia: () => 400, tengo: () => false, rumbo: () => -e.mio.a * 180 / Math.PI, tiempo: () => 0 });
  e.pon(num); e.reinicia(suerte); inter.carga(json); e.empieza(); inter.empieza(); let t = 0;
  for (; !fin && t < 1000; t += 1 / 30) { inter.paso(1 / 30); [e.l, e.r] = motor; e.avanza(1 / 30, inter.corre); }
  return { ...fin, t, ronda: e.ronda, x: e.mio.x, y: e.mio.y };
}

let fallos = 0; const solo = process.argv[2];
MISIONES.forEach((m, num) => {
  if (solo && m.id !== solo) return;
  for (const modelo of Object.keys(ROBOTS_ENTRENO)) {
    const v = ROBOTS[modelo].velocidad * 0.6, json = SOLUCIONES[m.id](v), pega = revisa(m, json); let bien = 0, max = 0; const malos = {};
    for (let i = 0; i < INTENTOS; i++) { const r = prueba(num, modelo, json, (i + 0.5) / INTENTOS); if (r.bien) { bien++; max = Math.max(max, r.t); } else { const k = `${r.motivo} r${r.ronda} (${r.x.toFixed(1)}, ${r.y.toFixed(1)})`; malos[k] = (malos[k] || 0) + 1; } }
    const ok = bien === INTENTOS && !pega; if (!ok) fallos++;
    console.log(ok ? 'bien ' : 'MAL  ', m.id.padEnd(10), modelo.padEnd(6), `${bien}/${INTENTOS}`, `${max.toFixed(0)} s`, pega || '', ok ? '' : JSON.stringify(malos));
  }
  /* a ciegas: avanzar un tiempo fijo no puede superar las misiones de sensores */
  if (m.nivel === 1) { let cuela = 0; for (let s = 0.4; s < 6; s += 0.2) for (let i = 0; i < 4; i++) if (prueba(num, 'coche', programa(va(60, s)), i / 4).bien) cuela++; if (cuela) { fallos++; console.log('MAL   ', m.id, 'se supera a ciegas', cuela); } }
});
console.log(fallos ? `\n${fallos} con fallos` : '\nTodo bien'); process.exit(fallos ? 1 : 0);
