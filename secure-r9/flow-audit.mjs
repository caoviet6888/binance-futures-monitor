export function flowEngine(){
 const finite=Number.isFinite,clip=x=>Math.max(-1,Math.min(1,x))
 function read(b){
  if(!Array.isArray(b)||[0,1,2,3,4,6,7,10].some(i=>b[i]==null||b[i]===''||!finite(+b[i])))return null
  const [t,o,h,l,c,,end,q,,,buy]=b.map(Number)
  if(!(l>0&&h>=Math.max(o,c)&&l<=Math.min(o,c)&&end>t&&q>0&&buy>=0&&buy<=q))return null
  return {t,o,h,l,c,end,q,buy,sell:q-buy,d:2*buy-q}
 }
 function analyze(bars,snap,now){
  const current=read(snap?.bar)
  const live=!!(current&&!snap.closed&&current.t<=now&&current.end>=now&&now-snap.at<=5000&&now-snap.at>=-1000)
  const closed=bars.slice(-24).map(read).filter(b=>b&&b.end<=now)
  const b=live?current:closed.at(-1)
  if(!b)return null
  const a=closed.filter(x=>x.t<b.t).slice(-20)
  if(a.length<6||now-b.end>b.end-b.t+1||a.some((x,i)=>x.end+1!==(a[i+1]||b).t))return null
  const sum=(arr,k)=>arr.reduce((s,v)=>s+v[k],0)
  const last=a.slice(-3),before=a.slice(-6,-3)
  const cvd=sum(last,'d'),prior=sum(before,'d'),slope=cvd/sum(last,'q')-prior/sum(before,'q')
  const range=b.h-b.l,lower=range?(Math.min(b.o,b.c)-b.l)/range:0,upper=range?(b.h-Math.max(b.o,b.c))/range:0
  const down=lower>=.35&&b.c>=b.l+.6*range,up=upper>=.35&&b.c<=b.h-.6*range
  const rv=last.at(-1).q/(sum(a.slice(0,-1),'q')/(a.length-1))
  return {...b,live,cvd,prior,slope,lower,upper,down,up,rv,delta:b.d/b.q}
 }
 function assess(b,z,f={},side){
  if(!b)return {decision:'THIẾU',score:null}
  const long=side===1,pressure=z&&(long?z.bs:z.tb),opposite=z&&(long?z.bb:z.ts)
  const wick=long?b.down:b.up
  const excess=z&&pressure>opposite&&wick?pressure-opposite:null
  const tape=z?(z.buy-z.sell)/(z.buy+z.sell):null
  const absorption=excess?excess/pressure:0
  const factors=[
   [25,side*(.55*clip(b.cvd/b.q)+.45*clip(b.slope*4))],
   [20,z?side*clip((b.delta+tape)*2):null],
   [15,finite(f.oi)?side*Math.sign(b.c-b.o)*clip(f.oi*2):null],
   [15,finite(f.book)?side*clip(f.book/50):null],
   [10,side*Math.sign(b.d)*clip(b.rv/2)],
   [10,z?absorption:null],
   [5,finite(f.funding)?-side*clip(f.funding/.05):null]]
  let score=0,coverage=0
  for(const [w,v] of factors)if(finite(v)){coverage+=w;score+=w*(1+clip(v))/2}
  score=Math.round(score)
  const decision=!b.live||!z||coverage<80?'THIẾU':score>=80?'ĐẠT':score>=65?'CHỜ':'LOẠI'
  return {score,coverage,decision,excess,absorption,tape}
 }
 function alert(id){
  const [prefix,type,sym,tf,s]=id.split(':')
  const pair=({macd:['02','dual-h3-v3'],ema:['03','dual-h3-v3'],smartmacd:['04','macd-wide04-v2'],smartema:['05','ema-wide05-v1'],boll:['06','early182','entry-reference182']})[type]
  if(!Array.isArray(pair)||!pair.slice(1).includes(prefix)||!valid(sym,tf)||!['1','-1'].includes(s))return null
  return {id,bot:pair[0],sym,tf,side:+s}
 }
 function valid(sym,tf){return /^[A-Z0-9_]{2,35}USDT$/.test(sym)&&/^\d+[mhdwM]$/.test(tf)}
 return {analyze,assess,alert,valid}
}

export function flowPanel(engine,src){
 const {analyze,assess,alert,valid}=engine()
 const root=document.createElement('details'),key='viet.flow.audit.v1'
 root.id='vietFlowAudit'
 root.innerHTML=`<style>
 #vietFlowAudit{grid-column:1/-1;min-width:0;color:#e4effc;background:#102134;padding:11px;border:1px solid #395670;border-radius:12px;font:13px/1.6 system-ui;overflow-wrap:anywhere}
 #vietFlowAudit summary{color:#73e8d1;font-weight:bold;cursor:pointer}
 #vietFlowAudit small{color:#b5c9dc;display:block;font-size:12px}
 #vietFlowAudit input,#vietFlowAudit select,#vietFlowAudit button{background:#1b334b;color:white;border:1px solid #44637e;border-radius:7px;padding:7px;margin:3px;max-width:95%}
 #vietFlowAudit section{border-top:1px solid #365169;padding:7px 0}
 #vietFlowAudit [data-list]{max-height:245px;overflow:auto}
 #vietFlowAudit [data-list] button{display:block;width:98%;text-align:left}
 #vietFlowAudit .pos{color:#60e7b2}#vietFlowAudit .neg{color:#ff969d}
 </style><summary>Dòng tiền · BOT 02–06 · Chạy thử</summary>
 <small>Quan sát song song · Không chặn Telegram · Đơn vị USDT</small>
 <input type="search" aria-label="Mã dòng tiền" placeholder="Tìm BTC, ETH…" style="width:115px">
 <select aria-label="Chiều dòng tiền"><option value="">Tất cả</option><option value="+">Dương</option><option value="-">Âm</option></select>
 <small data-count></small><div data-list></div><div data-focus></div>
 <section><b>Đối chiếu tín hiệu sau 15 phút</b><div data-report></div><button type="button" data-csv>CSV dòng tiền</button></section>
 <details><summary>Cách đọc số liệu</summary><small>
 Dấu dòng tiền là mua chủ động trừ bán chủ động theo giá trị khớp. CVD3 cộng chênh lệch 3 nến đã đóng. Xu hướng so tỷ lệ chênh lệch của 3 nến đó với 3 nến trước, ngưỡng 3 điểm %. Mã có thể âm nhưng lực bán đang giảm.
 <br>Vùng đáy và đỉnh chiếm 20% biên nến mỗi bên. Rút chân hoặc râu trên cần bóng ≥35% biên nến và giá hồi ≥60% từ cực trị. Chỉ báo hấp thụ là chênh lệch khớp chủ động bất lợi trong vùng khi đã có râu xác nhận. Không xác định được lượng lệnh ẩn thực tế.
 <br>Điểm thử nghiệm gồm CVD 25, delta 20, OI 15, dòng lệnh sổ 15, khối lượng 10, hấp thụ 10, funding 5. Thiếu nến LIVE, giao dịch theo giá hoặc độ phủ dưới 80% thì chờ dữ liệu. Đạt ≥80, chờ ≥65, còn lại loại. Điểm không phải xác suất thắng.
 <br>Ghi tối đa 500 tín hiệu khi bot gọi gửi, kể cả khi Telegram chưa xác nhận. So giá lúc báo với giá đầu tiên có được trong 30 giây sau 15 phút, trừ giả định 0,14%. Chỉ đo khi trang chạy và có giá mới.</small></details>`
 const q=s=>root.querySelector(s),fmt=x=>Number.isFinite(x)?x.toLocaleString('en-US',{maximumFractionDigits:2}):'—'
 const price=x=>Number(x.toPrecision(8)),pct=x=>fmt(100*x)+'%',signed=x=>(x>0?'+':'')+fmt(x)
 const trend=b=>b.slope>.03?'↑ Tăng':b.slope<-.03?'↓ Giảm':'→ Ngang'
 const color=x=>x>0?'pos':x<0?'neg':''
 let focus='',log=[],storage=true,visible=[],watch=''
 try{const v=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(v))log=v.filter(x=>x&&alert(x.id)&&Number.isFinite(x.at)).slice(-500)}catch{storage=false}
 function save(){log=log.slice(-500);try{localStorage.setItem(key,JSON.stringify(log));storage=true}catch{storage=false}}
 function inspect(sym,tf,item,now){
  if(!item?.closed252)return null
  const b=analyze(item.closed252,src.snap(sym+' '+tf),now)
  if(!b)return null
  const hub=window.vietLiveFootprintR150
  const z=b.live?hub?.zones?.(sym,b.t,b.end,b.l,b.h,now):null
  let f={}
  try{f=src.flow(sym,now)||{}}catch{}
  return {b,z,f,long:assess(b,z,f,1),short:assess(b,z,f,-1)}
 }
 function record(id){
  const a=alert(id)
  if(!a||log.some(x=>x.id===id))return
  const at=Date.now(),info=inspect(a.sym,a.tf,src.get(a.sym+' '+a.tf),at)
  const b=info?.b,z=info?.z,v=a.side===1?info?.long:info?.short
  const quote=src.quote(a.sym),entry=quote?.at>=at-5000&&quote.at<=at+1000?quote.p:b?.live?b.c:null
  log.push({...a,at,entry,decision:v?.decision||'THIẾU',score:v?.score,coverage:v?.coverage,delta:b?.d,cvd:b?.cvd,slope:b?.slope,
   lower:b?.lower,upper:b?.upper,wick:b?.down,top:b?.up,buy:b?.buy,sell:b?.sell,live:b?.live,
   zoneSeconds:z?.span/1000,lowSell:z?.bs,lowBuy:z?.bb,highBuy:z?.tb,highSell:z?.ts,proxy:v?.excess,oi:info?.f.oi,book:info?.f.book,funding:info?.f.funding})
  save()
 }
 function settle(){
  let dirty=false
  const now=Date.now()
  for(const a of log){
   if(a.net!=null||a.missing||now<a.at+900000)continue
   const quote=src.quote(a.sym)
   if(!a.entry||now>a.at+930000){a.missing=true;dirty=true}
   else if(quote?.at>=a.at+900000&&quote.at<=now&&now-quote.at<=5000&&quote.p>0){
    a.net=a.side*(quote.p/a.entry-1)-.0014;a.exit=quote.p;dirty=true
   }
  }
  if(dirty)save()
 }
 function report(){
  const done=log.filter(x=>Number.isFinite(x.net))
  const cells=['ĐẠT','CHỜ','LOẠI','THIẾU'].map(k=>{
   const a=done.filter(x=>x.decision===k)
   return k+' · '+a.filter(x=>x.net>0).length+'/'+a.length+' có lãi'
  })
  q('[data-report]').textContent=cells.join(' | ')+' · Chờ '+log.filter(x=>x.net==null&&!x.missing).length+' · Mất mẫu '+log.filter(x=>x.missing).length+(storage?'':' · Không lưu được')
  q('[data-csv]').disabled=!log.length
 }
 function draw(){
  if(!root.open||document.hidden)return
  report()
  const now=Date.now(),search=q('input').value.trim().toUpperCase(),filter=q('select').value
  const rows=[]
  if(src.active())for(const [k,item] of src.items()){
   const [sym,tf]=k.split(' ')
   if(!item?.selected252||!valid(sym,tf)||!sym.includes(search))continue
   const b=analyze(item.closed252||[],src.snap(k),now)
   if(!b||filter==='+'&&b.d<=0||filter==='-'&&b.d>=0)continue
   rows.push({k,item,sym,tf,b})
  }
  rows.sort((a,b)=>Number(b.b.live)-Number(a.b.live)||Math.abs(b.b.d)-Math.abs(a.b.d))
  const picked=rows.find(x=>x.k===focus)||rows.find(x=>x.sym==='BTCUSDT'&&x.tf==='15m')||rows.find(x=>x.sym==='BTCUSDT')||rows[0]
  visible=rows.slice(0,60)
  q('[data-count]').textContent=!src.active()?'Bật quét BOT 02–06 để xem dữ liệu':rows.length?'Hiện '+visible.length+'/'+rows.length+' · Chọn mã để xem chi tiết':'Chờ nến hợp lệ hoặc đổi bộ lọc'
  const list=q('[data-list]'),scroll=list.scrollTop
  list.innerHTML=visible.map(({sym,tf,b},i)=>'<button type="button" data-i="'+i+'">'+sym.slice(0,-4)+' '+tf+' · <b class="'+color(b.d)+'">'+signed(b.d)+'</b> · '+trend(b)+' · '+(b.live?'LIVE':'Đóng')+'</button>').join('')
  list.scrollTop=scroll
  const pane=q('[data-focus]'),hub=window.vietLiveFootprintR150
  if(!picked){pane.textContent='';release();return}
  const {k,sym,tf}=picked
  focus=k
  if(sym!==watch){release();watch=sym}
  const ok=hub?.watch(sym,'FLOW_AUDIT',30000)
  const {b,z,f,long,short}=inspect(sym,tf,picked.item,now)
  const decision=v=>v.decision+(v.decision==='THIẾU'?'':' '+v.score)
  const proxy=v=>v.excess?' ≈ '+fmt(v.excess)+' ('+pct(v.absorption)+')':' chưa xác nhận'
  pane.innerHTML='<section><b>'+sym+' · '+tf+' · '+(b.live?'LIVE · Có thể đổi':'Nến đã đóng')+'</b><small>'+new Date(b.t).toLocaleString('vi-VN')+' · Giá '+price(b.c)+'</small>'+
   'Vol '+fmt(b.q)+' · <span class="pos">Mua '+fmt(b.buy)+'</span> · <span class="neg">Bán '+fmt(b.sell)+'</span><br>'+
   'Δ <b class="'+color(b.d)+'">'+signed(b.d)+' ('+pct(b.delta)+')</b> · '+trend(b)+'<br>CVD3 '+signed(b.cvd)+' · Trước '+signed(b.prior)+
   '<br>Rút chân '+(b.down?'CÓ':'KHÔNG')+' · Bóng dưới '+pct(b.lower)+'<br>Rút đầu '+(b.up?'CÓ':'KHÔNG')+' · Bóng trên '+pct(b.upper)+'</section>'+
   (z?'<section><b>Khớp theo giá · '+fmt(z.span/1000)+' giây gần nhất</b><br>Đáy '+price(b.l)+' – '+price(z.bottom)+
    '<br>Bán '+fmt(z.bs)+' · Mua '+fmt(z.bb)+'<br>Hấp thụ bán ước tính'+proxy(long)+
    '<br>Đỉnh '+price(z.top)+' – '+price(b.h)+'<br>Mua '+fmt(z.tb)+' · Bán '+fmt(z.ts)+'<br>Hấp thụ mua ước tính'+proxy(short)+
    '<small>Lực bán hai nửa kỳ '+fmt(z.early)+' → '+fmt(z.late)+' · Mua '+fmt(z.eb)+' → '+fmt(z.lb)+'</small></section>':
    '<small>'+(ok?'Đang chờ đủ giao dịch LIVE trong nến, tối đa 60 giây':'Chưa có kênh giao dịch theo giá')+' · Chưa ước tính hấp thụ</small>')+
   '<section>🟢 LONG '+decision(long)+' · 🔴 SHORT '+decision(short)+'<small>Độ phủ '+long.coverage+'% · OI Δ '+fmt(f.oi)+'% · OFI '+fmt(f.book)+'% · Funding '+fmt(f.funding)+'%</small></section>'
 }
 function release(){if(watch)window.vietLiveFootprintR150?.release('FLOW_AUDIT');watch=''}
 function refresh(){try{draw()}catch{q('[data-focus]').textContent='Chờ dữ liệu dòng tiền'}}
 root.ontoggle=()=>root.open?refresh():release()
 q('input').oninput=q('select').onchange=refresh
 q('[data-list]').onclick=e=>{const row=visible[e.target.closest('button')?.dataset.i];if(row){focus=row.k;refresh()}}
 q('[data-csv]').onclick=()=>{
  const keys=['bot','sym','tf','side','at','entry','decision','score','coverage','live','buy','sell','delta','cvd','slope','wick','top','lower','upper','zoneSeconds','lowSell','lowBuy','highBuy','highSell','proxy','oi','book','funding','exit','net','missing']
  const data=[keys.join(','),...log.map(x=>keys.map(k=>String(x[k]??'').replace(/[^\p{L}0-9.\-]/gu,'')).join(','))].join('\n')
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'text/csv;charset=utf-8'}));a.download='flow-02-06.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
 const mount=()=>{if(!root.isConnected)document.querySelector('#vr249controls .vr249grid')?.after(root)}
 mount()
 function warm(){
  const hub=window.vietLiveFootprintR150
  if(!hub||!src.active()||document.hidden)return
  const symbols=new Set()
  for(const [k,item] of src.items()){
   if(!item?.selected252)continue
   const sym=k.split(' ')[0]
   if(sym==='BTCUSDT'||sym==='ETHUSDT')symbols.add(sym)
   if(symbols.size===2)break
  }
  for(const sym of symbols)if(hub.status().length<12)hub.watch(sym,'FLOW_BASE',30000)
 }
 setInterval(()=>{mount();if(src.active())settle();refresh()},3000)
 setInterval(()=>{try{warm()}catch{}},12000)
 window.addEventListener('pagehide',release)
 return record
}

export function installFlowAudit(html){
 const source='coreBridgeR179.snap=key=>emaLive265b.get(key)||null;'
 const relay='async function sendRelay(id,text){'
 if(html.split(source).length!==2||html.split(relay).length!==2)throw Error('Flow audit hook changed')
 const code=`
 var observeMoney206;
 try{observeMoney206=(${flowPanel.toString()})(${flowEngine.toString()},{
  active:()=>active,items:()=>cache.entries(),get:k=>cache.get(k),snap:k=>coreBridgeR179.snap(k),
  quote:s=>{const a=quotes.get(s),b=klineQuotesR178.get(s);return (a?.at||0)>(b?.at||0)?a:b},
  flow:(s,t)=>moneySnapshotR168(s,t,null)
 })}catch(e){console.warn('Flow audit',e)}
 `
 return html.replace(source,()=>source+code).replace(relay,()=>relay+'try{observeMoney206?.(id)}catch{}')
}
