export function trend14(){
 const frames=['3m','5m','15m','30m','1h','4h','1d']
 const names=['Giảm mạnh','Giảm','Giảm suy yếu','Đi ngang','Tăng suy yếu','Tăng','Tăng mạnh']
 const avg=a=>a.reduce((s,x)=>s+x,0)/a.length
 function ema(a,n){
  let x=a[0]
  return a.map(y=>x+=(y-x)*2/(n+1))
 }
 function read(raw,tf,now){
  const ms=parseInt(tf)*({m:60000,h:3600000,d:86400000}[tf.at(-1)])
  const rows=raw.filter(r=>+r[6]<now).map(r=>[0,1,2,3,4,6,7,10].map(i=>r[i]==null||r[i]===''?NaN:+r[i]))
  if(rows.length<200||now-rows.at(-1)[5]>ms||rows.some(([t,o,h,l,c,end,v,b],i)=>
   !rows[i].every(Number.isFinite)||l<=0||l>Math.min(o,c)||h<Math.max(o,c)||v<b||b<0||end!==t+ms-1||(i&&rows[i-1][0]+ms!==t)))throw Error('Nến thiếu hoặc trễ '+tf)
  const close=rows.map(r=>r[4]),[t,o,h,l,c,end,v,b]=rows.at(-1)
  const [fast,slow,e50,e200,a,z]=[9,20,50,200,12,26].map(n=>ema(close,n))
  const dif=a.map((x,i)=>x-z[i]),signal=ema(dif,9),hist=dif.map((x,i)=>x-signal[i])
  const atr=avg(rows.slice(-14).map((r,i)=>Math.max(r[2],close.at(i-15))-Math.min(r[3],close.at(i-15))))||c*1e-9
  const sign=x=>Math.abs(x)<.05*atr?0:Math.sign(x)
  const band=r=>[Math.max(...r.map(x=>x[2])),Math.min(...r.map(x=>x[3]))]
  const [hi,lo]=band(rows.slice(-11,-1)),[H,L]=band(rows.slice(-5)),[p,q]=band(rows.slice(-10,-5))
  const breakout=c>hi?1:c<lo?-1:0
  const structure=breakout||(H>p&&L>q?1:H<p&&L<q?-1:0)
  const spread=fast.at(-1)-slow.at(-1),slope=sign(slow.at(-1)-slow.at(-4))
  const base=sign(spread)+slope+sign(slow.at(-1)-e50.at(-1))+sign(e50.at(-1)-e200.at(-1))+2*structure
  const delta=r=>2*r[7]-r[6],cvd=rows.slice(-20).reduce((n,r)=>n+delta(r),0)
  const flow=r=>100*r.reduce((s,x)=>s+delta(x),0)/(r.reduce((s,x)=>s+x[6],0)||1)
  const f=flow(rows.slice(-3)),prev=flow(rows.slice(-6,-3)),rv=v/(avg(rows.slice(-21,-1).map(r=>r[6]))||v||1)
  const wick=h>l?(Math.min(c,o)-l)/(h-l):0,top=h>l?(h-Math.max(c,o))/(h-l):0
  const absorb=rv>=1.4&&(l<=lo&&c>lo&&wick>=.35&&b<v*.45?1:h>=hi&&c<hi&&top>=.35&&b>v*.55?-1:0)
  const momentum=hist.at(-1),change=momentum-hist.at(-2),acc=change-(hist.at(-2)-hist.at(-3))
  const dir=Math.abs(base)>=2?Math.sign(base):0
  const weak=dir&&(change*dir<-.005*atr&&momentum*dir<Math.abs(hist.at(-3))||dir*f< -8||dir*absorb<0)
  const strong=Math.abs(base)>=5&&dir*momentum>-.01*atr&&dir*f>5&&Math.abs(spread)>.5*atr
  const state=dir*(weak?1:strong?3:2)
  return {tf,end,c,state,structure,breakout,f,prev,rv,cvd,wick,top,absorb,buy:b,sell:v-b,spread:spread/atr,mom:momentum/atr,change:change/atr,acc:acc/atr}
 }
 function combine(rows,oi,funding,liq){
  const m=rows[2],macro=rows.slice(4).reduce((n,r)=>n+r.state,0),d=Math.sign(macro)
  const micro=rows[0].state+rows[1].state
  const turn=d&&micro*d<0&&m.change*d<0&&((m.f-m.prev)*d< -5||m.absorb===-d)
  const confirmed=turn&&m.breakout===-d&&rows[3].state*d<0
  const phase=confirmed?'Đảo chiều M15/M30':turn?'Đảo chiều sớm':micro*d<0?'Hồi ngược xu hướng':''
  const bias=turn?-d:Math.sign(m.state)||d
  const votes=[...rows.map(r=>r.state),m.f,m.cvd,m.change,m.acc,m.absorb,m.structure]
  if(oi!=null&&Math.abs(oi)>.1)votes.push(Math.sign(oi)*Math.sign(m.state))
  if(funding!=null&&Math.abs(funding)>.0005)votes.push(-funding)
  if(liq!=null)votes.push(liq)
  const active=votes.filter(Boolean)
  const score=Math.round(100*active.filter(x=>x*bias>0).length/(active.length||1))
  return {rows,m,phase,bias,score,macro,oi,funding,liq,key:m.state+'|'+phase+'|'+bias}
 }
 return {frames,names,read,combine}
}
export function mount14(make,relay){
 if(document.getElementById('vietBot14'))return
 const {frames,names,read,combine}=make()
 const root=document.createElement('details')
 root.id='vietBot14'
 root.innerHTML=`<style>
 #vietBot14{grid-column:1/-1;box-sizing:border-box;min-width:0;width:100%;padding:14px;background:#101d2c;color:#edf5ff;border:1px solid #365771;border-radius:14px;font:14px/1.55 system-ui;overflow-wrap:anywhere}
 #vietBot14 summary,#vietBot14 b{font-weight:750;color:#72e6cd;cursor:pointer}
 #vietBot14 :is(input,button,select){font:inherit;max-width:100%;box-sizing:border-box;background:#1e3348;color:white;border:1px solid #45617a;border-radius:8px;padding:9px;margin:4px 0}
 #vietBot14 button:disabled{opacity:.45}#vietBot14 [data-start]{background:#10695b}
 #vietBot14 article{padding:11px;border:1px solid #344c63;background:#141d29;border-radius:10px;margin:9px 0}
 #vietBot14 small{color:#b3c6db;font-size:13px}#vietBot14 strong{color:#ffda87}
 #vietBot14 table{width:100%;font-size:13px;color:inherit;text-align:right}#vietBot14 td:first-child{text-align:left}
 #vietBot14 label input{width:auto;vertical-align:middle}
 </style>
 <summary>BOT 14 · AI TREND RADAR · Futures</summary>
 <small>Nến đã đóng · Chạy trong tab này · Không đặt lệnh</small><br>
 <select aria-label="Nhóm mã"><option>BTC + ETH</option><option>Top 10 khối lượng</option><option>Top 50 khối lượng</option><option>Tất cả USDT vĩnh cửu</option><option>Tự chọn</option></select>
 <input type="text" aria-label="Danh sách mã" placeholder="BTC, ETH, SOL" hidden>
 <button data-start>Quét</button> <button data-stop disabled>Dừng</button><br>
 <label><input type="checkbox"> Telegram B14 · dùng Relay chính</label>
 <div data-msg role="status">Chưa quét</div><div data-tg></div>
 <div data-board></div>
 <details><summary>Lịch sử chuyển trạng thái M15</summary><div data-log></div></details>
 <details><summary>Cách đọc và giới hạn</summary>
 Điểm đồng thuận tính theo tỷ lệ yếu tố cùng chiều trong nhóm đang có dữ liệu. V1 dùng quy tắc, chưa hiệu chỉnh thành xác suất thắng. Xu hướng dựa trên cấu trúc giá, EMA 9/20/50/200, MACD 12/26/9 và dòng tiền.
 Δ là chênh lệch mua bán chủ động theo giá trị USDT của 3 nến so với 3 nến trước. CVD20 cộng dồn 20 nến. Hấp thụ là ước tính từ râu nến, khối lượng và Δ. OI so với lần quét trước. Thanh lý là mẫu ghi nhận trong 5 phút, dấu dương là mua. Dấu — là thiếu dữ liệu.
 Quét lần lượt, nhóm lớn cập nhật chậm. Telegram chỉ báo khi trạng thái M15 hoặc pha đa khung thay đổi sau lần đầu. Lưu tối đa 500 thay đổi trên trình duyệt, chấm hướng theo giá đóng M15 tiếp theo, chưa trừ phí.</details>`
 const $=s=>root.querySelector(s),group=$('select'),custom=$('[type=text]'),start=$('[data-start]'),stop=$('[data-stop]'),msg=$('[data-msg]'),tg=$('[type=checkbox]'),board=$('[data-board]')
 function mount(){if(!root.isConnected)document.getElementById('vietBot13')?.after(root)}
 mount();setInterval(mount,3000)
 group.onchange=()=>custom.hidden=group.selectedIndex!==4
 const data=new Map(),interest=new Map(),cache=new Map(),events=[],storage='viet14.trend.v1'
 let history=[],run,ws,selected=''
 const valid=s=>typeof s==='string'&&/^[A-Z0-9_]{1,32}USDT$/.test(s)
 try{history=JSON.parse(localStorage.getItem(storage)||'[]').filter(x=>valid(x?.s)&&Number.isFinite(x.t)).slice(0,500)}catch{}
 const fmt=x=>x==null?'—':Number(x).toFixed(1),money=x=>x==null?'—':Math.round(x).toLocaleString('en-US'),time=t=>new Date(t).toLocaleString('vi-VN')
 const label=r=>names[r.state+3],dot=x=>x>0?'🟢':x<0?'🔴':'⚪'
 function log(){
  const done=history.filter(x=>x.hit!=null)
  $('[data-log]').innerText='Đúng hướng '+done.filter(x=>x.hit).length+'/'+done.length+'\n'+history.map(x=>time(x.t)+' '+x.s+' '+x.title+' · '+(x.hit==null?'—':x.hit?'Đúng':'Sai')).join('\n')
 }
 log()
 function draw(){
  const all=[...data.values()],top=(title,list)=>'<article><strong>'+title+'</strong><br>'+(list.slice(0,6).map(x=>'<button data-s="'+x.s+'">'+x.s.slice(0,-4)+' '+x.score+'</button>').join(' ')||'—')+'</article>'
  const order=(a,b)=>b.score-a.score
  const x=data.get(selected)||all[0]
  if(!x){board.replaceChildren();return}
  const m=x.m
  board.innerHTML=top('M15 · Tăng',all.filter(a=>a.m.state>=2).sort((a,b)=>b.m.state-a.m.state||order(a,b)))+
   top('M15 · Giảm',all.filter(a=>a.m.state<=-2).sort((a,b)=>a.m.state-b.m.state||order(a,b)))+
   top('Theo dõi đảo chiều',all.filter(a=>a.phase.startsWith('Đảo')).sort(order))+
   '<select aria-label="Xem mã">'+all.map(a=>'<option '+(a===x?'selected':'')+'>'+a.s+'</option>').join('')+'</select>'+
   `<article><strong>${x.s} · ${m.c} · M15</strong><br>${dot(m.state)} ${label(m)} · ${x.phase||'Khung lớn '+(x.macro>0?'tăng':x.macro<0?'giảm':'trung tính')}<br>
   Đồng thuận ${dot(x.bias)} ${x.score}/100 · <small>${time(m.end+1)}</small>
   <table><thead><tr><th>Khung</th><th>Xu hướng</th><th>Δ %</th><th>RVOL</th></tr></thead><tbody>${x.rows.map(r=>'<tr><td>'+r.tf+'</td><td>'+dot(r.state)+' '+label(r)+'</td><td>'+fmt(r.f)+'</td><td>'+fmt(r.rv)+'</td></tr>').join('')}</tbody></table>
   <b>Dòng tiền M15 · ${fmt(m.prev)}% → ${fmt(m.f)}%</b><br>
   Mua ${money(m.buy)} · Bán ${money(m.sell)} USDT<br>CVD20 ${money(m.cvd)} · RVOL ${fmt(m.rv)}×<br>
   Râu dưới ${fmt(100*m.wick)}% · trên ${fmt(100*m.top)}% · ${m.absorb?'Có dấu hiệu hấp thụ '+(m.absorb>0?'bán':'mua'):'Chưa rõ hấp thụ'}<br>
   <small>EMA 9–20 ${m.spread.toFixed(2)} ATR · MACD Hist ${m.mom.toFixed(2)} ATR · ${m.breakout?'Phá '+(m.breakout>0?'đỉnh':'đáy'):'Trong biên'}<br>Δ OI ${fmt(x.oi)}% · Funding ${x.funding==null?'—':(100*x.funding).toFixed(4)+'%'} · Thanh lý ròng ${money(x.liq)} USDT</small></article>`
 }
 board.onclick=e=>{if(e.target.dataset.s){selected=e.target.dataset.s;draw()}}
 board.onchange=e=>{selected=e.target.value;draw()}
 function halt(){
  run?.abort();run=null;ws?.close();ws=null
  group.disabled=custom.disabled=start.disabled=false;stop.disabled=true
  msg.textContent='Đã dừng · Dữ liệu lần quét cuối'
 }
 stop.onclick=halt;window.addEventListener('pagehide',halt)
 start.onclick=async()=>{
  if(run)return
  run=new AbortController()
  const {signal}=run
  start.disabled=group.disabled=custom.disabled=true;stop.disabled=false
  data.clear();interest.clear();cache.clear();events.length=0;draw()
  $('[data-tg]').textContent=''
  const wait=n=>new Promise(resolve=>setTimeout(resolve,n))
  async function get(path){
   await wait(230);signal.throwIfAborted()
   const r=await fetch('https://fapi.binance.com/fapi/v1/'+path,{signal:AbortSignal.any([signal,AbortSignal.timeout(12000)]),credentials:'omit',cache:'no-store'})
   if(!r.ok)throw Error('Binance HTTP '+r.status)
   return r.json()
  }
  async function optional(path){
   try{return await get(path)}catch(e){if(signal.aborted||/HTTP (418|429)/.test(e.message))throw e;return null}
  }
  function socket(){
   if(signal.aborted)return
   try{
    const w=ws=new WebSocket('wss://fstream.binance.com/market/ws/!forceOrder@arr')
    w.onclose=()=>{if(!signal.aborted)setTimeout(socket,15000)}
    w.onmessage=e=>{if(signal.aborted)return
     try{const {s,S,z,ap,T}=JSON.parse(e.data).o
      if(valid(s)&&z>0&&ap>0&&T>Date.now()-300000)events.push({s,t:+T,n:z*ap*(S==='BUY'?1:-1)})
      while(events.length>5000||events[0]?.t<Date.now()-300000)events.shift()
     }catch{}
    }
   }catch{}
  }
  try{
   msg.textContent='Đang lấy danh sách Futures…'
   const info=await get('exchangeInfo')
   let symbols=info.symbols.filter(x=>x.status==='TRADING'&&x.contractType==='PERPETUAL'&&x.quoteAsset==='USDT'&&valid(x.symbol)).map(x=>x.symbol)
   const i=group.selectedIndex
   if(i===0||i===4){
    const wanted=i===0?['BTCUSDT','ETHUSDT']:custom.value.toUpperCase().split(/[,\s]+/).filter(Boolean).map(s=>s.endsWith('USDT')?s:s+'USDT')
    symbols=[...new Set(wanted)].filter(s=>symbols.includes(s))
   }else if(i<3)symbols=(await get('ticker/24hr')).filter(x=>symbols.includes(x.symbol)).sort((a,b)=>b.quoteVolume-a.quoteVolume).slice(0,i===1?10:50).map(x=>x.symbol)
   if(!symbols.length)throw Error('Không tìm thấy mã phù hợp')
   signal.throwIfAborted();socket()
   let round=0
   while(!signal.aborted){
    const begin=Date.now(),fund=new Map((await optional('premiumIndex')||[]).filter(x=>x.lastFundingRate!==''&&Number.isFinite(parseFloat(x.lastFundingRate))).map(x=>[x.symbol,+x.lastFundingRate]))
    let count=0,err=''
    round++
    for(const s of symbols){
     signal.throwIfAborted()
     msg.textContent='Vòng '+round+' · '+(++count)+'/'+symbols.length+' · '+s+' '+err
     try{
      const rows=[],now=Date.now()
      for(const tf of frames){
       const key=s+'|'+tf
       let r=cache.get(key)
       if(!r||now>=r.end+1+parseInt(tf)*({m:60000,h:3600000,d:86400000}[tf.at(-1)])){
        const raw=await get('klines?symbol='+s+'&interval='+tf+'&limit=499')
        signal.throwIfAborted()
        r=read(raw,tf,now);cache.set(key,r)
       }
       rows.push(r)
      }
      const oi=+(await optional('openInterest?symbol='+s))?.openInterest
      signal.throwIfAborted()
      const last=interest.get(s),delta=oi>0&&last?100*(oi/last-1):null
      if(oi>0)interest.set(s,oi)
      const samples=events.filter(e=>e.s===s&&e.t>Date.now()-300000)
      const x={s,...combine(rows,delta,fund.get(s),samples.length?samples.reduce((a,e)=>a+e.n,0):null)}
      const before=data.get(s),m=x.m
      data.set(s,x)
      let dirty=false
      for(const item of history)if(item.s===s&&item.hit==null&&item.bias&&item.t+900000===m.end+1){
       item.hit=(m.c-item.c)*item.bias>0;dirty=true
      }
      const changed=before&&before.key!==x.key&&before.m.end<m.end&&m.end-before.m.end===900000
      if(changed&&!history.some(a=>a.s===s&&a.t===m.end+1)){
       const title=dot(x.bias)+' '+label(m)+' '+x.phase
       history.unshift({s,title,t:m.end+1,c:m.c,bias:x.bias});history.length=Math.min(history.length,500);dirty=true
       if(tg.checked){
        try{
         if(!document.getElementById('vr234tg')?.checked)throw Error('Telegram chính đang tắt')
         await relay('/alert',{id:'trend14:'+s+':15m:'+m.end,text:dot(x.bias)+' '+s.slice(0,-4)+' m15 '+label(m)+' '+x.phase+' · Δ '+fmt(m.prev)+'→'+fmt(m.f)+'% · '+x.score+'/100 · B14'})
         if(!signal.aborted)$('[data-tg]').textContent='Đã gửi '+s
        }catch(e){if(!signal.aborted)$('[data-tg]').textContent='Chưa xác nhận gửi '+s+' · '+e.message}
       }
      }
      signal.throwIfAborted()
      if(dirty){try{localStorage.setItem(storage,JSON.stringify(history))}catch{err='Không lưu được lịch sử'}log()}
     }catch(e){
      if(signal.aborted||/HTTP (418|429)/.test(e.message))throw e
      data.delete(s);err='Bỏ qua '+s+' · '+e.message
     }
     draw()
    }
    msg.textContent='Vòng '+round+' · '+data.size+'/'+symbols.length+' mã · '+time(Date.now())+' '+err
    await wait(Math.max(5000,60000-(Date.now()-begin)))
   }
  }catch(e){if(!signal.aborted){halt();msg.textContent='Dừng · '+e.message}}
 }
}
export function install14(html){
 const marker='async function relayRequest(path,data){'
 if(html.split(marker).length!==2)throw Error('BOT14 relay scope')
 const code='queueMicrotask(()=>('+mount14.toString()+')('+trend14.toString()+',relayRequest));\n'
 return html.replace(marker,()=>code+marker)
}
