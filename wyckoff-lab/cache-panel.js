/* Read-only R182.2 cache diagnostic; no network or trade calls. */
(function(){
function init(){
if(document.getElementById('wyckoffLabPanel'))return;
const panel=document.createElement('section');panel.id='wyckoffLabPanel';panel.style.cssText='margin:12px;padding:12px;border:1px solid #64748b;border-radius:10px';
panel.innerHTML='<h3>BOT WYCKOFF — DATA LAB</h3><button type="button">Bật đọc dữ liệu</button><pre style="white-space:pre-wrap"></pre>';
document.body.appendChild(panel);const btn=panel.querySelector('button'),out=panel.querySelector('pre');let timer=null;
function tick(){try{const now=Date.now();out.textContent=['BTCUSDT','ETHUSDT'].map(symbol=>{const rows=typeof candleCache!=='undefined'?candleCache.get(symbol+'|15m'):null;const k=Array.isArray(rows)?rows.filter(x=>Number(x[6])<now).slice(-40):[];if(k.length<21||now-Number(k[k.length-1][6])>901000)return symbol+': CHỜ DỮ LIỆU M15';const total=k.reduce((a,x)=>a+Number(x[5]),0),buy=k.reduce((a,x)=>a+Number(x[9]),0);return symbol+' | '+k.length+' nến đóng | Giá '+k[k.length-1][4]+' | Delta '+(Number.isFinite(buy)&&total>0&&buy>=0&&buy<=total?((2*buy-total)/total*100).toFixed(2)+'%':'N/A');}).join('\n');}catch(e){out.textContent='DATA ERROR: '+String(e);}}
btn.onclick=()=>{if(timer!==null){clearInterval(timer);timer=null;btn.textContent='Bật đọc dữ liệu';out.textContent='Đã tắt';}else{btn.textContent='Tắt đọc dữ liệu';tick();timer=setInterval(tick,5000);}};
out.textContent='Mặc định tắt. Chưa có tín hiệu hoặc Paper Trade.';
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();