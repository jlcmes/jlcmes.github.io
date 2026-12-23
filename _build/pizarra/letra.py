# -*- coding: utf-8 -*-
"""Convierte una fuente manuscrita en trazos de rotulador.

La pizarra 3D no usa la fuente: usa el recorrido del rotulador (la línea central
de cada letra), para poder escribirla trazo a trazo. Solo hay que volver a
ejecutar esto si quieres cambiar de letra:

    pip install fonttools brotli pillow scikit-image numpy
    python3 _build/pizarra/letra.py ruta/a/fuente.ttf pizarra/letra.json
"""
import json
import math
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont
from skimage.measure import label
from skimage.morphology import skeletonize

ALTURA_X = 400    # todas las letras se igualan a esta altura de la «x»: así no hay que retocar tamaños
EM = 420          # tamaño al que se dibuja cada letra para seguir su línea central
CARACTERES = (
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"
    "ÁÉÍÓÚÜÑÇáéíóúüñçàèòÀÈÊÂÎÔÛâêîôûëïùœ«»’….,:;!¡?¿()[]{}<>/\\|-–_+*=#@&%'\"·ºª€"
)


def vecinos(p, pix):
    y, x = p
    return [(y + a, x + b) for a in (-1, 0, 1) for b in (-1, 0, 1)
            if (a or b) and (y + a, x + b) in pix]


def grafo(sk):
    """Devuelve (nodos, aristas): cada arista es (nodo_a, nodo_b, [puntos])."""
    pix = set(map(tuple, np.argwhere(sk)))
    # quita esquinas redundantes para que los cruces sean limpios
    grado = {p: len(vecinos(p, pix)) for p in pix}
    cruces = {p for p in pix if grado[p] > 2}
    nodo_de, nodos = {}, []
    for p in cruces:                       # agrupa píxeles de cruce contiguos
        if p in nodo_de:
            continue
        pila, grupo = [p], []
        nodo_de[p] = len(nodos)
        while pila:
            q = pila.pop()
            grupo.append(q)
            for v in vecinos(q, pix):
                if v in cruces and v not in nodo_de:
                    nodo_de[v] = len(nodos)
                    pila.append(v)
        nodos.append(tuple(np.mean(grupo, axis=0)))
    for p in pix:
        if grado[p] <= 1:
            nodo_de[p] = len(nodos)
            nodos.append(p)
    aristas, visto = [], set()
    for p in list(nodo_de):
        for v in vecinos(p, pix):
            if v in nodo_de:
                if nodo_de[v] != nodo_de[p] and (v, p) not in visto and (p, v) not in visto:
                    visto.add((p, v))
                    aristas.append((nodo_de[p], nodo_de[v], [nodos[nodo_de[p]], nodos[nodo_de[v]]]))
                continue
            if (p, v) in visto:
                continue
            camino, ant, act = [nodos[nodo_de[p]]], p, v
            visto.add((p, v))
            while True:
                camino.append(act)
                if act in nodo_de:
                    break
                sig = [q for q in vecinos(act, pix) if q != ant and q not in vecinos(ant, pix)] or \
                      [q for q in vecinos(act, pix) if q != ant]
                fin = [q for q in vecinos(act, pix) if q in nodo_de and q != ant and nodo_de[q] != nodo_de.get(ant, -1)]
                if fin:
                    visto.add((fin[0], act))
                    camino.append(nodos[nodo_de[fin[0]]])
                    act = fin[0]
                    break
                if not sig or len(camino) > 5000:
                    break
                ant, act = act, sig[0]
            if act in nodo_de:
                aristas.append((nodo_de[p], nodo_de[act], camino))
    usados = {tuple(map(int, q)) for a in aristas for q in a[2]}
    # curvas cerradas sin ningún nodo (la «o»)
    resto = {p for p in pix if p not in nodo_de and p not in usados and
             not any(v in usados for v in vecinos(p, pix))}
    while resto:
        ini = min(resto)
        camino, act, ant = [ini], ini, None
        resto.discard(ini)
        while True:
            sig = [q for q in vecinos(act, pix) if q in resto]
            if not sig:
                break
            if ant:
                d = (act[0] - ant[0], act[1] - ant[1])
                sig.sort(key=lambda q: -((q[0] - act[0]) * d[0] + (q[1] - act[1]) * d[1]))
            ant, act = act, sig[0]
            for q in sig:
                resto.discard(q)
            camino.append(act)
        if len(camino) > 6:
            camino.append(ini)
            nodos.append(ini)
            aristas.append((len(nodos) - 1, len(nodos) - 1, camino))
    return nodos, aristas


def largo(c):
    return sum(math.dist(a, b) for a, b in zip(c, c[1:]))


def rumbo(c, n=16):
    """Dirección de salida de un camino desde su primer punto."""
    q = c[min(n, len(c) - 1)]
    d = (q[0] - c[0][0], q[1] - c[0][1])
    m = math.hypot(*d) or 1
    return d[0] / m, d[1] / m


def trazos(sk, radio):
    nodos, ar = grafo(sk)
    grado = {}
    for a, b, _ in ar:
        grado[a] = grado.get(a, 0) + 1
        grado[b] = grado.get(b, 0) + 1
    # poda: pelitos que salen de un cruce y no llegan a ninguna parte
    ar = [x for x in ar if not (largo(x[2]) < radio * 1.25 and
                                (grado[x[0]] == 1) != (grado[x[1]] == 1))]
    # une las aristas que siguen rectas al pasar por un cruce
    ext = {}
    for i, (a, b, c) in enumerate(ar):
        ext.setdefault(a, []).append((i, 0))
        ext.setdefault(b, []).append((i, 1))
    pareja = {}
    for n, es in ext.items():
        pares = []
        for i in range(len(es)):
            for j in range(i + 1, len(es)):
                ca = ar[es[i][0]][2] if es[i][1] == 0 else ar[es[i][0]][2][::-1]
                cb = ar[es[j][0]][2] if es[j][1] == 0 else ar[es[j][0]][2][::-1]
                ra, rb = rumbo(ca), rumbo(cb)
                pares.append((ra[0] * rb[0] + ra[1] * rb[1], es[i], es[j]))
        pares.sort()
        limite = 1.1 if len(es) == 2 else -0.35
        for s, x, y in pares:
            if s < limite and x not in pareja and y not in pareja and x != y:
                pareja[x], pareja[y] = y, x
    hecho, out = set(), []
    orden = [(i, k) for i in range(len(ar)) for k in (0, 1)]
    for libre in (True, False):
        for i, k in orden:
            if i in hecho or (libre and (i, k) in pareja):
                continue
            camino, act, lado = [], i, k
            while act not in hecho:
                hecho.add(act)
                c = ar[act][2] if lado == 0 else ar[act][2][::-1]
                camino += c if not camino else c[1:]
                sig = pareja.get((act, 1 - lado))
                if not sig:
                    break
                act, lado = sig
            out.append(camino)
    return out


def suaviza(c, s=5.0):
    p = np.array(c, float)
    cerrado = len(p) > 8 and np.hypot(*(p[0] - p[-1])) < 2
    if len(p) < 5:
        return p
    r = int(3 * s)
    k = np.exp(-np.arange(-r, r + 1) ** 2 / (2 * s * s))
    k /= k.sum()
    if cerrado:
        q = np.vstack([p[-r - 1:-1], p, p[1:r + 1]])
    else:                                   # refleja los extremos para no encogerlos
        q = np.vstack([2 * p[0] - p[1:r + 1][::-1] if len(p) > r else np.repeat(p[:1], r, 0), p,
                       2 * p[-1] - p[-r - 1:-1][::-1] if len(p) > r else np.repeat(p[-1:], r, 0)])
    return np.stack([np.convolve(q[:, i], k, "valid") for i in (0, 1)], 1)


def simplifica(p, tol):
    if len(p) < 3:
        return p
    a, b = p[0], p[-1]
    d = b - a
    n = np.hypot(*d)
    dist = np.abs(d[0] * (p[:, 1] - a[1]) - d[1] * (p[:, 0] - a[0])) / n if n > 1e-6 else np.hypot(*(p - a).T)
    i = int(dist.argmax())
    if dist[i] < tol:
        return np.stack([a, b])
    return np.vstack([simplifica(p[:i + 1], tol)[:-1], simplifica(p[i:], tol)])


def letra(ch, fuente):
    W = H = EM * 2
    im = Image.new("L", (W, H), 0)
    x0, y0 = EM // 2, int(EM * 1.35)
    ImageDraw.Draw(im).text((x0, y0), ch, font=fuente, fill=255, anchor="ls")
    m = np.array(im) > 127
    if not m.any():
        return []
    sk = skeletonize(m)
    radio = m.sum() / max(sk.sum(), 1) / 2
    res = []
    for c in trazos(sk, radio):
        p = suaviza(c)
        p = np.stack([(p[:, 1] - x0) / EM, (y0 - p[:, 0]) / EM], 1)
        if len(p) > 1 and (abs(p[0, 0] - p[-1, 0]) * 1.3 > abs(p[0, 1] - p[-1, 1])):
            if p[0, 0] > p[-1, 0]:
                p = p[::-1]                # los horizontales, de izquierda a derecha
        elif p[0, 1] < p[-1, 1]:
            p = p[::-1]                    # los verticales, de arriba abajo
        p = simplifica(p, 0.0035)
        res.append(p)
    # los puntos muy redondos no tienen línea central: se marcan en su centro
    puntos, manchas = [], label(m)
    for n in range(1, manchas.max() + 1):
        ys, xs = np.nonzero(manchas == n)
        a, b, c, d = [(v - x0) / EM for v in (xs.min(), xs.max())] + [(y0 - v) / EM for v in (ys.max(), ys.min())]
        if len(ys) > 30 and not any(((p[:, 0] >= a) & (p[:, 0] <= b) & (p[:, 1] >= c) & (p[:, 1] <= d)).any() for p in res):
            puntos.append(np.array([[(a + b) / 2, (c + d) / 2]]))
    # primero los trazos largos de izquierda a derecha; tildes y puntos al final
    cuerpo = max((largo(p) for p in res), default=0)
    res.sort(key=lambda p: (largo(p) < cuerpo * 0.22, round(p[:, 0].min(), 1), -p[0, 1]))
    return [[int(round(v * 1000)) for q in p for v in q] for p in res + puntos]


def main():
    ttf, salida = sys.argv[1], sys.argv[2]
    fuente = ImageFont.truetype(ttf, EM)
    letras = {" ": {"a": round(fuente.getlength(" ") / EM * 1000), "t": []}}
    for ch in CARACTERES:
        t = letra(ch, fuente)
        if t:
            letras[ch] = {"a": round(fuente.getlength(ch) / EM * 1000), "t": t}
    if "1" in letras and len(letras["1"]["t"]) == 1:      # el uno, con su rabito, para que no parezca una ele
        uno = letras["1"]
        q = uno["t"][0]
        if min(q[::2]) > q[0] - 150:
            uno["t"][0] = [q[0] - 165, q[1] - 170] + q
            uno["t"] = [[v + (80 if i % 2 == 0 else 0) for i, v in enumerate(uno["t"][0])]]
            uno["a"] += 80
    ys = [v for q in letras["x"]["t"] for v in q[1::2]]
    k = ALTURA_X / (max(ys) - min(ys))
    letras = {c: {"a": round(g["a"] * k), "t": [[round(v * k) for v in q] for q in g["t"]]} for c, g in letras.items()}
    with open(salida, "w", encoding="utf-8") as fh:
        json.dump(letras, fh, ensure_ascii=False, separators=(",", ":"))
    print(len(letras), "letras ->", salida)


if __name__ == "__main__":
    main()
