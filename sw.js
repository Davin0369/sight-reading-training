const CACHE='sight-v2';
const FILES=["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png", "img/01_Do_C4.png", "img/02_Re_D4.png", "img/03_Mi_E4.png", "img/04_Fa_F4.png", "img/05_Sol_G4.png", "img/06_La_A4.png", "img/07_Si_B4.png", "img/08_Do_C5.png", "img/09_Re_D5.png", "img/10_Mi_E5.png", "img/11_Fa_F5.png", "img/12_Sol_G5.png", "img/13_La_A5.png", "img/14_Si_B5.png", "img/15_Do_C6.png", "img/b_A2.png", "img/b_A3.png", "img/b_Ab2.png", "img/b_Ab3.png", "img/b_As2.png", "img/b_As3.png", "img/b_B2.png", "img/b_B3.png", "img/b_Bb2.png", "img/b_Bb3.png", "img/b_C2.png", "img/b_C3.png", "img/b_C4.png", "img/b_Cs2.png", "img/b_Cs3.png", "img/b_Cs4.png", "img/b_D2.png", "img/b_D3.png", "img/b_D4.png", "img/b_Db2.png", "img/b_Db3.png", "img/b_Db4.png", "img/b_Ds2.png", "img/b_Ds3.png", "img/b_Ds4.png", "img/b_E2.png", "img/b_E3.png", "img/b_E4.png", "img/b_Eb2.png", "img/b_Eb3.png", "img/b_Eb4.png", "img/b_F2.png", "img/b_F3.png", "img/b_Fs2.png", "img/b_Fs3.png", "img/b_G2.png", "img/b_G3.png", "img/b_Gb2.png", "img/b_Gb3.png", "img/b_Gs2.png", "img/b_Gs3.png", "img/b_blank.png", "img/b_down.png", "img/b_up.png", "img/c_mid.png", "img/c_mid_s.png", "img/strip.png", "img/strip3.png", "img/strip3_b.png", "img/strip_b.png", "img/strip_b_line.png", "img/strip_b_space.png", "img/strip_line.png", "img/strip_space.png", "img/t_A3.png", "img/t_Ab4.png", "img/t_Ab5.png", "img/t_As3.png", "img/t_As4.png", "img/t_As5.png", "img/t_B3.png", "img/t_Bb3.png", "img/t_Bb4.png", "img/t_Bb5.png", "img/t_Cs4.png", "img/t_Cs5.png", "img/t_Db4.png", "img/t_Db5.png", "img/t_Ds4.png", "img/t_Ds5.png", "img/t_Eb4.png", "img/t_Eb5.png", "img/t_Fs4.png", "img/t_Fs5.png", "img/t_Gb4.png", "img/t_Gb5.png", "img/t_Gs4.png", "img/t_Gs5.png", "img/t_blank.png", "img/t_down.png", "img/t_up.png"];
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
