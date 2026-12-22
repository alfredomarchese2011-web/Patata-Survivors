// Patata Survivors: funziona senza connessione
const PREFIX = 'pv-offline:' + self.registration.scope;
const CACHE = PREFIX + ':1';
const EXTRA = ['manifest.webmanifest', 'icon-192.png', 'apple-touch-icon.png'];
const PAGE = new URL('index.html', self.registration.scope).href;

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.add(new Request(PAGE, { cache: 'reload' }));   // obbligatorio
    await Promise.allSettled(EXTRA.map(f => c.add(new Request(f, { cache: 'reload' }))));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys())
      if (k.startsWith(PREFIX) && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (url.searchParams.has('v')) return;   // controllo aggiornamenti: sempre dalla rete
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const isPage = req.mode === 'navigate' &&
      (url.pathname === new URL(PAGE).pathname || url.pathname === new URL(self.registration.scope).pathname);
    const hit = await c.match(isPage ? PAGE : req, { ignoreSearch: true });
    if (hit) return hit;
    const res = await fetch(req);
    if (res.status === 200) c.put(req, res.clone());
    return res;
  })());
});
