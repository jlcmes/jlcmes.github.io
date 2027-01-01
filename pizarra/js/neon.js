/* Rótulos de neón: el contorno de un SVG de iconos/ convertido en tubo de luz,
   sobre una placa negra colgada en la pared. */
import * as T from './three.min.js';
import { recurso } from './base.js';
import { cajaRedonda, nota, plastico } from './objetos.js';

const N = 384;                                           // lado de la textura, en píxeles

/* los trazos del SVG, o null si no se puede leer */
async function leerIcono(nombre) {
  try {
    const r = await fetch(recurso(`iconos/${nombre}.svg`));
    if (!r.ok) return null;
    const svg = new DOMParser().parseFromString(await r.text(), 'image/svg+xml').documentElement;
    const caja = (svg.getAttribute('viewBox') || '0 0 16 16').split(/[ ,]+/).map(Number), dibujo = new Path2D();
    for (const p of svg.querySelectorAll('path')) dibujo.addPath(new Path2D(p.getAttribute('d')));
    return { caja, dibujo };
  } catch { return null; }
}

export const encendido = { value: 1 };                  // cuánto brillan: de noche, más (MOMENTOS en ajustes.js)

const lamina = (lado, pinta) => {
  const c = document.createElement('canvas'); c.width = c.height = N;
  pinta(c.getContext('2d'));
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  return new T.Mesh(new T.PlaneGeometry(lado, lado), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false }));
};

/* el tubo: varias pasadas, de la más ancha y tenue a la fina y casi blanca del centro */
function tubo(x, { caja: [x0, y0, w, h], dibujo }, color) {
  const k = (N * 0.62) / Math.max(w, h), claro = '#' + new T.Color(color).lerp(new T.Color('#ffffff'), 0.78).getHexString();
  x.translate(N / 2, N / 2); x.scale(k, k); x.translate(-x0 - w / 2, -y0 - h / 2);
  x.lineJoin = x.lineCap = 'round';
  x.globalAlpha = 0.16; x.fillStyle = color; x.fill(dibujo);
  x.shadowColor = color; x.strokeStyle = color;
  for (const [ancho, brillo, alfa] of [[0.9, 46, 0.55], [0.7, 18, 1]]) { x.globalAlpha = alfa; x.lineWidth = ancho; x.shadowBlur = brillo; x.stroke(dibujo); }
  x.shadowBlur = 0; x.strokeStyle = claro; x.lineWidth = 0.3; x.stroke(dibujo);
}

/* l: un enlace de contenido.js. Si falta su icono, sale una nota adhesiva con el texto */
export async function rotuloNeon(l, lado) {
  const icono = await leerIcono(l.icono), color = l.neon || '#ff5fa2';
  if (!icono) return nota(l.texto, lado, lado * 0.96, lado * 0.2, '#ffe45c');
  const g = new T.Group();
  const halo = lamina(lado * 2, (x) => {                 // lo que ilumina la pared alrededor
    const d = x.createRadialGradient(N / 2, N / 2, N * 0.2, N / 2, N / 2, N / 2), c = new T.Color(color).getStyle();
    d.addColorStop(0, c); d.addColorStop(1, c.replace('rgb', 'rgba').replace(')', ',0)'));
    x.fillStyle = d; x.fillRect(0, 0, N, N);
  });
  halo.material.opacity = 0.5; halo.position.z = 0.01; halo.renderOrder = 1;
  const placa = new T.Mesh(cajaRedonda(lado, lado, 0.12, lado * 0.14, 0.03), plastico('#14161b', 0.3));
  placa.position.z = 0.1; placa.castShadow = placa.receiveShadow = true;
  const luz = lamina(lado, (x) => tubo(x, icono, color));
  luz.position.z = 0.26; luz.renderOrder = 2;
  g.add(halo, placa, luz);
  let brilla = 1;
  g.userData = {
    caja: [lado, lado],
    animar(t, desde, encima) {                           // al pasar por encima, se enciende más
      brilla += ((encima ? 1.35 : 1) - brilla) * 0.15;
      const e = encendido.value;
      luz.material.color.setScalar(brilla * (0.75 + 0.35 * e)); halo.material.opacity = 0.55 * brilla * e;
    },
  };
  return g;
}
