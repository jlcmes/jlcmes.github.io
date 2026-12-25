/* Ejecuta los bloques. Recorre el programa guardado (JSON) sin convertirlo en código, así no
   hace falta eval. Cada pila que empieza por un bloque de evento es un hilo, como en Scratch. */
const num = (v) => { const n = Number(v); return Number.isFinite(n) ? n : 0; };
const lim = (v, a, b) => Math.min(b, Math.max(a, v));

/* los que solo deciden o repiten no se iluminan: se ilumina la orden que llevan dentro */
const DECIDEN = new Set(['r_siempre', 'r_repite', 'r_hasta', 'r_si', 'r_sino']);

export class Interprete {
  /* mundo: sensores y órdenes (lo pone principal.js) */
  constructor(mundo) { this.m = mundo; this.hilos = []; this.vars = {}; this.pilas = []; this.t0 = 0; this.t = 0; }
  carga(json) { this.pilas = (json?.blocks?.blocks || []).filter((b) => b.type.startsWith('r_al_')); }
  get corre() { return this.hilos.length > 0; }
  empieza() { this.para(); this.vars = {}; this.t0 = this.t; for (const b of this.pilas) if (b.type === 'r_al_empezar') this.lanza(b); }
  boton(n) { for (const b of this.pilas) if (b.type === 'r_al_boton' && b.fields.N === n) { this.hilos = this.hilos.filter((h) => h.id !== b.id); this.lanza(b); } }
  lanza(b) { this.hilos.push({ id: b.id, g: this.pila(b.next?.block) }); }
  para() { this.hilos = []; this.m.motores(0, 0); }
  paso(dt) {
    this.t += dt;
    for (const h of [...this.hilos]) {
      let r; try { this.hilo = h; r = h.g.next(); } catch (e) { console.warn(e); r = { done: true }; }
      if (r.done) this.hilos = this.hilos.filter((x) => x !== h);
    }
  }
  *pila(b) { for (; b; b = b.next?.block) { if (b.enabled === false || b.disabledReasons) continue; if (!DECIDEN.has(b.type)) this.hilo.orden = b.id; yield* this.haz(b); } }
  *espera(s) { const f = this.t + Math.max(0, s); do yield; while (this.t < f); }
  /* la última orden de cada hilo, para iluminarla: una sola, y sigue así hasta que llega otra */
  recientes() { return new Set(this.hilos.map((h) => h.orden).filter(Boolean)); }
  v(b, n, d = 0) { const i = b.inputs?.[n], q = i?.block || i?.shadow; return q ? this.vale(q) : d; }
  dentro(b, n) { return b.inputs?.[n]?.block; }
  *haz(b) {
    const m = this.m, F = b.fields || {}, V = (n, d) => this.v(b, n, d), P = (n) => lim(num(V(n)), -100, 100);
    switch (b.type) {
      case 'r_avanza': { const p = P('P') * (F.D === 'atras' ? -1 : 1); m.motores(p, p); break; }
      case 'r_avanza_s': { const p = P('P') * (F.D === 'atras' ? -1 : 1); m.motores(p, p); yield* this.espera(num(V('S'))); m.motores(0, 0); break; }
      case 'r_gira': { const p = P('P') * (F.D === 'izq' ? 1 : -1); m.motores(-p, p); break; }
      case 'r_gira_g': {                                         // gira unos grados mirando la brújula
        let falta = num(V('G')) * (F.D === 'izq' ? -1 : 1), antes = m.rumbo(), fin = this.t + 6;
        while (Math.abs(falta) > 3 && this.t < fin) { const p = lim(falta * 1.4, -70, 70), q = Math.sign(p) * Math.max(14, Math.abs(p)); m.motores(q, -q); yield; const r = m.rumbo(); falta -= ((r - antes + 540) % 360) - 180; antes = r; }
        m.motores(0, 0); break;
      }
      case 'r_motores': m.motores(P('I'), P('D')); break;
      case 'r_hacia': { const g = num(V('A')), p = P('P'), c = lim(g * 1.7, -100, 100) * 0.75, q = p * Math.max(0, Math.cos(g * Math.PI / 180)) ** 2; m.motores(lim(q + c, -100, 100), lim(q - c, -100, 100)); break; }
      case 'r_para': m.motores(0, 0); break;
      case 'r_accion': m.accion(); yield; break;
      case 'r_usa': m.usa(); yield; break;
      case 'r_led': m.led(num(F.C)); break;
      case 'r_nota': m.nota(F.N); yield* this.espera(0.2); break;
      case 'r_espera': yield* this.espera(num(V('S'))); break;
      case 'r_espera_hasta': while (!V('C', false)) yield; break;
      case 'r_siempre': for (;;) { yield* this.pila(this.dentro(b, 'DO')); yield; }
      case 'r_repite': for (let i = 0, n = num(V('N')); i < n; i++) { yield* this.pila(this.dentro(b, 'DO')); yield; } break;
      case 'r_hasta': while (!V('C', false)) { yield* this.pila(this.dentro(b, 'DO')); yield; } break;
      case 'r_si': if (V('C', false)) yield* this.pila(this.dentro(b, 'DO')); break;
      case 'r_sino': yield* this.pila(this.dentro(b, V('C', false) ? 'DO' : 'SINO')); break;
      case 'r_parate': m.motores(0, 0); this.hilos = []; for (;;) yield;
      case 'r_crono0': this.t0 = this.t; break;
      case 'variables_set': this.vars[F.VAR.id] = V('VALUE', 0); break;
      case 'math_change': this.vars[F.VAR.id] = num(this.vars[F.VAR.id]) + num(V('DELTA')); break;
      default: console.warn('Bloque sin acción:', b.type);
    }
  }
  vale(b) {
    const m = this.m, F = b.fields || {}, V = (n, d) => this.v(b, n, d);
    switch (b.type) {
      case 'math_number': return num(F.NUM);
      case 'r_ultra': return m.ultrasonido();
      case 'r_linea': { const i = m.linea('izq'), d = m.linea('der'); return { izq: i, der: d, dos: i && d, alguno: i || d }[F.L]; }
      case 'r_color': return m.color() === F.C;
      case 'r_direccion': return m.direccion(F.Q);
      case 'r_distancia': return m.distancia(F.Q);
      case 'r_tengo': return m.tengo();
      case 'r_poder': return m.poder();
      case 'r_rumbo': return m.rumbo();
      case 'r_crono': return Math.round((this.t - this.t0) * 100) / 100;
      case 'r_tiempo': return m.tiempo();
      case 'variables_get': return this.vars[F.VAR.id] ?? 0;
      case 'logic_boolean': return F.BOOL === 'TRUE';
      case 'logic_negate': return !V('BOOL', false);
      case 'logic_operation': return F.OP === 'AND' ? !!V('A', false) && !!V('B', false) : !!V('A', false) || !!V('B', false);
      case 'logic_compare': { const a = num(V('A')), c = num(V('B')); return { EQ: a === c, NEQ: a !== c, LT: a < c, LTE: a <= c, GT: a > c, GTE: a >= c }[F.OP]; }
      case 'math_arithmetic': { const a = num(V('A')), c = num(V('B')); return num({ ADD: a + c, MINUS: a - c, MULTIPLY: a * c, DIVIDE: c ? a / c : 0, POWER: a ** c }[F.OP]); }
      case 'r_abs': return Math.abs(num(V('X')));
      case 'math_random_int': { const a = Math.round(num(V('FROM'))), c = Math.round(num(V('TO'))), i = Math.min(a, c); return i + Math.floor(Math.random() * (Math.abs(c - a) + 1)); }
      default: return 0;
    }
  }
}
