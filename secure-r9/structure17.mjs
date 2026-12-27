// Experimental price/volume rules. Pivots and evidence use closed bars only.
export function structure17(){
 const memo=new WeakMap(),fmt=v=>v.toFixed(2),dir=s=>s>0?'LONG':s<0?'SHORT':'CHỜ'
 function scan(R){
  if(memo.has(R))return memo.get(R)
  const z=R.at(-1),prior=R.slice(-101,-1),points=[],zones=[]
  for(let i=2;i<prior.length-2;i++){
   const b=prior[i],w=prior.slice(i-2,i+3)
   for(const [s,k] of [[1,'h'],[-1,'l']]){
    if(w.every(t=>t===b||s*(b[k]-t[k])>0))points.push({s,t:b.t,v:b[k]})
   }
  }
  const highs=points.filter(p=>p.s>0),lows=points.filter(p=>p.s<0)
  const trend=a=>a.length<2?0:Math.sign(a.at(-1).v-a.at(-2).v)
  const h=trend(highs),l=trend(lows),main=h===l?h:0
  const structure=(h>0?'HH':h<0?'LH':'Đỉnh chưa rõ')+' / '+(l>0?'HL':l<0?'LL':'Đáy chưa rõ')
  const recent=prior.slice(-20),up=Math.max(...recent.map(b=>b.h)),down=Math.min(...recent.map(b=>b.l))
  const upper=Math.max(highs.at(-1)?.v??up,...prior.filter(b=>b.t>highs.at(-1)?.t).map(b=>b.h))
  const lower=Math.min(lows.at(-1)?.v??down,...prior.filter(b=>b.t>lows.at(-1)?.t).map(b=>b.l))
  const broken=z.c>upper?1:z.c<lower?-1:0
  const sweep=+(z.l<lower&&z.c>lower)-+(z.h>upper&&z.c<upper)
  const leg=Math.sign(z.c-R.at(-4).c)
  const phase=broken?(main===-broken?'CHoCH · có thể đảo chiều':main?'BOS · tiếp diễn':'Phá vùng giá')+(broken>0?' ↑':' ↓'):
   sweep?(sweep>0?'Quét đáy và thu hồi':'Quét đỉnh và thu hồi'):
   main&&leg===-main?(z.rv<1?'Hồi với khối lượng thấp':'Hồi · cần kiểm tra lực ngược') :main?'Theo sóng chính':'Chưa rõ sóng chính'
  const width=z.h-z.l,pos=width?(z.c-z.l)/width:.5,pressure=z.v?z.cv/z.v:0
  const stalled=z.rv>=1.5&&(width<.85*z.atr||Math.abs(z.c-z.o)<.3*z.atr)
  const absorb=stalled?(pressure<-.1&&pos>.55?1:pressure>.1&&pos<.45?-1:0):0
  const riskTop=z.rv>=1.5&&z.h>=up&&pos<.35
  const effort=absorb>0?'Nghi hấp thụ bán':absorb<0?'Nghi hấp thụ mua':riskTop?'Nghi phân phối ở đỉnh':stalled?'Khối lượng cao, giá ít tiến triển':pressure>0?'Mua chủ động trội':pressure<0?'Bán chủ động trội':'Cân bằng'
  for(let i=R.length-1;i>=R.length-30;i--){
   const b=R[i],a=R[i-2],after=R.slice(i+1)
   if(!zones.some(q=>q.name==='FVG')){
    if(b.l>a.h&&after.every(q=>q.l>a.h))zones.push({name:'FVG',s:1,t:b.t,h:b.l,l:a.h})
    if(b.h<a.l&&after.every(q=>q.h<a.l))zones.push({name:'FVG',s:-1,t:b.t,h:a.l,l:b.h})
   }
   if(b.ob&&!zones.some(q=>q.name==='OB')){
    const p=b.ob
    if(after.every(q=>p.d>0?q.c>=p.l:q.c<=p.h))zones.push({name:'OB',s:p.d,t:p.t,l:p.l,h:p.h})
   }
  }
  const out={z,upper,lower,points,main,phase,structure,broken,sweep,absorb,effort,pressure,zones,riskTop}
  memo.set(R,out);return out
 }
 function evaluate(v,costs){
  const {x,m:{R},mask}=v,b=scan(R),{z,upper,lower,broken,sweep,absorb,pressure}=b
  const levels=[1,-1].map(s=>{
   const edge=s>0?upper:lower,opposite=s>0?lower:upper
   const volume=z.rv>=1.1&&s*pressure>0
   const reclaim=sweep===s&&absorb===s
   const confirmed=(broken===s&&volume||reclaim)&&s*(x.c-(reclaim?opposite:edge))>0
   return {s,edge,opposite,confirmed}
  })
  const wait=reason=>({...b,levels,s:0,reason})
  const chosen=levels.find(t=>t.confirmed)
  if(!chosen)return wait(broken?'Chờ giá giữ biên, RVOL ≥ 1,1 và Δ thuận':'Chờ đóng vượt biên hoặc quét kèm hấp thụ')
  const {s}=chosen
  if(!(mask&(s>0?1:2)))return wait(dir(s)+' ngoài hướng chọn')
  if(s*absorb<0||s>0&&b.riskTop||s*x.hist<=0||s*(x.c-z.e20)<=0)return wait('Chờ EMA20, MACD và lực nến đồng thuận')
  if(Math.abs(x.c-z.c)>.5*z.atr)return wait('Giá đã xa nến xác nhận')
  const entry=x.c,sl=(s>0?z.l:z.h)-s*.15*z.atr,risk=s*(entry-sl)
  if(!(risk>0))return wait('Mất vùng bảo vệ')
  const targets=b.points.filter(p=>p.s===s).map(p=>p.v).concat(b.zones.filter(q=>q.s===-s).map(q=>s>0?q.l:q.h),entry+s*2.5*risk)
  const tp=targets.filter(t=>s*(t-entry)>0).sort((a,b)=>s*(a-b))[0],net=costs(s,entry,tp,sl)
  if(!(net.rr>=1.5))return wait('R/R ròng '+fmt(net.rr)+' dưới 1,50')
  return {...b,levels,s,reason:b.phase,plan:{s,hit:true,entry,sl,tp,net,p:{name:b.phase,step:z.T+1-z.t},structure:b.structure,effort:b.effort,rv:z.rv,pressure}}
 }
 function describe(b,cur,log){
  const done=log.filter(t=>Number.isFinite(t.r))
  return ['V17 · '+dir(cur.s)+' · '+b.structure+' · '+b.phase,
   b.effort+' · RVOL '+fmt(b.z.rv)+'× · Δ nến đóng '+fmt(100*b.pressure)+'%',
   cur.hit?'Khóa mô phỏng · '+cur.p.name+' · Entry '+fmt(cur.entry)+' · TP '+fmt(cur.tp)+' · SL '+fmt(cur.sl)+' · R/R ròng '+fmt(cur.net.rr):cur.reason,
   ...b.levels.map(t=>dir(t.s)+(t.s>0?' trên ':' dưới ')+fmt(t.edge)+' · hủy '+fmt(t.opposite)),
   ...b.zones.map(q=>q.name+(q.s>0?' ↑ ':' ↓ ')+fmt(q.l)+' – '+fmt(q.h)),
   'Sau phí · '+done.filter(t=>t.r>0).length+' lãi / '+done.filter(t=>t.r<=0).length+' không lãi'].join('\n')
 }
 function draw(g,b,cur,px,y,top,right,x){
  const green='#55ecc4',red='#ff8795'
  g.font='bold 11px system-ui'
  for(const q of b.zones){
   const left=Math.max(12,px(q.t))
   g.fillStyle=q.s>0?'#50e5bf25':'#ff789925';g.fillRect(left,y(q.h),right-left,y(q.l)-y(q.h))
   g.fillStyle='#e3d4ff';g.fillText(q.name,left,y(q.h)-2)
  }
  for(const s of [1,-1]){
   const pair=b.points.filter(p=>p.s===s).slice(-2)
   if(pair.length===2){
    g.setLineDash([]);g.beginPath();g.strokeStyle=s>0?red:green
    g.moveTo(px(pair[0].t),y(pair[0].v));g.lineTo(px(pair[1].t),y(pair[1].v));g.stroke()
   }
  }
  const lines=cur.hit?[['Entry',cur.entry,'#92cfff'],['SL',cur.sl,red],['TP',cur.tp,green]]:b.levels.map(t=>[dir(t.s),t.edge,t.s>0?green:red])
  for(const [name,v,col] of lines){
   g.strokeStyle=g.fillStyle=col;g.setLineDash([4,4]);g.beginPath()
   g.moveTo(12,y(v));g.lineTo(right,y(v))
   if(!cur.hit){g.moveTo(px(x.t),y(x.c));g.lineTo(Math.min(right,px(x.t)+34),y(v))}
   g.stroke();g.fillText(name+' '+fmt(v),15,y(v)-3)
  }
  g.fillStyle='#071626ef';g.fillRect(12,top+1,right-12,23);g.fillStyle='#fff'
  g.fillText('B14 V17 · '+dir(cur.s)+' · '+b.structure+' · '+b.phase,16,top+16,right-22)
 }
 function consensus(votes){
  return votes.length&&votes[0]&&votes.every(v=>v===votes[0])?votes[0]:0
 }
 return {scan,evaluate,describe,draw,consensus}
}
