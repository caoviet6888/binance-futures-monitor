// 1 LONG, 2 SHORT, 3 both. Selection never supplies a directional vote.
export function decide14(mask,m,x){
 const wait=reason=>({s:0,reason})
 if(!mask)return wait('Tham khảo')
 if(!m?.R||!x)return wait('Đợi nến LIVE đồng bộ')
 if(x.conflict)return wait('Các mẫu trái chiều')
 if(!x.s)return wait('Chưa đủ tiêu chí')
 const s=x.s
 if(m.s===-s)return wait('Lịch sử ngược chiều mẫu LIVE')
 if(s*x.hist<=0||s*(x.rsi-50)<=0)return wait('RSI và MACD chưa xác nhận')
 const hit=!!(mask&(s>0?1:2))
 if(!hit)return {s,hit,reason:'Ngoài hướng đã chọn'}
 const risk=m.R.at(-1).atr*1.5
 if(!(risk>0&&x.c>risk*2))return wait('Kiểm tra ATR')
 return {s,hit,reason:'RSI và MACD cùng hướng',entry:x.c,sl:x.c-s*risk,tp:x.c+s*2*risk}
}
export function watch14({early,lab,geo,frames,coins,$,result,label,dir,read,decide,chosen,running,select,open}){
 const store='viet14.watch11',picks={},quotes=new Map(),view=new Map(),rows=[],cards=new Map()
 let socket,retry,alive=0,overlay='',warn='',signature=''
 try{
  const a=JSON.parse(localStorage.getItem(store)||'{}')
  for(const c of coins)for(const f of frames)if([1,2,3].includes(a[c+f]))picks[c+f]=a[c+f]
 }catch{warn='Không đọc được lựa chọn đã lưu'}
 let mode=12
 const waves={},key14='viet14.wave14.'
 const tapes={},trial={},key13='viet14.v13.'
 const logs={},prefix='viet14.v12.'
 for(const c of coins)for(const f of frames){
  const key=c+f
  waves[key]={log:[]}
  try{
   const v=JSON.parse(localStorage.getItem(key14+key)||'null')
   if(Array.isArray(v?.log)&&(!v.plan||Array.isArray(v.plan.notes))){
    v.log=v.log.filter(a=>a?.p?.step>0&&Array.isArray(a.notes)&&Number.isFinite(a.entry)).slice(-300)
    waves[key]=v
   }
  }catch{warn='Không đọc được lịch sử V14'}
  trial[key]=[]
  try{trial[key]=JSON.parse(localStorage.getItem(key13+key)||'[]').filter(a=>a?.p?.step>0&&Number.isFinite(a.at)&&Number.isFinite(a.entry)).slice(-300)}catch{warn='Không đọc được lịch sử V13'}
  logs[key]=[]
  try{
   const a=JSON.parse(localStorage.getItem(prefix+key)||'[]')
   logs[key]=a.filter(v=>v?.p?.lines&&Number.isFinite(v.at)&&v.step>0&&Number.isFinite(v.entry)).slice(-300)
  }catch{warn='Không đọc được lịch sử V12'}
 }
 const enabled=c=>frames.some(f=>picks[c+f])
 function disconnect(){
  clearTimeout(retry)
  if(socket){socket.onclose=null;socket.onmessage=null;socket.close();socket=null}
  signature='';quotes.clear();view.clear()
 }
 function connect(){
  const streams=[]
  for(const c of coins)for(const f of frames)if(picks[c+f])streams.push(c.toLowerCase()+'usdt@kline_'+f)
  const next=streams.join('/')
  if(!running()||!next){disconnect();return}
  if(socket&&signature===next&&Date.now()-alive<20000)return
  disconnect();signature=next;alive=Date.now()
  const reconnect=()=>{disconnect();retry=setTimeout(()=>{retry=null;connect()},3000)}
  try{
   const ws=socket=new WebSocket('wss://fstream.binance.com/market/stream?streams='+next)
   ws.onclose=reconnect;ws.onerror=()=>ws.close()
   ws.onmessage=e=>{
    try{
     const d=JSON.parse(e.data).data,key=d.s.slice(0,-4)+d.k.i
     if(ws!==socket||!picks[key]||!d.s.endsWith('USDT')||!Number.isFinite(d.E)||d.E>Date.now()+1000||d.E<=(quotes.get(key)?.E||0))return
     alive=Date.now();quotes.set(key,d)
    }catch{}
   }
  }catch{reconnect()}
 }
 function button(parent,text,fn){
  const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=fn;parent.append(b);return b
 }
 for(const f of frames){
  const line=document.createElement('div');$('watchRows').append(line)
  const buttons=[button(line,label(f),()=>select(f))]
  for(const bit of [1,2])buttons.push(button(line,bit===1?'LONG':'SHORT',()=>{
   const key=chosen()+f,v=(picks[key]||0)^bit
   if(v)picks[key]=v;else delete picks[key]
   try{localStorage.setItem(store,JSON.stringify(picks))}catch{warn='Chỉ lưu trong tab'}
   select(f);connect();update()
  }))
  rows.push(buttons)
  const card=document.createElement('article'),title=document.createElement('b'),desc=document.createElement('div')
  const waveBox=document.createElement('div')
  waveBox.style.cssText='color:#bde9ff;margin-bottom:5px'
  card.append(waveBox)
  button(card,'Vẽ V14 · '+label(f),()=>{select(f);open(f,14)})
  title.style.cssText='display:block;margin-top:12px;border-top:1px solid #365771;padding-top:9px'
  card.append(title,desc);$('watchList').append(card)
  button(card,'Vẽ trên V190 · '+label(f),()=>{select(f);open(f)})
  const panel=document.createElement('div'),points=document.createElement('details'),head=document.createElement('summary'),body=document.createElement('div')
  panel.style.cssText='border-top:1px solid #365771;padding-top:9px;margin-top:12px'
  head.textContent='Điểm và kết quả đối chứng'
  points.append(head,body);card.append(panel,points)
  button(card,'Vẽ V13 · '+label(f),()=>{select(f);open(f,13)})
  cards.set(f,{card,title,desc,panel,body,waveBox})
 }
 function update(){
  if(!retry)connect()
  const c=chosen(),now=Date.now(),active=enabled(c),on=running()
  $('legacy').hidden=active
  $('watchNote').textContent=(active?'Chỉ xét khung đã chọn · Các khung khác để tham khảo':'Chưa chọn hướng · Dùng M5 mặc định')+(warn?' · '+warn:'')
  for(const a of coins)for(const f of frames){
   const key=a+f,mask=picks[key]
   if(!mask||!on){view.delete(key);continue}
   const m=result.get(key),d=quotes.get(key),old=view.get(key)
   const reuse=old&&old.mask===mask&&old.d===d&&old.m===m&&now-d.E<=6000&&now<=d.k.T
   const x=reuse?old.x:read(m?.R,d,now,f)
   if(!x){view.delete(key);continue}
   const log=logs[key],signal=geo.assess(mask,m,x,log)
   const {changed,current:out}=geo.track(log,signal,x,m.R)
   if(changed)try{localStorage.setItem(prefix+key,JSON.stringify(log))}catch{warn='Chưa lưu được lịch sử V12'}
   const live=lab.score(m.R,x,signal.p,tapes[a],now,mask,window.trendCandidate63)
   const v13=geo.track(trial[key],live,x,m.R)
   if(v13.changed)try{localStorage.setItem(key13+key,JSON.stringify(trial[key]))}catch{warn='Chưa lưu được lịch sử V13'}
   const state=waves[key],last=state.log.at(-1),done=last?.done,plan=state.plan
   const wave=early.advance(state,m.R,x,d.k,tapes[a],now,mask,geo)
   if(plan!==state.plan||last!==state.log.at(-1)||done!==last?.done){
    try{localStorage.setItem(key14+key,JSON.stringify(state))}catch{warn='Chưa lưu được lịch sử V14'}
   }
   view.set(key,{x,out,m,d,mask,signal,live,locked:v13.current,wave})
  }
  $('track12').textContent=frames.flatMap(f=>{
   const log=logs[c+f]
   const summary=[...new Set(log.map(a=>a.name))].map(name=>{
    const v=geo.stats(log,name)
    return label(f)+' · '+name+' · '+v.count+' kết quả · '+v.sum.toFixed(2)+'R · ×'+v.weight.toFixed(2)
   })
   return summary.concat(log.slice(-5).reverse().map(t=>label(f)+' · '+new Date(t.at).toLocaleString('vi-VN')+' · '+t.name+' · '+dir(t.s)+' · '+(t.done||'Đang khóa')+(Number.isFinite(t.r)?' '+t.r.toFixed(2)+'R':'')))
  }).join('\n')||'Chưa ghi nhận mô phỏng V12 cho '+c
  frames.forEach((f,i)=>{
   const key=c+f,mask=picks[key],{card,title,desc,panel,body,waveBox}=cards.get(f)
   const {x,out,signal,m,live,locked}=view.get(key)||{},pattern=out?.p
   rows[i].forEach((b,j)=>b.setAttribute('aria-pressed',j?!!(mask&j):!!mask))
   card.hidden=!mask
   if(!mask)return
   title.textContent='V12 · '+c+' · '+label(f)+' · '+(['','LONG','SHORT','Hai chiều'][mask])+' → '+(on?dir(out?.s||0):'DỪNG')
   title.className=out?.s>0?'up':out?.s<0?'down':'zero'
   const fmt=n=>n.toFixed(2)
   const history=trial[key],wave=view.get(key)?.wave,wlog=waves[key].log
   waveBox.textContent=c+' · '+label(f)+' · '+(!on?'V14 · DỪNG':wave?early.describe(wave):'V14 · Chờ nến LIVE')
   panel.textContent=!on?'V13 · DỪNG':!live?'V13 · Chờ LIVE':[
    'V13 · '+dir(live.s)+' · '+live.p.shape,
    ...live.sides.map(a=>dir(a.s)+' '+a.total+'/100 · '+(a.s>0?'trên ':'dưới ')+fmt(a.trigger)+' · hủy '+fmt(a.cancel)+'\n'+a.reason),
    live.delta?'Δ V6 15s / 1p / 5p · '+live.delta.map(n=>fmt(n)+'%').join(' / '):'V6 chưa đủ dữ liệu',
    locked.hit?'Đã khóa '+dir(locked.s)+' · Entry '+fmt(locked.entry)+' · TP '+fmt(locked.tp)+' · SL '+fmt(locked.sl):''
   ].filter(Boolean).join('\n')
   body.textContent=[...(live?['LONG / SHORT · Tối đa',...lab.names.map((name,j)=>name+' '+live.sides.map(v=>v.parts[j]).join(' / ')+' · '+lab.caps[j]),'CVD 20 nến · '+fmt(live.cv)]:[]),
    'V14 · '+lab.report(wlog),
    ...['Quét thanh khoản','Hấp thụ','Phân kỳ'].map(n=>n+' · '+lab.report(wlog.filter(t=>t.name===n))),
    ...wlog.slice(-4).reverse().map(a=>'V14 '+new Date(a.at).toLocaleString('vi-VN')+' · '+dir(a.s)+' · '+(a.done||'Đang khóa')+(Number.isFinite(a.r)?' '+a.r.toFixed(2)+'R':'')),
    'V12 · '+lab.report(logs[key]),'V13 · '+lab.report(history),
    ...['Mẫu xác nhận','Biên V190','Chỉ báo + dòng tiền'].map(n=>n+' · '+lab.report(history.filter(t=>t.name===n))),
    ...history.slice(-4).reverse().map(t=>new Date(t.at).toLocaleString('vi-VN')+' · '+dir(t.s)+' · '+(t.done||'Đang khóa'))
   ].join('\n')
   desc.textContent=!on?'Bấm Bật quét để nhận LIVE':!x?(result.get(key)?.error||'Đợi nến LIVE đồng bộ'):
    [new Date(x.event).toLocaleTimeString('vi-VN')+' · Giá '+fmt(x.c),
     pattern?pattern.name+' · '+pattern.n+' nến · '+pattern.state+' · Ảnh '+pattern.ref+' · '+pattern.similarity+'/100':'Chưa khớp hình giá',
     pattern?.state==='Đang hình thành'?'Biên trên '+fmt(pattern.upper)+' · Biên dưới '+fmt(pattern.lower):'',
     'EMA20 đã đóng '+fmt(m.R.at(-1).e20)+' · Δ10 '+fmt(100*m.R.at(-1).flow)+'%',
     'LIVE · RSI '+fmt(x.rsi)+' · Hist '+fmt(x.hist),out.reason,
     out.hit?'Khóa '+new Date(out.at).toLocaleString('vi-VN')+' · Entry '+fmt(out.entry)+' · TP '+fmt(out.tp)+' · SL '+fmt(out.sl):'',
     out.hit?'Đánh giá mới · '+dir(signal.s)+' · '+signal.reason:''].filter(Boolean).join('\n')
  })
 }
 window.paintWatch14=(g,p,y)=>{
  const key=p.active43?.slice(0,-4)+p.tf.value,item=view.get(key)
  if(!item||key!==overlay||!running()||Date.now()-item.x.event>6000||Date.now()>item.d.k.T)return
  const {x,out}=item,{a,dx,top,bottom,right}=p.geom42
  const step=item.d.k.T+1-x.t,px=t=>12+((t-Number(a[0][0]))/step+.5)*dx
  if(!a.some(r=>+r[0]===x.t))return
  g.save()
  try{
   g.beginPath();g.rect(12,top,right-12,bottom-top);g.clip()
   g.strokeStyle=out.s>0?'#56f6cd':out.s<0?'#ff8198':'#ffd375';g.lineWidth=2;g.setLineDash([])
   if(mode===14){early.draw(g,item.wave,px,y,top,right);return}
   if(x.zone){
    const {t,h,l,name}=x.zone,left=Math.max(12,px(t)-dx/2),width=px(x.t)+dx/2-left
    g.fillStyle='#b698ff44';g.fillRect(left,y(h),width,y(l)-y(h))
    g.fillStyle='#d6c5ff';g.font='bold 12px system-ui';g.fillText(name,left,y(h)-3)
   }
   function line(points,color,dash=[]){
    g.beginPath();g.strokeStyle=color;g.setLineDash(dash)
    points.forEach(([t,v],i)=>i?g.lineTo(px(t),y(v)):g.moveTo(px(t),y(v)));g.stroke()
   }
   if(mode===13){
    const {live,locked}=item
    const end=Math.min(right-2,px(x.t)+Math.max(30,5*dx))
    for(const a of live.sides){
     const col=a.s>0?'#5ef4bb':'#ff8492',t=live.p.lines.find(v=>v.side===-a.s)
     if(t)line([[t.a,t.av],[t.b,t.bv],[x.t,t.v]],col)
     const level=y(a.trigger)
     g.strokeStyle=col;g.fillStyle=col;g.setLineDash([5,4]);g.beginPath()
     g.moveTo(12,level);g.lineTo(right,level)
     if(end>px(x.t)){g.moveTo(px(x.t),y(x.c));g.lineTo(end,level)}
     g.stroke();g.font='bold 11px system-ui'
     g.fillText(dir(a.s)+' '+a.total+' · '+a.trigger.toFixed(2),16,level+(a.s>0?-4:12))
    }
    if(locked.hit)for(const [name,v] of [['Entry',locked.entry],['SL',locked.sl],['TP',locked.tp]]){
     g.fillStyle=g.strokeStyle='#ffd685';g.setLineDash([2,3]);g.beginPath()
     g.moveTo(12,y(v));g.lineTo(right,y(v));g.stroke();g.fillText(name+' '+v.toFixed(2),right-100,y(v)-3)
    }
    g.fillStyle='#071626ed';g.fillRect(12,top+1,right-12,22);g.fillStyle='#fff';g.font='bold 12px system-ui'
    g.fillText('B14 V13 · '+dir(live.s)+' · '+live.p.shape+' · '+live.sides.map(a=>a.total).join('/'),16,top+16,right-20)
    return
   }
   const color=g.strokeStyle,pat=out.p
   g.lineWidth=1
   line(item.m.R.slice(-200).map(b=>[b.t,b.e20]),'#76a7ff',[2,3])
   g.lineWidth=2
   if(pat){
    pat.lines.forEach((a,i)=>line(a,i?'#57dfcb':'#ff9184'))
    if(out.hit||pat.state==='Đang hình thành'){
     const end=Math.min(right-3,px(x.t)+Math.max(20,4*dx))
     const paths=out.hit?[out.tp]:[pat.expected||1,...(pat.expected?[]:[-1])].map(s=>(s>0?pat.upper:pat.lower)+s*item.m.R.at(-1).atr)
     for(const v of paths)if(end>px(x.t)){
      g.beginPath();g.setLineDash([4,4]);g.strokeStyle=color
      g.moveTo(px(x.t),y(x.c));g.lineTo(end,y(v));g.stroke()
     }
    }
   }
   g.strokeStyle=color
   for(const [name,v] of [['Entry',out.entry],['TP',out.tp],['SL',out.sl]])if(v){
    g.setLineDash([4,4]);g.beginPath();g.moveTo(Math.max(12,px(out.t)),y(v));g.lineTo(right,y(v));g.stroke()
    g.fillStyle=g.strokeStyle;g.fillText(name+' '+v.toFixed(2),16,y(v)-3)
   }
   g.fillStyle='#091727eb';g.fillRect(13,top+2,right-13,21);g.fillStyle=g.strokeStyle;g.font='bold 12px system-ui'
   g.fillText('B14 '+dir(out.s)+' · '+(pat?pat.name+' '+pat.similarity+'/100':'Chưa rõ cấu trúc')+' · EMA20 xanh',17,top+17,right-23)
  }finally{g.restore()}
 }
 return {update,enabled,tape:t=>{tapes[t.s.slice(0,-4)]=t},show:(key,v)=>{overlay=key;mode=v},stop(){for(const a of coins)delete tapes[a];disconnect();update()}}
}
