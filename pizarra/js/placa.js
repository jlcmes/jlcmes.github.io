/* Una placa electrónica de clase, con pantalla de ledes, un servo que se mueve
   y sus cables. Los dibujos de la pantalla se cambian aquí: «#» es un led encendido. */
import * as T from './three.min.js';
import { cajaRedonda, fundir, plastico, iman } from './objetos.js';

export const PANTALLAS = {
  corazon: ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...', '.......'],
  sonrisa: ['.......', '.#...#.', '.#...#.', '.......', '#.....#', '.#...#.', '..###..'],
  robot: ['...#...', '.#####.', '.#.#.#.', '.#####.', '.#...#.', '.#####.', '..#.#..'],
  flecha: ['...#...', '..###..', '.#.#.#.', '...#...', '...#...', '...#...', '...#...'],
};

export function crearPlaca(pantallas = ['corazon']) {
  const g = new T.Group(), std = (o) => new T.MeshStandardMaterial(o);
  const pon = (geo, m, x, y, z, padre = g) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; padre.add(o); return o; };
  const pasiva = std({ color: '#c9b48c', roughness: 0.6 });
  const oro = std({ color: '#d9ac45', roughness: 0.3, metalness: 0.9 }), gris = std({ color: '#b9bec1', roughness: 0.3, metalness: 0.9 }), negro = plastico('#191b1e', 0.5);
  const placa = new T.Group(); placa.position.set(-0.42, 0.1, 0.05); g.add(placa);
  pon(cajaRedonda(2.1, 1.7, 0.07, 0.16, 0.012), plastico('#0f5c49', 0.38), 0, 0, 0, placa);

  /* pistas y tiras de conexión a los lados */
  const mPista = std({ color: '#2f8f74', roughness: 0.5 });
  for (const s of [-1, 1]) {
    pon(new T.BoxGeometry(0.14, 1.36, 0.13), negro, s * 0.93, -0.05, 0.13, placa);
    for (let i = 0; i < 9; i++) {
      const y = 0.52 - i * 0.143, fin = 0.4 - i * 0.1;
      pon(new T.BoxGeometry(0.045, 0.045, 0.02), oro, s * 0.93, y, 0.197, placa).castShadow = false;
      const k = new T.CatmullRomCurve3([[s * 0.86, y], [s * 0.74, y], [s * 0.66, fin], [s * 0.56, fin]].map(([x, yy]) => new T.Vector3(x, yy, 0.071)), false, 'catmullrom', 0.05);
      pon(new T.TubeGeometry(k, 16, 0.008, 4), mPista, 0, 0, 0, placa).castShadow = false;
    }
  }
  /* chip, conector, mando giratorio, pulsador y piezas pequeñas */
  pon(new T.BoxGeometry(0.5, 0.24, 0.06), negro, 0.12, 0.66, 0.1, placa);
  for (let i = 0; i < 8; i++) for (const s of [-1, 1]) pon(new T.BoxGeometry(0.03, 0.05, 0.02), gris, -0.09 + i * 0.06, 0.66 + s * 0.14, 0.08, placa).castShadow = false;
  pon(new T.BoxGeometry(0.34, 0.24, 0.14), gris, -0.55, 0.78, 0.14, placa);
  pon(new T.CylinderGeometry(0.11, 0.125, 0.16, 24).rotateX(Math.PI / 2), plastico('#f2bd1d', 0.35), -0.42, -0.68, 0.15, placa);
  pon(new T.BoxGeometry(0.02, 0.1, 0.01), negro, -0.42, -0.63, 0.232, placa);
  pon(new T.BoxGeometry(0.2, 0.2, 0.06), gris, 0.02, -0.68, 0.1, placa);
  pon(new T.CylinderGeometry(0.06, 0.06, 0.06, 20).rotateX(Math.PI / 2), plastico('#dc3b2e', 0.35), 0.02, -0.68, 0.15, placa);
  for (const [x, y] of [[0.5, 0.74], [0.62, 0.64], [0.32, -0.64], [0.44, -0.72], [0.58, -0.64]]) pon(new T.BoxGeometry(0.075, 0.04, 0.035), pasiva, x, y, 0.085, placa).castShadow = false;

  /* pantalla de 7 × 7 ledes */
  const LADO = 7, apagado = new T.Color('#241310'), vivo = new T.Color('#ff4a2a').multiplyScalar(1.5);
  pon(new T.BoxGeometry(0.98, 0.98, 0.06), negro, 0, -0.02, 0.1, placa);
  const ledes = new T.InstancedMesh(new T.CylinderGeometry(0.05, 0.05, 0.02, 14).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ toneMapped: false }), LADO * LADO);
  for (let n = 0; n < LADO * LADO; n++) {
    ledes.setMatrixAt(n, new T.Matrix4().makeTranslation(((n % LADO) - 3) * 0.131, -0.02 + (3 - ((n / LADO) | 0)) * 0.131, 0.134));
    ledes.setColorAt(n, apagado);
  }
  placa.add(ledes);

  /* servo con su brazo, unido con tres cables */
  const servo = new T.Group(); servo.position.set(1.12, -0.62, 0.03); g.add(servo);
  pon(cajaRedonda(0.52, 0.3, 0.34, 0.03, 0.012), plastico('#1f63c9', 0.3), 0, 0, 0, servo);
  pon(new T.BoxGeometry(0.74, 0.28, 0.04), plastico('#1f63c9', 0.3), 0, 0, 0.25, servo);
  pon(new T.CylinderGeometry(0.13, 0.13, 0.08, 24).rotateX(Math.PI / 2), plastico('#1f63c9', 0.3), -0.11, 0, 0.37, servo);
  const brazo = new T.Group(); brazo.position.set(-0.11, 0, 0.43); servo.add(brazo);
  pon(cajaRedonda(0.1, 0.72, 0.04, 0.05, 0.01).translate(0, 0.28, 0), plastico('#f4f4f0', 0.4), 0, 0, 0, brazo);
  for (let i = 0; i < 4; i++) pon(new T.CylinderGeometry(0.017, 0.017, 0.044, 10).rotateX(Math.PI / 2), negro, 0, 0.24 + i * 0.1, 0.021, brazo).castShadow = false;
  [['#7a4a22', -0.05], ['#d23a2a', 0], ['#f0a020', 0.05]].forEach(([c, d]) => {
    const k = new T.CatmullRomCurve3([[1.36, -0.6 + d, 0.12], [1.56, -0.42 + d, 0.2], [1.42, 0.08 + d, 0.16], [0.98, 0.02 + d * 1.6, 0.24], [0.8, -0.1 + d * 2, 0.34], [0.51, -0.35 + d * 2.86, 0.25]].map((p) => new T.Vector3(...p)));
    pon(new T.TubeGeometry(k, 40, 0.018, 7), plastico(c, 0.45), 0, 0, 0);
  });
  const i1 = iman('amarillo', 0.12); i1.position.set(-1.32, 0.8, 0.12); g.add(i1);
  const i2 = iman('rojo', 0.12); i2.position.set(0.46, 0.82, 0.12); g.add(i2);

  for (const o of [placa, servo, brazo, g]) fundir(o);
  g.userData.caja = [3.2, 2.1];
  g.userData.animar = (t, desde) => {
    const turno = Math.floor(desde / 2.4) % pantallas.length, filas = PANTALLAS[pantallas[turno]] || PANTALLAS.corazon, paso = (desde % 2.4) / 0.4;
    for (let n = 0; n < LADO * LADO; n++) {
      const x = n % LADO, y = (n / LADO) | 0;
      ledes.setColorAt(n, filas[y][x] === '#' && desde > 0.6 && x + y < paso * 13 ? vivo : apagado);
    }
    ledes.instanceColor.needsUpdate = true;
    brazo.rotation.z = Math.sin(t * 1.6) * 0.9;
  };
  return g;
}
