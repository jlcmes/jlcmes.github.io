/* Pide las fotos de la pizarra cuanto antes, mientras aún baja la librería 3D: así la
   clase se abre antes. Las de la tele no, que se piden cuando ya se ve la clase.
   Se descomprimen aparte (ImageBitmap), sin parar la página mientras tanto. */
import { PARADAS, recurso } from './base.js';

const pedidas = {};
/* la foto ya descomprimida, o null si el navegador no puede (los SVG, por ejemplo) */
export const mapaDeBits = (url) => (pedidas[url] ||= /\.svg$/.test(url) || !window.createImageBitmap ? Promise.resolve(null)
  : fetch(url).then((r) => (r.ok ? r.blob() : Promise.reject())).then((b) => createImageBitmap(b, { premultiplyAlpha: 'none' })).catch(() => null));

for (const e of PARADAS) if (e.tipo !== 'contacto') for (const f of e.fotos || []) mapaDeBits(recurso(f.archivo.includes('/') ? f.archivo : 'fotos/' + f.archivo));
