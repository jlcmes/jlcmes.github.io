/* Las reglas del juego, sin nada de dibujo: quién se mueve, quién dispara y qué
   pasa. actualiza() devuelve los sucesos de cada instante, y con ellos la escena
   dibuja y suena. Así se puede probar una partida entera sin pantalla. */
import { DISPARO, ENEMIGOS, JUGADOR, LANZADAS, MEJORAS, OLEADAS, PIEZAS } from '../ajustes.js';

const RADIO = 0.44, PASO_RASTRO = 0.2, LARGO_RASTRO = 170;
/* en qué se desmonta cada robot: pieza, cuántas, tamaño y lo que pesa */
export const DESPIECE = {
  dosruedas: [['cuerpo', 1, 0.27, 2.2], ['rueda', 2, 0.13, 1], ['ojos', 1, 0.14, 0.8]],
  siguelineas: [['cuerpo', 1, 0.29, 2.4], ['placa', 1, 0.17, 1], ['rueda', 4, 0.1, 0.8]],
  bicho: [['cuerpo', 1, 0.2, 1.6], ['placa', 1, 0.13, 0.8], ['ojos', 1, 0.15, 0.8], ['pata', 4, 0.13, 0.7]],
};
DESPIECE.lanzador = DESPIECE.dosruedas;
DESPIECE.jefe = DESPIECE.bicho.map(([p, n, r, k]) => [p, n, r * 2.2, k * 2.4]);
const lim = (v, a, b) => Math.min(b, Math.max(a, v));
export const vuelta = (a) => Math.atan2(Math.sin(a), Math.cos(a));       // ángulo entre -π y π
const hacia = (a, b, tope) => a + lim(vuelta(b - a), -tope, tope);

/* W, H: tamaño de la pizarra. inicio: dónde está el 841. vecinos: robots que ya estaban en la
   pizarra; se despiertan con la primera oleada */
export function crearPartida({ W = 26, H = 15, inicio = { x: 0, y: -1.6, a: Math.PI / 2 }, vecinos = [], azar = Math.random } = {}) {
  const X = W / 2 - 0.75, Y = H / 2 - 0.75;
  const j = { ...inicio, cabeza: inicio.a, vx: 0, vy: 0, energia: JUGADOR.energia, tope: JUGADOR.energia, inv: 0, espera: 0, rapidez: 0, potencia: 0, mira: null };
  const p = { j, enemigos: [], ondas: [], tiros: [], mejoras: [], piezas: [], rastro: [], primero: 0, oleada: 0, cola: [], entre: 1.2, puntos: 0, racha: 0, tiempo: 0, fin: false };
  let sucesos = [], ficha = 0, sale = 0;
  const pasa = (que, datos = {}) => sucesos.push({ que, ...datos });
  const elige = (l) => l[(azar() * l.length) | 0];

  function nuevaOleada() {
    p.oleada++;
    const n = p.oleada, jefe = n % OLEADAS.jefeCada === 0, cuantos = Math.min(OLEADAS.maximo, Math.round((OLEADAS.primera + OLEADAS.suma * (n - 1)) * (jefe ? 0.6 : 1)));
    const bolsa = Object.entries(ENEMIGOS).filter(([, e]) => e.peso && n >= e.desde).flatMap(([k, e]) => Array(e.peso).fill(k));
    p.cola = Array.from({ length: cuantos }, () => elige(bolsa));
    /* el que se estrena, que salga seguro */
    for (const [k, e] of Object.entries(ENEMIGOS)) if (e.desde === n) p.cola[1] = p.cola[2] = k;
    if (jefe) p.cola.unshift('jefe');
    for (const e of p.enemigos) if (e.quieto) { e.quieto = false; p.cola.shift(); }
    sale = 0.4;
    pasa('oleada', { n, jefe });
  }

  /* más duros, grandes y rápidos en cada oleada */
  function fabrica(tipo, x, y, a, mas) {
    const b = ENEMIGOS[tipo], n = Math.max(0, p.oleada - 1), talla = tipo === 'jefe' ? 1 + n * 0.02 : Math.min(OLEADAS.tallaTope, 1 + OLEADAS.talla * n);
    const c = { ...b, vida: b.vida * (1 + OLEADAS.vida * n), radio: b.radio * talla, golpe: b.golpe * (1 + OLEADAS.golpe * n) };
    const e = { id: ++ficha, tipo, c, talla, x, y, a, vida: c.vida, cae: 0, kx: 0, ky: 0, t: azar() * 6, salto: 0, proximo: (c.salta || 0) * (0.5 + azar() * 0.7), sigue: -1, avance: 0, giro: 0, carga: 0, recarga: (c.tira || 0) * (0.4 + azar() * 0.6), ...mas };
    p.enemigos.push(e); return e;
  }
  /* llegan desde los bordes, lejos de ti */
  function aparece(tipo) {
    let x, y, k = 0;
    do {
      const l = azar() * (W + H);
      if (l < W) { x = (l / W * 2 - 1) * X; y = azar() < 0.5 ? Y : -Y; } else { y = ((l - W) / H * 2 - 1) * Y; x = azar() < 0.5 ? X : -X; }
    } while (Math.hypot(x - j.x, y - j.y) < 6 && k++ < 40);
    pasa('aparece', { e: fabrica(tipo, x, y, Math.atan2(j.y - y, j.x - x)) });
  }

  function dana(e, fuerza, ang, empuje = 4) {
    e.vida -= fuerza;
    const m = e.tipo === 'jefe' ? 0.25 : 1;
    e.kx += Math.cos(ang) * empuje * m; e.ky += Math.sin(ang) * empuje * m;
    if (e.vida > 0.001) { pasa('toca', { e }); return; }
    e.muerto = true;
    p.racha++;
    const ganados = Math.round(e.c.puntos * (1 + 0.1 * (p.oleada - 1)));
    p.puntos += ganados;
    desmonta(e, ang);
    pasa('desmonta', { e, ganados });
    /* energía a menudo, y más si vas justo; si no, a veces una rueda o un sensor */
    const jefe = e.tipo === 'jefe', pila = azar() < e.c.energia * (j.energia < j.tope * 0.5 ? MEJORAS.apuro : 1);
    if (pila) suelta(e.x, e.y, 'energia');
    if ((!pila || jefe) && azar() < e.c.mejora) suelta(e.x + (pila ? 1.1 : 0), e.y);
  }

  /* se separa en sus piezas, que se quedan en la pizarra hasta que cambia la oleada */
  function desmonta(e, ang) {
    for (const [parte, n, r, peso] of DESPIECE[e.tipo]) for (let i = 0; i < n; i++) {
      const a = ang + (azar() - 0.5) * 4.6, v = (parte === 'cuerpo' ? 1.2 : 2.6 + azar() * 3.2);
      p.piezas.push({ id: ++ficha, tipo: e.tipo, parte, i, talla: e.talla, r: r * e.talla, peso, x: e.x + Math.cos(a) * 0.12, y: e.y + Math.sin(a) * 0.12, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a: e.a, w: (azar() - 0.5) * 14, t: 0, cae: -1 });
    }
  }

  function suelta(x, y, que) {
    const l = ['potencia', 'rapidez'].filter((q) => j[q] < MEJORAS[q + 'Tope']);
    const c = { id: ++ficha, que: que || (l.length ? elige(l) : 'energia'), x: lim(x, -X, X), y: lim(y, -Y, Y), queda: MEJORAS.duran };
    p.mejoras.push(c);
    pasa('mejora', { c });
  }

  function dispara() {
    const v = MEJORAS.dobles.filter((q) => j.potencia >= q).length, n = [[0], [-0.24, 0.24], [-0.46, 0, 0.46]][v], x = j.x + Math.cos(j.cabeza) * 0.3, y = j.y + Math.sin(j.cabeza) * 0.3;
    for (const d of n) p.ondas.push({ id: ++ficha, x, y, a: j.cabeza + d, r: 0.25, dados: new Set() });
    j.espera = DISPARO.cada * (1 - MEJORAS.cadencia * j.potencia);
    pasa('dispara');
  }

  /* por dónde quiere ir cada robot */
  /* los que lanzan piezas: se paran, avisan y tiran hacia donde vas */
  function lanza(e, dt, prisa) {
    const c = e.c, d = Math.hypot(j.x - e.x, j.y - e.y);
    if (e.carga > 0) {
      e.carga -= dt; if (e.tipo !== 'jefe') e.a = hacia(e.a, Math.atan2(j.y - e.y, j.x - e.x), dt * 9);
      if (e.carga > 0) return;
      e.carga = 0;
      const t = (d / LANZADAS.velocidad) * 0.55, a = Math.atan2(j.y + j.vy * t - e.y, j.x + j.vx * t - e.x);
      for (let i = 0; i < c.piezas; i++) {
        const b = a + (i - (c.piezas - 1) / 2) * 0.3;
        p.tiros.push({ id: ++ficha, tipo: e.tipo === 'jefe' ? 'lanzador' : e.tipo, talla: Math.min(1.3, e.talla), x: e.x + Math.cos(b) * c.radio, y: e.y + Math.sin(b) * c.radio, vx: Math.cos(b) * LANZADAS.velocidad, vy: Math.sin(b) * LANZADAS.velocidad, queda: LANZADAS.alcance / LANZADAS.velocidad, golpe: LANZADAS.golpe * (1 + OLEADAS.golpe * (p.oleada - 1)) });
      }
      pasa('lanza', { e });
    } else {
      e.recarga -= dt * Math.min(1.5, prisa);
      if (e.recarga <= 0 && d < 8.5 && !(e.salto > 0)) { e.carga = LANZADAS.avisa; e.recarga = c.tira * (0.8 + azar() * 0.5); }
    }
  }
  /* una pieza lanzada que choca, llega al borde o tumbas con una onda se queda en la pizarra */
  const seQueda = (t, f) => p.piezas.push({ id: ++ficha, tipo: t.tipo, parte: 'rueda', i: 0, talla: t.talla, r: 0.13 * t.talla, peso: 0.8, x: lim(t.x, -W / 2 + 0.2, W / 2 - 0.2), y: lim(t.y, -H / 2 + 0.2, H / 2 - 0.2), vx: t.vx * f, vy: t.vy * f, a: 0, w: (azar() - 0.5) * 20, t: 0.6, cae: -1 });
  /* al quedarse a cero, se acaba la partida */
  function gasta(n) { j.energia = Math.max(0, j.energia - n); if (j.energia <= 0 && !p.fin) { p.fin = true; pasa('fin'); } }
  function hiere(n, e) {
    j.inv = JUGADOR.respiro; p.racha = 0;
    pasa('golpe', { e }); gasta(n);
  }
  function mueveTiros(dt) {
    p.tiros = p.tiros.filter((t) => {
      t.x += t.vx * dt; t.y += t.vy * dt; t.queda -= dt;
      for (const o of p.ondas) {
        const d = Math.hypot(t.x - o.x, t.y - o.y);
        if (d < o.r + 0.3 && d > o.r - 0.75 && Math.abs(vuelta(Math.atan2(t.y - o.y, t.x - o.x) - o.a)) < DISPARO.abre + 0.12) { pasa('desvia', { t }); seQueda(t, -0.4); return false; }
      }
      if (j.inv <= 0 && !p.fin && Math.hypot(t.x - j.x, t.y - j.y) < RADIO + 0.14) { hiere(t.golpe, t); seQueda(t, -0.3); return false; }
      if (t.queda <= 0 || Math.abs(t.x) > W / 2 - 0.15 || Math.abs(t.y) > H / 2 - 0.15) { seQueda(t, 0.25); return false; }
      return true;
    });
  }
  function persigue(e, dt, prisa) {
    const c = e.c, dx = j.x - e.x, dy = j.y - e.y, lejos = Math.hypot(dx, dy);
    let meta = Math.atan2(dy, dx), vel = c.velocidad;
    if (e.tipo === 'siguelineas') {
      const fin = p.primero + p.rastro.length;
      if (e.sigue < p.primero || e.sigue >= fin) {                      // busca la línea más cercana
        e.sigue = -1; let mejor = 2.4;
        for (let i = 0; i < p.rastro.length; i += 3) { const q = p.rastro[i], d = Math.hypot(q[0] - e.x, q[1] - e.y); if (d < mejor) { mejor = d; e.sigue = p.primero + i; } }
      }
      if (e.sigue >= 0 && lejos > 1.1) {
        let q = p.rastro[e.sigue - p.primero];
        while (q && Math.hypot(q[0] - e.x, q[1] - e.y) < 0.34) q = p.rastro[++e.sigue - p.primero];
        if (q) { meta = Math.atan2(q[1] - e.y, q[0] - e.x); vel = c.enLinea; }
      }
    } else if (e.tipo === 'lanzador') {                                 // ni muy cerca ni muy lejos, dando rodeos
      const lado = e.id % 2 ? 1 : -1; if (lejos < 3.4) meta += Math.PI - lado * 0.7; else if (lejos < 5.8) meta += lado * 1.45;
    } else if (e.tipo === 'dosruedas') meta += Math.sin(e.t * 1.7) * Math.min(0.5, lejos * 0.08);
    else meta += Math.sin(e.t * 2.3) * 0.45;
    if (c.salta) {
      if (e.salto > 0) {                                                // en el aire no cambia de rumbo
        e.salto -= dt / 0.6;
        const v = 4.6 * (e.tipo === 'jefe' ? 0.8 : 1); e.x += Math.cos(e.a) * v * dt; e.y += Math.sin(e.a) * v * dt; e.avance = v * dt;
        if (e.salto <= 0) { e.salto = 0; pasa('aterriza', { e }); }
        return;
      }
      e.proximo -= dt;
      if (e.proximo <= 0) { if (lejos < 6.5) { e.a = Math.atan2(dy, dx); e.salto = 1; } e.proximo = c.salta * (0.7 + azar() * 0.6); return; }
    }
    const antes = e.a;
    e.a = hacia(e.a, meta, c.gira * dt);
    e.giro = vuelta(e.a - antes);
    const v = vel * prisa * lim(Math.cos(meta - e.a) * 1.15, 0.15, 1);
    e.x += Math.cos(e.a) * v * dt; e.y += Math.sin(e.a) * v * dt; e.avance = v * dt;
  }

  /* las piezas resbalan un poco, y hay que apartarlas para pasar. Los demás robots las apartan sin frenar.
     Al cambiar de oleada pierden el imán y se caen de la pizarra */
  function muevePiezas(dt) {
    const f = Math.exp(-dt * 4.2), g = Math.exp(-dt * 3.4);
    for (const q of p.piezas) {
      q.t += dt;
      if (q.cae >= 0) { q.cae -= dt; if (q.cae < 0) q.cae = -2; continue; }
      if (q.cae === -2) { q.vy -= 26 * dt; q.y += q.vy * dt; q.x += q.vx * dt; q.a += q.w * dt; continue; }
      q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.w * dt; q.vx *= f; q.vy *= f; q.w *= g;
      if (q.t < 0.25) continue;                                         // recién desmontado, aún está en el aire
      const d = Math.hypot(q.x - j.x, q.y - j.y) || 0.01, s = q.r + RADIO - 0.06 - d;
      if (s > 0) {
        const nx = (q.x - j.x) / d, ny = (q.y - j.y) / d, cede = PIEZAS.empuja / Math.max(0.6, q.peso * 0.75);
        q.x += nx * s * Math.min(1, cede + 0.25); q.y += ny * s * Math.min(1, cede + 0.25); j.x -= nx * s * (1 - Math.min(0.9, cede)); j.y -= ny * s * (1 - Math.min(0.9, cede));
        q.vx += nx * 1.5 * cede; q.vy += ny * 1.5 * cede; q.w += (azar() - 0.5) * 5;
        j.atasco = Math.min(1, j.atasco + dt * 9 * Math.min(1, q.peso * 0.6));
      }
      for (const e of p.enemigos) {
        if (e.cae < 1 || e.salto > 0) continue;
        const ex = q.x - e.x, ey = q.y - e.y, l = Math.hypot(ex, ey) || 0.01, z = q.r + e.c.radio * 0.85 - l;
        if (z > 0) { q.x += (ex / l) * z * 0.5; q.y += (ey / l) * z * 0.5; q.vx += (ex / l) * 0.8; q.vy += (ey / l) * 0.8; }
      }
      for (const c of p.mejoras) {                                      // las mejoras quedan a la vista, sin piezas encima
        const cx = q.x - c.x, cy = q.y - c.y, l = Math.hypot(cx, cy) || 0.01, z = q.r + 0.46 - l;
        if (z > 0) { q.x += (cx / l) * z * 0.25; q.y += (cy / l) * z * 0.25; }
      }
      const bx = W / 2 - q.r, by = H / 2 - q.r;
      if (Math.abs(q.x) > bx) { q.x = lim(q.x, -bx, bx); q.vx *= -0.5; }
      if (Math.abs(q.y) > by) { q.y = lim(q.y, -by, by); q.vy *= -0.5; }
    }
    p.piezas = p.piezas.filter((q) => q.y > -H / 2 - 9);
  }

  for (const v of vecinos) fabrica(v.tipo, v.x, v.y, v.a, { cae: 1, quieto: true, tam0: v.tam });

  /* mando: { x, y, dispara }, con x e y de -1 a 1 */
  p.actualiza = (dt, mando) => {
    sucesos = [];
    if (p.fin) return sucesos;
    p.tiempo += dt;

    /* jugador */
    const m = Math.hypot(mando.x, mando.y), k = m > 1 ? 1 / m : 1, q = 1 - Math.exp(-dt * 13);
    const vel = JUGADOR.velocidad * (1 + MEJORAS.rapidez * j.rapidez) * k;
    j.vx += (mando.x * vel - j.vx) * q; j.vy += (mando.y * vel - j.vy) * q;
    const x0 = j.x, y0 = j.y;
    j.atasco = Math.max(0, (j.atasco || 0) - dt * 6);
    const pasoLibre = 1 - PIEZAS.frena * Math.min(1, j.atasco);
    j.x += j.vx * dt * pasoLibre; j.y += j.vy * dt * pasoLibre;
    muevePiezas(dt);
    j.x = lim(j.x, -X, X); j.y = lim(j.y, -Y, Y);
    j.avance = Math.hypot(j.x - x0, j.y - y0);
    if (m > 0.12) j.a = hacia(j.a, Math.atan2(j.vy, j.vx), dt * 11);
    j.inv = Math.max(0, j.inv - dt); j.espera -= dt;
    const u = p.rastro[p.rastro.length - 1], tx = j.x - Math.cos(j.a) * 0.5, ty = j.y - Math.sin(j.a) * 0.5;
    if (!u || Math.hypot(tx - u[0], ty - u[1]) > PASO_RASTRO) { p.rastro.push([tx, ty]); pasa('traza', { x: tx, y: ty }); if (p.rastro.length > LARGO_RASTRO) { p.rastro.shift(); p.primero++; } }

    /* la cabeza busca al más cercano */
    let mira = null, cerca = DISPARO.alcance + 2;
    for (const e of p.enemigos) if (e.cae >= 1) { const d = Math.hypot(e.x - j.x, e.y - j.y) - e.c.radio; if (d < cerca) { cerca = d; mira = e; } }
    j.mira = mira;
    j.cabeza = hacia(j.cabeza, mira ? Math.atan2(mira.y - j.y, mira.x - j.x) : j.a, dt * 16);
    /* moverse y disparar gastan un poco de energía */
    gasta(JUGADOR.gastaMoverse * dt * Math.min(1, m));
    if (mando.dispara && j.espera <= 0) { dispara(); gasta(JUGADOR.gastaDisparar); }
    if (p.fin) return sucesos;

    /* ondas */
    for (const o of p.ondas) {
      const antes = o.r; o.r += DISPARO.velocidad * dt;
      for (const e of p.enemigos) {
        if (e.cae < 1 || e.muerto || o.dados.has(e.id)) continue;
        const d = Math.hypot(e.x - o.x, e.y - o.y), an = Math.atan2(e.y - o.y, e.x - o.x);
        if (d > antes - e.c.radio - 0.25 && d < o.r + e.c.radio && Math.abs(vuelta(an - o.a)) < DISPARO.abre + Math.asin(Math.min(1, e.c.radio / Math.max(d, e.c.radio)))) { o.dados.add(e.id); dana(e, 1 + MEJORAS.potencia * j.potencia, an); if (o.dados.size >= DISPARO.toca) { o.r = 99; break; } }
      }
    }
    p.ondas = p.ondas.filter((o) => o.r < DISPARO.alcance);

    /* perseguidores */
    const prisa = Math.min(OLEADAS.rapidezTope, 1 + OLEADAS.rapidez * (p.oleada - 1));
    for (const e of p.enemigos) {
      e.t += dt; e.avance = e.giro = 0;
      if (e.cae < 1) { e.cae = Math.min(1, e.cae + dt / 0.9); if (e.cae >= 1) pasa('cae', { e }); continue; }
      if (e.quieto) continue;
      if (e.c.tira) lanza(e, dt, prisa);
      if (!(e.carga > 0)) persigue(e, dt, prisa);
      e.x += e.kx * dt; e.y += e.ky * dt;
      const f = Math.exp(-dt * 6); e.kx *= f; e.ky *= f;
    }
    for (let a = 0; a < p.enemigos.length; a++) for (let b = a + 1; b < p.enemigos.length; b++) {   // que no se amontonen
      const e = p.enemigos[a], g = p.enemigos[b]; if (e.cae < 1 || g.cae < 1) continue;
      const dx = g.x - e.x, dy = g.y - e.y, d = Math.hypot(dx, dy) || 0.01, s = (e.c.radio + g.c.radio) * 1.05 - d;
      if (s > 0) { const pe = e.tipo === 'jefe' ? 0.1 : 0.5, pg = g.tipo === 'jefe' ? 0.1 : 0.5; e.x -= (dx / d) * s * pe; e.y -= (dy / d) * s * pe; g.x += (dx / d) * s * pg; g.y += (dy / d) * s * pg; }
    }
    for (const e of p.enemigos) {
      e.x = lim(e.x, -X, X); e.y = lim(e.y, -Y, Y);
      if (e.muerto || e.quieto || e.cae < 1 || j.inv > 0 || Math.hypot(e.x - j.x, e.y - j.y) > e.c.radio + RADIO - 0.12) continue;
      hiere(e.c.golpe, e);
      for (const g of p.enemigos) { const d = Math.hypot(g.x - j.x, g.y - j.y); if (d < 3) { const an = Math.atan2(g.y - j.y, g.x - j.x), f = g.tipo === 'jefe' ? 5 : 13; g.kx += Math.cos(an) * f; g.ky += Math.sin(an) * f; g.salto = 0; } }
      if (p.fin) return sucesos;
      break;
    }

    mueveTiros(dt);
    if (p.fin) return sucesos;

    /* mejoras */
    for (const c of p.mejoras) {
      c.queda -= dt;
      if (Math.hypot(c.x - j.x, c.y - j.y) > 0.9) continue;
      c.queda = -1;
      if (c.que === 'energia') j.energia = Math.min(j.tope, j.energia + MEJORAS.energia); else j[c.que]++;
      pasa('coge', { c });
    }
    p.mejoras = p.mejoras.filter((c) => c.queda > 0);
    p.enemigos = p.enemigos.filter((e) => !e.muerto);

    /* oleadas */
    if (p.cola.length) {
      const tope = Math.min(OLEADAS.aLaVez[1], OLEADAS.aLaVez[0] + p.oleada);
      sale -= dt;
      if (sale <= 0 && p.enemigos.length < tope) { aparece(p.cola.shift()); sale = Math.max(0.28, 0.95 - p.oleada * 0.05); }
    } else if (!p.enemigos.some((e) => !e.quieto)) {
      if (p.entre <= 0) { p.entre = OLEADAS.descanso; if (p.oleada) { p.puntos += p.oleada * 25; for (const t of p.tiros.splice(0)) seQueda(t, 0.2); for (const q of p.piezas) q.cae = 0.1 + azar() * 0.7; pasa('superada', { n: p.oleada }); suelta(j.x + (azar() - 0.5) * 6, j.y + (azar() - 0.5) * 5); } }
      p.entre -= dt;
      if (p.entre <= 0) nuevaOleada();
    }
    return sucesos;
  };
  return p;
}
