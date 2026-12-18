const CACHE_NAME='wealth-command-center-v2';
const SHELL=['/','/index.html','/css/style.css','/js/app.js','/js/state.js','/js/config.js','/js/firebase-init.js','/js/simulator.js','/js/mindmap.js','/js/market.js','/js/ai-copilot.js','/manifest.json'];
const NETWORK_FIRST_TYPES=new Set(['document','script','style']);

self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE_NAME).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  const request=event.request;
  const url=new URL(request.url);
  if(request.method!=='GET'||url.pathname.startsWith('/api/')||url.hostname.includes('googleapis.com')||url.hostname.includes('firebaseio.com'))return;
  if(!NETWORK_FIRST_TYPES.has(request.destination))return;
  event.respondWith(fetch(request).then(response=>{
    if(response.ok){const copy=response.clone();caches.open(CACHE_NAME).then(cache=>cache.put(request,copy)).catch(()=>{});}
    return response;
  }).catch(()=>caches.match(request).then(cached=>cached||caches.match('/index.html'))));
});
