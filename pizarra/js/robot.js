/* El robot que recorre la pizarra. Mira hacia +x y su «arriba» es +z.
   Lleva un rotulador verde detrás, con el que dibuja el camino. */
import * as T from './three.min.js';
import { COLOR, ROBOT, TINTA } from '../ajustes.js';
import { leerMelodia, tocar } from './musica.js';
import { cajaRedonda, fundir, plastico } from './objetos.js';
import { crearTinta, escribir } from './tinta.js';

const std = (o) => new T.MeshStandardMaterial(o);

/* chapa perforada, como las piezas metálicas de los robots de clase */
function chapa(w, h, paso = 0.062) {
  const s = new T.Shape([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map((p) => new T.Vector2(...p)));
  const nx = Math.floor((w - 0.02) / paso), ny = Math.floor((h - 0.02) / paso), a = paso * 0.24;
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    const x = (i - (nx - 1) / 2) * paso, y = (j - (ny - 1) / 2) * paso;
    s.holes.push(new T.Path([[x - a, y - a], [x - a, y + a], [x + a, y + a], [x + a, y - a]].map((p) => new T.Vector2(...p))));
  }
  return new T.ExtrudeGeometry(s, { depth: 0.014, bevelEnabled: false });
}

export function crearRobot() {
  /* eje: gira sobre las ruedas de atrás (caballito). tumba: lo pone de perfil, con las ruedas en la línea */
  const raiz = new T.Group(), eje = new T.Group(), tumba = new T.Group(), g = new T.Group();
  raiz.add(eje); eje.add(tumba); tumba.add(g);
  const alu = std({ color: '#c9cdcf', roughness: 0.34, metalness: 0.85 });
  const amarillo = plastico(COLOR.robot, 0.38), negro = plastico('#1b1d20', 0.5), rojo = std({ color: COLOR.parachoques, roughness: 0.85 });
  const pon = (geo, m, x, y, z, padre = g) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; padre.add(o); return o; };

  /* base de chapa y laterales */
  pon(chapa(0.62, 0.34), alu, 0, 0, 0.1);
  for (const s of [-1, 1]) pon(chapa(0.62, 0.09).rotateX(Math.PI / 2), alu, 0, s * 0.17, 0.125);
  /* parachoques rojo con el número */
  const par = new T.Group(); g.add(par);
  for (const s of [-1, 1]) pon(cajaRedonda(0.1, 0.5, 0.13, 0.045, 0.02), rojo, s * 0.36, 0, 0.06, par);
  /* cerebro */
  pon(cajaRedonda(0.3, 0.27, 0.1, 0.035, 0.012), amarillo, -0.06, 0, 0.13);
  pon(cajaRedonda(0.22, 0.22, 0.012, 0.015, 0.003), plastico('#122a22', 0.25), -0.06, 0, 0.232);
  const num = crearTinta([{ trazos: escribir('841', { x: 0, y: 0.062, tam: 0.12, centro: true, color: 'blanco', grosor: 1.4 }).trazos, ini: 0, dur: 1 }]);
  num.position.set(-0.06, 0, 0.247); num.poner(2); g.add(num);
  const led = pon(new T.SphereGeometry(0.014, 10, 8), new T.MeshBasicMaterial({ color: '#7dff9a' }), 0.055, 0.1, 0.238);
  /* cables */
  for (const [y, c] of [[0.07, '#d8322a'], [0.045, '#1b1d20'], [-0.06, '#2f6fd6']]) {
    const k = new T.CatmullRomCurve3([[0.07, y, 0.19], [0.13, y * 1.3, 0.25], [0.19, y * 1.1, 0.2], [0.2, y, 0.13]].map((p) => new T.Vector3(...p)));
    pon(new T.TubeGeometry(k, 14, 0.008, 6), plastico(c, 0.5), 0, 0, 0);
  }
  /* ruedas con tacos */
  const ruedas = [], goma = new T.CylinderGeometry(0.105, 0.105, 0.085, 26), llanta = new T.CylinderGeometry(0.06, 0.06, 0.09, 6), taco = new T.BoxGeometry(0.02, 0.086, 0.026);
  for (const x of [-0.2, 0.2]) for (const s of [-1, 1]) {
    const r = new T.Group(); r.position.set(x, s * 0.235, 0.112); g.add(r);
    pon(goma, negro, 0, 0, 0, r); pon(llanta, plastico('#1f9070', 0.4), 0, s * 0.003, 0, r);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, t = pon(taco, negro, Math.cos(a) * 0.105, 0, Math.sin(a) * 0.105, r); t.rotation.y = -a; }
    ruedas.push(fundir(r));
  }
  /* cabeza: sensor de ultrasonidos, que hace de ojos */
  const cuello = new T.Group(); cuello.position.set(0.2, 0, 0.17); g.add(cuello);
  pon(new T.CylinderGeometry(0.03, 0.04, 0.1, 14).rotateX(Math.PI / 2), alu, 0, 0, 0.02, cuello);
  const cabeza = new T.Group(); cabeza.position.z = 0.12; cuello.add(cabeza);
  pon(cajaRedonda(0.3, 0.145, 0.05, 0.035, 0.012).rotateY(Math.PI / 2).rotateX(Math.PI / 2), plastico('#1d59b8', 0.35), -0.03, 0, 0, cabeza);
  const ojos = [];
  for (const s of [-1, 1]) {
    pon(new T.CylinderGeometry(0.056, 0.056, 0.06, 22).rotateZ(Math.PI / 2), alu, 0.04, s * 0.072, 0, cabeza);
    pon(new T.CylinderGeometry(0.046, 0.046, 0.062, 22).rotateZ(Math.PI / 2), std({ color: '#f7f7f2', roughness: 0.3 }), 0.042, s * 0.072, 0, cabeza);
    ojos.push(pon(new T.SphereGeometry(0.026, 14, 10), plastico('#0a0b0d', 0.08), 0.066, s * 0.072, 0, cabeza));
  }
  /* antena */
  const antena = new T.Group(); antena.position.set(-0.24, 0.12, 0.12); g.add(antena);
  pon(new T.CylinderGeometry(0.006, 0.008, 0.34, 8).rotateX(Math.PI / 2), alu, 0, 0, 0.17, antena);
  pon(new T.SphereGeometry(0.03, 14, 10), rojo, 0, 0, 0.35, antena);
  /* rotulador de cola */
  pon(new T.CylinderGeometry(0.035, 0.035, 0.22, 16).rotateX(Math.PI / 2), plastico('#f3f4f2', 0.3), -0.45, 0, 0.17);
  pon(new T.CylinderGeometry(0.036, 0.012, 0.06, 16).rotateX(Math.PI / 2), plastico(TINTA.verde, 0.4), -0.45, 0, 0.03);
  pon(new T.BoxGeometry(0.09, 0.06, 0.04), alu, -0.41, 0, 0.16);

  led.userData.suelto = true;
  for (const o of ojos) o.userData.suelto = true;
  for (const o of [g, par, cuello, cabeza, antena]) fundir(o);

  /* notas musicales a rotulador que salen volando con cada pitido */
  const aire = new T.Group(), volando = Array.from({ length: 8 }, (_, i) => {
    const c = ['azul', 'rojo', 'verde', 'negro'][i % 4], n = new T.Group();
    const t = crearTinta([{ trazos: [
      { p: [-0.045, 0, -0.02, 0.022, 0.01, 0.02, 0.025, 0, 0.005, -0.02, -0.03, -0.02, -0.045, 0], r: 0.026, color: c },
      { p: [0.035, 0, 0.045, 0.25], r: 0.013, color: c }, { p: [0.045, 0.25, 0.09, 0.2, 0.115, 0.13], r: 0.016, color: c }], ini: 0, dur: 0.01 }]);
    t.poner(1); n.add(t); n.visible = false; n.userData.t = 9; aire.add(n);
    return n;
  });
  const suave = (k) => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };
  const trucos = ROBOT.trucos.map((x) => ({ ...x, ...leerMelodia(x.melodia, x.pulso) })), pitido = leerMelodia('la5 mi6', 0.06);
  let ant = 0, mira = 0, alza = 0, turno = 0, suelta = 0;
  let truco = null, t0 = 0, fuerza = 1, lado = 1, quieto = false, xAnt = 0;

  /* caballito: se pone de perfil, coge impulso, se levanta y mantiene el equilibrio */
  function caballito(s, total) {
    const perfil = suave(s / 0.35) * (1 - suave((s - total + 0.4) / 0.4)) * fuerza, baja = total - 1.05;
    let a = -0.13 * Math.sin(Math.PI * Math.min(1, Math.max(0, (s - 0.3) / 0.35)));
    if (s < baja) a += suave((s - 0.55) / 0.4) * (0.86 + Math.sin(s * 8.5) * 0.09 + Math.sin(s * 5.1) * 0.05);
    else {
      const k = (s - baja) / 0.26;                                              // cae de golpe y rebota
      a += k < 1 ? 0.86 * (1 - k * k) : 0.17 * Math.abs(Math.sin((k - 1) * 4.2)) * Math.exp(-(k - 1) * 1.9);
    }
    const x = 0.5 * Math.sin(Math.PI * Math.min(1, Math.max(0, (s - 0.5) / (total - 1.2)))) * fuerza;
    eje.position.set(-0.2 + x, lado * 0.112 * perfil, 0.64 * perfil);
    eje.rotation.z = lado * a * perfil;
    tumba.position.set(0.2, -lado * 0.112 * perfil, 0);
    tumba.rotation.x = -lado * (Math.PI / 2) * perfil;
    for (const r of ruedas) r.rotation.y += (x - xAnt) / 0.105;
    xAnt = x;
  }
  function trompo(s, total) {
    const k = s / total;
    g.rotation.z = suave(k) * Math.PI * 4;
    g.position.z += Math.sin(k * Math.PI) * 0.36 * fuerza;
  }
  function baile(s, total, pulso) {
    const b = s / (pulso * 2), fin = suave((total - s) / 0.3) * fuerza, final = suave((s - total + pulso * 4) / (pulso * 4));
    g.rotation.z = Math.sin(b * Math.PI) * 0.42 * fin + final * Math.PI * 2 * fuerza;
    g.position.y = Math.sin(b * Math.PI) * 0.1 * fin;
    g.position.z += Math.abs(Math.sin(b * Math.PI)) * 0.13 * fin;
    cuello.rotation.z -= Math.sin(b * Math.PI) * 0.7 * fin;
  }
  const HACER = { caballito, trompo, baile };

  return {
    grupo: raiz, aire, cola: -0.45, partes: { cuello, cabeza, antena, cuerpo: g },       // las usa el juego
    /* escribiendo: el rotulador está cerca, así que no se pone de pie. sinMover: solo suena */
    saludar(escribiendo, sinMover) {
      if (truco) { tocar(pitido, ROBOT.volumen); return; }
      if (!trucos.length) return;
      let i = turno % trucos.length;
      if (escribiendo && trucos[i].que === 'caballito') { const j = trucos.findIndex((x) => x.que !== 'caballito'); if (j >= 0) i = j; } else turno++;
      truco = trucos[i]; t0 = 0; suelta = 0; xAnt = 0; fuerza = 1; quieto = sinMover;
      lado = Math.cos(raiz.rotation.z) < 0 ? -1 : 1;
      tocar(truco, ROBOT.volumen);
    },
    /* la pantalla gira para que el número se lea siempre del derecho */
    derecho(rumbo) { num.rotation.z = Math.cos(rumbo) < -0.2 ? Math.PI : 0; },
    /* u: distancia recorrida; t: reloj; hacia: ángulo al que mira la cabeza */
    mover(u, t, dt, hacia = 0) {
      const d = u - ant; ant = u;
      const v = dt > 0 ? Math.min(1, Math.abs(d) / dt / 6) : 0;
      for (const r of ruedas) r.rotation.y += d / 0.105;
      g.position.z = v * 0.008 * Math.sin(t * 60);
      mira += ((v > 0.05 ? 0 : hacia) - mira) * Math.min(1, dt * 5);
      alza += ((v > 0.05 ? 0 : -0.75) - alza) * Math.min(1, dt * 4);
      cuello.rotation.z = mira + Math.sin(t * 0.9) * 0.12 * (1 - v);
      cabeza.rotation.y = alza + Math.sin(t * 1.3) * 0.05;
      antena.rotation.set(Math.sin(t * 7) * (0.03 + v * 0.16), -d / Math.max(dt, 0.001) * 0.02 + Math.cos(t * 6) * 0.03, 0);
      led.visible = t % 1.4 < 0.9;
      const p = t % 4.2 < 0.13 ? 0.15 : 1;                    // parpadeo
      for (const o of ojos) o.scale.set(1, 1, p);
      eje.position.set(-0.2, 0, 0); eje.rotation.z = 0;
      tumba.position.set(0.2, 0, 0); tumba.rotation.x = 0;
      g.rotation.z = g.position.y = 0;
      if (truco) {
        t0 += dt;
        fuerza += ((v > 0.12 ? 0 : 1) - fuerza) * Math.min(1, dt * 7);          // si haces scroll, deja el truco y sigue su camino
        if (!quieto && HACER[truco.que]) HACER[truco.que](Math.min(t0, truco.total), truco.total, truco.pulso);
        const suena = truco.notas.find((n) => t0 >= n.t && t0 < n.t + n.dur * 0.7);
        led.visible = !!suena;
        for (const o of ojos) o.scale.setScalar(suena ? 1.3 : 1);
        while (suelta < truco.notas.length && truco.notas[suelta].t <= t0) {    // sale una nota por pitido
          const n = volando[suelta % volando.length], u = n.userData;
          if (!quieto) { u.t = 0; u.x = raiz.position.x + Math.sin(suelta * 2.4) * 0.35; u.y = raiz.position.y + 0.45 * raiz.scale.x; u.f = suelta * 1.9; }
          suelta++;
        }
        if (t0 >= truco.total) truco = null;
      }
      for (const n of volando) {
        const u = n.userData;
        u.t += dt / 1.15;
        n.visible = u.t < 1;
        if (!n.visible) continue;
        n.position.set(u.x + Math.sin(u.t * 6 + u.f) * 0.1, u.y + u.t * 1.05, 0.95);
        n.rotation.z = Math.sin(u.t * 7 + u.f) * 0.25;
        n.scale.setScalar(raiz.scale.x * 0.95 * Math.min(1, u.t * 7) * (1 - suave((u.t - 0.65) / 0.35)) + 0.001);
      }
    },
  };
}
