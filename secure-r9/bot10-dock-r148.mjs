// R148: lazy independent BOT10 browsing context, own Web Worker, one-way plans to BRAIN.
export function bot10DockBrowser(){
 let dock=null,frame=null;const seen=new Map();
 function mount(){
  const anchor=document.getElementById('vrBot09TradFi52'),host=anchor?.parentElement||document.querySelector('#vr249controls .vr249grid')||document.getElementById('vr249controls');
  if(!host)return;
  if(!dock){dock=document.createElement('section');dock.id='vietBot10R148';dock.innerHTML='<header><b>BOT10 · RSI / MACD / CVD PHÂN KỲ</b><small>5 mã tự chọn · Worker riêng · không kết nối AUTO TRADE</small></header><div class="r148buttons"><button type="button" data-open>MỞ BOT10</button><a href="/bot10/index.html" target="_blank" rel="noopener">MỞ RIÊNG BOT10</a><button type="button" data-stop>ĐÓNG & DỪNG BOT10</button></div><div data-frame hidden></div><small data-status>Chưa khởi động</small>';
   const wrap=dock.querySelector('[data-frame]'),status=dock.querySelector('[data-status]');
   dock.querySelector('[data-open]').onclick=()=>{if(!frame){frame=document.createElement('iframe');frame.title='BOT10 independent divergence';frame.src='/bot10/index.html';frame.referrerPolicy='same-origin';wrap.append(frame)}wrap.hidden=!wrap.hidden&&frame.dataset.open==='1';frame.dataset.open=wrap.hidden?'0':'1';status.textContent=wrap.hidden?'Đang ẩn giao diện · nếu đã bật, BOT10 vẫn chạy':'BOT10 mở · tự chọn mã và bấm BẮT ĐẦU';};
   dock.querySelector('[data-stop]').onclick=()=>{frame?.remove();frame=null;wrap.hidden=true;seen.clear();status.textContent='BOT10 đã dừng và giải phóng Worker';};
  }
  // Match the native BOT09 host. Do not mount inside the hidden chart / brain dock.
  if(anchor?.isConnected){if(anchor.nextElementSibling!==dock)anchor.after(dock)}else if(dock.parentNode!==host)host.append(dock);
  window.vietDecisionR141?.attachSource('BOT10',dock.querySelector('.r148buttons'));
 }
 window.addEventListener('message',e=>{if(!frame||e.origin!==location.origin||e.source!==frame.contentWindow)return;const x=e.data,now=Date.now();
  if(x?.kind!=='VIET_BOT10_SCENARIOS_R148'||!window.vietDecisionR141?.sourceEnabled('BOT10')||!Array.isArray(x.plans)||x.plans.length>12||!/^[A-Z0-9_]{2,30}USDT$/.test(x.sym)||!Number.isFinite(x.at)||now-x.at>15000||x.at>now+1000||!Number.isFinite(x.price)||x.price<=0)return;
  const batch=[];for(const p of x.plans){if(p.tf!==x.tf||!['1m','3m','5m','15m','30m','1h','2h','4h','6h','8h','12h','1d'].includes(p.tf)||![1,-1].includes(p.side)||typeof p.id!=='string'||p.id.length>100||![p.entry,p.sl,p.tp1].every(v=>Number.isFinite(v)&&v>0)||p.side*(p.entry-p.sl)<=0||p.side*(p.tp1-p.entry)<=0)continue;const k=x.sym+'|'+p.id;if(seen.has(k)&&now-seen.get(k)<30000)continue;seen.set(k,now);if(seen.size>600)seen.delete(seen.keys().next().value);batch.push({tf:p.tf,side:p.side,id:p.id,entry:p.entry,sl:p.sl,tp1:p.tp1,tp2:p.tp2,tp3:p.tp3});}
  if(batch.length)window.vietDecisionR141?.deferBatch('BOT10',x.sym,batch,x.price,x.at);
 });
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();setInterval(mount,3000);
}
export function applyBot10R148(html){const js='('+bot10DockBrowser.toString()+')();';new Function(js);return html+'<style id="bot10R148Style">html body #vietBot10R148{display:block!important;grid-column:1/-1!important;box-sizing:border-box;margin:8px 0;padding:10px;border:1px solid #4fb6a1;border-radius:9px;background:#19232d;color:#d5f8ee;font:13px system-ui}#vietBot10R148 header{display:grid;gap:4px}#vietBot10R148 small{display:block;color:#adc7c8;font-size:11px;margin:5px 0}#vietBot10R148 .r148buttons{display:flex;flex-wrap:wrap;gap:5px;margin:6px 0}#vietBot10R148 button{min-height:38px;flex:1;background:#24463f;color:#def9f0;border:1px solid #5aa99c;border-radius:5px;font-size:12px}html body #vr249controls #vietBot10R148{display:block!important;visibility:visible!important;max-height:none!important;min-width:0;width:100%;overflow:visible!important}#vietBot10R148 .r148buttons a{display:grid;place-items:center;color:#def9f0;border:1px solid #5aa99c;border-radius:5px;min-height:38px;padding:0 7px;text-decoration:none}#vietBot10R148 iframe{width:100%;height:75vh;height:75svh;border:0;border-radius:5px;background:#111820}#vietBot10R148 [data-frame][hidden]{display:none!important}</style><script id="bot10R148Script">'+js+'</script>';}
