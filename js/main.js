// 頁面切換與啟動
let page='sight';try{const v=localStorage.getItem('sightPage');if(v==='tuner'||v==='embed')page=v}catch(e){}
const paintP=()=>{for(const b of $('tabs').children)b.setAttribute('aria-pressed',b.dataset.p===page?'true':'false');document.body.classList.toggle('tuner',page==='tuner');document.body.classList.toggle('embedp',page==='embed');if(page==='embed'&&!$('efr').getAttribute('src'))$('efr').src='embed.html';placeT();drawCh()};
$('tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;page=b.dataset.p;paintP();try{localStorage.setItem('sightPage',page)}catch(e){}if(page!=='sight'&&mOn)mStop();if(mic&&(page==='embed'||(page==='sight'&&view!=='mic')))stopMic()});
// 嵌入預覽頁：切換 iframe 大小並顯示嵌入程式碼
const setE=w=>{$('efr').width=w;$('efr').height=w;for(const b of $('esize').children)b.setAttribute('aria-pressed',b.dataset.w==w?'true':'false');$('ecode').textContent='<iframe src="https://davin0369.github.io/sight-reading-training/embed.html" width="'+w+'" height="'+w+'" style="border:0;border-radius:16px" title="視譜跑馬燈"></iframe>'};
$('esize').addEventListener('click',e=>{const b=e.target.closest('button');if(b)setE(b.dataset.w)});setE(360);
paintP();
$('pmid').src=G('img/c_mid.png');$('cmid').src=G('img/c_mid.png');
window.syncClef();drawNow();setInterval(tick,200);
