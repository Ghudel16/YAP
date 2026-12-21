const CACHE='yap-v34';
const CORE=['/','/styles.css?v=37','/app.js?v=20','/globe.js?v=10','/logo.svg?v=2','/manifest.json'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  if(e.request.method!=='GET'||url.origin!==location.origin)return;
  // Never cache live/API responses (feedback inbox included: it is private).
  if(['/socket.io/','/config.json','/translate','/feedback','/healthz','/stats'].some(p=>url.pathname.startsWith(p)))return;
  e.respondWith(fetch(e.request).then(r=>{
    if(r.ok){const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c));}
    return r;
  }).catch(async()=>{
    const hit=await caches.match(e.request,{ignoreSearch:true});
    if(hit)return hit;
    if(e.request.mode==='navigate')return caches.match('/');
    return Response.error();
  }));
});
