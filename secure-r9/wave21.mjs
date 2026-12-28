// Closed candles only. The first 75% provides both the class counts and entry candidates.
export function wave21(){
 const cache=new Map(),tracks=new Map(),fee=.0006
 const fmt=x=>String(+x.toPrecision(7)),dir=s=>s>0?'TĂNG':s<0?'GIẢM':'ĐI NGANG'
 const cls=x=>Math.abs(x)<.35?0:Math.sign(x)
 function features(r,i){
  const b=r[i],c=b.c
  let tr=0,cv=0,vol=0,hi=-Infinity,lo=Infinity,ph=-Infinity,pl=Infinity
  for(let k=i-20;k<i;k++){
   const x=r[k]
   if(k<i-10){ph=Math.max(ph,x.h);pl=Math.min(pl,x.l)}
   else{hi=Math.max(hi,x.h);lo=Math.min(lo,x.l)}
   if(k>=i-14)tr+=Math.max(x.h,r[k-1].c)-Math.min(x.l,r[k-1].c)
   if(k>=i-4){cv+=x.cv;vol+=x.v}
  }
  const atr=Math.max(tr/14,c*1e-8),flow=(cv+b.cv)/(vol+b.v||1)
  const trend=hi>ph&&lo>pl?1:hi<ph&&lo<pl?-1:0
  const impulse=cls((c-r[i-3].c)/atr)
  const range=b.h-b.l||atr,absorb=b.v>vol/4?(b.cv<0&&c-b.l>.65*range?1:b.cv>0&&b.h-c>.65*range?-1:0):0
  const broken=c>hi?1:c<lo?-1:0
  const weak=!!trend&&(trend*flow<0||absorb===-trend||trend*(c-r[i-3].c)<-.6*atr)
  const phase=broken&&trend*broken<0?'Phá ngược · có thể đảo chiều':broken?'Phá biên':trend*impulse<0?'Hồi ngược sóng':weak?'Sóng suy yếu':trend?'Tiếp diễn':'Chưa rõ cấu trúc'
  const base=trend+'/'+impulse,detail=base+'/'+Math.sign(flow)
  return {c,atr,flow,trend,phase,absorb,weak,keys:[detail+'/'+broken+'/'+absorb,detail,base]}
 }
 function levels(z,m){
  const {s,offset,stop}=m,e=z.c-s*offset*z.atr,d=stop*z.atr,sl=e-s*d,t1=e+s*d,t2=e+s*2.5*d
  const risk=d+fee*(e+sl),rr=(2.5*d-fee*(e+t2))/risk
  return {e,t1,t2,sl,risk,rr,s}
 }
 function replay(r,i,p){
  const {e,t2,sl,s,risk,rr}=p
  if(rr<1.5||Math.min(sl,t2)<=0)return {reason:'reject'}
  let inTrade=false
  for(let j=1;j<=10;j++){
   const b=r[i+j],adverse=s>0?b.l:b.h,favor=s>0?b.h:b.l,held=inTrade
   if(!held){
    if(s*(adverse-e)<=0)inTrade=true
    else if(s*(favor-t2)>=0)return {reason:'miss'}
    else if(j===5)return {reason:'expire'}
    else continue
   }
   const exit=s*(adverse-sl)<=0?(s*(b.o-sl)<0?b.o:sl):held&&s*(favor-t2)>=0?t2:j===10?b.c:null
   if(exit!==null)return {net:(s*(exit-e)-fee*(exit+e))/risk}
  }
 }
 function train(r,cut=Math.floor(.75*r.length)){
  if(r.length<160)return null
  const bank=new Map()
  for(let i=21;i+10<cut;i++){
   const z=features(r,i),y=(r[i+10].c-z.c)/z.atr,k=cls(y)+1
   for(const key of z.keys){
    if(!bank.has(key))bank.set(key,{counts:[0,0,0],sum:[0,0,0],samples:[]})
    const m=bank.get(key)
    m.counts[k]++;m.sum[k]+=y;m.samples.push(i)
   }
  }
  function predict(i){
   const z=features(r,i),key=z.keys.find(k=>bank.get(k)?.samples.length>=30),m=bank.get(key)
   if(!m)return {z}
   if(!m.n){
    m.n=m.samples.length
    const rank=[1,0,2].sort((a,b)=>m.counts[b]-m.counts[a]),k=rank[0]
    m.s=m.counts[k]===m.counts[rank[1]]?0:k-1
    m.uncertain=m.counts[k]-m.counts[rank[1]]<.1*m.n
    m.move=m.s?m.sum[k]/m.counts[k]:0
    if(m.s){
     let best=-Infinity
     for(const offset of [.25,.5,.85])for(const stop of [1,1.5]){
      let net=0,n=0
      for(const j of m.samples){
       const u=replay(r,j,levels(features(r,j),{offset,stop,s:m.s}))
       if(u.net!=null){net+=u.net;n++}
      }
      if(n>=8&&net>best){best=net;Object.assign(m,{offset,stop,trainNet:net})}
     }
    }
   }
   return {z,key,m,plan:m.stop?levels(z,m):null,target:z.c+m.move*z.atr}
  }
  const stats={n:0,correct:0,wrong:0,miss:0,expire:0,reject:0,none:0,w:0,trades:0,net:0,flat:0,noSample:0,weak:0}
  const byKey=new Map()
  for(let i=cut;i+10<r.length;i+=10){
   const {m,plan,z,key}=predict(i)
   if(!m){stats.noSample++;continue}
   const y=cls((r[i+10].c-z.c)/z.atr)
   stats.n++;stats.correct+=+(y===m.s);stats.wrong+=+(y!==m.s)
   if(!m.s){stats.flat++;continue}
   if(m.uncertain){stats.weak++;continue}
   if(!plan){stats.none++;continue}
   const u=replay(r,i,plan)
   if(u.reason){stats[u.reason]++;continue}
   stats.trades++;stats.w+=+(u.net>0);stats.net+=u.net
   if(!byKey.has(key))byKey.set(key,{n:0,net:0})
   const t=byKey.get(key);t.n++;t.net+=u.net
  }
  const q=predict(r.length-1)
  if(q.m)delete q.m.samples
  return {...q,stats,local:byKey.get(q.key)||{n:0,net:0},count:r.length,t:r.at(-1).T}
 }
 function get(key,v){
  const j=v.mem,R=v.m.R,r=j?.ready&&!j.gap&&j.rows.at(-1)?.T===R.at(-1).T?j.rows:R
  const old=cache.get(key)
  if(old&&old.t===r.at(-1).T&&(old.count===r.length||(!j?.ended&&r.length!==j?.limit&&Math.floor(old.count/2500)===Math.floor(r.length/2500))))return old
  const p=train(r);cache.set(key,p);return p
 }
 function check(key,f,v,gate='',trigger=v,selection=''){
  const q=v?.q21,m=q?.m,p=q?.plan,s=m?.s
  if(!m||!p){tracks.delete(key);return {status:!m?'CHỜ · Thiếu mẫu':!s?'CHỜ · Chưa rõ hướng':'CHỜ · Chưa chọn được Entry'}}
  const id=[f,q.t,p.e,p.sl,v.mask,selection].join('|')
  if(tracks.get(key)?.id!==id)tracks.set(key,{id})
  const a=tracks.get(key),k=v.d.k,c=v.x.c,b=trigger.m.R.at(-1),w=.15*q.z.atr
  if(s*((s>0?k.l:k.h)-p.sl)<=0||s*((s>0?k.h:k.l)-p.t2)>=0)a.cancel=true
  if(Math.abs(c-p.e)<=w){a.touch??=trigger.x.event;a.min=Math.min(a.min??Infinity,s*(c-p.e))}
  const react=trigger===v?trigger.x.event>a.touch&&a.min<=0&&s*(c-p.e)>0:b.T>=a.touch&&s*(b.c-b.o)>0&&s*(b.c-p.e)>=0
  const risk=s*(c-p.sl)+fee*(c+p.sl),rr=(s*(p.t2-c)-fee*(c+p.t2))/risk
  const why=gate||(!(v.mask&(s>0?1:2))?'Hướng tắt':m.uncertain?'Hai nhóm sát nhau':
   p.rr<1.5?'R/R thấp':q.stats.trades<30||q.local.n<10?'Chưa đủ kiểm định':
   q.stats.net<=0||q.local.net<=0||m.trainNet<=0?'Chưa có lợi thế':
   Math.abs(c-p.e)>w?'Đợi giá hồi':!react?'Đợi phản ứng':rr<1.5?'R/R hiện tại thấp':'')
  return {status:a.cancel?'HỦY · Đã qua SL hoặc TP2':why?'CHỜ · '+why:'XÁC NHẬN MÔ PHỎNG',cancel:a.cancel,ready:!why&&!a.cancel,w}
 }
 function group(a,items){
  const map=Object.fromEntries(items.map(({f,v})=>[f,v]))
  const f=['1h','15m','5m','4h','3m','1m'].find(k=>k in map)||items[0]?.f
  const v=map[f],s=v?.q21?.m?.s
  if(!v||items.some(i=>!i.v?.q21)){tracks.delete(a);return {f,status:'CHỜ · Thiếu LIVE hoặc lịch sử',missing:true}}
  const gate=items.some(i=>!(i.v.mask&(s>0?1:2)))?'Hướng tắt':
   map['4h']?.q21.z.trend===-s?'H4 ngược sóng':map['15m']?.q21.m?.s===-s?'M15 ngược hướng':
   ['1m','3m'].some(k=>map[k]&&s*map[k].q21.z.flow<=0)?'Dòng tiền chưa thuận':''
  const trigger=['5m','3m','1m','15m'].map(k=>map[k]).find(x=>x&&x.d.k.T-x.x.t<v.d.k.T-v.x.t)||v
  return {f,...check(a,f,v,gate,trigger,items.map(i=>i.f+i.v.mask).join())}
 }
 function describe(q,o,full=false){
  if(!q||o?.missing)return o?.status||'CHỜ · Thiếu dữ liệu'
  const {z,m,plan:p,stats:b}=q,lines=['Sóng '+dir(z.trend)+' · '+z.phase+(z.weak&&z.phase!=='Sóng suy yếu'?' · yếu':''),
   'CVD 5 nến / khối lượng '+(100*z.flow).toFixed(1)+'%'+(z.absorb?' · Nghi hấp thụ '+(z.absorb>0?'bán':'mua'):'')]
  if(m)lines.push('10 nến · '+dir(m.s)+(m.uncertain?' (chưa rõ)':'')+(m.s?' · mục tiêu theo mẫu '+fmt(q.target):''),'Mẫu tăng / ngang / giảm '+m.counts.slice().reverse().join(' / '))
  lines.push(o.status)
  if(p&&!o.cancel)lines.push((p.s>0?'LONG':'SHORT')+' giả định · vùng '+fmt(p.e-o.w)+' – '+fmt(p.e+o.w),'Entry '+fmt(p.e)+' · SL '+fmt(p.sl),'TP1 '+fmt(p.t1)+' · TP2 '+fmt(p.t2)+' · R/R '+p.rr.toFixed(2))
  if(full)lines.push(q.count+' nến · Kiểm tra đúng '+b.correct+'/'+b.n+' · sai '+b.wrong+' · thiếu mẫu '+b.noSample,
   'Mô phỏng '+b.w+'/'+b.trades+' lãi · '+b.net.toFixed(2)+'R · Cùng nhóm '+q.local.n+' lệnh, '+q.local.net.toFixed(2)+'R',
   'Bỏ lỡ TP2 trước hồi '+b.miss+' · Hết hạn '+b.expire+' · Loại R/R '+b.reject,
   'Ngang '+b.flat+' · Chưa rõ '+b.weak+' · Thiếu Entry '+b.none)
  return lines.join('\n')
 }
 function draw(g,v,f,o,px,y,top,bottom,right,joint){
  const q=v.q21,p=q?.plan,s=q?.m?.s,x=px(v.x.t),color=s>0?'#52e6bd':'#ff879c'
  g.fillStyle='#081725';g.fillRect(12,top,right-12,34);g.fillStyle='#fff';g.font='bold 11px system-ui'
  g.fillText('B14 V21 · '+f+(joint?' tổng hợp':' riêng')+' · '+(s==null?'—':dir(s))+' · 10 nến',16,top+13,right-20)
  g.fillText(o.status+' · giả định',16,top+28,right-20)
  if(!s||o.cancel||o.missing)return
  g.setLineDash([4,3]);g.lineWidth=2;g.strokeStyle=color
  g.beginPath();g.moveTo(x,y(v.x.c))
  if(p)g.lineTo(x+(right-x)*.35,y(p.e))
  g.lineTo(right,y(q.target));g.stroke()
  if(!p)return
  g.fillStyle=color+'33';g.fillRect(12,y(p.e+o.w),right-12,y(p.e-o.w)-y(p.e+o.w))
  g.strokeStyle='#ffa45e';g.beginPath();g.moveTo(x+(right-x)*.35,y(p.e));g.lineTo(right,y(p.sl));g.stroke()
  let last=top+35
  for(const [k,n] of [['Entry',p.e],['SL',p.sl],['TP1',p.t1],['TP2',p.t2]].sort((a,b)=>b[1]-a[1])){
   const h=y(n)
   if(h<top+34||h>bottom)continue
   g.strokeStyle=g.fillStyle=k==='SL'?'#ffa45e':color;g.lineWidth=1;g.beginPath();g.moveTo(12,h);g.lineTo(right,h);g.stroke()
   last=Math.max(last+12,h-2);if(last<bottom)g.fillText(k+' '+fmt(n),16,last)
  }
 }
 return {train,features,get,check,group,describe,draw,replay}
}
