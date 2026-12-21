/* Patata Survivors - service worker v2026-12-21
   Network-first: il gioco si aggiorna da solo a ogni apertura; la cache serve solo offline. */
const C='pv-shell-v2';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k!==C)await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting()});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith((async()=>{
    try{
      const n=await fetch(r.url,{cache:'no-store',credentials:'same-origin'});
      if(n&&n.ok){const c=await caches.open(C);c.put(r.url,n.clone())}
      return n;
    }catch(err){
      const m=await caches.match(r.url,{ignoreSearch:true})||(r.mode==='navigate'?await caches.match('index.html',{ignoreSearch:true}):null);
      if(m)return m;
      throw err;
    }
  })());
});
