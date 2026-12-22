/* Los móviles que ya usaban la app la tienen guardada en la dirección antigua. Este archivo sustituye a su
   service worker: se da de baja y lleva las pestañas abiertas a la dirección nueva. No borrar.
   No toca los datos guardados: la app nueva los comparte, porque está en el mismo dominio. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    await self.registration.unregister();
    const abiertas = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of abiertas) {
      if (new URL(c.url).pathname.startsWith('/HojasTestBurbujas/')) c.navigate('/BubbleSheetGrader/').catch(() => {});
    }
  })());
});
