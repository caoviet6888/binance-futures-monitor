// Pure, bounded per-symbol stream reducer. Window edges are UTC seconds.
export function tape14(){
 const periods=[1,5,15,30,60,180,300]
 const e=(a,n,c)=>a+(c-a)*2/(n+1)
 const state=()=>({bins:new Map(),last:-1,seen:0,start:0,k:null,seed:null,active:null,sent:0})
 function reset(s){
  s.bins.clear();s.start=s.seen=0;s.k=null;s.last=-1
 }
 function ingest(s,d,now){
  if(d.e==='aggTrade'){
   const n=d.p*d.q
   if(!Number.isSafeInteger(d.a)||d.a<=s.last||!Number.isFinite(n)||n<=0||typeof d.m!=='boolean'||
    !Number.isFinite(d.T)||d.T<now-5000||d.T>now+1000)return
   if(s.last>=0&&d.a!==s.last+1){s.start=0;s.bins.clear()}
   s.last=d.a;s.seen=now
   const sec=Math.floor(d.T/1000)
   if(!s.start)s.start=sec+1
   const b=s.bins.get(sec)||[0,0,+d.p,+d.p,0]
   b[Number(d.m)]+=n;b[3]=+d.p;b[4]=Math.max(b[4],n);s.bins.set(sec,b)
   while(s.bins.size>305)s.bins.delete(s.bins.keys().next().value)
  }else if(d.e==='kline'){
   const k=d.k
   if(k?.i!=='15m'||k.T!==k.t+899999||!Number.isFinite(d.E)||now-d.E>5000||d.E>now+1000||
    d.E<=(s.k?.event??0)||k.t>now+1000||now>k.T+5000)return
   const [o,h,l,c,v]=[k.o,k.h,k.l,k.c,k.q].map(Number)
   if(![o,h,l,c,v].every(Number.isFinite)||v<0||l<=0||l>Math.min(o,c)||h<Math.max(o,c))return
   s.k={o,h,l,c,v,end:k.T,event:d.E,closed:k.x}
   const m=s.seed
   if(k.x&&m&&k.T===m.end+900000){
    const a=e(m.a,12,c),z=e(m.z,26,c),signal=e(m.signal,9,a-z)
    const volumes=[...m.volumes.slice(1),v],ranges=[...m.ranges.slice(1),Math.max(h,m.c)-Math.min(l,m.c)]
    const mean=x=>x.reduce((n,y)=>n+y,0)/x.length
    s.seed={end:k.T,fast:e(m.fast,9,c),slow:e(m.slow,20,c),a,z,signal,hist:a-z-signal,
     c,low:l,high:h,mean:mean(volumes),atr:mean(ranges),volumes,ranges}
   }
  }
 }
 function sample(s,now){
  const sec=Math.floor(now/1000),windows={}
  let buy=0,sell=0,first,last,largest=0
  for(let n=1;n<=300;n++){
   const b=s.bins.get(sec-n)
   if(b){buy+=b[0];sell+=b[1];largest=Math.max(largest,b[4]);first=b[2];last??=b[3]}
   if(periods.includes(n)&&s.start&&sec-n>=s.start&&buy+sell>0)
    windows[n]={buy,sell,largest,delta:100*(buy-sell)/(buy+sell),move:last-first}
  }
  const k=s.k,m=s.seed,w=windows
  const result={windows,side:0,reason:'Chờ dữ liệu WebSocket'}
  if(!k||k.closed||now>k.end||now-k.event>6000||now-s.seen>6000)return result
  result.k=k
  if(!m||m.end+900000!==k.end){result.reason='Chờ đồng bộ nến M15';return result}
  const calc=(a,n)=>e(a,n,k.c)
  const ema=calc(m.fast,9),spread=ema-calc(m.slow,20)
  const dif=calc(m.a,12)-calc(m.z,26),hist=.8*(dif-m.signal)
  const range=k.h-k.l,wick=range?(Math.min(k.o,k.c)-k.l)/range:0,top=range?(k.h-Math.max(k.o,k.c))/range:0
  const rv=m.mean?k.v/m.mean:0
  Object.assign(result,{ema,spread,hist,wick,top,rv,reason:'Đang tích lũy 60 giây'})
  if(!w[60]||!w[15]||!w[5]||!w[30])return result
  if(w[1])result.burst=w[1].largest>=.1*(w[60].buy+w[60].sell)
  result.speed=w[5].delta-w[15].delta
  const prevBuy=w[60].buy-w[15].buy,prevSell=w[60].sell-w[15].sell
  if(prevBuy+prevSell<=0)return result
  const prev=100*(prevBuy-prevSell)/(prevBuy+prevSell),d=Math.sign(w[15].delta)
  const pressure=-d*prev>=10
  const turn=d*(ema-m.fast)>0&&d*(hist-m.hist)>0
  const reclaim=d>0?wick>=.3:top>=.3
  const held=d>0?k.c>m.low:k.c<m.high
  const absorbed=pressure&&w[30].delta*d<0&&Math.abs(w[30].move)<.15*m.atr&&reclaim
  const macro=[w[180],w[300]].filter(Boolean)
  const support=macro.length&&macro.every(x=>d*x.delta>=5)
  Object.assign(result,{prev,turn,absorbed,support,reason:'Chờ dòng tiền đảo chiều'})
  if(!d||!pressure||d*w[15].delta<10||d*w[5].delta<5)return result
  if(!turn||!held||d*w[15].move<=0){result.reason='Chờ giá, EMA9 và MACD cùng chiều';return result}
  if(!reclaim&&!support&&rv<1){result.reason='Chờ râu nến, RVOL hoặc dòng tiền dài hơn';return result}
  result.side=d;result.reason=d>0?'Đảo chiều tăng sớm':'Đảo chiều giảm sớm'
  return result
 }
 function step(s,r,now){
  const a=s.active
  if(a){
   if(now>a.end){s.active=null;return {kind:'end',...a}}
   if(!r.k||!r.windows[15]||r.hist==null)return null
   const lost=a.side*(r.k.c-a.edge)<0||a.side*r.windows[15].delta<=-10||
    (a.side*(r.ema-s.seed.fast)<0&&a.side*(r.hist-s.seed.hist)<0)
   if(lost){s.active=null;return {kind:'cancel',...a}}
  }else if(r.side&&s.sent!==r.k.end){
   s.sent=r.k.end
   s.active={side:r.side,edge:r.side>0?r.k.l:r.k.h,end:s.sent}
   return {kind:'open',...s.active}
  }
  return null
 }
 return {state,ingest,reset,sample,step,periods}
}
