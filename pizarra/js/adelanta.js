/* Pide las fotos de la pizarra y la luz del aula cuanto antes, mientras aún baja la librería 3D: así la
   clase se abre antes. Las de la tele no, que se piden cuando ya se ve la clase.
   Se descomprimen aparte (ImageBitmap), sin parar la página mientras tanto. */
import { MOMENTOS } from '../ajustes.js';
import { PARADAS, recurso } from './base.js';
import { momentoInicial } from './hora.js';

const pedidas = {};
/* la foto ya descomprimida, o null si el navegador no puede (los SVG, por ejemplo) */
export const mapaDeBits = (url) => (pedidas[url] ||= /\.svg$/.test(url) || !window.createImageBitmap ? Promise.resolve(null)
  : fetch(url).then((r) => (r.ok ? r.blob() : Promise.reject())).then((b) => createImageBitmap(b, { premultiplyAlpha: 'none' })).catch(() => null));
/* la luz guardada del aula: la imagen y los datos (null si no está) */
export const esVertical = (ancho, alto) => ancho / alto < 0.95;      // qué forma de pizarra toca
const luces = {};
export const pedirLuz = (forma, luz) => (luces[forma + luz] ||= Promise.all([
  fetch(recurso(`luz/${forma}-${luz}.json`)).then((r) => r.json()).catch(() => null), mapaDeBits(recurso(`luz/${forma}-${luz}.webp`)),
]));

pedirLuz(esVertical(innerWidth, innerHeight) ? 'alta' : 'ancha', MOMENTOS[momentoInicial()].luz);
for (const e of PARADAS) if (e.tipo !== 'contacto') for (const f of e.fotos || []) mapaDeBits(recurso(f.archivo.includes('/') ? f.archivo : 'fotos/' + f.archivo));
