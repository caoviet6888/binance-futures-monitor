// Serialized into the protected dashboard. No orders, alerts or remote training.
export function consensus14(){
 function costs(s,e,tp,sl){
  const gain=s*(tp-e)-.0006*(tp+e),risk=s*(e-sl)+.0006*(e+sl)
  return {gain,risk,rr:Math.min(e,tp,sl)>0&&s*(e-sl)>0&&risk>0?gain/risk:0}
 }
 function bias(v){
  const z=v.m.R.at(-1)
  return Math.sign(v.x.c-z.e20)===Math.sign(v.x.hist)?Math.sign(v.x.hist):0
 }
 function decide(v,others){
  const {x,mask,signal,live,wave,m:{R}}=v,a=wave.plan,z=R.at(-1)
  const sides=[1,-1].map(s=>{
   const parts=[signal.s===s?15:0,live.s===s?25:live.sides.find(b=>b.s===s).crossed?10:0,
    a?.s===s?(a.hit?30:10):0,[15,60,300].every(n=>s*wave.f[n]>0)?20:0,
    others.length&&others.every(b=>b&&bias(b)===s)?10:0]
   return {s,parts,total:parts.reduce((i,j)=>i+j)}
  })
  const [best,next]=[...sides].sort((i,j)=>j.total-i.total),s=best.s
  const wait=reason=>({s:0,reason,sides})
  if(!best.total||best.total-next.total<15)return wait('Hai hướng chưa phân định')
  if(!(mask&(s>0?1:2)))return wait('Hướng trội nằm ngoài lựa chọn')
  if(!live.ready||!best.parts[3])return wait('Chờ Δ 15 giây, 1 và 5 phút cùng hướng')
  if(x.conflict||signal.s===-s||live.s===-s||a?.hit&&a.s===-s)return wait('Các phương pháp trái chiều')
  if(bias(v)!==s)return wait('Có thể chỉ là nhịp hồi · chờ EMA20 và MACD')
  if(best.total<65||!(signal.hit||live.hit||a?.hit))return wait('Thiếu xác nhận · cần 65 điểm')
  const entry=x.c,sl=a?.hit&&a.s===s?a.sl:entry-s*1.5*z.atr
  const bars=R.slice(-80),field=s>0?'h':'l',targets=[s>0?live.p.upper:live.p.lower]
  for(let i=2;i<bars.length-2;i++){
   const level=bars[i][field]
   if(bars.slice(i-2,i+3).every(b=>s*(level-b[field])>=0)&&
      bars.slice(i+1).every(b=>s*(level-b.c)>0))targets.push(level)
  }
  const tp=targets.filter(t=>s*(t-entry)>0).sort((i,j)=>s*(i-j))[0]
  if(!tp)return wait('Chưa có biên hoặc đỉnh đáy phía trước để đặt TP')
  const net=costs(s,entry,tp,sl)
  if(net.rr<1.5)return wait('R/R ròng '+net.rr.toFixed(2)+' dưới 1,50 tại TP '+tp.toFixed(2))
  const name=a?.hit?(s*(z.c-z.e20)<0?'Ứng viên đảo chiều':'Chân sóng cùng xu hướng'):'Phá biên'
  return {s,hit:true,entry,sl,tp,net,sides,p:{name,step:live.p.step},reason:name}
 }
 // Compare shape and momentum at the time of labeling. Exclude same and future bars.
 function sample(key,v){
  const {x,m:{R},d:{k}}=v,z=R.at(-1),scale=z.atr
  if(!(scale>0)||R.length<23)return
  const bars=[...R.slice(-23),{o:+k.o,h:+k.h,l:+k.l,c:x.c,hist:x.hist,r:x.rsi}]
  const vector=bars.flatMap(b=>[b.o-x.c,b.h-x.c,b.l-x.c,b.c-x.c,b.hist].map(n=>+(n/scale).toFixed(3)).concat(+((b.r-50)/25).toFixed(3)))
  if(vector.every(Number.isFinite))return {key,t:x.t,at:x.event,price:x.c,vector}
 }
 function predict(bank,q){
  if(!q)return
  const near=bank.filter(b=>b.key===q.key&&b.t<q.t&&b.vector.length===q.vector.length)
   .map(b=>({source:b,label:b.label,d:Math.sqrt(b.vector.reduce((n,x,i)=>n+(x-q.vector[i])**2,0)/q.vector.length)}))
   .filter(b=>b.d<=1).sort((a,b)=>a.d-b.d).slice(0,5)
  if(near.length<5)return
  for(const label of [-1,0,1]){
   const n=near.filter(b=>b.label===label).length
   if(n>=4)return {label,n,example:near.find(b=>b.label===label).source}
  }
 }
 function race(logs,now){
  const wins=[0,0,0,0];let count=0
  for(const s of [1,-1]){
   const all=logs.flatMap((log,i)=>log.filter(a=>a.s===s).map(a=>({...a,i}))).sort((a,b)=>a.at-b.at)
   for(let i=0;i<all.length;){
    const start=i,end=all[i].at+3*all[i].step
    do{i++}while(i<all.length&&all[i].at<end)
    const group=all.slice(start,i)
    if(now<end||new Set(group.map(a=>a.i)).size<2||group.some(a=>!Number.isFinite(a.r)))continue
    count++
    const ok=group.filter(a=>a.done==='TP'&&a.r>0)
    if(ok.length)wins[ok[1]?.at===ok[0].at?3:ok[0].i]++
   }
  }
  return {wins,count}
 }
 return {costs,decide,sample,predict,race}
}
