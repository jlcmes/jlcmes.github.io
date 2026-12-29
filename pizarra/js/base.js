/* Idioma y rutas. La misma pizarra sirve para index.html, en/index.html y
   fr/index.html: el idioma sale de <html lang="…"> y los archivos se buscan
   siempre desde la carpeta pizarra/, esté donde esté la página. */
import * as C from '../contenido.js';

const PIZARRA = new URL('../', import.meta.url), WEB = new URL('../', PIZARRA);
const idioma = document.documentElement.lang || 'es';

/* { es, en, fr } → el texto que toca. Recorre listas y objetos enteros */
export function traducir(v) {
  if (Array.isArray(v)) return v.map(traducir);
  if (!v || typeof v !== 'object') return v;
  if ('es' in v) return traducir(v[idioma] ?? v.es);
  return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, traducir(x)]));
}
export const PARADAS = traducir(C.PARADAS), TEXTOS = traducir(C.TEXTOS), ANTES = C.ANTES;
export const TACTIL = matchMedia('(pointer: coarse)').matches;                     // móvil o tableta: se dibuja con menos detalle
export const recurso = (r) => new URL(r, PIZARRA).href;                          // fotos, dibujos, letra…
export const enlace = (u) => (/^([a-z]+:|#)/.test(u) ? u : new URL(u, WEB).href);    // los de la propia web, desde la raíz; con #, en esta página
