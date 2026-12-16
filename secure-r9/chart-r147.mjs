import {brainEngine} from './super-brain-r138.mjs';
import {orderFlowEngine} from './order-flow-r139.mjs';
import {marketEngineR143,marketBrowserR143} from './market-r143.mjs';
// R147: chart evidence from confirmed candles; no future pivots.
export function chartEvidenceR147(rows,atr){
 if(!Array.isArray(rows)||rows.length<21||!(atr>0))return null;
 const a=rows.slice(-100),hs=[],ls=[],n=a.length,last=a[n-1],prev=a[n-2];
 for(let i=2;i<n-2;i++){const r=a[i],w=[a[i-2],a[i-1],a[i+1],a[i+2]];if(w.every(x=>r[2]>x[2]))hs.push({i,p:r[2]});if(w.every(x=>r[3]<x[3]))ls.push({i,p:r[3]});}
 const h=hs.at(-1),l=ls.at(-1),h0=hs.at(-2),l0=ls.at(-2);
 const trend=h&&l&&h0&&l0?h.p>h0.p&&l.p>l0.p?'UP':h.p<h0.p&&l.p<l0.p?'DOWN':'MIXED':'UNKNOWN';
 let event=null;
 if(h&&prev[4]<=h.p&&last[4]>h.p)event={dir:1,type:trend==='DOWN'?'CHoCH':trend==='UP'?'BOS':'BREAK',level:h.p};
 if(l&&prev[4]>=l.p&&last[4]<l.p)event={dir:-1,type:trend==='UP'?'CHoCH':trend==='DOWN'?'BOS':'BREAK',level:l.p};
 const project=(x,y)=>{if(!x||!y||y.i-x.i<3||n-1-y.i>40)return null;const slope=(y.p-x.p)/(y.i-x.i),p=y.p+slope*(n-1-y.i);return p>0&&Number.isFinite(p)?{p,slope}:null;};
 const fvg=[];for(let i=Math.max(2,n-35);i<n;i++){const x=a[i-2],y=a[i];if(y[3]-x[2]>.1*atr){const low=x[2],high=Math.min(y[3],...a.slice(i+1).map(z=>z[3]));if(high>low)fvg.push({dir:1,low,high});}if(x[3]-y[2]>.1*atr){const high=x[3],low=Math.max(y[2],...a.slice(i+1).map(z=>z[2]));if(high>low)fvg.push({dir:-1,low,high});}}
 const span=last[2]-last[3],upper=last[2]-Math.max(last[1],last[4]),lower=Math.min(last[1],last[4])-last[3],wick=span>0&&lower/span>=.55?'LOW':span>0&&upper/span>=.55?'HIGH':null;
 const q=a.slice(-21,-1).reduce((s,r)=>s+r[6],0)/20,volume=q>0?last[6]/q:null;
 return {trend,event,swingH:h?.p??null,swingL:l?.p??null,upperLine:project(h0,h),lowerLine:project(l0,l),fvg:fvg.slice(-6),wick,volume,at:last[5]};
}
// R147.1: Dedicated browser worker. No access to bot globals, sockets or candle cache.
export function independentBrainWorkerR1471(makeBrain,makeFlow,makeMarket,marketRuntime){
 const B=makeBrain(),F=makeFlow(),window=self;
 // marketRuntime is serialized with its own lexical window alias below.
 const jobs=new Map(),last=new Map(),flowStates=new Map(),marketJobs=new Map();let running=false,next=0,paused=0,requests=0,errors=0,completed=0;
 const valid=(sym,tf)=>/^[A-Z0-9_]{2,30}USDT$/.test(sym)&&!!B.spans[tf];
 const f='https://fapi.binance.com',sleep=ms=>new Promise(r=>setTimeout(r,ms));
 const status=()=>postMessage({kind:'stats',requests,errors,completed,pending:jobs.size,paused:Date.now()<paused});
 async function get(path){if(Date.now()<paused)throw Error('API cooldown');requests++;const r=await fetch(f+path,{cache:'no-store',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(4500)});if(r.status===418||r.status===429){paused=Date.now()+Math.max(120000,Number(r.headers.get('Retry-After')||0)*1000||0);throw Error('API '+r.status);}if(!r.ok)throw Error('HTTP '+r.status);return r.json();}
 function enqueue(x){if(!valid(x.sym,x.tf))return;const k=x.sym+'|'+x.tf,now=Date.now();if(jobs.has(k)){const z=jobs.get(k);if(x.priority<z.priority)z.priority=x.priority;z.flow=z.flow||!!x.flow;return;}if(jobs.size>=18){postMessage({kind:'done',sym:x.sym,tf:x.tf});return;}if(now-(last.get(k)||0)<15000||now<paused){postMessage({kind:'done',sym:x.sym,tf:x.tf});return;}jobs.set(k,{sym:x.sym,tf:x.tf,priority:x.priority===0?0:x.priority===1?1:2,at:now,flow:!!x.flow});status();}
 async function flow(sym){
  const s=flowStates.get(sym)||F.state();flowStates.set(sym,s);if(flowStates.size>12)flowStates.delete(flowStates.keys().next().value);
  const p=encodeURIComponent(sym);
  try{const x=await get('/fapi/v1/depth?symbol='+p+'&limit=20'),at=Date.now();
   const book=[...(x.bids||[]).map(z=>({p:+z[0],b:+z[0]*+z[1],s:0})),...(x.asks||[]).map(z=>({p:+z[0],b:0,s:+z[0]*+z[1]}))];F.update(s,book,at);
   const sample=await F.collect(get,sym),t=Date.now();s.flow=sample;s.flowAt=t;
   const v=F.read(s,t);if(v)postMessage({kind:'flow',sym,v,at:t});
  }catch{errors++;}
 }
 async function drain(){if(running||Date.now()<next||Date.now()<paused||!jobs.size)return;const [k,x]=[...jobs].sort((a,b)=>a[1].priority-b[1].priority||a[1].at-b[1].at)[0];jobs.delete(k);if(Date.now()-x.at>30000){postMessage({kind:'done',sym:x.sym,tf:x.tf});return;}running=true;last.set(k,Date.now());if(last.size>180)last.delete(last.keys().next().value);next=Date.now()+2000;
  try{const a=await get('/fapi/v1/klines?symbol='+encodeURIComponent(x.sym)+'&interval='+x.tf+'&limit=100'),t=Date.now(),v=B.analyze(a,x.tf,t);if(!v)throw Error('Invalid/stale candles');completed++;postMessage({kind:'chart',sym:x.sym,tf:x.tf,v,rows:a,at:t});if(x.flow&&Date.now()>=paused)await flow(x.sym);}
  catch{errors++}finally{running=false;postMessage({kind:'done',sym:x.sym,tf:x.tf});status();}}
 marketRuntime(makeMarket);const M=window.vietMarketR143;
 function market(sym){if(!/^[A-Z0-9_]{2,30}USDT$/.test(sym)||marketJobs.has(sym))return;const hit=M.ensure(sym);if(hit){postMessage({kind:'market',sym,v:hit});return;}if(!M.pending(sym)){postMessage({kind:'marketDone',sym});return;}marketJobs.set(sym,Date.now());}
 setInterval(()=>{void drain();for(const [sym,t] of marketJobs){const v=M.cached(sym);if(v||!M.pending(sym)||Date.now()-t>12000){if(v)postMessage({kind:'market',sym,v});marketJobs.delete(sym);postMessage({kind:'marketDone',sym});}}},750);
 self.onmessage=e=>{const x=e.data;if(x?.kind==='chart')enqueue(x);else if(x?.kind==='market')market(x.sym);};postMessage({kind:'ready'});
}
export function chartBrowserR147(code,makeMarket){
 const pending=new Map(),retry=new Map(),marketCache=new Map(),marketPending=new Map();let w=null,ready=false,metrics={requests:0,errors:0,completed:0,pending:0,paused:false},state='Đang nạp Worker riêng';const M=makeMarket();
 const valid=(sym,tf)=>/^[A-Z0-9_]{2,30}USDT$/.test(sym)&&/^(1m|3m|5m|15m|30m|1h|2h|4h|6h|8h|12h|1d|1w)$/.test(tf);
 function send(x){if(!w)return false;try{w.postMessage(x);return true}catch{return false}}
 function ensure(sym,tf,now=Date.now(),priority=0,flow=false,force=false){if(!valid(sym,tf)||!w)return false;const k=sym+'|'+tf;if(pending.has(k))return true;const chart=window.vietSuperBrainR138?.snapshot(sym,tf,now),tape=window.vietOrderFlowR139?.snapshot(sym,now)?.flow;if(!force&&chart&&(!flow||tape&&now>=tape.last&&now-tape.last<=8000))return false;if(now-(retry.get(k)||0)<15000||pending.size>=18)return false;if(!send({kind:'chart',sym,tf,priority,flow}))return false;pending.set(k,now);retry.set(k,now);if(retry.size>180)retry.delete(retry.keys().next().value);return true;}
 function prepare(sym,tf,now,price){try{window.vietLiveFootprintR150?.watch(sym,'BRAIN',600000)}catch{}const lf=window.vietLiveFootprintR150?.snapshot(sym,now)?.['30s'],need=!!window.vietConsensusR149?.health(sym,tf,price,now),main=ensure(sym,tf,now,0,!lf?.complete,need),high=['15m','1h','4h','1d'].find(t=>({'15m':900000,'1h':3600000,'4h':14400000,'1d':86400000}[t])>({'1m':60000,'3m':180000,'5m':300000,'15m':900000,'30m':1800000,'1h':3600000,'2h':7200000,'4h':14400000,'6h':21600000,'8h':28800000,'12h':43200000,'1d':86400000,'1w':604800000}[tf]));
  const h=high?ensure(sym,high,now,1):false,c= tf==='5m'?false:ensure(sym,'5m',now,1);return main;}
 function marketEnsure(sym,now=Date.now()){const v=marketCache.get(sym);if(v&&now-v.at<=90000)return v;if(!w||marketPending.has(sym)||marketPending.size>=3)return null;if(send({kind:'market',sym})){marketPending.set(sym,now);}return null;}
 window.vietMarketR143=Object.freeze({ensure:marketEnsure,cached:(sym,now=Date.now())=>{const v=marketCache.get(sym);return v&&now-v.at<=90000?v:null},pending:s=>marketPending.has(s),correlation:M.correlation,stats:()=>({requests:metrics.requests,active:marketPending.size,cache:marketCache.size,paused:metrics.paused})});
 window.vietChartR147=Object.freeze({ensure,prepare,pending:(s,t)=>pending.has(s+'|'+t),stats:()=>({...metrics,ready,state})});
 try{const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));try{w=new Worker(url,{name:'SUPER-BRAIN-R147.2'})}finally{URL.revokeObjectURL(url)};w.onmessage=e=>{const x=e.data,now=Date.now(),k=x.sym+'|'+x.tf;
  if(x.kind==='ready'){ready=true;state='Worker độc lập sẵn sàng';}else if(x.kind==='stats')metrics=x;else if(x.kind==='chart'){window.vietSuperBrainR138?.publish(x.sym,x.tf,x.v,x.rows,x.at);}else if(x.kind==='done')pending.delete(k);else if(x.kind==='flow')window.vietOrderFlowR139?.publish(x.sym,x.v,x.at);else if(x.kind==='market'){marketCache.delete(x.sym);marketCache.set(x.sym,x.v);if(marketCache.size>60)marketCache.delete(marketCache.keys().next().value);marketPending.delete(x.sym);}else if(x.kind==='marketDone')marketPending.delete(x.sym);
 };w.onerror=()=>{state='Worker riêng lỗi · không dùng tài nguyên bot gốc';ready=false;w?.terminate();w=null;pending.clear();marketPending.clear();};}catch{state='Không tạo được Worker riêng · không dùng dữ liệu bot gốc';}
 // Continue observing registered simulations using independent candles only.
 let cursor=0;setInterval(()=>{const now=Date.now();for(const [k,t] of pending)if(now-t>35000)pending.delete(k);for(const [k,t] of marketPending)if(now-t>15000)marketPending.delete(k);const watch=[...new Map([...(window.vietOutcomeR145?.watch()||[]),...(window.vietConsensusR149?.watch()||[])].map(x=>[x.sym+'|'+x.tf,x])).values()];if(watch.length&&pending.size<4){const a=watch[cursor++%watch.length];ensure(a.sym,a.tf,now,2,false);}},10000);
}
export function chartSelfTestR147(){
 const rows=Array.from({length:25},(_,i)=>[i,100,101,99,100,i,100,50]);rows[18]=[18,100,105,99,100,18,100,50];rows[24]=[24,100,107,100,106,24,200,100];const c=chartEvidenceR147(rows,2);if(c.event?.dir!==1||c.event.level!==105||c.volume!==2||c.swingH!==105)throw Error('R147 confirmed swing');if(chartEvidenceR147(rows.slice(0,10),2)!==null)throw Error('R147 insufficient chart');return true;
}
export function applyChartR147(html){chartSelfTestR147();const worker='const window=self;('+independentBrainWorkerR1471.toString()+')('+brainEngine.toString()+','+orderFlowEngine.toString()+','+marketEngineR143.toString()+','+marketBrowserR143.toString()+');';new Function(worker);const js='('+chartBrowserR147.toString()+')('+JSON.stringify(worker)+','+marketEngineR143.toString()+');';new Function(js);return html+'<script id="vietChartR147Script">'+js+'</script>';}
