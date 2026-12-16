// R139: passive Binance Futures order-flow analytics, isolated by source. No new sockets, orders or alerts.
export function orderFlowEngine(){
 const sum=a=>a.reduce((s,x)=>s+x,0);
 const finite=Number.isFinite;
 function book(rows){
  if(!Array.isArray(rows)||rows.length<2)return null;
  const b=[],a=[];for(const x of rows){if(!x||!finite(x.p)||x.p<=0||!finite(x.b)||!finite(x.s)||x.b<0||x.s<0||((x.b>0)===(x.s>0)))return null;(x.b>0?b:a).push({p:x.p,q:(x.b||x.s)/x.p,n:x.b||x.s});}
  b.sort((x,y)=>y.p-x.p);a.sort((x,y)=>x.p-y.p);if(!b.length||!a.length||b[0].p>=a[0].p)return null;
  return {b,a,bestB:b[0],bestA:a[0],mid:(b[0].p+a[0].p)/2};
 }
 // Standard best-quote OFI increment, base units, computed across observed snapshots.
 function increment(old,x){const b=x.bestB,p=old.bestB,a=x.bestA,q=old.bestA;
  const bid=(b.p>=p.p?b.q:0)-(b.p<=p.p?p.q:0),ask=(a.p<=q.p?a.q:0)-(a.p>=q.p?q.q:0);
  return {v:bid-ask,n:Math.abs(bid)+Math.abs(ask)};
 }
 function state(){return {prev:null,at:0,ofi:[],heat:[],heatAt:0,width:0,flow:null,flowAt:0};}
 function update(s,rows,at){
  if(!finite(at)||at<=s.at)return false;const x=book(rows);if(!x)return false;
  if(s.at&&at-s.at>5000){s.prev=null;s.ofi=[];s.heat=[];s.heatAt=0;s.width=0;}
  if(s.prev){const d=increment(s.prev,x);s.ofi.push({at,...d});}
  s.ofi=s.ofi.filter(z=>z.at>=at-30000).slice(-600);s.prev=x;s.at=at;
  if(!s.width)s.width=x.mid*.0002;
  if(at-s.heatAt>=1000){s.heatAt=at;const levels={};for(const z of [...x.b,...x.a]){const i=Math.round(z.p/s.width);levels[i]=(levels[i]||0)+z.n;}
   s.heat.push({at,levels});s.heat=s.heat.filter(z=>z.at>=at-30000).slice(-12);}
  return true;
 }
 function tape(rows,now,partial=false){
  if(!Array.isArray(rows)||!finite(now))return null;const valid=rows.filter(x=>x&&[x.t,x.p,x.b,x.s].every(finite)&&x.p>0&&x.b>=0&&x.s>=0&&((x.b>0)!==(x.s>0))&&x.t>=now-30000&&x.t<=now);
  if(!valid.length)return null;
  const sorted=valid.slice().sort((a,b)=>a.t-b.t),last=sorted.at(-1),first=sorted[0],width=last.p*.0002,levels=new Map();
  let buy=0,sell=0;for(const x of sorted){buy+=x.b;sell+=x.s;const k=Math.round(x.p/width),v=levels.get(k)||{price:k*width,b:0,s:0};v.b+=x.b;v.s+=x.s;levels.set(k,v);}
  const total=buy+sell,delta=total>0?100*(buy-sell)/total:null,move=100*(last.p-first.p)/first.p;
  const span=last.t-first.t,complete=!partial&&span>=20000&&now-last.t<=5000;
  // Heuristic only: strong aggression with limited/opposing price progress, never proof of hidden liquidity.
  const absorption=complete&&sorted.length>=30&&Math.abs(delta)>=25&&Math.abs(move)<=.08?(delta>0?'SELL_ABSORPTION_CANDIDATE':'BUY_ABSORPTION_CANDIDATE'):null;
  // R148.3: rolling 30s executed notional, same-price bins; not a candle footprint.
  const ranked=[...levels.entries()].sort((a,b)=>a[0]-b[0]),poc=ranked.slice().sort((a,b)=>(b[1].b+b[1].s)-(a[1].b+a[1].s))[0]?.[1]?.price??null;
  let buyStack=0,sellStack=0,run=0,prev=null,dir=0;
  for(const [k,v] of ranked){
   const side=v.b+v.s>=total*.01?(v.s>0&&v.b>=3*v.s?1:v.b>0&&v.s>=3*v.b?-1:0):0;
   run=side&&side===dir&&k===prev+1?run+1:side?1:0;dir=side;prev=k;
   if(side===1)buyStack=Math.max(buyStack,run);if(side===-1)sellStack=Math.max(sellStack,run);
  }
  const footprint={poc,buy,sell,buyStack:complete?buyStack:null,sellStack:complete?sellStack:null,quality:complete?'SAMPLE_OK':'PARTIAL'};
  return {footprint,at:now,last:last.t,price:last.p,delta,move,complete,count:sorted.length,absorption,width,levels:[...levels.values()].sort((a,b)=>(b.b+b.s)-(a.b+a.s)).slice(0,8).sort((a,b)=>b.price-a.price)};
 }
 async function collect(get,sym,clock=Date.now){
  const path='/fapi/v1/aggTrades?symbol='+encodeURIComponent(sym)+'&limit=1000';
  function normalize(raw){if(!Array.isArray(raw)||!raw.length||raw.length>1000)return null;const rows=[];for(const z of raw){if(!Number.isSafeInteger(z.a)||z.a<0||typeof z.m!=='boolean'||!Number.isFinite(+z.T)||!(+z.p>0)||!(+z.q>0))return null;rows.push({id:z.a,t:+z.T,p:+z.p,b:z.m?0:+z.p*+z.q,s:z.m?+z.p*+z.q:0});}rows.sort((a,b)=>a.id-b.id);if(rows.some((r,i)=>i&&(r.id!==rows[i-1].id+1||r.t<rows[i-1].t)))return null;return rows;}
  let rows=normalize(await get(path));if(!rows)return null;
  let partial=rows.length===1000&&rows[0].t>clock()-30000,pages=1;
  if(partial&&rows[0].id>0){const first=rows[0].id,prev=normalize(await get(path+'&fromId='+Math.max(0,first-1000)));pages++;
   if(prev){const before=prev.filter(z=>z.id<first);if(before.length&&before.at(-1).id===first-1){rows=before.concat(rows);partial=rows[0].t>clock()-30000;}}
  }
  const now=clock(),v=tape(rows,now,partial);if(v){v.pages=pages;v.spanMs=Math.max(0,v.last-Math.max(now-30000,rows[0].t));v.truncated=partial;}
  return v;
 }
 function read(s,now){
  const fresh=s.prev&&now-s.at<=5000&&now>=s.at;
  const recent=fresh?s.ofi.filter(z=>z.at>=now-30000):[],den=sum(recent.map(z=>z.n));
  const ofi=recent.length>=3&&den>0?100*sum(recent.map(z=>z.v))/den:null;
  const f=s.flow&&now-s.flowAt<=8000&&now-s.flow.last<=8000?s.flow:null;
  if(!fresh&&!f)return null;
  const heat=fresh?s.heat.filter(z=>z.at>=now-30000):[];
  const mid=fresh?s.prev.mid:null,center=mid?Math.round(mid/s.width):0;
  const keys=new Set(heat.flatMap(z=>Object.keys(z.levels).map(Number)));
  const rank=[...keys].map(k=>({k,total:sum(heat.map(z=>z.levels[k]||0))})).sort((a,b)=>b.total-a.total).slice(0,10).sort((a,b)=>b.k-a.k);
  const matrix=rank.map(x=>({price:x.k*s.width,values:heat.map(z=>z.levels[x.k]||0),side:x.k>center?'ASK':x.k<center?'BID':'MID'}));
  return {ofi,events:recent.length,bookAt:fresh?s.at:null,mid,spread:fresh?100*(s.prev.bestA.p-s.prev.bestB.p)/mid:null,heat:matrix,times:heat.map(z=>z.at),flow:f};
 }
 return {book,increment,state,update,tape,collect,read};
}
export function orderFlowBrowser(make){
 const states=new Map();let panel=null,timer=0,selected='';
 function publish(sym,v,at){if(!/^[A-Z0-9_]{2,30}USDT$/.test(sym)||!v||!Number.isFinite(at)||Date.now()-at>15000)return;states.delete(sym);states.set(sym,{v,at});if(states.size>48)states.delete(states.keys().next().value);}
 function snapshot(sym,now=Date.now()){const z=states.get(sym);return z&&now-z.at<=8000&&now>=z.at?z.v:null;}
 const fmt=(n,d=2)=>Number.isFinite(n)?n.toFixed(d):'—',cash=n=>Number.isFinite(n)?(n>=1e6?(n/1e6).toFixed(1)+'M':n>=1e3?(n/1e3).toFixed(1)+'K':n.toFixed(0)):'—';
 function paint(){if(!panel?.open||document.hidden)return;const now=Date.now(),sel=panel.querySelector('select'),pre=panel.querySelector('pre'),heat=panel.querySelector('[data-heat]');
  const keys=[...new Set([...states.keys(),...(window.vietLiveFootprintR150?.status()||[]).map(x=>x.sym)])].filter(k=>snapshot(k,now)||window.vietLiveFootprintR150?.snapshot(k,now)).sort();
  const sig=keys.join(';');if(sel.dataset.sig!==sig){sel.dataset.sig=sig;sel.replaceChildren();for(const k of keys){const o=document.createElement('option');o.value=k;o.textContent=k.replace('|',' · ');sel.append(o);}if(keys.includes(selected))sel.value=selected;else selected=sel.value;}
  const live=window.vietLiveFootprintR150?.snapshot(selected,now),v=snapshot(selected,now)||(live?{ofi:null,events:0,spread:null,bookAt:null,heat:[],times:[],flow:null}:null);if(!v){pre.textContent='Chưa có mẫu độc lập. Chờ SUPER BRAIN nhận kịch bản mới.';heat.replaceChildren();return;}
  const f=live?.['30s']||v.flow,lines=['OFI BBO (30s): '+fmt(v.ofi,1)+'% · '+v.events+' mẫu thay đổi','Spread: '+fmt(v.spread,4)+'% · '+(v.bookAt?'BOOK LIVE':'BOOK thiếu/cũ'),'Footprint 30s: '+(f?f.count+' giao dịch · '+(f.complete?'đủ mẫu':'mẫu chưa đủ'):'—'),'Taker Δ '+fmt(f?.delta,1)+'% · Giá Δ '+fmt(f?.move,3)+'%','Hấp thụ nghi vấn: '+(f?.absorption||'—'),'Vùng giá | mua / bán đã khớp (USDT)'];
  const fp=f?.footprint;if(fp)lines.splice(5,0,'POC mẫu '+fmt(fp.poc,5)+' · Stack M/B '+(fp.buyStack??'—')+'/'+(fp.sellStack??'—')+' · '+fp.quality);
  for(const r of f?.levels||[])lines.push(Number(r.price.toPrecision(7))+' | '+cash(r.b)+' / '+cash(r.s));
  if(live){lines.unshift(window.vietLiveFootprintBriefR150(live));for(const k of ['30s','M1','M3','M5']){const x=live[k];if(x?.complete)lines.push(k+' · POC '+fmt(x.footprint.poc,5)+' · Stack '+x.footprint.buyStack+'/'+x.footprint.sellStack+' · POC Δ '+fmt(x.pocShift,3)+'%'+(x.divergence?' · giá/Delta trái chiều':'')+(x.exhaustion?' · nghi giảm lực':'')+(x.absorption?' · '+x.absorption:''));}}const content=lines.join('\n');if(pre.textContent!==content)pre.textContent=content;
  const stamp=selected+'|'+v.times.join(',');if(heat.dataset.sig===stamp)return;heat.dataset.sig=stamp;heat.replaceChildren();
  if(!v.heat.length)return;
  const max=Math.max(1,...v.heat.flatMap(r=>r.values));const table=document.createElement('table');table.style.cssText='width:100%;table-layout:fixed;font-size:10px;border-spacing:2px;color:inherit';for(const r of v.heat){const tr=document.createElement('tr'),label=document.createElement('td');label.textContent=Number(r.price.toPrecision(6));label.style.width='66px';tr.append(label);for(const n of r.values){const td=document.createElement('td');td.title=cash(n)+' USDT';td.style.backgroundColor=n?'rgba(244,163,56,'+(0.12+.88*Math.sqrt(n/max))+')':'rgba(120,130,145,.12)';td.style.height='12px';tr.append(td);}table.append(tr);}heat.append(table);
 }
 function mount(){const host=document.getElementById('vr1')||document.getElementById('vr249controls')||document.body;if(!host)return;if(panel){if(!panel.isConnected)host.append(panel);return;}panel=document.createElement('details');panel.id='vietOrderFlowR139';panel.style.cssText='border:1px solid #43566b;border-radius:6px;padding:5px;min-width:0;max-width:100%;box-sizing:border-box';const title=document.createElement('summary');title.textContent='SUPER BRAIN V2 · ORDER FLOW';const sel=document.createElement('select');sel.style.maxWidth='100%';sel.onchange=()=>{selected=sel.value;paint()};const pre=document.createElement('pre');pre.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;max-height:220px;overflow:auto;font-size:11px';const cap=document.createElement('small');cap.textContent='Heatmap sổ lệnh quan sát · trái cũ, phải mới · màu đậm = nhiều USDT chờ. Không phải bản đồ thanh lý.';const heat=document.createElement('div');heat.dataset.heat='1';panel.append(title,sel,pre,cap,heat);host.append(panel);
  panel.addEventListener('toggle',()=>{clearInterval(timer);timer=0;if(panel.open){paint();timer=setInterval(paint,1500);}});
 }
 window.vietOrderFlowR139=Object.freeze({publish,snapshot});if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
 setInterval(mount,3000);
}
export function orderFlowSelfTest(){
 const E=orderFlowEngine(),s=E.state(),b=(q,a=2)=>[{p:100,b:q*100,s:0},{p:101,b:0,s:a*101}];
 if(!E.update(s,b(2),1000)||!E.update(s,b(4),2000)||!E.update(s,b(6),3000)||!E.update(s,b(8),4000))throw Error('R139 book fixture');
 const v=E.read(s,4000);if(v.ofi!==100||v.events!==3||v.heat.length!==2)throw Error('R139 OFI / heat fixture');
 if(E.read(s,10000)!==null||E.update(s,b(1),3000))throw Error('R139 freshness guard');
 if(!E.update(s,b(1),11000)||E.read(s,11000).ofi!==null)throw Error('R139 gap reset');
 const trades=Array.from({length:31},(_,i)=>({t:20000+i*900,p:100,b:100,s:0}));const f=E.tape(trades,48000,false);
 if(!f.complete||f.delta!==100||f.absorption!=='SELL_ABSORPTION_CANDIDATE'||E.tape(trades,48000,true).absorption!==null)throw Error('R139 tape fixture');
 if(f.footprint.poc!==100||f.footprint.buy!==3100||f.footprint.sell!==0||E.tape(trades,48000,true).footprint.buyStack!==null)throw Error('R148.3 footprint quality');
 const mix=Array.from({length:60},(_,i)=>({t:20000+i*450,p:100+(i%3)*.02,b:i%2?400:0,s:i%2?0:100}));
 // Last-price anchored bucket widths can move slightly; require at least three consecutive buckets in this fixture.
 const stack=E.tape(mix,47000,false);if(!stack.complete||stack.footprint.buyStack!==3||stack.footprint.sellStack!==0)throw Error('R148.3 stack fixture');
 const old=E.book(b(2)),next=E.book([{p:99,b:198,s:0},{p:100,b:0,s:200}]);if(E.increment(old,next).v>=0)throw Error('R139 quote movement fixture');
 return true;
}
export function applyOrderFlowR139(html){
 orderFlowSelfTest();
 // R147.1: order book and tape come from the independent worker only.
 const js='('+orderFlowBrowser.toString()+')('+orderFlowEngine.toString()+');';new Function(js);
 return html+'<script id="vietOrderFlowR139Script">'+js+'</script>';
}
