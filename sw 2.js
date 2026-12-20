const CACHE="metodo-r-v32";
const ASSETS=[".","index.html","styles.css","app.js","config.js","manifest.webmanifest","icons/icon.svg"];
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(
  caches.keys()
    .then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k))))
    .then(()=>self.clients.claim())
));
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET") return;
  const url=new URL(e.request.url);
  // DADOS NUNCA vêm do cache: Supabase/API sempre da rede, para o aluno
  // ver na hora o que o treinador salvou (treino, semana, avaliação...).
  if(url.origin!==self.location.origin) return;
  // Arquivos do app: rede primeiro (atualização chega), cache só offline.
  e.respondWith(fetch(e.request).then(r=>{const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));return r;}).catch(()=>caches.match(e.request)));
});
/* Push real (quando houver servidor VAPID enviando): mostra e abre o app. */
self.addEventListener("push",e=>{
  let data={title:"Método R",body:"Você tem um aviso novo."};
  try{ data=Object.assign(data,e.data?e.data.json():{}); }catch(err){}
  e.waitUntil(self.registration.showNotification(data.title,{body:data.body,icon:"icons/icon.svg",tag:data.tag||"metodo-r"}));
});
self.addEventListener("notificationclick",e=>{
  e.notification.close();
  e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(list=>{
    for(const c of list){ if("focus" in c) return c.focus(); }
    return clients.openWindow(".");
  }));
});
