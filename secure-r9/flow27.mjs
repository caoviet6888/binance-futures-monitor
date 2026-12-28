// No trade or alert transport. Each side owns its own frozen six-bar plan.
export function flow27(scenario){
 const plans=new Map(),reports=new Map(),fmt=x=>String(+x.toPrecision(7))
 const child={'1m':'1m','3m':'1m','5m':'1m','15m':'3m','1h':'15m','4h':'1h','6h':'1h','8h':'1h','12h':'4h','1d':'4h'}
 const label=f=>f.at(-1).toUpperCase()+f.slice(0,-1)
 function prune(key,mask){
  for(const s of [1,-1])if(!(mask&(s>0?1:2)))plans.delete(key+'/'+s)
 }
 function indicators(r){
  let fast=r[0].c,slow=fast,cvd=0
  return r.map(b=>{
   fast+=(b.c-fast)*2/13;slow+=(b.c-slow)*2/27
   cvd+=b.cv
   return {macd:fast-slow,cvd}
  })
 }
 // All comparisons use bars preceding the event. The pivot comparison is local to the previous eight bars.
 function inspect(r,i,s,ind){
  const b=r[i],edge=x=>s>0?x.l:x.h
  let j=i-1,volume=0
  for(let k=i-20;k<i;k++){
   volume+=r[k].v
   if(k>=i-8&&s*(edge(r[k])-edge(r[j]))<0)j=k
  }
  const extension=s*(edge(b)-edge(r[j]))<0
  const sweep=extension&&s*(b.c-edge(r[j]))>0
  const cvd=extension&&s*(ind[i].cvd-ind[j].cvd)>0
  const macd=extension&&s*(ind[i].macd-ind[j].macd)>0
  const rv=volume>0?20*b.v/volume:0
  const absorption=rv>=1.2&&s*b.cv<0&&s*(b.c-edge(b))>.6*(b.h-b.l)
  const level=s>0?Math.max(...r.slice(i-3,i).map(x=>x.h)):Math.min(...r.slice(i-3,i).map(x=>x.l))
  const breakout=s*(b.c-level)>0&&s*b.cv>0&&s*(b.c-b.o)>0
  return {sweep,cvd,macd,absorption,breakout,rv,delta:b.v?100*b.cv/b.v:0}
 }
 function advance(z,s,b,f){
  if(z.passed||z.confirm)return
  if(b.l<=z.e+z.w&&b.h>=z.e-z.w){
   z.touch??=b.T
   if(f.absorption)z.absorb=true
   if(f.sweep)z.sweep=true
   if(f.cvd)z.cvd=true
   if(f.macd)z.macd=true
   if(z.absorb||z.sweep||z.cvd&&z.macd)z.signal??=b.T
  }
  if(z.signal!=null&&b.T>z.signal&&f.breakout&&s*(b.c-z.e)>0)z.confirm=b.T
 }
 function rank(p,price){
  for(const z of p.zones){
   const d=p.s*(price-z.e)
   z.state=p.cancel?'HỦY · phá gốc sóng':z.passed?'Đã vượt lúc lập':z.confirm?'XÁC NHẬN đảo chiều':
    z.absorb?'Nghi hấp thụ':z.signal?'Chờ phá cấu trúc':Math.abs(d)<=z.w?'Chạm vùng':
    d<0?'Xuyên vùng':z.touch?'Đã chạm':d<.65*p.atr?'Tiếp cận':'Dự kiến'
  }
  const score=z=>(z.confirm?8:z.signal?4:z.touch?1:0)+(z.n?z.bounces/z.n:0)+.02*z.tags.length
  p.best=p.zones.filter(z=>!p.cancel&&!z.passed&&(z.signal||z.n>=30)&&p.s*(price-z.e)>=-z.w).sort((a,b)=>score(b)-score(a))[0]
  return p
 }
 function update(key,f,s,r,sub,quote,now){
  const k=key+'/'+s,b=r?.at(-1)
  if(!quote||!b||b.T>=now||now-b.T>b.T-b.t+1||r.length<40)return null
  let p=plans.get(k)
  if(!p||b.T>=p.end||b.T<p.start||p.cancel&&b.T>p.cancelBar){
   const base=scenario.get(key,r,s)
   if(!base)return null
   p={...base,s,sub:child[f],zones:base.zones.map(z=>({...z,passed:z.passed||s*(quote.price-z.e)<-z.w})),
    start:b.T,last:now-1,end:b.T+6*(b.T-b.t+1)}
   plans.set(k,p)
  }
  const last=sub?.at(-1)
  p.fresh=!!(last&&sub.length>=42&&last.T<now&&now-last.T<=last.T-last.t+1&&last.T-sub.at(-42).T===41*(last.T-last.t+1))
  if(p.fresh&&p.seen!==last.T){
   // Skip a partially observed first candle. Its wick can predate this plan.
   const ind=indicators(sub)
   p.flow=inspect(sub,sub.length-1,s,ind)
   for(let i=41;i<sub.length&&!p.cancel;i++){
    const z=sub[i]
    if(z.t<=p.last||z.T>p.end)continue
    if(s*(z.c-p.origin)<0){p.cancel=true;p.cancelBar=b.T;break}
    const info=inspect(sub,i,s,ind)
    for(const zone of p.zones)advance(zone,s,z,info)
   }
   p.last=Math.max(p.last,last.T);p.seen=last.T
  }
  if(!p.cancel&&s*(quote.price-p.origin)<0){p.cancel=true;p.cancelBar=b.T}
  for(const z of p.zones)if(!p.cancel&&!z.passed&&Math.abs(quote.price-z.e)<=z.w)z.touch??=quote.time
  return rank(p,quote.price)
 }
 function describe(p){
  const lines=p.zones.map(z=>{
   const tags=[z.sweep&&'Quét và lấy lại',z.cvd&&'PK CVD',z.macd&&'PK MACD'].filter(Boolean)
   return (p.best===z?'★ ':'')+z.name+' '+fmt(z.e)+' · '+z.state+(tags.length?' · '+tags.join(' / '):'')
  })
  const d=p.flow
  lines.push(label(p.sub)+(p.fresh&&d?' · Δ mua−bán '+d.delta.toFixed(1)+'% · RVOL '+d.rv.toFixed(2):' · chờ nến đồng bộ'))
  return lines.join('\n')
 }
 function replay(r,s){
  const stats=['Nông','Chuẩn','Sâu'].map(name=>({name,n:0,touch:0,signal:0,confirm:0,cancel:0,bounce:0}))
  if(r.length<48)return stats
  const ind=indicators(r)
  for(let i=41;i+6<r.length;i+=6){
   const p=scenario.setup(r,i,s)
   if(!p)continue
   for(let k=0;k<3;k++){
    const z=p.zones[k],h=stats[k]
    if(z.passed)continue
    h.n++
    for(let j=i+1;j<=i+6;j++){
     const b=r[j]
     if(s*(b.c-p.origin)<0){h.cancel++;break}
     advance(z,s,b,inspect(r,j,s,ind))
     if(z.touch&&s*(b.c-z.e)>=p.atr)z.bounce=true
    }
    if(z.touch)h.touch++
    if(z.signal)h.signal++
    if(z.confirm)h.confirm++
    if(z.bounce)h.bounce++
   }
  }
  return stats
 }
 function report(key,s,rows){
  const r=rows.slice(-10000),k=key+'/'+s,stamp=r.length+'/'+r[0]?.t+'/'+r.at(-1)?.T
  if(reports.get(k)?.stamp===stamp)return reports.get(k).text
  let text=r.length+'/10.000 nến · '+(r.length<10000?'chưa đủ':'đủ dữ liệu')
  if(r.some((b,i)=>!Number.isFinite(b.cv)||i&&b.t!==r[i-1].T+1))text+=' · gián đoạn, dừng kiểm định'
  else for(const h of replay(r,s))text+='\n'+h.name+' · chạm '+h.touch+'/'+h.n+' · phản ứng '+h.signal+' · xác nhận '+h.confirm+' · bật 1 ATR '+h.bounce+' · hủy '+h.cancel
  reports.set(k,{stamp,text})
  return text
 }
 function legend(p,f){
  return label(f)+' · '+(p.s>0?'LONG':'SHORT')+' · Mô phỏng · '+(p.cancel?'HỦY':p.best?.state||'Chờ ưu tiên')+'\n'+p.zones.map(z=>(p.best===z?'★ ':'')+z.name+' '+fmt(z.e)).join(' · ')
 }
 function draw(g,p,y,top,bottom,right){
  if(!p||p.cancel)return
  for(const z of p.zones){
   const main=p.best===z,color=main?'#ffd575':z.passed?'#93a2b2':p.s>0?'#62efd0':'#ff90aa'
   g.fillStyle=color+(main?'30':'18')
   g.fillRect(12,y(z.e+z.w),right-12,y(z.e-z.w)-y(z.e+z.w))
   g.lineWidth=main?2:1;g.strokeStyle=color;g.setLineDash(main?[]:[5,4])
   g.beginPath();g.moveTo(12,y(z.e));g.lineTo(right,y(z.e));g.stroke()
  }
 }
 return {child,prune,update,describe,report,draw,legend,replay,advance,inspect,indicators}
}
