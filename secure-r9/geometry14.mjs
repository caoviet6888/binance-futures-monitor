// Browser factory. Fit the boundaries without the breakout bar or provisional candle.
export function geometry14(bank){
 const abs=Math.abs,sg=Math.sign,windows=[20,50,100,200],cache=new WeakMap()
 function fit(R){
  if(cache.has(R))return cache.get(R)
  const all=[],z=R.at(-1),step=z.T-z.t+1
  for(const n of windows){
   if(R.length<n+1)continue
   const w=R.slice(-n-1,-1),r=Math.max(1,Math.round(n/28)),atr=z.atr
   const piv=[]
   for(let i=r;i<n-r;i++){
    for(const d of [1,-1]){
     const key=d>0?'h':'l',v=w[i][key]
     if(!w.slice(i-r,i+r+1).every((x,j)=>j===r||d*(x[key]-v)<0))continue
     const p={i,v,d},last=piv.at(-1)
     if(last?.i===i)continue
     if(last?.d!==d)piv.push(p)
     else if(d*(v-last.v)>0)piv[piv.length-1]=p
    }
   }
   const at=(a,b,i)=>a.v+(b.v-a.v)*(i-a.i)/(b.i-a.i)
   const point=p=>[w[p.i].t,p.v]
   function add(name,expected,upper,lower,lines,start=0){
    const s=z.c>upper+.05*atr?1:z.c<lower-.05*atr?-1:0
    const broken=s&&expected&&s!==expected
    const bars=w.slice(start).concat(z)
    if(bars.length<16)return
    const avg=Array.from({length:16},(_,i)=>{
     const part=bars.slice(Math.floor(i*bars.length/16),Math.floor((i+1)*bars.length/16))
     return part.reduce((v,b)=>v+(b.o+b.c)/2,0)/part.length
    })
    const min=Math.min(...avg),span=Math.max(...avg)-min
    if(!span)return
    let similarity=-1,ref
    for(const [title,id,path] of bank[0]){
     if(title!==name&&!(name==='Tam giác cân'&&title.startsWith(name)))continue
     const score=100-Math.sqrt(path.reduce((sum,v,i)=>sum+(v-100*(avg[i]-min)/span)**2,0)/16)
     if(score>similarity){similarity=score;ref=id}
    }
    if(!ref)return
    all.push({name,n,expected,upper,lower,lines,s:broken?0:s,state:broken?'Đã phá vỡ ngược hướng':s?'Đã xác nhận':'Đang hình thành',ref,similarity:Math.round(similarity),step})
   }
   for(const size of [5,3]){
    const seq=piv.slice(-size)
    if(seq.length!==size||seq[0].i>n*.43||seq.at(-1).i<n*.58)continue
    const [a,b,c,d,e]=seq,k=a.d,end=e||c
    if(abs(a.v-end.v)>atr||k*(a.v-b.v)<atr||k*(end.v-(d||b).v)<atr)continue
    if(e&&(k*(c.v-Math.max(a.v*k,e.v*k)*k)<.55*atr||abs(b.v-d.v)>1.6*atr))continue
    const neck=i=>e?at(b,d,i):b.v
    if(w.slice(end.i+1).some((x,j)=>k*(x.c-neck(end.i+1+j))<-.05*atr))continue
    const edge=k>0?Math.max(...seq.map(p=>p.v)):Math.min(...seq.map(p=>p.v))
    add(e?(k>0?'Vai đầu vai':'Vai đầu vai ngược'):(k>0?'Hai đỉnh':'Hai đáy'),-k,k>0?edge:neck(n),k>0?neck(n):edge,
     [seq.map(point).concat([[z.t,z.c]]),[point(b),[z.t,neck(n)]]],a.i)
   }
   const high=piv.filter(p=>p.d>0),low=piv.filter(p=>p.d<0)
   if([high,low].some(a=>a.length<2||a.at(-1).i-a[0].i<n*.30))continue
   const U=i=>at(high[0],high.at(-1),i),L=i=>at(low[0],low.at(-1),i)
   const width=U(0)-L(0),end=U(n)-L(n),u=U(n)-U(0),l=L(n)-L(0)
   if(width<atr||end<.2*atr||w.filter((b,i)=>b.h>U(i)+.45*atr||b.l<L(i)-.45*atr).length>n*.12)continue
   if(w.at(-1).c>U(n-1)||w.at(-1).c<L(n-1))continue
   let name,expected=0
   if(end<width*.8){
    if(abs(u)<width*.16){name='Tam giác tăng';expected=1}
    else if(abs(l)<width*.16){name='Tam giác giảm';expected=-1}
    else if(u<0&&l>0)name='Tam giác cân'
    else if(u>0&&l>0){name='Nêm tăng';expected=-1}
    else if(u<0&&l<0){name='Nêm giảm';expected=1}
   }else if(abs(end-width)<.22*width&&u*l>0&&abs(u)>.25*width){
    const pole=R.at(-n-2-Math.floor(n/3))
    if(pole&&-sg(u)*(w[0].o-pole.c)>Math.max(2*atr,width)){
     expected=-sg(u);name=expected>0?'Cờ tăng':'Cờ giảm'
    }
   }
   if(name)add(name,expected,U(n),L(n),[U,L].map(fn=>[[w[0].t,fn(0)],[z.t,fn(n)]]))
  }
  cache.set(R,all);return all
 }
 function stats(log,name){
  const a=log.filter(v=>v.name===name&&Number.isFinite(v.r)).slice(-60)
  const sum=a.reduce((s,v)=>s+v.r,0)
  return {count:a.length,sum,weight:a.length<10?1:1+.2*Math.max(-1,Math.min(1,sum/a.length))}
 }
 function assess(mask,m,x,log){
  const R=m.R,z=R.at(-1)
  const ranked=fit(R).map(p=>({...p,...stats(log,p.name)}))
  ranked.sort((a,b)=>b.similarity*b.weight-a.similarity*a.weight)
  const p=ranked.find(q=>q.s&&q.similarity>=70)||ranked[0]
  const hold=reason=>({p,s:0,reason})
  if(!p)return hold('Chưa thấy cấu trúc đủ điểm xoay')
  if(!p.s)return hold(p.state)
  if(p.similarity<70)return hold('Độ khớp dưới 70/100')
  const s=p.s
  if(ranked.some(q=>q.s===-s&&q.similarity>=70))return hold('Hai cấu trúc trái chiều')
  if(x.conflict||x.s===-s||m.s===-s)return hold('Tín hiệu đối chiếu ngược chiều')
  if(s*(x.c-(s>0?p.upper:p.lower))<=0)return hold('Giá trở lại trong biên')
  if(s*x.hist<=0||s*(x.rsi-50)<=0||s*(x.c-z.e20)<=0)return hold('Chờ EMA20, RSI và MACD')
  if(!(s*z.flow>0))return hold('Chờ Δ khối lượng 10 nến cùng chiều')
  if(!(mask&(s>0?1:2)))return {p,s,reason:'Ngoài hướng đã chọn'}
  const risk=1.5*z.atr
  if(!(risk>0&&x.c>risk*2))return hold('Kiểm tra ATR')
  return {p,s,hit:true,reason:'Đủ xác nhận',entry:x.c,sl:x.c-s*risk,tp:x.c+s*2*risk}
 }
 // First bar: only prices observed after entry. Later bars: resolve closed OHLC first.
 function track(log,out,x,R){
  let a=log.at(-1),changed=false
  if(a&&!a.done){
   const exit=(price,why,t)=>{
    a.done=why;a.exit=price;a.end=t
    a.r=((price-a.entry)*a.s-.0006*(price+a.entry))/Math.abs(a.entry-a.sl)
    changed=true
   }
   const check=(o,h,l,c,t,expire)=>{
    const stop=a.s>0?l<=a.sl:h>=a.sl,target=a.s>0?h>=a.tp:l<=a.tp
    if(stop||target){
     const gap=a.s*(o-a.sl)<=0||a.s*(o-a.tp)>=0
     exit(gap?o:stop?a.sl:a.tp, gap?(a.s*(o-a.sl)<=0?'SL':'TP'):stop?'SL':'TP',t)
    }else if(expire)exit(c,'6 nến',t)
   }
   if(R[0].t>a.t+a.step){a.done='Thiếu lịch sử';a.end=x.event;changed=true}
   for(const b of R){
    if(a.done||b.t<a.t)continue
    if(b.t===a.t)check(b.c,b.c,b.c,b.c,b.T,false)
    else check(b.o,b.h,b.l,b.c,b.T,b.t>=a.t+5*a.step)
   }
   if(!a.done&&x.event>a.at)check(x.c,x.c,x.c,x.c,x.event,false)
  }
  if(out.hit&&(!a||a.done&&a.end<x.t&&a.t<x.t)){
   a={...out,name:out.p.name,at:x.event,t:x.t,step:out.p.step,reason:'Đã khóa mô phỏng'}
   log.push(a);if(log.length>300)log.shift()
   changed=true
  }
  const current=a&&!a.done?a:a?.end>=x.t?{s:0,p:a.p,reason:'Đã kết thúc · '+a.done}:out
  return {changed,current}
 }
 return {fit,stats,assess,track}
}
