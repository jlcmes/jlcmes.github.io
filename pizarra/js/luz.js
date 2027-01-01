/* Luz del aula: la que está precalculada (pizarra/luz/), el sol que se mueve despacio sobre la
   pizarra, los rayos de la ventana y los reflejos que reciben los materiales. */
import * as T from './three.min.js';
import { LUZ } from '../ajustes.js';
import { pedirLuz } from './adelanta.js';
import { azar } from './tinta.js';

export const uSol = { value: null }, uBrisa = { value: 0 }, uDia = { value: 0 };
export const uManchas = { value: 1 }, uFoco = { value: 0 }, uMarco = { value: 1 };      // cambian con el momento del día

/* Mancha de luz: ventana con travesaños y sombra de ramas, muy desenfocada */
function manchaSol() {
  const n = 96, c = document.createElement('canvas');
  c.width = c.height = n;
  const x = c.getContext('2d'), rnd = azar(12);
  x.fillStyle = '#000'; x.fillRect(0, 0, n, n);
  x.save(); x.transform(1, 0, -0.42, 1, 34, 0);
  x.fillStyle = '#fff';
  for (const [a, b, w, h] of [[2, 8, 19, 30], [23, 8, 19, 30], [2, 41, 19, 12], [23, 41, 19, 12], [54, 58, 17, 26], [73, 58, 17, 26]]) x.fillRect(a, b, w, h);
  x.restore();
  x.fillStyle = 'rgba(0,0,0,.55)';
  for (let i = 0; i < 70; i++) {
    x.beginPath();
    x.ellipse(rnd() * n, rnd() * n * 0.6, 1.5 + rnd() * 2.6, 0.9 + rnd(), rnd() * 6, 0, 7);
    x.fill();
  }
  const t = new T.CanvasTexture(c);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  return t;
}

/* Añade la mancha de sol a un material (paredes, pizarra, papeles) */
export function conSol(m, fuerza = 1) {
  uSol.value ||= manchaSol();
  m.onBeforeCompile = (s) => {
    s.uniforms.uSol = uSol; s.uniforms.uBrisa = uBrisa; s.uniforms.uDia = uDia; s.uniforms.uManchas = uManchas; s.uniforms.uFoco = uFoco;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMundo;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvMundo = (modelMatrix * vec4(transformed, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vMundo; uniform sampler2D uSol; uniform float uBrisa, uDia, uManchas, uFoco;`)
      .replace('#include <opaque_fragment>', `{
        vec2 q = (vMundo.xy - vMundo.z * vec2(.5, .6)) / 17. + vec2(uDia, uDia * .35);
        vec2 b = vec2(sin(uBrisa * .7 + q.y * 9.), cos(uBrisa * .53 + q.x * 7.)) * .006;
        float g = texture2D(uSol, q + b).r * .6 + texture2D(uSol, q - b * 1.7).r * .4;
        outgoingLight *= mix(vec3(1.), mix(vec3(.885, .905, .93), vec3(1.035, 1.03, 1.01), g), uManchas * ${fuerza.toFixed(2)});
        outgoingLight *= 1. - uFoco * smoothstep(9., -9., vMundo.y);
      }
      #include <opaque_fragment>`);
  };
  return m;
}

/* Un material que no mira las luces de la escena: la suya ya está calculada.
   Con una imagen de luz (lightMap), sale de ella; si no, va multiplicada en el color de cada vértice.
   Los reflejos sí son de verdad, pero se apagan donde casi no llega luz. marco: con la claridad de uMarco */
export function horneado(m, marco = false) {
  m.onBeforeCompile = (s) => {
    s.uniforms.uMarco = marco ? uMarco : { value: 1 };
    const C = T.ShaderChunk, sin = C.lights_fragment_begin.replaceAll('NUM_DIR_LIGHTS', '0');
    const mapas = C.lights_fragment_maps.replace('irradiance += getIBLIrradiance( geometryNormal );', m.lightMap ? '' : 'irradiance += vec3( PI * uMarco );')
      .replace('radiance += iblRadiance;', `radiance += iblRadiance * ${m.lightMap ? 'min( 1., lightMapIrradiance.g * .36 )' : 'uMarco * .8'};`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uMarco;')
      .replace('#include <lights_fragment_begin>', sin).replace('#include <lights_fragment_maps>', mapas);
  };
  m.customProgramCacheKey = () => 'horneado' + !!m.lightMap;
  return m;
}

/* la luz guardada de un aula ('ancha' o 'alta') en un momento: { imagen, puesto, sitios, tope }.
   Si falta o se calculó con otras medidas, null: el aula se ve con luz uniforme y ?revisar avisa */
export async function cargarLuz(forma, momento, huella) {
  const [datos, b] = await pedirLuz(forma, momento);
  if (!datos || !b || datos.huella !== huella) return null;
  const imagen = new T.Texture(b);
  imagen.flipY = false; imagen.channel = 1; imagen.colorSpace = T.SRGBColorSpace; imagen.generateMipmaps = false; imagen.minFilter = T.LinearFilter; imagen.needsUpdate = true;
  return { ...datos, imagen, puesto: Uint8Array.from(atob(datos.puesto), (c) => c.charCodeAt(0)) };
}

/* Los rayos que entran por la ventana de la derecha: láminas transparentes en el aire, con tres haces por cristal.
   x: dónde está la ventana; cristales: [z0, z1] de cada uno; y0, y1: su altura; pared: z del fondo.
   Devuelve la malla, con .pon([color, fuerza]) */
export function rayosDeSol({ x, cristales, y0, y1, pared, laminas = 3 }) {
  const [dx, dy, dz] = LUZ.hacia, p = [], uv = [], ind = [], c = { value: new T.Color() };
  for (const [a, b] of cristales) for (let i = 0; i < laminas; i++) {
    const z = a + ((b - a) * (i + 0.5)) / laminas, t = Math.min((z - pared) / -dz, 27), n = p.length / 3;
    const fin = (y) => [x + dx * t, y + dy * t, z + dz * t];
    p.push(x, y0, z, ...fin(y0), ...fin(y1), x, y1, z); uv.push(0, 0, 1, 0, 1, 1, 0, 1); ind.push(n, n + 1, n + 2, n, n + 2, n + 3);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(p, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(ind);
  const o = new T.Mesh(geo, new T.ShaderMaterial({
    uniforms: { c }, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, toneMapped: false,
    vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 u; uniform vec3 c; void main() { gl_FragColor = vec4(c * smoothstep(0., .42, .5 - abs(fract(u.y * 3.) - .5)) * smoothstep(1., .25, u.x), 1.); }',
  }));
  o.renderOrder = 3;
  o.pon = ([color, fuerza]) => { c.value.set(color).multiplyScalar((fuerza * 3) / laminas); o.visible = fuerza > 0; };
  return o;
}

/* Lo que se ve por la ventana. Se pinta según hacia dónde se mira, no según el punto del cristal: así queda lejos,
   y al moverse la cámara el edificio de enfrente cambia de sitio como si estuviera fuera */
const CIELOS = {
  dia: { arriba: '#8fbce8', abajo: '#eef4f8', muro: '#c3a08c', junta: '#b08f7c', hueco: '#6f8494', arbol: '#7d9468', brillo: 1.12 },
  tarde: { arriba: '#7f86b8', abajo: '#ffc383', muro: '#b56f54', junta: '#9c5b43', hueco: '#ffd9a0', arbol: '#665a3c', brillo: 1.05 },
  noche: { arriba: '#070b1c', abajo: '#1c2747', muro: '#1d1c24', junta: '#17161d', hueco: '#e8b765', arbol: '#0c1014', brillo: 0.9 },
};
export function crearCielo() {
  const u = { tC: { value: null }, uK: { value: 1 } };
  const material = new T.ShaderMaterial({
    uniforms: u, toneMapped: false,
    vertexShader: 'varying vec3 vM; void main() { vec4 w = modelMatrix * vec4(position, 1.); vM = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `varying vec3 vM; uniform sampler2D tC; uniform float uK;
      void main() {
        vec3 d = normalize(vM - cameraPosition);
        gl_FragColor = vec4(texture2D(tC, vec2(atan(d.z, d.x) * .95 + .5, asin(d.y) * 1.15 + .31)).rgb * uK, 1.);
        #include <colorspace_fragment>
      }`,
  });
  const pon = (momento) => {
    const q = CIELOS[momento], c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }), W = 512, H = 256, rnd = azar(61);
    c.width = W; c.height = H;
    const g = x.createLinearGradient(0, 0, 0, H * 0.72); g.addColorStop(0, q.arriba); g.addColorStop(1, q.abajo); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.globalAlpha = 0.1; x.fillStyle = q.abajo;
    for (let i = 0; i < 60; i++) { const a = rnd() * W, b = 20 + rnd() * 90; x.beginPath(); x.ellipse(a, b, 20 + rnd() * 40, 3 + rnd() * 7, 0, 0, 7); x.fill(); }
    x.globalAlpha = 1;
    let a = 0;
    while (a < W) {                                      // los edificios de enfrente, de ladrillo
      const w = 70 + rnd() * 70, alto = 78 + rnd() * 50, y = H - alto;
      x.fillStyle = q.muro; x.fillRect(a, y, w, alto);
      x.fillStyle = q.junta; for (let j = y; j < H; j += 4) x.fillRect(a, j, w, 1);
      x.fillRect(a, y - 3, w, 5);
      for (let j = y + 9; j < H; j += 24) for (let i = a + 9; i < a + w - 14; i += 20) { x.fillStyle = momento === 'noche' && rnd() < 0.62 ? '#10131c' : q.hueco; x.fillRect(i, j, 10, 15); }
      a += w + (rnd() < 0.5 ? 0 : 14);
    }
    for (let i = 0; i < 120; i++) { x.fillStyle = q.arbol; x.globalAlpha = 0.5; x.beginPath(); x.arc((i % 5) * 105 + rnd() * 62, H - 8 - rnd() * 62, 5 + rnd() * 9, 0, 7); x.fill(); }
    x.globalAlpha = 1;
    u.tC.value?.dispose(); u.tC.value = new T.CanvasTexture(c); u.tC.value.colorSpace = T.SRGBColorSpace; u.uK.value = q.brillo;
  };
  return { material, pon };
}

/* Reflejos: una habitación sencilla con ventanas y fluorescentes */
export function reflejos(render) {
  const e = new T.Scene(), caja = new T.BoxGeometry();
  const pon = (c, i, x, y, z, a, b, d) => {
    const m = new T.Mesh(caja, new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide }));
    m.position.set(x, y, z); m.scale.set(a, b, d); e.add(m);
  };
  pon('#dadde0', 0.8, 0, 0, 0, 40, 24, 40);
  pon('#8f8c88', 0.45, 0, -11.8, 0, 40, 0.2, 40);
  for (const z of [-6, 6]) pon('#fff8ea', 7, 19.5, 2, z, 0.2, 9, 8);
  for (const x of [-9, 3]) pon('#ffffff', 5, x, 11.5, 4, 2, 0.2, 14);
  pon('#3a3d40', 0.25, 0, -6, 19, 30, 6, 0.4);
  const p = new T.PMREMGenerator(render), t = p.fromScene(e, 0.03).texture;
  p.dispose();
  return t;
}
