// 視譜練習頁：題目卡、卡片樣式、答案顯示、抽選範圍、譜表、延遲模式、節拍模式
const $=id=>document.getElementById(id);
const S=['Do','Re','Mi','Fa','Sol','La','Si'],L='CDEFGAB';
const PRE=['倍低音 ','低音 ','','高音 ','倍高音 '];
const notes=Array.from({length:29},(_,d)=>{const k=d%7,o=2+Math.floor(d/7);return{d,s:S[k],n:L[k]+o,p:PRE[o-2],tf:d>=14?G(`img/${String(d-13).padStart(2,'0')}_${S[k]}_${L[k]}${o}.png`):d>=12?G(`img/t_${L[k]}${o}.png`):null,bf:d<=16?G(`img/b_${L[k]}${o}.png`):null}});
for(const t of notes)for(const f of [t.tf,t.bf])if(f){const im=new Image();im.src=f}
let K='t';try{const k=localStorage.getItem('sightClef');if(['t','b','g'].includes(k))K=k}catch(e){}
const nd=(k,i)=>k==='t'?12+i:i;const NMX=16;
let mode='both';try{const m=localStorage.getItem('sightMode');if(['both','sol','abc'].includes(m))mode=m}catch(e){}
let lastT=null;
const isOne=()=>document.getElementById('pair').classList.contains('one');
const emode=()=>isOne()&&mode==='both'?'sol':mode;
const setCs=()=>{if(!lastT)return;const ab=emode()==='abc',v=ab?lastT.n:lastT.s,c=$('cs');c.textContent=v;c.dataset.s=v;c.classList.toggle('abc',ab)};
const paintM=()=>{const one=isOne(),em=emode();for(const b of $('seg').children){b.hidden=one&&b.dataset.m==='both';b.setAttribute('aria-pressed',b.dataset.m===em?'true':'false')}setCs();$('name').style.display=mode==='abc'?'none':'';$('sub').style.display=mode==='sol'?'none':'';$('ans').classList.toggle('only',mode!=='both');$('mlabel').textContent={both:'兩者',sol:'唱名',abc:'音名'}[mode]};
$('seg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(isOne()&&b.dataset.m==='both')return;mode=b.dataset.m;closeP();paintM();try{localStorage.setItem('sightMode',mode)}catch(e){}});
paintM();
const walk='rand';
const R={t:{a:0,b:NMX},b:{a:0,b:NMX}};
{const ld=(key,old,off)=>{try{const o=JSON.parse(localStorage.getItem(key));if(o&&o.a>=0&&o.b<=NMX&&o.a<=o.b)return o}catch(e){}try{const o=JSON.parse(localStorage.getItem(old));if(o&&o.a>=0&&o.b<=14&&o.a<=o.b)return{a:o.a+off,b:o.b+off}}catch(e){}return{a:0,b:NMX}};R.t=ld('sightRT','sightRange2',2);R.b=ld('sightRB','sightRangeB',0)}
const inK=d=>K==='t'?d>=14:K==='b'?d<=14:true;
const poolKeys=()=>{const a=[];if(K!=='b')for(let i=R.t.a;i<=R.t.b;i++)a.push('t'+nd('t',i));if(K!=='t')for(let i=R.b.a;i<=R.b.b;i++){if(K==='g'&&i===14&&a.includes('t14'))continue;a.push('b'+i)}return a};
let on=[];
const X=i=>(70+50*i)/940*100;
const nm=(k,i)=>{const t=notes[nd(k,i)];return t.p+t.s+' '+t.n};
const rshortOf=k=>{const r=R[k];return r.a===0&&r.b===NMX?'全部':notes[nd(k,r.a)].n+'～'+notes[nd(k,r.b)].n};
const rtext=k=>{const r=R[k];return r.a===r.b?nm(k,r.a):nm(k,r.a)+' ～ '+nm(k,r.b)};
const SE={};
for(const k of ['t','b']){const el=document.createElement('div');el.className='strip';el.innerHTML='<img src="'+G('img/strip3'+(k==='b'?'_b':'')+'.png')+'" alt="'+(k==='b'?'從倍低音 Do 到上加二線 Mi 的低音譜':'從下加二線 La 到倍高音 Do 的高音譜')+'"><div class="dim dl"></div><div class="dim dr"></div><div class="sel"></div><div class="hd ha" role="slider" tabindex="0" aria-label="'+(k==='b'?'低音譜':'高音譜')+'範圍起點" aria-valuemin="0" aria-valuemax="16"></div><div class="hd hb" role="slider" tabindex="0" aria-label="'+(k==='b'?'低音譜':'高音譜')+'範圍終點" aria-valuemin="0" aria-valuemax="16"></div>';
  $('strips').appendChild(el);SE[k]=el;
  const q=c=>el.querySelector('.'+c);let drag=null,edge=false;
  const colAt=(x,ed)=>{const r=el.getBoundingClientRect(),u=(x-r.left)/r.width*940;return Math.max(0,Math.min(NMX,ed?Math.round((u-70)/50)-(ed==='b'?1:0):Math.floor((u-70)/50)))};
  const moveTo=x=>{const r=R[k];if(drag==='a')r.a=Math.min(colAt(x,edge?'a':0),r.b);else r.b=Math.max(colAt(x,edge?'b':0),r.a);paintR()};
  el.addEventListener('pointerdown',e=>{if(el.classList.contains('off'))return;e.preventDefault();const r=R[k];edge=e.target.classList.contains('hd');if(e.target.classList.contains('ha'))drag='a';else if(e.target.classList.contains('hb'))drag='b';else{const c=colAt(e.clientX);if(c<r.a)drag='a';else if(c>r.b)drag='b';else drag=(c-r.a<=r.b-c)?'a':'b';if(drag==='a')r.a=c;else r.b=c;paintR()}el.setPointerCapture(e.pointerId)});
  el.addEventListener('pointermove',e=>{if(drag)moveTo(e.clientX)});
  const endDrag=()=>{if(drag){drag=null;applyR()}};
  el.addEventListener('pointerup',endDrag);el.addEventListener('pointercancel',endDrag);
  for(const h of ['a','b'])q('h'+h).addEventListener('keydown',e=>{const dd=e.key==='ArrowLeft'||e.key==='ArrowDown'?-1:e.key==='ArrowRight'||e.key==='ArrowUp'?1:0;if(!dd)return;e.preventDefault();const r=R[k];if(h==='a')r.a=Math.max(0,Math.min(r.b,r.a+dd));else r.b=Math.min(NMX,Math.max(r.a,r.b+dd));applyR()});
}
const paintR=()=>{on=poolKeys();
  for(const k of ['t','b']){const el=SE[k],r=R[k],q=c=>el.querySelector('.'+c);
    el.classList.toggle('off',K!=='g'&&K!==k);
    q('dl').style.left=X(0)+'%';q('dl').style.width=(X(r.a)-X(0))+'%';
    q('dr').style.left=X(r.b+1)+'%';q('dr').style.right='0';q('dr').style.display=r.b===NMX?'none':'';
    q('sel').style.left=X(r.a)+'%';q('sel').style.width=(X(r.b+1)-X(r.a))+'%';
    q('ha').style.left=X(r.a)+'%';q('hb').style.left=X(r.b+1)+'%';
    q('ha').setAttribute('aria-valuenow',r.a);q('ha').setAttribute('aria-valuetext',nm(k,r.a));
    q('hb').setAttribute('aria-valuenow',r.b);q('hb').setAttribute('aria-valuetext',nm(k,r.b))}
  const n=on.length;
  $('rcount').textContent=(K==='g'?'高音譜 '+rtext('t')+'・低音譜 '+rtext('b'):rtext(K))+'（'+n+' 個音）';
  $('rshort').textContent=K==='g'?(R.t.a===0&&R.t.b===NMX&&R.b.a===0&&R.b.b===NMX?'全部':'高 '+rshortOf('t')+'・低 '+rshortOf('b')):rshortOf(K)};
const setK=k=>{K=k;for(const b of $('kseg').children)b.setAttribute('aria-pressed',b.dataset.k===K?'true':'false');$('klabel').textContent={t:'高音譜',b:'低音譜',g:'高＋低'}[K];pair.classList.toggle('gk',K==='g');$('pgs').hidden=K!=='g';window.syncClef&&window.syncClef()};
$('kseg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;closeP();setK(b.dataset.k);try{localStorage.setItem('sightClef',K)}catch(e){}cur=-1;applyR()});
const applyR=()=>{paintR();try{localStorage.setItem('sightRT',JSON.stringify(R.t));localStorage.setItem('sightRB',JSON.stringify(R.b))}catch(e){}if(!on.includes(cur))drawNow()};
paintR();
const PANELS=[['om','pm'],['or','pr'],['oc','cstyle'],['ok','pk']];
const closeP=()=>{for(const [b2,p2] of PANELS){$(p2).hidden=true;$(b2).setAttribute('aria-expanded','false')}};
for(const [b,pn] of PANELS)$(b).addEventListener('click',()=>{const open=$(pn).hidden;for(const [b2,p2] of PANELS){$(p2).hidden=true;$(b2).setAttribute('aria-expanded','false')}if(open){$(pn).hidden=false;$(b).setAttribute('aria-expanded','true')}});
const C=2*Math.PI*44,pair=$('pair'),ans=$('ans'),rd=$('rdial'),rarc=$('rarc'),parc=$('parc');
setK(K);paintR();
rarc.style.strokeDasharray=C;parc.style.strokeDasharray=C;
const carc=$('carc'),cdial=$('cdial'),cs=$('cs'),parc2=$('parc2');carc.style.strokeDasharray=C;parc2.style.strokeDasharray=C;
let topV='normal',sch='s1';try{const v=localStorage.getItem('sightView');if(v==='mic')topV='mic';else if(v==='one')sch=localStorage.getItem('sightCStyle')==='bg'?'s3':'s2';const s=localStorage.getItem('sightSch');if(['s1','s2','s3'].includes(s))sch=s;const t=localStorage.getItem('sightTop');if(['normal','mic'].includes(t))topV=t}catch(e){}
let view='two';const calcV=()=>{view=topV==='mic'?'mic':sch==='s1'?'two':'one'};calcV();
const paintV=()=>{calcV();for(const b of $('views').children)b.setAttribute('aria-pressed',b.dataset.v===topV?'true':'false');{const shown=topV==='mic'&&sch==='s1'?'s2':sch;for(const b of $('cstyle').children){b.setAttribute('aria-pressed',b.dataset.c===shown?'true':'false');if(b.dataset.c==='s1')b.hidden=topV==='mic'}$('clabel').textContent={s1:'方案一',s2:'方案二',s3:'方案三'}[shown];pair.classList.toggle('cbg',sch==='s3')}pair.classList.toggle('one',view!=='two');pair.classList.toggle('mic',view==='mic');document.body.classList.toggle('micv',view==='mic');placeT();paintM();window.syncClef&&window.syncClef()};
function placeT(){const tc=$('tcard'),tl=$('tctrlx');if(!placeT.a){placeT.a=document.createComment('t');tc.before(placeT.a);placeT.b=document.createComment('c');tl.before(placeT.b)}if(view==='mic'&&!document.body.classList.contains('tuner')){if(tc.dataset.demo){delete tc.dataset.demo;clearNote();$('mneedle').style.top='50%';$('mneedle').classList.remove('ok');$('mcent').textContent='';setDb(-Infinity);tdim(true)}pair.appendChild(tc);pair.after(tl)}else{placeT.a.after(tc);placeT.b.after(tl)}}
$('views').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;topV=b.dataset.v;if(topV!=='mic'&&mic)stopMic();paintV();try{localStorage.setItem('sightTop',topV)}catch(e){}});
paintV();
$('cstyle').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;sch=b.dataset.c;$('cstyle').hidden=true;$('oc').setAttribute('aria-expanded','false');paintV();try{localStorage.setItem('sightSch',sch)}catch(e){}});
let P=5,D=2;
try{const s=Math.round(Number(localStorage.getItem('sightPer')));if(s>=1)P=s}catch(e){}
try{const s=localStorage.getItem('sightDelay');if(s!==null&&Number(s)>=0)D=Math.round(Number(s)*10)/10}catch(e){}
$('per').value=P;$('del').value=D.toFixed(1);
let cur=-1,rEnd=0,rDur=1,raf=0,nextAt=0;
const rstep=()=>{const left=rEnd-Date.now();if(left<=0){rd.style.display='none';ans.style.display='';cdial.style.display='none';cs.style.display='';return}const o=-C*(1-left/rDur);rarc.style.strokeDashoffset=o;carc.style.strokeDashoffset=o;raf=requestAnimationFrame(rstep)};
const show=()=>{if(!on.length)return;const cd=typeof cur==='string'?Number(cur.slice(1)):null;let pool=on.filter(x=>Number(x.slice(1))!==cd);if(!pool.length)pool=on;const key=pool[Math.floor(Math.random()*pool.length)];cur=key;const kk=key[0],d=Number(key.slice(1)),t=notes[d];
  if(K==='g'){$('pmid').hidden=d!==14;$('pT').src=kk==='t'&&d!==14?t.tf:G('img/t_blank.png');$('pB').src=kk==='b'&&d!==14?t.bf:G('img/b_blank.png')}else $('pic').src=kk==='t'?t.tf:t.bf;
  $('name').textContent=t.s;lastT=t;setCs();$('sub').textContent=t.n;
  cancelAnimationFrame(raf);
  if(tmode==='beat'){rd.style.display='none';cdial.style.display='none';ans.style.display=mOn?'none':'';cs.style.display=mOn?'none':''}else if(D>0){rDur=D*1000;rEnd=Date.now()+rDur;ans.style.display='none';rd.style.display='block';cs.style.display='none';cdial.style.display='block';rstep()}else{rd.style.display='none';ans.style.display='';cdial.style.display='none';cs.style.display=''}
  pair.classList.remove('flip');void pair.offsetWidth;pair.classList.add('flip')};
const tick=()=>{if(tmode==='beat')return;let left=nextAt-Date.now();const PM=P*1000;if(left<=0){show();nextAt=Date.now()+PM;left=PM}parc.style.strokeDashoffset=-C*(1-left/PM);parc2.style.strokeDashoffset=-C*(1-left/PM)};
const drawNow=()=>{if(tmode==='beat'&&mOn){gen++;beatI=0;nextT=AC.currentTime+0.05;return}show();nextAt=Date.now()+P*1000;tick()};
const setP=n=>{const v=Math.max(1,Math.round(Number(n)||5));P=v;$('per').value=v;nextAt=Date.now()+P*1000;tick();try{localStorage.setItem('sightPer',String(v))}catch(e){}};
const setD=n=>{const v=Math.max(0,Math.round(Number(n)*10)/10);D=isNaN(v)?2:v;$('del').value=D.toFixed(1);try{localStorage.setItem('sightDelay',String(D))}catch(e){}};
$('draw').addEventListener('click',drawNow);
$('per').addEventListener('change',e=>setP(e.target.value));
$('pplus').addEventListener('click',e=>{e.preventDefault();setP(P+1)});
$('pminus').addEventListener('click',e=>{e.preventDefault();setP(P-1)});
$('del').addEventListener('change',e=>setD(e.target.value));
$('dplus').addEventListener('click',e=>{e.preventDefault();setD(D+0.1)});
$('dminus').addEventListener('click',e=>{e.preventDefault();setD(D-0.1)});
document.addEventListener('keydown',e=>{if(e.code==='Space'&&tmode!=='beat'&&page==='sight'&&!['BUTTON','INPUT'].includes(e.target.tagName)){e.preventDefault();drawNow()}});
let AC=null,mOn=false,bpm=80,beats=4,nextT=0,beatI=0,mTimer=0,gen=0,mpq=1;

const reveal=()=>{ans.style.display='';cs.style.display=''};
const PLAY='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 3.5l11 6.5-11 6.5z" fill="currentColor"/></svg>',PAUSE='<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="4.5" y="3.5" width="4" height="13" rx="1" fill="currentColor"/><rect x="11.5" y="3.5" width="4" height="13" rx="1" fill="currentColor"/></svg>';
let rbeat=4;try{const r=Math.round(Number(localStorage.getItem('sightRbeat')));if(r>=1&&r<=32)rbeat=r}catch(e){}
try{const b=Math.round(Number(localStorage.getItem('sightBpm')));if(b>=30&&b<=240)bpm=b}catch(e){}
try{const b=Number(localStorage.getItem('sightBeats'));if([2,3,4].includes(b))beats=b}catch(e){}
const dots=$('dots');
const paintB=()=>{for(const b of $('bseg').children)b.setAttribute('aria-pressed',Number(b.dataset.b)===beats?'true':'false');dots.innerHTML='<i></i>'.repeat(beats)};
const lightDot=b=>{if(!mOn)return;[...dots.children].forEach((d,k)=>d.classList.toggle('on',k===b))};
let mvol=100;try{const v=localStorage.getItem('sightMVol');if(v!==null&&Number(v)>=0&&Number(v)<=100)mvol=Math.round(Number(v))}catch(e){}
let MG=null;const mvGain=()=>Math.pow(mvol/100,2);
const mGain=()=>{if(!MG){MG=AC.createGain();MG.gain.value=mvGain();MG.connect(AC.destination)}return MG};
const VIC=v=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/>'+(v===0?'<path d="M17 9l5 6M22 9l-5 6"/>':(v>=50?'<path d="M16.5 8.5a5 5 0 0 1 0 7"/><path d="M19 6a8.5 8.5 0 0 1 0 12"/>':'<path d="M16.5 8.5a5 5 0 0 1 0 7"/>'))+'</svg>';
const setMV=n=>{mvol=Math.min(100,Math.max(0,Math.round(Number(n)||0)));$('mvol').value=mvol;$('mvval').textContent=mvol+'%';$('vbtn').innerHTML=VIC(mvol);$('vbtn').setAttribute('aria-label','節拍器音量 '+mvol+'%');if(MG)MG.gain.setTargetAtTime(mvGain(),AC.currentTime,0.01);try{localStorage.setItem('sightMVol',String(mvol))}catch(e){}};
$('mvol').addEventListener('input',e=>setMV(e.target.value));setMV(mvol);
const vpop=$('vpop'),vOpen=o=>{vpop.hidden=!o;$('vbtn').setAttribute('aria-expanded',o?'true':'false')};
$('vbtn').addEventListener('click',()=>{vOpen(vpop.hidden);if(!vpop.hidden)$('mvol').focus()});
document.addEventListener('pointerdown',e=>{if(!vpop.hidden&&!e.target.closest('.vwrap'))vOpen(false)});
vpop.addEventListener('keydown',e=>{if(e.key==='Escape'){vOpen(false);$('vbtn').focus()}});
const click=(t,acc)=>{const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=acc?1600:1000;g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(acc?0.9:0.5,t+0.002);g.gain.exponentialRampToValueAtTime(0.0001,t+0.06);o.connect(g);g.connect(mGain());o.start(t);o.stop(t+0.08)};
const sched=()=>{while(nextT<AC.currentTime+0.12){const b=beatI%beats;click(nextT,b===0);const k=beatI%(beats*mpq),g=gen;setTimeout(()=>{if(g!==gen)return;lightDot(b);if(tmode==='beat'){if(k===0)show();if(k===Math.min(rbeat,beats*mpq)-1)reveal()}},Math.max(0,(nextT-AC.currentTime)*1000));nextT+=60/bpm;beatI++}};
const mStop=()=>{mOn=false;gen++;clearInterval(mTimer);if(tmode==='beat')reveal();$('mgo').innerHTML=PLAY;$('mgo').setAttribute('aria-label','開始節拍器');$('mgo').setAttribute('aria-pressed','false');for(const d of dots.children)d.classList.remove('on')};
const mStart=()=>{try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();AC.resume()}catch(e){return}mOn=true;gen++;nextT=AC.currentTime+0.05;beatI=0;clearInterval(mTimer);mTimer=setInterval(sched,25);sched();$('mgo').innerHTML=PAUSE;$('mgo').setAttribute('aria-label','暫停節拍器');$('mgo').setAttribute('aria-pressed','true')};
$('mgo').addEventListener('click',()=>{mOn?mStop():mStart()});
const setB=n=>{const v=Math.min(240,Math.max(30,Math.round(Number(n)||80)));bpm=v;$('bpm').value=v;try{localStorage.setItem('sightBpm',String(v))}catch(e){}};
$('bpm').addEventListener('change',e=>setB(e.target.value));
$('bplus').addEventListener('click',e=>{e.preventDefault();setB(bpm+1)});
$('bminus').addEventListener('click',e=>{e.preventDefault();setB(bpm-1)});
$('bseg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;beats=Number(b.dataset.b);beatI=0;gen++;setR(rbeat);paintB();try{localStorage.setItem('sightBeats',String(beats))}catch(e){}});





function setR(n){const mx=beats*mpq,v=Math.min(mx,Math.max(1,Math.round(Number(n)||mx)));rbeat=v;$('rbt').value=v;$('rbt').max=mx;try{localStorage.setItem('sightRbeat',String(v))}catch(e){}}
$('rbt').addEventListener('change',e=>setR(e.target.value));
$('rplus').addEventListener('click',e=>{e.preventDefault();setR(rbeat+1)});
$('rminus').addEventListener('click',e=>{e.preventDefault();setR(rbeat-1)});
setR(rbeat);
let tmode='delay';try{const t=localStorage.getItem('sightTMode');if(['delay','beat'].includes(t))tmode=t}catch(e){}
const paintT=()=>{for(const b of $('tseg').children)b.setAttribute('aria-pressed',b.dataset.t===tmode?'true':'false');document.body.classList.toggle('beat',tmode==='beat')};
$('tseg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const was=tmode;tmode=b.dataset.t;paintT();try{localStorage.setItem('sightTMode',tmode)}catch(e){}if(was===tmode)return;if(mOn)mStop();if(tmode==='delay')drawNow();else{cancelAnimationFrame(raf);rd.style.display='none';cdial.style.display='none';reveal();mStart()}});
paintT();
const bpop=$('bpop');bpop.innerHTML=Array.from({length:9},(_,i)=>'<button type="button" data-v="'+(80+5*i)+'">'+(80+5*i)+'</button>').join('');
const openB=()=>{let cur=null;for(const b of bpop.children){const on=Number(b.dataset.v)===bpm;b.setAttribute('aria-pressed',on?'true':'false');if(on)cur=b}bpop.hidden=false;bpop.scrollTop=cur?cur.offsetTop-90:0};
$('bpm').addEventListener('click',openB);
bpop.addEventListener('mousedown',e=>e.preventDefault());
bpop.addEventListener('click',e=>{e.preventDefault();const b=e.target.closest('button');if(!b)return;setB(b.dataset.v);bpop.hidden=true});
document.addEventListener('pointerdown',e=>{if(!bpop.hidden&&!e.target.closest('#bpm')&&!e.target.closest('#bpop'))bpop.hidden=true});
$('bpm').addEventListener('keydown',e=>{if(e.key==='Escape'||e.key==='Enter'||e.key==='Tab')bpop.hidden=true});
$('bpm').addEventListener('input',()=>{bpop.hidden=true});
$('bpm').value=bpm;paintB();
