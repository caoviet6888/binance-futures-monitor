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

export function createFootprintReader({fetcher=fetch,clock=Date.now,onUpdate=()=>{}}={}){
 const E=orderFlowEngine(),cache=new Map(),attempts=new Map();let busy=false,pause=0,generation=0,controller=null;
 function reset(){generation++;controller?.abort();cache.clear();attempts.clear();pause=0;onUpdate();}
 function snapshot(sym,now=clock()){const f=cache.get(sym);return f&&now>=f.last&&now-f.last<=8000&&now-f.at<=8000?f:null;}
 async function sample(sym){
  const at=clock();if(busy||at<pause||!/^[A-Z0-9_]{2,30}USDT$/.test(sym)||at-(attempts.get(sym)??-Infinity)<15000)return;
  attempts.set(sym,at);if(attempts.size>5)attempts.delete(attempts.keys().next().value);
  const g=generation,own=new AbortController();controller=own;busy=true;const timer=setTimeout(()=>own.abort(),4500);
  try{
   const f=await E.collect(async path=>{const r=await fetcher('https://fapi.binance.com'+path,{cache:'no-store',credentials:'omit',signal:own.signal});if(g!==generation)throw Error('cancelled');if(r.status===418||r.status===429)pause=clock()+Math.max(120000,(Number(r.headers.get('Retry-After'))||0)*1000);if(!r.ok)throw Error('HTTP '+r.status);return r.json();},sym,clock);if(g!==generation)return;
   if(f){cache.set(sym,f);if(cache.size>5)cache.delete(cache.keys().next().value);}
  }catch{}finally{clearTimeout(timer);if(controller===own)controller=null;busy=false;if(g===generation)onUpdate();}
 }
 return {sample,snapshot,reset};
}
export function footprintBrief(f,side){
 if(!f?.complete||!f.footprint)return f?'FP30s: '+f.count+' mẫu / '+((f.spanMs||0)/1000).toFixed(1)+'s · '+(f.truncated?'chạm giới hạn mẫu':'chưa đủ thời lượng')+' · không kết luận':'FP30s: chưa có mẫu mới';
 const x=f.footprint,abs=f.absorption==='BUY_ABSORPTION_CANDIDATE'?' · nghi hấp thụ bán':f.absorption==='SELL_ABSORPTION_CANDIDATE'?' · nghi hấp thụ mua':'';
 const context=side===1||side===-1?' · Delta '+(side*f.delta>20?'cùng chiều':side*f.delta< -20?'ngược chiều':'trung tính'):'';
 return 'FP30s Δ '+f.delta.toFixed(1)+'% · POC '+Number(x.poc.toPrecision(7))+' · Stack M/B '+x.buyStack+'/'+x.sellStack+abs+context+' · quan sát';
}
