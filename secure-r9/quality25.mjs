// Per symbol, interval and explicitly selected side. No order or messaging hooks.
export function quality25(){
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
 function propose(r,s,c,aux,method){
  let atr=0
  for(let i=r.length-14;i<r.length;i++)atr+=Math.max(r[i].h,r[i-1].c)-Math.min(r[i].l,r[i-1].c)
  atr/=14
  if(!(atr>0))return null
  const dist=e=>s*(c-e)/atr
  const pivots=extrema(r,s).filter(e=>dist(e)>=0&&dist(e)<=4)
  const support=method==="edge"?null:pivots.sort((a,b)=>dist(a)-dist(b))[0]
  const recent=r.slice(-20).map(b=>s>0?b.l:b.h)
  const boundary=s>0?Math.min(...recent):Math.max(...recent)
  if(method==="pivot"&&support==null)return null
  let e=support??(dist(boundary)>=0&&dist(boundary)<=4?boundary:c-s*atr)
  const source=support!=null?'Cực trị đã xác nhận':e===boundary?'Biên 20 nến':'Ước tính theo ATR'
  const anchor=e
  const near=aux.flatMap(x=>extrema(x.r,s).filter(v=>dist(v)>=0&&Math.abs(v-e)<=.25*atr).slice(0,1))
  if(near.length)e=(e+near.reduce((a,b)=>a+b,0))/(near.length+1)
  const w=.2*atr
  const outside=s>0?Math.min:Math.max
  const base=outside(anchor,e-s*w,...pivots.filter(x=>Math.abs(x-e)<=.6*atr))
  const sl=base-s*.35*atr
  const barriers=extrema(r,-s).filter(x=>s*(x-e)>w).sort((x,y)=>s*(x-y))
  const t1=barriers[0]??c+s*atr
  const next=barriers.find(x=>s*(x-t1)>.2*atr&&s*(x-c)>0)
  const t2=next??(s>0?Math.max(t1,c):Math.min(t1,c))+s*atr,structure=next!=null
  if(Math.min(sl,t2,e-w)<=0)return null
  return {s,e,w,sl,t1,t2,atr,source,structure,near:near.length,estimated:source==='Ước tính theo ATR',trend:Math.sign(r.at(-1).c-r.at(-21).c)}
 }
 const rr=(p,c)=>(p.s*(p.t2-c)-fee*(c+p.t2))/(p.s*(c-p.sl)+fee*(c+p.sl))
 function history(k){
  if(!ledger.has(k)){
   let h
   try{h=JSON.parse(localStorage.getItem('viet14.v25.'+k))}catch{}
   ledger.set(k,h?.log&&h.with&&h.against?h:{with:[0,0,0],against:[0,0,0],log:[]})
  }
  return ledger.get(k)
 }
 function outcome(p,exit){
  return (p.s*(exit-p.fill)-fee*(exit+p.fill))/(p.s*(p.fill-p.sl)+fee*(p.fill+p.sl))
 }
 function block(p){
  if(p.estimated)return 'chưa có cực trị'
  if(!p.structure)return 'thiếu hai mục tiêu cấu trúc'
  if(rr(p,p.e)<1.5)return 'R/R '+rr(p,p.e).toFixed(2)+' < 1,5'
  return ''
 }
 function overlap(rows){
  const lines=[]
  for(const s of [1,-1]){
   const list=rows.filter(q=>q.s===s&&q.e&&!q.fill)
   const sets=list.map(p=>list.filter(q=>q.e-q.w<=p.e-p.w&&p.e-p.w<=q.e+q.w))
   sets.forEach((group,i)=>{
    if(group.length<2||sets.some((other,j)=>(other.length>group.length||j<i)&&group.every(x=>other.includes(x))))return
    const lo=Math.max(...group.map(q=>q.e-q.w)),hi=Math.min(...group.map(q=>q.e+q.w))
    lines.push(name(s)+' · '+group.map(q=>tf(q.f)).join('/')+' · '+fmt(lo)+' – '+fmt(hi))
    for(const q of group)q.confluence=Math.max(q.confluence||0,group.length)
   })
  }
  for(const q of rows)if(q.e)q.grade=block(q)?'C':q.confluence>=2&&q.near&&q.source==='Cực trị đã xác nhận'?'A':'B'
  return lines.length?'Hội tụ vùng dự kiến (trước lọc R/R)\n'+lines.join('\n'):''
 }
 // Walk forward on one frame. A fresh setup starts only after the previous one ends.
 function replay(r,s,method){
  let n=0,wins=0,sum=0,filtered=0,loss=0
  for(let i=99;i+16<r.length;i++){
   const p=propose(r.slice(i-99,i+1),s,r[i].c,[],method)
   if(!p||block(p)){filtered++;continue}
   for(let j=1;j<=6;j++){
    const z=r[++i],bad=s>0?z.l:z.h,good=s>0?z.h:z.l
    if(s*(bad-p.sl)<=0||s*(good-p.t2)>=0)break
    if(s*z.cv<=0||s*(z.c-z.o)<=0||s*(z.c-p.e)<0||Math.abs(z.c-p.e)>p.w||rr(p,z.c)<1.5)continue
    p.fill=z.c
    let exit
    for(let t=1;t<=10;t++){
     const b=r[++i]
     if(s*((s>0?b.l:b.h)-p.sl)<=0){exit=s*(b.o-p.sl)<0?b.o:p.sl;break}
     if(s*((s>0?b.h:b.l)-p.t2)>=0){exit=p.t2;break}
     exit=b.c
    }
    const net=outcome(p,exit)
    n++;wins+=+(net>0);loss+=+(net<0);sum+=net
    break
   }
  }
  return {n,wins,loss,sum,filtered}
 }
 const cache=new Map()
 function audit(key,s,v){
  const k=id(key,s),h=history(k),r=v?.mem?.rows?.length?v.mem.rows:v?.m?.R||[]
  const stamp=r.length+'/'+r.at(-1)?.T+'/'+r[0]?.t
  if(cache.get(k)?.stamp!==stamp){
   const data=r.slice(-10000)
   let report=data.length+'/10.000 nến · '+(data.length<10000?'chưa đủ dữ liệu':'đủ dữ liệu')
   if(data.some((b,i)=>!Number.isFinite(b.cv)||i&&b.t!==data[i-1].T+1))report+=' · dữ liệu gián đoạn, dừng kiểm định'
   else if(data.length>=116)for(const m of ['pivot','edge']){
    const a=replay(data,s,m)
    report+='\n'+(m==='pivot'?'Cực trị':'Biên 20')+' · '+a.n+' lệnh · '+a.wins+' thắng / '+a.loss+' thua · '+a.sum.toFixed(2)+'R'
   }
   cache.set(k,{stamp,report})
  }
  return cache.get(k).report+'\nXác nhận bằng nến cùng khung, không dùng khung phụ.\nLịch sử LIVE · tối đa 100 kết quả gần nhất\n'+(h.log.join('\n')||'Chưa có kết quả')
 }
 function process(a,f,s,v,data,now){
  const k=id(a+f,s),r=v.m.R,c=v.x.c,b=r.at(-1),step=b.T-b.t+1
  const aux=lower[f].map(t=>({t,r:data.get(a+t)?.R})).filter(x=>fresh(x.r,now))
  let p=plans.get(k)
  const hist=history(k)
  function finish(reason,exit){
   let record=new Date(now).toLocaleString("vi-VN")+" · "+reason+" · "+fmt(p.fill??p.e)
   if(exit!=null&&p.fill!=null){
    const net=outcome(p,exit)
    record+=" → "+fmt(exit)+" · "+net.toFixed(2)+"R"
    const h=p.trend===s?hist.with:hist.against
    h[0]++;h[1]+=+(net>0);h[2]+=net
   }
   hist.log.unshift(record);hist.log.length=Math.min(100,hist.log.length)
   try{localStorage.setItem('viet14.v25.'+k,JSON.stringify(hist));hist.unsaved=false}catch{hist.unsaved=true}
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
  if(s*(c-p.e)<=0)p.hit=true
  if(s*(c-p.e)<0){p.pierced=true;p.crossTime=now}
  p.reaction=p.pierced?(s*(c-p.e)>=0?'Phục hồi':'Xuyên Entry'):p.hit?'Chạm Entry':p.touch?'Chạm vùng':''
  const monitors=lower[f].length?aux:[{t:f,r}]
  const confirmed=monitors.find(x=>{
   const z=x.r.at(-1)
   return p.touch!=null&&z.T>=Math.max(p.touch,p.crossTime||0)&&s*z.cv>0&&s*(z.c-z.o)>0&&s*(z.c-p.e)>=0&&Math.abs(z.c-p.e)<=p.w
  })
  let state='DỰ KIẾN · đợi về vùng'
  if(block(p))state='CHỜ · '+block(p)
  else if(inZone&&rr(p,c)<1.5)state='CHỜ · R/R tại giá hiện tại dưới 1,5'
  else if(!monitors.length)state='CHỜ · thiếu nến xác nhận'
  else if(s*(c-p.e)<0)state='CHỜ · đợi lấy lại vùng'
  else if(inZone){
   if(!confirmed)state='Đã chạm · đợi nến và dòng tiền'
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
  return ['Loại '+q.grade+' · '+q.state+(q.reaction?' · '+q.reaction:''),'Vùng '+fmt(q.e-q.w)+' – '+fmt(q.e+q.w),
   'Entry dự kiến '+fmt(q.e)+' · SL '+fmt(q.sl),
   (q.structure?'':'Tham khảo ATR · ')+'TP1 '+fmt(q.t1)+' · TP2 '+fmt(q.t2)+' · R/R '+rr(q,q.fill??q.e).toFixed(2),
   q.fill!=null?'Khớp giả định '+fmt(q.fill)+' · '+tf(q.trigger):q.source+' · '+q.near+' khung gần vùng'+(q.frames?' · xét '+q.frames:'')].join('\n')
 }
 function summary(q){
  const line=h=>h[1]+'/'+h[0]+' lãi · '+h[2].toFixed(2)+'R'
  return q.hist?(q.hist.unsaved?'Chỉ lưu trong tab · ':'')+'Thuận '+line(q.hist.with)+' · Khác '+line(q.hist.against):'Chưa ghi nhận'
 }
 function draw(g,q,f,y,top,bottom,right){
  if(!q)return
  const color=q.s>0?'#6dffcd':'#ff94ab'
  g.fillStyle='#061928';g.fillRect(12,top,right-12,35);g.fillStyle=color;g.font='bold 11px system-ui'
  g.fillText('B14 V25 · '+tf(f)+' · '+name(q.s)+' · Mô phỏng',16,top+14,right-20)
  g.fillText((q.grade?q.grade+' · ':'')+q.state,16,top+29,right-20)
  if(!q.e)return
  g.fillStyle=color+'33';g.fillRect(12,y(q.e+q.w),right-12,y(q.e-q.w)-y(q.e+q.w))
  g.setLineDash([4,3]);g.lineWidth=1.5
  const levels=[['Entry',q.fill??q.e],['SL',q.sl],['TP1',q.t1],['TP2',q.t2]].sort((a,b)=>b[1]-a[1])
  const gap=Math.min(16,(bottom-top-36)/4)
  for(const [label,n] of levels){
   const h=y(n)
   if(h<top+36||h>bottom)continue
   g.strokeStyle=label==='SL'?'#ffa268':color;g.beginPath();g.moveTo(12,h);g.lineTo(right,h);g.stroke()
  }
  g.setLineDash([]);g.lineWidth=1
  let last=top+36-gap/2
  levels.forEach(([label,n],i)=>{
   const h=y(n),pos=Math.max(last+gap,Math.min(h,bottom-(3.5-i)*gap))
   last=pos
   g.strokeStyle=label==='SL'?'#ffa268':color
   g.beginPath();g.moveTo(108,pos);g.lineTo(126,Math.max(top+36,Math.min(bottom,h)));g.stroke()
   g.fillStyle='#061928';g.fillRect(12,pos-gap/2,96,gap)
   g.fillStyle=g.strokeStyle
   g.fillText((h<top+36?'↑ ':h>bottom?'↓ ':'')+label+' '+fmt(n),15,pos+4,91)
  })
 }
 return {prune,update,draw,describe,summary,name,fmt,sides,propose,overlap,audit,replay,block,rr}
}
