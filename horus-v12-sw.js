const root=new URL('./',self.location.href)
const prefix='horus12:'+root.pathname+':'
const version=prefix+'12'
const assets=['Horus-V12.html','horus-v12.webmanifest','horus-192.png','horus-512.png'].map(name=>new URL(name,root).href)
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(version)
 await cache.addAll(assets.map(url=>new Request(url,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==version)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url)
 url.search='';url.hash=''
 if(e.request.method!=='GET'||!assets.includes(url.href))return
 e.respondWith((async()=>{
 const cache=await caches.open(version)
 const local=await cache.match(url.href)
 try{
 const response=await fetch(e.request,{cache:'no-cache'})
 if(response.ok&&!response.redirected){
 try{await cache.put(url.href,response.clone())}catch{}
 return response
 }
 return local||response
 }catch{return local||Response.error()}
 })())
})

