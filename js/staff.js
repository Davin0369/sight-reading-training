const PN=['staff','clef_treble','clef_bass','note','ledger','sharp','flat'],PI={};
const PARTS=Promise.all(PN.map(n=>new Promise(r=>{const im=new Image();im.onload=im.onerror=()=>r();PI[n]=im;im.src='img/parts/'+n+'.png'})));
const GC={},DIA={C:0,D:1,E:2,F:3,G:4,A:5,B:6};
const comp=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,w,h);f(g);return c.toDataURL('image/png')};
const noteY=(cl,dia)=>240-(dia-(cl==='t'?34:22))*20;
const drawNote=(g,dx,y,acc,onlyLedger)=>{for(let ly=360;ly<=y;ly+=40)g.drawImage(PI.ledger,dx,ly-240);for(let ly=120;ly>=y;ly-=40)g.drawImage(PI.ledger,dx,ly-240);if(onlyLedger)return;g.drawImage(PI.note,dx,y-240);if(acc)g.drawImage(PI[acc==='s'?'sharp':'flat'],dx,y-240)};
window.__G=n=>G('img/'+n+'.png');
const G=p=>{if(GC[p])return GC[p];const m=p.match(/([^/]+)\.png$/)[1];let u;
  if(m==='c_mid'||m==='c_mid_s'){const s=m==='c_mid_s',x0=s?222:262,y0=s?180:210;u=comp(s?138:98,s?120:70,g=>{g.translate(-x0,-y0);g.drawImage(PI.ledger,0,0);drawNote(g,0,240,s?'s':'')})}
  else if(m.startsWith('strip3')){const cl=m==='strip3_b'?'b':'t';u=comp(1880,480,g=>{g.drawImage(PI.staff,200,0,1,480,12,0,1855,480);g.drawImage(PI[cl==='t'?'clef_treble':'clef_bass'],cl==='t'?-36:-32,0);for(let i=0;i<17;i++)drawNote(g,-120+100*i,400-20*i,'')})}
  else{let cl='t',dia=null,acc='',arr='';const n=m.match(/^\d\d_\w+_([A-G])(\d)$/);
    if(n)dia=+n[2]*7+DIA[n[1]];else{const q=m.match(/^([tb])_(.+)$/);cl=q[1];const r=q[2];if(r==='up'||r==='down')arr=r;else if(r!=='blank'){const z=r.match(/^([A-G])([sb]?)(\d)$/);dia=+z[3]*7+DIA[z[1]];acc=z[2]}}
    u=comp(480,480,g=>{g.drawImage(PI.staff,0,0);g.drawImage(PI[cl==='t'?'clef_treble':'clef_bass'],0,0);if(arr)drawNote(g,0,arr==='up'?80:400,'',true);if(dia!=null)drawNote(g,0,noteY(cl,dia),acc)})}
  return GC[p]=u};
// 零件圖載入完後，依序載入各頁的程式（共用同一個全域範圍）
PARTS.then(()=>{for(const f of (window.APP_SCRIPTS||['js/sight.js','js/tuner.js','js/main.js'])){const s=document.createElement('script');s.src=f;s.async=false;document.body.appendChild(s)}});
