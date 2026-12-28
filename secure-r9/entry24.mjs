// Per symbol, interval and explicitly selected side. No order or messaging hooks.
export function entry24(){
 const plans=new Map(),ledger=new Map(),fee=.0006
 const lower={'1m':[],'3m':['1m'],'5m':['1m','3m'],'15m':['3m','5m'],'1h':['5m','15m'],'4h':['15m','1h'],'6h':['15m','1h'],'8h':['1h','4h'],'12h':['1h','4h'],'1d':['1h','4h']}
 const name=s=>s>0?'LONG':'SHORT',fmt=x=>String(+x.toPrecision(7)),tf=f=>f.at(-1).toUpperCase()+f.slice(0,-1)
 const sides=mask=>[1,-1].filter(s=>mask&(s>0?1:2))
 const id=(key,s)=>key+'/'+s
 function prune(key,mask){
  for(const s of [1,-1])if(!sides(mask).includes(s))plans.delete(id(key,s))
 }
 function fresh(r,now){
  const b=r?.at(-1)
  return r?.length>=24&&b.T<now&&now<=b.T+(b.T-b.t+1)&&b.T-r.at(-24).T===23*(b.T-b.t+1)
 }
 function extrema(r,s){
  const edge=b=>s>0?b.l:b.h,out=[]
  for(let i=r.length-3;i>=Math.max(2,r.length-100);i--){
   const e=edge(r[i])
   if([-2,-1,1,2].every(k=>s*(edge(r[i+k])-e)>=0)&&s*(edge(r[i-1])-e)>0)out.push(e)
  }
  return out
 }
 function propose(r,s,c,aux){
  let atr=0
  for(let i=r.length-14;i<r.length;i++)atr+=Math.max(r[i].h,r[i-1].c)-Math.min(r[i].l,r[i-1].c)
  atr/=14
  if(!(atr>0))return null
  const dist=e=>s*(c-e)/atr
  const pivots=extrema(r,s).filter(e=>dist(e)>=0&&dist(e)<=4)
  const support=pivots.sort((a,b)=>dist(a)-dist(b))[0]
  const recent=r.slice(-20).map(b=>s>0?b.l:b.h)
  const boundary=s>0?Math.min(...recent):Math.max(...recent)
  let e=support??(dist(boundary)>=0&&dist(boundary)<=4?boundary:c-s*atr)
  const source=support!=null?'Cực trị đã xác nhận':e===boundary?'Biên 20 nến':'Ước tính theo ATR'
  const near=aux.flatMap(x=>extrema(x.r,s).filter(v=>dist(v)>=0&&Math.abs(v-e)<=.25*atr).slice(0,1))
  if(near.length)e=(e+near.reduce((a,b)=>a+b,0))/(near.length+1)
  const w=.2*atr,sl=e-s*.9*atr,t1=e+s*.9*atr,t2=e+s*2.25*atr
  if(Math.min(sl,t2,e-w)<=0)return null
  return {s,e,w,sl,t1,t2,atr,source,near:near.length,estimated:source==='Ước tính theo ATR',trend:Math.sign(r.at(-1).c-r.at(-21).c)}
 }
 const rr=(p,c)=>(p.s*(p.t2-c)-fee*(c+p.t2))/(p.s*(c-p.sl)+fee*(c+p.sl))
 function process(a,f,s,v,data,now){
  const k=id(a+f,s),r=v.m.R,c=v.x.c,b=r.at(-1),step=b.T-b.t+1
  const aux=lower[f].map(t=>({t,r:data.get(a+t)?.R})).filter(x=>fresh(x.r,now))
  let p=plans.get(k)
  const hist=ledger.get(k)||{with:[0,0,0],against:[0,0,0]}
  ledger.set(k,hist)
  function finish(reason,exit){
   if(exit!=null&&p.fill!=null){
    const net=(s*(exit-p.fill)-fee*(exit+p.fill))/(s*(p.fill-p.sl)+fee*(p.fill+p.sl))
    const h=p.trend===s?hist.with:hist.against
    h[0]++;h[1]+=+(net>0);h[2]+=net
   }
   plans.set(k,{end:reason,until:b.T+step})
   return {s,state:reason+' · tìm lại sau khi đóng '+tf(f),hist}
  }
  if(p?.end){
   if(b.T<p.until)return {s,state:p.end+' · đợi nến mới',hist}
   plans.delete(k);p=null
  }
  if(!p){
   const q=propose(r,s,c,aux)
   if(!q)return {s,state:'TÌM KIẾM · thiếu biên hợp lệ',hist}
   p={...q,created:now,bar:b.T,event:v.x.event}
   plans.set(k,p)
  }
  // A cumulative live wick may predate the plan or fill. Only use newly observed quotes.
  if(v.x.event-p.event>12000)return finish('HỦY · gián đoạn LIVE')
  p.event=v.x.event
  if(s*(c-p.sl)<=0)return finish(p.fill!=null?'Đã chạm SL':'HỦY · thủng vùng',c)
  if(s*(c-p.t2)>=0)return finish(p.fill!=null?'Đã chạm TP2':'HỦY · giá đã chạy',p.t2)
  if(p.fill!=null){
   if(now>=p.filled+step*10)return finish('Hết hạn mô phỏng',c)
   if(s*(c-p.t1)>=0)p.tp1=true
   return {...p,state:p.tp1?'Đã qua TP1 · mô phỏng':'Đang mô phỏng',hist}
  }
  if(b.T-p.bar>=step*6)return finish('HỦY · quá 6 nến')
  const inZone=Math.abs(c-p.e)<=p.w
  if(inZone)p.touch??=now
  const monitors=lower[f].length?aux:[{t:f,r}]
  const confirmed=monitors.find(x=>{
   const z=x.r.at(-1)
   return p.touch!=null&&z.T>=p.touch&&s*z.cv>0&&s*(z.c-z.o)>0&&s*(z.c-p.e)>=0&&Math.abs(z.c-p.e)<=p.w
  })
  let state='DỰ KIẾN · đợi về vùng'
  if(p.estimated)state='TÌM KIẾM · chưa có cực trị'
  else if(!monitors.length)state='CHỜ · thiếu nến xác nhận'
  else if(s*(c-p.e)<-p.w)state='CHỜ · đợi lấy lại vùng'
  else if(inZone){
   if(!confirmed)state='Đã chạm · đợi nến và dòng tiền'
   else if(rr(p,c)<1.5)state='CHỜ · R/R dưới 1,5'
   else{p.fill=c;p.filled=now;p.trigger=confirmed.t;state='XÁC NHẬN · mô phỏng'}
  }else if(Math.abs(c-p.e)<p.atr*.65)state='TIẾP CẬN'
  return {...p,state,hist,frames:monitors.map(x=>tf(x.t)).join('/')}
 }
 function update(a,f,mask,v,data,now){
  prune(a+f,mask)
  return sides(mask).map(s=>!v||!fresh(v.m.R,now)||now-v.x.event>6000?{s,state:'CHỜ · đợi dữ liệu mới'}:process(a,f,s,v,data,now))
 }
 function describe(q){
  if(!q?.e)return q?.state||'CHỜ'
  return [q.state,'Vùng '+fmt(q.e-q.w)+' – '+fmt(q.e+q.w),
   'Entry dự kiến '+fmt(q.e)+' · SL '+fmt(q.sl),
   'TP1 '+fmt(q.t1)+' · TP2 '+fmt(q.t2)+' · R/R '+rr(q,q.fill??q.e).toFixed(2),
   q.fill!=null?'Khớp giả định '+fmt(q.fill)+' · '+tf(q.trigger):q.source+' · '+q.near+' khung gần vùng'+(q.frames?' · xét '+q.frames:'')].join('\n')
 }
 function summary(q){
  const line=h=>h[1]+'/'+h[0]+' lãi · '+h[2].toFixed(2)+'R'
  return q.hist?'Thuận '+line(q.hist.with)+' · Khác '+line(q.hist.against):'Chưa ghi nhận'
 }
 function draw(g,q,f,y,top,bottom,right){
  if(!q)return
  const color=q.s>0?'#6dffcd':'#ff94ab'
  g.fillStyle='#061928';g.fillRect(12,top,right-12,35);g.fillStyle=color;g.font='bold 11px system-ui'
  g.fillText('B14 V24 · '+tf(f)+' · '+name(q.s)+' · Mô phỏng',16,top+14,right-20)
  g.fillText(q.state,16,top+29,right-20)
  if(!q.e)return
  g.fillStyle=color+'33';g.fillRect(12,y(q.e+q.w),right-12,y(q.e-q.w)-y(q.e+q.w))
  g.setLineDash([4,3]);g.lineWidth=1.5
  let last=top+35
  for(const [label,n] of [['Entry',q.fill??q.e],['SL',q.sl],['TP1',q.t1],['TP2',q.t2]].sort((a,b)=>b[1]-a[1])){
   const h=y(n)
   if(h<top+35||h>bottom)continue
   g.strokeStyle=g.fillStyle=label==='SL'?'#ffa268':color;g.beginPath();g.moveTo(12,h);g.lineTo(right,h);g.stroke()
   last=Math.max(last+13,h-2);if(last<bottom)g.fillText(label+' '+fmt(n),16,last)
  }
 }
 return {prune,update,draw,describe,summary,name,fmt,sides,propose}
}
