'use strict';
const CACHE='krovex-public-v2';
const CORE=['./','./index.html','./manifest.webmanifest','./assets/krovex-brand-mark.svg','./assets/site-enhancements.js'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('krovex-public-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||new URL(req.url).origin!==self.location.origin)return;
 const isPage=req.mode==='navigate'||req.destination==='document';
 if(isPage){
  event.respondWith(fetch(req,{cache:'no-store'}).then(res=>{
   if(res.ok){const copy=res.clone();caches.open(CACHE).then(cache=>cache.put(req,copy));}
   return res;
  }).catch(()=>caches.match(req).then(hit=>hit||caches.match('./index.html'))));
  return;
 }
 event.respondWith(fetch(req).then(res=>{
  if(res.ok){const copy=res.clone();caches.open(CACHE).then(cache=>cache.put(req,copy));}
  return res;
 }).catch(()=>caches.match(req)));
});