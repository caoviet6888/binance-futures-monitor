// Public USD-M aggregate trades. No account API, key, order or Telegram access.
export function makeLiveFootprintR150({clock=Date.now,Socket=WebSocket,maxSymbols=8,maxRows=18000}={}){
 const states=new Map(),valid=s=>/^[A-Z0-9_]{2,30}USDT$/.test(s);
 const windows=[30000,60000,180000,300000],names=['30s','M1','M3','M5'];
 function clear(s){s.rows=[];s.head=0;s.first=0;s.lastId=null;s.last=0;s.memo=null;s.memoAt=0;}
 function close(s){const ws=s.ws;s.ws=null;try{ws?.close()}catch{}clear(s);}
 function ingest(s,z,t){
  if(z?.e!=='aggTrade'||z.s!==s.sym||!Number.isSafeInteger(z.a)||z.a<0||typeof z.m!=='boolean'||!Number.isFinite(+z.T)||+z.T>t+1000||+z.T<t-15000||!(+z.p>0)||!(+z.q>0)||!Number.isFinite(+z.p*+z.q))return false;
  if(s.lastId!==null&&z.a<=s.lastId)return false;
  if(s.lastId!==null&&(z.a!==s.lastId+1||+z.T<s.last))clear(s);
  if(!s.first)s.first=+z.T;
  s.lastId=z.a;s.last=+z.T;s.rows.push({t:+z.T,p:+z.p,b:z.m?0:+z.p*+z.q,s:z.m?+z.p*+z.q:0});
  while(s.head<s.rows.length&&(s.rows[s.head].t<t-300000||s.rows.length-s.head>maxRows))s.head++;
  if(s.head>4096){s.rows=s.rows.slice(s.head);s.head=0;}
  return true;
 }
 function connect(s){if(s.ws||clock()<s.retry)return;let ws;try{ws=new Socket('wss://fstream.binance.com/market/ws/'+s.sym.toLowerCase()+'@aggTrade');}catch{s.retry=clock()+15000;return;}
  s.ws=ws;s.connectedAt=clock();s.state='CONNECTING';ws.onopen=()=>{if(s.ws===ws){s.state='WARMUP';s.retry=0;}};
  ws.onmessage=e=>{if(s.ws!==ws)return;try{const z=JSON.parse(e.data);if(ingest(s,z,clock()))s.state='LIVE';}catch{}};
  const disconnected=()=>{if(s.ws!==ws)return;close(s);s.state='RECONNECT';s.retry=clock()+Math.min(60000,Math.max(5000,s.backoff||5000));s.backoff=Math.min(60000,(s.backoff||5000)*2);};ws.onerror=disconnected;ws.onclose=disconnected;
 }
 function maintain(){const t=clock();for(const [sym,s] of states){for(const [owner,until] of s.owners)if(until<=t)s.owners.delete(owner);if(!s.owners.size){close(s);states.delete(sym);continue;}
  if(s.ws&&((s.last&&t-s.last>20000)||(!s.last&&t-s.connectedAt>20000))){close(s);s.state='RECONNECT';s.retry=t+5000;}if(!s.ws)connect(s);}}
 function watch(sym,owner='BRAIN',ttl=600000){if(!valid(sym)||typeof owner!=='string'||owner.length>64)return false;let s=states.get(sym);if(!s){maintain();if(states.size>=maxSymbols)return false;s={sym,owners:new Map(),ws:null,retry:0,state:'CONNECTING'};clear(s);states.set(sym,s);}s.owners.set(owner,clock()+Math.min(900000,Math.max(10000,ttl)));connect(s);return true;}
 function release(owner){for(const [sym,s] of states){s.owners.delete(owner);if(!s.owners.size){close(s);states.delete(sym);}}}
 function measure(s,t,ms){
  const start=t-ms,rows=s.rows,tail=rows.at(-1);if(!tail||tail.t>t||t-tail.t>5000)return null;
  const width=tail.p*.0002,levels=new Map();let buy=0,sell=0,first=null,last=null,count=0,priorB=0,priorS=0,priorLast=null,newFirst=null,priorLevels=new Map();
  for(let i=s.head;i<rows.length;i++){const r=rows[i];if(r.t<start||r.t>t)continue;first??=r;last=r;count++;buy+=r.b;sell+=r.s;const k=Math.round(r.p/width),v=levels.get(k)||{price:k*width,b:0,s:0};v.b+=r.b;v.s+=r.s;levels.set(k,v);
   if(r.t<t-ms/2){priorB+=r.b;priorS+=r.s;priorLast=r;const q=priorLevels.get(k)||0;priorLevels.set(k,q+r.b+r.s);}else newFirst??=r;
  }
  if(!count||!last||!(buy+sell>0))return null;
  const oldest=rows[s.head]?.t||t,coverage=Math.min(ms,Math.max(0,t-Math.max(s.first,oldest)));
  const complete=coverage>=ms-1000&&count>=10&&t-last.t<=5000;
  const total=buy+sell,delta=100*(buy-sell)/total,move=100*(last.p-first.p)/first.p,ranked=[...levels.entries()].sort((a,b)=>a[0]-b[0]),poc=ranked.slice().sort((a,b)=>(b[1].b+b[1].s)-(a[1].b+a[1].s))[0]?.[1]?.price??null;
  let buyStack=0,sellStack=0,run=0,prev=null,dir=0;for(const [k,v] of ranked){const side=v.b+v.s>=total*.01?(v.s>0&&v.b>=3*v.s?1:v.b>0&&v.s>=3*v.b?-1:0):0;run=side&&side===dir&&k===prev+1?run+1:side?1:0;dir=side;prev=k;if(side===1)buyStack=Math.max(buyStack,run);if(side===-1)sellStack=Math.max(sellStack,run);}
  const absorption=complete&&count>=30&&Math.abs(delta)>=25&&Math.abs(move)<=.08?(delta>0?'SELL_ABSORPTION_CANDIDATE':'BUY_ABSORPTION_CANDIDATE'):null;
  const divergence=complete&&Math.abs(delta)>=20&&Math.abs(move)>=.03&&Math.sign(delta)!==Math.sign(move)?'PRICE_DELTA_OPPOSITE':null;
  const priorPoc=[...priorLevels].sort((a,b)=>b[1]-a[1])[0]?.[0];
  const pocShift=complete&&Number.isFinite(priorPoc)?100*(poc-priorPoc*width)/(priorPoc*width):null;
  const recent=total-priorB-priorS,prior=priorB+priorS,exhaustion=complete&&prior>0&&recent<prior*.45&&priorLast&&newFirst&&Math.abs(100*(last.p-newFirst.p)/newFirst.p)<.05?'VOLUME_DECELERATION_CANDIDATE':null;
  return {source:'WS',windowMs:ms,at:t,last:last.t,price:last.p,count,spanMs:coverage,complete,delta,move,absorption,divergence,pocShift,exhaustion,truncated:coverage<ms-1000,footprint:{poc,buy,sell,buyStack:complete?buyStack:null,sellStack:complete?sellStack:null,quality:complete?'LIVE_OK':'WARMUP'},levels:[...levels.values()].sort((a,b)=>(b.b+b.s)-(a.b+a.s)).slice(0,8).sort((a,b)=>b.price-a.price)};
 }
 function snapshot(sym,t=clock()){const s=states.get(sym);if(!s||!s.ws||!s.last||t<s.last||t-s.last>5000)return null;if(s.memo&&t-s.memoAt<1000&&t>=s.memoAt)return s.memo;const out={};for(let i=0;i<windows.length;i++)out[names[i]]=measure(s,t,windows[i]);s.memo=out;s.memoAt=t;return out;}
 // Summarize only observed trades inside the requested candle and price bands.
 function zones(sym,start,end,low,high,t=clock()){
  const s=states.get(sym),from=Math.max(start,t-60000),until=Math.min(t,end)
  if(!s?.ws||!(high>low&&low>0&&until>from)||t-s.last>5000||s.last>t)return null
  const bottom=low+.2*(high-low),top=high-.2*(high-low)
  let buy=0,sell=0,bb=0,bs=0,tb=0,ts=0,n=0,early=0,late=0,eb=0,lb=0
  for(let i=s.rows.length-1;i>=s.head;i--){
   const x=s.rows[i]
   if(x.t<from)break
   if(x.t>until)continue
   if(x.p<low||x.p>high)return null
   n++;buy+=x.b;sell+=x.s
   if(x.t<(from+until)/2){early+=x.s;eb+=x.b}else{late+=x.s;lb+=x.b}
   if(x.p<=bottom){bb+=x.b;bs+=x.s}
   if(x.p>=top){tb+=x.b;ts+=x.s}
  }
  const span=until-from
  if(span<10000||n<10||s.rows[s.head]?.t>from+1000||until-s.last>5000||!(buy+sell>0))return null
  return {buy,sell,bb,bs,tb,ts,n,span,bottom,top,early,late,eb,lb}
 }
 function status(){return [...states.values()].map(s=>({sym:s.sym,state:s.state,count:s.rows.length-s.head,age:s.last?Math.max(0,clock()-s.last):null}));}
 function stop(){for(const s of states.values())close(s);states.clear();}
 return Object.freeze({watch,release,maintain,snapshot,status,stop,zones});
}
export function liveFootprintBriefR150(v){if(!v)return 'FP LIVE: chưa có mẫu mới';return ['30s','M1','M3','M5'].map(k=>{const f=v[k];return k+' '+(!f?'—':f.complete?'Δ '+f.delta.toFixed(1)+'% · '+f.count+' mẫu':'đang tích lũy '+Math.floor(f.spanMs/1000)+'s / '+Math.floor(f.windowMs/1000)+'s');}).join(' | ');}
