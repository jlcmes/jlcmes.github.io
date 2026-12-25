/* Una sala: quién está, quién manda y cómo se mantiene la partida igual en todas las pantallas.
   El anfitrión aplica las reglas y manda la foto de la partida 15 veces por segundo. Los demás
   calculan la misma física por su cuenta y se van corrigiendo con esas fotos, así el robot
   propio responde al momento. Si el anfitrión se va, le releva otro jugador. */
import { APODOS, juntaApodo, JUEGOS, ROBOTS } from '../ajustes.js';
import { ESCENARIOS } from '../escenarios.js';
import { piensa } from './bots.js';
import { coloca, crearPartida, desempaqueta, empaqueta, empieza, equipoDe, fisica, gira, reglas } from './mundo.js';
import { YO } from './red.js';

const PASO = 1 / 60, NMOD = Object.keys(ROBOTS), NJUE = Object.keys(JUEGOS);
const ent = (v, a, b, d = a) => (Number.isInteger(v) && v >= a && v <= b ? v : d);
const nomOk = (n) => (Array.isArray(n) ? [ent(n[0], 0, APODOS[0].length - 1, 0), ent(n[1], 0, APODOS[1].length - 1, 0), ent(n[2], 0, 99, 0)] : [0, 0, 0]);
export const apodo = (n) => juntaApodo(APODOS[0][n[0]], APODOS[1][n[1]], n[2]);
export const nuevoApodo = () => [(Math.random() * APODOS[0].length) | 0, (Math.random() * APODOS[1].length) | 0, 1 + ((Math.random() * 99) | 0)];
const MODBOT = ['mbot', 'coche', 'micro', 'arana', 'r841', 'mbot', 'coche', 'micro'];

export class Sala {
  /* conf: { juego, n, min, bots, pub, prac }. prac: práctica, sin bots, sin reloj y sin final. yo: { nom, modelo } */
  constructor(red, codigo, yo, conf) {
    Object.assign(this, { red, codigo, yo, conf, manda: !!conf, mandato: conf ? 1 : 0, anf: conf ? YO : null, equipo: -1, gente: new Map(), plazas: [], visto: performance.now(), rtt: 90, historia: [], resto: 0, foto: 0, sucesos: [] });
    this.alCambiar = () => {}; this.ch = 0; this.us = 0; this.l = this.r = 0; this.led = 0; this.mandado = 0;
    if (conf) this.monta();
  }
  async abre() {
    if (this.red) { this.canal = await this.red.une(this.codigo, (k, d, id) => { try { this.recibe(k, d, id); } catch (e) { console.warn('Mensaje raro', k, e); } }); if (!this.canal) return false; }
    this.reloj = setInterval(() => this.segundo(), 1000); this.saluda(); this.segundo();
    if (this.manda) return true;
    for (let i = 0; i < 120; i++) { if (this.p) return true; await new Promise((s) => setTimeout(s, 100)); }     // nadie contesta: no existe
    this.cierra(); return false;
  }
  cierra() { clearInterval(this.reloj); if (this.manda && this.canal) { const o = this.otros()[0]; if (o) this.canal.manda('cede', o); } this.canal?.manda('adios', 1); const c = this.canal; this.canal = null; setTimeout(() => c?.sal(), 150); }
  otros() { return this.plazas.filter((q) => q.id && q.id !== YO).map((q) => q.id).sort(); }
  get plaza() { return this.plazas.findIndex((q) => q.id === YO); }
  get mio() { return this.p?.robots[this.plaza]; }
  get conBots() { return this.conf.bots && !this.conf.prac; }
  humanos() { return this.plazas.filter((q) => q.id).length; }

  /* ---- lo que decide el anfitrión ---- */
  monta() {
    const c = this.conf, antes = this.plazas;
    this.plazas = Array.from({ length: 2 * c.n }, (_, i) => ({ id: null, nom: null, modelo: MODBOT[(i * 3 + (i >= c.n ? 1 : 0)) % MODBOT.length] }));
    this.p = crearPartida(c.juego, c.n, c.min * 60, c.esc); this.historia = [];
    for (const q of antes) if (q.id) this.sienta(q.id, q, antes.indexOf(q) < antes.length / 2 ? 0 : 1);
    if (!antes.length) this.sienta(YO, this.yo, 0);
    this.viste();
  }
  sienta(id, q, equipo = -1) {
    const n = this.conf.n, hay = (e) => this.plazas.slice(e * n, e * n + n).filter((x) => x.id).length;
    const e = equipo >= 0 && hay(equipo) < n ? equipo : hay(0) <= hay(1) ? 0 : 1;
    const i = [0, 1].flatMap((k) => { const f = k ? 1 - e : e; return Array.from({ length: n }, (_, j) => f * n + j); }).find((j) => !this.plazas[j].id);
    if (i === undefined) return false;
    Object.assign(this.plazas[i], { id, nom: q.nom, modelo: q.modelo }); return true;
  }
  levanta(id) { const i = this.plazas.findIndex((q) => q.id === id); if (i >= 0) { this.plazas[i].id = null; const r = this.p.robots[i]; r.l = r.r = 0; } }
  viste() { this.plazas.forEach((q, i) => { const r = this.p.robots[i]; r.modelo = q.modelo; r.activo = !!q.id || this.conBots; }); this.p.libre = !!this.conf.prac; this.alCambiar(); }
  cambia(c) { if (!this.manda) return; Object.assign(this.conf, c); if ('juego' in c || 'n' in c || 'min' in c || 'esc' in c) this.monta(); else this.viste(); this.cuenta(); }
  empieza() { if (this.manda && (this.p.fase === 'espera' || this.p.fase === 'fin')) { empieza(this.p); this.p.robots.forEach((q) => { q.hecho = q.ch; }); this.fotografia(); this.alCambiar(); } }
  /* en la práctica, que no se acaba sola, el anfitrión vuelve a la sala cuando quiere */
  reune() { if (this.manda && this.p.fase !== 'espera') { this.p.fase = 'espera'; this.p.puntos = [0, 0]; coloca(this.p); this.fotografia(); this.alCambiar(); } }
  /* la ficha de la sala */
  cuenta() {
    if (!this.manda || !this.canal) return;
    const c = this.conf;
    this.canal.manda('sala', [this.mandato, NJUE.indexOf(c.juego), c.n, c.min, +c.bots, +c.pub, this.plazas.map((q) => [q.id || 0, q.nom || 0, NMOD.indexOf(q.modelo)]), c.esc, c.prac ? 1 : 0]);
    if (c.pub) this.red.anuncia(this.codigo, [NJUE.indexOf(c.juego), c.n, this.humanos(), this.p.fase === 'espera' ? 0 : 1, this.yo.nom, c.esc, c.prac ? 1 : 0]);
  }
  fotografia() { this.canal?.manda('e', [this.mandato, ...empaqueta(this.p, this.plazas.map((q) => (q.id && this.gente.get(q.id)?.eco) || 0))]); }

  /* ---- lo que hacen todos ---- */
  yoCambio(c) {
    if ('equipo' in c) { this.equipo = c.equipo; if (this.manda && this.plaza >= 0 && equipoDe(this.p, this.plaza) !== c.equipo) { const n = this.conf.n; if (this.plazas.slice(c.equipo * n, c.equipo * n + n).some((q) => !q.id)) { this.levanta(YO); this.sienta(YO, this.yo, c.equipo); } } }
    Object.assign(this.yo, c.nom && { nom: c.nom }, c.modelo && { modelo: c.modelo });
    if (this.manda) { const q = this.plazas[this.plaza]; if (q) Object.assign(q, { nom: this.yo.nom, modelo: this.yo.modelo }); this.viste(); this.cuenta(); }
    this.saluda();
  }
  saluda() { this.canal?.manda('hola', [this.yo.nom, NMOD.indexOf(this.yo.modelo), this.equipo]); }
  segundo() {
    const t = performance.now();
    this.saluda();
    if (this.manda) {
      for (const [id, g] of this.gente) if (t - g.visto > 6000) { this.gente.delete(id); this.levanta(id); this.viste(); }
      this.cuenta();
    } else if (this.p && t - this.visto > 3200) {                // el anfitrión no contesta: le releva el primero de la lista
      const vivos = [YO, ...this.otros().filter((id) => id !== this.anf && t - (this.gente.get(id)?.visto || 0) < 3500)].sort(), k = this.plaza >= 0 ? vivos.indexOf(YO) : vivos.length + 1;
      if (t - this.visto > 3200 + k * 2200) this.hereda();
    }
  }
  hereda() {
    if (this.manda || !this.conf) return;
    const viejo = this.anf; this.manda = true; this.mandato++; this.anf = YO; this.levanta(viejo);
    if (this.plaza < 0) this.sienta(YO, this.yo, this.equipo);
    const t = performance.now(); for (const q of this.plazas) if (q.id && q.id !== YO && !this.gente.has(q.id)) this.gente.set(q.id, { visto: t });
    this.viste(); this.cuenta();
  }
  /* al esconder la pestaña el navegador casi la para: mejor que mande otro */
  seEsconde() { const o = this.manda && this.otros()[0]; if (o) this.canal?.manda('cede', o); }

  recibe(k, d, id) {
    const t = performance.now(), g = this.gente.get(id) || {};
    if (k === 'hola' && Array.isArray(d)) {
      const q = { ...g, visto: t, nom: nomOk(d[0]), modelo: NMOD[ent(d[1], 0, NMOD.length - 1, 0)], equipo: ent(d[2], -1, 1, -1) };
      if (!this.gente.has(id) && this.gente.size > 40) return;
      this.gente.set(id, q);
      if (!this.manda) return;
      const i = this.plazas.findIndex((x) => x.id === id), s = this.plazas[i];
      let nuevo = false;
      if (!s) nuevo = this.sienta(id, q, q.equipo);
      else if (q.equipo >= 0 && q.equipo !== g.equipo && equipoDe(this.p, i) !== q.equipo && this.plazas.slice(q.equipo * this.conf.n, (q.equipo + 1) * this.conf.n).some((x) => !x.id)) { this.levanta(id); nuevo = this.sienta(id, q, q.equipo); }
      else if (s.modelo !== q.modelo || String(s.nom) !== String(q.nom)) { s.modelo = q.modelo; s.nom = q.nom; nuevo = true; }
      if (nuevo) { this.viste(); this.cuenta(); }
    } else if (k === 'adios') { this.gente.delete(id); if (this.manda) { this.levanta(id); this.viste(); this.cuenta(); } else if (id === this.anf) this.visto = t - 3000; }
    else if (k === 'm' && this.manda && Array.isArray(d)) {
      const i = this.plazas.findIndex((x) => x.id === id), r = this.p.robots[i]; if (!r || !this.gente.has(id)) return;
      Object.assign(r, { l: ent(d[0], -100, 100, 0), r: ent(d[1], -100, 100, 0), led: ent(d[3], 0, 7, 0) });
      const ch = ent(d[2], 0, 255, r.ch); const us = ent(d[5], 0, 255, r.us); if (this.gente.get(id).conoce) { r.ch = ch; r.us = us; } else { r.ch = r.hecho = ch; r.us = r.usado = us; this.gente.get(id).conoce = true; }
      Object.assign(this.gente.get(id), { eco: ent(d[4], 0, 1e7, 0), visto: t });
    } else if (k === 'cede') { if (d === YO && id === this.anf) this.hereda(); }
    else if (k === 'sala' && Array.isArray(d) && Array.isArray(d[6])) {
      const man = ent(d[0], 1, 1e6, 1); const visto = this.visto; if (!this.sigue(man, id)) return; if (this.p) this.visto = visto;      // la ficha llega aunque el anfitrión tenga el juego parado: solo cuentan las fotos
      const c = { juego: NJUE[ent(d[1], 0, NJUE.length - 1, 0)], n: ent(d[2], 1, 4, 3), min: ent(d[3], 1, 10, 3), bots: !!d[4], pub: !!d[5], prac: d[8] === 1 }; c.esc = ent(d[7], 0, ESCENARIOS[c.juego].length - 1, 0);
      if (d[6].length !== 2 * c.n) return;
      const nueva = !this.p || !this.conf || c.juego !== this.conf.juego || c.n !== this.conf.n || c.min !== this.conf.min || c.esc !== this.conf.esc;
      this.conf = c; this.plazas = d[6].map((q) => ({ id: typeof q[0] === 'string' ? q[0].slice(0, 24) : null, nom: q[1] ? nomOk(q[1]) : null, modelo: NMOD[ent(q[2], 0, NMOD.length - 1, 0)] }));
      if (nueva) { this.p = crearPartida(c.juego, c.n, c.min * 60, c.esc); this.historia = []; }
      this.viste();
    } else if (k === 'e' && Array.isArray(d) && this.p) {
      if (!this.sigue(ent(d[0], 1, 1e6, 1), id) || this.manda) return;
      const s = desempaqueta(this.p, d[1]); if (s) this.corrige(s, Array.isArray(d[2]) ? d[2][this.plaza] : 0);
    }
  }
  /* si hay dos anfitriones a la vez, gana el del mandato más alto */
  sigue(man, id) {
    if (this.manda) { if (man < this.mandato || (man === this.mandato && id > YO)) return false; this.manda = false; this.equipo = -1; }
    else if (man < this.mandato) return false;
    if (id !== this.anf || man !== this.mandato) this.historia = [];
    this.mandato = man; this.anf = id; this.visto = performance.now(); return true;
  }

  /* compara la foto con lo que yo tenía en ese momento y me acerco poco a poco */
  corrige(s, eco) {
    const p = this.p, t = performance.now(), yo = this.plaza, cambio = s.fase !== p.fase;
    if (Number.isInteger(eco) && eco > 0) { const r = (t % 1e7) - eco; if (r > 0 && r < 1500) this.rtt += (r - this.rtt) * 0.15; }
    p.fase = s.fase; p.cuenta = s.cuenta; p.t = s.t; p.ganador = s.ganador; p.puntos = s.puntos; p.tt += Math.abs(s.tt + this.rtt / 2000 - p.tt) > 0.4 ? s.tt - p.tt : (s.tt + this.rtt / 2000 - p.tt) * 0.1; p.charcos = s.charcos;
    s.pus.forEach((k, i) => { p.pus[i].vuelve = k ? 0 : 1; if (k) p.pus[i].tipo = k; });
    const cuando = (ms) => { let m = null; for (const h of this.historia) if (!m || Math.abs(h.t - t + ms) < Math.abs(m.t - t + ms)) m = h; return m; };
    const ha = cuando(this.rtt / 2), hy = cuando(this.rtt);
    const ajusta = (o, q, k, h, propio) => {
      const v = h?.o[k], dx = q.x - (v ? v[0] : o.x), dy = q.y - (v ? v[1] : o.y), lejos = Math.hypot(dx, dy) > 1.6 || cambio || !v, f = lejos ? 1 : propio ? 0.14 : 0.35;
      if (lejos) { o.x = q.x; o.y = q.y; } else { o.x += dx * f; o.y += dy * f; }
      const dz = q.z - (v ? v[3] : o.z), fz = lejos || Math.abs(dz) > 1.2 ? 1 : f; o.z += dz * fz; o.vz += (q.vz - o.vz) * (fz === 1 ? 1 : propio ? 0.05 : 0.4);
      o.vx += (q.vx - o.vx) * (lejos ? 1 : propio ? 0.05 : 0.4); o.vy += (q.vy - o.vy) * (lejos ? 1 : propio ? 0.05 : 0.4);
      let da = 0; if (o.a !== undefined) { da = gira(q.a - (v ? v[2] : o.a)); if (lejos) o.a = q.a; else o.a = gira(o.a + da * f); }
      for (const z of this.historia) { const w = z.o[k]; if (w) { w[0] += dx * f; w[1] += dy * f; w[2] += da * f; w[3] += dz * fz; } }
    };
    s.robots.forEach((q, i) => {
      const o = p.robots[i]; ajusta(o, q, i, i === yo ? hy : ha, i === yo);
      o.fuera = q.fuera; o.prog = q.prog; o.f = ((q.prog % 1) + 1) % 1;
      if (q.us === o.us || i !== yo) Object.assign(o, { pw: q.pw, turbo: q.turbo, gig: q.gig, iman: q.iman });
      if (i !== yo) { if (o.us !== q.us) { o.us = q.us; if (!this.historia.length) o.usado = q.us; } Object.assign(o, { l: q.l, r: q.r, led: q.led }); if (o.ch !== q.ch) { o.ch = q.ch; if (!this.historia.length) o.hecho = q.ch; } }
    });
    s.cosas.forEach((q, i) => ajusta(p.cosas[i], q, p.robots.length + i, ha, false));
    if (cambio) { this.historia = []; this.alCambiar(); }
  }

  accion() { this.ch = (this.ch + 1) & 255; }
  usa() { if (this.mio?.pw) this.us = (this.us + 1) & 255; }
  /* un fotograma: dt en segundos */
  avanza(dt) {
    const p = this.p; if (!p) return;
    const m = this.mio, t = performance.now();
    if (m) { m.l = this.l; m.r = this.r; m.led = this.led; m.ch = this.ch; m.us = this.us; }
    this.resto = Math.min(this.resto + dt, 0.25);
    while (this.resto >= PASO) {
      this.resto -= PASO;
      if (this.manda) this.plazas.forEach((q, i) => { if (!q.id && p.robots[i].activo) piensa(p, i); });
      fisica(p, PASO);
      if (this.manda) { const f = p.fase; reglas(p, PASO); if (f !== p.fase) this.alCambiar(); }
    }
    if (this.manda) { this.foto -= dt; if (this.foto <= 0) { this.foto = p.fase === 'espera' ? 0.12 : 0.066; this.fotografia(); } }
    else {
      this.historia.push({ t, o: [...p.robots, ...p.cosas].map((o) => [o.x, o.y, o.a || 0, o.z]) }); while (this.historia.length > 90) this.historia.shift();
      const firma = `${this.l},${this.r},${this.ch},${this.us},${this.led}`;
      if (t - this.mandado > (firma !== this.firma ? 50 : 150)) { this.firma = firma; this.mandado = t; this.canal?.manda('m', [Math.round(this.l), Math.round(this.r), this.ch, this.led, Math.round(t % 1e7), this.us]); }
    }
  }
}
export { coloca, YO };
