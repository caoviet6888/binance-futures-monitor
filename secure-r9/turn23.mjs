// Only closed candles. Labels use at most 16 later bars and never feed features.
export function turn23(){
 const cache=new Map(),fee=.0006,H=16
 const fmt=x=>String(+x.toPrecision(7)),pct=(n,d)=>d?(100*n/d).toFixed(1)+'%':'—'
 function indicators(r){
  let a=r[0].c,b=a,e=a,signal=0
  return r.map(x=>{
   a+=2*(x.c-a)/13;b+=2*(x.c-b)/27;e+=2*(x.c-e)/21
   signal+=.2*(a-b-signal)
   return {ema:e,hist:a-b-signal}
  })
 }
 function features(r,ind,i){
  const b=r[i],c=b.c
  let hi=-Infinity,lo=Infinity,vol=0,tr=0,flow=0,prior=0
  for(let k=i-20;k<i;k++){
   const x=r[k]
   vol+=x.v
   if(k>=i-14)tr+=Math.max(x.h,r[k-1].c)-Math.min(x.l,r[k-1].c)
   if(k>=i-5){lo=Math.min(lo,x.l);hi=Math.max(hi,x.h)}
   if(k>i-5)flow+=x.cv
   else if(k>i-10)prior+=x.cv
  }
  const atr=tr/14
  if(!(atr>0&&vol>0))return null
  const delta=c-r[i-5].c,s=delta<0?1:-1
  if(Math.abs(delta)<.65*atr||s*(c-(s>0?lo:hi))>.8*atr)return null
  const sweep=s>0?b.l<lo&&c>lo:b.h>hi&&c<hi
  const rv=b.v*20/vol,wick=(s>0?Math.min(b.o,c)-b.l:b.h-Math.max(b.c,b.o))/(b.h-b.l||atr)
  const absorb=rv>=1.2&&s*b.cv<0&&wick>=.35
  const macd=s*(ind[i].hist-ind[i-2].hist)>0,ema=s*(c-ind[i].ema)>0
  const cv=s*(flow+b.cv-prior)>0,trend=s*(c-r[i-20].c)>0
  const evidence=+macd + +cv + +sweep + +absorb
  const base=s+'/'+Math.min(2,evidence),detail=base+'/'+Number(trend)+'/'+Number(ema)
  return {i,c,s,atr,sweep,absorb,macd,cv,ema,rv,trend,lo,hi,
   keys:[detail+'/'+Number(sweep||absorb)+'/'+Number(rv>1),detail,base]}
 }
 // A prospective extreme must be followed by two closed bars and a move away.
 function label(r,z){
  const {i,c,s,atr}=z
  const edge=x=>s>0?x.l:x.h
  let j=i
  for(let k=i+1;k<=i+3;k++)if(s*(edge(r[k])-edge(r[j]))<0)j=k
  const pivot=edge(r[j]),depth=s*(c-pivot)/atr
  const extreme=s*(pivot-(s>0?z.lo:z.hi))<0
  let bounce=false
  for(let k=j+1;k<=i+H;k++){
   if(s*(edge(r[k])-pivot)<0)break
   const move=s*(r[k].c-pivot)/atr
   if(move>=.75)bounce=true
   if(extreme&&k>=j+2&&move>=1.5&&s*(r[k].c-(s>0?z.hi:z.lo))>0)
    return {type:'turn',lead:j-i,depth,duration:k-i}
  }
  return {type:bounce?'bounce':'continue'}
 }
 function levels(z,m){
  const {s,c,atr}=z,e=c-s*atr*m.depth,limit=c-s*atr*m.far
  const sl=limit-s*.55*atr,risk=Math.abs(e-sl)
  const tp=e+s*2.5*risk
  return {s,e,sl,tp,t1:e+s*risk,low:Math.min(limit,c-s*m.near*atr),high:Math.max(limit,c-s*m.near*atr),
   rr:(2.5*risk-fee*(e+tp))/(risk+fee*(e+sl)),duration:m.duration}
 }
 function replay(r,i,p){
  const {s,e,sl,tp}=p
  let at=0
  for(let k=1;k<=p.duration;k++){
   const b=r[i+k],adverse=s>0?b.l:b.h,favorable=s>0?b.h:b.l
   if(!at){
    if(s*(adverse-e)<=0)at=k
    else if(s*(favorable-tp)>=0||k===3)return {miss:true,end:i+k}
    else continue
   }
   const stop=s*(adverse-sl)<=0,hit=k>at&&s*(favorable-tp)>=0
   if(stop||hit||k===p.duration){
    const out=stop?(s*(b.o-sl)<0?b.o:sl):hit?tp:b.c
    return {net:(s*(out-e)-fee*(e+out))/(Math.abs(sl-e)+fee*(sl+e)),end:i+k,at}
   }
  }
 }
 function build(r,cut=Math.floor(.75*r.length)){
  if(r.length<160)return null
  const ind=indicators(r),bank=new Map(),models=new Map(),step=r.at(-1).T-r.at(-1).t+1
  let tops=0,bottoms=0,total=0,turns=0
  const seen=new Set()
  for(let i=40;i+H<cut;i++){
   const z=features(r,ind,i)
   if(!z||r[i+H].T-r[i-20].T!==(H+20)*step)continue
   const y=label(r,z)
   total++;turns+=+(y.type==='turn')
   if(y.type==='turn'){
    const id=z.s+'/'+(i+y.lead)
    if(!seen.has(id)){seen.add(id);if(z.s>0)bottoms++;else tops++}
   }
   for(const key of z.keys){
    if(!bank.has(key))bank.set(key,[])
    bank.get(key).push(y)
   }
  }
  function predict(i){
   const z=features(r,ind,i)
   if(!z||r[i].T-r[i-20].T!==20*step)return {}
   const key=z.keys.find(k=>bank.get(k)?.length>=30)
   if(!key)return {z}
   if(!models.has(key)){
    const a=bank.get(key),n=a.length,turn=a.filter(y=>y.type==='turn'),bounce=a.filter(y=>y.type==='bounce').length
    const depth=turn.map(y=>y.depth).sort((a,b)=>a-b),times=turn.map(y=>y.duration).sort((a,b)=>a-b)
    const q=f=>depth[Math.floor(f*(depth.length-1))]
    const m={n,count:turn.length,bounce,cont:n-bounce-turn.length,key}
    const base=turns/total
    m.alert=m.count>=8&&m.count/n>base+Math.sqrt(base*(1-base)/n)
    if(m.count>=8)Object.assign(m,{near:q(.25),depth:q(.5),far:q(.75),duration:Math.max(5,times[Math.floor(.75*(times.length-1))])})
    models.set(key,m)
   }
   const m=models.get(key)
   return {z,m,p:m.depth>0?levels(z,m):null}
  }
  const b={n:0,turn:0,alerts:0,hits:0,early:0,lead:0,trades:0,w:0,net:0,miss:0,cost:0,none:0}
  const groups=new Map()
  let free=cut
  for(let i=cut;i+H<r.length;i++){
   if(r[i+H].T-r[i].T!==H*step)continue
   const {z,m,p}=predict(i)
   if(!m){if(z)b.none++;continue}
   const y=label(r,z)
   b.n++;b.turn+=+(y.type==='turn')
   if(!m.alert)continue
   b.alerts++
   if(y.type==='turn'){b.hits++;if(y.lead>0){b.early++;b.lead+=y.lead}}
   if(i<free||!p)continue
   if(p.rr<1.5||Math.min(p.sl,p.tp)<=0){b.cost++;continue}
   const u=replay(r,i,p);free=u.end
   if(u.miss){b.miss++;continue}
   b.trades++;b.net+=u.net;b.w+=+(u.net>0)
   if(!groups.has(m.key))groups.set(m.key,{n:0,net:0})
   const g=groups.get(m.key);g.n++;g.net+=u.net
  }
  const last=predict(r.length-1)
  return {...last,b,tops,bottoms,n:r.length,t:r.at(-1).T,local:groups.get(last.m?.key)||{n:0,net:0}}
 }
 function status(q,v){
  if(!q)return 'CHỜ · Thiếu lịch sử'
  const {z,m,p,b,local}=q
  if(!z)return 'CHỜ · Chưa sát cực trị'
  if(!m)return 'CHỜ · Chưa đủ 30 mẫu'
  if(!m.alert)return m.bounce>Math.max(m.count,m.cont)?'CHỜ · Nghi hồi ngắn':m.cont>Math.max(m.count,m.bounce)?'CHỜ · Nghi tiếp diễn':'CHỜ · Chưa rõ'
  if(!p)return 'CHỜ · Thiếu vùng'
  if(!(v.mask&(z.s>0?1:2)))return 'CHỜ · Hướng tắt'
  const k=v.d.k
  if(z.s>0?k.l<=p.sl||k.h>=p.tp:k.h>=p.sl||k.l<=p.tp)return 'HỦY · Đã vượt giới hạn'
  if(p.rr<1.5)return 'CHỜ · R/R thấp'
  if(b.trades<30||local.n<10)return 'CHỜ · Chưa đủ kiểm định'
  if(b.net<=0||local.net<=0||b.hits*b.n<=b.turn*b.alerts)return 'CHỜ · Chưa có lợi thế'
  return (z.s>0?k.l<=p.e:k.h>=p.e)?'ĐÃ CHẠM · Mô phỏng':'ĐỢI ENTRY · Mô phỏng'
 }
 function update(key,v){
  const j=v.mem,R=v.m.R,r=j?.ready&&!j.gap&&j.rows.at(-1)?.T===R.at(-1).T?j.rows:R
  let q=cache.get(key)
  if(!q||q.t!==r.at(-1).T||q.n!==r.length&&(r.length===j?.limit||j?.ended||Math.floor(q.n/2500)!==Math.floor(r.length/2500))){
   q=build(r);cache.set(key,q)
  }
  const state=status(q,v)
  if(!q)return {state,text:state}
  const {z,m,p,b,local}=q
  const side=z?(z.s>0?'Dò đáy':'Dò đỉnh'):'Quan sát'
  const lines=[side+' · '+state]
  if(m)lines.push('Đảo / hồi / tiếp diễn · '+m.count+' / '+m.bounce+' / '+m.cont)
  if(z)lines.push([z.sweep?'Quét và thu hồi':'',z.absorb?'Nghi hấp thụ':'',z.macd?'MACD cải thiện':'',z.cv?'Δ CVD cải thiện':'','RVOL '+z.rv.toFixed(2)].filter(Boolean).join(' · '))
  if(p&&m.alert&&!state.startsWith('HỦY'))lines.push('Vùng giả định '+fmt(p.low)+' – '+fmt(p.high),
   (z.s>0?'LONG':'SHORT')+' '+fmt(p.e)+' · SL '+fmt(p.sl),'TP1 '+fmt(p.t1)+' · TP2 '+fmt(p.tp)+' · R/R '+p.rr.toFixed(2)+' · '+p.duration+' nến')
  const audit=[q.n+' nến · học '+q.bottoms+' đáy / '+q.tops+' đỉnh',
   'Đúng '+b.hits+'/'+b.alerts+' ('+pct(b.hits,b.alerts)+') · nền '+b.turn+'/'+b.n+' ('+pct(b.turn,b.n)+')',
   'Báo trước cực trị '+b.early+' lần'+(b.early?' · TB '+(b.lead/b.early).toFixed(1)+' nến':'')+' · thiếu mẫu '+b.none,
   'Mô phỏng '+b.w+'/'+b.trades+' lãi · '+b.net.toFixed(2)+'R · chưa khớp '+b.miss+' · loại R/R '+b.cost,
   'Cùng nhóm '+local.n+' lệnh · '+local.net.toFixed(2)+'R'].join('\n')
  return {...q,state,side,text:lines.join('\n'),audit}
 }
 function draw(g,q,f,y,top,bottom,right){
  if(!q)return
  g.fillStyle='#081725';g.fillRect(12,top,right-12,35);g.fillStyle='#fff';g.font='bold 11px system-ui'
  g.fillText('B14 V23 · '+f+' · '+(q.side||'CHỜ'),16,top+14,right-20)
  g.fillText(q.state+' · giả định',16,top+29,right-20)
  const p=q.p
  if(!p||!q.m.alert||q.state.startsWith('HỦY'))return
  g.fillStyle='#80e4d633';g.fillRect(12,y(p.high),right-12,y(p.low)-y(p.high))
  let last=top+35
  g.setLineDash([5,4]);g.lineWidth=1
  for(const [k,n] of [['Entry',p.e],['SL',p.sl],['TP1',p.t1],['TP2',p.tp]].sort((a,b)=>b[1]-a[1])){
   const h=y(n)
   if(h<top+35||h>bottom)continue
   g.strokeStyle=g.fillStyle=k==='SL'?'#ff977b':'#89ead0';g.beginPath();g.moveTo(12,h);g.lineTo(right,h);g.stroke()
   last=Math.max(last+13,h-2);if(last<bottom)g.fillText(k+' '+fmt(n),16,last)
  }
 }
 return {features,indicators,label,build,update,status,draw,replay}
}
