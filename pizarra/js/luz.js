/* Luz del aula: el sol que entra por la ventana y se mueve despacio sobre la
   pizarra, y los reflejos que reciben los materiales. */
import * as T from './three.min.js';
import { azar } from './tinta.js';

export const uSol = { value: null }, uBrisa = { value: 0 }, uDia = { value: 0 };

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
    s.uniforms.uSol = uSol; s.uniforms.uBrisa = uBrisa; s.uniforms.uDia = uDia;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMundo;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvMundo = (modelMatrix * vec4(transformed, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vMundo; uniform sampler2D uSol; uniform float uBrisa, uDia;`)
      .replace('#include <opaque_fragment>', `{
        vec2 q = (vMundo.xy - vMundo.z * vec2(.5, .6)) / 17. + vec2(uDia, uDia * .35);
        vec2 b = vec2(sin(uBrisa * .7 + q.y * 9.), cos(uBrisa * .53 + q.x * 7.)) * .006;
        float g = texture2D(uSol, q + b).r * .6 + texture2D(uSol, q - b * 1.7).r * .4;
        outgoingLight *= mix(vec3(1.), mix(vec3(.885, .905, .93), vec3(1.035, 1.03, 1.01), g), ${fuerza.toFixed(2)});
      }
      #include <opaque_fragment>`);
  };
  return m;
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
