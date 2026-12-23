/* Red de seguridad. Si la pizarra no llega a arrancar (por ejemplo, por una coma
   de menos en contenido.js), quien visita la web pasa a la versión clásica. En tu
   ordenador, o añadiendo ?revisar a la dirección, verás qué ha fallado y dónde. */
window.revisando = /^(localhost|127\.|\[::1\])/.test(location.hostname) || location.search === '?revisar';
function fallo(titulo, detalle) {
  const raiz = document.documentElement;
  if (!raiz.classList.contains('cargando')) return;
  if (!window.revisando) { location.replace('clasica.html'); return; }
  const p = document.querySelector('.espera'), b = document.createElement('b'), s = document.createElement('span');
  b.textContent = titulo; s.textContent = detalle;
  p.classList.add('fallo'); p.replaceChildren(b, s);
}
addEventListener('error', (e) => {
  const archivo = (e.filename || '').split('/pizarra/')[1];
  if (!e.message || !archivo) return;                 // fallos ajenos: extensiones del navegador y demás
  fallo(`Error en pizarra/${archivo}, línea ${e.lineno}`, /Syntax/.test(e.message)
    ? `Suele ser una coma, una comilla o una llave que falta o sobra en esa línea o en la de antes. (${e.message})` : e.message);
});
