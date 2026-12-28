// Input is partitioned by symbol. V27 plans remain read-only.
export function confluence28(scenario){
 const fmt=x=>String(+x.toFixed(2)),label=f=>f.at(-1).toUpperCase()+f.slice(0,-1)
 const side=s=>s>0?'LONG':'SHORT',cache=new Map()
 function merge(list){
  const out=[]
  for(const s of [1,-1]){
   const zones=list.filter(z=>z.s===s&&!z.passed)
   const groups=zones.map(a=>zones.filter(b=>b.e-b.w<=a.e-a.w&&a.e-a.w<=b.e+b.w))
   for(const [i,g] of groups.entries()){
    const count=new Set(g.map(z=>z.f)).size
    if(count<2||groups.some((h,j)=>(h.length>g.length||j<i)&&g.every(z=>h.includes(z))))continue
    const lo=Math.max(...g.map(z=>z.e-z.w)),hi=Math.min(...g.map(z=>z.e+z.w))
    out.push({s,lo,hi,e:(lo+hi)/2,members:g,count})
   }
  }
  return out.sort((a,b)=>b.count-a.count||a.e-b.e)
 }
 function fallback(r,i,s){
  if(i<39)return null
  const bars=r.slice(i-19,i+1),e=s>0?Math.min(...bars.map(b=>b.l)):Math.max(...bars.map(b=>b.h))
  let atr=0
  for(let j=i-13;j<=i;j++)atr+=(Math.max(r[j].h,r[j-1].c)-Math.min(r[j].l,r[j-1].c))/14
  if(!(atr>0&&e>0))return null
  return {atr,zones:[{name:'Biên 20',e,w:.15*atr,backup:true}]}
 }
 function levels(r,z){
  const {e,w,atr,s}=z,barriers=[]
  let guard=e-s*w
  for(let i=r.length-3;i>=Math.max(2,r.length-82);i--){
   for(const d of [s,-s]){
    const edge=b=>d>0?b.l:b.h,x=edge(r[i])
    if(![-2,-1,1,2].every(k=>d*(edge(r[i+k])-x)>=0))continue
    const dist=s*(x-e)
    if(d===s&&dist< -w&&dist>=-atr&&dist<s*(guard-e))guard=x
    if(d!==s&&dist>w)barriers.push(x)
   }
  }
  const sl=guard-s*.35*atr,risk=s*(e-sl)
  barriers.sort((a,b)=>s*(a-b))
  const t1=barriers[0]??e+s*risk
  const next=barriers.find(v=>s*(v-t1)>.2*atr)
  const t2=next??t1+s*1.5*risk
  const fee=.0006,rr=(s*(t2-e)-fee*(e+t2))/(risk+fee*(e+sl))
  return {sl,t1,t2,rr,estimated:next==null,valid:Math.min(sl,t1,t2)>0}
 }
 function pressure(r,s){
  const recent=r.slice(-3),vol=recent.reduce((n,b)=>n+b.v,0),base=r.slice(-23,-3).reduce((n,b)=>n+b.v,0)
  const d=recent.reduce((n,b)=>n+b.cv,0)/vol,rv=vol*20/(3*base)
  if(!Number.isFinite(d+rv)||base<=0||vol<=0)return {text:'Thiếu dòng tiền',against:true}
  const against=s*d<-.08&&rv>=1
  return {against,text:(against?'Lực ngược mạnh':Math.abs(d)<.03?'Cân bằng':d>0?'Nghiêng mua':'Nghiêng bán')+' · Δ '+(100*d).toFixed(1)+'% · RVOL '+rv.toFixed(2)}
 }
 function row(f,s,r,p,price,sub,now){
  const b=r?.at(-1)
  if(!b||r.length<40||b.T>=now||now-b.T>b.T-b.t+1||b.T-r.at(-40).T!==39*(b.T-b.t+1)||p?.cancel)return null
  const base=p||fallback(r,r.length-1,s)
  if(!base)return null
  const last=sub?.at(-1),fresh=last&&sub.length>=23&&last.T<now&&now-last.T<=last.T-last.t+1&&last.T-sub.at(-23).T===22*(last.T-last.t+1)
  const candles=fresh?sub:r,flow=pressure(candles,s)
  const zones=base.zones.map(a=>{
   const z={...a,f,s,atr:base.atr,preferred:a===base.best}
   const d=s*(price-z.e)
   if(a.touch){
    const prior=candles.filter(x=>x.T<a.touch)
    z.before=prior.length>=23?pressure(prior,s).text:'Thiếu nến trước chạm'
   }
   z.passed=!!a.passed||d< -z.w
   z.state=a.passed?'Đã vượt lúc lập':z.passed?'Xuyên vùng':a.state||(Math.abs(d)<=z.w?'Trong vùng':'Theo dõi')
   return {...z,...levels(r,z)}
  })
  return {f,s,flow,price,zones,source:fresh?'Phụ':'Chính'}
 }
 function combine(rows){
  const groups=merge(rows.flatMap(p=>p.zones))
  for(const p of rows){
   p.groups=groups.filter(g=>g.members.some(z=>p.zones.includes(z)))
   for(const z of p.zones){
    z.count=p.groups.find(g=>g.members.includes(z))?.count||1
    z.reason=z.passed?z.state:!z.valid?'Mốc không hợp lệ':z.backup?'Vùng thay thế':z.confirm&&z.s*(p.price-z.t2)>=0?'Đã qua TP2':z.estimated?'TP tham khảo':z.rr<1.5?'R/R dưới 1,5':p.flow.against?'Kiểm tra lực ngược':!z.confirm?'Đợi xác nhận':'Đã xác nhận · mô phỏng'
   }
   const score=z=>100*+(z.reason==='Đã xác nhận · mô phỏng')+5*z.count+2*+!!z.signal+ +z.preferred
   p.best=p.zones.filter(z=>!z.passed&&z.valid).sort((a,b)=>score(b)-score(a)||Math.abs(a.e-p.price)-Math.abs(b.e-p.price))[0]
  }
  return groups
 }
 const summary=groups=>groups.map(g=>side(g.s)+' · '+g.members.map(z=>label(z.f)+' '+z.name).join(' + ')+'\n'+fmt(g.lo)+' – '+fmt(g.hi)).join('\n')
 function targets(z){
  return !z.valid?'Không đủ mốc':('SL '+fmt(z.sl)+' · TP1 '+fmt(z.t1)+' · TP2 '+fmt(z.t2)+' · R/R '+z.rr.toFixed(2)+(z.estimated?' · TP ước tính':''))
 }
 function describe(p){
  const z=p.best
  return [z?(z.count>1?z.count+' khung':'Riêng')+' · '+z.name+' '+fmt(z.e)+' · '+z.state:'Các vùng đã vượt',
   z?z.reason+' · '+fmt(z.e-z.w)+' – '+fmt(z.e+z.w):'',z?targets(z):'',p.source+' · '+p.flow.text].filter(Boolean).join('\n')
 }
 function legend(p,f){
  const z=p.best
  return label(f)+' · '+side(p.s)+' · Mô phỏng\n'+(z?z.name+' '+fmt(z.e)+' · '+z.reason+'\n'+targets(z):'Đã vượt vùng')
 }
 function draw(g,p,y,top,bottom,right){
  if(!p)return
  const band=(lo,hi,color)=>{
   g.fillStyle=color;g.fillRect(12,y(hi),right-12,Math.max(1,y(lo)-y(hi)))
  }
  const line=(price,color,dash)=>{
   if(y(price)<top||y(price)>bottom)return
   g.lineWidth=1.3;g.strokeStyle=color;g.setLineDash(dash)
   g.beginPath();g.moveTo(12,y(price));g.lineTo(right,y(price));g.stroke()
  }
  const color=p.s>0?'#60efd0':'#ff91ae'
  for(const z of p.zones)if(!z.passed)band(z.e-z.w,z.e+z.w,color+'20')
  for(const a of p.groups){band(a.lo,a.hi,'#ffd56855');line(a.e,'#ffd568',[])}
  const b=p.best
  if(!b)return
  line(b.e,color,[]);line(b.sl,'#ffa368',[4,3]);line(b.t1,color,[2,4]);line(b.t2,color,[7,4])
 }
 // Rebuild every historical snapshot from the last closed bar of each selected frame.
 function replay(sets,f,s){
  const root=sets.find(x=>x.f===f),stats=new Map()
  if(!root)return stats
  const cursors=sets.map(x=>({...x,i:38}))
  for(let i=39;i+6<root.r.length;i+=6){
   const now=root.r[i].T,all=[]
   let covered=0
   for(const x of cursors){
    while(x.i+1<x.r.length&&x.r[x.i+1].T<=now)x.i++
    const b=x.r[x.i]
    if(x.i<39||!b||now-b.T>=b.T-b.t+1)continue
    covered++
    if(x.saved!==x.i){
     const p=scenario.setup(x.r,x.i,s)||fallback(x.r,x.i,s)
     x.zones=(p?.zones||[]).map(z=>({...z,f:x.f,s,atr:p.atr}))
     x.saved=x.i
    }
    all.push(...x.zones.filter(z=>!z.passed&&s*(root.r[i].c-z.e)>=-z.w))
   }
   if(covered!==sets.length)continue
   const groups=merge(all)
   for(const z of all.filter(z=>z.f===f)){
    const key=z.name+(groups.some(g=>g.members.includes(z))?' · hội tụ':' · riêng')
    if(!stats.has(key))stats.set(key,{n:0,hits:0,broken:0,bounce:0})
    const h=stats.get(key);h.n++
    let hit=false
    for(let j=i+1;j<=i+6;j++){
     const b=root.r[j]
     if(!hit&&b.l<=z.e+z.w&&b.h>=z.e-z.w){hit=true;h.hits++}
     if(!hit)continue
     if(s*(b.c-z.e)<-z.w){h.broken++;break}
     if(s*(b.c-z.e)>=z.atr){h.bounce++;break}
    }
   }
  }
  return stats
 }
 function report(symbol,inputs,f,s){
  const key=symbol+'/'+f+'/'+s,stamp=inputs.map(({f,r})=>[f,r.length,r[0]?.t,r.at(-1)?.T].join('/')).join(',')
  if(cache.get(key)?.stamp===stamp)return cache.get(key).text
  const sets=inputs.map(({f,r})=>({f,r:r.slice(-10000)}))
  let text=sets.map(x=>label(x.f)+' '+x.r.length+'/10.000').join(' · ')
  const rate=(n,d)=>!d?'chưa có mẫu':d<30?n+'/'+d+' (ít mẫu)':(100*n/d).toFixed(1)+'% ('+n+'/'+d+')'
  if(sets.some(x=>x.r.length<46||x.r.some((b,i)=>i&&b.t!==x.r[i-1].T+1)))return text+'\nThiếu nến hoặc dữ liệu gián đoạn'
  const stats=replay(sets,f,s)
  if(!stats.size)text+='\nChưa có mẫu hợp lệ'
  for(const [name,h] of stats)text+='\n'+name+' · chạm '+rate(h.hits,h.n)+' · xuyên '+rate(h.broken,h.hits)+' · bật '+rate(h.bounce,h.hits)
  cache.set(key,{stamp,text})
  return text
 }
 return {merge,combine,row,summary,describe,legend,draw,report,replay,targets,pressure}
}
