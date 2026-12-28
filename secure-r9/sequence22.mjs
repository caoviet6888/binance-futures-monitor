// Aligned closed-bar replay. A setup is evaluated on the next 24 M5 bars.
export function sequence22(){
 const cache=new Map(),active=new Map(),frames=['5m','15m','1h','4h'],steps=[3e5,9e5,36e5,144e5]
 const H=24,fee=.0006,fmt=n=>String(+n.toPrecision(7)),dir=s=>s>0?'tăng':s<0?'giảm':'ngang'
 const median=a=>a.length?a.slice().sort((a,b)=>a-b)[Math.floor(a.length/2)]:0
 function index(r,t){
  let l=0,h=r.length
  while(l<h){const j=(l+h)>>1;if(r[j].T<=t)l=j+1;else h=j}
  return l-1
 }
 function context(rs,i){
  const b=rs[0][i],t=b.T,parts=[]
  for(let k=0;k<4;k++){
   const r=rs[k],j=k?index(r,t):i
   if(j<14||t-r[j].T>=steps[k]||r[j].T-r[j-14].T!==14*steps[k])return null
   let hi=-Infinity,lo=Infinity,tr=0,flow=0
   for(let a=j-13;a<=j;a++){
    const x=r[a]
    tr+=Math.max(x.h,r[a-1].c)-Math.min(x.l,r[a-1].c)
    if(a>j-6){hi=Math.max(hi,x.h);lo=Math.min(lo,x.l)}
    if(a>j-3)flow+=x.cv
   }
   const atr=tr/14
   if(!(atr>0))return null
   const move=(r[j].c-r[j-3].c)/atr
   parts.push({hi,lo,atr,d:Math.abs(move)<.35?0:Math.sign(move),flow:Math.sign(flow)})
  }
  const [small,mid,hour,large]=parts,main=Math.sign(hour.d+large.d),fast=Math.sign(small.d+mid.d)
  return {t,c:b.c,atr:small.atr,main,fast,parts,keys:[main+'/'+fast+'/'+small.flow,main+'/'+fast]}
 }
 function path(r,i,z){
  let first=0,at=0,low=0,high=0,min=0,max=0,up=null,down=null
  for(let k=1;k<=H;k++){
   const b=r[i+k],u=(b.h-z.c)/z.atr,d=(z.c-b.l)/z.atr
   if(!at&&(u>=.75||d>=.75)){at=k;first=u>=.75&&d>=.75?2:u>=.75?1:-1}
   if(up===null&&u>=1.5)up=low
   if(down===null&&d>=1.5)down=high
   low=Math.max(low,d);high=Math.max(high,u)
   if(k===6){min=low;max=high}
  }
  const end=(r[i+H].c-z.c)/z.atr
  return {first,at,up,down,min,max,end,s:Math.abs(end)<.35?0:Math.sign(end)}
 }
 function zone(z,s,depth){
  const e=z.c-s*depth*z.atr
  const marks=z.parts.map(p=>s>0?p.lo:p.hi)
  const near=marks.filter(x=>Math.abs(x-e)<=.5*z.atr)
  const entry=near.length>=2?median(near):e
  return {entry,confluence:near.length,width:.2*z.atr}
 }
 function plan(z,s,depth){
  const p=zone(z,s,depth),e=p.entry,sl=e-s*1.5*z.atr,t1=e+s*1.5*z.atr,t2=e+s*3.75*z.atr
  return {...p,sl,t1,t2,s,risk:Math.abs(e-sl)+fee*(e+sl)}
 }
 function rr(p,e){
  return (p.s*(p.t2-e)-fee*(e+p.t2))/(p.s*(e-p.sl)+fee*(e+p.sl))
 }
 function react(b,p){
  return p.s*b.cv>0&&p.s*(b.c-b.o)>0&&p.s*(b.c-p.entry)>=0&&Math.abs(b.c-p.entry)<=p.width
 }
 function crossed(b,p){
  return p.s>0?b.l<=p.sl||b.h>=p.t2:b.h>=p.sl||b.l<=p.t2
 }
 function replay(r,i,p,study=false){
  const {s,entry,sl,t2,width}=p
  let e,at=0,mae=0,touch=false
  for(let k=1;k<=H;k++){
   const b=r[i+k],a=s>0?b.l:b.h,f=s>0?b.h:b.l
   if(!at){
    if(s*(a-sl)<=0)return {reason:'cancel'}
    if(s*(f-t2)>=0)return {reason:'miss'}
    if(b.l<=entry+width&&b.h>=entry-width)touch=true
    if(touch&&react(b,p)){
     if(!study&&rr(p,b.c)<1.5)return {reason:'cost'}
     at=k;e=b.c
    }else if(k===8)return {reason:touch?'noFlow':'expire'}
    continue
   }
   mae=Math.max(mae,s*(e-a))
   const stop=s*(a-sl)<=0,tp=s*(f-t2)>=0
   if(stop||tp||k===H){
    const exit=stop?(s*(b.o-sl)<0?b.o:sl):tp?t2:b.c
    const risk=s*(e-sl)+fee*(e+sl)
    return {net:(s*(exit-e)-fee*(e+exit))/risk,at,mae:mae/risk,reason:stop?'sl':tp?'tp':'time',both:stop&&tp}
   }
  }
 }
 function build(rs){
  const r=rs[0],cut=Math.floor(.75*r.length),bank=new Map()
  const valid=i=>r[i+H].T-r[i].T===H*steps[0]
  for(let i=14;i+H<cut;i+=3){
   if(!valid(i))continue
   const z=context(rs,i)
   if(!z)continue
   const y=path(r,i,z)
   for(const key of z.keys){
    if(!bank.has(key))bank.set(key,[])
    bank.get(key).push({z,y,i})
   }
  }
  const models=new Map()
  function learn(z){
   const key=z.keys.find(k=>bank.get(k)?.length>=30)
   if(!key)return null
   if(models.has(key))return models.get(key)
   const a=bank.get(key),counts=[0,0,0,0],ends=[0,0,0]
   for(const {y} of a){counts[y.first+1]++;ends[y.s+1]++}
   const side=(u,d,n)=>Math.max(u,d)<=n-u-d||Math.abs(u-d)<.1*n?0:Math.sign(u-d)
   const first=side(counts[2],counts[0],a.length),s=side(ends[2],ends[0],a.length)
   const m={key,n:a.length,first,s,counts,ends,up:median(a.map(x=>x.y.up).filter(x=>x!==null)),down:median(a.map(x=>x.y.down).filter(x=>x!==null))}
   const seq=a.filter(x=>x.y.first===first&&x.y.s===s)
   m.joint=seq.length
   m.at=median(seq.map(x=>x.y.at))
   m.end=median(seq.map(x=>x.y.end))
   if(s&&first&&seq.length>=8){
    let best=-Infinity
    for(const depth of [.4,.8,1.2,1.6]){
     let sum=0,adverse=0
     const times=[]
     for(const x of a){
      const p=plan(x.z,s,depth)
      if(s*(x.z.c-p.entry)<=0)continue
      const u=replay(r,x.i,p,true)
      if(u.net!=null){sum+=u.net;adverse+=u.mae;times.push(u.at)}
     }
     const score=(sum-.25*adverse)/a.length
     if(times.length>=5&&score>best){
      best=score;Object.assign(m,{depth,wait:median(times),mae:adverse/times.length,train:sum})
     }
    }
   }
   models.set(key,m);return m
  }
  function predict(i){
   const z=context(rs,i),m=z&&learn(z)
   if(!m)return {z}
   const p=m.depth?plan(z,m.s,m.depth):null
   const usable=p&&m.s*(z.c-p.entry)>0
   return {z,m,p:usable?p:null}
  }
  const b={n:0,right:0,unclear:0,missing:0,directions:0,correct:0,orders:0,aligned:0,alignedNet:0,net:0,win:0,miss:0,cancel:0,expire:0,noFlow:0,cost:0,sl:0,tp:0,time:0,both:0,wait:0,mae:0}
  const per=new Map()
  for(let i=cut;i+H<r.length;i+=H){
   if(!valid(i)){b.missing++;continue}
   const {z,m,p}=predict(i)
   if(!m){b.missing++;continue}
   const y=path(r,i,z)
   if(!m.first||!y.first||y.first===2)b.unclear++
   else{b.n++;b.right+=+(y.first===m.first)}
   if(m.s){b.directions++;b.correct+=+(y.s===m.s)}
   if(!p)continue
   const u=replay(r,i,p)
   b[u.reason]++
   if(u.net==null)continue
   b.orders++;b.net+=u.net;b.win+=+(u.net>0);b.wait+=u.at;b.mae+=u.mae;b.both+=+u.both
   if(p.confluence<2)continue
   b.aligned++;b.alignedNet+=u.net
   if(!per.has(m.key))per.set(m.key,{n:0,net:0})
   const local=per.get(m.key);local.n++;local.net+=u.net
  }
  const q=predict(r.length-1)
  return {...q,b,local:per.get(q.m?.key)||{n:0,net:0},size:r.length}
 }
 function update(a,items){
  const map=Object.fromEntries(items.map(i=>[i.f,i.v]))
  const fail=reason=>{active.delete(a);return {text:'V22 · '+a+' · CHỜ · '+reason}}
  if(frames.some(f=>!(f in map)))return fail('Chọn M5, M15, H1 và H4')
  if(frames.some(f=>!map[f]))return fail('Đợi đủ 4 khung LIVE')
  const rs=frames.map(f=>{
   const v=map[f],j=v.mem,R=v.m.R
   return j?.ready&&!j.gap&&j.rows.at(-1)?.T===R.at(-1).T?j.rows:R
  })
  const key=rs.map(r=>r.at(-1).T+'/'+(r.length<2500? r.length:Math.floor(r.length/2500)*2500)).join('|')
  if(cache.get(a)?.key!==key)cache.set(a,{key,q:build(rs)})
  const fresh=cache.get(a).q,r=rs[0],v=map['5m']
  let q=active.get(a)
  if(q){
   const start=index(r,q.z.t),age=r.length-1-start
   if(start<0||r[start].T!==q.z.t||age>8||r.at(-1).T-q.z.t!==age*steps[0])q=null
   else for(let j=start+1;j<r.length;j++){
    const b=r[j]
    if(crossed(b,q.p)){q=null;break}
    if(b.l<=q.p.entry+q.p.width&&b.h>=q.p.entry-q.p.width)q.touched=true
   }
  }
  if(!q){active.delete(a);q={...fresh}}
  const {z,m,p,b,local}=q
  if(!m)return {...fail('Chưa đủ 30 mẫu đồng bộ · '+q.size+' nến M5'),audit:'Đúng phía đầu '+b.right+'/'+b.n+' · thiếu mẫu '+b.missing}
  const k=v.d.k,c=v.x.c,age=(r.at(-1).T-z.t)/steps[0]
  const cancel=p&&crossed(k,p)
  if(p&&p.confluence>=2&&!cancel)active.set(a,q);else active.delete(a)
  const veto=frames.some(f=>!(map[f].mask&(m.s>0?1:2)))
  const reason=!m.first||!m.s?'Chưa rõ hướng':!p?'Thiếu mẫu vào':p.confluence<2?'Chưa hội tụ 2 khung':veto?'Hướng đã tắt':
   b.orders<30||local.n<10?'Chưa đủ kiểm định':b.net<=0||b.alignedNet<=0||local.net<=0||m.train<=0?'Kiểm định chưa có lợi thế':
   !q.touched?'Đợi chạm vùng trên nến đóng':!react(r.at(-1),p)||Math.abs(c-p.entry)>p.width?'Đợi M5 và dòng tiền':rr(p,c)<1.5?'R/R thấp':''
  const status=cancel?'HỦY · Đã vượt mức giới hạn':reason?'CHỜ · '+reason:'XÁC NHẬN MÔ PHỎNG'
  const lines=['V22 · '+a+' · '+status,'H4 '+dir(z.parts[3].d)+' · H1 '+dir(z.parts[2].d)+' · M15 '+dir(z.parts[1].d)+' · M5 '+dir(z.parts[0].d),
   'Sóng chính '+(z.main?dir(z.main):'chưa rõ')+' · Nhịp gần '+(z.fast?dir(z.fast):'chưa rõ'),
   'Chạm trước ↑ / ↓ / chưa chạm / cùng nến · '+[m.counts[2],m.counts[0],m.counts[1],m.counts[3]].join(' / ')]
  if(m.first&&m.s&&m.joint>=8)lines.push('Giả định M5 · '+dir(m.first)+' tới '+fmt(z.c+m.first*.75*z.atr)+' (~'+m.at+' nến) → '+dir(m.s)+' so với gốc, '+fmt(z.c+m.end*z.atr)+' sau 24 nến · '+m.joint+'/'+m.n+' mẫu')
  lines.push('Hồi trước tăng / bật trước giảm · '+m.up.toFixed(2)+' / '+m.down.toFixed(2)+' ATR')
  if(p&&!cancel)lines.push((p.s>0?'LONG':'SHORT')+' giả định · '+p.confluence+' khung · '+fmt(p.entry-p.width)+' – '+fmt(p.entry+p.width),
   'Entry '+fmt(p.entry)+' · SL '+fmt(p.sl),'TP1 '+fmt(p.t1)+' · TP2 '+fmt(p.t2)+' · R/R '+rr(p,p.entry).toFixed(2),
   'Mẫu học · vào sau ~'+m.wait+' nến · ngược TB '+m.mae.toFixed(2)+'R · đã qua '+age+'/8 nến')
  const audit=[q.size+' nến M5 · Đúng phía đầu '+b.right+'/'+b.n+' · chưa phân định '+b.unclear+' · thiếu mẫu '+b.missing,
   'Đúng hướng cuối '+b.correct+'/'+b.directions+' · Mô phỏng '+b.win+'/'+b.orders+' lãi · '+b.net.toFixed(2)+'R',
   'TP2 / SL / hết giờ '+b.tp+' / '+b.sl+' / '+b.time+' · cùng nến '+b.both,
   'Bỏ lỡ '+b.miss+' · hủy '+b.cancel+' · hết hạn '+b.expire+' · thiếu lực '+b.noFlow+' · loại R/R '+b.cost,
   'Hội tụ '+b.aligned+' lệnh · '+b.alignedNet.toFixed(2)+'R · cùng nhóm '+local.n+' lệnh · '+local.net.toFixed(2)+'R']
  if(b.orders)audit.push('TB vào sau '+(b.wait/b.orders).toFixed(1)+' nến · ngược '+(b.mae/b.orders).toFixed(2)+'R')
  return {z,m,p,cancel,status,text:lines.join('\n'),audit:audit.join('\n')}
 }
 function draw(g,q,x,y,top,bottom,right){
  if(!q?.m)return
  const {m,z,p}=q
  g.fillStyle='#081725';g.fillRect(12,top,right-12,34);g.fillStyle='#fff';g.font='bold 11px system-ui'
  g.fillText('B14 V22 · M5 · Chuỗi giả định 24 nến',16,top+13,right-20)
  g.fillText(q.status,16,top+28,right-20)
  if(q.cancel||!m.first||!m.s||m.joint<8)return
  const mid=x+(right-x)*.38
  g.lineWidth=2;g.setLineDash([4,3]);g.strokeStyle='#ffdb82'
  g.beginPath();g.moveTo(x,y(z.c));g.lineTo(mid,y(z.c+m.first*.75*z.atr));g.lineTo(right,y(z.c+m.end*z.atr));g.stroke()
  if(!p)return
  g.fillStyle='#74d9ff33';g.fillRect(12,y(p.entry+p.width),right-12,y(p.entry-p.width)-y(p.entry+p.width))
  let prev=top+34
  for(const [label,n] of [['Entry',p.entry],['SL',p.sl],['TP1',p.t1],['TP2',p.t2]].sort((a,b)=>b[1]-a[1])){
   const h=y(n)
   if(h<top+34||h>bottom)continue
   g.strokeStyle=g.fillStyle=label==='SL'?'#ff9873':'#88eece';g.lineWidth=1
   g.beginPath();g.moveTo(12,h);g.lineTo(right,h);g.stroke()
   prev=Math.max(prev+12,h-2);if(prev<bottom)g.fillText(label+' '+fmt(n),16,prev)
  }
 }
 return {build,update,draw,path,replay,context,plan}
}
