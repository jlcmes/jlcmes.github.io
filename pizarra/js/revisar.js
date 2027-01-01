/* Repasa contenido.js y avisa de lo que no cuadra: archivos que no existen,
   traducciones que faltan, id repetidos… Solo se carga en tu ordenador o con ?revisar */
import { ROBOT, VISITAS } from '../ajustes.js';
import { PARADAS } from '../contenido.js';
import { enlace, recurso } from './base.js';
import { NOTA } from './musica.js';
import { crearPlano, huella } from './plano.js';

const TIPOS = [undefined, 'imanes', 'tarjetas', 'cronologia', 'contacto'], avisos = [];
const existe = async (r) => { try { return (await fetch(r, { method: 'HEAD' })).ok; } catch { return false; } };
const pendientes = [], archivo = (r, donde) => pendientes.push(existe(recurso(r)).then((si) => { if (!si) avisos.push(`${donde}: no encuentro pizarra/${r}`); }));

function traducciones(v, donde) {
  if (!v || typeof v !== 'object') return;
  if (!Array.isArray(v) && 'es' in v) {
    for (const l of ['en', 'fr']) {
      if (!v[l]) avisos.push(`${donde}: falta «${l}» en «${[v.es].flat()[0]}»`);
      else if (Array.isArray(v.es) && v[l].length !== v.es.length) avisos.push(`${donde}: «${l}» tiene ${v[l].length} líneas y el español, ${v.es.length}`);
    }
  }
  Object.values(v).forEach((x) => traducciones(x, donde));
}

const vistos = new Set();
PARADAS.forEach((e, i) => {
  const d = `Parada «${e.id || i + 1}»`;
  if (!/^[a-z0-9-]+$/.test(e.id || '')) avisos.push(`${d}: el id solo puede llevar minúsculas sin tilde, números y guiones`);
  if (vistos.has(e.id)) avisos.push(`${d}: hay dos paradas con ese id`);
  vistos.add(e.id);
  if (!e.titulo) avisos.push(`${d}: le falta el título`);
  if (!TIPOS.includes(e.tipo)) avisos.push(`${d}: no existe el tipo «${e.tipo}»`);
  if (e.tipo === 'contacto' && i < PARADAS.length - 1) avisos.push(`${d}: la de contacto tiene que ser la última`);
  if (!e.tipo && (e.fotos || []).length > 4) avisos.push(`${d}: solo caben cuatro fotos y hay ${e.fotos.length}`);
  for (const f of e.fotos || []) archivo(f.archivo.includes('/') ? f.archivo : 'fotos/' + f.archivo, d);
  for (const n of e.dibujos || []) archivo(`dibujos/${n}.svg`, d);
  for (const t of e.tarjetas || []) {
    if (t.dibujo) archivo(`dibujos/${t.dibujo}.svg`, d);
    for (const c of t.cartas || []) archivo(`cartas/${c}.svg`, d);
  }
  for (const l of [...(e.enlaces || []), ...(e.tarjetas || []), ...(e.fotos || []).filter((x) => x.url)]) {
    if (l.icono) archivo(`iconos/${l.icono}.svg`, d);
    if (!l.url) avisos.push(`${d}: hay un enlace sin url`);
    else for (const u of typeof l.url === 'string' ? [l.url] : Object.values(l.url)) if (!/^([a-z]+:|#)/.test(u)) pendientes.push(existe(enlace(u)).then((si) => { if (!si) avisos.push(`${d}: no encuentro la página ${u}`); }));
  }
  traducciones(e, d);
});
for (const t of [{ que: 'pitido', melodia: ROBOT.pitido }, ...VISITAS.robots]) {
  if (!['pitido', 'dosruedas', 'siguelineas', 'bicho'].includes(t.que)) avisos.push(`Robot: no existe «${t.que}»`);
  for (const n of t.melodia.trim().split(/\s+/)) if (!NOTA.test(n)) avisos.push(`Robot, ${t.que}: no entiendo la nota «${n}»`);
}
const contacto = PARADAS.find((e) => e.tipo === 'contacto'), enPizarra = PARADAS.filter((e) => e !== contacto).length;
for (const forma of ['ancha', 'alta']) for (const luz of ['dia', 'noche']) pendientes.push(fetch(recurso(`luz/${forma}-${luz}.json`)).then((r) => r.json()).catch(() => ({})).then((d) => {
  if (d.huella !== huella(crearPlano(enPizarra, contacto ? (contacto.enlaces || []).length : null, forma === 'alta'))) avisos.push(`La luz del aula (${forma}-${luz}) no es la de estas medidas: ejecuta node _build/luz/hornear.mjs`);
}));
await Promise.all(pendientes);

const caja = document.createElement('aside');
caja.className = 'revision';
caja.textContent = avisos.length ? '' : 'Contenido: todo correcto';
if (avisos.length) {
  const t = document.createElement('b'), ul = document.createElement('ul'), x = document.createElement('button');
  t.textContent = 'Para revisar'; x.textContent = 'Cerrar'; x.onclick = () => caja.remove();
  for (const a of avisos) { const li = document.createElement('li'); li.textContent = a; ul.append(li); }
  caja.append(t, ul, x);
} else setTimeout(() => caja.remove(), 4000);
document.body.append(caja);
