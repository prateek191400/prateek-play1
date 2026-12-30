const C='velune-v2';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(async c=>{const h=await(await fetch('/index.html')).text();await c.addAll(['/','/manifest.webmanifest',...(h.match(/\/assets\/[^"]+/g)||[])])}))});
const saving=new Set();
async function song(r){const c=await caches.open(C),hit=await c.match(r.url);
 if(!hit){if(!saving.has(r.url)){saving.add(r.url);c.add(r.url).catch(()=>{}).finally(()=>saving.delete(r.url))}return fetch(r)}
 const m=/bytes=(\d+)-(\d*)/.exec(r.headers.get('range')||'');if(!m)return hit;
 const b=await hit.blob(),a=+m[1],z=m[2]?+m[2]:b.size-1;
 return new Response(b.slice(a,z+1),{status:206,headers:{'Content-Type':'audio/mpeg','Content-Range':`bytes ${a}-${z}/${b.size}`,'Content-Length':String(z-a+1),'Accept-Ranges':'bytes'}})}
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||!r.url.startsWith(location.origin))return;
 if(r.url.includes('/songs/'))return e.respondWith(song(r));
 e.respondWith(fetch(r).then(res=>{if(res.ok){const copy=res.clone();caches.open(C).then(c=>c.put(r,copy))}return res}).catch(()=>caches.match(r).then(m=>m||caches.match('/'))))});
