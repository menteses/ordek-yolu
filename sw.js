// Çevrimdışı çalışma: önce ağ (güncel sürüm), ağ yoksa önbellek.
const CACHE='duckstream-v4';
const FILES=['./', 'index.html', 'manifest.webmanifest', 'levels.js', 'i18n.js', 'fx.js', 'game.js', 'assets/game.css', 'assets/ducks.webp', 'assets/ducks-front.webp', 'assets/pond-cover.webp', 'assets/icon-192.png', 'assets/fonts/baloo-2-latin-500-normal.woff2', 'assets/fonts/baloo-2-latin-700-normal.woff2', 'assets/fonts/baloo-2-latin-800-normal.woff2', 'assets/fonts/baloo-2-latin-ext-500-normal.woff2', 'assets/fonts/baloo-2-latin-ext-700-normal.woff2', 'assets/fonts/baloo-2-latin-ext-800-normal.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
