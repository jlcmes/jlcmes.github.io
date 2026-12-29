/* La televisión del aula: pasa las fotos de una en una, con un fundido, y su luz
   se refleja un poco en la pared. */
import * as T from './three.min.js';
import { TACTIL, recurso } from './base.js';
import { cajaRedonda, cargarFoto, fundir, plastico } from './objetos.js';

const COMUN = `
  uniform sampler2D tA, tB; uniform vec4 vA, vB; uniform float uK;
  vec2 en(vec2 uv, vec4 v) { return v.xy + uv * v.zw; }`;
const VERT = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';

export function crearTele({ fotos, segundos = 4 }, w, xc = -w * 0.3) {   // xc: por dónde baja el cable
  const h = (w * 9) / 16, g = new T.Group(), negro = plastico('#121416', 0.35);
  const pon = (geo, m, x, y, z) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  pon(cajaRedonda(w + 0.42, h + 0.42, 0.42, 0.14, 0.05), negro, 0, -0.04, 0.12);
  pon(new T.BoxGeometry(w * 0.4, h * 0.4, 0.2), negro, 0, 0, 0.02);
  pon(new T.BoxGeometry(1.5, 0.09, 0.03), plastico('#2c3034', 0.5), 0, -h / 2 - 0.12, 0.545);
  const cable = new T.CatmullRomCurve3([[xc, h / 2 - 0.5, 0.05], [xc - 0.1, h / 2 + 0.8, 0.06], [xc + 0.1, h / 2 + 2.4, 0.05], [xc, h / 2 + 5, 0.05], [xc + 0.05, h / 2 + 11, 0.05]].map((p) => new T.Vector3(...p)));
  pon(new T.TubeGeometry(cable, 30, 0.045, 6), negro, 0, 0, 0);
  fundir(g);
  pon(new T.CircleGeometry(0.035, 12), new T.MeshBasicMaterial({ color: '#5dff8f' }), w / 2 - 0.1, -h / 2 - 0.12, 0.546).castShadow = false;

  /* pantalla */
  const vacio = new T.DataTexture(new Uint8Array([10, 14, 22, 255]), 1, 1);
  vacio.needsUpdate = true;
  const u = { tA: { value: vacio }, tB: { value: vacio }, vA: { value: new T.Vector4(0, 0, 1, 1) }, vB: { value: new T.Vector4(0, 0, 1, 1) }, uK: { value: 0 } };
  const pantalla = new T.Mesh(new T.PlaneGeometry(w, h), new T.ShaderMaterial({
    uniforms: u, toneMapped: false, vertexShader: VERT,
    fragmentShader: `varying vec2 vUv; ${COMUN}
      void main() {
        vec3 c = mix(texture2D(tA, en(vUv, vA)).rgb, texture2D(tB, en(vUv, vB)).rgb, uK);
        float brillo = smoothstep(.0, .5, vUv.x * .7 + vUv.y - 1.05) * .035;       // reflejo de la ventana
        gl_FragColor = vec4(c * 1.04 + brillo, 1.);
        #include <colorspace_fragment>
      }`,
  }));
  pantalla.position.z = 0.548;
  g.add(pantalla);

  /* resplandor en la pared, del color de la foto */
  const r = 1.4, luz = new T.Mesh(new T.PlaneGeometry(w * r, h * r * 1.12), new T.ShaderMaterial({
    uniforms: u, toneMapped: false, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: VERT,
    fragmentShader: `varying vec2 vUv; ${COMUN}
      void main() {
        vec2 p = clamp((vUv - .5) * ${r.toFixed(2)} + .5, .06, .94);
        vec3 c = mix(texture2D(tA, en(p, vA), 7.).rgb, texture2D(tB, en(p, vB), 7.).rgb, uK);
        vec2 d = max(abs(vUv - .5) * 2. - ${(1 / r).toFixed(3)}, 0.) / ${(1 - 1 / r).toFixed(3)};
        gl_FragColor = vec4(c * pow(max(0., 1. - length(d)), 2.) * .3, 1.);
      }`,
  }));
  luz.position.z = 0.03; luz.renderOrder = 1;
  g.add(luz);

  /* recorta cada foto para llenar la pantalla. foco: punto que no se debe cortar */
  const encaja = (v, i, zoom) => {
    const t = listas[i], a = t.image.width / t.image.height, s = 16 / 9, [fx, fy] = fotos[i].foco || [0.5, 0.5];
    const x = (a > s ? s / a : 1) / zoom, y = (a > s ? 1 : a / s) / zoom;
    const y0 = (1 - y) * (1 - fy);
    if (t.flipY) v.value.set((1 - x) * fx, y0, x, y); else v.value.set((1 - x) * fx, 1 - y0, x, -y);   // las que vienen del revés
  };
  const listas = [];
  let act = -1, sig = -1, t = 0, fundido = 0, edad = 0, edadB = 0;
  /* las fotos se piden de una en una y cuando ya se ve la clase, para no retrasar la entrada */
  let pedidas = false;
  const pide = async () => {
    pedidas = true;
    for (const [i, f] of fotos.entries()) {
      const url = recurso(f.archivo.includes('/') ? f.archivo : 'fotos/' + f.archivo);
      listas[i] = (TACTIL && /-1600\./.test(url) && await cargarFoto(url.replace('-1600.', '-800.'))) || await cargarFoto(url);   // en el móvil, la pequeña si la hay
      if (listas[i] && act < 0) { act = i; u.tA.value = listas[i]; encaja(u.vA, i, 1); }
    }
  };
  const cambia = () => {
    for (let k = 1; k <= fotos.length; k++) { const j = (act + k) % fotos.length; if (listas[j] && j !== act) { sig = j; u.tB.value = listas[j]; edadB = 0; fundido = 0.0001; return; } }
  };

  g.userData.caja = [w, h];
  g.userData.tele = {
    pantalla,
    siguiente() { if (act >= 0 && sig < 0) { cambia(); t = 0; } },
    animar(dt, quieto, volando) {
      if (!pedidas && !(TACTIL && volando)) pide();       // en el móvil, un segundo después del vuelo de entrada
      if (act < 0) return;
      t += dt; edad += dt; edadB += dt;
      const zoom = (e) => (quieto ? 1 : 1 + Math.min(0.09, e * 0.011));
      if (sig < 0 && t > segundos) { cambia(); t = 0; }
      if (sig >= 0) {
        fundido = Math.min(1, fundido + dt / (quieto ? 0.3 : 0.9));
        u.uK.value = fundido * fundido * (3 - 2 * fundido);
        encaja(u.vB, sig, zoom(edadB));
        if (fundido >= 1) { act = sig; sig = -1; edad = edadB; u.tA.value = listas[act]; u.uK.value = 0; t = 0; }
      }
      encaja(u.vA, act, zoom(edad));
    },
  };
  return g;
}
