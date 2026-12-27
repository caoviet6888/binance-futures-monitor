// Shadow experiment only. No access to the trading or notification paths.
export function parallel14(){
 const memo=new WeakMap(),names=['Cấu trúc','Dòng tiền','EMA','MACD','RSI','Vol/OB/FVG'],caps=[25,25,15,15,10,10]
 function levels(R,find){
  if(memo.has(R))return memo.get(R)
  const raw=R.map(b=>[b.t,b.o,b.h,b.l,b.c,b.v,b.T]),last=R.at(-1),step=last.T+1-last.t
  const lines=[]
  for(const n of [25,60,false]){
   try{
    const tr=find?.(raw,n)
    for(const l of tr?.lines||[]){
     if(l.invalid||l.br>=0||!l.A||!l.B||l.B.i<=l.A.i||lines.some(p=>p.side===l.side))continue
     const a=tr.c[l.A.i].x[0],b=tr.c[l.B.i].x[0],v=l.B.v+(last.t+step-b)*(l.B.v-l.A.v)/(b-a)
     if(Number.isFinite(v)&&Math.abs(v-last.c)<4*last.atr)lines.push({side:l.side,a,b,av:l.A.v,bv:l.B.v,v})
    }
   }catch{}
  }
  const top=lines.find(p=>p.side===-1),bot=lines.find(p=>p.side===1)
  let upper=top?.v??Math.max(...R.slice(-5).map(b=>b.h)),lower=bot?.v??Math.min(...R.slice(-5).map(b=>b.l))
  if(upper<=lower){lines.length=0;upper=Math.max(...R.slice(-5).map(b=>b.h));lower=Math.min(...R.slice(-5).map(b=>b.l))}
  const shape=lines.length<2?lines.length?'Một biên V190':'Biên 5 nến':
   top.v<top.bv&&bot.v>bot.bv?'Hội tụ V190':top.v>top.bv&&bot.v<bot.bv?'Mở rộng V190':'Kênh V190'
  const result={upper:upper+.05*last.atr,lower:lower-.05*last.atr,shape,lines,step}
  memo.set(R,result);return result
 }
 function score(R,x,pattern,t,now,mask,find){
  const z=R.at(-1),p=levels(R,find),w=t?.r?.windows,k=t?.r?.k
  const fresh=k&&now>=t.at&&now-t.at<=6000&&now-k.event<=6000&&k.event<=now+1000&&k.end>=now
  const ready=fresh&&[15,60,300].every(n=>Number.isFinite(w?.[n]?.delta))
  const cv=R.slice(-20).reduce((s,b)=>s+b.cv,0)
  const patternSide=pattern?.similarity>=70?pattern.s:0
  const method=patternSide?'Mẫu xác nhận':p.lines.length?'Biên V190':'Chỉ báo + dòng tiền'
  const sides=[1,-1].map(s=>{
   const trigger=s>0?p.upper:p.lower,cancel=s>0?p.lower:p.upper
   const crossed=s*(x.c-trigger)>0,align=v=>s*v>0?1:0
   const parts=[
    (crossed&&p.lines.some(a=>a.side===-s)?10:0)+10*align(patternSide)+5*align(z.bos||z.sweep),
    (ready?5*align(w[15].delta)+5*align(w[60].delta)+10*align(w[300].delta):0)+5*align(cv),
    5*(align(x.c-z.e20)+align(z.e20-z.ema[5])+align(z.e5-z.e20)),
    5*(align(x.hist)+align(x.hist-z.hist)+align(z.fast)),
    5*align(x.rsi-50)+5*(z.X[24]?align(z.X[24]):align(x.rsi-z.r)),
    5*(z.rv>=1?align(z.c-z.o):0)+5*align(x.zone?(x.zone.d||z.X[21]):z.touch||z.X[21])
   ]
   return {s,trigger,cancel,crossed,parts,total:parts.reduce((a,b)=>a+b,0)}
  })
  for(const a of sides){
   const other=sides[a.s===1?1:0],missing=[]
   if(!a.crossed)missing.push('chưa vượt biên')
   if(a.total<65)missing.push('thiếu '+(65-a.total)+' điểm')
   if(a.total-other.total<15)missing.push('chênh dưới 15')
   if(!fresh)missing.push('chờ V6 LIVE đúng mã')
   else if(!ready)missing.push('chờ đủ 5 phút V6')
   else if(a.s*w[60].delta<=0||a.s*w[300].delta<=0||a.s*w[15].delta<=-10)missing.push('Δ chưa thuận')
   if(patternSide===-a.s)missing.push('mẫu ngược')
   if(!(mask&(a.s===1?1:2)))missing.push('hướng tắt')
   a.reason=missing.join(', ')||'Đủ điều kiện'
   a.ok=!missing.length
  }
  const win=sides.find(v=>v.ok),risk=1.5*z.atr
  const base={p:{...p,name:method},sides,method,ready,cv,delta:ready?[15,60,300].map(n=>w[n].delta):null}
  if(!win||!(risk>0&&x.c>risk*2))return {...base,s:0,reason:'Chờ xác nhận'}
  return {...base,s:win.s,hit:true,entry:x.c,sl:x.c-win.s*risk,tp:x.c+2*win.s*risk}
 }
 function report(log){
  const closed=log.filter(a=>Number.isFinite(a.r))
  return closed.length+' đã xét · '+closed.filter(a=>a.r>0).length+' lãi · '+closed.reduce((s,a)=>s+a.r,0).toFixed(2)+'R'
 }
 return {levels,score,names,caps,report}
}
