/* Pide las fotos de la pizarra cuanto antes, mientras aún baja la librería 3D: así la
   clase se abre antes. Las de la tele no, que se piden cuando ya se ve la clase. */
import { PARADAS, recurso } from './base.js';

export const pedidas = PARADAS.filter((e) => e.tipo !== 'contacto').flatMap((e) => e.fotos || []).map((f) => {
  const i = new Image();
  i.crossOrigin = 'anonymous';                       // igual que las pide three.js, para no bajarlas dos veces
  i.src = recurso(f.archivo.includes('/') ? f.archivo : 'fotos/' + f.archivo);
  return i;
});
