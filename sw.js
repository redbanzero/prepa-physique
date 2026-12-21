// Prépa Physique : fonctionnement hors ligne
const V='pp-3.7';
const CORE=['./','index.html','app.js','aliments.js','zxing.js','sync.js','firebase-config.js','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 // Firebase (données, connexion) : jamais en cache ici, le SDK gère son propre hors-ligne
 if(/googleapis\.com$|firebaseio|identitytoolkit|securetoken/.test(u.hostname)&&!/fonts\.googleapis/.test(u.hostname))return;
 const same=u.origin===location.origin,font=/fonts\.(googleapis|gstatic)\.com/.test(u.hostname);if(!same&&!font)return;
 // copie locale immédiate, mise à jour en arrière-plan pour la prochaine ouverture
 e.respondWith(caches.open(V).then(async c=>{const hit=await c.match(r,{ignoreSearch:same});const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque'))c.put(r,res.clone());return res}).catch(()=>hit);return hit||net}))});
