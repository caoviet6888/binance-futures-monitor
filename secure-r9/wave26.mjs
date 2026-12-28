// Independent, closed-bar scenarios. Quotes affect display only.
export function wave26(){
 const cache=new Map(),fmt=x=>String(+x.toPrecision(7))
 function latest(symbol,events,now){
  let best=null
  for(const d of events){
   if(!d||d.k?.x===true||d.k?.T<now||d.k?.t>now||d.s!==symbol+'USDT'||!Number.isFinite(d.E)||d.E>now+1000||now-d.E>6000||d.E<=(best?.time??0))continue
   const price=Number(d.k?.c)
   if(price>0&&Number.isFinite(price))best={time:d.E,price}
  }
  return best
 }
 function distance(price,z){
  const delta=z.e-price
  return Math.abs(delta)<=z.w?'Trong vùng':(delta>0?'↑ ':'↓ ')+fmt(Math.abs(delta))+' USDT ('+(100*Math.abs(delta)/price).toFixed(2)+'%)'
 }
 function setup(r,i,s){
  const c=r[i].c
  let atr=0,low=Infinity,high=-Infinity
  for(let j=i-39;j<=i;j++){
   const b=r[j]
   low=Math.min(low,b.l);high=Math.max(high,b.h)
   if(j>i-14)atr+=Math.max(b.h,r[j-1].c)-Math.min(b.l,r[j-1].c)
  }
  atr/=14
  if(!(atr>0&&high>low))return null
  // Use the most recent confirmed pivot behind the closing price and the subsequent impulse.
  const edge=b=>s>0?b.l:b.h
  let origin=s>0?low:high,tip=c,confirmed=false
  for(let j=i-2;j>=i-37;j--){
   const v=edge(r[j])
   if(s*(c-v)<atr||![-2,-1,1,2].every(k=>s*(edge(r[j+k])-v)>=0))continue
   origin=v;confirmed=true
   for(let k=j+1;k<=i;k++)tip=s>0?Math.max(tip,r[k].h):Math.min(tip,r[k].l)
   break
  }
  const size=s*(tip-origin)
  if(size<atr)return null
  const w=Math.min(.15*atr,.06*size),zones=[]
  for(const [name,ratio] of [['Nông',.382],['Chuẩn',.618],['Sâu',.786]]){
   const e=tip-s*ratio*size
   const tags=[]
   for(let j=i-19;j<=i;j++){
    const b=r[j],prev=r[j-2],a=r[j-1]
    const gap=s>0?[prev.h,b.l]:[b.h,prev.l]
    if(gap[1]>gap[0]&&e>=gap[0]&&e<=gap[1])tags.push('FVG')
    if(s*(a.c-a.o)<0&&s*(b.c-(s>0?a.h:a.l))>0&&a.l<=e&&e<=a.h)tags.push('OB')
    if(Math.abs(edge(b)-e)<=w&&s*(b.c-e)>w)tags.push('Rút râu')
   }
   const unique=[...new Set(tags)]
   if(r.slice(i-39,i+1).filter(b=>Math.abs(edge(b)-e)<=w).length>=2)unique.push('Cụm thanh khoản')
   zones.push({name,e,w,ratio,tags:unique,passed:s*(c-e)<-w,n:0,hits:0,bounces:0})
  }
  return {origin,tip,confirmed,atr,zones,trend:Math.sign(c-r[i-14].c)}
 }
 function build(r,s){
  const i=r.length-1
  if(i<39)return null
  const p=setup(r,i,s)
  if(!p)return null
  const step=r[i].T-r[i].t+1
  for(let j=i-6;j>=39;j-=6){
   if(r[j+6].T-r[j-39].T!==45*step)continue
   const past=setup(r,j,s)
   if(!past||past.trend!==p.trend)continue
   past.zones.forEach((z,k)=>{
    if(z.passed)return
    const total=p.zones[k]
    total.n++
    let touched=false
    for(let t=j+1;t<=j+6;t++){
     const b=r[t]
     if(!touched&&b.l<=z.e+z.w&&b.h>=z.e-z.w){touched=true;total.hits++}
     if(s*((s>0?b.l:b.h)-past.origin)<0)break
     if(touched&&s*(b.c-z.e)>=past.atr){total.bounces++;break}
    }
   })
  }
  const eligible=p.zones.filter(z=>!z.passed&&z.n>=30)
  const score=z=>z.bounces/z.n+.02*z.tags.length
  p.best=eligible.sort((a,b)=>score(b)-score(a))[0]
  return p
 }
 function get(key,r,s){
  const id=key+'/'+s,t=r?.at(-1)?.T
  if(!t)return null
  if(cache.get(id)?.t!==t)cache.set(id,{t,value:build(r.slice(-498),s)})
  return cache.get(id).value
 }
 function describe(p,s,price,lower){
  if(!p)return 'Chờ nhịp đủ biên độ'
  const lines=['V26 · '+(p.confirmed?'Sóng':'Biên tạm')+' '+fmt(p.origin)+' → '+fmt(p.tip)]
  for(const z of p.zones){
   const rate=z.n>=30?'Chạm '+(100*z.hits/z.n).toFixed(0)+'% ('+z.hits+'/'+z.n+')'+(z.hits?' · bật 1 ATR '+z.bounces+'/'+z.hits:''):'Chưa đủ mẫu ('+z.n+'/30)'
   const crossed=s*(price-z.e)<-z.w
   const near=Math.abs(price-z.e)<=z.w
   const ok=near&&lower.some(r=>{
    const b=r.at(-1),mean=r.slice(-21,-1).reduce((n,x)=>n+x.v,0)/20
    return b.l<=z.e+z.w&&b.h>=z.e-z.w&&s*(b.c-z.e)>=0&&s*(b.c-b.o)>0&&s*b.cv>0&&b.v>=mean
   })
   lines.push((p.best===z&&!crossed?'★ ':'')+z.name+' '+fmt(z.e)+' · '+(z.passed||crossed?'Đã vượt vùng':ok?'Trong vùng · nến phụ thuận':distance(price,z)))
   lines.push(rate+(z.tags.length?' · '+z.tags.join(', '):''))
  }
  return lines.join('\n')
 }
 return {setup,get,build,latest,distance,describe}
}
