const C='stackdesk-v7',FILES=['./','index.html','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('stackdesk-')&&k!==C).map(k=>caches.delete(k)))));self.clients.claim()});
// Open instantly from the saved copy and refresh that copy in the background (bypassing the HTTP cache).
// The page itself compares versions and reloads once when a newer one has arrived.
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('version.txt'))return;
  const nav=e.request.mode==='navigate',key=nav?'index.html':e.request;
  const fresh=fetch(u.origin+u.pathname,{cache:'no-store'}).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(key,cp))}return r});
  e.respondWith(caches.match(key,{ignoreSearch:true}).then(m=>{if(m){e.waitUntil(fresh.catch(()=>{}));return m}return fresh.catch(()=>Response.error())}))});
