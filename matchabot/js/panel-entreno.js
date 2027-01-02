/* La pantalla del entrenamiento: la lista de misiones, el encargo encima de los bloques, el
   resultado de cada intento, el progreso y el certificado. Las reglas están en entreno.js.

   El progreso se guarda solo en este navegador, en localStorage, como «matchabot.entreno»:
   { hechas: { idMision: { robot, fecha } }, programas: { idMision: bloques }, modelo, num } */
import { ROBOTS } from '../ajustes.js';
import { MISIONES, NIVELES, ROBOTS_ENTRENO } from '../misiones.js';
import { pintaCertificado } from './certificado.js';
import { Entreno, revisa } from './entreno.js';

const $ = (id) => document.getElementById(id);

/* usa: lo que pone principal.js { t, T, crea, guarda, pregunta, descarga, arranca, frena, abreBloques, cargaMision, celebra, suena, sal } */
export function crearPanelEntreno(usa) {
  const { t, T, crea, guarda } = usa, leido = guarda.lee('entreno', {}) || {};
  const datos = { hechas: {}, programas: {}, modelo: 'coche', num: 0, ...leido };
  /* guarda y comprueba que se ha quedado guardado: hay navegadores que no dejan, y entonces se avisa */
  const salva = () => { guarda.pon('entreno', datos); const ok = !!guarda.lee('entreno', null); $('e-sin').hidden = ok; $('e-guardado').hidden = !ok; }, cuantas = () => MISIONES.filter((m) => datos.hechas[m.id]).length, todas = () => cuantas() === MISIONES.length;
  const s = new Entreno(datos.modelo, {
    alPasar() { usa.arranca(); pintaEstado(); },
    alAcabar(bien, motivo) {
      usa.frena();
      if (bien) { datos.hechas[s.mision.id] = { robot: s.modelo, fecha: Date.now() }; salva(); pinta(); usa.celebra(s.mio); } else usa.suena('fuera');
      resultado(bien, bien ? (todas() ? T.eTodas : s.mision.nombre) : T.eMotivos[motivo]);
    },
  });
  s.alSacar = () => usa.suena('lata');

  function pintaInicio() { const n = cuantas(); $('i-progreso').textContent = n ? t('eProgreso', n, MISIONES.length) : ''; }
  function pinta() {
    const n = cuantas(); pintaInicio();
    $('e-progreso').textContent = t('eProgreso', n, MISIONES.length); $('e-barra').max = MISIONES.length; $('e-barra').value = n;
    $('e-falta').textContent = t('certFalta', MISIONES.length); $('e-falta').hidden = todas(); $('e-cert').hidden = !todas(); $('e-borrar').hidden = !n && !Object.keys(datos.programas).length;
    $('e-robots').replaceChildren(...Object.entries(ROBOTS_ENTRENO).map(([k, placa]) => { const b = crea('button'); b.append(crea('span', ROBOTS[k].nombre), crea('small', placa)); b.setAttribute('aria-pressed', k === s.modelo); b.onclick = () => { usa.frena(); datos.modelo = k; salva(); s.vesteDe(k); resultado(); pinta(); }; return b; }));
    $('e-misiones').replaceChildren(...NIVELES.map((nivel, i) => {
      const d = crea('div'), ol = crea('ol'); d.append(crea('h3', nivel), ol);
      MISIONES.forEach((m, k) => {
        if (m.nivel !== i) return; const hecha = datos.hechas[m.id], li = crea('li', undefined, hecha ? 'hecha' : ''), b = crea('button'), c = crea('i', k + 1), x = crea('span'); c.setAttribute('aria-hidden', 'true');
        x.append(crea('b', m.nombre)); if (hecha) x.append(crea('small', ROBOTS[hecha.robot] ? t('eHechaCon', ROBOTS[hecha.robot].nombre) : T.eHecha));
        if (k === s.num) b.setAttribute('aria-current', 'true'); b.append(c, x); if (hecha) { const v = crea('em', '✓'); v.setAttribute('aria-hidden', 'true'); b.append(v); } b.onclick = () => elige(k); li.append(b); ol.append(li);
      });
      return d;
    }));
  }
  function pintaEncargo() { const m = s.mision; $('m-nombre').textContent = `${s.num + 1}. ${m.nombre}`; $('m-objetivo').textContent = m.objetivo; $('m-pista').textContent = m.pista; $('m-ayuda').open = false; $('encargo').scrollTop = 0; }
  function pintaEstado() { const e = s.estado, v = s.rondas > 1 && e === 'corre' ? t('eRonda', s.ronda + 1, s.rondas) : e === 'pasa' ? T.eRondaBien : ''; if ($('estado').textContent !== v) $('estado').textContent = v; $('estado').hidden = !v; }
  /* el aviso de abajo. Sin argumentos, lo quita */
  function resultado(bien, texto) {
    $('resultado').hidden = texto === undefined; if (texto === undefined) return;
    $('resultado').classList.toggle('bien', !!bien); $('r-titulo').textContent = bien ? T.eBien : T.eCasi; $('r-texto').textContent = texto;
    $('r-sigue').hidden = !bien || todas(); $('r-cert').hidden = !bien || !todas(); $('r-cierra').hidden = false;
  }
  /* la primera sin hacer, empezando por la de después de la actual */
  const siguiente = () => { for (let i = 1; i <= MISIONES.length; i++) { const k = (s.num + i) % MISIONES.length; if (!datos.hechas[MISIONES[k].id]) return k; } return 0; };
  function prepara(k) { usa.frena(); s.pon(k); datos.num = s.num; salva(); resultado(); pinta(); pintaEncargo(); usa.cargaMision(); }
  function elige(k) { prepara(k); usa.abreBloques(); }

  /* el certificado */
  const dibuja = () => pintaCertificado($('c-dibujo'), $('c-nombre').value, datos.hechas, t);
  async function certificado() { if (!todas()) return; await dibuja(); $('certificado').showModal(); }
  $('c-nombre').oninput = dibuja; $('certificado').querySelector('form').onsubmit = (e) => { if (e.submitter?.value !== 'no') e.preventDefault(); };
  $('certificado').onclose = () => { $('c-nombre').value = ''; };      // el ordenador puede ser de toda la clase
  $('c-nombre').onkeydown = (e) => { if (e.key === 'Enter') e.preventDefault(); };
  $('c-baja').onclick = () => $('c-dibujo').toBlob((b) => usa.descarga(T.certArchivo, b), 'image/png');

  $('e-cert').onclick = $('r-cert').onclick = certificado; $('r-sigue').onclick = () => elige(siguiente()); $('r-cierra').onclick = () => { resultado(); usa.abreBloques(); };
  $('e-volver').onclick = usa.sal;
  $('e-borrar').onclick = async () => { if (!await usa.pregunta(T.eSeguroBorrar, false)) return; Object.assign(datos, { hechas: {}, programas: {} }); prepara(0); };
  pintaInicio();

  return {
    sesion: s, pintaEstado,
    entra() { prepara(MISIONES[datos.num] && !datos.hechas[MISIONES[datos.num].id] ? datos.num : siguiente()); },
    /* de la lección a la lista, con la misión en la que estabas a la vista */
    vuelve() { usa.frena(); resultado(); pinta(); pintaEstado(); $('e-misiones').querySelector('[aria-current]')?.scrollIntoView({ block: 'center' }); },
    sal() { usa.frena(); resultado(); pintaInicio(); },
    /* el programa de la misión que está puesta */
    get programa() { return datos.programas[s.mision.id] || null; },
    apunta(json) { datos.programas[s.mision.id] = json; salva(); },
    /* Ejecutar: lo revisa y, si vale, empieza un intento desde la primera ronda */
    intenta(json) { const pega = revisa(s.mision, json); resultado(); if (pega) { resultado(false, pega.slice(1).reduce((x, v, i) => x.replace(`{${i}}`, v), T.eMotivos[pega[0]])); return false; } s.empieza(); pintaEstado(); return true; },
  };
}
