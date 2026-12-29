/* Întâi rețeaua, apoi copia locală: actualizările de pe GitHub apar imediat, iar offline merge ultima versiune. */
const C='rodie-1',F=['./','index.html','app.js','date.js','raport.js','font.js','jspdf.umd.min.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','figtree-latin.woff2','figtree-ext.woff2','yeseva-latin.woff2','yeseva-ext.woff2'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('rodie-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||new URL(q.url).origin!==location.origin)return;
  e.respondWith(fetch(q.url,{cache:'no-cache'}).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(q.url,k)))}return r}).catch(()=>caches.match(q.url,{ignoreSearch:true}).then(r=>r||(q.mode==='navigate'?caches.match('index.html'):Response.error()))))});
