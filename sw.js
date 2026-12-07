/* Offline support: precache the app shell and content, runtime-cache Google Fonts. Bump VERSION on every release. */
const VERSION='opp-v1.0.2';
const CORE=['./','index.html','privacy.html','manifest.webmanifest','course1.js','course2.js','course3.js','course4.js','q0.js','q1.js','q2.js','osce2.js','icons/icon-192.png','icons/icon-512.png','icons/maskable-512.png','icons/apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('opp-')&&k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  const url=new URL(req.url);
  // the assistant app in /assistant/ has its own service worker and caches
  if(url.origin===location.origin&&url.pathname.startsWith(new URL('assistant/',self.registration.scope).pathname))return;
  if(url.origin===location.origin){
    // network-first for the page so updates arrive; cache-first for everything else
    if(req.mode==='navigate'){e.respondWith(fetch(req).then(r=>{const cp=r.clone();caches.open(VERSION).then(c=>c.put('index.html',cp));return r}).catch(()=>caches.match('index.html')));return}
    e.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(r=>{const cp=r.clone();caches.open(VERSION).then(c=>c.put(req,cp));return r})));
  }else if(/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)){
    e.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(r=>{const cp=r.clone();caches.open(VERSION).then(c=>c.put(req,cp));return r}).catch(()=>hit)));
  }
});
