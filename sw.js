/* Offline support for Equipment Audit (online version). Bump VERSION when you replace index.html. */
const VERSION='eqaudit-online-v1';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES)).catch(()=>{}).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==VERSION).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  const same=u.origin===location.origin;
  const lib=/^https:\/\/(www\.gstatic\.com\/firebasejs\/|cdnjs\.cloudflare\.com\/ajax\/libs\/xlsx\/)/.test(r.url);
  if(!same&&!lib)return;                       /* the database itself is handled by Firebase's own offline storage */
  if(lib){e.respondWith(caches.open(VERSION).then(async c=>(await c.match(r))||fetch(r).then(x=>{if(x&&x.ok)c.put(r,x.clone());return x})));return}
  /* the app page: newest from the internet first, saved copy when there is no signal */
  e.respondWith(caches.open(VERSION).then(c=>fetch(r).then(x=>{if(x&&x.ok)c.put(r,x.clone());return x}).catch(async()=>(await c.match(r,{ignoreSearch:true}))||c.match('./index.html'))));
});
