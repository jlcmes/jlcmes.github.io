/* Los bloques, con Blockly (el motor de Google sobre el que se hizo Scratch 3) y el aspecto
   de Scratch. Para añadir uno: descríbelo en BLOQUES, ponlo en CAJA y dale acción en
   interprete.js */
const LIB = new URL('../lib/blockly/', import.meta.url).href;
const carga = (f) => new Promise((si, no) => { const s = document.createElement('script'); s.src = LIB + f; s.onload = si; s.onerror = () => no(new Error('No se ha podido cargar ' + f)); document.head.append(s); });

const num = (n) => ({ shadow: { type: 'math_number', fields: { NUM: n } } });
const V = (name, check = 'Number') => ({ type: 'input_value', name, check });
const D = (name, options) => ({ type: 'field_dropdown', name, options });
const SENTIDO = [['derecha ↻', 'der'], ['izquierda ↺', 'izq']], MARCHA = [['adelante', 'alante'], ['atrás', 'atras']];
const SITIOS = [['la pelota o lata', 'objeto'], ['la portería o base rival', 'suya'], ['mi portería o base', 'mia'], ['el rival más cercano', 'rival'], ['el power-up más cercano', 'poder'], ['el centro', 'centro']];
const orden = (style) => ({ previousStatement: null, nextStatement: null, style });
const dato = (style, output = 'Number') => ({ output, style, outputShape: output === 'Boolean' ? 1 : 2 });

const BLOQUES = [
  { type: 'r_al_empezar', message0: '⚑ al empezar', nextStatement: null, style: 'eventos' },
  { type: 'r_al_boton', message0: 'al pulsar el botón %1', args0: [D('N', [['1', '1'], ['2', '2']])], nextStatement: null, style: 'eventos' },

  { type: 'r_avanza', message0: 'ir hacia %1 al %2 %%', args0: [D('D', MARCHA), V('P')], ...orden('motores') },
  { type: 'r_avanza_s', message0: 'ir hacia %1 al %2 %% durante %3 s', args0: [D('D', MARCHA), V('P'), V('S')], ...orden('motores') },
  { type: 'r_gira', message0: 'girar a la %1 al %2 %%', args0: [D('D', SENTIDO), V('P')], ...orden('motores') },
  { type: 'r_gira_g', message0: 'girar a la %1 %2 grados', args0: [D('D', SENTIDO), V('G')], ...orden('motores') },
  { type: 'r_hacia', message0: 'ir en dirección %1 al %2 %%', args0: [V('A'), V('P')], ...orden('motores'), tooltip: '0 es de frente; los grados positivos, a la derecha; los negativos, a la izquierda. Gira y avanza a la vez.' },
  { type: 'r_motores', message0: 'motor izquierdo %1 %% derecho %2 %%', args0: [V('I'), V('D')], ...orden('motores') },
  { type: 'r_para', message0: 'parar motores', ...orden('motores') },
  { type: 'r_accion', message0: 'chutar o embestir', ...orden('motores'), tooltip: 'Lo mismo que el botón grande: chutar, empujar, embestir o turbo, según el juego.' },

  { type: 'r_usa', message0: 'usar el power-up', ...orden('motores'), tooltip: 'Gasta el power-up que lleva: turbo, salto, gigante, aceite o imán.' },

  { type: 'r_led', message0: 'encender LED %1', args0: [D('C', [['rojo', '1'], ['verde', '2'], ['azul', '3'], ['amarillo', '4'], ['morado', '5'], ['blanco', '6'], ['apagado', '0']])], ...orden('luces') },
  { type: 'r_nota', message0: 'tocar nota %1', args0: [D('N', [['do', 'do5'], ['re', 're5'], ['mi', 'mi5'], ['fa', 'fa5'], ['sol', 'sol5'], ['la', 'la5'], ['si', 'si5'], ['do agudo', 'do6']])], ...orden('luces') },

  { type: 'r_ultra', message0: 'distancia del ultrasonido (cm)', ...dato('sensores') },
  { type: 'r_linea', message0: '¿ve la línea el sensor %1 ?', args0: [D('L', [['izquierdo', 'izq'], ['derecho', 'der'], ['izquierdo y derecho', 'dos'], ['izquierdo o derecho', 'alguno']])], ...dato('sensores', 'Boolean') },
  { type: 'r_color', message0: '¿el suelo es %1 ?', args0: [D('C', ['verde', 'blanco', 'negro', 'rojo', 'azul', 'amarillo'].map((c) => [c, c]))], ...dato('sensores', 'Boolean') },
  { type: 'r_direccion', message0: 'dirección hacia %1', args0: [D('Q', SITIOS)], ...dato('sensores'), tooltip: 'En grados: 0 es de frente, 90 a la derecha y −90 a la izquierda.' },
  { type: 'r_distancia', message0: 'distancia hasta %1 (cm)', args0: [D('Q', SITIOS)], ...dato('sensores') },
  { type: 'r_tengo', message0: '¿tengo la pelota o lata delante?', ...dato('sensores', 'Boolean') },
  { type: 'r_poder', message0: '¿llevo un power-up?', ...dato('sensores', 'Boolean') },
  { type: 'r_rumbo', message0: 'brújula (0 = campo rival)', ...dato('sensores') },
  { type: 'r_crono', message0: 'cronómetro (s)', ...dato('sensores') },
  { type: 'r_crono0', message0: 'poner el cronómetro a cero', ...orden('sensores') },
  { type: 'r_tiempo', message0: 'segundos que quedan', ...dato('sensores') },

  { type: 'r_espera', message0: 'esperar %1 segundos', args0: [V('S')], ...orden('control') },
  { type: 'r_repite', message0: 'repetir %1 veces', args0: [V('N')], message1: '%1', args1: [{ type: 'input_statement', name: 'DO' }], ...orden('control') },
  { type: 'r_siempre', message0: 'por siempre', message1: '%1', args1: [{ type: 'input_statement', name: 'DO' }], previousStatement: null, style: 'control' },
  { type: 'r_si', message0: 'si %1 entonces', args0: [V('C', 'Boolean')], message1: '%1', args1: [{ type: 'input_statement', name: 'DO' }], ...orden('control') },
  { type: 'r_sino', message0: 'si %1 entonces', args0: [V('C', 'Boolean')], message1: '%1', args1: [{ type: 'input_statement', name: 'DO' }], message2: 'si no', message3: '%1', args3: [{ type: 'input_statement', name: 'SINO' }], ...orden('control') },
  { type: 'r_espera_hasta', message0: 'esperar hasta que %1', args0: [V('C', 'Boolean')], ...orden('control') },
  { type: 'r_hasta', message0: 'repetir hasta que %1', args0: [V('C', 'Boolean')], message1: '%1', args1: [{ type: 'input_statement', name: 'DO' }], ...orden('control') },
  { type: 'r_parate', message0: 'detener el programa', previousStatement: null, style: 'control' },
  { type: 'r_abs', message0: 'valor absoluto de %1', args0: [V('X')], ...dato('math_blocks') },
];
const COLORES = { eventos: '#d69a00', motores: '#3f7fd9', luces: '#a5509e', sensores: '#2b8fb0', control: '#d97a14', math_blocks: '#3f9142', logic_blocks: '#3f9142', variable_blocks: '#e06a1b' };

const b = (type, inputs, fields) => ({ kind: 'block', type, ...(inputs && { inputs }), ...(fields && { fields }) });
const cat = (name, estilo, contents) => ({ kind: 'category', name, categorystyle: estilo, contents });
const CAJA = { kind: 'categoryToolbox', contents: [
  cat('Eventos', 'eventos', [b('r_al_empezar'), b('r_al_boton')]),
  cat('Motores', 'motores', [b('r_avanza', { P: num(60) }), b('r_avanza_s', { P: num(60), S: num(1) }), b('r_gira', { P: num(40) }), b('r_gira_g', { G: num(90) }), b('r_hacia', { A: num(0), P: num(80) }), b('r_motores', { I: num(60), D: num(60) }), b('r_para'), b('r_accion'), b('r_usa')]),
  cat('Sensores', 'sensores', [b('r_ultra'), b('r_linea'), b('r_color'), b('r_direccion'), b('r_distancia'), b('r_tengo'), b('r_poder'), b('r_rumbo'), b('r_crono'), b('r_crono0'), b('r_tiempo')]),
  cat('Control', 'control', [b('r_espera', { S: num(1) }), b('r_repite', { N: num(4) }), b('r_siempre'), b('r_si'), b('r_sino'), b('r_espera_hasta'), b('r_hasta'), b('r_parate')]),
  cat('Operar', 'math_blocks', [b('logic_compare', { A: num(0), B: num(20) }, { OP: 'LT' }), b('logic_operation'), b('logic_negate'), b('math_arithmetic', { A: num(1), B: num(1) }), b('math_random_int', { FROM: num(1), TO: num(10) }), b('r_abs', { X: num(-5) }), b('math_number')]),
  { ...cat('Variables', 'variable_blocks'), custom: 'VARIABLE' },
  cat('Luz y sonido', 'luces', [b('r_led'), b('r_nota')]),
] };

/* ---- programas de ejemplo, escritos en corto ---- */
const n = (v) => ({ shadow: { type: 'math_number', fields: { NUM: v } } });
const q = (type, inputs = {}, fields = {}) => ({ type, fields, inputs: Object.fromEntries(Object.entries(inputs).map(([k, v]) => [k, typeof v === 'number' ? n(v) : v.type ? { block: v } : v])) });
const pila = (...l) => l.reduceRight((sig, x) => ({ ...x, ...(sig && { next: { block: sig } }) }), null);
const prog = (...pilas) => ({ blocks: { languageVersion: 0, blocks: pilas.map((p, i) => ({ ...p, x: 24 + i * 40, y: 24 + i * 420 })) } });
const menor = (a, v) => q('logic_compare', { A: a, B: v }, { OP: 'LT' }), hacia = (que, p) => q('r_hacia', { A: q('r_direccion', {}, { Q: que }), P: p });
const siempre = (...l) => q('r_siempre', { DO: { block: pila(...l) } });
export const EJEMPLOS = {
  futbol: [
    ['Persigue la pelota', prog(pila(q('r_al_empezar'), siempre(hacia('objeto', 80))))],
    ['Delantero', prog(pila(q('r_al_empezar'), siempre(q('r_sino', {
      C: q('r_tengo'),
      DO: { block: pila(hacia('suya', 70), q('r_si', { C: menor(q('r_abs', { X: q('r_direccion', {}, { Q: 'suya' }) }), 12), DO: { block: pila(q('r_accion')) } })) },
      SINO: { block: pila(hacia('objeto', 80)) },
    }))))],
    ['Portero', prog(pila(q('r_al_empezar'), siempre(q('r_sino', {
      C: menor(q('r_distancia', {}, { Q: 'objeto' }), 60),
      DO: { block: pila(hacia('objeto', 90), q('r_si', { C: q('r_tengo'), DO: { block: pila(q('r_accion')) } })) },
      SINO: { block: pila(q('r_sino', { C: menor(q('r_distancia', {}, { Q: 'mia' }), 25), DO: { block: pila(q('r_para')) }, SINO: { block: pila(hacia('mia', 70)) } })) },
    }))))],
  ],
  sumo: [
    ['No te salgas', prog(pila(q('r_al_empezar'), siempre(q('r_sino', {
      C: q('r_linea', {}, { L: 'alguno' }), DO: { block: pila(q('r_avanza_s', { P: 80, S: 0.5 }, { D: 'atras' }), q('r_gira_g', { G: 120 }, { D: 'der' })) }, SINO: { block: pila(q('r_avanza', { P: 60 }, { D: 'alante' })) },
    }))))],
    ['Luchador', prog(pila(q('r_al_empezar'), siempre(q('r_sino', {
      C: q('r_linea', {}, { L: 'alguno' }), DO: { block: pila(q('r_avanza_s', { P: 90, S: 0.4 }, { D: 'atras' })) },
      SINO: { block: pila(hacia('rival', 90), q('r_si', { C: menor(q('r_ultra'), 12), DO: { block: pila(q('r_accion')) } })) },
    }))))],
  ],
  latas: [['Recogelatas', prog(pila(q('r_al_empezar'), siempre(q('r_hasta', { C: q('r_tengo'), DO: { block: pila(hacia('objeto', 80)) } }), q('r_hasta', { C: menor(q('r_distancia', {}, { Q: 'mia' }), 8), DO: { block: pila(hacia('mia', 60)) } }), q('r_avanza_s', { P: 80, S: 0.8 }, { D: 'atras' }))))]],
  carrera: [['Siguelíneas', prog(pila(q('r_al_empezar'), siempre(
    q('r_si', { C: q('r_linea', {}, { L: 'dos' }), DO: { block: pila(q('r_motores', { I: 60, D: 60 })) } }),
    q('r_si', { C: q('logic_operation', { A: q('r_linea', {}, { L: 'izq' }), B: q('logic_negate', { BOOL: q('r_linea', {}, { L: 'der' }) }) }, { OP: 'AND' }), DO: { block: pila(q('r_motores', { I: 5, D: 60 })) } }),
    q('r_si', { C: q('logic_operation', { A: q('r_linea', {}, { L: 'der' }), B: q('logic_negate', { BOOL: q('r_linea', {}, { L: 'izq' }) }) }, { OP: 'AND' }), DO: { block: pila(q('r_motores', { I: 60, D: 5 })) } }))))]],
};
export const VACIO = prog(q('r_al_empezar'));

/* ---- el editor ---- */
export async function crearEditor(caja, { pregunta, alCambiar }) {
  await carga('blockly_compressed.js'); await carga('blocks_compressed.js'); await carga('es.js');
  const B = window.Blockly;
  B.common?.defineBlocksWithJsonArray ? B.common.defineBlocksWithJsonArray(BLOQUES) : B.defineBlocksWithJsonArray(BLOQUES);
  B.dialog.setPrompt((m, d, fn) => pregunta(m, d).then(fn)); B.dialog.setAlert((m, fn) => pregunta(m, null).then(() => fn?.())); B.dialog.setConfirm((m, fn) => pregunta(m, false).then(fn));
  const estilos = Object.fromEntries(Object.entries(COLORES).map(([k, c]) => [k, { colourPrimary: c, ...(k === 'eventos' && { hat: 'cap' }) }]));
  const theme = B.Theme.defineTheme('matchabot', { name: 'matchabot', base: B.Themes.Zelos, blockStyles: estilos, categoryStyles: Object.fromEntries(Object.entries(COLORES).map(([k, c]) => [k, { colour: c }])), fontStyle: { family: 'Roboto, Helvetica, Arial, sans-serif', weight: '500', size: 11 }, componentStyles: { workspaceBackgroundColour: '#f7f8f6', toolboxBackgroundColour: '#ffffff', toolboxForegroundColour: '#16181b', flyoutBackgroundColour: '#e4e7e1', flyoutForegroundColour: '#16181b', flyoutOpacity: 0.97, scrollbarColour: '#a9b0aa' } });
  const abajo = matchMedia('(max-aspect-ratio: 1/1), (max-width: 600px)').matches;
  const ws = B.inject(caja, { toolbox: CAJA, theme, renderer: 'zelos', media: LIB + 'media/', horizontalLayout: abajo, toolboxPosition: abajo ? 'end' : 'start', trashcan: !abajo, sounds: false, zoom: { controls: !abajo, wheel: true, pinch: true, startScale: abajo ? 0.68 : 0.8, minScale: 0.35, maxScale: 1.6 }, move: { scrollbars: true, drag: true, wheel: false }, grid: { spacing: 32, length: 2, colour: '#d3d8d1', snap: false } });
  const lee = () => B.serialization.workspaces.save(ws);
  ws.addChangeListener((e) => { if (!e.isUiEvent && !ws.isDragging()) alCambiar(lee()); });
  let brillan = new Set();
  return {
    ws, lee,
    pon(json) { try { B.serialization.workspaces.load(json, ws); } catch (e) { console.warn(e); B.serialization.workspaces.load(VACIO, ws); return false; } ws.scrollbar?.set(0, 0); ws.scroll?.(20, 20); return true; },
    ajusta() { B.svgResize(ws); },
    cierra() { B.hideChaff(); },
    brilla(ids) { const pon = (id, si) => ws.getBlockById(id)?.getSvgRoot().classList.toggle('corre', si); for (const id of brillan) if (!ids.has(id)) pon(id, false); for (const id of ids) pon(id, true); brillan = ids; },
  };
}
