const C='drm-laser-cut-test55';
const SHELL=['./','index.html','manifest.json','icon-192-v2.png','icon-512-v2.png','icon-maskable-512-v2.png','apple-touch-icon-v2.png','q-quote.js?v=49-c55','ai-tools.js?v=9-c55','help-v2.js?v=2-55','dl2.js?v=1-55','draw.js?v=2-55','tips.js?v=2-55','cut.js?v=1-55','design.js?v=1-55','cone.js?v=1-55','ai-head.webp?v=1'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(SHELL.map(u=>fetch(u,{cache:'reload'}).then(r=>r.ok&&c.put(u,r)).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!=='drm-share'&&k!=='drm-dwg').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const skip=u=>u.includes('script.google')||u.includes('googleusercontent')||u.includes('pdf.worker')||u.includes('drive.google');
const fresh=(req,u)=>req.mode==='navigate'||(new URL(u).origin===location.origin&&/(\/|\.html|\.json|\.png|\.webmanifest)(\?.*)?$/.test(new URL(u).pathname+new URL(u).search));
self.addEventListener('fetch',e=>{const req=e.request,u=req.url;
if(req.method==='POST'&&new URL(u).pathname.endsWith('/share-target')){ // file shared from WhatsApp etc.
e.respondWith((async()=>{let to='./?shared=1#calc';try{const fd=await req.formData();const pic=f=>/\.(jpe?g|png|webp|heic|heif|gif|bmp)$/i.test(f.name||'')||(/^image\//i.test(f.type)&&!/dxf|dwg/i.test(f.type)&&!/\.(dxf|dwg|pdf)$/i.test(f.name||'')),l=fd.getAll('file').filter(x=>x&&x.size),d=l.filter(f=>!pic(f)).slice(0,10),p=l.find(pic),c=await caches.open('drm-share'),keep=(k,f)=>c.put(k,new Response(f,{headers:{'content-type':f.type||'application/octet-stream','x-name':encodeURIComponent(f.name||'drawing'),'x-time':String(Date.now())}}));for(const k of await c.keys())if(/\/shared-/.test(k.url))await c.delete(k);await Promise.all(d.map((f,i)=>keep('shared-cut-'+i,f)));if(p)await keep('shared-file',p);if(d.length)to='./?shared=1#cut'}catch(err){}
return Response.redirect(new URL(to,self.registration.scope).href,303)})());return}
if(req.method!=='GET'||skip(u))return;
if(u.includes('libredwg-web')){ // DWG reader: download once, keep across app updates
e.respondWith(caches.open('drm-dwg').then(c=>c.match(req).then(h=>h||fetch(req).then(r=>{if(r&&r.ok)c.put(req,r.clone());return r}))));return}
  if(u.includes('?turned=1')){e.respondWith(caches.open(C).then(c=>c.match('./')).then(h=>h||fetch(req)).catch(()=>caches.match('./')));return}
  if(fresh(req,u)){ // network first: always the newest app, icons and settings; cache only when offline
    e.respondWith(fetch(req,{cache:'no-cache'}).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(req,cp))}return r}).catch(()=>caches.match(req).then(h=>h||caches.match('index.html'))));return}
  e.respondWith(caches.match(req).then(hit=>{const net=fetch(req).then(r=>{if(r&&(r.ok||r.type==='opaque')){const cp=r.clone();caches.open(C).then(c=>c.put(req,cp))}return r}).catch(()=>hit);return hit||net}))});
// v105: notes from Dr.Machine (Firebase push) — show them with sound, open the notes when tapped
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch(x){}
const n=d.notification||{},dt=d.data||{},title=n.title||dt.title||'Dr.Machine',body=n.body||dt.body||'';
e.waitUntil(self.registration.showNotification(title,{body,icon:'icon-192-v2.png',badge:'icon-192-v2.png',tag:'drm-'+(dt.id||Date.now()),renotify:true,data:{link:'./#notes'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const url=new URL('./#notes',self.registration.scope).href;
e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(ws=>{for(const w of ws){if(w.url.startsWith(self.registration.scope)){return w.focus().then(()=>w.navigate?w.navigate(url):0).catch(()=>{})}}return clients.openWindow(url)}))});
