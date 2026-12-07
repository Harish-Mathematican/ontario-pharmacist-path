/* Assistant app (served from /assistant/). Only touches caches named opa-*, so it never clears the pharmacist app's opp-* caches.
   Precaches the app shell; lesson audio is cached the first time it plays, and served with Range support so Safari can seek. */
const VERSION='opa-v3.0.0';
const CORE=['./','index.html','privacy.html','manifest.webmanifest','units1.js','units2.js','units3.js','units4.js','data.js','data2.js','units5.js','q3.js','q4.js','sim.js','audio/lessons.js','icons/icon-192.png','icons/icon-512.png','icons/maskable-512.png','icons/apple-touch-icon.png'];
const AUDIO='opa-audio-1';
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('opa-')&&k!==VERSION&&k!==AUDIO).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
async function audio(req){
  const url=req.url.split('#')[0];const cache=await caches.open(AUDIO);
  let full=await cache.match(url);
  if(!full){try{const r=await fetch(url);if(r.ok&&r.status===200){await cache.put(url,r.clone());full=r}else return r}catch(e){return new Response('',{status:504})}}
  const range=req.headers.get('range');if(!range)return full;
  const buf=await full.clone().arrayBuffer();const m=/bytes=(\d*)-(\d*)/.exec(range);let s=m&&m[1]?+m[1]:0,en=m&&m[2]?+m[2]:buf.byteLength-1;en=Math.min(en,buf.byteLength-1);
  return new Response(buf.slice(s,en+1),{status:206,headers:{'Content-Type':'audio/mpeg','Content-Range':`bytes ${s}-${en}/${buf.byteLength}`,'Content-Length':String(en-s+1),'Accept-Ranges':'bytes'}});
}
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(url.origin===location.origin){
    if(/\/audio\/[^/]+\.mp3$/.test(url.pathname)){e.respondWith(audio(req));return}
    if(req.mode==='navigate'){e.respondWith(fetch(req).then(r=>{const cp=r.clone();caches.open(VERSION).then(c=>c.put('index.html',cp));return r}).catch(()=>caches.match('index.html')));return}
    e.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(r=>{const cp=r.clone();caches.open(VERSION).then(c=>c.put(req,cp));return r})));
  }else if(/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)){
    e.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(r=>{const cp=r.clone();caches.open(VERSION).then(c=>c.put(req,cp));return r}).catch(()=>hit)));
  }
});
