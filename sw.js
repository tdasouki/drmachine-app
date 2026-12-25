const C='drm-laser-cut-test22';
const SHELL=['./','index.html','manifest.json','icon-192-v2.png','icon-512-v2.png','icon-maskable-512-v2.png','apple-touch-icon-v2.png','q-quote.js?v=49-c22','ai-tools.js?v=9-c22','help-v2.js?v=2','dl2.js?v=1','draw.js?v=2','tips.js?v=2','cut.js?v=1-22'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(SHELL.map(u=>fetch(u,{cache:'reload'}).then(r=>r.ok&&c.put(u,r)).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!=='drm-share'&&k!=='drm-dwg').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const skip=u=>u.includes('script.google')||u.includes('googleusercontent')||u.includes('pdf.worker')||u.includes('drive.google');
const fresh=(req,u)=>req.mode==='navigate'||(new URL(u).origin===location.origin&&/(\/|\.html|\.json|\.png|\.webmanifest)(\?.*)?$/.test(new URL(u).pathname+new URL(u).search));
self.addEventListener('fetch',e=>{const req=e.request,u=req.url;
if(req.method==='POST'&&new URL(u).pathname.endsWith('/share-target')){ // file shared from WhatsApp etc.
e.respondWith((async()=>{try{const fd=await req.formData();const f=fd.getAll('file').find(x=>x&&x.size);if(f){const c=await caches.open('drm-share');await c.put('shared-file',new Response(f,{headers:{'content-type':f.type||'application/octet-stream','x-name':encodeURIComponent(f.name||'drawing')}}))}}catch(err){}
return Response.redirect(new URL('./?shared=1#calc',self.registration.scope).href,303)})());return}
if(req.method!=='GET'||skip(u))return;
if(u.includes('libredwg-web')){ // DWG reader: download once, keep across app updates
e.respondWith(caches.open('drm-dwg').then(c=>c.match(req).then(h=>h||fetch(req).then(r=>{if(r&&r.ok)c.put(req,r.clone());return r}))));return}
  if(fresh(req,u)){ // network first: always the newest app, icons and settings; cache only when offline
    e.respondWith(fetch(req,{cache:'no-cache'}).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(req,cp))}return r}).catch(()=>caches.match(req).then(h=>h||caches.match('index.html'))));return}
  e.respondWith(caches.match(req).then(hit=>{const net=fetch(req).then(r=>{if(r&&(r.ok||r.type==='opaque')){const cp=r.clone();caches.open(C).then(c=>c.put(req,cp))}return r}).catch(()=>hit);return hit||net}))});
// v105: notes from Dr.Machine (Firebase push) — show them with sound, open the notes when tapped
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch(x){}
const n=d.notification||{},dt=d.data||{},title=n.title||dt.title||'Dr.Machine',body=n.body||dt.body||'';
e.waitUntil(self.registration.showNotification(title,{body,icon:'icon-192-v2.png',badge:'icon-192-v2.png',tag:'drm-'+(dt.id||Date.now()),renotify:true,data:{link:'./#notes'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const url=new URL('./#notes',self.registration.scope).href;
e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(ws=>{for(const w of ws){if(w.url.startsWith(self.registration.scope)){return w.focus().then(()=>w.navigate?w.navigate(url):0).catch(()=>{})}}return clients.openWindow(url)}))});
