// Sayfayı ve okuyucu parçalarını saklar; internet yokken de açılır. Belgeler burada tutulmaz.
const AD = 'siyer-arama-1', KABUK = ['./', 'manifest.webmanifest', 'ikon-192.png', 'ikon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(AD).then(c => c.addAll(KABUK)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(L => Promise.all(L.filter(x => x.startsWith('siyer-arama-') && x !== AD).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (u.origin === location.origin) { // önce internet: yeni sürüm hemen gelsin
    e.respondWith((async () => {
      const c = await caches.open(AD), k = r.mode === 'navigate' ? './' : r;
      try { const y = await fetch(r); if (y.ok && (r.mode !== 'navigate' || u.pathname === new URL('./', location).pathname)) await c.put(k, y.clone()); return y; }
      catch (h) { return (await c.match(k)) || Response.error(); }
    })());
  } else if (u.hostname === 'cdn.jsdelivr.net') { // sürümü sabit parçalar: önce saklanan
    e.respondWith((async () => {
      const c = await caches.open(AD), v = await c.match(r.url);
      if (v) return v;
      const y = await fetch(r.url, { mode: 'cors', credentials: 'omit' });
      if (y.ok) c.put(r.url, y.clone()).catch(() => {});
      return y;
    })());
  }
});
