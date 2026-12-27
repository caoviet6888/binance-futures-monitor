// Serialized into the isolated BOT 14 panel. Input is closed candles only.
export function forecast20(){
 const cache=new Map(),sessions=new Map(),hs=[3,5,10,20],fee=.0006
 const fmt=x=>Number(x.toPrecision(7)).toString(),name=s=>s>0?'TĂNG':s<0?'GIẢM':'ĐI NGANG'
 const quant=(a,q)=>a.length?a.slice().sort((x,y)=>x-y)[Math.floor((a.length-1)*q)]:0
 function state(r,i){
  let atr=0,flow=0
  for(let k=i-13;k<=i;k++){
   atr+=Math.max(r[k].h,r[k-1].c)-Math.min(r[k].l,r[k-1].c)
   if(k>i-5)flow+=r[k].cv||0
  }
  atr=Math.max(atr/14,r[i].c*1e-8)
  const c=r[i].c,trend=Math.sign(c-r[i-20].c)
  return {atr,c,trend,key:[trend,+(c>r[i-5].c),+(flow>0)].join('/')}
 }
 function levels(z,m){
  const {s,offset,stop,take}=m,e=z.c-s*offset*z.atr,sl=e-s*stop*z.atr,t1=e+s*stop*z.atr,t2=e+s*take*stop*z.atr
  const risk=Math.abs(sl-e)+fee*(sl+e)
  return {e,sl,t1,t2,risk,rr:(Math.abs(t2-e)-fee*(e+t2))/risk}
 }
 function trade(r,i,z,m){
  const {e,sl,t2,risk,rr}=levels(z,m),s=m.s
  if(rr<1.5||Math.min(e,sl,t2)<=0)return {skip:1}
  let hit=false
  for(let k=1;k<=10;k++){
   const b=r[i+k],lo=s>0?b.l:b.h,hi=s>0?b.h:b.l,entered=hit
   if(!hit){
    if(s*(lo-e)<=0)hit=true
    else if(s*(hi-t2)>=0)return {miss:1}
    else if(k>=5)return {expire:1}
    else continue
   }
   const out=s*(lo-sl)<=0?(s*(b.o-sl)<0?b.o:sl):entered&&s*(hi-t2)>=0?t2:k===10?b.c:null
   if(out!==null)return {net:(s*(out-e)-fee*(out+e))/risk}
  }
 }
 function train(r,cut=Math.floor(r.length*.75)){
  if(r.length<160)return null
  const groups=new Map(),models=new Map()
  for(let i=20;i+20<cut;i++){
   const z=state(r,i)
   if(!groups.has(z.key))groups.set(z.key,[])
   groups.get(z.key).push({i,z})
  }
  for(const [key,a] of groups){
   const moves=hs.map(h=>quant(a.map(({i,z})=>(r[i+h].c-z.c)/z.atr),.5))
   const s=a.length>=20&&Math.abs(moves[2])>=.35?Math.sign(moves[2]):0
   const m={moves,s,n:a.length}
   models.set(key,m)
   if(!s)continue
   const dips=[]
   for(const {i,z} of a){
    let dip=0
    for(let j=1;j<=10;j++){
     const b=r[i+j]
     dip=Math.max(dip,s*(z.c-(s>0?b.l:b.h))/z.atr)
     if(s*((s>0?b.h:b.l)-z.c)>=z.atr){dips.push(dip);break}
    }
   }
   m.impulses=dips.length
   if(dips.length<10)continue
   let best=-Infinity
   for(const q of [.25,.5])for(const stop of [1,1.5])for(const take of [2,2.5]){
    const candidate={s,offset:Math.max(.15,quant(dips,q)),stop,take}
    let score=0,n=0
    for(const {i,z} of a){
     const u=trade(r,i,z,candidate)
     if(u.net!=null){score+=u.net;n++}
    }
    if(n>=8&&score>best){best=score;Object.assign(m,candidate)}
   }
  }
  const stats={n:0,w:0,net:0,dd:0,streak:0,gain:0,loss:0,miss:0,expire:0,skip:0,long:0,short:0,withTrend:0,against:0}
  let high=0,seq=0
  const errors=hs.map(()=>({n:0,abs:0,correct:0}))
  for(let i=cut;i+10<r.length;i+=10){
   const z=state(r,i),m=models.get(z.key)
   if(!m||m.n<20)continue
   hs.forEach((h,j)=>{
    if(i+h>=r.length)return
    const y=(r[i+h].c-z.c)/z.atr,b=errors[j],cls=x=>Math.abs(x)<.35?0:Math.sign(x)
    b.n++;b.abs+=Math.abs(y-m.moves[j]);b.correct+=+(cls(y)===cls(m.moves[j]))
   })
   if(!m.offset)continue
   const u=trade(r,i,z,m)
   if(u.net==null){stats[u.skip?'skip':u.miss?'miss':'expire']++;continue}
   const x=u.net
   stats.n++;stats.net+=x;stats[m.s>0?'long':'short']+=x;stats[m.s===z.trend?'withTrend':'against']+=x
   high=Math.max(high,stats.net);stats.dd=Math.max(stats.dd,high-stats.net)
   if(x>0){stats.w++;stats.gain+=x;seq=0}else{stats.loss-=x;stats.streak=Math.max(stats.streak,++seq)}
   m.tests=(m.tests||0)+1;m.net=(m.net||0)+x
  }
  const z=state(r,r.length-1),m=models.get(z.key)
  return {models,m,z,stats,errors,count:r.length,t:r.at(-1).T,plan:m?.offset?levels(z,m):null}
 }
 function get(key,v){
  const j=v.mem,R=v.m.R,r=j?.ready&&!j.gap&&j.rows.at(-1)?.T===R.at(-1).T?j.rows:R
  const old=cache.get(key)
  if(old&&old.t===r.at(-1).T&&(old.count===r.length||(!j?.ended&&r.length!==j?.limit&&Math.floor(old.count/2500)===Math.floor(r.length/2500))))return old
  const out=train(r);cache.set(key,out);return out
 }
 function describe(p){
  if(!p?.m||p.m.n<20)return 'V20 · Thiếu mẫu tương đồng'
  const {m,stats:b,errors}=p
  return ['V20 · '+name(m.s)+' sau 10 nến · '+p.count+' nến · '+m.n+' mẫu',
   hs.map((h,i)=>h+' nến '+(m.moves[i]>0?'+':'')+m.moves[i].toFixed(2)).join('  ·  ')+' ATR',
   'Kiểm tra 3/5/10/20 · đúng hướng '+errors.map(x=>x.correct+'/'+x.n).join(' · '),
   'Sai số tuyệt đối TB (ATR) '+errors.map(x=>x.n?(x.abs/x.n).toFixed(2):'—').join(' · '),
   'Mô phỏng riêng khung · '+b.w+'/'+b.n+' lãi '+(b.n?'('+Math.round(100*b.w/b.n)+'%)':'')+' · '+b.net.toFixed(2)+'R · PF '+(b.loss?(b.gain/b.loss).toFixed(2):'—'),
   'Sụt giảm tối đa '+b.dd.toFixed(2)+'R · Chuỗi không lãi '+b.streak+' · LONG '+b.long.toFixed(1)+'R / SHORT '+b.short.toFixed(1)+'R',
   'Thuận xu hướng '+b.withTrend.toFixed(1)+'R · Ngược '+b.against.toFixed(1)+'R · Chạy trước '+b.miss+' · Hết hạn '+b.expire+' · Loại R/R '+b.skip].join('\n')
 }
 function combine(a,items){
  const vs=Object.fromEntries(items.map(({f,v})=>[f,v]))
  const f=['1h','15m','5m','4h','3m','1m'].find(k=>k in vs)||items[0]?.f
  const p=vs[f]?.future,m=p?.m,s=m?.s
  const out={f,text:'V20 · '+a+' · CHỜ · Thiếu dữ liệu'}
  if(!m||m.n<20){sessions.delete(a);return out}
  out.text='V20 · '+a+' · '+name(s)+' sau 10 nến '+f+' · '+fmt(p.z.c+m.moves[2]*p.z.atr)+' dự kiến'
  const id=[f,p.t,items.map(i=>i.f+i.v?.mask),s,p.plan?.e].join('|')
  if(sessions.get(a)?.id!==id)sessions.set(a,{id})
  const state=sessions.get(a)
  if(!s||!p.plan){out.text+='\nCHỜ · '+(!s?'Biên dự kiến dưới 0,35 ATR':'Thiếu mẫu hồi hoặc R/R thấp');return out}
  const {e,t1,t2,sl,rr}=p.plan,price=vs[f].x.c
  const width=Math.min(.2*(vs['15m']?.future?.z.atr||p.z.atr),.4*Math.abs(sl-e))
  const side=s>0?'LONG':'SHORT',anchor=vs[f],trigger=['5m','3m','1m','15m'].map(k=>vs[k]).find(v=>v&&v.d.k.T-v.x.t<anchor.d.k.T-anchor.x.t)||anchor,b=trigger.m.R.at(-1)
  const reason=items.some(i=>!i.v)?'Thiếu LIVE':items.some(i=>!(i.v.mask&(s>0?1:2)))?'Hướng đã tắt':
   vs['4h']?.future?.m?.s===-s?'H4 ngược hướng':rr<1.5?'R/R thấp':
   p.stats.n<30||!(m.tests>=10)?'Chưa đủ kiểm định':p.stats.net<=0||m.net<=0?'Kiểm định chưa có lợi thế':''
  if(s*((s>0?anchor.d.k.l:anchor.d.k.h)-sl)<=0||s*((s>0?anchor.d.k.h:anchor.d.k.l)-t2)>=0||s*(price-sl)<=0||s*(price-t2)>=0)state.cancel=true
  if(!state.cancel&&Math.abs(price-e)<=width){state.touch??=trigger.x.event;state.low=Math.min(state.low??Infinity,s*(price-e))}
  const flow=['1m','3m'].every(k=>!vs[k]||s*vs[k].m.R.at(-1).cv>0)
  const reaction=trigger===anchor?trigger.x.event>state.touch&&state.low<=0&&s*(price-e)>0:b.T>=state.touch&&s*(b.c-b.o)>0&&s*(b.c-e)>=0
  const ready=!reason&&!state.cancel&&state.touch!=null&&reaction&&flow&&Math.abs(price-e)<=width
  const status=state.cancel?'HỦY · Đã vượt SL hoặc TP2':ready?'XÁC NHẬN '+side+' mô phỏng':'CHỜ · '+(reason||(!state.touch?'Đợi hồi về vùng':!flow?'Đợi dòng tiền':'Đợi phản ứng trong vùng'))
  Object.assign(out,{s,e,t1,t2,sl,width,status,ready,cancel:state.cancel})
  out.text+='\n'+status+'\nKịch bản '+side+' · vùng '+fmt(e-width)+' – '+fmt(e+width)+'\nEntry giả định '+fmt(e)+' · SL '+fmt(sl)+'\nTP1 '+fmt(t1)+' · TP2 '+fmt(t2)+' · R/R ròng '+rr.toFixed(2)+'\nMẫu cùng trạng thái đã kiểm tra '+(m.tests||0)+' · '+(m.net||0).toFixed(2)+'R · Cập nhật khi đóng '+f
  return out
 }
 function draw(g,v,px,y,top,bottom,right){
  const o=v.group
  g.font='bold 11px system-ui';g.fillStyle='#081725';g.fillRect(12,top,right-12,22)
  g.fillStyle='#fff';g.fillText('B14 V20 · '+(o?.f||'')+' · '+(o?.status||'CHỜ')+' · giả định',16,top+15,right-20)
  if(!o?.s||o.cancel)return
  const x=px(v.x.t),d=(right-x)/3,color=o.s>0?'#57edc5':'#ff889c'
  g.fillStyle=color+'33';g.fillRect(12,y(o.e+o.width),right-12,y(o.e-o.width)-y(o.e+o.width))
  g.setLineDash([4,3]);g.lineWidth=1
  let last=top+24
  for(const [k,n] of [['Entry',o.e],['TP1',o.t1],['TP2',o.t2],['SL',o.sl]].sort((a,b)=>b[1]-a[1])){
   const h=y(n)
   if(h<top+22||h>bottom)continue
   g.strokeStyle=g.fillStyle=k==='SL'?'#ff829b':color;g.beginPath();g.moveTo(12,h);g.lineTo(right,h);g.stroke()
   last=Math.max(last+13,h-3);if(last<bottom)g.fillText(k+' '+fmt(n),16,last)
  }
  for(const target of [o.t2,o.sl]){
   g.strokeStyle=target===o.sl?'#ff829b':color;g.lineWidth=2
   g.beginPath();g.moveTo(x,y(v.x.c));g.lineTo(x+d,y(o.e));g.lineTo(right,y(target));g.stroke()
  }
 }
 return {train,get,describe,combine,draw,trade}
}
