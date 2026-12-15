/* Musicology service worker: offline app shell, stale-while-revalidate */
const C='musicology-v3';
const SHELL=['./','./index.html','./app.css','./manifest.webmanifest','./js/engine.js','./js/topics.js','./js/content.js','./js/vce.js','./js/audio.js','./js/writer.js','./js/guitar.js','./js/app.js','./js/extras.js','./icons/icon-192.png','./icons/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(caches.open(C).then(async c=>{const hit=await c.match(e.request);const net=fetch(e.request).then(r=>{if(r&&(r.ok||r.type==='opaque'))c.put(e.request,r.clone());return r}).catch(()=>hit);return hit||net}))});
