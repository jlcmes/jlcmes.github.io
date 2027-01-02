/* El certificado del entrenamiento: un dibujo en A4 apaisado, para descargarlo o imprimirlo.
   El nombre solo se usa aquí, para pintarlo: ni se guarda ni sale del navegador. */
import { escribir } from '../../pizarra/js/tinta.js';
import { ROBOTS, TITULO } from '../ajustes.js';
import { MISIONES } from '../misiones.js';
import { idioma } from './idioma.js';

const TINTA = '#16181b', MARCO = '#2c463a', VERDE = '#0b6a55', SUAVE = '#535a56', LETRA = 'Roboto, Helvetica, Arial, sans-serif';

/* texto con la letra de la pizarra, centrado en x */
function aMano(c, texto, x, y, tam, color, grosor) {
  const { trazos, w } = escribir(texto, { tam, grosor: 1 }); c.save(); c.translate(x - w / 2, y); c.strokeStyle = color; c.lineWidth = grosor; c.lineCap = c.lineJoin = 'round';
  for (const t of trazos) { c.beginPath(); for (let i = 0; i < t.p.length; i += 2) c.lineTo(t.p[i], -t.p[i + 1]); c.stroke(); } c.restore();
}
/* escribe centrado y, si no cabe, lo encoge */
function centrado(c, texto, x, y, tam, color, peso = 400, ancho = 1380) {
  do c.font = `${peso} ${tam}px ${LETRA}`; while (c.measureText(texto).width > ancho && (tam -= 2) > 14);
  c.fillStyle = color; c.textAlign = 'center'; c.fillText(texto, x, y);
}

/* hechas: { id: { robot, fecha } }. t: los textos */
export async function pintaCertificado(lienzo, nombre, hechas, t) {
  await Promise.all([400, 500, 700, 800].map((p) => document.fonts.load(`${p} 30px Roboto`))).catch(() => {});
  const c = lienzo.getContext('2d'), W = lienzo.width, H = lienzo.height, M = W / 2; c.lineJoin = 'miter';
  c.fillStyle = '#f7f8f6'; c.fillRect(0, 0, W, H); c.strokeStyle = MARCO; c.lineWidth = 34; c.strokeRect(17, 17, W - 34, H - 34); c.strokeStyle = '#f2bd1d'; c.lineWidth = 5; c.strokeRect(52, 52, W - 104, H - 104);
  aMano(c, TITULO, M, 110, 120, TINTA, 13);
  centrado(c, t('certTitulo'), M, 318, 58, VERDE, 800); centrado(c, t('certPara'), M, 388, 32, SUAVE);
  if (nombre.trim()) centrado(c, nombre.trim(), M, 476, 74, TINTA, 700, 1240);
  c.fillStyle = '#9aa39c'; c.fillRect(M - 480, 502, 960, 3);
  centrado(c, t('certTexto', MISIONES.length), M, 568, 34, TINTA);
  /* las misiones, en dos columnas */
  const mitad = Math.ceil(MISIONES.length / 2), paso = Math.min(64, 330 / mitad);
  MISIONES.forEach((m, i) => {
    const x = i < mitad ? 290 : 910, y = 656 + (i % mitad) * paso;
    c.fillStyle = VERDE; c.beginPath(); c.arc(x, y - 11, 21, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 5; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - 9, y - 11); c.lineTo(x - 2, y - 4); c.lineTo(x + 10, y - 18); c.stroke();
    c.textAlign = 'left'; c.fillStyle = TINTA; c.font = `500 32px ${LETRA}`; c.fillText(m.nombre, x + 40, y);
  });
  const robots = [...new Set(MISIONES.map((m) => hechas[m.id]?.robot).filter((r) => ROBOTS[r]))].map((r) => ROBOTS[r].nombre).join(', ');
  const fecha = new Date(Math.max(...MISIONES.map((m) => hechas[m.id]?.fecha || 0))).toLocaleDateString(idioma, { day: 'numeric', month: 'long', year: 'numeric' });
  centrado(c, t('certRobots', robots), M, 1034, 28, SUAVE); centrado(c, fecha, M, 1084, 30, TINTA, 700);
}
