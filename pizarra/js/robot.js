/* El robot que recorre la pizarra. Mira hacia +x y su «arriba» es +z.
   En el juego lleva un rotulador verde detrás, con el que dibuja su rastro. */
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

export function crearRobot({ rotulador = false } = {}) {
  const raiz = new T.Group(), g = new T.Group(); raiz.add(g);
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
  if (rotulador) {
    pon(new T.CylinderGeometry(0.035, 0.035, 0.22, 16).rotateX(Math.PI / 2), plastico('#f3f4f2', 0.3), -0.45, 0, 0.17);
    pon(new T.CylinderGeometry(0.036, 0.012, 0.06, 16).rotateX(Math.PI / 2), plastico(TINTA.verde, 0.4), -0.45, 0, 0.03);
    pon(new T.BoxGeometry(0.09, 0.06, 0.04), alu, -0.41, 0, 0.16);
  }

  led.userData.suelto = true;
  for (const o of ojos) o.userData.suelto = true;
  for (const o of [g, par, cuello, cabeza, antena]) fundir(o);

  const pitido = leerMelodia(ROBOT.pitido, ROBOT.pulso);
  let ant = 0, mira = 0, alza = 0, atento = 0;

  return {
    grupo: raiz, partes: { cuello, cabeza, antena, cuerpo: g },       // las partes las mueve el juego
    /* al tocarlo: pita y levanta la vista mientras espera la respuesta */
    saluda() { tocar(pitido, ROBOT.volumen); },
    set atento(v) { atento = v ? 1 : 0; },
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
      cabeza.rotation.y = alza - atento * 0.25 + Math.sin(t * 1.3) * 0.05;
      antena.rotation.set(Math.sin(t * 7) * (0.03 + v * 0.16), -d / Math.max(dt, 0.001) * 0.02 + Math.cos(t * 6) * 0.03, 0);
      led.visible = t % (atento ? 0.4 : 1.4) < (atento ? 0.2 : 0.9);
      const p = t % 4.2 < 0.13 ? 0.15 : 1;                    // parpadeo
      for (const o of ojos) o.scale.set(1, 1, p).multiplyScalar(1 + atento * 0.25);
    },
  };
}
