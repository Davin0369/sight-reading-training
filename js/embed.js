// 嵌入版：2×2 跑馬燈。四張卡依順時針輪流換題，換題後過一段時間才顯示唱名。
// 網址參數（都可省略）：clef=t|b（高音譜／低音譜，預設 t）、step=每張換題間隔秒數（預設 2）、delay=答案延遲秒數（預設 1.5）、ans=sol|abc（唱名／音名，預設 sol）
{
const q=new URLSearchParams(location.search);
const clef=q.get('clef')==='b'?'b':'t';
const step=Math.max(0.5,Number(q.get('step'))||2),delay=Math.max(0,Number(q.get('delay')??1.5));
const ans=q.get('ans')==='abc'?'abc':'sol';
const SO={C:'Do',D:'Re',E:'Mi',F:'Fa',G:'Sol',A:'La',B:'Si'},LS='CDEFGAB';
// 高音譜 A3～C6、低音譜 C2～E4（跟視譜練習頁一樣）
const pool=[];for(let o=2;o<=6;o++)for(const l of LS){const d=o*7+LS.indexOf(l);if(clef==='t'?(d>=3*7+5&&d<=6*7):(d>=2*7&&d<=4*7+2))pool.push(l+o)}
const grid=document.getElementById('grid'),cards=[],used=[];
for(let i=0;i<4;i++){const c=document.createElement('div');c.className='c';c.innerHTML='<img alt=""><b></b>';grid.appendChild(c);cards.push(c)}
const ORDER=[0,1,3,2];// 順時針：左上→右上→右下→左下
const timers=[];
const deal=i=>{const c=cards[i];const others=cards.map(x=>x.dataset.n).filter(Boolean);let p=pool.filter(n=>!others.includes(n));if(!p.length)p=pool;const n=p[Math.floor(Math.random()*p.length)];
  c.dataset.n=n;c.querySelector('img').src=G('img/'+clef+'_'+n+'.png');c.querySelector('img').alt='五線譜上的一個音';
  const b=c.querySelector('b');b.textContent=ans==='abc'?n:SO[n[0]];c.classList.remove('show','pop');void c.offsetWidth;c.classList.add('pop');
  clearTimeout(timers[i]);if(delay>0)timers[i]=setTimeout(()=>c.classList.add('show'),delay*1000);else c.classList.add('show')};
// 一開始四張都發好、答案都顯示
for(let i=0;i<4;i++){deal(i);clearTimeout(timers[i]);cards[i].classList.add('show')}
let k=0;
setInterval(()=>{const i=ORDER[k%4];cards.forEach(c=>c.classList.remove('now'));cards[i].classList.add('now');deal(i);k++},step*1000);
}
