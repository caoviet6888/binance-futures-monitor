// Observation only. Historical features use completed candles at or before the cutoff.
export function replay16(){
 const cache=new WeakMap(),spans=[3,5,10,20],sizes=[20,50,100,200]
 function features(R,i){
  const z=R[i],a=z.atr
  return sizes.flatMap(n=>{
   const bars=R.slice(i-n+1,i+1),hi=Math.max(...bars.map(b=>b.h)),lo=Math.min(...bars.map(b=>b.l))
   return [(z.c-lo)/(hi-lo||1),(z.c-bars[0].c)/a/Math.sqrt(n),(hi-lo)/a/Math.sqrt(n)]
  }).concat((z.r-50)/25,z.hist/a,(z.c-z.e20)/a,z.flow)
 }
 function history(R){
  if(cache.has(R))return cache.get(R)
  const start=199,end=R.length-1,rows=[]
  for(let i=start;i<=end;i++)rows.push({i,v:features(R,i)})
  function forecast(q){
   const near=rows.filter(p=>p.i+20<q.i).map(p=>({i:p.i,d:p.v.reduce((s,t,j)=>s+(t-q.v[j])**2,0)}))
    .sort((a,b)=>a.d-b.d).slice(0,12)
   if(near.length<12)return null
   return spans.map(h=>{
    const move=near.map(p=>(R[p.i+h].c-R[p.i].c)/R[p.i].atr)
    return {h,up:move.filter(m=>m>=1).length,down:move.filter(m=>m<=-1).length}
   })
  }
  let tested=0,right=0
  for(const q of rows.slice(-100)){
   if(q.i+5>end||q.i%5)continue
   const p=forecast(q)?.[1]
   if(!p||Math.max(p.up,p.down)<7)continue
   tested++
   if(Math.sign(p.up-p.down)*(R[q.i+5].c-R[q.i].c)>=R[q.i].atr)right++
  }
  const result={tested,right,stats:forecast(rows.at(-1))}
  cache.set(R,result)
  return result
 }
 function phase(R,x,k){
  const z=R.at(-1),prior=R.slice(-21,-1),hi=Math.max(...prior.map(b=>b.h)),lo=Math.min(...prior.map(b=>b.l))
  const a=z.atr
  if(z.c>hi||z.c<lo){
   const s=z.c>hi?1:-1,edge=s>0?hi:lo
   if(s*(x.c-edge)<0)return 'Quay vào biên · nghi phá giả'
   if(s*((s>0?k.l:k.h)-edge)<=.15*a)return 'Kiểm tra lại biên'
   return s*(x.c-z.c)>0?'Tiếp diễn sau phá biên':'Đã đóng ngoài biên'
  }
  if(x.c>hi||x.c<lo)return 'Thử phá biên · nến chưa đóng'
  if(k.h>hi||k.l<lo)return 'Rút về trong biên'
  const last=R.slice(-5)
  return Math.max(...last.map(b=>b.h))-Math.min(...last.map(b=>b.l))<.55*(hi-lo)?'Siết biên':'Đang hình thành'
 }
 function inspect(v){
  const {m:{R},x,d:{k},wave:{f},live:{p}}=v,z=R.at(-1)
  const flow=[5,15,30,60].map(n=>f[n]).filter(Number.isFinite)
  const push=flow.length>=3&&flow.every(n=>n>0)?1:flow.length>=3&&flow.every(n=>n<0)?-1:0
  const score=Math.sign(x.c-z.e20)+Math.sign(x.hist)+Math.sign(x.rsi-50)+push
  const side=Math.abs(score)>=2?Math.sign(score):0
  const reason=flow.length<3?'Thiếu Δ ngắn':push?'Δ ngắn nghiêng '+(push>0?'mua':'bán'):'Δ ngắn chưa đồng thuận'
  return {side,phase:phase(R,x,k),reason:reason+(!Number.isFinite(f[300])?' · thiếu Δ 5 phút':''),upper:p.upper,lower:p.lower}
 }
 function record(log,v,obs){
  const {x,m:{R},final}=v,step=v.live.p.step
  let changed=false
  for(const row of log){
   if(row.results.length===4||row.gap)continue
   if(row.t<R[0].t){row.gap=true;changed=true;continue}
   for(const h of spans.slice(row.results.length)){
    const b=R.find(b=>b.t===row.t+h*step)
    if(!b)break
    row.results.push(+((b.c-row.price)/row.atr).toFixed(3));changed=true
   }
  }
  if(!final.s&&(!log.length||log.at(-1).t<x.t)){
   log.push({...obs,t:x.t,at:x.event,price:x.c,atr:R.at(-1).atr,why:final.reason,results:[],
    bars:R.slice(-23).map(b=>[b.o,b.h,b.l,b.c]).concat([[+v.d.k.o,+v.d.k.h,+v.d.k.l,x.c]])})
   if(log.length>60)log.shift()
   changed=true
  }
  return changed
 }
 return {history,inspect,record}
}
