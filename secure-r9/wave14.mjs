// Isolated, per-symbol and per-interval shadow simulation.
export function wave14(){
 const spans=[5,15,30,60,180,300],side=s=>s>0?'LONG':'SHORT'
 function flow(t,now){
  const k=t?.r?.k
  if(!k||k.closed||now<t.at||now-t.at>6000||now-k.event>6000||k.event>now+1000||now>k.end)return {}
  const values={}
  for(const n of spans){
   const v=t.r.windows?.[n]?.delta
   if(Number.isFinite(v)&&Math.abs(v)<=100)values[n]=v
  }
  return values
 }
 function detect(R,x,k,s){
  const atr=R.at(-1).atr,key=s>0?'l':'h'
  const live={o:+k.o,h:+k.h,l:+k.l,c:x.c,t:x.t,r:x.rsi,m:x.macd,hist:x.hist,cv:2*Number(k.V)-Number(k.v),v:+k.v}
  const bars=[...R.slice(-45),live]
  for(const i of [bars.length-1,bars.length-2]){
   const b=bars[i],prev=bars[i-1],edge=b[key],range=b.h-b.l
   if(!(range>0&&atr>0)||s*(x.c-edge)<0||s*(x.c-edge)>1.6*atr)continue
   const before=bars.slice(i-12,i),limit=Math.min(...before.map(q=>s*q[key]))
   const wick=(s>0?Math.min(b.o,b.c)-b.l:b.h-Math.max(b.o,b.c))/range
   const sweep=s*edge<limit&&s*b.c>limit
   const absorb=wick>=.35&&s*b.cv<0&&b.v>=.6*before.reduce((v,q)=>v+q.v,0)/12
   if(s*edge>limit+.25*atr||!(sweep||absorb||wick>=.4))continue
   let j=i-3
   while(j>=2&&![-2,-1,1,2].every(d=>s*(bars[j+d][key]-bars[j][key])>0))j--
   const notes=[]
   if(sweep)notes.push('Quét và thu hồi biên')
   if(wick>=.35)notes.push('Râu '+Math.round(100*wick)+'%')
   if(absorb)notes.push(s>0?'Hấp thụ bán':'Hấp thụ mua')
   const div=[]
   if(j>=2&&s*(edge-bars[j][key])<0){
    if(s*(b.r-bars[j].r)>0)div.push('RSI')
    if(s*(b.m-bars[j].m)>0)div.push('MACD')
    if(s*(b.hist-bars[j].hist)>0)div.push('MACD Hist')
    if(s*bars.slice(j+1,i+1).reduce((v,q)=>v+q.cv,0)>0)div.push('CVD')
   }
   if(div.length)notes.push('Phân kỳ '+div.join('/'))
   const turn=s*(b.hist-prev.hist)>0&&s*prev.hist<0
   if(turn)notes.push('Hist suy yếu')
   if(!(turn||div.length||absorb)||!(sweep||absorb||div.length))continue
   const entry=edge+s*Math.max(.35*atr,Math.min(atr,s*(b.c-edge)))
   const sl=edge-s*.2*atr,tp=entry+2*(entry-sl)
   if(Math.min(sl,tp)<=0)continue
   return {s,origin:b.t,edge,entry,lo:entry-.16*atr,hi:entry+.16*atr,sl,tp,notes,
    name:sweep?'Quét thanh khoản':absorb?'Hấp thụ':'Phân kỳ'}
  }
 }
 function advance(state,R,x,k,t,now,mask,geo){
  const f=flow(t,now),step=k.T+1-k.t,log=state.log
  const answer=(reason,plan=state.plan)=>({reason,plan,f})
  const last=log.at(-1)
  if(last&&!last.done){
   geo.track(log,{hit:false},x,R)
   if(!last.done)return answer('Đã khóa mô phỏng',last)
  }
  if(last?.end>=x.t)return answer('Kết thúc · '+last.done,null)
  const enabled=s=>mask&(s>0?1:2)
  function clear(reason){
   state.until=x.t+step;state.plan=null;state.reason=reason
   return answer(reason)
  }
  if(state.until>x.t)return answer(state.reason)
  if(!state.plan){
   const pair=[1,-1].filter(enabled).map(s=>detect(R,x,k,s)).filter(Boolean)
   if(pair.length!==1)return answer(pair.length?'Hai hướng mâu thuẫn':'Chờ rút chân, quét hoặc hấp thụ')
   state.plan={...pair[0],t:x.t,at:x.event,expires:x.t+3*step}
  }
  const a=state.plan,s=a.s
  if(!enabled(s))return clear('Đã bỏ hướng theo dõi')
  if(x.t>=a.expires)return clear('Hết hạn 3 nến')
  const invalid=b=>s*(b.c-a.sl)<=0||s*((s>0?b.l:b.h)-a.sl)<=0
  if(invalid({c:x.c,l:+k.l,h:+k.h})||R.slice(-3).some(b=>b.t>=a.t&&invalid(b)))return clear('Đã xuyên mức vô hiệu')
  if(s*(x.c-a.tp)>=0||R.slice(-3).some(b=>b.t>=a.t&&s*(b.c-a.tp)>=0))return clear('Đã qua TP trước khi vào')
  if(![5,15,30].every(n=>Number.isFinite(f[n])))return answer('Theo dõi · chờ Δ 5/15/30 giây')
  if(s*f[5]<5||s*f[15]<=0||s*f[30]<=0)return answer('Chờ Δ 5/15/30 giây cùng hướng')
  if(!(s*f[60]>0))return answer('Cảnh báo sớm · chờ Δ 1 phút')
  if([180,300].some(n=>s*f[n]<=-5))return answer('Δ 3 hoặc 5 phút ngược hướng')
  if(s*(x.hist-R.at(-1).hist)<=0)return answer('Chờ Histogram quay lại')
  if(x.c<a.lo||x.c>a.hi)return answer('Chờ giá về vùng Entry')
  if(x.event<=a.at)return answer('Cảnh báo sớm · chờ cập nhật tiếp')
  const out={...a,hit:true,p:{step,name:a.name},entry:x.c,tp:x.c+2*(x.c-a.sl)}
  geo.track(log,out,x,R)
  state.plan=null
  return answer('Đã khóa mô phỏng',log.at(-1))
 }
 function describe(v){
  const a=v.plan,fmt=n=>n.toFixed(2)
  return ['V14 · '+(a?(a.hit?'':'Theo dõi ')+side(a.s)+' · ':'')+v.reason,
   a?.notes.join(' · '),
   a?(a.hit?'Entry '+fmt(a.entry):'Vùng Entry '+fmt(a.lo)+' – '+fmt(a.hi))+' · TP '+fmt(a.tp)+' · '+(a.hit?'SL ':'Vô hiệu / SL ')+fmt(a.sl):'',
   'Δ '+spans.map(n=>(n<60?n+'s':n/60+'p')+' '+(v.f[n]==null?'—':v.f[n].toFixed(1)+'%')).join(' · ')
  ].filter(Boolean).join('\n')
 }
 function draw(g,v,px,y,top,right){
  const a=v.plan
  if(a){
   const left=Math.max(12,px(a.t))
   if(!a.hit){
    g.fillStyle='#69c8ff44';g.fillRect(left,y(a.hi),right-left,y(a.lo)-y(a.hi))
   }
   for(const [label,value,color] of [[a.hit?'Entry':'Dự kiến',a.entry,'#91ceff'],['TP',a.tp,'#64efd3'],[a.hit?'SL':'Hủy',a.sl,'#ff8b9a']]){
    g.fillStyle=g.strokeStyle=color;g.setLineDash(a.hit?[]:[5,4]);g.beginPath()
    g.moveTo(left,y(value));g.lineTo(right,y(value));g.stroke()
    g.fillText(label+' '+value.toFixed(2),16,y(value)-3)
   }
  }
  g.fillStyle='#091727ee';g.fillRect(12,top+1,right-12,22);g.fillStyle='#ffe298';g.font='bold 12px system-ui'
  g.fillText('B14 V14 · '+(a?(a.hit?'':'Theo dõi ')+side(a.s)+' · ':'')+v.reason,16,top+16,right-22)
 }
 return {advance,describe,draw,detect,flow}
}
