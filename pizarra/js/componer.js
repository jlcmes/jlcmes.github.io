/* Coloca el contenido de cada parada dentro de su trozo de pizarra.
   Coordenadas: el centro del trozo es (0, 0), con y hacia arriba. Si algo no
   cabe, la letra se hace un poco más pequeña hasta que cabe. */
import { CELDA, COLOR, LETRA } from '../ajustes.js';
import { dibujar, escribir, flecha, leerDibujo, medir, raya, rodeo, subrayado } from './tinta.js';
import { recurso } from './base.js';
import { cargarFoto, cartas, etiqueta, ficha, foto, nota } from './objetos.js';
import { crearPlaca } from './placa.js';

const grosor = (tam) => tam * LETRA.grosor;
const dibujos = {};
const dibujo = (n) => (dibujos[n] ||= leerDibujo(recurso(`dibujos/${n}.svg`)));

/* cuatro fotos: dos filas de dos */
const CUATRO = [[-0.25, 0.25, 0.49, 0.49, -0.03], [0.25, 0.25, 0.49, 0.49, 0.025], [-0.25, -0.25, 0.49, 0.49, 0.02], [0.25, -0.25, 0.49, 0.49, -0.03]];
/* huecos para 1, 2, 3 o 4 fotos: centro, tamaño y giro, de 0 a 1 dentro del área */
const HUECOS = {
  alto: {
    1: [[0, 0.02, 1, 0.92, -0.035]],
    2: [[-0.2, 0.1, 0.64, 0.82, -0.05], [0.29, -0.08, 0.44, 0.74, 0.06]],
    3: [[-0.16, 0.29, 0.7, 0.44, -0.05], [0.25, -0.0, 0.5, 0.46, 0.05], [-0.16, -0.29, 0.66, 0.46, -0.025]],
    4: CUATRO,
  },
  ancho: {
    1: [[0, 0, 0.94, 1, -0.03]],
    2: [[-0.25, 0, 0.5, 1, -0.05], [0.3, -0.01, 0.46, 0.94, 0.045]],
    3: [[-0.22, 0.23, 0.56, 0.52, -0.04], [0.27, 0.0, 0.46, 0.84, 0.055], [-0.19, -0.27, 0.54, 0.51, 0.025]],
    4: CUATRO,
  },
};

export async function componer(e, vertical, indice) {
  const V = vertical ? CELDA.alta : CELDA.ancha, L = vertical ? LETRA.alta : LETRA.ancha;
  const mx = vertical ? 0.24 : 0.4, my = vertical ? 0.3 : 0.32;
  const A = { x0: -V.w / 2 + mx, x1: V.w / 2 - mx, y1: V.h / 2 - my, y0: -V.h / 2 + CELDA.carril };
  A.w = A.x1 - A.x0; A.h = A.y1 - A.y0;
  const r = { bloques: [], objetos: [], enlaces: [], reloj: 0 };
  const tinta = (trazos, dur, ini) => {
    ini ??= r.reloj;
    r.bloques.push({ trazos, ini, dur });
    r.reloj = Math.max(r.reloj, ini + dur + 0.04);
  };
  const poner = (obj, x, y, giro, ini, extra = {}) => { r.objetos.push({ obj, x, y, giro, ini, ...extra }); return obj; };
  const enlazar = (obj, e2) => r.enlaces.push({ obj, ...e2 });

  /* título + subtítulo; devuelve la y donde acaba */
  const cabecera = (x, y, ancho, k = 1, escribe = true) => {
    k = Math.min(k, ancho / Math.max(...e.titulo.split(' ').map((p) => medir(p, L.titulo) * 1.03)));   // que quepa la palabra más larga
    while (k > 0.78 && escribir(e.titulo, { tam: L.titulo * k, ancho }).lineas > 2) k -= 0.02;               // y en dos renglones, si se puede
    const t = escribir(e.titulo, { x, y, tam: L.titulo * k, ancho, grosor: 1.12, interlinea: 1.02 });
    let yy = y - t.h - L.titulo * k * 0.02;
    if (escribe) {
      tinta(t.trazos, 0.95);
      tinta(subrayado(x, yy, Math.min(t.w * 0.9, ancho), e.color, grosor(L.titulo) * 0.95), 0.2);
    }
    yy -= L.titulo * k * 0.2;
    if (e.subtitulo) {
      const s = escribir(e.subtitulo, { x, y: yy, tam: L.sub * k, ancho, color: e.color, grosor: 1.1 });
      if (escribe) tinta(s.trazos, 0.45);
      yy -= s.h + L.sub * k * 0.25;
    }
    return yy;
  };
  const lineas = (x, y, ancho, k = 1, escribe = true, guion = true) => {
    const s = guion ? L.texto * k * 0.95 : 0;
    for (const l of e.lineas || []) {
      const t = escribir(l, { x: x + s, y, tam: L.texto * k, ancho: ancho - s });
      if (escribe) {
        const yg = y - L.texto * k * 0.6;
        const g = guion ? [raya(x, yg, x + s * 0.55, yg + 0.01, e.color, grosor(L.texto) * 1.3, 0.004)] : [];
        tinta([...g, ...t.trazos], 0.18 + l.length * 0.0065);
      }
      y -= t.h + L.texto * k * 0.3;
    }
    return y;
  };
  /* notas adhesivas con los enlaces */
  const nw = vertical ? 1.02 : 1.3, nh = vertical ? 0.74 : 0.86;
  const notas = (x, yc, hueco = 0.16, derecha = false) => {
    const en = e.enlaces || [], total = en.length * nw + (en.length - 1) * hueco;
    let cx = (derecha ? x - total : x) + nw / 2;
    en.forEach((l, i) => {
      const o = nota(l.texto, nw, nh, L.nota, COLOR.notas[(i + indice) % COLOR.notas.length]);
      poner(o, cx, yc, [-0.035, 0.03, -0.02][i % 3], Math.max(0.9, r.reloj - 0.5) + i * 0.16, { boton: true });
      enlazar(o, l);
      cx += nw + hueco;
    });
  };
  /* reduce la letra hasta que quepa: medir(k) devuelve la y final */
  const ajusta = (prueba, limite) => { let k = 1; while (k > 0.55 && prueba(k) < limite) k -= 0.04; return k; };

  if (e.tipo === 'imanes') {
    const col = vertical ? 2 : Math.min(4, e.grupos.length), filas = Math.ceil(e.grupos.length / col);
    const y = cabecera(A.x0, A.y1, A.w) - (vertical ? 0.04 : 0.12);
    const cw = A.w / col, ch = (y - A.y0) / filas;
    e.grupos.forEach((g, i) => {
      const x0 = A.x0 + (i % col) * cw, y0 = y - Math.floor(i / col) * ch, ancho = cw - 0.14;
      const tn = Math.min(L.texto * (vertical ? 1.15 : 1.25), (cw - 0.24) / medir(g.nombre, 1));
      const t = escribir(g.nombre, { x: x0, y: y0, tam: tn, grosor: 1.15 });
      tinta([...t.trazos, ...subrayado(x0, y0 - t.h + tn * 0.06, t.w, g.color === 'amarillo' ? 'negro' : g.color, 0.014)], 0.3);
      let k = 1.45, sitio;
      do {                                            // reparte los imanes en renglones
        const tam = L.iman * k, alto = tam * 1.5, sep = tam * 0.32;
        let x = 0, fila = 0, largo = 0; sitio = [];
        for (const n of g.imanes) {
          const w = medir(n, tam) + tam * 0.95;
          if (x > 0 && x + w > ancho) { x = 0; fila++; }
          sitio.push([n, x + w / 2, -(fila + 0.5) * alto - fila * sep, tam]);
          x += w + sep; largo = Math.max(largo, w);
        }
        sitio.alto = largo > ancho ? 1e9 : (fila + 1) * (alto + sep); k -= 0.04;
      } while (sitio.alto > ch - t.h - 0.2 && k > 0.5);
      sitio.forEach(([n, x, yy, tam], j) => {
        const o = etiqueta(n, g.color, tam);
        poner(o, x0 + x, y0 - t.h - 0.1 + yy, Math.sin(j * 7 + i * 3) * 0.045, 0.5 + i * 0.22 + j * 0.09, { iman: true });
      });
    });
    return r;
  }

  if (e.tipo === 'tarjetas') {
    const col = vertical ? 2 : e.tarjetas.length > 6 ? 4 : 3, filas = Math.ceil(e.tarjetas.length / col);
    const y = cabecera(A.x0, A.y1, A.w) - 0.06, cw = A.w / col, ch = (y - A.y0) / filas;
    const w = cw - (vertical ? 0.16 : 0.3), h = Math.min(ch - 0.16, w * 0.92);
    for (const [i, c] of e.tarjetas.entries()) {
      const ico = Math.min(h * 0.44, w * 0.4), tr = [];
      if (c.dibujo) tr.push(...dibujar(await dibujo(c.dibujo), -w / 2 + ico * 0.62, h / 2 - ico * 0.72, ico, ['azul', 'rojo', 'verde'][i % 3], 0.0125));
      const tf = Math.min(L.sub * 1.05, (L.sub * (w - ico * 1.25 - 0.16)) / medir(c.fecha, L.sub));
      tr.push(...escribir(c.fecha, { x: w / 2 - medir(c.fecha, tf) - 0.1, y: h / 2 - 0.22, tam: tf, color: 'rojo' }).trazos);
      let k = L.texto * 1.02, t;
      const yt = h / 2 - ico * 1.22;
      do { t = escribir(c.titulo, { x: -w / 2 + 0.11, y: yt, tam: k, ancho: w - 0.2, interlinea: 1.06 }); k *= 0.95; } while (yt - t.h < -h / 2 + 0.04 && k > 0.08);
      tr.push(...t.trazos);
      const o = ficha(tr, w, h, i);
      if (c.cartas) {
        const alto = Math.min(ico * 1.16, w * 0.35), mano = await cartas(c.cartas, alto);
        mano.position.set(-w / 2 + alto * 0.86, h / 2 - alto * 1.13, 0.035);
        o.userData.sujecion.position.x = w * 0.2;
        o.add(mano);
        o.userData.animar = mano.userData.animar;
      }
      poner(o, A.x0 + (i % col + 0.5) * cw, y - (Math.floor(i / col) + 0.5) * ch, Math.sin(i * 5 + 1) * 0.035, 0.5 + i * 0.17, { boton: true });
      enlazar(o, { texto: c.titulo, url: c.url });
    }
    return r;
  }

  if (e.tipo === 'cronologia') {
    const n = e.hitos.length;
    if (vertical) {
      const y = cabecera(A.x0, A.y1, e.enlaces ? A.w - nw - 0.05 : A.w) - 0.02, y0 = A.y0 + 0.05, x = A.x0 + 0.12, p = (y - y0) / n;
      tinta(flecha(x, y, x, y0 + 0.02, 0.004, e.color, 0.02), 0.4);
      const cabe = A.x1 - 0.06 - (x + 0.24), kt = Math.min(1, ...e.hitos.map((h) => (cabe - 0.14) / (medir(h.fecha, L.sub * 1.1) + medir(h.titulo, L.texto * 1.12))));
      e.hitos.forEach((h, i) => {
        const yy = y - p * (i + 0.1);
        const f = escribir(h.fecha, { x: x + 0.24, y: yy, tam: L.sub * 1.1 * kt, color: 'rojo', grosor: 1.1 });
        const t = escribir(h.titulo, { x: x + 0.24 + f.w + 0.14, y: yy, tam: L.texto * 1.12 * kt, grosor: 1.1 });
        const d = escribir(h.texto, { x: x + 0.24, y: yy - f.h, tam: L.texto * 0.95, ancho: A.w - 0.4 });
        tinta([...rodeo(x, yy - 0.12, 0.15, 0.15, e.color, 0.02), ...f.trazos, ...t.trazos, ...d.trazos], 0.36);
      });
      if (e.enlaces) notas(A.x1 + 0.04, A.y1 - nh * 0.55, 0.14, true);
      return r;
    }
    const y = cabecera(A.x0, A.y1, A.w), eje = (y + A.y0) / 2 - 0.02, p = (A.w - 1.75) / Math.max(1, n - 1);
    tinta(flecha(A.x0, eje, A.x1, eje + 0.05, 0.006, e.color, 0.026), 0.4);
    const hito = (h, i, k) => {
      const x = A.x0 + 0.15 + p * i, ancho = i === n - 1 ? 1.7 : p * 1.85;
      const f = escribir(h.fecha, { x, y: 0, tam: L.sub * 1.25 * k, color: 'rojo', grosor: 1.1 });
      const t = escribir(h.titulo, { x, y: 0, tam: L.texto * 1.08 * k, ancho, grosor: 1.1 });
      const d = escribir(h.texto, { x, y: 0, tam: L.texto * 0.92 * k, ancho });
      return { x, f, t, d, alto: f.h + t.h + d.h };
    };
    let k = 1.04;                                      // la misma letra en todos, y que quepa entre el título y el robot
    do k -= 0.04; while (k > 0.6 && e.hitos.some((h, i) => hito(h, i, k).alto > (i % 2 ? eje - 0.3 - A.y0 - 0.04 : y - eje - 0.3)));
    e.hitos.forEach((h, i) => {
      const arriba = i % 2 === 0, { x, f, t, d, alto } = hito(h, i, k), base = arriba ? eje + 0.3 + alto : eje - 0.3;
      const mueve = (tr, dy) => { for (const q of tr) for (let j = 1; j < q.p.length; j += 2) q.p[j] += dy; return tr; };
      tinta([
        ...rodeo(x + 0.1, eje, 0.17, 0.17, e.color, 0.024),
        raya(x + 0.1, eje + (arriba ? 0.13 : -0.13), x + 0.1, eje + (arriba ? 0.3 : -0.3), e.color, 0.013, 0.004),
        ...mueve(f.trazos, base), ...mueve(t.trazos, base - f.h), ...mueve(d.trazos, base - f.h - t.h),
      ], 0.38);
    });
    if (e.enlaces) notas(A.x1, A.y1 - nh * 0.52, 0.16, true);
    return r;
  }

  /* ---- fotos con su descripción debajo: en fila, o de dos en dos en el móvil ---- */
  if ((e.fotos || []).some((f) => f.texto)) {
    const lista = e.fotos, col = vertical ? 2 : lista.length, filas = Math.ceil(lista.length / col);
    const texturas = await Promise.all(lista.map((f) => cargarFoto(recurso('fotos/' + f.archivo))));
    const y = cabecera(A.x0, A.y1, A.w) - 0.08, cw = A.w / col, ch = (y - A.y0) / filas, w = cw - 0.12, aire = 0.1;
    const fotos = lista.map((f, i) => texturas[i] && foto(f, texturas[i], w, ch * 0.7, i + indice));
    const hf = Math.max(0, ...fotos.map((o) => (o ? o.userData.caja[1] : 0)));      // la misma altura de texto en todas
    const texto = (f, k, x, yy) => escribir(f.texto || '', { x, y: yy, tam: L.texto * k, ancho: w - 0.08, centro: true, interlinea: 1.08 });
    const alto = (k) => Math.max(...lista.map((f) => texto(f, k, 0, 0).h));
    let k = 1.1;
    while (k > 0.5 && hf + aire + alto(k) > ch - 0.1) k -= 0.04;
    const sobra = Math.max(0, ch - hf - aire - alto(k)) / 2;
    lista.forEach((f, i) => {
      const x = A.x0 + (i % col + 0.5) * cw, arriba = y - Math.floor(i / col) * ch - Math.min(sobra, 0.2), o = fotos[i];
      if (o) {
        poner(o, x, arriba - hf / 2, [-0.025, 0.02, 0.016, -0.022][i % 4], 0.35 + i * 0.32, { boton: !!f.url });
        if (f.url) enlazar(o, { texto: f.pie || f.alt, url: f.url });
      }
      tinta(texto(f, k, x, arriba - hf - aire).trazos, 0.4);
    });
    return r;
  }

  /* ---- proyecto ---- */
  const lista = e.fotos || [];
  const texturas = await Promise.all(lista.map((f) => cargarFoto(recurso('fotos/' + f.archivo))));
  const hayNotas = !!(e.enlaces || []).length;
  const pegar = (x0, y0, w, h) => {
    if (lista.length) {
      const hu = HUECOS[w > h * 1.05 ? 'ancho' : 'alto'][Math.min(4, lista.length)];
      lista.slice(0, 4).forEach((f, i) => {
        if (!texturas[i]) return;
        const [cx, cy, fw, fh, giro] = hu[i], o = foto(f, texturas[i], w * fw, h * fh, i + indice);
        poner(o, x0 + w * (0.5 + cx), y0 + h * (0.5 + cy), giro, 0.35 + i * 0.32, { alza: (lista.length === 3 ? [0, 2, 1][i] : i) * 0.088, boton: !!f.url });
        if (f.url) enlazar(o, { texto: f.pie || f.alt, url: f.url });
      });
    }
  };
  /* dibujos a rotulador y, si la hay, la placa electrónica en el centro */
  const garabatos = async (x0, y0, w, h) => {
    const fila = w > h * 1.05, ds = e.dibujos || [];
    const sitios = e.placa
      ? (fila ? [[0.12, 0.66, 0.6], [0.9, 0.3, 0.5]] : [[0.24, 0.84, 0.34], [0.9, 0.1, 0.25]])
      : (fila ? [[0.17, 0.5, 0.9], [0.5, 0.5, 0.9], [0.83, 0.5, 0.9]] : [[0.3, 0.8, 0.42], [0.7, 0.5, 0.42], [0.3, 0.18, 0.42]]);
    if (e.placa) {
      const o = crearPlaca(e.placa), [cw, ch] = o.userData.caja, k = Math.min((w * (fila ? 0.6 : 0.98)) / cw, (h * (fila ? 0.98 : 0.66)) / ch);
      o.scale.setScalar(k); o.userData.caja = [cw * k, ch * k];
      poner(o, x0 + w * (fila ? 0.5 : 0.5), y0 + h * (fila ? 0.5 : 0.45), -0.05, 0.5);
    }
    for (const [i, d] of ds.slice(0, sitios.length).entries()) {
      const [cx, cy, s] = sitios[i];
      tinta(dibujar(await dibujo(d), x0 + w * cx, y0 + h * cy, s * h, ['negro', 'verde', 'rojo'][i % 3], vertical ? 0.018 : 0.026), 0.75, 0.7 + i * 0.7);
    }
  };

  if (vertical) {
    const hn = hayNotas ? nh + 0.06 : 0, minFoto = 1.75;
    const k = ajusta((q) => lineas(0, cabecera(0, A.y1, A.w, q, false) - minFoto, A.w, q, false), A.y0 + hn);
    const y1 = cabecera(A.x0, A.y1, A.w, k);
    const alto = lineas(0, 0, A.w, k, false);                       // lo que ocupan las líneas (negativo)
    const hf = Math.min(y1 - (A.y0 + hn) + alto - 0.1, 2.75);
    if (e.dibujos || e.placa) { const c = r.reloj; await garabatos(A.x0, y1 - hf, A.w, hf); r.reloj = c; } else pegar(A.x0, y1 - hf + 0.05, A.w, hf - 0.07);
    const yl = lineas(A.x0, y1 - hf - 0.12, A.w, k);
    if (hayNotas) notas(A.x1 - 0.04, A.y0 + nh * 0.45, 0.12, true);
    if (e.aviso) avisar(yl);
  } else {
    const izq = indice % 2 === 0, wf = A.w * (lista.length === 1 ? 0.46 : 0.48), wt = A.w - wf - 0.4;
    const xf = izq ? A.x0 : A.x1 - wf, xt = izq ? A.x1 - wt : A.x0, hn = hayNotas ? nh + 0.1 : 0;
    const k = ajusta((q) => lineas(0, cabecera(0, A.y1, wt, q, false), wt, q, false), A.y0 + hn - 0.1);
    const c0 = r.reloj;
    const y1 = cabecera(xt, A.y1, wt, k);
    const yl = lineas(xt, y1, wt, k);
    const c1 = r.reloj; r.reloj = c0;
    if (e.dibujos || e.placa) await garabatos(xf, A.y0 + 0.05, wf, A.h - 0.05); else pegar(xf, A.y0 + 0.02, wf, A.h);
    r.reloj = Math.max(c1, r.reloj);
    if (hayNotas) notas(xt + 0.05, Math.max(A.y0 + nh * 0.52, Math.min(yl - nh * 0.62, A.y0 + nh)), 0.2);
    if (e.aviso) avisar(yl, xt);
  }
  return r;

  function avisar(y, x = A.x0) {
    const t = escribir(e.aviso, { x: x + 0.1, y: Math.min(y - 0.05, A.y0 + L.sub * 2.1), tam: L.sub * 1.15, color: e.color, grosor: 1.25 });
    const yy = Math.min(y - 0.05, A.y0 + L.sub * 2.1) - t.h * 0.55;
    tinta([...t.trazos, ...flecha(x + 0.2 + t.w, yy, x + 0.75 + t.w, yy - 0.55, 0.3, e.color, grosor(L.sub) * 1.4)], 0.6);
  }
}
