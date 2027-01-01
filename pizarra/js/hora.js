/* Qué momento del día es en el aula: 'dia', 'tarde' (también el amanecer) o 'noche' */
import { HORA, MOMENTOS } from '../ajustes.js';

/* las horas de sol cambian con el mes. No hace falta clavarlas: es la hora del reloj del visitante, y se supone que
   vive más o menos a la altura de España, con cambio de hora en verano */
export function momentoDe(fecha) {
  const ano = fecha.getFullYear(), dia = (fecha - new Date(ano, 0, 1)) / 864e5, hora = fecha.getHours() + fecha.getMinutes() / 60;
  const verano = dia > 86 && dia < 300 ? 1 : 0, mediodia = 13 + verano, media = 6 + 1.35 * Math.sin((2 * Math.PI * (dia - 80)) / 365);
  const sale = mediodia - media, pone = mediodia + media;
  if (hora < sale - 0.4 || hora > pone + 0.4) return 'noche';
  return hora < sale + 1 || hora > pone - 1.3 ? 'tarde' : 'dia';
}
/* manda ?momento=noche en la dirección; si no, HORA en ajustes.js; y si es «auto», el reloj */
export function momentoInicial() {
  const pedido = new URLSearchParams(location.search).get('momento') || HORA;
  return MOMENTOS[pedido] ? pedido : momentoDe(new Date());
}
