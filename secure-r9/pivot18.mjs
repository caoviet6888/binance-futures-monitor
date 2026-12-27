// Self-contained browser module. Only label() reads candles beyond a cutoff.
export function pivot18(){
 const cache=new WeakMap(),names=['Hỗ trợ / kháng cự','Spring / Upthrust','Hấp thụ','Hồi OB / FVG / EMA20','Phân kỳ']
 const dir=s=>s>0?'LONG':s<0?'SHORT':'CHỜ',fmt=x=>x.toFixed(2)
 function features(R,i,s){
  const z=R[i],a=z.atr,k=s>0?'l':'h',w=R.slice(i-12,i)
  const p=w.reduce((b,c)=>s*(b[k]-c[k])<0?b:c),edge=p[k]
  const range=z.h-z.l||a,close=s*(z.c-z[k])/range,delta=z.v?z.cv/z.v:0
  const wick=s*((s>0?Math.min(z.o,z.c):Math.max(z.o,z.c))-z[k])/range
  const dist=s*(z[k]-edge)/a,back=s*(z.c-edge)>0
  const touch=Math.abs(dist)<=.35&&back&&close>.65&&wick>.25
  const fake=dist<0&&back&&close>.55
  const absorb=dist<.5&&z.rv>=1.25&&s*delta<-.1&&wick>.33&&close>.6
  const area=[]
  if(z.tested?.d===s)area.push('OB')
  for(let j=i-1;j>=i-15;j--){
   const hi=s>0?R[j].l:R[j-2].l,lo=s>0?R[j-2].h:R[j].h
   if(hi>lo&&z.l<=hi&&z.h>=lo&&s*(z.c-(s>0?lo:hi))>0&&R.slice(j+1,i).every(t=>s*((s>0?t.l:t.h)-(s>0?lo:hi))>0)){
    area.push('FVG');break
   }
  }
  if(z.l<=z.e20&&z.h>=z.e20&&s*(z.c-z.e20)>0)area.push('EMA20')
  const pull=area.length>0&&s*(z.e20-R[i-5].e20)>0&&s*(z.c-z.o)>0
  const div=[]
  if(dist<0&&p.t<=R[i-3].t){
   if(s*(z.r-p.r)>0)div.push('RSI')
   if(s*(z.m-p.m)>0)div.push('MACD')
   if(s*R.slice(i-12,i+1).reduce((v,b)=>v+(b.t>p.t?b.cv:0),0)>0)div.push('CVD')
  }
  const flags=[touch,fake,absorb,pull,div.length>=2&&close>.5]
  return {s,edge,t:p.t,flags,div,area,vec:[...flags.map(Number),Math.max(-2,Math.min(2,dist)),wick,close,s*delta,Math.min(3,z.rv)/2,s*(z.r-50)/25,s*z.hist/a]}
 }
 function label(R,i,s){
  const z=R[i],k=s>0?'l':'h'
  return R.slice(i-2,i+3).every(b=>b===z||s*(b[k]-z[k])>0)&&s*(R[i+5].c-z.c)>=z.atr
 }
 function learn(R){
  if(cache.has(R))return cache.get(R)
  const cut=Math.floor(R.length*.75),train=[],test=[]
  for(let i=40;i+5<R.length;i++){
   if(i<cut&&i+5>=cut)continue
   for(const s of [1,-1]){
    const q=features(R,i,s)
    const pool=i<cut?train:test
    pool.push({i,s,vec:q.vec,ok:label(R,i,s)})
   }
  }
  function vote(q){
   const nn=train.filter(t=>t.s===q.s).map(t=>({ok:t.ok,d:t.vec.reduce((r,n,j)=>r+(n-q.vec[j])**2,0)})).sort((a,b)=>a.d-b.d).slice(0,12)
   return nn.filter(t=>t.ok).length
  }
  const check=test.filter(t=>vote(t)>=4)
  const current=[1,-1].map(s=>{const q=features(R,R.length-1,s);return {...q,n:vote(q)}})
  const result={current,trained:train.filter(t=>t.ok).length,checked:check.length,correct:check.filter(t=>t.ok).length,cut}
  cache.set(R,result);return result
 }
 function plan(v,q,j,cost){
  const {x,mask,m:{R}}=v,z=R.at(-1),s=q.s
  const wait=reason=>({s:0,reason})
  if(!q.flags[j]||!(mask&(s>0?1:2)))return wait('Chưa có mẫu theo hướng bật')
  if(s*(x.c-z.c)<=0||s*(x.hist-z.hist)<=0)return wait('Chờ giá và Hist quay lại')
  if(Math.abs(x.c-z.c)>.6*z.atr)return wait('Đã xa vùng')
  const entry=x.c,sl=(s>0?z.l:z.h)-s*.18*z.atr,risk=s*(entry-sl)
  if(!(risk>0)||s*((s>0?+v.d.k.l:+v.d.k.h)-sl)<=0)return wait('Đã xuyên SL')
  const opposite=learn(R).current.find(b=>b.s===-s).edge
  const tp=entry+s*Math.min(3*risk,s*(opposite-entry)),tp1=entry+s*risk
  const net=cost(s,entry,tp,sl)
  if(net.rr<1.5||!Number.isFinite(net.rr))return wait('Thiếu dư địa sau phí')
  return {s,hit:true,entry,tp1,tp,sl,net,p:{name:names[j],step:z.T+1-z.t},n:q.n}
 }
 function update(v,logs,track,cost){
  const R=v.m.R,h=learn(R),z=R.at(-1)
  let changed=false
  const methods=names.map((name,j)=>{
   const list=h.current.filter(q=>q.flags[j]&&(v.mask&(q.s>0?1:2)))
   const q=list.length===1?list[0]:null
   const candidate=q?plan(v,q,j,cost):{s:0,reason:list.length?'Xung đột':'—'}
   const log=logs[j],r=track(log,candidate,v.x,R)
   if(r.changed){changed=true;if(log.length>35)log.shift()}
   const active=r.current.hit&&(v.mask&(r.current.s>0?1:2))?r.current:null
   const closed=log.filter(t=>Number.isFinite(t.r))
   return {name,j,q,active,reason:r.current.reason,wins:closed.filter(t=>t.r>0).length,count:closed.length}
  })
  const active=methods.filter(t=>t.active).sort((a,b)=>b.active.n-a.active.n)
  const conflict=active.some(t=>t.active.s!==active[0].active.s)
  const best=conflict?null:active[0]?.active
  const direction=best?.s||0
  const role=R.at(-1).T+1-z.t
  const zones=new Set(methods.filter(t=>t.q).map(t=>t.q.s))
  const context=role>=14400000?Math.sign(z.e20-R.at(-6).e20):role>=3600000?v.wy.main:
   role>=900000?(zones.size===1?[...zones][0]:0):role>=300000?direction:Math.sign(z.cv)
  return {methods,best,direction,conflict,h,changed,context,role,atr:z.atr,mask:v.mask}
 }
 function group(items){
  if(!items.length||items.some(t=>!t))return 0
  const anchor=items.find(t=>t.role===300000)||items.find(t=>t.direction)
  const s=anchor?.direction||0
  return s&&items.every(t=>!t.conflict&&(t.direction||t.context)===s&&(t.mask&(s>0?1:2)))?s:0
 }
 function describe(b){
  const {best:p,h,methods}=b
  const role=b.role>=14400000?'Xu hướng':b.role>=3600000?'Sóng chính':b.role>=900000?'Vùng giá':b.role>=300000?'Kích hoạt':'Dòng tiền nến'
  return [role+' · '+(b.context?dir(b.context):'Trung tính'),
   ...h.current.map(q=>dir(q.s)+' '+fmt(q.edge-.2*b.atr)+' – '+fmt(q.edge+.2*b.atr)+' · '+q.n+'/12 mẫu đạt'),
   p?p.p.name+' · Entry '+fmt(p.entry)+' · TP1 '+fmt(p.tp1)+' · TP2 '+fmt(p.tp)+' · SL '+fmt(p.sl)+' · R/R '+fmt(p.net.rr):b.conflict?'Mô phỏng trái chiều':'Chưa có mô phỏng',
   ...methods.map(t=>'18.'+(t.j+1)+' '+t.name+' · '+(t.active?dir(t.active.s):t.q?dir(t.q.s)+'? '+t.reason:t.reason)+(t.j===4&&t.q?' '+t.q.div.join('/'):'')+(t.j===3&&t.q?' '+t.q.area.join('/'):'')+' · '+t.wins+'/'+t.count+' lãi'),
   'Đã học '+h.trained+' đỉnh/đáy đạt chuẩn · kiểm tra phần sau '+(h.checked?h.correct+'/'+h.checked:'chưa đủ dự báo')].join('\n')
 }
 function draw(g,b,px,y,top,right,x){
  const green='#56efc9',red='#ff839a',p=b.best
  g.font='bold 11px system-ui'
  for(const q of b.h.current){
   const left=Math.max(12,px(q.t)),col=q.s>0?green:red
   const a=y(q.edge+.2*b.atr),d=y(q.edge-.2*b.atr)
   g.fillStyle=col+'30';g.fillRect(left,a,right-left,d-a)
   g.fillStyle=col;g.fillText(dir(q.s)+' '+fmt(q.edge),16,y(q.edge)-3)
   if(q.flags[1]||q.flags[2]){
    g.fillStyle='#bc86ff60';g.fillRect(left,a,right-left,d-a)
    g.fillStyle='#dac0ff';g.fillText(q.flags[2]?'Hấp thụ?':'Quét',right-68,d+10)
   }
  }
  if(p)for(const [name,n,col] of [['Entry',p.entry,'#ffe192'],['TP1',p.tp1,green],['TP2',p.tp,green],['SL',p.sl,red]]){
   g.strokeStyle=g.fillStyle=col;g.setLineDash([4,3]);g.beginPath();g.moveTo(12,y(n));g.lineTo(right,y(n));g.stroke();g.fillText(name+' '+fmt(n),right-98,y(n)-3)
  }
  if(!p){g.fillStyle='#ffda68';g.beginPath();g.arc(px(x.t),y(x.c),4,0,2*Math.PI);g.fill()}
  g.fillStyle='#081529ef';g.fillRect(12,top+1,right-12,22);g.fillStyle='#fff'
  g.fillText('B14 V18 · '+dir(b.direction)+' · '+(p?p.p.name:b.conflict?'Xung đột':'Theo dõi vùng'),16,top+16,right-20)
 }
 return {features,learn,label,update,plan,group,describe,draw}
}
