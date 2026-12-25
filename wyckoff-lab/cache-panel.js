/* Read-only R182.2 cache diagnostic; no network or trade calls. */
(function(){
const moduleURL=document.currentScript.src;
async function init(){
const {observe}=await import(new URL('./phases.mjs',moduleURL).href);
const {Master}=await import(new URL('./master.mjs',moduleURL).href);
const {ShadowRuntime}=await import(new URL('./shadow-runtime.mjs',moduleURL).href);
let master=new Master(), runtime=new ShadowRuntime();const live=new Map();const seen=new Map();
if(document.getElementById('wyckoffLabPanel'))return;
const panel=document.createElement('section');panel.id='wyckoffLabPanel';panel.style.cssText='margin:12px;padding:12px;border:1px solid #64748b;border-radius:10px';
panel.innerHTML='<h3>BOT WYCKOFF — PHASE LAB</h3><button type="button">Bật đọc dữ liệu</button><pre style="white-space:pre-wrap"></pre>';
document.body.appendChild(panel);const btn=panel.querySelector('button'),out=panel.querySelector('pre');let timer=null;
// Host must provide measured flow explicitly; no fallback or exchange requests.
window.addEventListener('wyckoff:host-flow',e=>{if(timer===null||document.hidden)return;const d=e.detail;if(!['BTCUSDT','ETHUSDT'].includes(d?.symbol))return;const rows=typeof candleCache!=='undefined'?candleCache.get(d.symbol+'|15m'):null;try{live.set(d.symbol,{at:Date.now(),result:runtime.feed({symbol:d.symbol,candles:rows,flow:d.flow})});}catch{runtime.clear(d.symbol);live.delete(d.symbol);}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){runtime.reset();live.clear();}});
function tick(){try{if(document.hidden)return;const now=Date.now();out.textContent=['BTCUSDT','ETHUSDT'].map(symbol=>{const rows=typeof candleCache!=='undefined'?candleCache.get(symbol+'|15m'):null;const k=Array.isArray(rows)?rows.filter(x=>Number(x[6])<now).slice(-120):[];if(k.length<21||now-Number(k[k.length-1][6])>901000)return symbol+': CHỜ DỮ LIỆU M15';if(k.some((x,i)=>i>0&&Number(x[0])-Number(k[i-1][0])!==900000))return symbol+': GAP M15';const observations=['LONG','SHORT'].map(side=>observe(k,now,side));const fresh=observations.filter(p=>['B','C','D','E'].includes(p.phase)&&p.events.at(-1)?.time===Number(k.at(-1)[0]));const phases=['LONG','SHORT'].map((side,i)=>{const p=observations[i];const e=p.events.at(-1);if(fresh.length===1&&e&&seen.get(symbol+side)!==e.time&&['B','C','D','E'].includes(p.phase)&&e.time===Number(k.at(-1)[0])){seen.set(symbol+side,e.time);master.ingest({symbol,method:1,side,stage:'WATCH',tf:'M15',ts:now,price:Number(k.at(-1)[4])});}return side+' '+p.phase+' '+(e?.event??'');}).join(' | ');const m=master.evaluate(symbol,now);const total=k.reduce((a,x)=>a+Number(x[5]),0),buy=k.reduce((a,x)=>a+Number(x[9]),0);return symbol+' | '+k.length+' nến đóng | Giá '+k[k.length-1][4]+' | '+phases+' | Master '+m.stage+' | LIVE: '+(now-(live.get(symbol)?.at??0)<=5000?JSON.stringify(live.get(symbol).result):'CHỜ HOST FLOW')+' | Delta '+(Number.isFinite(buy)&&total>0&&buy>=0&&buy<=total?((2*buy-total)/total*100).toFixed(2)+'%':'N/A');}).join('\n');}catch(e){out.textContent='DATA ERROR: '+String(e);}}
btn.onclick=()=>{if(timer!==null){clearInterval(timer);timer=null;master=new Master();runtime.reset();live.clear();seen.clear();btn.textContent='Bật đọc dữ liệu';out.textContent='Đã tắt';}else{btn.textContent='Tắt đọc dữ liệu';tick();timer=setInterval(tick,5000);}};
out.textContent='Mặc định tắt. Nhận diện pha và Master WATCH thử nghiệm; LIVE chưa nối nguồn flow; chưa có Paper Trade.';
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>init().catch(console.error),{once:true});else init().catch(console.error);
})();