/* Read-only R182.2 cache diagnostic; no network or trade calls. */
(function(){
const moduleURL=document.currentScript.src;
async function init(){
const {observe}=await import(new URL('./phases.mjs',moduleURL).href);
if(document.getElementById('wyckoffLabPanel'))return;
const panel=document.createElement('section');panel.id='wyckoffLabPanel';panel.style.cssText='margin:12px;padding:12px;border:1px solid #64748b;border-radius:10px';
panel.innerHTML='<h3>BOT WYCKOFF — PHASE LAB</h3><button type="button">Bật đọc dữ liệu</button><pre style="white-space:pre-wrap"></pre>';
document.body.appendChild(panel);const btn=panel.querySelector('button'),out=panel.querySelector('pre');let timer=null;
function tick(){try{const now=Date.now();out.textContent=['BTCUSDT','ETHUSDT'].map(symbol=>{const rows=typeof candleCache!=='undefined'?candleCache.get(symbol+'|15m'):null;const k=Array.isArray(rows)?rows.filter(x=>Number(x[6])<now).slice(-40):[];if(k.length<21||now-Number(k[k.length-1][6])>901000)return symbol+': CHỜ DỮ LIỆU M15';if(k.some((x,i)=>i>0&&Number(x[0])-Number(k[i-1][0])!==900000))return symbol+': GAP M15';const phases=['LONG','SHORT'].map(side=>{const p=observe(k,now,side);return side+' '+p.phase+' '+(p.events.at(-1)?.event??'');}).join(' | ');const total=k.reduce((a,x)=>a+Number(x[5]),0),buy=k.reduce((a,x)=>a+Number(x[9]),0);return symbol+' | '+k.length+' nến đóng | Giá '+k[k.length-1][4]+' | '+phases+' | Delta '+(Number.isFinite(buy)&&total>0&&buy>=0&&buy<=total?((2*buy-total)/total*100).toFixed(2)+'%':'N/A');}).join('\n');}catch(e){out.textContent='DATA ERROR: '+String(e);}}
btn.onclick=()=>{if(timer!==null){clearInterval(timer);timer=null;btn.textContent='Bật đọc dữ liệu';out.textContent='Đã tắt';}else{btn.textContent='Tắt đọc dữ liệu';tick();timer=setInterval(tick,5000);}};
out.textContent='Mặc định tắt. Nhận diện pha thử nghiệm; chưa có Paper Trade.';
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>init().catch(console.error),{once:true});else init().catch(console.error);
})();