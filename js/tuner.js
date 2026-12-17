// 收音測試頁：音高偵測、音準條、音量、圖表、示範、譜圖
const S12=['Do','Do♯','Re','Re♯','Mi','Fa','Fa♯','Sol','Sol♯','La','La♯','Si'],L12=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'],NI=[0,-1,1,-1,2,3,-1,4,-1,5,-1,6];
let whyD='';
const detect=(buf,sr)=>{const n=buf.length;let rms=0;for(let i=0;i<n;i++)rms+=buf[i]*buf[i];rms=Math.sqrt(rms/n);if(rms<Math.pow(10,THR/20)){whyD='quiet';return -1}
  let r1=0,r2=n-1;const th=0.2;for(let i=0;i<n/2;i++)if(Math.abs(buf[i])<th){r1=i;break}for(let i=1;i<n/2;i++)if(Math.abs(buf[n-i])<th){r2=n-i;break}
  const b=buf.slice(r1,r2),m=b.length,c=new Float32Array(m);for(let i=0;i<m;i++){let s=0;for(let j=0;j<m-i;j++)s+=b[j]*b[j+i];c[i]=s}
  let d=0;while(d<m-1&&c[d]>c[d+1])d++;let mx=-1,mp=-1;for(let i=d;i<m;i++)if(c[i]>mx){mx=c[i];mp=i}
  if(mp<=0||mp>=m-1||mx<c[0]*0.5){whyD='unclear';return -1}const x1=c[mp-1],x2=c[mp],x3=c[mp+1],a=(x1+x3-2*x2)/2,bb=(x3-x1)/2;const T=a?mp-bb/(2*a):mp;const f=sr/T;if(f>50&&f<2000)return f;whyD='range';return -1};
const setVol=b=>{let db=-Infinity;if(b){let s=0;for(let i=0;i<b.length;i++)s+=b[i]*b[i];db=20*Math.log10(Math.sqrt(s/b.length)||1e-9)}setDb(db);return db};
const setDb=db=>{const p=Math.max(0,Math.min(100,(db+60)/60*100));$('vfill').style.height=p+'%';$('vdb').textContent=db>-90?Math.round(db)+' dB':'—'};
let clef='both',lastP=null;try{const c=localStorage.getItem('tunerClef');if(['both','treble','bass'].includes(c))clef=c}catch(e){}
const closeClef=()=>{$('clefseg').hidden=true;$('clefbtn').setAttribute('aria-expanded','false')};
$('clefbtn').addEventListener('click',()=>{const o=$('clefseg').hidden;$('clefseg').hidden=!o;$('clefbtn').setAttribute('aria-expanded',o?'true':'false')});
document.addEventListener('pointerdown',e=>{if(!$('clefseg').hidden&&!e.target.closest('.cmenu'))closeClef()});
const paintClef=()=>{$('cleflab').textContent={both:'高＋低',treble:'高音譜',bass:'低音譜'}[clef];for(const b of $('clefseg').children)b.setAttribute('aria-pressed',b.dataset.k===clef?'true':'false');$('tcard').classList.toggle('grand',clef==='both')};
$('clefseg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;clef=b.dataset.k;closeClef();paintClef();try{localStorage.setItem('tunerClef',clef)}catch(e){}if(lastP)showPitch(lastP[0],lastP[1]);else blankStaff()});
paintClef();
window.syncClef=()=>{let want;if(document.body.classList.contains('micv'))want={t:'treble',b:'bass',g:'both'}[K];else{want='both';try{const c=localStorage.getItem('tunerClef');if(['both','treble','bass'].includes(c))want=c}catch(e){}}
  if(want===clef)return;clef=want;paintClef();try{if(lastP)showPitch(lastP[0],lastP[1]);else blankStaff()}catch(e){}};
let mic=null,an=null,tIv=0,tbuf=null,hist=[];
let tLoop=null,TIV=70;try{const v=Math.round(Number(localStorage.getItem('tunerIv')));if(v>=20&&v<=200)TIV=v}catch(e){}
const setTiv=n=>{const v=Math.min(200,Math.max(20,Math.round(Number(n)||70)));TIV=v;$('tiv').value=v;try{localStorage.setItem('tunerIv',String(v))}catch(e){}if(mic&&tLoop){clearInterval(tIv);tIv=setInterval(tLoop,TIV)}};
$('tiv').value=TIV;$('tiv').addEventListener('change',e=>setTiv(e.target.value));$('tivp').addEventListener('click',e=>{e.preventDefault();setTiv(TIV+10)});$('tivm').addEventListener('click',e=>{e.preventDefault();setTiv(TIV-10)});
let THR=-40;try{const v=Math.round(Number(localStorage.getItem('tunerThr')));if(v>=-70&&v<=-20)THR=v}catch(e){}
const setThr=n=>{const v=Math.min(-20,Math.max(-70,Math.round(Number(n)||-40)));THR=v;$('tthr').value=v;try{localStorage.setItem('tunerThr',String(v))}catch(e){}drawCh()};
$('tthr').value=THR;$('tthr').addEventListener('change',e=>setThr(e.target.value));$('tthp').addEventListener('click',e=>{e.preventDefault();setThr(THR+1)});$('tthm').addEventListener('click',e=>{e.preventDefault();setThr(THR-1)});
let fbuf=null,lastSpec=null;
const drawSpec=()=>{const cv=$('chS');if(!cv)return;const r=cv.getBoundingClientRect();if(!r.width)return;const dpr=window.devicePixelRatio||1,W=Math.round(r.width*dpr),H=Math.round(r.height*dpr);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
  const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);const w=r.width,h=r.height,L=48,R=8,T=8,B=22,FL=50,FH=4000;g.clearRect(0,0,w,h);g.font='12px "Noto Sans TC",sans-serif';g.textBaseline='middle';
  const X=f=>L+(w-L-R)*Math.log(f/FL)/Math.log(FH/FL),Y=v=>T+(h-T-B)*(1-(Math.max(-110,Math.min(-10,v))+110)/100);g.lineWidth=1;
  for(let v=-100;v<=-20;v+=20){g.strokeStyle='rgba(59,42,20,.12)';g.beginPath();g.moveTo(L,Y(v));g.lineTo(w-R,Y(v));g.stroke();g.fillStyle='#8a6f45';g.textAlign='left';g.fillText(fmn(v),6,Y(v))}
  g.textAlign='center';for(let m=36;m<=96;m+=12){const x=X(REF*Math.pow(2,(m-69)/12));g.strokeStyle='rgba(59,42,20,.18)';g.beginPath();g.moveTo(x,T);g.lineTo(x,h-B);g.stroke()}
  g.fillStyle='#3b2a14';for(let o=1;o<=7;o++){const a=Math.max(L,X(REF*Math.pow(2,(12*(o+1)-69)/12))),b=Math.min(w-R,X(REF*Math.pow(2,(12*(o+2)-69)/12)));if(b-a>14)g.fillText(String(o),(a+b)/2,h-B+12)}
  g.strokeStyle='#b5532a';g.lineWidth=1.5;g.setLineDash([5,4]);g.beginPath();g.moveTo(L,Y(THR));g.lineTo(w-R,Y(THR));g.stroke();g.setLineDash([]);g.fillStyle='#b5532a';g.textAlign='right';g.fillText('門檻 '+fmn(THR),w-R-2,Y(THR)-9);g.textAlign='center';g.lineWidth=1;
  if(!lastSpec){g.fillStyle='#8a6f45';g.fillText('開始收音後顯示',(L+w)/2,(h-B)/2);g.textAlign='left';return}
  const {d,sr,n,f0}=lastSpec;g.save();g.beginPath();g.rect(L,T,w-L-R,h-T-B);g.clip();g.strokeStyle='#3b2a14';g.lineWidth=1.6;g.beginPath();let st=false;for(let i=1;i<d.length;i++){const fr=i*sr/n;if(fr<FL*0.9)continue;if(fr>FH*1.1)break;const x=X(fr),y=Y(d[i]);st?g.lineTo(x,y):(g.moveTo(x,y),st=true)}g.stroke();
  if(f0>0){const mm=69+12*Math.log2(f0/REF),nn=Math.round(mm),ok=Math.abs(mm-nn)*100<=5,x=X(f0);g.strokeStyle=ok?'#3d7a3a':'#b5532a';g.lineWidth=2;g.beginPath();g.moveTo(x,T);g.lineTo(x,h-B);g.stroke();g.fillStyle=g.strokeStyle;g.textAlign=x>w-90?'right':'left';g.fillText(L12[((nn%12)+12)%12]+(Math.floor(nn/12)-1)+' '+f0.toFixed(1)+' Hz'+(lastSpec.demo?'（示範）':''),x+(x>w-90?-6:6),T+10)}
  g.restore();g.textAlign='left'};
const TW=8000,tdat=[],fmn=v=>String(v).replace('-','−');
const drawCh=()=>{drawSpec();const now=performance.now();while(tdat.length&&now-tdat[0].t>TW)tdat.shift();
  for(const [id,kind] of [['chP','p'],['chD','d']]){const cv=$(id);if(!cv)continue;const r=cv.getBoundingClientRect();if(!r.width)continue;const dpr=window.devicePixelRatio||1,W=Math.round(r.width*dpr),H=Math.round(r.height*dpr);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
    const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);const w=r.width,h=r.height,L=48,R=6,T=8,B=8;g.clearRect(0,0,w,h);g.font='12px "Noto Sans TC",sans-serif';g.textBaseline='middle';
    const X=t=>L+(w-L-R)*(1-(now-t)/TW);let lo,hi;
    if(kind==='p'){const ms=tdat.filter(s=>s.m!=null).map(s=>s.m);lo=ms.length?Math.floor(Math.min(...ms))-2:57;hi=ms.length?Math.ceil(Math.max(...ms))+2:72;if(hi-lo<12){const c=(hi+lo)/2;lo=Math.floor(c-6);hi=lo+12}}else{lo=-80;hi=0}
    const Y=v=>T+(h-T-B)*(1-(Math.max(lo,Math.min(hi,v))-lo)/(hi-lo));g.lineWidth=1;
    if(kind==='p'){for(let m=Math.ceil(lo);m<=hi;m++){const pc=((m%12)+12)%12;if(L12[pc].length>1)continue;g.strokeStyle=pc===0?'rgba(59,42,20,.35)':'rgba(59,42,20,.1)';g.beginPath();g.moveTo(L,Y(m));g.lineTo(w-R,Y(m));g.stroke();if((hi-lo<=24&&pc!==5&&pc!==11)||pc===0){g.fillStyle=pc===0?'#3b2a14':'#8a6f45';g.fillText(L12[pc]+(Math.floor(m/12)-1),6,Y(m))}}}
    else{for(let v=-80;v<=0;v+=20){g.strokeStyle='rgba(59,42,20,.12)';g.beginPath();g.moveTo(L,Y(v));g.lineTo(w-R,Y(v));g.stroke();g.fillStyle='#8a6f45';g.fillText(fmn(v),6,Y(v))}
      g.strokeStyle='#b5532a';g.lineWidth=1.5;g.setLineDash([5,4]);g.beginPath();g.moveTo(L,Y(THR));g.lineTo(w-R,Y(THR));g.stroke();g.setLineDash([]);g.fillStyle='#b5532a';g.textAlign='right';g.fillText('門檻 '+fmn(THR),w-R-2,Y(THR)-9);g.textAlign='left'}
    if(!tdat.length){g.fillStyle='#8a6f45';g.textAlign='center';g.fillText('開始收音後顯示',(L+w)/2,h/2);g.textAlign='left';continue}
    if(kind==='d'){g.strokeStyle='#3b2a14';g.lineWidth=2;g.beginPath();tdat.forEach((s,i)=>{const x=X(s.t),y=Y(s.db>-90?s.db:-80);i?g.lineTo(x,y):g.moveTo(x,y)});g.stroke()}
    else{g.strokeStyle='rgba(59,42,20,.45)';g.lineWidth=1.5;let pr=null;for(const s of tdat){if(s.m==null){pr=null;continue}if(pr){g.beginPath();g.moveTo(X(pr.t),Y(pr.m));g.lineTo(X(s.t),Y(s.m));g.stroke()}pr=s}
      for(const s of tdat){if(s.m==null)continue;const c=Math.abs((s.m-Math.round(s.m))*100);g.fillStyle=c<=5?'#3d7a3a':'#b5532a';g.beginPath();g.arc(X(s.t),Y(s.m),3,0,7);g.fill()}}}};
window.addEventListener('resize',drawCh);
let wRun=0,wHold=0;const setWhy=(t,c,h)=>{const now=Date.now();if(c!=='ok'&&now<wHold)return;const e=$('twhy');e.textContent=t;e.className='twhy'+(c?' '+c:'');wHold=h?now+h:0};
const tdim=on=>{const t=$('tcard');t.classList.toggle('quiet',on);t.classList.toggle('held',on&&!!lastP)};
const showPitch=(f,extra)=>{const mm=69+12*Math.log2(f/REF),n=Math.round(mm),c=Math.round((mm-n)*100),pc=((n%12)+12)%12,oc=Math.floor(n/12)-1;
  $('tsol').textContent=S12[pc];$('tabc').textContent=L12[pc]+oc;$('thz').textContent=f.toFixed(1)+' Hz'+(extra||'');
  $('mneedle').style.top=(50-Math.max(-50,Math.min(50,c)))+'%';$('mneedle').classList.toggle('ok',Math.abs(c)<=5);{const mc=$('mcent');mc.style.top=$('mneedle').style.top;mc.textContent=Math.abs(c)<=5?'':c>0?'+'+c:'−'+(-c);mc.classList.toggle('ok',Math.abs(c)<=5)}
  $('mtxt').textContent=Math.abs(c)<=5?'音準':c>0?'偏高 '+c+' 音分':'偏低 '+(-c)+' 音分';
  const k=NI[pc],L1=['C','Cs','D','Ds','E','F','Fs','G','Gs','A','As','B'][pc];let src='';
  const tsrc=n>=60&&n<=84?(k>=0?notes[(oc-2)*7+k].tf:G('img/t_'+L1+oc+'.png')):n>=55&&n<60?G('img/t_'+L1+oc+'.png'):'',bsrc=n>=36&&n<=65?G('img/b_'+L1+oc+'.png'):'';
  lastP=[f,extra];
  if(clef==='both'){if(n===60||n===61){setStaff('both',G('img/t_blank.png'),G('img/b_blank.png'));const cm=$('cmid');cm.src=n===61?G('img/c_mid_s.png'):G('img/c_mid.png');cm.classList.toggle('sh',n===61);cm.hidden=false}else if(n>=60&&n<=84)setStaff('both',tsrc,G('img/b_blank.png'));else if(n>=36&&n<60)setStaff('both',G('img/t_blank.png'),bsrc);else blankStaff()}
  else if(clef==='treble'){if(tsrc)setStaff('one',tsrc);else blankStaff()}
  else{if(bsrc)setStaff('one',bsrc);else blankStaff()}
  {const lo=clef==='treble'?55:36,hi=clef==='bass'?65:84;setArrow(n>hi?'up':n<lo?'down':'')}
  tdim(false)};
const setStaff=(m,a,b,msg)=>{$('cmid').hidden=true;const one=$('timg'),gs=$('gstaff');one.hidden=m!=='one';gs.hidden=m!=='both';$('tnone').hidden=!!m;if(m==='one'&&one.getAttribute('src')!==a)one.src=a;if(m==='both'){if($('gimgT').getAttribute('src')!==a)$('gimgT').src=a;if($('gimgB').getAttribute('src')!==b)$('gimgB').src=b}if(!m&&msg)$('tnone').textContent=msg};
const blankStaff=()=>{if(clef==='both')setStaff('both',G('img/t_blank.png'),G('img/b_blank.png'));else setStaff('one',clef==='treble'?G('img/t_blank.png'):G('img/b_blank.png'))};
const setArrow=d=>{const a=$('oarr');a.className='oarr'+(d?' '+d:'');a.hidden=!d;if(d){const f=d==='down'?'down':'up';if(clef==='both')$(f==='down'?'gimgB':'gimgT').src=G('img/'+(f==='down'?'b':'t')+'_'+f+'.png');else $('timg').src=G('img/'+(clef==='treble'?'t':'b')+'_'+f+'.png')}};
const clearNote=()=>{lastP=null;blankStaff();setArrow('')};
const stopMic=()=>{clearNote();$('twhy').textContent='';$('twhy').className='twhy';wHold=0;wRun=0;if(mic)mic.getTracks().forEach(t=>t.stop());mic=null;clearInterval(tIv);setVol(null);$('tgo').textContent='開始收音';$('tgo').setAttribute('aria-pressed','false');tdim(true)};
clearNote();
$('tgo').addEventListener('click',async()=>{if(mic){stopMic();return}if(mOn)mStop();
  try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();AC.resume();
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)throw new Error('no');
    mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
    const src=AC.createMediaStreamSource(mic);an=AC.createAnalyser();an.fftSize=2048;src.connect(an);tbuf=new Float32Array(2048);hist=[];tdat.length=0;an.smoothingTimeConstant=0.3;fbuf=new Float32Array(an.frequencyBinCount);lastSpec=null;clearNote();tdim(true);
    $('tgo').textContent='停止收音';$('tgo').setAttribute('aria-pressed','true');$('tmsg').textContent='';$('thz').textContent='對著麥克風唱或彈一個音';
    tLoop=()=>{an.getFloatTimeDomainData(tbuf);const db=setVol(tbuf);const f=detect(tbuf,AC.sampleRate);tdat.push({t:performance.now(),m:f>0?69+12*Math.log2(f/REF):null,db});an.getFloatFrequencyData(fbuf);lastSpec={d:fbuf.slice(),sr:AC.sampleRate,n:an.fftSize,f0:f};drawCh();if(f>0){hist.push(f);if(hist.length>5)hist.shift();const s=[...hist].sort((x,y)=>x-y);showPitch(s[s.length>>1]);wRun++;setWhy('聽到了・已持續 '+(wRun*TIV/1000).toFixed(2)+' 秒','ok')}else{hist=[];tdim(true);
      if(wRun){const sh=wRun*TIV<150,d=(wRun*TIV/1000).toFixed(2);setWhy(sh?'剛才的音太短：只聽到 '+d+' 秒':'上一個音持續 '+d+' 秒',sh?'bad':'',2500);wRun=0}
      else if(whyD==='quiet'){if(db>THR-15)setWhy('太小聲：'+Math.round(db)+' dB（要 '+String(THR).replace('-','−')+' dB 以上才聽得到）','bad',2500);else setWhy('等待聲音…','')}
      else if(whyD==='unclear')setWhy('有聲音（'+Math.round(db)+' dB）但聽不出音高：可能太短、不穩或有雜音','bad',2500);
      else if(whyD==='range')setWhy('音太高或太低，超出偵測範圍','bad',2500)}};tIv=setInterval(tLoop,TIV)}
  catch(err){mic=null;$('tmsg').textContent='這裡沒辦法使用麥克風（網頁環境或瀏覽器不允許）。請用 HTTPS 網址打開這個網頁，並允許使用麥克風。'}});
$('tin')&&$('tin').addEventListener('change',async e=>{const file=e.target.files[0];e.target.value='';if(!file)return;if(mic)stopMic();$('tmsg').textContent='分析中…';
  try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const au=await AC.decodeAudioData(await file.arrayBuffer());const dd=au.getChannelData(0),sr=au.sampleRate,W=2048,H=1024;
    const total=Math.max(1,Math.floor((dd.length-W)/H)),step=Math.max(1,Math.ceil(total/300)),fs=[];
    for(let i=0;i*H+W<=dd.length;i+=step){const f=detect(dd.subarray(i*H,i*H+W),sr);if(f>0)fs.push(f)}
    if(!fs.length){$('tmsg').textContent='這段錄音裡聽不出清楚的音高，靠近一點、只發一個音再錄一次試試。';return}
    const cnt={};for(const f of fs){const n=Math.round(69+12*Math.log2(f/REF));(cnt[n]=cnt[n]||[]).push(f)}
    const best=Object.values(cnt).sort((x,y)=>y.length-x.length)[0].sort((x,y)=>x-y);
    showPitch(best[best.length>>1],'（錄音裡最常出現的音）');$('tmsg').textContent='錄音長 '+au.duration.toFixed(1)+' 秒，其中 '+fs.length+' 段聽得出音高。'}
  catch(err){$('tmsg').textContent='這個檔案無法讀取，請換一個錄音檔。'}});
let demoOn=false;
let dm=64;try{const o=JSON.parse(localStorage.getItem('tunerDemoNote'));if(o&&o.p>=0&&o.p<12&&o.o>=2&&o.o<=6)dm=Math.min(84,12*(o.o+1)+o.p);if(o&&o.m>=36&&o.m<=84)dm=o.m}catch(e){}
{let h='<span class="nh"></span>'+L12.map(x=>'<span class="nh">'+(x.length>1?'':x)+'</span>').join('');for(let o=2;o<=6;o++){h+='<span class="nh nr">'+o+'</span>';for(let p=0;p<12;p++){const m=12*(o+1)+p;h+=m<=84?'<button type="button" data-m="'+m+'" aria-label="'+L12[p]+o+'"'+(L12[p].length>1?' class="bk"':'')+'>'+(L12[p].length>1?'':L12[p]+o)+'</button>':'<span></span>'}}$('nseg').innerHTML=h}
const paintN=()=>{for(const b of $('nseg').querySelectorAll('button'))b.setAttribute('aria-pressed',Number(b.dataset.m)===dm?'true':'false')};
const pickN=()=>{paintN();try{localStorage.setItem('tunerDemoNote',JSON.stringify({m:dm}))}catch(e){}demoShow()};
$('nseg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;dm=Number(b.dataset.m);pickN()});
paintN();
const demoSpec=f=>{const sr=48000,n=2048,bw=sr/n,d=new Float32Array(n/2),v=Number($('dvol').value);for(let i=0;i<d.length;i++){const fr=i*bw;let p=Math.pow(10,(-105+3*Math.sin(i*1.7)+2*Math.sin(i*0.37))/10);for(let h=1;h<=8;h++){const fh=f*h;if(fh>sr/2)break;const z=(fr-fh)/(bw*1.2);p+=Math.pow(10,(v-10-5*(h-1))/10)*Math.exp(-z*z)}d[i]=10*Math.log10(p)}lastSpec={d,sr,n,f0:f,demo:true};drawCh()};
const demoShow=()=>{if(mic)stopMic();const c=Number($('dslide').value);$('dval').textContent=c>0?'+'+c:c<0?'−'+(-c):'0';const m=dm,fq=REF*Math.pow(2,(m-69+c/100)/12);showPitch(fq,'（示範）');demoSpec(fq);$('tmsg').textContent='';demoOn=true;$('tcard').dataset.demo='1'};
$('dslide').addEventListener('input',demoShow);
$('dvol').addEventListener('input',()=>{if(mic)stopMic();const d=Number($('dvol').value);$('dvval').textContent=d<0?'−'+(-d):'0';setDb(d);$('tcard').dataset.demo='1';if(lastSpec&&lastSpec.demo)demoSpec(lastSpec.f0)});
let REF=442;try{const r=Math.round(Number(localStorage.getItem('tunerRef')));if(r>=400&&r<=480)REF=r}catch(e){}
const setRef=n=>{const v=Math.min(480,Math.max(400,Math.round(Number(n)||442)));REF=v;$('tref').value=v;try{localStorage.setItem('tunerRef',String(v))}catch(e){}if(demoOn&&!mic)demoShow()};
$('tref').value=REF;
$('tref').addEventListener('change',e=>setRef(e.target.value));
$('tfplus').addEventListener('click',e=>{e.preventDefault();setRef(REF+1)});
$('tfminus').addEventListener('click',e=>{e.preventDefault();setRef(REF-1)});
