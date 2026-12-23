// Patata Survivors - service worker "prima la rete"
const CACHE = 'patata-rete-v1';

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys())
    if (k.startsWith('patata-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || req.headers.has('range')) return;
  const key = url.origin + url.pathname; // ignora ?v=...

  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      // Online: sempre la versione fresca, senza cache del browser
      const res = await fetch(req, { cache: 'no-store' });
      if (res.status === 200) e.waitUntil(cache.put(key, res.clone()).catch(() => {}));
      return res;
    } catch (err) {
      // Offline: ultima copia salvata
      const old = await cache.match(key);
      if (old) return old;
      throw err;
    }
  })());
});
