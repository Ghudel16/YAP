const CACHE='yap-v633';
const CORE=['/','/about','/anonymous-voice-chat','/styles.css?v=160','/app.js?v=325','/about.js?v=43','/globe.js?v=13','/logo.svg?v=2','/manifest.json'];
// Precache per item, bukan addAll: addAll all-or-nothing — satu aset CORE
// gagal (404 sesaat, jaringan putus di tengah install di HP) membatalkan
// seluruh install, jadi tidak ada cache offline sama sekali dan percobaan
// berikutnya mengulang dari nol. allSettled menyimpan yang berhasil;
// yang gagal menyusul lewat fetch handler saat online.
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.allSettled(CORE.map(u=>c.add(u)))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  if(e.request.method!=='GET'||url.origin!==location.origin)return;
  // Never cache live/API responses (feedback inbox included: it is private).
  if(['/socket.io/','/config.json','/translate','/feedback','/healthz','/stats'].some(p=>url.pathname.startsWith(p)))return;
  // Only URLs YAP itself mints may become cache keys: no query at all, the
  // ?lang=id/en page variant, or a versioned asset (?v=N). The earlier fix
  // excluded just ?add= (a friend code persisted in Cache Storage, readable
  // by any script on the origin, long after the link was opened), but every
  // other query still stored a full copy under its exact URL — campaign
  // links (?utm_...), shared links carrying stray parameters, anything —
  // so arbitrary query strings persisted the same way and each variant
  // bloated the cache toward evicting the offline CORE. Serve those
  // network-first like everything else, just never store them; offline
  // fallback below already matches ignoring the query. The CACHE bump
  // above also purges query-variant entries already stored by yap-v358.
  const q=[...url.searchParams.keys()];
  const cacheable=q.length===0||
    (q.length===1&&q[0]==='lang'&&['id','en'].includes(url.searchParams.get('lang')))||
    (q.length===1&&q[0]==='v'&&/^\d+$/.test(url.searchParams.get('v')));
  e.respondWith(fetch(e.request).then(r=>{
    if(r.ok&&cacheable){const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c));}
    return r;
  }).catch(async()=>{
    const hit=await caches.match(e.request,{ignoreSearch:true});
    if(hit)return hit;
    if(e.request.mode==='navigate')return caches.match('/');
    return Response.error();
  }));
});
