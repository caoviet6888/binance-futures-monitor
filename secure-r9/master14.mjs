// Simulation only. All model inputs are closed bars except the timestamped tape and provisional M5 filter.
export function master14(){
 const step=300000,sg=Math.sign,names=['Hình giá','Nến','Chỉ báo','Dòng tiền','Cấu trúc','Đa khung','20 mẫu']
 function weights(log,prior=[]){
  return names.map((_,i)=>{
   const a=log.filter(x=>Number.isFinite(x.r)&&x.v[i]).slice(-60)
   if(a.length<10)return prior[i]??1
   return 1+0.25*a.reduce((n,x)=>n+sg(x.r)*sg(x.v[i])*x.s,0)/a.length
  })
 }
 function local(R,hits){
  const z=R.at(-1)
  const shape=hits?.[0]||'',candle=hits?.[2]||''
  const chart=/↑|Tam giác tăng|Hai đáy|Ba đáy|vai ngược|Cờ tăng|Nêm giảm|Cốc tay cầm|Đáy tròn|Vùng cầu/.test(shape)?1:/↓|Tam giác giảm|Hai đỉnh|Ba đỉnh|Vai đầu vai|Cờ giảm|Nêm tăng|Cốc ngược|Xu hướng giảm|Vùng cung/.test(shape)?-1:0
  const bar=/tăng|Búa|Sao mai|lính trắng/.test(candle)?1:/giảm|Sao băng|Sao hôm|quạ đen/.test(candle)?-1:z.X[23]
  const tech=sg(z.fan+z.st+sg(z.hist)+sg(z.fast)+sg(z.r-50)+sg(z.k-z.d)+z.X[28]+sg(z.X[9]))
  const shift=z.bos&&R.slice(-21,-1).reverse().find(b=>b.bos)?.bos===-z.bos?z.bos:0
  const structure=sg(z.bos+shift+z.sweep+z.touch+z.X[21]+z.dbl)
  return {shape,candle,chart,bar,tech,structure,shift}
 }
 // Only completed six-bar labels, non-overlapping, with a strictly causal feature window.
 function seed(R,match,bank){
  const stats=names.map(()=>[])
  for(let i=240;i<R.length-6;i+=6){
   const w=R.slice(0,i+1),hits=[]
   match(w,bank,hits)
   const {chart,bar,tech,structure}=local(w,hits)
   ;[chart,bar,tech,0,structure].forEach((v,j)=>{
    if(v)stats[j].push(sg(R[i].pnl[v>0?0:1]))
   })
  }
  return stats.map(a=>a.length<10?1:1+.25*a.reduce((x,y)=>x+y,0)/a.length)
 }
 function evaluate(list,t,now,log){
  const wait=reason=>({s:0,reason})
  const spans=[step,900000,3600000,14400000]
  if(spans.some((n,i)=>list[i]?.R?.at(-1)?.T!==Math.floor(now/n)*n-1))return wait('Chờ nến mới đủ M5, M15, H1 và H4')
  const [m,...higher]=list,R=m.R,z=R.at(-1),p=R.at(-2),B=higher.map(x=>x.R.at(-1).bias)
  const trend=sg(B.reduce((a,b)=>a+b,0)),base={trend,frames:B}
  const hold=reason=>({...base,s:0,reason})
  if(!t)return hold('Chờ kết nối hoặc thêm mã vào nhóm LIVE')
  const {r,x,at,active}=t,w=r.windows
  if(now-at>6000||now<at||!r.k||now-r.k.event>6000||r.k.end<now||r.hist==null||x?.m?.end!==higher[0].R.at(-1).T)return hold('Chờ đồng bộ LIVE và M15')
  if(![15,60,300].every(n=>Number.isFinite(w[n]?.delta)))return hold('Chờ đủ 5 phút dòng tiền liên tục')
  const d=w[300].delta,cvd=x.m.cvd,oi=x.oi,f=x.funding
  const flow=sg(2*sg(d)+sg(w[60].delta)+sg(cvd||0)+(oi>0?sg(w[300].move):0)+(Math.abs(f)>.0005?-sg(f):0))
  const {shape,candle,chart,bar,tech,structure,shift}=local(R,m.hits)
  const votes=[chart,bar,tech,flow,structure,trend,m.s],a=weights(log,m.prior)
  const score=votes.reduce((v,q,i)=>v+q*a[i],0),s=sg(score)
  const conflict=B.some(b=>b===-s)
  const reason=!s?'Điểm tổng hợp cân bằng':!t.live?'Chờ nến M5 LIVE mới':t.live.conflict?'Các mẫu LIVE ngược chiều':!t.live.s?'Chưa khớp tiêu chí LIVE':
   t.live.s!==s?'Mẫu LIVE chưa cùng hướng điểm tổng hợp':!s||Math.abs(score)<3.5?'Chưa đủ đồng thuận':trend!==s||conflict||B.filter(b=>b===s).length<2?'Khung lớn chưa xác nhận':
   flow!==s||d*s<=0||w[60].delta*s<=0||w[15].delta*s<=-10?'Dòng tiền chưa xác nhận':
   active===-s||tech===-s||m.s===-s?'LIVE, chỉ báo hoặc mẫu lịch sử ngược chiều':
   !(active===s||structure===s||bar===s||z.X[2]===s||s*(z.hist-p.hist)>0&&s*p.hist<=0&&s*z.hist>0)?'Chờ điểm kích hoạt M5 hoặc LIVE':''
  return {...base,s:reason?0:s,reason:reason||'Đủ điều kiện mô phỏng',score,votes,model:t.live?.model,ref:t.live?.id,price:t.live?.c,risk:z.atr*1.5,shift,d,cvd,oi,f,shape,candle}
 }
 function settle(log,R){
  let changed=false
  for(const x of log){
   if(x.done||R.at(-1).T<x.start)continue
   const i=R.findIndex(z=>z.t===x.start)
   if(i<0){x.done='Thiếu lịch sử';changed=true;continue}
   const e=R[i].o,s=x.s,risk=x.risk,sl=e-s*risk,tp=e+s*2*risk
   if(!x.e){Object.assign(x,{e,sl,tp});changed=true}
   for(let j=i;j<Math.min(i+6,R.length);j++){
    const {o,l,h,c,T}=R[j]
    const stop=s>0?l<=sl:h>=sl,target=s>0?h>=tp:l<=tp
    const exit=s*(o-sl)<=0||s*(o-tp)>=0?o:stop?sl:target?tp:j===i+5?c:null
    if(exit===null)continue
    Object.assign(x,{exit,T,r:(s*(exit-e)-.0006*(e+exit))/risk,done:s*(exit-sl)<=0?'SL':s*(exit-tp)>=0?'TP':'6 nến'})
    changed=true;break
   }
  }
  return changed
 }
 function record(log,out,now){
  if(!out.s||!(out.risk>0)||log.some(x=>!x.done||x.start>now||x.T>=now))return false
  log.push({at:now,start:(Math.floor(now/step)+1)*step,s:out.s,risk:out.risk,v:out.votes,score:out.score,model:out.model,ref:out.ref,estimate:out.price})
  if(log.length>300)log.shift()
  return true
 }
 return {seed,evaluate,record,settle,weights,names}
}
export function panel14(core,coins,result,$,running,readLive,custom=()=>false){
 const engine=core(),logs={},feeds={},key='viet14.master10.',num=n=>Number.isFinite(n)?n.toFixed(2):'—'
 const time=n=>new Date(n).toLocaleString('vi-VN'),side=n=>n>0?'LONG':n<0?'SHORT':'CHỜ'
 let warn='',last=0
 for(const c of coins){
  logs[c]=[]
  try{
   const a=JSON.parse(localStorage.getItem(key+c)||'[]')
   if(Array.isArray(a))logs[c]=a.filter(x=>x&&Array.isArray(x.v)&&Number.isFinite(x.start)&&Number.isFinite(x.at)).slice(-300)
  }catch{warn='Không đọc được bộ nhớ'}
 }
 function update(selected,force=false){
  const now=Date.now()
  if(!force&&now-last<1000&&now>=last)return
  last=now
  for(const c of coins){
   const list=['5m','15m','1h','4h'].map(f=>result.get(c+f)),log=logs[c],m=list[0]
   let dirty=m?.R&&engine.settle(log,m.R)
   const live=running()?readLive(c,m?.R,now):null
   const out=running()?engine.evaluate(list,feeds[c]&&{...feeds[c],live},now,log):{s:0,reason:'Đã dừng'}
   if(!custom(c)&&engine.record(log,out,now))dirty=true
   const order=log.find(x=>!x.done)
   if(order&&!order.e&&live?.t===order.start){
    order.e=live.o;order.sl=live.o-order.s*order.risk;order.tp=live.o+2*order.s*order.risk;dirty=true
   }
   if(dirty)try{localStorage.setItem(key+c,JSON.stringify(log))}catch{warn='Chưa lưu được trên máy'}
   if(c!==selected)continue
   const pending=log.find(x=>!x.done),a=log.filter(x=>Number.isFinite(x.r)),weights=engine.weights(log,m?.prior)
   const entry=pending?.e??pending?.estimate
   const plan=pending?[pending.model,pending.e?'Đã mở mô phỏng':'Dự kiến · mở M5 '+time(pending.start),entry?'Entry '+num(entry)+' · TP '+num(entry+2*pending.s*pending.risk)+' · SL '+num(entry-pending.s*pending.risk):'', 'SL 1,5 ATR · TP 2R · xét tối đa 6 nến đóng'].filter(Boolean).join('\n'):'Chưa có vị thế'
   const note=live?'M5 LIVE '+time(live.event)+' · '+num(live.c)+' · RSI '+num(live.rsi)+' · Hist '+num(live.hist)+'\n'+(live.model?live.model+' · '+(live.conflict?'Mâu thuẫn':live.s>0?'Thiên tăng':'Thiên giảm')+' · '+live.why+' (tham khảo '+live.id+')':'Chưa có mẫu')+'\n'+(live.nearest?'Đường giá gần ảnh '+live.nearest:'Chưa có đường giá đủ gần')+' · Nến có thể đổi':'Chưa có M5 LIVE mới'
   $('verdict').textContent=c+' · '+(pending?'Theo dõi '+side(pending.s):side(out.s))
   $('verdict').className=(pending?.s||out.s)>0?'up':(pending?.s||out.s)<0?'down':'zero'
   $('why').textContent=(pending?'Đánh giá mới '+side(out.s)+' · ':'')+out.reason+'\n'+note+
    (out.frames?'\nM15 / H1 / H4  '+out.frames.map(v=>v>0?'↑':v<0?'↓':'—').join(' / '):'')+
    (out.votes?' · Điểm '+num(out.score)+'\nΔ 5p '+num(out.d)+'% · CVD20 '+num(out.cvd)+'\nΔ OI '+num(out.oi)+'% · Funding '+num(out.f==null?null:out.f*100)+'%'+(out.shift?' · CHoCH 20 nến':''):'')+'\n'+plan
   $('factors').textContent=engine.names.map((n,i)=>n+' '+(out.votes?['↓','·','↑'][out.votes[i]+1]:'—')+' ×'+num(weights[i])).join('   ')+
    '\n'+[out.shape,out.candle].filter(Boolean).join(' · ')
   $('history10').textContent=a.length+' đã xét · '+a.filter(x=>x.r>0).length+' lãi · '+num(a.reduce((v,x)=>v+x.r,0))+'R '+warn+'\n'+log.slice(-10).reverse().map(x=>time(x.at)+' · '+side(x.s)+' · '+(x.model||'V10')+' · '+(x.done||'Đang chờ')+' '+num(x.r)+'R').join('\n')
  }
 }
 return {csv(){
  const rows=['symbol,signalUTC,openUTC,side,score,entry,SL,TP,exit,reason,R,model,ref,estimate']
  for(const c of coins)for(const x of logs[c]){
   rows.push([c+'USDT',new Date(x.at).toISOString(),new Date(x.start).toISOString(),side(x.s),x.score,x.e,x.sl,x.tp,x.exit,x.done||'WAIT',x.r,x.model,x.ref,x.estimate].map(v=>JSON.stringify(v??'')).join(','))
  }
  return rows.join('\n')
 },update,receive:({s,...t})=>{feeds[s.slice(0,-4)]=t},reset:()=>{for(const c of coins)delete feeds[c]}}
}
