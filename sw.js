// гра працює й без інтернету. На цьому ж сайті живуть інші додатки, тому чіпаємо лише свої кеші (lis-).
// Після кожної зміни гри піднімаємо номер
const C='lis-v1',F=['./','index.html','world.js','three.min.js','nunito-lat700.woff2','nunito-cyr700.woff2','nunito-lat900.woff2','nunito-cyr900.woff2','manifest.webmanifest','icon-192.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'no-cache'})))));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(Promise.all([self.clients.claim(),caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('lis-')&&x!==C).map(x=>caches.delete(x))))])));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;e.respondWith(caches.open(C).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
