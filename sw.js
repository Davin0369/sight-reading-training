const CACHE='sight-v6';
const FILES=["./", "index.html", "embed.html", "js/staff.js", "js/sight.js", "js/tuner.js", "js/main.js", "js/embed.js", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png", "img/parts/clef_bass.png", "img/parts/clef_treble.png", "img/parts/flat.png", "img/parts/ledger.png", "img/parts/note.png", "img/parts/sharp.png", "img/parts/staff.png"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.hostname.endsWith('goatcounter.com')||u.hostname==='gc.zgo.at')return;
  // 網頁本身：先抓新版，沒網路才用快取
  if(r.mode==='navigate'||u.pathname.endsWith('.html')){
    e.respondWith(fetch(r).then(res=>{const c=res.clone();caches.open(CACHE).then(x=>x.put(r,c));return res}).catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))));return}
  // 圖片、字型：先用快取
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const c=res.clone();caches.open(CACHE).then(x=>x.put(r,c))}return res})));
});
