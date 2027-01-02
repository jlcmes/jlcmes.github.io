/* Los bloques, con Blockly (el motor de Google sobre el que se hizo Scratch 3) y el aspecto
   de Scratch. Para añadir uno: descríbelo en BLOQUES, ponlo en CAJA y dale acción en
   interprete.js */
import { idioma, tr, traducir } from './idioma.js';
import { TEXTOS } from '../textos.js';
import { NO_VALEN } from './entreno.js';
const LIB = new URL('../lib/blockly/', import.meta.url).href;
const carga = (f) => new Promise((si, no) => { const s = document.createElement('script'); s.src = LIB + f; s.onload = si; s.onerror = () => no(new Error('No se ha podido cargar ' + f)); document.head.append(s); });

const COL = traducir(TEXTOS.colores);
const num = (n) => ({ shadow: { type: 'math_number', fields: { NUM: n } } });
const V = (name, check = 'Number') => ({ type: 'input_value', name, check });
const D = (name, options) => ({ type: 'field_dropdown', name, options });
const SENTIDO = [[tr('derecha ↻', 'right ↻', 'droite ↻'), 'der'], [tr('izquierda ↺', 'left ↺', 'gauche ↺'), 'izq']], MARCHA = [[tr('adelante', 'forward', 'avant'), 'alante'], [tr('atrás', 'back', 'arrière'), 'atras']];
const SITIOS = [[tr('la pelota o lata', 'the ball or can', 'la balle ou canette'), 'objeto'], [tr('la portería o base rival', 'the rival goal or base', 'le but ou la base adverse'), 'suya'], [tr('mi portería o base', 'my goal or base', 'mon but ou ma base'), 'mia'], [tr('el rival más cercano', 'the nearest rival', 'le rival le plus proche'), 'rival'], [tr('el power-up más cercano', 'the nearest power-up', 'le bonus le plus proche'), 'poder'], [tr('el centro', 'the centre', 'le centre'), 'centro']];
const orden = (style) => ({ previousStatement: null, nextStatement: null, style });
const dato = (style, output = 'Number') => ({ output, style, outputShape: output === 'Boolean' ? 1 : 2 });

const BLOQUES = [
  { type: 'r_al_empezar', message0: tr('⚑ al empezar', '⚑ when started', '⚑ au départ'), nextStatement: null, style: 'eventos' },
  { type: 'r_al_boton', message0: tr('al pulsar el botón %1', 'when button %1 pressed', 'quand on appuie sur le bouton %1'), args0: [D('N', [['1', '1'], ['2', '2']])], nextStatement: null, style: 'eventos' },

  { type: 'r_avanza', message0: tr('ir hacia %1 al %2 %%', 'go %1 at %2 %%', 'aller en %1 à %2 %%'), args0: [D('D', MARCHA), V('P')], ...orden('motores') },
  { type: 'r_avanza_s', message0: tr('ir hacia %1 al %2 %% durante %3 s', 'go %1 at %2 %% for %3 s', 'aller en %1 à %2 %% pendant %3 s'), args0: [D('D', MARCHA), V('P'), V('S')], ...orden('motores') },
  { type: 'r_gira', message0: tr('girar a la %1 al %2 %%', 'turn %1 at %2 %%', 'tourner à %1 à %2 %%'), args0: [D('D', SENTIDO), V('P')], ...orden('motores') },
  { type: 'r_gira_g', message0: tr('girar a la %1 %2 grados', 'turn %1 %2 degrees', 'tourner à %1 de %2 degrés'), args0: [D('D', SENTIDO), V('G')], ...orden('motores') },
  { type: 'r_hacia', message0: tr('ir en dirección %1 al %2 %%', 'go in direction %1 at %2 %%', 'aller en direction %1 à %2 %%'), args0: [V('A'), V('P')], ...orden('motores'), tooltip: tr('0 es de frente; los grados positivos, a la derecha; los negativos, a la izquierda. Gira y avanza a la vez.', '0 is straight ahead; positive degrees are to the right, negative ones to the left. Turns and moves at the same time.', '0 est droit devant ; les degrés positifs sont à droite, les négatifs à gauche. Tourne et avance en même temps.') },
  { type: 'r_motores', message0: tr('motor izquierdo %1 %% derecho %2 %%', 'left motor %1 %% right %2 %%', 'moteur gauche %1 %% droit %2 %%'), args0: [V('I'), V('D')], ...orden('motores') },
  { type: 'r_para', message0: tr('parar motores', 'stop motors', 'arrêter les moteurs'), ...orden('motores') },
  { type: 'r_accion', message0: tr('chutar o embestir', 'kick or charge', 'tirer ou charger'), ...orden('motores'), tooltip: tr('Lo mismo que el botón grande: chutar, empujar, embestir o turbo, según el juego.', 'Same as the big button: kick, push, charge or turbo, depending on the game.', 'Comme le gros bouton : tirer, pousser, charger ou turbo, selon le jeu.') },

  { type: 'r_usa', message0: tr('usar el power-up', 'use the power-up', 'utiliser le bonus'), ...orden('motores'), tooltip: tr('Gasta el power-up que lleva: turbo, salto, gigante, aceite o imán.', 'Uses the power-up it carries: turbo, jump, giant, oil or magnet.', 'Utilise le bonus : turbo, saut, géant, huile ou aimant.') },

  { type: 'r_led', message0: tr('encender LED %1', 'light LED %1', 'allumer la LED %1'), args0: [D('C', [[COL.rojo, '1'], [COL.verde, '2'], [COL.azul, '3'], [COL.amarillo, '4'], [tr('morado', 'purple', 'violet'), '5'], [COL.blanco, '6'], [tr('apagado', 'off', 'éteinte'), '0']])], ...orden('luces') },
  { type: 'r_nota', message0: tr('tocar nota %1', 'play note %1', 'jouer la note %1'), args0: [D('N', [[tr('do', 'C', 'do'), 'do5'], [tr('re', 'D', 're'), 're5'], [tr('mi', 'E', 'mi'), 'mi5'], [tr('fa', 'F', 'fa'), 'fa5'], [tr('sol', 'G', 'sol'), 'sol5'], [tr('la', 'A', 'la'), 'la5'], [tr('si', 'B', 'si'), 'si5'], [tr('do agudo', 'high C', 'do aigu'), 'do6']])], ...orden('luces') },

  { type: 'r_ultra', message0: tr('distancia del ultrasonido (cm)', 'ultrasonic distance (cm)', 'distance ultrasons (cm)'), ...dato('sensores') },
  { type: 'r_linea', message0: tr('¿ve la línea el sensor %1 ?', '%1 sensor sees the line?', 'le capteur %1 voit la ligne ?'), args0: [D('L', [[tr('izquierdo', 'left', 'gauche'), 'izq'], [tr('derecho', 'right', 'droit'), 'der'], [tr('izquierdo y derecho', 'left and right', 'gauche et droit'), 'dos'], [tr('izquierdo o derecho', 'left or right', 'gauche ou droit'), 'alguno']])], ...dato('sensores', 'Boolean') },
  { type: 'r_color', message0: tr('¿el suelo es %1 ?', 'floor is %1 ?', 'le sol est %1 ?'), args0: [D('C', ['verde', 'blanco', 'negro', 'rojo', 'azul', 'amarillo'].map((c) => [COL[c], c]))], ...dato('sensores', 'Boolean') },
  { type: 'r_direccion', message0: tr('dirección hacia %1', 'direction to %1', 'direction vers %1'), args0: [D('Q', SITIOS)], ...dato('sensores'), tooltip: tr('En grados: 0 es de frente, 90 a la derecha y −90 a la izquierda.', 'In degrees: 0 is straight ahead, 90 to the right and −90 to the left.', 'En degrés : 0 droit devant, 90 à droite et −90 à gauche.') },
  { type: 'r_distancia', message0: tr('distancia hasta %1 (cm)', 'distance to %1 (cm)', 'distance jusqu’à %1 (cm)'), args0: [D('Q', SITIOS)], ...dato('sensores') },
  { type: 'r_tengo', message0: tr('¿tengo la pelota o lata delante?', 'ball or can in front?', 'balle ou canette devant ?'), ...dato('sensores', 'Boolean') },
  { type: 'r_poder', message0: tr('¿llevo un power-up?', 'carrying a power-up?', 'j’ai un bonus ?'), ...dato('sensores', 'Boolean') },
  { type: 'r_rumbo', message0: tr('brújula (0 = campo rival)', 'compass (0 = rival side)', 'boussole (0 = camp adverse)'), ...dato('sensores') },
  { type: 'r_crono', message0: tr('cronómetro (s)', 'timer (s)', 'chronomètre (s)'), ...dato('sensores') },
  { type: 'r_crono0', message0: tr('poner el cronómetro a cero', 'reset timer', 'remettre le chronomètre à zéro'), ...orden('sensores') },
  { type: 'r_tiempo', message0: tr('segundos que quedan', 'seconds left', 'secondes restantes'), ...dato('sensores') },

  { type: 'r_espera', message0: tr('esperar %1 segundos', 'wait %1 seconds', 'attendre %1 secondes'), args0: [V('S')], ...orden('control') },
  { type: 'r_repite', message0: tr('repetir %1 veces', 'repeat %1 times', 'répéter %1 fois'), args0: [V('N')], message1: '%1', args1: [{ type: 'input_statement', name: 'DO' }], ...orden('control') },
  { type: 'r_siempre', message0: tr('por siempre', 'forever', 'pour toujours'), message1: '%1', args1: [{ type: 'input_statement', name: 'DO' }], previousStatement: null, style: 'control' },
  { type: 'r_si', message0: tr('si %1 entonces', 'if %1 then', 'si %1 alors'), args0: [V('C', 'Boolean')], message1: '%1', args1: [{ type: 'input_statement', name: 'DO' }], ...orden('control') },
  { type: 'r_sino', message0: tr('si %1 entonces', 'if %1 then', 'si %1 alors'), args0: [V('C', 'Boolean')], message1: '%1', args1: [{ type: 'input_statement', name: 'DO' }], message2: tr('si no', 'else', 'sinon'), message3: '%1', args3: [{ type: 'input_statement', name: 'SINO' }], ...orden('control') },
  { type: 'r_espera_hasta', message0: tr('esperar hasta que %1', 'wait until %1', 'attendre jusqu’à ce que %1'), args0: [V('C', 'Boolean')], ...orden('control') },
  { type: 'r_hasta', message0: tr('repetir hasta que %1', 'repeat until %1', 'répéter jusqu’à ce que %1'), args0: [V('C', 'Boolean')], message1: '%1', args1: [{ type: 'input_statement', name: 'DO' }], ...orden('control') },
  { type: 'r_parate', message0: tr('detener el programa', 'stop the program', 'arrêter le programme'), previousStatement: null, style: 'control' },
  { type: 'r_abs', message0: tr('valor absoluto de %1', 'absolute value of %1', 'valeur absolue de %1'), args0: [V('X')], ...dato('math_blocks') },
];
const COLORES = { eventos: '#d69a00', motores: '#3f7fd9', luces: '#a5509e', sensores: '#2b8fb0', control: '#d97a14', math_blocks: '#3f9142', logic_blocks: '#3f9142', variable_blocks: '#e06a1b' };

const b = (type, inputs, fields) => ({ kind: 'block', type, ...(inputs && { inputs }), ...(fields && { fields }) });
const cat = (name, estilo, contents) => ({ kind: 'category', name, categorystyle: estilo, contents });
const CAJA = { kind: 'categoryToolbox', contents: [
  cat(tr('Eventos', 'Events', 'Événements'), 'eventos', [b('r_al_empezar'), b('r_al_boton')]),
  cat(tr('Motores', 'Motors', 'Moteurs'), 'motores', [b('r_avanza', { P: num(60) }), b('r_avanza_s', { P: num(60), S: num(1) }), b('r_gira', { P: num(40) }), b('r_gira_g', { G: num(90) }), b('r_hacia', { A: num(0), P: num(80) }), b('r_motores', { I: num(60), D: num(60) }), b('r_para'), b('r_accion'), b('r_usa')]),
  cat(tr('Sensores', 'Sensors', 'Capteurs'), 'sensores', [b('r_ultra'), b('r_linea'), b('r_color'), b('r_direccion'), b('r_distancia'), b('r_tengo'), b('r_poder'), b('r_rumbo'), b('r_crono'), b('r_crono0'), b('r_tiempo')]),
  cat(tr('Control', 'Control', 'Contrôle'), 'control', [b('r_espera', { S: num(1) }), b('r_repite', { N: num(4) }), b('r_siempre'), b('r_si'), b('r_sino'), b('r_espera_hasta'), b('r_hasta'), b('r_parate')]),
  cat(tr('Operar', 'Operators', 'Opérateurs'), 'math_blocks', [b('logic_compare', { A: num(0), B: num(20) }, { OP: 'LT' }), b('logic_operation'), b('logic_negate'), b('math_arithmetic', { A: num(1), B: num(1) }), b('math_random_int', { FROM: num(1), TO: num(10) }), b('r_abs', { X: num(-5) }), b('math_number')]),
  { ...cat(tr('Variables', 'Variables', 'Variables'), 'variable_blocks'), custom: 'VARIABLE' },
  cat(tr('Luz y sonido', 'Lights and sound', 'Lumière et son'), 'luces', [b('r_led'), b('r_nota')]),
] };

/* en el entrenamiento, la misma caja sin los bloques que dan la respuesta hecha */
const CAJA_ENTRENO = { ...CAJA, contents: CAJA.contents.map((c) => (c.contents ? { ...c, contents: c.contents.filter((x) => !NO_VALEN.has(x.type)) } : c)) };

/* ---- programas de ejemplo, escritos en corto ---- */
const n = (v) => ({ shadow: { type: 'math_number', fields: { NUM: v } } });
export const q = (type, inputs = {}, fields = {}) => ({ type, fields, inputs: Object.fromEntries(Object.entries(inputs).map(([k, v]) => [k, typeof v === 'number' ? n(v) : v.type ? { block: v } : v])) });
export const pila = (...l) => l.reduceRight((sig, x) => ({ ...x, ...(sig && { next: { block: sig } }) }), null);
export const prog = (...pilas) => ({ blocks: { languageVersion: 0, blocks: pilas.map((p, i) => ({ ...p, x: 24 + i * 40, y: 24 + i * 420 })) } });
export const menor = (a, v) => q('logic_compare', { A: a, B: v }, { OP: 'LT' }), hacia = (que, p) => q('r_hacia', { A: q('r_direccion', {}, { Q: que }), P: p });
const siempre = (...l) => q('r_siempre', { DO: { block: pila(...l) } });
export const EJEMPLOS = {
  futbol: [
    [tr('Persigue la pelota', 'Chase the ball', 'Suivre la balle'), prog(pila(q('r_al_empezar'), siempre(hacia('objeto', 80))))],
    [tr('Delantero', 'Striker', 'Attaquant'), prog(pila(q('r_al_empezar'), siempre(q('r_sino', {
      C: q('r_tengo'),
      DO: { block: pila(hacia('suya', 70), q('r_si', { C: menor(q('r_abs', { X: q('r_direccion', {}, { Q: 'suya' }) }), 12), DO: { block: pila(q('r_accion')) } })) },
      SINO: { block: pila(hacia('objeto', 80)) },
    }))))],
    [tr('Portero', 'Goalkeeper', 'Gardien'), prog(pila(q('r_al_empezar'), siempre(q('r_sino', {
      C: menor(q('r_distancia', {}, { Q: 'objeto' }), 60),
      DO: { block: pila(hacia('objeto', 90), q('r_si', { C: q('r_tengo'), DO: { block: pila(q('r_accion')) } })) },
      SINO: { block: pila(q('r_sino', { C: menor(q('r_distancia', {}, { Q: 'mia' }), 25), DO: { block: pila(q('r_para')) }, SINO: { block: pila(hacia('mia', 70)) } })) },
    }))))],
  ],
  sumo: [
    [tr('No te salgas', 'Stay inside', 'Rester dedans'), prog(pila(q('r_al_empezar'), siempre(q('r_sino', {
      C: q('r_linea', {}, { L: 'alguno' }), DO: { block: pila(q('r_avanza_s', { P: 80, S: 0.5 }, { D: 'atras' }), q('r_gira_g', { G: 120 }, { D: 'der' })) }, SINO: { block: pila(q('r_avanza', { P: 60 }, { D: 'alante' })) },
    }))))],
    [tr('Luchador', 'Wrestler', 'Lutteur'), prog(pila(q('r_al_empezar'), siempre(q('r_sino', {
      C: q('r_linea', {}, { L: 'alguno' }), DO: { block: pila(q('r_avanza_s', { P: 90, S: 0.4 }, { D: 'atras' })) },
      SINO: { block: pila(hacia('rival', 90), q('r_si', { C: menor(q('r_ultra'), 12), DO: { block: pila(q('r_accion')) } })) },
    }))))],
  ],
  latas: [[tr('Recogelatas', 'Can collector', 'Ramasseur de canettes'), prog(pila(q('r_al_empezar'), siempre(q('r_hasta', { C: q('r_tengo'), DO: { block: pila(hacia('objeto', 80)) } }), q('r_hasta', { C: menor(q('r_distancia', {}, { Q: 'mia' }), 8), DO: { block: pila(hacia('mia', 60)) } }), q('r_avanza_s', { P: 80, S: 0.8 }, { D: 'atras' }))))]],
  carrera: [[tr('Siguelíneas', 'Line follower', 'Suiveur de ligne'), prog(pila(q('r_al_empezar'), siempre(
    q('r_si', { C: q('r_linea', {}, { L: 'dos' }), DO: { block: pila(q('r_motores', { I: 60, D: 60 })) } }),
    q('r_si', { C: q('logic_operation', { A: q('r_linea', {}, { L: 'izq' }), B: q('logic_negate', { BOOL: q('r_linea', {}, { L: 'der' }) }) }, { OP: 'AND' }), DO: { block: pila(q('r_motores', { I: 5, D: 60 })) } }),
    q('r_si', { C: q('logic_operation', { A: q('r_linea', {}, { L: 'der' }), B: q('logic_negate', { BOOL: q('r_linea', {}, { L: 'izq' }) }) }, { OP: 'AND' }), DO: { block: pila(q('r_motores', { I: 60, D: 5 })) } }))))]],
};
export const VACIO = prog(q('r_al_empezar'));

/* ---- el editor ---- */
export async function crearEditor(caja, { pregunta, alCambiar }) {
  await carga('blockly_compressed.js'); await carga('blocks_compressed.js'); await carga(idioma + '.js');
  const B = window.Blockly;
  B.common?.defineBlocksWithJsonArray ? B.common.defineBlocksWithJsonArray(BLOQUES) : B.defineBlocksWithJsonArray(BLOQUES);
  B.dialog.setPrompt((m, d, fn) => pregunta(m, d).then(fn)); B.dialog.setAlert((m, fn) => pregunta(m, null).then(() => fn?.())); B.dialog.setConfirm((m, fn) => pregunta(m, false).then(fn));
  const estilos = Object.fromEntries(Object.entries(COLORES).map(([k, c]) => [k, { colourPrimary: c, ...(k === 'eventos' && { hat: 'cap' }) }]));
  const theme = B.Theme.defineTheme('matchabot', { name: 'matchabot', base: B.Themes.Zelos, blockStyles: estilos, categoryStyles: Object.fromEntries(Object.entries(COLORES).map(([k, c]) => [k, { colour: c }])), fontStyle: { family: 'Roboto, Helvetica, Arial, sans-serif', weight: '500', size: 11 }, componentStyles: { workspaceBackgroundColour: '#f7f8f6', toolboxBackgroundColour: '#ffffff', toolboxForegroundColour: '#16181b', flyoutBackgroundColour: '#e4e7e1', flyoutForegroundColour: '#16181b', flyoutOpacity: 0.97, scrollbarColour: '#a9b0aa' } });
  const abajo = matchMedia('(max-aspect-ratio: 1/1), (max-width: 600px)').matches;
  const ws = B.inject(caja, { toolbox: CAJA, theme, renderer: 'zelos', media: LIB + 'media/', horizontalLayout: abajo, toolboxPosition: abajo ? 'end' : 'start', trashcan: !abajo, sounds: false, zoom: { controls: !abajo, wheel: true, pinch: true, startScale: abajo ? 0.68 : 0.8, minScale: 0.35, maxScale: 1.6 }, move: { scrollbars: true, drag: true, wheel: false }, grid: { spacing: 32, length: 2, colour: '#d3d8d1', snap: false } });
  const lee = () => B.serialization.workspaces.save(ws);
  ws.addChangeListener((e) => { if (!e.isUiEvent && !ws.isDragging()) alCambiar(lee()); });
  let brillan = new Set(), entreno = false;
  return {
    ws, lee,
    pon(json) { try { B.serialization.workspaces.load(json, ws); } catch (e) { console.warn(e); B.serialization.workspaces.load(VACIO, ws); return false; } const arriba = () => { ws.scrollbar?.set(0, 0); ws.scroll?.(20, 20); }; arriba(); requestAnimationFrame(arriba); return true; },
    /* cambia la caja de bloques: la de las misiones o la de los partidos */
    caja(si) { if (si === entreno) return; entreno = si; ws.updateToolbox(si ? CAJA_ENTRENO : CAJA); },
    ajusta() { B.svgResize(ws); },
    cierra() { B.hideChaff(); },
    brilla(ids) { if (ids.size && !brillan.size) B.getSelected?.()?.unselect?.(); const pon = (id, si) => ws.getBlockById(id)?.getSvgRoot().classList.toggle('corre', si); for (const id of brillan) if (!ids.has(id)) pon(id, false); for (const id of ids) pon(id, true); brillan = ids; },
  };
}
