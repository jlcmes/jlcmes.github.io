/* El modo entrenamiento, sin pantallas: monta el campo de cada misión (misiones.js), mira si el
   programa es válido y vigila si se cumple el objetivo. Hace de sala para principal.js, con un
   solo robot, sin red, sin bots y sin marcador. */
import { MISIONES, ROBOTS_ENTRENO } from '../misiones.js';
import { altura, color, crearPartida, fisica, R, ultrasonido } from './mundo.js';

const PASO = 1 / 60, QUIETO = 0.6;                              // segundos parado para darlo por bueno
const dentro = ([x, y, w, h], q) => Math.abs(q.x - x) < w / 2 && Math.abs(q.y - y) < h / 2;

/* bloques que aquí no valen: dan la respuesta hecha o son de los partidos. Tampoco salen en la caja */
export const NO_VALEN = new Set(['r_accion', 'r_usa', 'r_direccion', 'r_distancia', 'r_tengo', 'r_poder', 'r_rumbo', 'r_tiempo']);

/* los tipos de bloque que se ejecutan: los que cuelgan de un evento, sin los números sueltos */
export function usados(json) {
  const l = [], mira = (b) => { for (; b; b = b.next?.block) { l.push(b.type); for (const i of Object.values(b.inputs || {})) mira(i.block); } };
  for (const b of json?.blocks?.blocks || []) if (b.type.startsWith('r_al_')) mira(b);
  return l;
}
/* qué le falta a un programa para poder probarlo en una misión: [motivo, dato] o null */
export function revisa(mision, json) {
  const l = usados(json);
  if (!l.some((t) => !t.startsWith('r_al_'))) return ['vacio'];
  if (l.some((t) => NO_VALEN.has(t))) return ['noVale'];
  if (mision.pide?.some((t) => !l.includes(t))) return ['faltaBloque'];
  if (mision.maxBloques && l.length > mision.maxBloques) return ['muchosBloques', l.length, mision.maxBloques];
  return null;
}

let serie = 0;
export class Entreno {
  /* avisos: alPasar(ronda) cuando toca otra ronda con el mismo programa, y alAcabar(bien, motivo) */
  constructor(modelo, { alPasar, alAcabar }) {
    Object.assign(this, { entreno: true, alPasar, alAcabar, plaza: 0, plazas: [{ id: 'yo' }], conf: { juego: 'mision' }, l: 0, r: 0, led: 0, resto: 0 });
    this.modelo = ROBOTS_ENTRENO[modelo] ? modelo : 'coche'; this.pon(0);
  }
  get mision() { return MISIONES[this.num]; }
  get rondas() { return this.mision.rondas || 1; }
  get mio() { return this.p.robots[0]; }
  /* elige misión */
  pon(num) { this.num = MISIONES[num] ? num : 0; this.reinicia(); }
  vesteDe(modelo) { this.modelo = modelo; this.reinicia(); }
  /* otro intento desde la primera ronda, con el campo cambiado */
  reinicia(suerte = Math.random()) { this.suerte = suerte; this.ronda = 0; this.estado = 'listo'; this.campo(); }
  campo() {
    const c = this.mision.campo(this.ronda, this.suerte); this.logro = c.logro;
    this.p = crearPartida('mision', 1, 0, { ...c, id: `mision${++serie}` });
    Object.assign(this.p, { fase: 'juega', libre: true }); this.p.robots[1].activo = false; this.mio.modelo = this.modelo;
    this.l = this.r = this.led = this.t = this.quieto = this.rojo = 0; this.sale = false; this.faltan = [...(this.logro.visita || [])];
  }
  empieza() { if (this.estado !== 'listo') this.reinicia(); this.estado = 'corre'; }
  /* parado a mano: el robot se queda donde está, para ver qué ha pasado */
  para() { if (this.estado === 'corre' || this.estado === 'pasa') this.estado = 'parado'; this.l = this.r = 0; }
  acaba(bien, motivo) { this.estado = bien ? 'bien' : 'mal'; this.l = this.r = 0; this.alAcabar(bien, motivo); }

  /* un fotograma. vivo: si al programa le queda algo por hacer */
  avanza(dt, vivo = true) {
    this.resto = Math.min(this.resto + dt, 0.25);
    while (this.resto >= PASO) {
      this.resto -= PASO; const q = this.mio, corre = this.estado === 'corre'; q.l = corre ? this.l : 0; q.r = corre ? this.r : 0; q.led = this.led;
      fisica(this.p, PASO);
      if (this.estado === 'pasa') { this.pausa -= PASO; if (this.pausa <= 0) { this.ronda++; this.campo(); this.estado = 'corre'; this.alPasar(this.ronda); return; } }
      else if (corre) this.vigila(vivo);
    }
  }
  /* ¿se ha cumplido ya?, ¿se ha equivocado? */
  vigila(vivo) {
    const g = this.logro, p = this.p, q = this.mio; this.t += PASO;
    this.quieto = Math.hypot(q.vx, q.vy) < 0.12 && Math.abs(q.w) < 0.15 ? this.quieto + PASO : 0;
    const parado = this.quieto >= QUIETO;
    if (g.sinTocar && this.toca()) return this.acaba(false, 'tocado');
    if (g.error && dentro(g.error, q)) return this.acaba(false, 'equivocada');
    if (g.semaforo && !this.sale) {
      if (q.led === 1 && this.quieto > 0) this.rojo += PASO;
      const [x, y] = p.e.salida; if (Math.hypot(q.x - x, q.y - y) > 0.25) { if (this.rojo < g.semaforo - 0.1 || q.led !== 2) return this.acaba(false, 'saltado'); this.sale = true; }
    }
    if (g.despeja) {
      if (Math.hypot(q.x, q.y) > g.despeja + 0.4) return this.acaba(false, 'salido');
      const quedan = p.cosas.filter((o) => Math.hypot(o.x, o.y) < g.despeja + 0.2); if (quedan.length < p.cosas.length) { p.cosas = quedan; this.alSacar?.(); }
    }
    this.faltan = this.faltan.filter(([x, y]) => Math.hypot(q.x - x, q.y - y) > 1);
    const hecho = !this.faltan.length && (!g.semaforo || this.sale) && (!g.despeja || !p.cosas.length)
      && (!g.meta || (dentro(g.meta, q) && (g.paso || parado)))
      && (!g.paraEn || (parado && color(p, 0) === g.paraEn))
      && (!g.frena || (parado && ultrasonido(p, 0) >= g.frena[0] && ultrasonido(p, 0) <= g.frena[1]));
    if (hecho) { if (this.ronda + 1 < this.rondas) { this.estado = 'pasa'; this.pausa = 0.9; } else this.acaba(true); return; }
    if (!vivo && this.quieto > 1) return this.acaba(false, this.faltan.length ? 'faltaZona' : 'acabado');
    if (this.t > this.mision.segundos) this.acaba(false, 'tiempo');
  }
  toca() {
    const q = this.mio, { W, H } = this.p.e; if (Math.abs(q.x) > W - R - 0.01 || Math.abs(q.y) > H - R - 0.01) return true;
    for (let i = 0; i < 8; i++) if (altura(this.p.e, q.x + Math.cos(i * Math.PI / 4) * 0.4, q.y + Math.sin(i * Math.PI / 4) * 0.4) > 0.3) return true;
    return false;
  }

  /* lo que principal.js espera de una sala, y aquí no hace nada */
  accion() {} usa() {} cierra() {} seEsconde() {}
}
