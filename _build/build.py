# -*- coding: utf-8 -*-
"""Genera la portada en 3D (index.html, en/, fr/), la web clásica (clasica.html), el CV (cv.html y PDF)
y las páginas sueltas desde contenido.py. Los textos de la 3D están en pizarra/contenido.js.

Uso:
    python3 _build/build.py          # HTML
    python3 _build/build.py --pdf    # HTML + PDF del CV (necesita Google Chrome o Chromium)
"""
import html
import json
import os
import shutil
import subprocess
import sys

sys.path.insert(0, os.path.dirname(__file__))
from contenido import *  # noqa: E402,F401,F403

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def e(s):
    return html.escape(s, quote=True)


def t(clave, lang):
    return T[clave][lang]


def loc(valor, lang):
    return valor[lang] if isinstance(valor, dict) else valor


def prefijo(lang):
    """Ruta relativa a la raíz desde la página de cada idioma."""
    return "" if lang == "es" else "../"


def ruta(lang, pagina="index.html"):
    return pagina if lang == "es" else f"{lang}/{pagina}"


def pdf_nombre(lang):
    return f"CV_Jose_Luis_Cebrian_Marquez_{lang.upper()}.pdf"


# Iconos de los proyectos (24x24, trazo con currentColor)
ICONOS_PROYECTO = {
    # hoja de respuestas con burbujas, una marcada
    "burbujas": '<rect x="5" y="2.5" width="14" height="19" rx="2"/><circle cx="9" cy="7.5" r="1.4"/><circle cx="12.5" cy="7.5" r="1.4" fill="currentColor"/><circle cx="16" cy="7.5" r="1.4"/><circle cx="9" cy="12" r="1.4" fill="currentColor"/><circle cx="12.5" cy="12" r="1.4"/><circle cx="16" cy="12" r="1.4"/><path d="M8.5 17.2l1.8 1.8 3.4-3.6"/>',
    # documento con una línea tachada (dato oculto) y un antifaz
    "anonimizador": '<path d="M6 2.5h8l4 4V13"/><path d="M6 2.5v19h4"/><path d="M14 2.5v4h4"/><path d="M9 8.5h5"/><rect x="9" y="11" width="6" height="2" rx=".5" fill="currentColor"/><path d="M12 18.2c0-1.5 1.2-2.2 2.6-2.2.8 0 1.4.4 1.9.4s1.1-.4 1.9-.4c1.4 0 2.6.7 2.6 2.2 0 1.6-1.2 2.8-2.6 2.8-.9 0-1.4-.8-1.9-.8s-1 .8-1.9.8c-1.4 0-2.6-1.2-2.6-2.8z"/>',
    # libro abierto
    "guia": '<path d="M12 6.5c-1.8-1.6-4.6-2.2-8-2v13c3.4-.2 6.2.4 8 2 1.8-1.6 4.6-2.2 8-2v-13c-3.4-.2-6.2.4-8 2z"/><path d="M12 6.5v13"/><path d="M6.5 9h3M6.5 12h3M14.5 9h3M14.5 12h3"/>',
    # mando de juego
    "juego": '<path d="M7 7.5h10a4.5 4.5 0 0 1 4.4 5.4l-.8 4a2.4 2.4 0 0 1-4.1 1.2L14.3 16H9.7l-2.2 2.1a2.4 2.4 0 0 1-4.1-1.2l-.8-4A4.5 4.5 0 0 1 7 7.5z"/><path d="M7.5 10.5v3M6 12h3"/><circle cx="15.5" cy="11" r=".9" fill="currentColor"/><circle cx="17.5" cy="13" r=".9" fill="currentColor"/>',
    # pantalla con llave inglesa
    "reparar": '<rect x="2.5" y="4" width="19" height="12.5" rx="1.5"/><path d="M8.5 20.5h7M12 16.5v4"/><path d="M14.6 7.4a2.5 2.5 0 0 0-3.2 3.2l-3 3 1 1 3-3a2.5 2.5 0 0 0 3.2-3.2l-1.4 1.4-1.1-.3-.3-1.1z"/>',
    # dos bocadillos: A y Ñ
    "traducir": '<path d="M3 4.5h9.5a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H8l-3 2.5v-2.5H3a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1z"/><path d="M5.6 10.5l1.6-4 1.6 4M6.2 9.2h2"/><path d="M16 9.5h5a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-2v2.5l-3-2.5h-4.5a1 1 0 0 1-1-1v-1.5"/><path d="M15.5 16v-4l3 4v-4"/><path d="M15.4 10.9h3.2"/>',
    # ojo dentro de un escudo
    "ojo": '<path d="M12 2.5l8 3v6c0 4.7-3.4 8.6-8 10-4.6-1.4-8-5.3-8-10v-6z"/><path d="M7 11.5s1.8-3 5-3 5 3 5 3-1.8 3-5 3-5-3-5-3z"/><circle cx="12" cy="11.5" r="1.3" fill="currentColor"/>',
    # birrete
    "birrete": '<path d="M2 9l10-4.5L22 9l-10 4.5z"/><path d="M6 11v4.5c0 1.4 2.7 3 6 3s6-1.6 6-3V11"/><path d="M22 9v5"/>',
    # pizarra con fórmula
    "pizarra": '<rect x="3" y="3.5" width="18" height="12" rx="1"/><path d="M8 20.5l2-5M16 20.5l-2-5"/><path d="M6.5 8l2 2.5M8.5 8l-2 2.5M11 9.2h2.5M15 7.5v4M13.5 9.5h3"/>',
    # globo terráqueo
    "globo": '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.5 2.5 3.8 5.5 3.8 9S14.5 18.5 12 21c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3z"/>',
    # código < />
    "codigo": '<rect x="2.5" y="4" width="19" height="16" rx="2"/><path d="M2.5 8h19"/><path d="M9.5 11.5L7 14l2.5 2.5M14.5 11.5L17 14l-2.5 2.5M12.8 11l-1.6 6"/>',
    # servidor / red
    "red": '<rect x="4" y="3" width="16" height="6" rx="1.2"/><rect x="4" y="11" width="16" height="6" rx="1.2"/><circle cx="7.5" cy="6" r=".8" fill="currentColor"/><circle cx="7.5" cy="14" r=".8" fill="currentColor"/><path d="M12 17v4M8 21h8"/>',
    # paleta de diseño
    "diseno": '<path d="M12 3a9 9 0 1 0 0 18c1.2 0 1.8-.8 1.8-1.7 0-1.2-1-1.6-1-2.6 0-.9.7-1.5 1.6-1.5h2.2A4.4 4.4 0 0 0 21 10.8C21 6.5 17 3 12 3z"/><circle cx="7.5" cy="11" r="1" fill="currentColor"/><circle cx="10" cy="7.3" r="1" fill="currentColor"/><circle cx="14.5" cy="7.3" r="1" fill="currentColor"/>',
    # microcontrolador
    "chip": '<rect x="6" y="6" width="12" height="12" rx="1.5"/><rect x="9.5" y="9.5" width="5" height="5" rx=".5" fill="currentColor"/><path d="M9 2.5V6M12 2.5V6M15 2.5V6M9 18v3.5M12 18v3.5M15 18v3.5M2.5 9H6M2.5 12H6M2.5 15H6M18 9h3.5M18 12h3.5M18 15h3.5"/>',
    # cabeza de robot
    "robot": '<rect x="4.5" y="7" width="15" height="11" rx="2.5"/><path d="M12 7V4"/><circle cx="12" cy="3.2" r="1"/><circle cx="9" cy="12" r="1.5" fill="currentColor"/><circle cx="15" cy="12" r="1.5" fill="currentColor"/><path d="M9.5 15.5h5"/><path d="M4.5 11H2.5v3h2M19.5 11h2v3h-2"/>',
}


def icono_proyecto(nombre):
    return ('<span class="icono" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" '
            'stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' + ICONOS_PROYECTO[nombre] + '</svg></span>')


ICONOS = {
    "github": '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38v-1.33c-2.23.48-2.7-1.07-2.7-1.07-.36-.92-.89-1.17-.89-1.17-.73-.5.06-.49.06-.49.81.06 1.23.83 1.23.83.72 1.23 1.88.87 2.34.67.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48v2.2c0 .21.15.46.55.38A8 8 0 0 0 16 8c0-4.42-3.58-8-8-8Z"/></svg>',
    "linkedin": '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M0 1.15C0 .52.52 0 1.18 0h13.64C15.48 0 16 .52 16 1.15v13.7c0 .63-.52 1.15-1.18 1.15H1.18C.52 16 0 15.48 0 14.85V1.15Zm4.94 12.24V6.17H2.54v7.22h2.4ZM3.74 5.18c.84 0 1.36-.55 1.36-1.25-.02-.71-.52-1.25-1.34-1.25-.82 0-1.36.54-1.36 1.25 0 .7.52 1.25 1.32 1.25h.02Zm4.9 8.21V9.36c0-.22.02-.43.08-.58.17-.43.57-.88 1.24-.88.87 0 1.22.66 1.22 1.64v3.85h2.4V9.25c0-2.22-1.18-3.25-2.76-3.25-1.27 0-1.84.7-2.16 1.2v.02h-.01l.01-.02V6.17h-2.4c.03.68 0 7.22 0 7.22h2.4Z"/></svg>',
    "youtube": '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M15.67 4.15a2 2 0 0 0-1.41-1.42C13.02 2.4 8 2.4 8 2.4s-5.02 0-6.26.33A2 2 0 0 0 .33 4.15 21 21 0 0 0 0 8a21 21 0 0 0 .33 3.85 2 2 0 0 0 1.41 1.42c1.24.33 6.26.33 6.26.33s5.02 0 6.26-.33a2 2 0 0 0 1.41-1.42A21 21 0 0 0 16 8a21 21 0 0 0-.33-3.85ZM6.4 10.4V5.6L10.56 8 6.4 10.4Z"/></svg>',
    "mail": '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M1.5 3h13A1.5 1.5 0 0 1 16 4.5v7a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 0 11.5v-7A1.5 1.5 0 0 1 1.5 3Zm.2 1.4v.24L8 8.6l6.3-3.96V4.4H1.7Zm12.6 1.88L8.37 10a.7.7 0 0 1-.74 0L1.7 6.28v5.32h12.6V6.28Z"/></svg>',
    "cv": '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M3.5 0h6.3L14 4.2V14.5A1.5 1.5 0 0 1 12.5 16h-9A1.5 1.5 0 0 1 2 14.5v-13A1.5 1.5 0 0 1 3.5 0Zm5.8 1.4H3.5a.1.1 0 0 0-.1.1v13c0 .06.04.1.1.1h9a.1.1 0 0 0 .1-.1V4.7H9.3V1.4Zm-4 7.1h5.4v1.3H5.3V8.5Zm0 2.6h5.4v1.3H5.3v-1.3Zm0-5.2h2.6v1.3H5.3V5.9Z"/></svg>',
    "atras": '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M7.2 2.6 8.3 3.7 4.8 7.2H14v1.6H4.8l3.5 3.5-1.1 1.1L1.8 8l5.4-5.4Z"/></svg>',
    "descargar": '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M7.2 1h1.6v7.4l2.6-2.6 1.1 1.1L8 11.4 3.5 6.9l1.1-1.1 2.6 2.6V1ZM2 13.4h12V15H2v-1.6Z"/></svg>',
    "flecha": '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M5 3h8v8h-1.6V5.73l-7.2 7.2-1.13-1.13 7.2-7.2H5V3Z"/></svg>',
}


def selector_idioma(lang, pagina):
    items = []
    for l in IDIOMAS:
        href = prefijo(lang) + ruta(l, pagina)
        actual = ' aria-current="true"' if l == lang else ""
        items.append(f'<a href="{href}" hreflang="{l}" lang="{l}"{actual} title="{NOMBRE_IDIOMA[l]}">{l.upper()}</a>')
    return '<nav class="idiomas" aria-label="Idioma / Language / Langue">' + "".join(items) + "</nav>"


def cabecera_html(lang, pagina, titulo, descripcion):
    p = prefijo(lang)
    def absoluta(l):
        return f"{WEB}/{ruta(l, pagina)}".replace("index.html", "")
    alternos = "\n".join(f'  <link rel="alternate" hreflang="{l}" href="{absoluta(l)}">' for l in IDIOMAS)
    alternos += f'\n  <link rel="alternate" hreflang="x-default" href="{absoluta("es")}">'
    canonical = absoluta(lang)
    return f"""<!DOCTYPE html>
<html lang="{lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{e(titulo)}</title>
  <meta name="description" content="{e(descripcion)}">
  <meta name="author" content="{e(NOMBRE)}">
  <link rel="canonical" href="{canonical}">
{alternos}
  <meta property="og:type" content="website">
  <meta property="og:title" content="{e(titulo)}">
  <meta property="og:description" content="{e(descripcion)}">
  <meta property="og:url" content="{canonical}">
  <meta name="theme-color" content="#f6f3ee">
  <link rel="icon" href="{p}assets/favicon.svg" type="image/svg+xml">
  <link rel="preload" href="{p}assets/fonts/Roboto-latin.woff2" as="font" type="font/woff2" crossorigin>
  <style>@view-transition {{ navigation: auto; }}</style>
  <link rel="stylesheet" href="{p}assets/site.css">
</head>
"""


def enlaces_contacto(clase=""):
    return f"""<ul class="contacto {clase}">
      <li><a href="mailto:{EMAIL}">{ICONOS['mail']}<span>{EMAIL}</span></a></li>
      <li><a href="{LINKEDIN}" rel="me">{ICONOS['linkedin']}<span>linkedin.com/in/jlcmes</span></a></li>
      <li><a href="{GITHUB}" rel="me">{ICONOS['github']}<span>github.com/jlcmes</span></a></li>
      <li><a href="{YOUTUBE}" rel="me">{ICONOS['youtube']}<span>youtube.com/@jlcmes</span></a></li>
    </ul>"""


def barra(lang, pagina, volver=None):
    """Cabecera común a todas las páginas. volver: ruta (relativa a la raíz) de la flecha de volver."""
    p = prefijo(lang)
    inicio = p + ruta(lang)
    ancla = "" if pagina in ("index.html", "clasica.html") else inicio
    contacto = inicio + "#contacto" if pagina == "juego.html" else "#contacto"  # el juego no tiene pie
    flecha = ""
    if volver:
        # si se vuelve a la portada y se venía de ella (o de la clásica), se vuelve justo al mismo sitio
        atras = ""
        if "index.html" in volver:
            atras = (' onclick="const r=document.referrer.split(/[?#]/)[0];if(r.startsWith(location.origin)'
                     '&amp;&amp;/(\\/|index\\.html|clasica\\.html)$/.test(r)){history.back();return false}"')
        flecha = (f'<a class="volver" href="{p}{volver}"{atras} aria-label="{e(t("btn_volver", lang))}" '
                  f'title="{e(t("btn_volver", lang))}">{ICONOS["atras"]}</a>')
    # la otra versión de la web: desde la 3D, la clásica; desde las demás páginas, la 3D
    if pagina == "index.html":
        otra = f"""      <a class="siempre otra" href="{p}{ruta(lang, 'clasica.html')}" title="{t('btn_clasica', lang)}">2D</a>\n"""
    else:
        otra = f"""      <a class="siempre otra" href="{inicio}" title="{e(t('btn_pizarra', lang))}">3D</a>\n"""
    return f"""<header class="barra no-imprimir">
  <div class="envoltorio barra-in">
    <a class="marca" href="{inicio}">jlcmes</a>
    <nav class="menu" aria-label="Menú">
      <a href="{ancla}#proyectos">{t('nav_proyectos', lang)}</a>
      <a href="{ancla}#trayectoria">{t('nav_trayectoria', lang)}</a>
{otra}      <a class="siempre" href="{p}{ruta(lang, 'cv.html')}">{t('nav_cv', lang)}</a>
      <a href="{contacto}">{t('nav_contacto', lang)}</a>
    </nav>
    {selector_idioma(lang, pagina if pagina in ("index.html", "clasica.html", "cv.html", "juego.html") else "index.html")}
    {flecha}
  </div>
</header>
"""


def pie(lang):
    """Pie de contacto común a todas las páginas."""
    p = prefijo(lang)
    return f"""<footer id="contacto" class="pie no-imprimir">
  <div class="envoltorio">
    <h2>{t('h_contacto', lang)}</h2>
    <p>{e(t('contacto_txt', lang))}</p>
    {enlaces_contacto()}
    <p class="nota">© 2026 {e(NOMBRE)} · {e(t('pie', lang))} · <a href="{p}avisolegal.html">{t('aviso_legal', lang)}</a></p>
  </div>
</footer>
"""


def botonera(lang):
    p = prefijo(lang)
    items = [
        ("cv", p + ruta(lang, "cv.html"), t("nav_cv", lang)),
        ("linkedin", LINKEDIN, "LinkedIn"),
        ("mail", f"mailto:{EMAIL}", EMAIL),
        ("github", GITHUB, "GitHub"),
        ("youtube", YOUTUBE, "YouTube"),
    ]
    enl = ""
    for i, u, n in items:
        rel = ' rel="me"' if u.startswith("http") else ""
        if i == "cv":
            enl += f'<a class="con-texto" href="{u}">{ICONOS[i]}<span>{e(n)}</span></a>'
        else:
            enl += f'<a href="{u}" aria-label="{e(n)}" title="{e(n)}"{rel}>{ICONOS[i]}</a>'
    return f'<nav class="botonera" aria-label="{e(t("nav_contacto", lang))}">{enl}</nav>'


def a_mano(texto, tam=34, grosor=2.3):
    """Texto escrito con los mismos trazos de rotulador que la pizarra 3D, en SVG."""
    letras = json.load(open(os.path.join(RAIZ, "pizarra", "letra.json"), encoding="utf-8"))
    x, trazos = 3.0, []
    for c in texto:
        g = letras.get(c, letras[" "])
        for tr in g["t"]:
            pts = [f"{x + tr[i] * tam / 1000:.1f} {tam * .86 - tr[i + 1] * tam / 1000:.1f}" for i in range(0, len(tr), 2)]
            trazos.append("M" + "L".join(pts))
        x += g["a"] * tam / 1000
    ancho, alto = x + 3, tam * 1.16
    caminos = "".join(f'<path pathLength="1" style="--i:{i}" d="{d}"/>' for i, d in enumerate(trazos))
    return (f'<svg viewBox="0 0 {ancho:.0f} {alto:.0f}" width="{ancho:.0f}" height="{alto:.0f}" aria-hidden="true" fill="none" '
            f'stroke="currentColor" stroke-width="{grosor}" stroke-linecap="round" stroke-linejoin="round">{caminos}</svg>')


def boton_pizarra(lang):
    """Botón de la web clásica que lleva a la clase en 3D."""
    texto, que = t("btn_pizarra", lang), t("btn_pizarra_que", lang)
    return (f'<p class="a-pizarra"><a href="{prefijo(lang)}{ruta(lang)}" aria-label="{e(texto)}: {e(que)}">{a_mano(texto)}</a>'
            f'<span>{e(que)}</span></p>')


# ------------------------------------------------------------------ portada: la clase en 3D
def pagina_3d(lang):
    """Solo el armazón: el contenido lo escribe pizarra/js/principal.js con lo que hay en pizarra/contenido.js."""
    p = prefijo(lang)
    cab = cabecera_html(lang, "index.html", t("titulo_web", lang), t("descripcion", lang))
    cab = cab.replace(f'<html lang="{lang}">', f'<html lang="{lang}" class="cargando">')
    cab = cab.replace("</head>", f"""  <link rel="preload" href="{p}pizarra/letra.json" as="fetch" crossorigin>
  <link rel="modulepreload" href="{p}pizarra/js/three.min.js">
  <link rel="stylesheet" href="{p}pizarra/estilo.css" blocking="render">
  <noscript><meta http-equiv="refresh" content="0; url=clasica.html"></noscript>
</head>""")
    return cab + f"""<body class="clase-3d">
<a class="saltar" href="clasica.html">{t('btn_clasica', lang)}</a>
{barra(lang, 'index.html')}
<canvas id="escena" aria-hidden="true"></canvas>
<h1 class="oculto">{e(NOMBRE)}. {e(t('rol', lang))}</h1>
<p class="espera" role="status">{e(t('espera_3d', lang))}</p>
<main id="recorrido" data-legal="{p}avisolegal.html" data-legal-texto="{e(t('aviso_legal', lang))}"></main>
<script src="{p}pizarra/js/vigilar.js"></script>
<script type="module" src="{p}pizarra/js/principal.js" onerror="fallo('No se ha podido cargar la pizarra', 'Falta algún archivo de la carpeta pizarra/js')"></script>
</body>
</html>
"""


# ------------------------------------------------------------------ minijuego
def pagina_juego(lang):
    """El armazón del juego. Lo demás está en juego/ (los textos, en juego/ajustes.js) y usa los modelos 3D de pizarra/js."""
    p = prefijo(lang)
    cab = cabecera_html(lang, "juego.html", t("titulo_juego", lang), t("desc_juego", lang))
    cab = cab.replace(f'<html lang="{lang}">', f'<html lang="{lang}" class="cargando" data-estado="espera">')
    cab = cab.replace("initial-scale=1", "initial-scale=1, maximum-scale=1, viewport-fit=cover")
    cab = cab.replace("</head>", f"""  <link rel="modulepreload" href="{p}pizarra/js/three.min.js">
  <link rel="stylesheet" href="{p}juego/estilo.css">
</head>""")
    onda = '<path d="M5 9v6M9.5 6.5c2 3.2 2 7.8 0 11M14 4c3.2 4.8 3.2 11.2 0 16M18.5 2c4.4 6 4.4 14 0 20"/>'
    return cab + f"""<body>
{barra(lang, 'juego.html')}
<canvas id="escena" aria-hidden="true"></canvas>
<div id="mando" aria-hidden="true"></div>
<div id="flechas" aria-hidden="true"></div>
<div id="palanca" aria-hidden="true"><i></i></div>
<div id="dispara" aria-hidden="true"><svg viewBox="0 0 24 24">{onda}</svg></div>
<div id="marcador">
  <div>
    <div class="post"><div id="puntos" role="img"></div><p id="oleada"></p></div>
    <span class="mejora" id="m-rapidez" style="--c:#2f6fd6" hidden><b></b></span><span class="mejora" id="m-potencia" style="--c:#dc3b2e" hidden><b></b></span>
  </div>
  <div class="redondos">
    <button id="sonido" type="button" aria-pressed="true" data-etiqueta="sonido"><svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path class="ondas" d="M15.5 9c1.4 1.8 1.4 4.2 0 6M18.5 6.5c2.8 3.4 2.8 7.6 0 11"/><path class="tacha" d="M16 9.5l5 5M21 9.5l-5 5"/></svg></button>
    <button id="pausa" type="button" data-etiqueta="pausa"><svg viewBox="0 0 24 24"><path d="M9 6v12M15 6v12"/></svg></button>
  </div>
</div>
<main>
  <h1 class="oculto">{e(t('titulo_juego', lang))}</h1>
  <section class="panel" id="portada"><p id="reglas"></p><p id="como"></p><div class="botones"><button class="boton lleno" id="juega" type="button" data-texto="jugar"></button></div></section>
  <section class="panel" id="parado"><div class="botones"><button class="boton lleno" id="sigue" type="button" data-texto="sigue"></button><a class="boton" href="index.html" data-texto="clase"></a></div></section>
  <section class="panel" id="fin"><h2 role="img"></h2><div id="final" role="img"></div><p id="detalle"></p><div class="botones"><button class="boton lleno" id="otra" type="button" data-texto="otra"></button><a class="boton" href="index.html" data-texto="clase"></a></div></section>
</main>
<p class="espera" role="status">{e(t('espera_juego', lang))}</p>
<div class="fallo"><p>{e(t('sin_juego', lang))}</p><p id="aviso"></p><a class="boton" href="clasica.html">{e(t('ir_clasica', lang))}</a></div>
<script>
  /* si algo impide arrancar, se dice; en tu ordenador o con ?revisar, también qué archivo y qué línea */
  function falla(m) {{
    const d = document.documentElement; if (!d.classList.contains('cargando')) return;
    d.classList.replace('cargando', 'sin-juego');
    if (m && (/^(localhost|127[.])/.test(location.hostname) || location.search.includes('revisar'))) document.getElementById('aviso').textContent = m;
  }}
  addEventListener('error', (e) => falla(e.message && `${{e.message}} (${{(e.filename || '').split('/').slice(-2).join('/')}}, línea ${{e.lineno}})`), true);
</script>
<script type="module" src="{p}juego/js/principal.js"></script>
</body>
</html>
"""


# ------------------------------------------------------------------ web
def carrusel(lang):
    p = prefijo(lang)
    n = len(CARRUSEL)
    figs = []
    for i, (arch, pos, pie) in enumerate(CARRUSEL):
        base = f"{p}img/carrusel/{arch}"
        carga = 'fetchpriority="high"' if i == 0 else 'loading="lazy"'
        figs.append(f"""    <figure style="--i:{i};--pos:{pos}">
      <img src="{base}-1600.jpg" srcset="{base}-800.jpg 800w, {base}-1600.jpg 1600w" sizes="100vw" alt="{e(pie[lang])}" {carga}>
    </figure>""")
    return f"""<section class="carrusel" style="--n:{n}" aria-label="Fotos">
{chr(10).join(figs)}
</section>
"""


def pagina_web(lang):
    p = prefijo(lang)
    out = [cabecera_html(lang, "clasica.html", f"{t('titulo_web', lang)} · {t('btn_clasica', lang)}", t("descripcion", lang))]
    out.append(f"""<body>
<a class="saltar" href="#principal">↓</a>
{barra(lang, 'clasica.html')}
<main id="principal">
{carrusel(lang)}
<section id="inicio" class="hero envoltorio">
  <div class="identidad">
    <img class="foto" src="{p}assets/foto.jpg" width="64" height="64" alt="{e(NOMBRE)}">
    <p class="rol">{e(t('rol', lang))}</p>
  </div>
  <h1>{e(NOMBRE)}</h1>
  <p class="entradilla">{e(t('hero', lang))}</p>
  {boton_pizarra(lang)}
  {botonera(lang)}
</section>

<section id="proyectos" class="envoltorio bloque">
  <h2>{t('h_destacados', lang)}</h2>
  <p class="sub">{e(t('sub_destacados', lang))}</p>
  <div class="tarjetas">""")
    for i, pr in enumerate(DESTACADOS, 1):
        etiquetas = "".join(f"<li>{e(x)}</li>" for x in pr["etiquetas"])
        enl = []
        for texto, url in pr["enlaces"]:
            if texto == "codigo":
                enl.append(f'<a href="{url}">{ICONOS["github"]} {t("ver_codigo", lang)}</a>')
            else:
                enl.append(f'<a href="{url}">{e(loc(texto, lang))} {ICONOS["flecha"]}</a>')
        out.append(f"""
    <article class="tarjeta">
      <a class="cabeza-proyecto enlace-proyecto" href="{pr.get('url') or next(u for tx, u in pr['enlaces'] if tx == 'codigo')}">{icono_proyecto(pr['icono'])}<h3>{e(loc(pr['nombre'], lang))}</h3></a>
      <ul class="etiquetas">{etiquetas}</ul>
      <p>{e(pr['texto'][lang])}</p>
      <p class="enlaces">{''.join(enl)}</p>
    </article>""")
    out.append("""
  </div>
</section>
""")
    # anteriores
    out.append(f"""<section id="anteriores" class="envoltorio bloque">
  <h2>{t('h_anteriores', lang)}</h2>
  <p class="sub">{e(t('sub_anteriores', lang))}</p>
  <ul class="lista-anteriores">""")
    for a in ANTERIORES:
        nombre = e(loc(a["nombre"], lang))
        cab = f"{icono_proyecto(a['icono'])}<div><span class=\"anio\">{a['anio']}</span><h3>{nombre}</h3></div>"
        if a["url"]:
            url = a["url"] if a["url"].startswith("http") else p + a["url"]
            cabeza = f'<a class="cabeza-proyecto enlace-proyecto" href="{url}">{cab}</a>'
        else:
            cabeza = f'<div class="cabeza-proyecto">{cab}</div>'
        extra = ""
        if a.get("extra"):
            extra = f'\n      <p class="mas"><a href="{a["extra"][1]}">{e(loc(a["extra"][0], lang))} {ICONOS["flecha"]}</a></p>'
        out.append(f"""
    <li>
      {cabeza}
      <p>{e(a['texto'][lang])}</p>{extra}
    </li>""")
    out.append("""
  </ul>
</section>
""")
    # trayectoria
    out.append(f"""<section id="trayectoria" class="envoltorio bloque">
  <h2>{t('h_trayectoria', lang)}</h2>
  <ol class="linea">""")
    for x in EXPERIENCIA:
        out.append(f"""
    <li>
      <span class="fechas">{e(x['fechas'][lang])}</span>
      <div class="cabeza-proyecto">{icono_proyecto(x['icono'])}<div>
        <h3>{e(x['puesto'][lang])}</h3>
        <p class="donde">{donde(x, lang)}</p>
      </div></div>
    </li>""")
    out.append(f"""
  </ol>
  {botonera(lang)}
</section>
</main>
""")

    out.append(pie(lang) + """</body>
</html>
""")
    return "".join(out)


# ------------------------------------------------------------------ CV
def pagina_cv(lang, para_pdf=False):
    p = prefijo(lang)
    titulo = f"{t('cv_titulo', lang)} · {NOMBRE}"
    out = [cabecera_html(lang, "cv.html", titulo, t("descripcion", lang))]
    clase = "cv pdf" if para_pdf else "cv"
    out.append(f'<body class="{clase}">\n')
    if not para_pdf:
        out.append(barra(lang, "cv.html", volver=ruta(lang)))
        out.append(f"""<p class="envoltorio descarga-cv no-imprimir"><a class="boton" href="{p}archivo/{pdf_nombre(lang)}" download>{ICONOS['descargar']} {t('btn_pdf', lang)}</a></p>
""")
    out.append(f"""<main class="hoja">
  <header class="cv-cabecera">
    <img class="foto-cv" src="{p}assets/foto.jpg" width="96" height="96" alt="">
    <div class="cv-nombre">
      <h1>{e(NOMBRE)}</h1>
      <p class="rol">{e(t('rol', lang))}</p>
    </div>
    <ul class="cv-datos">
      <li>{e(t('ubicacion', lang))}</li>
      <li><a href="mailto:{EMAIL}">{EMAIL}</a></li>
      <li><a href="{LINKEDIN}">linkedin.com/in/jlcmes</a></li>
      <li><a href="{GITHUB}">github.com/jlcmes</a> · <a href="{WEB}">jlcmes.github.io</a></li>
    </ul>
  </header>

  <section>
    <h2>{t('cv_perfil', lang)}</h2>
    <p>{e(PERFIL[lang])}</p>
  </section>

  <section>
    <h2>{t('cv_experiencia', lang)}</h2>""")
    for x in EXPERIENCIA:
        puntos = "".join(f"<li>{e(pt)}</li>" for pt in x["puntos"][lang])
        out.append(f"""
    <article class="entrada">
      <p class="fechas">{e(x['fechas'][lang])}</p>
      <div>
        <h3>{e(x['puesto'][lang])}</h3>
        <p class="donde">{donde(x, lang)}</p>
        <ul>{puntos}</ul>
      </div>
    </article>""")
    out.append(f"""
  </section>

  <section>
    <h2>{t('cv_formacion', lang)}</h2>""")
    for f in FORMACION:
        centro = f'<p class="donde">{e(f["centro"][lang])}</p>' if f["centro"] else ""
        nota = f'<p>{e(f["nota"][lang])}</p>' if f["nota"] else ""
        out.append(f"""
    <article class="entrada">
      <p class="fechas">{e(f['fechas'])}</p>
      <div><h3>{e(f['titulo'][lang])}</h3>{centro}{nota}</div>
    </article>""")
    out.append(f"""
  </section>

  <section>
    <h2>{t('cv_proyectos', lang)}</h2>
    <ul class="cv-proyectos">""")
    for nombre, txt in PROYECTOS_CV[lang]:
        out.append(f"\n      <li><strong>{e(nombre)}</strong>: {e(txt)}</li>")
    out.append(f"""
    </ul>
  </section>

  <div class="dos-col">
  <section>
    <h2>{t('cv_competencias', lang)}</h2>
    <dl class="cv-dl">""")
    for k, v in COMPETENCIAS[lang]:
        out.append(f"<dt>{e(k)}</dt><dd>{e(v)}</dd>")
    out.append(f"""</dl>
  </section>
  <section>
    <h2>{t('cv_idiomas', lang)}</h2>
    <dl class="cv-dl">""")
    for k, v in IDIOMAS_CV[lang]:
        out.append(f"<dt>{e(k)}</dt><dd>{e(v)}</dd>")
    out.append(f"""</dl>
  </section>
  </div>
  <p class="actualizado">{t('cv_actualizado', lang)}</p>
</main>
{"" if para_pdf else pie(lang)}</body>
</html>
""")
    return "".join(out)


def donde(x, lang):
    ent, lug = x["entidad"][lang], x["lugar"][lang]
    return e(ent) if lug in ent else f"{e(ent)} · {e(lug)}"


def escribir(rel, contenido):
    destino = os.path.join(RAIZ, rel)
    os.makedirs(os.path.dirname(destino), exist_ok=True)
    with open(destino, "w", encoding="utf-8") as fh:
        fh.write(contenido)
    print("  ", rel)


def generar_pdf(lang):
    chrome = shutil.which("google-chrome") or shutil.which("chromium") or shutil.which("chromium-browser")
    if not chrome:
        print("No encuentro Chrome/Chromium: no genero los PDF.")
        return
    tmp = os.path.join(RAIZ, f"_cv_pdf_{lang}.html")
    with open(tmp, "w", encoding="utf-8") as fh:
        fh.write(pagina_cv(lang, para_pdf=True).replace('href="assets/', f'href="{RAIZ}/assets/').replace('href="../assets/', f'href="{RAIZ}/assets/').replace('src="assets/', f'src="{RAIZ}/assets/').replace('src="../assets/', f'src="{RAIZ}/assets/'))
    salida = os.path.join(RAIZ, "archivo", pdf_nombre(lang))
    subprocess.run([chrome, "--headless=new", "--no-sandbox", "--disable-gpu", "--no-pdf-header-footer",
                    f"--print-to-pdf={salida}", "file://" + tmp], check=True,
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    os.remove(tmp)
    print("  ", os.path.relpath(salida, RAIZ))


def paginas_sueltas():
    """Páginas en español de _build/paginas/*.html con la cabecera y el pie de la web."""
    import glob, re
    for f in sorted(glob.glob(os.path.join(os.path.dirname(__file__), "paginas", "*.html"))):
        texto = open(f, encoding="utf-8").read()
        meta = dict(re.findall(r"^(\w+): (.+)$", texto.split("-->")[0], re.M))
        cuerpo = texto.split("-->", 1)[1].strip()
        nombre = os.path.basename(f)
        out = cabecera_html("es", nombre, meta["titulo"], meta["descripcion"])
        out += "<body>\n" + barra("es", nombre, volver=meta.get("volver", "index.html#anteriores"))
        out += f"<main id=\"principal\">\n{cuerpo}\n</main>\n" + pie("es") + "</body>\n</html>\n"
        escribir(nombre, out)


def main():
    for lang in IDIOMAS:
        escribir(ruta(lang), pagina_3d(lang))
        escribir(ruta(lang, "clasica.html"), pagina_web(lang))
        escribir(ruta(lang, "cv.html"), pagina_cv(lang))
        escribir(ruta(lang, "juego.html"), pagina_juego(lang))
    paginas_sueltas()
    if "--pdf" in sys.argv:
        for lang in IDIOMAS:
            generar_pdf(lang)


if __name__ == "__main__":
    main()
