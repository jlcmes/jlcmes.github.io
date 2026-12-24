/* El idioma: el de ?lang= en la dirección, el que se eligió la última vez o, si no, inglés.
   Los textos están en textos.js, ajustes.js y escenarios.js como { es, en, fr } */
export const IDIOMAS = { en: 'English', es: 'Español', fr: 'Français' };
export const idioma = (() => {
  if (typeof document === 'undefined') return 'es';              // las pruebas, sin navegador
  let l = new URLSearchParams(location.search).get('lang');
  try { if (IDIOMAS[l]) localStorage.setItem('matchabot.idioma', l); else l = localStorage.getItem('matchabot.idioma'); } catch { /* sin sitio donde guardar */ }
  l = IDIOMAS[l] ? l : 'en'; document.documentElement.lang = l; return l;
})();
export const tr = (es, en, fr) => ({ es, en, fr })[idioma];
/* { es, en, fr } → el texto que toca. Recorre listas y objetos enteros */
export function traducir(v) {
  if (Array.isArray(v)) return v.map(traducir);
  if (!v || typeof v !== 'object') return v;
  if ('es' in v && 'en' in v) return v[idioma] ?? v.en;
  return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, traducir(x)]));
}
