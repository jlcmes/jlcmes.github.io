/* Tinta de rotulador.
   Todo lo escrito en la pizarra son trazos: listas de puntos por donde pasa la
   punta. Cada tramo se dibuja como una cápsula en la tarjeta gráfica, así que
   se ve nítido a cualquier distancia y se puede escribir poco a poco. */
import * as T from './three.min.js';
import { TINTA, LETRA } from '../ajustes.js';

let LETRAS = null;
export async function cargarLetra(url) {
  LETRAS = await (await fetch(url)).json();
}

/* números al azar pero siempre los mismos, para que la pizarra no cambie */
export function azar(semilla) {
  let s = semilla >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const huella = (s) => { let h = 7; for (const c of s) h = (h * 31 + c.codePointAt(0)) | 0; return h; };
const glifo = (c) => LETRAS[c] || LETRAS[c.normalize('NFD')[0]] || LETRAS[' '];

export function medir(texto, tam) {
  let a = 0;
  for (const c of texto) a += glifo(c).a;
  return (a * tam) / 1000;
}

function partir(texto, tam, ancho) {
  if (!ancho) return [texto];
  const lineas = [];
  let act = '';
  for (const p of texto.split(' ')) {
    const prueba = act ? act + ' ' + p : p;
    if (act && medir(prueba, tam) > ancho) { lineas.push(act); act = p; } else act = prueba;
  }
  if (act) lineas.push(act);
  // evita dejar una palabra suelta en la última línea
  if (lineas.length > 1) {
    const ult = lineas[lineas.length - 1], pen = lineas[lineas.length - 2].split(' ');
    if (!ult.includes(' ') && pen.length > 2 && medir(pen[pen.length - 1] + ' ' + ult, tam) <= ancho) {
      lineas[lineas.length - 1] = pen.pop() + ' ' + ult;
      lineas[lineas.length - 2] = pen.join(' ');
    }
  }
  return lineas;
}

/* Escribe un texto. (x, y) es la esquina superior izquierda.
   Devuelve { trazos, w, h } con y hacia arriba. */
export function escribir(texto, { x = 0, y = 0, tam, ancho = 0, color = 'negro', grosor = 1, centro = false, interlinea = 1.14 }) {
  const rnd = azar(huella(texto) + Math.round(tam * 1000));
  const lineas = partir(texto, tam, ancho);
  const r = tam * LETRA.grosor * grosor, k = LETRA.temblor, trazos = [];
  let w = 0;
  lineas.forEach((l, i) => {
    const largo = medir(l, tam);
    w = Math.max(w, largo);
    let cx = centro ? x - largo / 2 : x;
    const base = y - tam * 0.82 - i * tam * interlinea;
    const cuesta = (rnd() - 0.42) * 0.012 * k;
    const x0 = cx;
    for (const c of l) {
      const g = glifo(c);
      const giro = (rnd() - 0.5) * 0.07 * k, esc = 1 + (rnd() - 0.5) * 0.07 * k;
      const dy = (rnd() - 0.5) * 0.035 * tam * k + (cx - x0) * cuesta;
      // la mano no repite nunca la misma letra: cada una se deforma un poco, sin quebrarse
      const [f1, f2, f3, f4] = [rnd() * 6.3, rnd() * 6.3, rnd() * 6.3, rnd() * 6.3], am = 19 * k;
      const co = Math.cos(giro) * esc * tam / 1000, se = Math.sin(giro) * esc * tam / 1000;
      for (const t of g.t) {
        const p = [];
        for (let j = 0; j < t.length; j += 2) {
          const u = t[j] + am * (Math.sin(t[j + 1] * 0.006 + f1) + 0.5 * Math.sin(t[j] * 0.011 + f2));
          const v = t[j + 1] + am * (Math.sin(t[j] * 0.006 + f3) + 0.5 * Math.sin(t[j + 1] * 0.011 + f4));
          p.push(cx + u * co - v * se, base + dy + u * se + v * co);
        }
        trazos.push({ p, r: r * (0.93 + rnd() * 0.14), color });
      }
      cx += (g.a * tam) / 1000 * (1 + (rnd() - 0.5) * 0.03 * k);
    }
  });
  return { trazos, w, h: lineas.length * tam * interlinea, lineas: lineas.length };
}

/* ---- garabatos ---- */
const curva = (n, f) => { const p = []; for (let i = 0; i <= n; i++) p.push(...f(i / n)); return p; };

export function subrayado(x, y, w, color, r = 0.022) {
  const a = 0.018 + w * 0.004;
  return [
    { p: curva(16, (t) => [x + w * t, y + Math.sin(t * 5.2) * a - t * a * 0.5]), r, color },
  ];
}
export function raya(x1, y1, x2, y2, color, r, onda = 0.01) {
  return { p: curva(12, (t) => [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t + Math.sin(t * 7 + x1) * onda]), r, color };
}
export function flecha(x1, y1, x2, y2, comba, color, r) {
  const mx = (x1 + x2) / 2 - (y2 - y1) * comba, my = (y1 + y2) / 2 + (x2 - x1) * comba;
  const q = (t) => [(1 - t) ** 2 * x1 + 2 * t * (1 - t) * mx + t * t * x2, (1 - t) ** 2 * y1 + 2 * t * (1 - t) * my + t * t * y2];
  const [ax, ay] = q(0.86), an = Math.atan2(y2 - ay, x2 - ax), L = Math.min(0.22, Math.hypot(x2 - x1, y2 - y1) * 0.3);
  const pata = (d) => [x2 - Math.cos(an + d) * L, y2 - Math.sin(an + d) * L];
  return [{ p: curva(18, q), r, color }, { p: [...pata(0.5), x2, y2, ...pata(-0.55)], r, color }];
}
export function rodeo(x, y, w, h, color, r) {
  return [{ p: curva(40, (t) => { const a = 2 + t * 6.7, k = 1 + t * 0.05; return [x + Math.cos(a) * w / 2 * k, y + Math.sin(a) * h / 2 * k]; }), r, color }];
}

/* Convierte un SVG de líneas en trazos de rotulador, centrado en (x, y) */
export async function leerDibujo(url) {
  const doc = new DOMParser().parseFromString(await (await fetch(url)).text(), 'image/svg+xml').documentElement;
  const svg = document.importNode(doc, true);
  svg.style.cssText = 'position:absolute;width:0;height:0;visibility:hidden';
  document.body.append(svg);
  const trazos = [], medir = [];                       // primero se añaden todos y luego se miden: así solo se colocan una vez
  for (const el of svg.querySelectorAll('path,line,rect,circle,ellipse,polyline,polygon')) {
    if (el.tagName === 'circle' && el.getAttribute('fill') === 'currentColor') {
      trazos.push({ punto: [el.cx.baseVal.value, el.cy.baseVal.value], r: el.r.baseVal.value });
      continue;
    }
    // un «M» dentro del recorrido levanta el rotulador
    const partes = el.tagName === 'path' ? el.getAttribute('d').split(/(?=M)/) : [null];
    for (const d of partes) {
      const e = d === null ? el : document.createElementNS('http://www.w3.org/2000/svg', 'path');
      if (d !== null) { e.setAttribute('d', d); svg.append(e); }
      const p = [];
      trazos.push({ p }); medir.push([e, p]);
    }
  }
  for (const [e, p] of medir) {
    const L = e.getTotalLength(), n = Math.max(2, Math.ceil(L / 0.45));
    for (let i = 0; i <= n; i++) { const q = e.getPointAtLength((L * i) / n); p.push(q.x, q.y); }
  }
  svg.remove();
  return trazos;
}
export function dibujar(dib, x, y, tam, color, r) {
  const k = tam / 24, desf = dib.length * 1.7, X = (v) => x + (v - 12) * k, Y = (v) => y - (v - 12) * k;
  return dib.map((t) => t.punto
    ? { p: [X(t.punto[0]), Y(t.punto[1])], r: Math.max(r, t.r * k), color }
    : { p: t.p.map((v, i) => (i % 2 ? Y(v) : X(v)) + Math.sin(i * 0.11 + desf + (i % 2) * 2) * 0.006 * tam), r, color });
}

/* ---- malla ---- */
const VERT = `
  attribute vec3 iA, iB; attribute vec2 iT, iR; attribute vec3 iC;
  uniform float uT;
  varying vec2 vP; varying vec2 vB; varying vec2 vR; varying vec3 vC; varying vec2 vM;
  void main() {
    float k = clamp((uT - iT.x) / max(iT.y - iT.x, 1e-5), 0., 1.);
    if (uT <= iT.x) { gl_Position = vec4(2., 2., 2., 1.); return; }
    vec3 b = mix(iA, iB, k);
    vec2 d = b.xy - iA.xy; float L = length(d);
    vec2 u = L > 1e-6 ? d / L : vec2(1., 0.), n = vec2(-u.y, u.x);
    float r = max(iR.x, iR.y) * 1.5 + .012;
    bool fin = position.x > 0.;
    vec2 q = (fin ? b.xy + u * r : iA.xy - u * r) + n * r * position.y;
    vP = q - iA.xy; vB = b.xy - iA.xy; vR = iR; vC = iC; vM = q;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(q, fin ? b.z : iA.z, 1.);
  }`;
const FRAG = `
  varying vec2 vP; varying vec2 vB; varying vec2 vR; varying vec3 vC; varying vec2 vM;
  float az(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float ru(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(az(i), az(i + vec2(1, 0)), f.x), mix(az(i + vec2(0, 1)), az(i + vec2(1, 1)), f.x), f.y); }
  void main() {
    float h = clamp(dot(vP, vB) / max(dot(vB, vB), 1e-9), 0., 1.);
    float d = length(vP - vB * h), aa = max(fwidth(d), 1e-5);
    float r = mix(vR.x, vR.y, h) * (.95 + .1 * ru(vM * 46.));
    float fino = min(1., r / (.62 * aa)); r = max(r, .62 * aa);
    float a = (1. - smoothstep(r - aa * .7, r + aa * .7, d)) * fino;
    if (a < .01) discard;
    vec3 c = vC * (.9 + .35 * ru(vM * 21.)) + .012 * ru(vM * vec2(9., 150.));
    gl_FragColor = vec4(c, a * .97);
    #include <colorspace_fragment>
  }`;
let material = null;
const esquina = new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]);

/* bloques: [{ trazos, ini, dur }] en segundos. z(x, y) sirve para papeles curvados.
   Devuelve una malla con .poner(segundos), .punta(segundos) y .total */
export function crearTinta(bloques, z = () => 0) {
  const A = [], B = [], TT = [], R = [], C = [], pts = [];
  const col = {}, color = (n) => (col[n] ||= new T.Color(TINTA[n] || n).toArray());
  let total = 0;
  for (const b of bloques) {
    const pasos = [];
    let suma = 0, ux = null, uy = null;
    for (const t of b.trazos) {
      const p = t.p, c = color(t.color || 'negro');
      if (ux !== null) suma += Math.min(Math.hypot(p[0] - ux, p[1] - uy) * 0.35, 0.2);
      const seg = p.length > 2 ? p.length / 2 - 1 : 1;
      for (let i = 0; i < seg; i++) {
        const x1 = p[2 * i], y1 = p[2 * i + 1], x2 = p.length > 2 ? p[2 * i + 2] : x1, y2 = p.length > 2 ? p[2 * i + 3] : y1;
        const L = Math.hypot(x2 - x1, y2 - y1) || t.r * 1.5;
        pasos.push([x1, y1, x2, y2, suma, suma + L, t.r * (i === 0 ? 1.08 : 1), t.r * (i === seg - 1 ? 0.9 : 1), c, t.color || 'negro']);
        suma += L;
      }
      ux = p[p.length - 2]; uy = p[p.length - 1];
    }
    const k = b.dur / (suma || 1);
    for (const s of pasos) {
      const t0 = b.ini + s[4] * k, t1 = b.ini + s[5] * k;
      A.push(s[0], s[1], z(s[0], s[1])); B.push(s[2], s[3], z(s[2], s[3]));
      TT.push(t0, t1); R.push(s[6], s[7]); C.push(...s[8]);
      pts.push([t0, t1, s[0], s[1], s[2], s[3], s[9]]);
    }
    total = Math.max(total, b.ini + b.dur);
  }
  const g = new T.InstancedBufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(esquina, 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  const at = (n, v, k) => g.setAttribute(n, new T.InstancedBufferAttribute(new Float32Array(v), k));
  at('iA', A, 3); at('iB', B, 3); at('iT', TT, 2); at('iR', R, 2); at('iC', C, 3);
  g.instanceCount = pts.length;
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const s of pts) { x0 = Math.min(x0, s[2]); x1 = Math.max(x1, s[2]); y0 = Math.min(y0, s[3]); y1 = Math.max(y1, s[3]); }
  g.boundingSphere = new T.Sphere(new T.Vector3((x0 + x1) / 2, (y0 + y1) / 2, 0), Math.hypot(x1 - x0, y1 - y0) / 2 + 0.3);
  material ||= new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, toneMapped: false, uniforms: { uT: { value: 0 } } });
  const m = new T.Mesh(g, material.clone());
  m.renderOrder = 2;
  pts.sort((a, b) => a[0] - b[0]);
  m.total = total;
  m.poner = (t) => { m.material.uniforms.uT.value = t; };
  m.punta = (t) => {
    if (!pts.length || t < pts[0][0] || t >= total) return null;
    let lo = 0, hi = pts.length - 1;
    while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (pts[mid][0] <= t) lo = mid; else hi = mid - 1; }
    const s = pts[lo], k = Math.min(1, (t - s[0]) / (s[1] - s[0] || 1));
    return { x: s[2] + (s[4] - s[2]) * k, y: s[3] + (s[5] - s[3]) * k, color: s[6], arriba: t > s[1] };
  };
  return m;
}
