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
export function watch14({swing,join28,flow27,scenario,ticks,entry,turn,seq,waves:w21,forecast,history19,finder,wy,review,judge,early,lab,geo,frames,coins,$,result,label,dir,read,decide,chosen,running,select,open}){
 const tiles24=new Map()
 const store='viet14.watch11',picks={},quotes=new Map(),view=new Map(),rows=[],cards=new Map()
 let socket,retry,alive=0,overlay='',warn='',signature=''
 try{
  const a=JSON.parse(localStorage.getItem(store)||'{}')
  for(const c of coins)for(const f of frames)if([1,2,3].includes(a[c+f]))picks[c+f]=a[c+f]
 }catch{warn='Không đọc được lựa chọn đã lưu'}
 const paper18={},prefix18='viet14.pivot18.'
 const archive={},prefix17='viet14.structure17.'
 const waits={},prefix16='viet14.wait16.'
 let bank=[]
 const training='viet14.examples15',book={},save15='viet14.sim15.'
 try{bank=JSON.parse(localStorage.getItem(training)||'[]').filter(a=>a?.vector?.length===144&&Array.isArray(a.vector)&&a.vector.every(Number.isFinite)&&[-1,0,1].includes(a.label)).slice(-600)}catch{warn='Chưa đọc được mẫu'}
 $('export15').onclick=()=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(bank)],{type:'application/json'}))
  a.download='BOT14-V15.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }
 let mode=12
 const waves={},key14='viet14.wave14.'
 const tapes={},trial={},key13='viet14.v13.'
 const logs={},prefix='viet14.v12.'
 for(const c of coins)for(const f of frames){
  const key=c+f
  paper18[key]=Array.from({length:5},()=>[])
  try{
   const old=JSON.parse(localStorage.getItem(prefix18+key)||'null')
   if(Array.isArray(old)&&old.length===5)paper18[key]=old.map(log=>log.filter(t=>t?.p?.step>0&&t.net&&[t.at,t.entry,t.tp1,t.tp,t.sl].every(Number.isFinite)).slice(-35))
  }catch{warn='Chưa đọc được V18'}
  archive[key]=[]
  try{archive[key]=JSON.parse(localStorage.getItem(prefix17+key)||'[]').filter(t=>t?.p?.step>0&&t.net&&Number.isFinite(t.entry)&&Number.isFinite(t.at)).slice(-100)}catch{warn='Chưa đọc được lịch sử V17'}
  waits[key]=[]
  try{waits[key]=JSON.parse(localStorage.getItem(prefix16+key)||'[]').filter(t=>Array.isArray(t?.results)&&Array.isArray(t.bars)).slice(-60)}catch{warn='Chưa đọc được V16'}
  book[key]=[]
  try{book[key]=JSON.parse(localStorage.getItem(save15+key)||'[]').filter(b=>b?.step>0&&b.net&&b.p&&b.sides&&Number.isFinite(b.entry)).slice(-100)}catch{warn='Thiếu lịch sử V15'}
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
     alive=Date.now();quotes.set(key,d);observe14(d.s.slice(0,-4),alive)
    }catch{}
   }
  }catch{reconnect()}
 }
 function button(parent,text,fn){
  const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=fn;parent.append(b);return b
 }
 const coverage=document.createElement('div'),copyBox=document.createElement('nav')
 coverage.style.cssText='color:#a2f1dc;font-weight:650'
 $('watchNote').before(coverage,copyBox)
 function savePicks(){
  try{localStorage.setItem(store,JSON.stringify(picks))}catch{warn='Chỉ lưu trong tab'}
 }
 const copyAll=button(copyBox,'',()=>{
  const source=chosen()
  for(const target of coins)if(target!==source)for(const f of frames){
   const mask=picks[source+f]
   if(mask)picks[target+f]=(picks[target+f]||0)|mask
  }
  savePicks();connect();update()
 })
 copyAll.id='copyFrames29'
 coverage.id='coverage29'
 const panel29=$('watchRows'),foldKey='viet14.frames29.hidden'
 const toggleFrames=button(copyBox,'',()=>{
  foldFrames(!panel29.hidden)
  try{localStorage.setItem(foldKey,panel29.hidden?'1':'0')}catch{}
 })
 toggleFrames.id='toggleFrames29'
 toggleFrames.setAttribute('aria-controls','watchRows')
 $('watchNote').after(toggleFrames,panel29)
 function foldFrames(hidden){
  panel29.hidden=hidden
  toggleFrames.textContent=(hidden?'▸ Hiện':'▾ Ẩn')+' khung LONG / SHORT'
  toggleFrames.setAttribute('aria-expanded',String(!hidden))
 }
 foldFrames(false)
 try{foldFrames(localStorage.getItem(foldKey)==='1')}catch{}
 function sketch(canvas,q){
  canvas.hidden=!q
  if(!q)return
  const g=canvas.getContext('2d'),v=q.vector
  const hi=Math.max(...v.filter((_,i)=>i%6===1)),lo=Math.min(...v.filter((_,i)=>i%6===2))
  const y=n=>10+150*(hi-n)/(hi-lo||1)
  g.fillStyle='#06101b';g.fillRect(0,0,480,170)
  for(let i=0;i<24;i++){
   const [o,h,l,c]=v.slice(i*6,i*6+4),x=i*20+10
   g.fillStyle=c>=o?'#50dfb8':'#ff788c'
   g.fillRect(x-1,y(h),2,Math.max(2,y(l)-y(h)))
   g.fillRect(x-6,y(Math.max(o,c)),12,Math.max(2,Math.abs(y(c)-y(o))))
  }
 }
 for(const f of frames){
  const line=document.createElement('div');$('watchRows').append(line)
  const buttons=[button(line,label(f),()=>select(f))]
  for(const bit of [1,2])buttons.push(button(line,bit===1?'LONG':'SHORT',()=>{
   const key=chosen()+f,v=(picks[key]||0)^bit
   if(v)picks[key]=v;else delete picks[key]
   entry.prune(key,v)
   if(key===overlay&&(mode===240+bit||mode===270+bit||mode===280+bit)&&!(v&bit))overlay=''
   savePicks()
   select(f);connect();update()
  }))
  rows.push(buttons)
  for(const bit of [1,2]){
   const box=document.createElement('div'),heading=document.createElement('b'),body=document.createElement('div'),stats=document.createElement('small')
   box.hidden=true;box.dataset.side=bit;heading.className=bit===1?'up':'down'
   const price=document.createElement('div'),info26=document.createElement('details'),title26=document.createElement('summary'),details26=document.createElement('div')
   price.style.cssText='color:#ffdb93;font-weight:700;font-variant-numeric:tabular-nums'
   title26.textContent='V26 · Ba vùng hồi'
   info26.append(title26,details26)
   const status=document.createElement('div'),audit27=document.createElement('details'),title27=document.createElement('summary'),report27=document.createElement('div')
   const old25=document.createElement('details'),summary25=document.createElement('summary')
   title27.textContent='Kiểm định V27 · 3 vùng'
   summary25.textContent='V25.1 · Entry, SL và TP'
   audit27.append(title27,report27)
   const panel28=document.createElement('div'),audit28=document.createElement('details'),title28=document.createElement('summary'),report28=document.createElement('div')
   title28.textContent='Từng vùng và kiểm định V28'
   audit28.append(title28,report28)
   box.append(heading,price,panel28)
   const plot29=button(box,'Vẽ V35 · '+label(f)+' · '+entry.name(bit===1?1:-1),()=>{
    if(!(picks[chosen()+f]&bit))return
    select(f);open(f,290+bit)
   })
   const plot28=button(box,'Vẽ V28 · '+label(f)+' · '+entry.name(bit===1?1:-1),()=>{
    if(!(picks[chosen()+f]&bit))return
    select(f);open(f,280+bit)
   })
   const old27=document.createElement('details'),summary27=document.createElement('summary')
   summary27.textContent='V27 · Ba vùng và dòng tiền'
   box.append(audit28,old27)
   old27.append(summary27,status)
   const plot27=button(old27,'Vẽ V27 · '+label(f)+' · '+entry.name(bit===1?1:-1),()=>{
    if(!(picks[chosen()+f]&bit))return
    select(f);open(f,270+bit)
   })
   old27.append(audit27);box.append(info26,old25)
   old25.append(summary25,body,stats)
   const plot=button(old25,'Vẽ V25.1 · '+label(f)+' · '+entry.name(bit===1?1:-1),()=>{
    if(!(picks[chosen()+f]&bit))return
    select(f);open(f,240+bit)
   })
   const detail=document.createElement('details'),title25=document.createElement('summary'),report=document.createElement('div')
   title25.textContent='Kiểm định và lịch sử'
   detail.append(title25,report);old25.append(detail)
   $('entries24').append(box)
   tiles24.set(f+':'+bit,{box,heading,body,stats,plot,detail,report,price,plot29,panel28,audit28,report28,plot28,status,audit27,plot27,report27,info26,title26,details26})
  }
  const card=document.createElement('article'),title=document.createElement('b'),desc=document.createElement('div')
  const detail=document.createElement('details'),sum=document.createElement('summary'),note=document.createElement('div'),teach=document.createElement('details'),ts=document.createElement('summary'),info=document.createElement('div')
  note.style.cssText='margin-bottom:6px'
  const tilt=document.createElement('div'),reviewBox=document.createElement('details'),heading=document.createElement('summary'),audit=document.createElement('div')
  heading.textContent='V16 · Học từ lịch sử và lần CHỜ'
  reviewBox.append(heading,audit)
  button(reviewBox,'Xuất nhật ký CHỜ · '+label(f),()=>{
   const symbol=chosen(),a=document.createElement('a')
   const data={symbol,interval:f,version:16,horizons:[3,5,10,20],units:'ATR',bars:'OHLC',log:waits[symbol+f]}
   a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}))
   a.download='BOT14-V16-'+symbol+'-'+f+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  })
  tilt.style.color='#bde9ff'
  const summary17=document.createElement('div')
  summary17.style.cssText='border-left:3px solid #63d7bf;padding-left:8px'
  const title18=document.createElement('b'),body18=document.createElement('div')
  body18.style.cssText='color:#bed6ed;margin-bottom:4px'
  const head19=document.createElement('b'),body19=document.createElement('div')
  body19.style.color='#cbe1f5'
  const body23=document.createElement('div'),audit23=document.createElement('details'),info23=document.createElement('div'),sum23=document.createElement('summary')
  body23.style.color='#bce6f6'
  sum23.textContent='Kiểm tra V23 · '+label(f)
  audit23.append(sum23,info23)
  card.append(body23)
  const plot23=button(card,'Vẽ V23 · '+label(f),()=>{select(f);open(f,23)})
  card.append(audit23)
  const body21=document.createElement('div')
  body21.style.cssText='white-space:pre-line;color:#bce6f6'
  const comparison=document.createElement('div')
  comparison.className='compare21'
  card.append(comparison);comparison.append(body21)
  button(comparison,'Vẽ V21 · '+label(f),()=>{select(f);open(f,21)})
  const body20=document.createElement('div')
  body20.style.whiteSpace='pre-line'
  card.append(body20)
  button(card,'Vẽ V20 · '+label(f),()=>{select(f);open(f,20)})
  head19.style.display='block'
  card.append(head19,body19)
  button(card,'Vẽ V19 · '+label(f),()=>{select(f);open(f,19)})
  const more19=button(card,'Tải thêm',()=>history19.change(chosen()+f))
  const export19=button(card,'Xuất V19',()=>{
   const symbol=chosen(),j=history19.jobs.get(symbol+f)
   if(!j?.report)return
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob([JSON.stringify({symbol,f,version:19,retainedEvents:'latest up to 1200 per stream',start:j.start,replay:j.report,forward:j.state})],{type:'application/json'}))
   a.download='V19-'+symbol+'-'+f+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  })
  title18.style.cssText='display:block;margin-top:12px;border-top:1px solid #365771;padding-top:8px'
  card.append(title18,body18)
  button(card,'Vẽ V18 · '+label(f),()=>{select(f);open(f,18)})
  summary17.style.marginTop='12px'
  card.append(summary17)
  button(card,'Vẽ V17 · '+label(f),()=>{select(f);open(f,17)})
  card.append(tilt,note,reviewBox)
  button(card,'Vẽ V15 · '+label(f),()=>{select(f);open(f,15)})
  ts.textContent='Dạy bot đọc nến này'
  const charts=[0,1].map(()=>{const a=document.createElement('canvas');a.width=480;a.height=170;a.style.width='100%';return a})
  const example=document.createElement('div')
  teach.append(ts,info,charts[0])
  for(const n of [1,-1,0])button(teach,dir(n),()=>{
   const key=chosen()+f,v=view.get(key)
   if(!v||Date.now()-v.x.event>6000||Date.now()>v.d.k.T||!running())return
   const q=judge.sample(key,v)
   if(!q)return
   bank=bank.filter(b=>b.key!==key||b.t!==q.t).concat({...q,label:n}).slice(-600)
   try{localStorage.setItem(training,JSON.stringify(bank))}catch{warn='Mẫu mới chỉ lưu trong tab'}
   update()
  })
  teach.append(example,charts[1]);teach.ontoggle=()=>{if(teach.open)update()}
  sum.textContent='Đối chiếu V12 · V13 · V14'
  detail.append(sum);card.append(teach,detail)
  const waveBox=document.createElement('div')
  waveBox.style.cssText='color:#bde9ff;margin-bottom:5px'
  detail.append(waveBox)
  button(detail,'Vẽ V14 · '+label(f),()=>{select(f);open(f,14)})
  title.style.cssText='display:block;margin-top:12px;border-top:1px solid #365771;padding-top:9px'
  detail.append(title,desc);$('watchList').append(card)
  button(detail,'Vẽ trên V190 · '+label(f),()=>{select(f);open(f)})
  const panel=document.createElement('div'),points=document.createElement('details'),head=document.createElement('summary'),body=document.createElement('div')
  panel.style.cssText='border-top:1px solid #365771;padding-top:9px;margin-top:12px'
  head.textContent='Điểm và kết quả đối chứng'
  points.append(head,body);detail.append(panel,points)
  button(detail,'Vẽ V13 · '+label(f),()=>{select(f);open(f,13)})
  const older=document.createElement('div')
  older.className='old14'
  while(body20.nextSibling)older.append(body20.nextSibling)
  older.prepend(body20);card.append(older)
  cards.set(f,{body23,info23,plot23,body21,body20,export19,head19,body19,more19,title18,body18,summary17,tilt,audit,charts,example,teach,note,info,card,title,desc,panel,body,waveBox})
 }
 function observe14(c,now){
  if(!running())return
  const root14=document.getElementById('vietBot14')
  journal33.observe(c,quote26(c,now),now)
  if(root14?.sosEnabled14?.())swing.observe(c,frames,picks,quote26(c,now),now,event=>root14.sendSwing29(event))
 }
 function quote26(c,now){
  return running()?scenario.latest(c,[ticks.get(c),...frames.map(f=>quotes.get(c+f))],now):null
 }
 // Read-only ranking. Never advances V29 or emits a trade event.
 function rank32(coin,channels,result,now){
  const n=x=>Number.isFinite(x)?String(+x.toFixed(2)):'—'
  const names=['M1','M3','M5','M15','H1','H4','H6','H8','H12','D1']
  function indicators(tf){
   const f=tf.slice(1)+tf[0].toLowerCase(),dt=+tf.slice(1)*({M:60000,H:3600000,D:86400000}[tf[0]])
   const a=result.get(coin+f)?.R?.slice(-40),z=a?.at(-1)
   if(!z||a.length!==40||z.T!==Math.floor(now/dt)*dt-1||!a.every((b,i)=>b.T===z.T-(39-i)*dt))return null
   const tail=a.slice(-5)
   if(!tail.every(b=>Number.isFinite(b.cv)&&b.v>=Math.abs(b.cv))||!(z.v>0)||
      ![z.c,z.e20,a.at(-6).e20,z.rv,z.hist,z.r,z.v].every(Number.isFinite))return null
   const cv=tail.reduce((t,b)=>t+b.cv,0),delta=z.cv/z.v
   const trend=Math.sign(z.c-z.e20)===Math.sign(z.e20-a.at(-6).e20)?Math.sign(z.c-z.e20):0
   const votes=s=>[trend===s,s*cv>0,s*delta>0,z.rv>=1&&s*delta>0,s*z.hist>0,s*(z.r-50)>0].filter(Boolean).length
   const dir=votes(1)>=4?1:votes(-1)>=4?-1:0
   return {dir,trend,votes,desc:tf+' · ΔCVD(5) '+n(cv)+' · Δ '+n(delta*100)+'% · RVOL '+n(z.rv)+'× · MACD hist '+n(z.hist)+' · RSI '+n(z.r)}
  }
  const data=Object.fromEntries(names.map(tf=>[tf,indicators(tf)]))
  const pair=(a,b)=>!data[a]||!data[b]?null:data[a].dir===data[b].dir?data[a].dir:0
  const short=pair('M5','M15'),medium=pair('H1','H4'),day=data.D1?.dir??null
  const arrow=s=>s===null?'chờ':s===1?'↑ tăng':s===-1?'↓ giảm':'chưa rõ'
  const context=day&&medium===day?short===-day?'Sóng hồi ngắn ngược xu hướng chính':'H1/H4 cùng xu hướng chính D1':
   day&&medium===-day?short===medium?'Có dấu hiệu đảo chiều · chờ D1 xác nhận':'H1/H4 ngược D1 · có thể đang hồi':
   'Chưa rõ xu hướng chính và nhịp hồi'
  const plans=channels.filter(r=>r.coin===coin&&r.levels&&r.rank&&['active','watch'].includes(r.code)&&!r.invalid)
  const compare=(a,b)=>Number(b.eligible)-Number(a.eligible)||Number(b.rank.stage===4)-Number(a.rank.stage===4)||b.score-a.score||b.levels[8]-a.levels[8]||names.indexOf(a.tf)-names.indexOf(b.tf)
  const groups=[]
  for(const side of ['LONG','SHORT']){
   const s=side==='LONG'?1:-1
   // The smallest upper endpoint identifies a common intersection. No transitive chains.
   let rest=plans.filter(r=>r.side===side).sort((a,b)=>a.levels[2]-b.levels[2])
   while(rest.length){
    const point=rest[0].levels[2],members=rest.filter(r=>r.levels[1]<=point)
    rest=rest.filter(r=>r.levels[1]>point)
    const lo=Math.max(...members.map(r=>r.levels[1])),hi=point
    const count=members.filter(r=>data[r.tf]).length
    const rows=members.map(r=>{
     const d=data[r.tf],votes=d?.votes(s)||0
     const [price,,,e,sl,t1,,,rr]=r.levels
     const local=['M5','M15'].includes(r.tf)?short:['H1','H4'].includes(r.tf)?medium:d?.dir
     const risk=rr>=1.5&&r.rank.quality&&s*(price-sl)>0&&s*(t1-price)>0
     const score=d?5*votes+Math.min(20,10*(count-1))+(risk?20:0)+(local===s?15:0)+(r.rank.stage===4?15:r.rank.stage?5:0):0
     const eligible=!!d&&risk&&local===s&&votes>=4&&s*d.trend>=0
     const why=!d?'Chờ nến đóng mới':rr<1.5?'R/R dưới 1,5':!risk?'Vùng chưa đạt bộ lọc giá V29':local==null?'Chờ đủ dữ liệu nhóm':local!==s?'Chưa cùng hướng trong nhóm':!eligible?'Chờ động lượng cùng hướng':votes+'/6 tiêu chí cùng hướng'
     const unmet=[!d&&'thiếu nến đóng',rr<1.5&&'R/R dưới 1,5',!r.rank.quality&&'chưa đạt lọc giá V29',
      s*(price-sl)<=0&&'giá đã tới hoặc vượt SL',s*(t1-price)<=0&&'giá đã tới hoặc vượt TP1',
      local==null?'thiếu dữ liệu nhóm':local!==s?'nhóm chưa đồng thuận':'',
      d&&votes<4&&'dưới 4/6 tiêu chí',d&&s*d.trend<0&&'EMA20 ngược hướng'].filter(Boolean)
     const diagnostic='Xu hướng '+(d?votes+'/6':'—')+' · '+(r.rank.check||'Theo dõi')+
      (unmet.length?'\nChờ ưu tiên · '+unmet.join(' · '):'')+(r.rank.explanation?'\nChờ Entry · '+r.rank.explanation:'')
     return {...r,score,eligible,why,diagnostic}
    }).sort(compare)
    const frames=names.filter(tf=>members.some(r=>r.tf===tf)).join('+')
    groups.push({lo,hi,frames,rows,best:rows[0]})
   }
  }
  groups.sort((a,b)=>compare(a.best,b.best))
  const candidates=groups.map(g=>g.best).filter(r=>r.eligible)
  const leader=candidates[0],tie=leader&&candidates.some(r=>r.side!==leader.side&&r.score===leader.score&&(r.rank.stage===4)===(leader.rank.stage===4))
  const top=tie?null:leader
  const strength=side=>{const a=groups.flatMap(g=>g.rows).filter(r=>r.side===side&&data[r.tf]);return side+' '+(a.length?Math.max(...a.map(r=>r.score))+'/100':'—')}
  const prices=r=>'Entry '+n(r.levels[3])+' · SL '+n(r.levels[4])+'\nTP1 '+n(r.levels[5])+' · TP2 '+n(r.levels[6])+' · TP3 '+n(r.levels[7])
  const head=['V35 · '+coin+' · Mô phỏng', 'M5/M15 '+arrow(short)+' · H1/H4 '+arrow(medium),'D1 '+arrow(day)+' · '+context,strength('LONG')+'   |   '+strength('SHORT')]
  if(top){
   head.push((top.side==='LONG'?'🟢 ':'🔴 ')+'Ưu tiên theo dõi '+top.tf+' '+top.side+' · '+top.score+'/100',
    top.why+' · R/R '+n(top.levels[8]),'Mức giá theo '+top.tf+' · '+prices(top),
    top.rank.stage===4?'V29 đã xác nhận':(top.rank.stage?'Đã khóa · ':'Tham khảo · ')+top.reason.replace(/^THAM KHẢO · /,''))
  }else head.push(tie?'Hai hướng ngang điểm · chờ phân định':groups.length?'Chưa có hướng đạt bộ lọc theo dõi':'Chờ vùng giá LIVE của khung đã chọn')
  const focus=top||groups[0]?.best
  if(focus)head.push(focus.tf+' '+focus.side+' · '+focus.diagnostic)
  if(top?.rank.stage!==4)head.push('Xác nhận V29 cần D1/H4 cùng hướng, H1 không ngược, phản ứng tại vùng, phá cấu trúc và dòng tiền xác nhận.')
  const list=groups.map(({lo,hi,frames,rows,best},i)=>(i+1)+'. '+frames+' '+best.side+' · '+best.score+'/100\n'+(rows.length>1?'Vùng giao ':'Vùng ')+n(lo)+' – '+n(hi)+'\n'+rows.map(r=>r.tf+' · '+prices(r)+'\nR/R '+n(r.levels[8])+' · '+r.why+'\n'+r.diagnostic).join('\n')).join('\n\n')
  const audit=names.filter(tf=>['M5','M15','H1','H4','D1'].includes(tf)||plans.some(r=>r.tf===tf)).map(tf=>data[tf]?.desc||tf+' · Chờ dữ liệu').join('\n')
  return {head:head.join('\n'),list:list+'\n\nNến đã đóng\n'+audit+'\n',groups,top,short,medium,day,context}
 }
 const panel31=document.createElement('section'),summary31=document.createElement('strong'),details31=document.createElement('details'),title31=document.createElement('summary'),list31=document.createElement('div'),help31=document.createElement('small')
 panel31.id='ranking32'
 panel31.style.cssText='margin:10px 0;background:#0b1c2c;border-color:#397069;white-space:pre-line'
 summary31.style.color='#a2f1dc'
 title31.textContent='Xếp hạng và cách tính điểm'
 help31.textContent='Xu hướng đếm 6 tiêu chí của từng khung. Entry đếm 6 điều kiện gồm khóa vùng, nến khung nhỏ mới, đồng thuận xu hướng và mẫu, phá cấu trúc, dòng tiền và giá trong vùng. Khi V29 xác nhận, giữ 6/6 cho kịch bản đó. Điểm theo quy tắc, không phải xác suất thắng. Mỗi tiêu chí +5 gồm giá và dốc EMA20, biến động CVD 5 nến, Delta, Delta kèm RVOL ≥ 1, MACD histogram và RSI so với 50. Từ 4/6 xác định hướng khung. Cặp khung cần đồng thuận. Cộng 10 mỗi khung giao thêm có dữ liệu (tối đa 20), 20 cho vùng đạt bộ lọc và R/R ≥ 1,5, 15 nếu thuận nhóm, 5 khi khóa hoặc 15 khi xác nhận. Mỗi nhóm giữ mức giá gốc từng khung. Ưu tiên kịch bản qua lọc, đã xác nhận rồi xét điểm. D1 không chặn xếp hạng ngắn hạn. Điều kiện gửi V29 giữ nguyên.'
 details31.append(title31,list31,help31);panel31.append(summary31,details31)
 $('swing29').before(panel31)
 function audit33(storage,notify){
  const slot='viet14.audit33.v1',active=new Map(),leaders=new Map(),seen=new Map()
  let history=[],warning='',dirty=false,lastSave=0
  try{
   const saved=JSON.parse(storage.getItem(slot)||'[]')
   if(Array.isArray(saved))history=saved.filter(a=>a&&Array.isArray(a.levels)&&Number.isFinite(a.start)&&typeof a.key==='string').slice(-2000)
   for(const a of history)if(!a.end){a.end=a.last;a.status='Gián đoạn';dirty=true}
  }catch{warning='Không đọc được lịch sử V33'}
  function persist(now,force=false){
   if(!dirty&&!force||!force&&now-lastSave<1000)return
   if(history.length>2000)history=history.filter(a=>a.end).slice(-Math.max(1,2000-active.size)).concat([...active.values()]).sort((a,b)=>a.start-b.start)
   try{storage.setItem(slot,JSON.stringify(history));warning='';dirty=false;lastSave=now}catch{warning='Không lưu được lịch sử V33 trên thiết bị'}
  }
  function close(a,time,status){
   a.status=status;a.end=time;active.delete(a.id);dirty=true
  }
  function notify33(kind,a,q,old){
   notify({id:['priority33',a.coin,a.tf,a.side,kind==='sos'?a.start:q.time,kind].join(':'),levels:a.levels.slice(3,8),score:a.score,price:q.price,old,trend:a.trend})
  }
  function observe(coin,q,now){
   for(const a of active.values()){
    if(a.coin!==coin)continue
    if(now-a.last>6000){close(a,a.last,'Gián đoạn');if(seen.get(a.key)===a)seen.delete(a.key);continue}
    if(now>=a.until){close(a,a.until,a.hit?'Hết hạn':'Chưa chạm');continue}
    if(!q||q.time<=a.last||q.time>now+1000||now-q.time>6000||!(q.price>0))continue
    const [,,,e,sl,t1,t2,t3]=a.levels,s=a.side==='LONG'?1:-1
    const d=s*(q.price-e),was=s*(a.previous-e)
    a.last=q.time;a.previous=q.price
    if(!a.hit&&(d===0||was>0&&d<0)){
     a.hit=q.time;dirty=true
     if(leaders.get(coin)?.id===a.id&&!leaders.get(coin).paused)notify33('sos',leaders.get(coin),q,null)
    }
    if(!a.hit)continue
    if(s*(q.price-sl)<=0){a.sl=q.time;close(a,q.time,'SL');continue}
    for(const [i,tp] of [t1,t2,t3].entries())if(tp!=null&&s*(q.price-tp)>=0&&!a['tp'+(i+1)]){a['tp'+(i+1)]=q.time;dirty=true}
    if(a.tp3||a.tp2&&t3==null)close(a,q.time,a.tp3?'TP3':'TP2')
   }
  }
  function update(coin,ranked,channels,q,now,enabled){
   const selected=channels.filter(r=>r.coin===coin),byKey=new Map(selected.map(r=>[r.key,r]))
   const usable=q&&q.time<=now+1000&&now-q.time<=6000&&q.price>0
   const rows=ranked.groups.flatMap(g=>g.rows)
   const live=new Map(rows.map(r=>[r.key,r]))
   const signature=r=>r.levels.slice(3,8).map(v=>v?.toFixed(2)).join('|')
   for(const a of active.values())if(a.coin===coin&&!byKey.has(a.key))close(a,now,'Bỏ chọn')
   observe(coin,q,now)
   for(const [key,x] of seen)if(x.coin===coin){
    const r=byKey.get(key),next=live.get(key)
    if(!r||r.invalid||r.code==='end'||next&&signature(next)!==x.sig){
     const a=active.get(x.id)
     if(a&&!a.hit)close(a,now,next?'Thay mức':'Hủy')
     seen.delete(key)
    }
   }
   if(!enabled)leaders.delete(coin)
   if(!selected.length){leaders.delete(coin);persist(now);return}
   if(!usable){if(leaders.has(coin))leaders.get(coin).paused=true;persist(now);return}
   for(const r of rows){
    if(seen.has(r.key))continue
    const span=Number(r.tf.slice(1))*({M:60000,H:3600000,D:86400000}[r.tf[0]])
    const s=r.side==='LONG'?1:-1
    const a={id:r.key+'@'+now,key:r.key,coin,tf:r.tf,side:r.side,start:now,until:now+6*span,last:q.time,previous:q.price,
     levels:r.levels.slice(),score:r.score,priority:ranked.top===r,trend:ranked.day===s?'Thuận D1':ranked.day===-s?'Ngược D1':'D1 chưa rõ',
     status:'Theo dõi',sig:signature(r)}
    history.push(a);active.set(a.id,a);seen.set(r.key,a);dirty=true
   }
   const top=ranked.top,old=leaders.get(coin)
   const a=top&&seen.get(top.key)
   if(!enabled||!a||a.end){
    if(old)old.paused=true
    if(enabled&&old?.announced&&!selected.some(r=>r.code==='live')&&ranked.day!==null&&ranked.medium!==null&&ranked.short!==null){
     leaders.delete(coin);notify33('off',old,q,old.side)
    }
   }else{
    const leader={...a,score:top.score,trend:ranked.day==null||!ranked.day?'D1 chưa rõ':(ranked.day===1)===(top.side==='LONG')?'Thuận D1':'Ngược D1'}
    leader.announced=enabled===true||enabled==='priority'
    leaders.set(coin,leader)
    if(leader.announced&&(!old?.announced||old.side!==top.side))notify33('change',leader,q,old?.announced?old.side:null)
   }
   for(const r of rows){
    const a=seen.get(r.key)
    if(a&&!a.end&&!a.hit&&a.last===q.time&&q.price===a.levels[3]){
     a.hit=q.time;dirty=true
     if(leaders.get(coin)?.id===a.id&&!leaders.get(coin).paused)notify33('sos',leaders.get(coin),q,null)
    }
   }
   persist(now)
  }
  function stop(now){
   for(const a of active.values())close(a,now,'Dừng quét')
   leaders.clear();seen.clear();persist(now,true)
  }
  function summarize(rows){
   const count=k=>rows.filter(a=>a[k]).length
   const wins=count('tp1'),losses=rows.filter(a=>a.sl&&!a.tp1).length,total=wins+losses
   const pct=total?(100*wins/total).toFixed(1)+'%':'—'
   return rows.length+' mẫu · chạm '+count('hit')+' · TP1/2/3 '+wins+'/'+count('tp2')+'/'+count('tp3')+' · SL '+count('sl')+' · TP1 trước SL '+pct+' ('+wins+'/'+total+') · chưa phân định '+(rows.length-total)
  }
  return {update,observe,stop,persist,summarize,get history(){return history},get warning(){return warning}}
 }
 const checks35=new Map()
 const host33=()=>document.getElementById('vietBot14')
 const journal33=audit33({getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)},x=>host33()?.send33?.(x))
 const box33=document.createElement('details'),title33=document.createElement('summary'),stats33=document.createElement('div')
 const dimension33=document.createElement('select'),scope33=document.createElement('select')
 for(const [k,v] of [['coin','Theo mã'],['tf','Theo khung'],['score','Theo điểm'],['trend','Theo xu hướng'],['side','Theo hướng'],['combo','Mã / khung / điểm']])dimension33.add(new Option(v,k))
 for(const [k,v] of [['all','Tất cả'],['priority','Ưu tiên lúc phát hiện'],...coins.map(c=>[c,c])])scope33.add(new Option(v,k))
 dimension33.setAttribute('aria-label','Nhóm thống kê V33');scope33.setAttribute('aria-label','Lọc nhật ký V33')
 for(const el of [dimension33,scope33])el.style.cssText='max-width:100%;padding:8px;background:#213349;color:white;margin:5px 4px 5px 0;border-radius:7px'
 box33.id='audit33';stats33.style.cssText='white-space:pre-line;overflow-wrap:anywhere'
 box33.append(title33,scope33,dimension33,stats33)
 panel31.after(box33)
 const help33=document.createElement('small')
 help33.textContent='Mô phỏng trong tab · 2.000 mẫu gần nhất. Theo dõi 6 nến từ phát hiện. Tỷ lệ = số chạm TP1 trước SL / số đã phân định TP1 hoặc SL sau Entry. SL có thể đến sau TP1. Thiếu dữ liệu quá 6 giây sẽ dừng mẫu. Không tính phí hoặc trượt giá vào tỷ lệ chạm.'
 box33.append(help33)
 button(box33,'Xuất nhật ký V33 (.json)',()=>{
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([JSON.stringify(journal33.history,null,2)],{type:'application/json'}))
  link.download='BOT14-V33-'+Date.now()+'.json';link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),30000)
 })
 function paint33(){
  const data=journal33.history
  title33.textContent='V33 · Kiểm chứng · '+data.length+' mẫu'+(journal33.warning?' · '+journal33.warning:'')
  if(!box33.open)return
  const rows=data.filter(a=>scope33.value==='all'||(scope33.value==='priority'?a.priority:a.coin===scope33.value))
  const groups=new Map()
  for(const a of rows){
   const k=dimension33.value==='combo'?a.coin+' '+a.tf+' '+a.score+'/100':dimension33.value==='score'?a.score+'/100':a[dimension33.value]
   if(!groups.has(k))groups.set(k,[])
   groups.get(k).push(a)
  }
  const lines=['Tổng · '+journal33.summarize(rows)]
  for(const [k,v] of groups)lines.push(k+' · '+journal33.summarize(v))
  lines.push('10 mẫu gần nhất')
  for(const a of rows.slice(-10).reverse())lines.push(new Date(a.start).toLocaleString('vi-VN')+' · '+a.coin+' '+a.tf+' '+a.side+' · '+a.score+'/100 · '+a.trend+'\nEntry '+Number(a.levels[3]).toFixed(2)+' · '+(a.hit?'Đã chạm':'Chưa chạm')+' · '+(a.tp3?'TP3 · ':a.tp2?'TP2 · ':a.tp1?'TP1 · ':'')+a.status)
  const text=lines.join('\n\n')
  if(stats33.textContent!==text)stats33.textContent=text
 }
 box33.ontoggle=scope33.onchange=dimension33.onchange=paint33
 window.addEventListener('pagehide',()=>journal33.persist(Date.now(),true))
 function update(){
  if(!retry)connect()
  const c=chosen(),now=Date.now(),active=enabled(c),on=running()
  const live26=quote26(c,now)
  const priceText=live26?'LIVE '+entry.fmt(live26.price)+' USDT · '+new Date(live26.time).toLocaleTimeString('vi-VN'):on?'Chờ giá mới':'Đã dừng'
  $('legacy').hidden=active
  const targets=coins.filter(k=>k!==c)
  const counts=coins.map(k=>k+' '+frames.reduce((n,f)=>n+([0,1,1,2][picks[k+f]||0]),0)).join(' · ')
  coverage.textContent='V32 · Số hướng đã chọn theo khung · '+counts
  copyAll.textContent='Thêm khung và hướng của '+c+' cho '+targets.join(' + ')
  copyAll.disabled=!targets.some(k=>frames.some(f=>picks[c+f]&~picks[k+f]))
  $('watchNote').textContent=(active?'Chọn riêng từng mã. Khi sao chép, giữ các hướng đã có.':'Chọn LONG hoặc SHORT cho '+c+' theo khung bên dưới.')+(warn?' · '+warn:'')
  for(const a of coins)for(const f of frames){
   const key=a+f,mask=picks[key]
   flow27.prune(key,on?mask:0)
   if(!mask||!on){view.delete(key);entry.prune(key,0);continue}
   const m=result.get(key),d=quotes.get(key),old=view.get(key)
   if(m?.R?.length>=40)history19.sync(key,a,f,m.R)
   const reuse=old&&old.mask===mask&&old.d===d&&old.m===m&&now-d.E<=6000&&now<=d.k.T
   const x=reuse?old.x:read(m?.R,d,now,f)
   if(!x){view.delete(key);continue}
   const plans24=entry.update(a,f,mask,{x,m,d},result,now)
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
   const quote27=quote26(a,now)
   const plans27=entry.sides(mask).map(s=>flow27.update(key,f,s,m.R,result.get(a+flow27.child[f])?.R,quote27,now)).filter(Boolean)
   const plans28=quote27?entry.sides(mask).map(s=>join28.row(f,s,m.R,plans27.find(p=>p.s===s),quote27.price,result.get(a+flow27.child[f])?.R,now)).filter(Boolean):[]
   view.set(key,{plans28,plans27,plans24,mem:history19.jobs.get(key),x,out,m,d,mask,signal,live,locked:v13.current,wave})
  }
  if(on)history19.pump(Object.keys(picks))
  for(const symbol of coins){
   const matches=join28.combine(frames.flatMap(f=>view.get(symbol+f)?.plans28||[]))
   const summary29=on?swing.update(symbol,frames,picks,view,result,quote26(symbol,now),now,event=>document.getElementById('vietBot14')?.sendSwing29?.(event)):''
   if(on)observe14(symbol,now)
   if(symbol===c)$('swing29').textContent=summary29
   if(symbol===c)$('groups28').textContent=on&&active&&live26?(matches.length?'Vùng giao V28 · trước lọc R/R\n'+join28.summary(matches):'Chưa có vùng giao cùng hướng'):''
   const groups=entry.overlap(frames.flatMap(f=>(view.get(symbol+f)?.plans24||[]).map(q=>{q.f=f;return q})))
   if(symbol===c)$('overlap25').textContent=groups?'V25.1 · '+groups:''
  }
  if(on){
   const channels=[]
   for(const coin of coins)for(const f of frames)for(const bit of [1,2]){
    if(!(picks[coin+f]&bit))continue
    const side=bit===1?'LONG':'SHORT',key=coin+f+':'+side,current=swing.currentAlerts.get(key)
    const reason=(swing.details.get(key)||'Chờ dữ liệu LIVE').split('\n')[0].replace(/^V29 · /,'')
    const code=current?'active':!view.has(coin+f)?'live':reason.includes('THAM KHẢO')?'watch':/HỦY|DỪNG|Hết hạn|Chạm TP|Chạm SL/.test(reason)?'end':'wait'
    const plot=swing.plots.get(key),z=plot?.best,price=quote26(coin,now)?.price
    const levels=z&&Number.isFinite(price)?[price,z.e-z.w,z.e+z.w,z.e,z.sl,z.t1,z.t2,plot.t3??null,z.rr]:null
    const plan=view.get(coin+f)?.plans27?.find(p=>p.s===(bit===1?1:-1))
    channels.push({coin,price,wave:plan?.start,expires:plan?.end,broken:!!plan?.cancel,rank:plot?.rank,tf:label(f),side,key,current,reason,code,levels,invalid:swing.invalidated.has(key)})
   }
   document.getElementById('vietBot14')?.frames29?.(channels)
   checks35.clear()
   const ranks=new Map()
   for(const symbol of coins){
    const rank=rank32(symbol,channels,result,now)
    ranks.set(symbol,rank)
    for(const group of rank.groups)for(const r of group.rows)checks35.set(r.key,r.diagnostic)
    journal33.update(symbol,rank,channels,quote26(symbol,now),now,host33()?.enabled33?.())
   }
   const ranked=ranks.get(c)
   if(summary31.textContent!==ranked.head)summary31.textContent=ranked.head
   if(list31.textContent!==ranked.list)list31.textContent=ranked.list
  }else{
   summary31.textContent='V35 · '+c+' · Bật quét để xếp hạng'
   list31.textContent=''
  }
  paint33()
  for(const a of coins){
   const keys=frames.map(f=>a+f).filter(k=>picks[k])
   for(const k of keys){
    const v=view.get(k)
    if(!v)continue
    const proposal=judge.decide(v,keys.filter(j=>j!==k).map(j=>view.get(j)))
    const res=geo.track(book[k],proposal,v.x,v.m.R)
    if(res.changed){
     if(book[k].length>100)book[k].shift()
     try{localStorage.setItem(save15+k,JSON.stringify(book[k]))}catch{warn='Chưa lưu được V15'}
    }
    const current=res.current
    v.final=current.s&&!(v.mask&(current.s>0?1:2))?{s:0,reason:'Mô phỏng cũ ngoài hướng chọn'}:current
    v.votes=proposal.sides
    v.obs=review.inspect(v)
    const b=v.wy=wy.evaluate(v,judge.costs)
    const sim=geo.track(archive[k],b.plan||{s:0,reason:b.reason},v.x,v.m.R)
    if(sim.changed){
     if(archive[k].length>100)archive[k].shift()
     try{localStorage.setItem(prefix17+k,JSON.stringify(archive[k]))}catch{warn='V17 chỉ lưu trong tab'}
    }
    v.paper=sim.current.s&&!(v.mask&(sim.current.s>0?1:2))?{s:0,reason:'Hướng cũ đã tắt'}:sim.current
    v.pivot=finder.update(v,paper18[k],geo.track,judge.costs)
    if(v.pivot.changed)try{localStorage.setItem(prefix18+k,JSON.stringify(paper18[k]))}catch{warn='V18 chỉ lưu trong tab'}
    if(review.record(waits[k],v,v.obs))try{localStorage.setItem(prefix16+k,JSON.stringify(waits[k]))}catch{warn='Nhật ký V16 chỉ lưu trong tab'}
   }
   const selected=frames.filter(f=>picks[a+f]).map(f=>({f,v:view.get(a+f)}))
   for(const {f,v} of selected)if(v)v.future=forecast.get(a+f,v)
   for(const {f,v} of selected)if(v){
    v.q21=w21.get(a+f,v)
    v.single21=w21.check(a+f,f,v)
   }
   for(const f of frames)if(!view.has(a+f))w21.check(a+f,f,null)
   const joint21=w21.group(a,selected)
   for(const {v} of selected)if(v)v.joint21=joint21
   const group=forecast.combine(a,selected)
   for(const {v} of selected)if(v)v.group=group
   if(a===c){
    const list23=frames.filter(f=>picks[a+f]).map(f=>{
     const v=view.get(a+f)
     if(!v)return label(f)+' · Đợi LIVE'
     v.q23=turn.update(a+f,v)
     return label(f)+' · '+(v.q23.side||'')+' · '+v.q23.state
    })
    $('total23').textContent='V23 · '+a+' · Dò chân sóng\n'+(!on?'DỪNG':list23.join('\n')||'Chọn khung bên dưới')
    const q22=seq.update(a,frames.filter(f=>picks[a+f]).map(f=>({f,v:view.get(a+f)})))
    const anchor=view.get(a+'5m')
    if(anchor)anchor.q22=q22
    $('total22').textContent=on?q22.text:'V22 · DỪNG'
    $('audit22').textContent=q22.audit||''
    $('plot22').disabled=!on||!q22.m
    $('plot22').onclick=()=>{select('5m');open('5m',22)}
    $('total21').textContent='V21 · '+a+' · '+(!on?'DỪNG':!keys.length?'Chọn khung':'Tổng hợp theo '+label(joint21.f)+'\n'+w21.describe(view.get(a+joint21.f)?.q21,joint21))
    $('plot21').disabled=!joint21.f||joint21.missing
    $('plot21').onclick=()=>{select(joint21.f);open(joint21.f,121)}
    $('total20').textContent=!on?'V20 · DỪNG':!keys.length?'V20 · Chọn khung':group.text
    $('plot20').disabled=!group.f
    $('plot20').onclick=()=>{select(group.f);open(group.f,20)}
    const votes=keys.map(k=>view.get(k)?.final?.s)
    const side=votes.length&&votes.every(n=>n===votes[0])?votes[0]:0
    const votes19=keys.map(k=>history19.active(view.get(k)?.mem,picks[k])),joint19=wy.consensus(votes19),header19=$('total19')
    header19.className=joint19>0?'up':joint19<0?'down':'zero'
    header19.textContent='V19 · '+a+' · '+(!on?'DỪNG':!keys.length?'Chọn khung':dir(joint19)+' · '+votes19.filter(Boolean).length+'/'+keys.length+' khung mô phỏng'+(keys.some(k=>!view.has(k))?' · thiếu LIVE':''))
    const selected=keys.map(k=>view.get(k)?.pivot),side18=finder.group(selected),head18=$('total18')
    head18.className=side18>0?'up':side18<0?'down':'zero'
    head18.textContent='V18 · '+c+' · '+(!on?'DỪNG':!keys.length?'Chọn khung':dir(side18)+' · '+selected.filter(b=>b?.direction).length+'/'+keys.length+' khung mô phỏng'+(selected.includes(undefined)?' · thiếu LIVE':!side18?' · chờ đồng thuận':''))
    const all=keys.map(k=>view.get(k)?.paper.s),joint=wy.consensus(all),header=$('total17')
    header.className=joint>0?'up':joint<0?'down':'zero'
    header.textContent='V17 · '+c+' · '+(!on?'DỪNG':!keys.length?'Chọn khung':dir(joint)+' · '+all.filter(Boolean).length+'/'+keys.length+' khung mô phỏng'+(all.includes(undefined)?' · thiếu LIVE':!joint?' · chưa đồng thuận':''))
    const h=$('overall')
    h.textContent='V15 · '+c+' · '+(!on?'DỪNG':!keys.length?'Chọn khung để tổng hợp':dir(side||0)+' · '+votes.filter(Boolean).length+'/'+keys.length+' khung có mô phỏng'+(votes.includes(undefined)?' · thiếu LIVE':!side?' · chưa đồng thuận':''))
    h.className=side>0?'up':side<0?'down':'zero'
   }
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
   for(const bit of [1,2]){
    const t=tiles24.get(f+':'+bit),s=bit===1?1:-1
    t.box.hidden=!(mask&bit)
    if(t.box.hidden)continue
    const q=view.get(key)?.plans24?.find(x=>x.s===s)
    t.heading.textContent=c+' · '+label(f)+' · '+entry.name(s)
    const plan27=view.get(key)?.plans27?.find(p=>p.s===s)
    const p28=view.get(key)?.plans28?.find(p=>p.s===s)
    t.price.textContent=priceText
    t.panel28.textContent=(swing.details.get(key+':'+(s>0?'LONG':'SHORT'))||'')+'\n'+(p28?'V28 · '+join28.describe(p28)+(p28.best?'\n'+scenario.distance(p28.price,p28.best):''):!on?'':plan27?.cancel?'HỦY · phá gốc sóng':'Đợi nến và giá đồng bộ')
    const channel=key+':'+(s>0?'LONG':'SHORT')
    const sent=host33()?.preview35?.(channel,now)
    const check=checks35.get(channel)
    if(on&&check)t.panel28.textContent+='\nV35 · LIVE · '+check
    if(on&&sent)t.panel28.textContent+='\nTelegram V34 · Entry '+entry.fmt(sent[3])+' · SL '+entry.fmt(sent[4])+' · TP1 '+entry.fmt(sent[5])+' · TP2 '+entry.fmt(sent[6])+' · TP3 '+(sent[7]==null?'—':entry.fmt(sent[7]))
    t.plot29.disabled=!sent&&!swing.plots.has(channel)
    t.plot28.disabled=!p28?.best
    if(t.audit28.open){
     const inputs=frames.filter(g=>picks[c+g]&bit).map(g=>{
      const r=history19.jobs.get(c+g)?.rows
      return {f:g,r:r?.length?r:result.get(c+g)?.R||[]}
     })
     t.report28.textContent=(p28?p28.zones.map(z=>z.name+' '+entry.fmt(z.e)+' · '+z.reason+'\n'+join28.targets(z)+(z.before?'\nTrước chạm · '+z.before:'')).join('\n')+'\n':'')+join28.report(c,inputs,f,s)
    }
    t.status.textContent=plan27?flow27.describe(plan27)+(plan27.best?'\n★ '+scenario.distance(live26.price,plan27.best):''):!on?'':!x?'Chờ đồng bộ nến':'Chờ nhịp đủ biên độ'
    t.plot27.disabled=!plan27||plan27.cancel
    if(t.audit27.open){
     const hist=history19.jobs.get(key)?.rows
     t.report27.textContent=flow27.report(key,s,hist?.length?hist:m?.R||[])
    }
    const p26=live26&&x&&m?.R?scenario.get(key,m.R,s):null
    const best=p26?.best
    t.title26.textContent='V26 · Ba vùng hồi'+(best&&s*(live26.price-best.e)>=-best.w?' · ★ '+best.name+' '+entry.fmt(best.e):'')
    if(t.info26.open){
     const lower=frames.slice(Math.max(0,i-2),i).map(k=>result.get(c+k)?.R).filter(r=>r?.length>=21&&r.at(-1).T<now&&now-r.at(-1).T<=r.at(-1).T-r.at(-1).t+1)
     t.details26.textContent=!live26?priceText:!x?'Đợi đồng bộ nến '+label(f):scenario.describe(p26,s,live26.price,lower)
    }
    t.body.textContent=!on?'DỪNG':q?(q.e&&live26?scenario.distance(live26.price,q)+'\n':'')+entry.describe(q):'CHỜ · đợi LIVE'
    t.stats.textContent=q?.hist?entry.summary(q):''
    if(t.detail.open)t.report.textContent=entry.audit(key,s,view.get(key))
    t.plot.disabled=!on||!q
   }
   card.hidden=!mask
   if(!mask)return
   title.textContent='V12 · '+c+' · '+label(f)+' · '+(['','LONG','SHORT','Hai chiều'][mask])+' → '+(on?dir(out?.s||0):'DỪNG')
   title.className=out?.s>0?'up':out?.s<0?'down':'zero'
   const fmt=n=>n.toFixed(2)
   const history=trial[key],wave=view.get(key)?.wave,wlog=waves[key].log
   const v=view.get(key),b=v?.final,{note,info}=cards.get(f)
   const q=v&&judge.sample(key,v),match=q&&judge.predict(bank,q),mine=q&&bank.find(t=>t.key===key&&t.t===q.t)
   const {teach,charts,example}=cards.get(f)
   if(teach.open){
    sketch(charts[0],q);sketch(charts[1],match?.example)
    example.textContent=match?'Mẫu tương tự · '+dir(match.label)+' · '+new Date(match.example.at).toLocaleString('vi-VN'):''
   }
   const {body23,info23,plot23}=cards.get(f)
   body23.textContent=label(f)+' · V23 · '+(v?.q23?.text||(on?'Đợi LIVE':'DỪNG'))
   info23.textContent=v?.q23?.audit||'Chưa đủ dữ liệu'
   plot23.disabled=!v?.q23
   cards.get(f).body21.textContent=v?label(f)+' · V21 riêng · '+w21.describe(v.q21,v.single21,true):''
   cards.get(f).body20.textContent=v?label(f)+' · '+forecast.describe(v.future):''
   const {head19,body19,more19}=cards.get(f),job=history19.jobs.get(key),s19=history19.active(v?.mem,mask)
   head19.className=s19>0?'up':s19<0?'down':'zero'
   head19.textContent=c+' · '+label(f)+' · V19 · '+(!on?'DỪNG':v?dir(s19):'Đợi LIVE')
   cards.get(f).export19.disabled=!job?.report
   body19.textContent=history19.describe(job,mask)
   more19.hidden=!job?.report||!on||!job.err&&(job.ended||job.limit>=50000)
   more19.textContent=job?.err?'Thử tải lại':job?.limit===10000?'Mở rộng 25.000':'Mở rộng 50.000'
   const {title18,body18}=cards.get(f)
   title18.textContent=c+' · '+label(f)+' · V18 · '+(v?dir(v.pivot.direction):on?'Đợi LIVE':'DỪNG')
   title18.className=v?.pivot.direction>0?'up':v?.pivot.direction<0?'down':'zero'
   body18.textContent=v?finder.describe(v.pivot):''
   const {summary17}=cards.get(f)
   summary17.textContent=c+' · '+label(f)+' · '+(v?wy.describe(v.wy,v.paper,archive[key]):on?'V17 · Đợi LIVE':'V17 · DỪNG')
   summary17.className=v?.paper.s>0?'up':v?.paper.s<0?'down':'zero'
   const {tilt,audit}=cards.get(f)
   tilt.textContent=audit.textContent=''
   if(v){
    const o=v.obs,h=review.history(v.m.R),log=waits[key],seen=log.filter(t=>t.results.length>=2),miss=seen.filter(t=>Math.abs(t.results[1])>=1.5)
    tilt.textContent='V16 · '+(o.side?'Nghiêng '+dir(o.side):'Trung tính')+' · '+o.phase+'\n'+o.reason
    audit.textContent=[
     'Chỉ đối chiếu · V15 quyết định mô phỏng. Lưu tối đa 60 lần CHỜ trên trình duyệt cho từng mã và khung.',
     'Biên V190 ↑ '+fmt(o.upper)+' / ↓ '+fmt(o.lower)+' · chỉ quan sát',
     v.m.R.length+' nến đóng · so 20/50/100/200 nến. Trong 12 mẫu gần nhất theo độ giống, số lần tăng / giảm ít nhất 1 ATR',
     ...(h.stats||[]).map(t=>t.h+' nến · ↑ '+t.up+' / ↓ '+t.down),
     'Kiểm tra theo thời gian · '+h.right+'/'+h.tested+' lần đạt 1 ATR sau 5 nến khi ít nhất 7/12 mẫu cùng phía. Các mẫu có thể chồng lấn.',
     'Lần CHỜ đầu mỗi nến · '+miss.length+'/'+seen.length+' lần giá lệch ít nhất 1,5 ATR sau 5 nến. Đây là biến động, chưa tính khả năng khớp lệnh.',
     ...miss.slice(-3).reverse().map(t=>new Date(t.at).toLocaleString('vi-VN')+' · '+t.phase+' · '+t.why+' · Δ ATR sau 3/5/10/20 nến · '+t.results.join(' / '))
    ].join('\n')
   }
   const stat=judge.race([logs[key],history,wlog],now)
   const old=wave?.plan,rr=old&&judge.costs(old.s,old.entry,old.tp,old.sl).rr
   note.className=b?.s>0?'up':b?.s<0?'down':'zero'
   note.textContent=[c+' · '+label(f)+' · V15 → '+(!on?'DỪNG':dir(b?.s||0)),
    b?.hit?b.p.name+' · Đã khóa mô phỏng '+new Date(b.at).toLocaleTimeString('vi-VN')+'\nEntry '+fmt(b.entry)+' · TP '+fmt(b.tp)+' · SL '+fmt(b.sl)+' · R/R ròng '+fmt(b.net.rr):on?b?.reason||'Chờ LIVE':'',
    v?'LIVE '+fmt(v.x.c)+' · '+(signal.p?.name||live.p.shape)+' · '+v.votes.map(t=>dir(t.s)+' '+t.total).join(' / '):'',
    old&&rr<1.5?'V14 riêng · R/R ròng '+fmt(rr)+' dưới ngưỡng':'',
    match?'Mẫu anh dạy · '+dir(match.label)+' ('+match.n+'/5)':''].filter(Boolean).join('\n')
   info.textContent=[q?'Giá '+fmt(q.price)+' · '+new Date(q.at).toLocaleTimeString('vi-VN'):'Chờ LIVE',
    bank.filter(t=>t.key===key).length+' mẫu · '+(mine?'Đã dạy '+dir(mine.label):'Chưa gắn nhãn'),
    match?'Đã tìm thấy mẫu tương tự':'Chưa đủ mẫu tương đồng'].join('\n')
   waveBox.textContent=c+' · '+label(f)+' · '+(!on?'V14 · DỪNG':wave?early.describe(wave):'V14 · Chờ nến LIVE')
   panel.textContent=!on?'V13 · DỪNG':!live?'V13 · Chờ LIVE':[
    'V13 · '+dir(live.s)+' · '+live.p.shape,
    ...live.sides.map(a=>dir(a.s)+' '+a.total+'/100 · '+(a.s>0?'trên ':'dưới ')+fmt(a.trigger)+' · hủy '+fmt(a.cancel)+'\n'+a.reason),
    live.delta?'Δ V6 15s / 1p / 5p · '+live.delta.map(n=>fmt(n)+'%').join(' / '):'V6 chưa đủ dữ liệu',
    locked.hit?'Đã khóa '+dir(locked.s)+' · Entry '+fmt(locked.entry)+' · TP '+fmt(locked.tp)+' · SL '+fmt(locked.sl):''
   ].filter(Boolean).join('\n')
   body.textContent=['V15 · '+lab.report(book[key]),'V12 / V13 / V14 / Δ / đa khung',...(v?v.votes.map(t=>dir(t.s)+' '+t.parts.join(' / ')):[]),
    'Vào sớm đạt TP ròng · '+stat.count+' nhóm · V12 / V13 / V14 / hòa · '+stat.wins.join(' / '),...(live?['LONG / SHORT · Tối đa',...lab.names.map((name,j)=>name+' '+live.sides.map(v=>v.parts[j]).join(' / ')+' · '+lab.caps[j]),'CVD 20 nến · '+fmt(live.cv)]:[]),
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
 function chart35(live,sent,s,f,peers){
  if(!live&&!sent)return null
  let plan=live?.rank?.check?{...live,legend:live.legend+'\nV35 · '+live.rank.check}:live
  if(sent){
   const [,lo,hi,e,sl,t1,t2,t3,rr]=sent
   const best={e,w:(hi-lo)/2,sl,t1,t2,s,f}
   const fmt=x=>x==null?'—':String(+x.toFixed(2))
   plan={s,best,zones:[best],t3,legend:'V35 · '+label(f)+(s===1?' LONG':' SHORT')+' · Telegram V34 · Theo dõi · Mô phỏng\nEntry '+fmt(e)+' · SL '+fmt(sl)+' · R/R '+fmt(rr)+'\nTP1 '+fmt(t1)+' · TP2 '+fmt(t2)+' · TP3 '+fmt(t3)}
  }
  const z={...plan.best,f,s,passed:false}
  const groups=join28.merge([z,...peers]).filter(a=>a.members.includes(z))
  const lines=groups.map(a=>'🟨 Giao trước lọc R/R '+[...new Set(a.members.map(b=>label(b.f)))].join('+')+' · '+entry.fmt(a.lo)+' – '+entry.fmt(a.hi))
  return {...plan,groups,legend:[plan.legend,...lines].join('\n')}
 }
 function priceLabels30(g,plan,y,top,bottom,right){
  if(!plan?.best||right<130||bottom-top<28)return
  const z=plan.best,color=plan.s>0?'#60efd0':'#ff91ae'
  const tags=[['Entry',z.e,color],['SL',z.sl,'#ffa368'],['TP1',z.t1,color],['TP2',z.t2,color],['TP3',plan.t3,'#ffd568']]
   .filter(([,v])=>Number.isFinite(v)).map(([name,v,c])=>({text:name+' '+Number(v.toFixed(2)),c,line:y(v)}))
   .filter(t=>t.line>=top&&t.line<=bottom).sort((a,b)=>a.line-b.line)
  if(!tags.length)return
  const gap=Math.min(16,(bottom-top)/tags.length)
  let next=top+gap/2
  for(const t of tags){t.at=Math.max(next,t.line);next=t.at+gap}
  next=bottom-gap/2
  for(let i=tags.length-1;i>=0;i--){const t=tags[i];t.at=Math.min(t.at,next);next=t.at-gap}
  g.setLineDash([]);g.lineWidth=1;g.font='600 '+Math.min(10,gap-2)+'px system-ui'
  g.textAlign='left';g.textBaseline='middle'
  const width=Math.ceil(Math.max(...tags.map(t=>g.measureText(t.text).width)))+7
  for(const t of tags){
   g.strokeStyle=t.c;g.beginPath();g.moveTo(14+width,t.at);g.lineTo(29+width,t.line);g.stroke()
   g.fillStyle='#081624';g.fillRect(14,t.at-gap/2+0.5,width,gap-1)
   g.fillStyle=t.c;g.fillRect(14,t.at-gap/2+0.5,2,gap-1);g.fillText(t.text,19,t.at)
  }
 }
 window.paintWatch14=(g,p,y)=>{
  const key=p.active43?.slice(0,-4)+p.tf.value,item=view.get(key)
  const v29=mode===291||mode===292,v28=mode===281||mode===282,v27=mode===271||mode===272,bit27=v29?mode-290:v28?mode-280:v27?mode-270:mode-240
  const current=v29||v28||v27||mode===241||mode===242
  const visible=current&&key===overlay&&item&&running()&&Date.now()-item.x.event<=6000&&Date.now()<=item.d.k.T&&(picks[key]&bit27)
  const channel=key+':'+(bit27===1?'LONG':'SHORT')
  const plan=visible&&v29?chart35(swing.plots.get(channel),host33()?.preview35?.(channel,Date.now()),bit27===1?1:-1,p.tf.value,
   frames.filter(f=>f!==p.tf.value&&(picks[p.active43.slice(0,-4)+f]&bit27)).flatMap(f=>view.get(p.active43.slice(0,-4)+f)?.plans28?.find(q=>q.s===(bit27===1?1:-1))?.zones||[])):visible?(v28?item.plans28:v27?item.plans27:item.plans24)?.find(q=>q.s===(bit27===1?1:-1)):null
  if(plan&&!p.legend25?.isConnected){
   const bar=document.createElement('div')
   bar.style.cssText='flex:none;white-space:pre-line;font:600 11px/1.35 system-ui;padding:2px 6px;overflow-wrap:anywhere;max-width:100%;box-sizing:border-box'
   p.canvas.before(bar);p.legend25=bar
  }
  if(p.legend25){
   p.legend25.hidden=!plan
   if(plan){
    const quote=quote26(p.active43.slice(0,-4),Date.now())
    const text=(quote?'LIVE '+entry.fmt(quote.price)+' · ':'')+(v29?plan.legend:(v28?join28:v27?flow27:entry).legend(plan,p.tf.value))
    if(text!==p.legend25.textContent)p.legend25.textContent=text
    p.legend25.style.color=plan.s>0?'#6dffcd':'#ff94ab'
   }
  }
  const local21=(mode===23||mode===21||mode===121)&&key!==overlay&&overlay.startsWith(p.active43?.slice(0,-4))
  if(!item||key!==overlay&&!local21||!running()||Date.now()-item.x.event>6000||Date.now()>item.d.k.T)return
  const {x,out}=item,{a,dx,top,bottom,right}=p.geom42
  const step=item.d.k.T+1-x.t,px=t=>12+((t-Number(a[0][0]))/step+.5)*dx
  if(!a.some(r=>+r[0]===x.t))return
  g.save()
  try{
   g.beginPath();g.rect(12,top,right-12,bottom-top);g.clip()
   g.strokeStyle=out.s>0?'#56f6cd':out.s<0?'#ff8198':'#ffd375';g.lineWidth=2;g.setLineDash([])
   if(v29){
    join28.draw(g,plan,y,top,bottom,right)
    if(plan?.t3){g.strokeStyle='#ffd568';g.setLineDash([9,4]);g.beginPath();g.moveTo(12,y(plan.t3));g.lineTo(right,y(plan.t3));g.stroke()}
    priceLabels30(g,plan,y,top,bottom,right)
    return
   }
   if(v28){join28.draw(g,plan,y,top,bottom,right);return}
   if(v27){flow27.draw(g,plan,y,top,bottom,right);return}
   if(mode===241||mode===242){
    const bit=mode-240
    if(picks[key]&bit)entry.draw(g,item.plans24?.find(q=>q.s===(bit===1?1:-1)),p.tf.value,y,top,bottom,right)
    return
   }
   if(mode===23){turn.draw(g,item.q23,label(p.tf.value),y,top,bottom,right);return}
   if(mode===22){seq.draw(g,item.q22,px(item.q22?.z?.t+1),y,top,bottom,right);return}
   if(mode===21||mode===121){w21.draw(g,item,label(p.tf.value),mode===121&&!local21&&item.joint21.f===p.tf.value?item.joint21:item.single21,px,y,top,bottom,right,mode===121&&!local21&&item.joint21.f===p.tf.value);return}
   if(mode===20){forecast.draw(g,item,px,y,top,bottom,right);return}
   if(mode===19){history19.draw(g,item.mem,item.mask,px,y,top,bottom,right,$('touch19').checked);return}
   if(mode===18){finder.draw(g,item.pivot,px,y,top,right,x);return}
   if(mode===17){wy.draw(g,item.wy,item.paper,px,y,top,right,x);return}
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
   if(mode===15){
    const b=item.final
    for(const t of item.live.p.lines)line([[t.a,t.av],[t.b,t.bv],[x.t,t.v]],t.side>0?'#5ef4bb':'#ff8492')
    item.signal.p?.lines?.forEach(t=>line(t,'#efc46c',[3,3]))
    if(b.hit)for(const [n,price,col] of [['Entry',b.entry,'#96cdff'],['TP',b.tp,'#5ef4bb'],['SL',b.sl,'#ff8492']]){
     const h=y(price)
     g.strokeStyle=g.fillStyle=col;g.beginPath();g.setLineDash([4,4]);g.moveTo(12,h);g.lineTo(right,h);g.stroke()
     g.fillText(n+' '+price.toFixed(2),16,h-3)
    }
    g.fillStyle='#071626ed';g.fillRect(12,top+1,right-12,22);g.fillStyle='#fff';g.font='bold 12px system-ui'
    g.fillText('B14 V15 · '+dir(b.s)+' · '+(b.hit?b.p.name+' · R/R '+b.net.rr.toFixed(2):b.reason),16,top+16,right-20)
    return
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
 return {update,enabled,tape:t=>{tapes[t.s.slice(0,-4)]=t},show:(key,v)=>{overlay=key;mode=v},stop(){journal33.stop(Date.now());swing.reset();for(const a of coins)delete tapes[a];disconnect();update()}}
}
