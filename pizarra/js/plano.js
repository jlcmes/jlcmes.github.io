/* Las medidas del aula: de qué tamaño es la pizarra y dónde están la tele, la ventana y las mesas.
   Lo usan la web y el script que calcula la luz (_build/luz/hornear.mjs), así que aquí no puede
   haber nada del navegador. 1 unidad ≈ 16 cm. En horizontal, x = 0 es el centro de la pizarra;
   en vertical, y = 0 también, y el suelo queda en «suelo» */
import { CELDA, LUZ, MESAS, PROPORCION } from '../ajustes.js';

const MARGEN = 0.5;                                      // de la pizarra, por fuera de las paradas
const TELE = 10.4;                                       // ancho de la tele

/* siempre horizontal: descarta las formas altas y se queda con la que deja menos huecos */
function forma(paradas, V) {
  const [min, max] = PROPORCION;
  const mide = (col) => { const filas = Math.ceil(paradas / col); return { col, filas, W: col * V.paso + 2 * MARGEN, H: filas * V.h + 2 * MARGEN, huecos: col * filas - paradas }; };
  const mal = (x) => x.huecos + x.W / x.H * 0.1 + 50 * Math.max(0, min - x.W / x.H, x.W / x.H - max);
  return Array.from({ length: paradas }, (_, i) => mide(i + 1)).sort((a, b) => mal(a) - mal(b))[0];
}

/* paradas: las que van en la pizarra, sin la de contacto. enlaces: cuántos rótulos rodean la tele; null = no hay tele */
export function crearPlano(paradas, enlaces, vertical) {
  const V = vertical ? CELDA.alta : CELDA.ancha, { col, filas, W, H } = forma(paradas, V);
  const suelo = -H / 2 - 7.6, fondo = -0.32, hayTele = enlaces !== null;
  const hueco = hayTele ? TELE + (vertical ? 2.6 : 8) : 0;           // lo que ocupan la tele y sus rótulos
  const vx = W / 2 + hueco + 1.5;                                    // x de la pared de la ventana

  /* la ventana, en alturas desde el suelo: el cristal empieza por encima de los monitores,
     y la persiana, por encima de la pizarra y la tele */
  const v0 = 9.6, corte = 7.6 + H - 1.5, v1 = corte + 5;
  const ventanas = [6, 19, 32], cristales = [[-5.4, -2.1], [-1.7, 1.7], [2.1, 5.4]];   // z del centro de cada una, y de sus tres hojas

  /* las filas van del borde izquierdo de la pizarra a la ventana, sin huecos */
  const mesas = vertical ? MESAS.alta : MESAS.ancha, n = MESAS.porFila, puesto = (vx - 2 + W / 2) / n;
  const xs = Array.from({ length: n }, (_, i) => -W / 2 + puesto * (i + 0.5));
  const zs = Array.from({ length: mesas.filas }, (_, f) => mesas.distancia + f * MESAS.entreFilas);

  let tele = null;
  if (hayTele) {
    const w = TELE, h = (w * 9) / 16, lado = vertical ? 2.2 : 2.6, mitad = vertical ? enlaces : Math.ceil(enlaces / 2);
    const rotulos = Array.from({ length: enlaces }, (_, i) => {       // en el móvil, en fila encima de la tele; si no, a los lados
      const primera = i < mitad, de = primera ? mitad : enlaces - mitad, s = (primera ? i : i - mitad) - (de - 1) / 2;
      return vertical ? [s * (w / de), h / 2 + 0.62 + lado / 2] : [(primera ? -1 : 1) * (w / 2 + 0.75 + lado / 2), -s * (lado + 0.7)];
    });
    tele = { x: W / 2 + 0.42 + hueco / 2 - 0.1, y: suelo + (vertical ? 14.6 : 11.4), w, h, lado, rotulos };
  }
  return {
    vertical, V, col, filas, W, H, suelo, fondo, tele, vx, izquierda: -W / 2 - 12, largo: 62, techo: v1 + 1.2,
    ventana: { v0, corte, v1, ventanas, cristales }, puesto, xs, zs,
  };
}

/* La luz precalculada va en una sola imagen. Cada superficie ocupa un rectángulo:
   u y v son sus lados en unidades, y k, cuántos píxeles por unidad */
export const ATLAS = [512, 640];
export function regiones(p) {
  const X = p.vx - p.izquierda, lista = [
    ['frente', X, p.techo, 512 / X - 0.08], ['lateral', p.largo, p.techo, 4.1], ['suelo', X, p.largo, 3.5],
    ['izquierda', p.largo, p.techo, 1.9], ['techo', X, p.largo, 1.5], ...p.zs.map((_, i) => ['mesa' + i, p.puesto * p.xs.length, 4.2, 5]),
  ];
  const r = {}, [AN, AL] = ATLAS;
  let x = 0, y = 0, alto = 0;
  for (const [n, u, v, k] of lista) {
    const w = Math.min(AN, Math.round(u * k)), h = Math.round(v * k);
    if (x + w > AN) { x = 0; y += alto + 2; alto = 0; }
    r[n] = { x, y, w, h, u, v }; x += w + 2; alto = Math.max(alto, h);
  }
  if (y + alto > AL) throw new Error(`La luz no cabe en la imagen: hacen falta ${y + alto} píxeles de alto`);
  return r;
}

/* si cambia alguna medida, la luz guardada ya no vale: con esto se nota */
export const huella = (p) => {
  let h = 7;
  for (const c of JSON.stringify([p, LUZ.hacia])) h = (h * 31 + c.codePointAt(0)) | 0;
  return (h >>> 0).toString(36);
};
