import {arena13,viewArena13} from './bot13-v4.mjs'
import {experiment13,view13} from './bot13-v3.mjs'
export function engine13(){
 const step=300000, periods=[1,3,6,12], coins=['BTC','ETH'], cost=.0014
 function parse(rows,end){
  if(!Array.isArray(rows)||!rows.length)throw Error('Thiếu nến')
  return rows.map((r,i)=>{
   const [t,o,h,l,c,v,ct,,,buy]=r.map(x=>x==null||x===''?NaN:Number(x))
   if(![t,o,h,l,c,v,buy].every(Number.isFinite)||t!==end-(rows.length-i)*step||ct!==t+step-1||
      l<=0||l>Math.min(o,c)||h<Math.max(o,c)||buy<0||buy>v)throw Error('Nến lỗi, trễ hoặc gián đoạn')
   return {t,o,h,l,c,v,buy}
  })
 }
 function features(rows){
  let fast=rows[0].c,slow=fast,a=fast,b=a,sig=0,gain=0,loss=0,atr=0
  return rows.map(({c,h,l,v,buy},i)=>{
   const prev=rows[i-1]?.c||c,d=c-prev
   fast+=(c-fast)*.2;slow+=(c-slow)*2/21;a+=(c-a)*2/13;b+=(c-b)*2/27
   sig+=(a-b-sig)*.2
   gain+=(Math.max(0,d)-gain)/14;loss+=(Math.max(0,-d)-loss)/14
   atr+=(Math.max(h-l,Math.abs(h-prev),Math.abs(l-prev))-atr)/14
   const tail=rows.slice(Math.max(0,i-19),i+1),mean=f=>tail.reduce((s,r)=>s+f(r),0)/tail.length
   const mid=mean(r=>r.c),sd=Math.sqrt(mean(r=>(r.c-mid)**2)),vol=mean(r=>r.v),rv=v/(vol||1)
   const delta=2*buy-v,cvd=mean(r=>2*r.buy-r.v)*tail.length,unit=atr||c
   const x=[1,Math.tanh((fast-slow)/unit),Math.tanh((a-b-sig)/unit),(gain-loss)/(gain+loss||1),
    Math.tanh((c-mid)/(2*sd||1)),Math.tanh(rv-1),delta/(v||1),cvd/(vol*tail.length||1),Math.tanh(d/unit)]
   return {x,rv,cvd,atr,ema9:fast,ema20:slow,dif:a-b,mid,sd,emaGap:fast-slow,hist:a-b-sig}
  })
 }
 // Advance each higher timeframe only on its UTC closing boundary.
 function frames(rows,f){
  const states=[3,6,12,48].map(k=>({k,n:0,dir:0}))
  let pe=0,pm=0,prevE=0,prevM=0
  for(let i=0;i<rows.length;i++){
   const {t,c}=rows[i],u=f[i],e=u.emaGap,m=u.hist
   for(const s of states){
    if(t/step%s.k===0)s.started=true
    if(!s.started||(t/step+1)%s.k)continue
    s.fast=(s.fast??c)*.8+c*.2
    s.slow=(s.slow??c)*19/21+c*2/21
    if(++s.n>=20)s.dir=Math.abs(s.fast-s.slow)<c*.0005?0:Math.sign(s.fast-s.slow)
   }
   if(e*prevE<=0)pe=0
   if(m*prevM<=0)pm=0
   const unit=u.atr||c
   pe=Math.max(pe,Math.abs(e)/unit);pm=Math.max(pm,Math.abs(m)/unit)
   const dirs=[Math.sign(e),...states.map(s=>s.dir)],sum=dirs.reduce((a,b)=>a+b,0)
   const regime=Math.abs(sum)>=3?Math.sign(sum):0
   const turn=e*m>0&&e*prevE>0&&m*prevM>0&&Math.abs(e)<Math.abs(prevE)&&Math.abs(m)<Math.abs(prevM)
   const wide=pe>=.65&&pm>=.12
   Object.assign(u,{dirs,regime,pe,pm,wide,turn:turn?-Math.sign(e):0,ready:states.every(s=>s.n>=20)})
   u.x.push(...dirs.slice(1).map(v=>v*.35),u.turn*.5)
   prevE=e;prevM=m
  }
 }
 // Learn the realized after-cost return of earlier directional forecasts in the same regime.
 function evaluate(rows,f,p){
  const memory=new Map()
  for(let i=240;i<rows.length;i++){
   const side=p[i]>.5?1:-1,u=f[i],id=side+'|'+u.regime
   if(i>240&&f[i-1].ready){
    const old=f[i-1],bucket=memory.get(old.id)
    const net=old.side*(rows[i].c/rows[i].o-1)-cost
    bucket.n++;bucket.sum+=net;bucket.wins+=+(net>0)
   }
   if(!memory.has(id))memory.set(id,{n:0,sum:0,wins:0})
   const {n,sum,wins}=memory.get(id)
   Object.assign(u,{id,side,n,wins,edge:sum/(n||1)})
  }
 }
 function decide(u,p){
  if(!u.ready)return 'Chờ đủ H4'
  if(u.rv<.25||u.rv>5||!(u.atr>0))return 'Thanh khoản bất thường'
  if(!u.wide)return 'Vòng EMA hoặc MACD hẹp'
  if(!u.turn)return 'Chưa cùng vòng lại'
  if(u.turn!==u.side||u.side*(p-.5)<.08)return 'Xác suất chưa đủ'
  if(u.regime===-u.side&&u.dirs.slice(1).every(v=>v===-u.side))return 'Ngược cả 4 khung lớn'
  if(u.n<30)return 'Chưa đủ 30 mẫu'
  if(u.edge<=0)return 'Lợi thế sau phí ≤ 0'
  return ''
 }
 function flow(log,coin,base,b,oi,rate,cvd,end){
  const past=log.filter(x=>x.coin===coin&&x.k===1&&!x.late&&x.now<end&&x.flow&&Number.isFinite(x.y))
  const w=[0,0,0,0]
  for(const x of past){
   const q=adjust(x.base,x.flow)
   x.flow.forEach((v,j)=>w[j]=.997*w[j]+.04*(x.y-q)*v)
  }
  function adjust(p,x){
   const d=x.reduce((a,v,j)=>a+w[j]*v,0)
   return 1/(1+Math.exp(-Math.log(p/(1-p))-Math.max(-.45,Math.min(.45,d))))
  }
  const prev=past.at(-1)
  const vec=[b.imb,prev?.now===end-step?Math.tanh((oi/prev.oi-1)*200):0,Math.tanh(rate*2000),cvd]
  return {base,flow:vec,oi,rate,p:adjust(base,vec),samples:past.length}
 }
 function wallet(){return {cash:1400,high:1400,dd:0,total:0,wins:0,positions:[],last:0,closed:[]}}
 function advance(w,end,signals){
  if(end<=w.last)return
  let net=0
  for(const pos of w.positions){
   const c=signals[pos.coin].price
   const pnl=10*(pos.side*(c/pos.o-1)-cost)
   net+=pnl;w.total++;w.wins+=+(pnl>0)
   w.closed.push({...pos,c,net:pnl,due:end,delayed:end>pos.t+step})
  }
  w.positions=[];w.closed=w.closed.slice(-1000)
  w.cash+=net;w.high=Math.max(w.high,w.cash);w.dd=Math.max(w.dd,1-w.cash/w.high);w.last=end
  if(w.dd>=.03)return
  for(const [coin,s] of Object.entries(signals)){
   if(!s.reason&&w.cash>=10*(w.positions.length+1))w.positions.push({coin,t:end,o:s.price,side:s.side,p:s.p})
  }
 }
 function fit(rows){
  if(rows.length<260)throw Error('Cần ít nhất 260 nến')
  const f=features(rows),out={}
  frames(rows,f)
  for(const k of periods){
   const w=Array(f[0].x.length).fill(0),p=[],bins=Array.from({length:10},()=>[0,0,0])
   let n=0,hit=0,brier=0,up=0
   for(let i=50;i<rows.length;i++){
    const j=i-k
    if(j>=50){
     const y=+(rows[i].c>rows[j].c),err=y-p[j]
     if(j>=240){
      n++;hit+=+(y===+(p[j]>.5));brier+=err*err;up+=y
      const bin=bins[Math.min(9,Math.floor(p[j]*10))]
      bin[0]++;bin[1]+=p[j];bin[2]+=y
     }
     f[j].x.forEach((v,m)=>w[m]=w[m]*.9998+.045*err*v)
    }
    p[i]=1/(1+Math.exp(-f[i].x.reduce((s,v,m)=>s+w[m]*v,0)))
   }
   out[k]={p,n,hit,brier:brier/n,up:up/n,bins}
  }
  evaluate(rows,f,out[1].p)
  return {rows,f,out}
 }
 function replay(models,filtered=true){
  let balance=1400,peak=balance,dd=0,paused=0
  const trades=[],base=models.BTC.rows
  if(models.ETH.rows.length!==base.length||base.some((r,i)=>r.t!==models.ETH.rows[i].t))throw Error('Lệch thời gian')
  for(let i=240;i<base.length-1&&dd<.03;i++){
   for(const coin of coins){
    const {rows,f,out}=models[coin],p=out[1].p[i],side=filtered?f[i].side:p>=.56?1:p<=.44?-1:0
    if(!f[i].ready||(filtered&&decide(f[i],p))){paused++;continue}
    if(f[i].rv<.25||f[i].rv>5||f[i].atr<=0){paused++;continue}
    if(!side)continue
    const {t,o,c}=rows[i+1],net=10*(side*(c/o-1)-cost)
    balance+=net;trades.push({coin,t,p,side,o,c,net})
   }
   peak=Math.max(peak,balance);dd=Math.max(dd,1-balance/peak)
  }
  return {trades,balance,dd,paused}
 }
 function book(d,now){
  const bid=+d.bids[0][0],ask=+d.asks[0][0],spread=(ask/bid-1)*10000
  const sum=xs=>xs.slice(0,20).reduce((s,[p,q])=>s+p*q,0),buy=sum(d.bids),sell=sum(d.asks)
  if(!(bid>0&&spread>=0&&spread<=5&&Math.min(buy,sell)>=10000&&Math.abs(now-d.E)<15000&&Number.isFinite(buy+sell)))throw Error('Sổ lệnh trễ, mỏng hoặc spread cao')
  return {spread,imb:(buy-sell)/(buy+sell),bid,ask}
 }
 function alert(id,msg,now){
  const [v,type,sym,tf,s]=id.split(':'),code=({macd:'02',ema:'03',smartmacd:'04',smartema:'05'})[type]
  const price=Number(msg.match(/(?:Entry tham chiếu|Giá nến LIVE)\s+([0-9.eE+-]+)/)?.[1])
  if(['dual-h3-v3','macd-wide04-v2','ema-wide05-v1'].includes(v)&&code&&/^(BTC|ETH)USDT$/.test(sym)&&price>0&&Math.abs(+s)===1)
   return {id,code,coin:sym.slice(0,3),tf,side:+s,price,now,due:Math.ceil(now/step)*step+3*step}
 }
 return {advance,wallet,flow,decide,step,periods,coins,parse,fit,replay,book,alert,cost}
}

export function mount13(make,experiment,view,arena,viewArena){
 const {advance,wallet,flow,decide,step,periods,coins,parse,fit,replay,book,alert,cost}=make()
 const root=document.createElement('details'),key='viet13.paper.v2'
 root.id='vietBot13'
 root.innerHTML=`<style>
 #vietBot13{grid-column:1/-1;min-width:0;width:100%;box-sizing:border-box;background:#101c2c;color:#e6f1ff;border:1px solid #35506b;border-radius:14px;padding:13px;font:14px/1.55 system-ui;overflow-wrap:anywhere}
 #vietBot13 summary{cursor:pointer;font-weight:750;color:#6ee8ce}
 #vietBot13 button{padding:9px 12px;background:#223954;border:1px solid #496887;border-radius:9px;color:white;font-weight:650;margin:5px 3px 5px 0;cursor:pointer}
 #vietBot13 button:first-child{background:#13715f}#vietBot13 button:disabled{opacity:.5}
 #vietBot13 section{border-top:1px solid #30465c;padding:9px 0}#vietBot13 small{display:block;color:#a8bdd3;font-size:12px}
 #vietBot13 table{width:100%;color:inherit;font:12px/1.6 system-ui;font-variant-numeric:tabular-nums}
 #vietBot13 td,#vietBot13 th{text-align:right;padding:2px}#vietBot13 td:first-child{text-align:left}
 #vietBot13 output{display:block;color:#ffd28a;margin:6px 0}
 </style>
 <summary>BOT 13 V4 + V3 + V2 · BTC / ETH · MÔ PHỎNG</summary>
 <small>Không đặt lệnh thật · Không đòn bẩy · Chỉ theo dõi khi mở trang</small>
 <div><button type="button">Theo dõi</button><button type="button">Dừng</button><button type="button">Kiểm tra lịch sử</button><button type="button">Tải CSV</button></div>
 <output>Đang tắt</output><div data-v4></div><div data-v3></div><b>V2 · Đối chứng</b><div data-wallet></div><div data-live></div><div data-stats></div><div data-back></div>
 <details><summary>Cách đọc & giới hạn</summary>
 <small>Mỗi 5 phút, dự báo giá đóng cửa tăng so với giá đóng hiện tại. Phần còn lại gồm giảm và đi ngang. Hồi quy logistic cập nhật riêng từng mã và kỳ khi kết quả đã biết. Dùng EMA9/20, MACD 12/26/9, RSI14, Bollinger 20, khối lượng, chênh mua bán chủ động và CVD 20 nến. Khi theo dõi, mô hình bổ sung cho kỳ 5p học từ thay đổi OI, funding, lệch sổ và CVD đã lưu. Bảng dự báo hiển thị mô hình nến cơ sở.
 <br>Điểm Brier càng thấp càng tốt. Dự báo cố định 50% có điểm 0,25. Các kỳ dài có thể chồng lấn. Xác suất chưa được xác thực độc lập.
 <br>Kiểm tra lịch sử dùng 4.000 nến 5 phút mỗi mã, chừa 240 nến đầu để học. Chỉ xét khi cả EMA và MACD đã tách ≥0,65 và ≥0,12 ATR trong từng vòng hiện tại rồi cùng thu hẹp. Xu hướng theo đa số ít nhất 3 điểm chênh lệch trên 5 khung. Loại khi cả 4 khung lớn đối nghịch. Cần trung bình sau phí dương trên ≥30 dự báo cùng chiều và trạng thái thị trường, gồm cả mẫu chưa qua lọc. Chờ ít nhất 20 nến H4 hoàn chỉnh trước khi mô phỏng. Mỗi lệnh 10 USD trong 5 phút, mua khi xác suất ≥58%, bán khi ≤42%, từ mở đến đóng nến kế tiếp. Phí 0,05% và trượt giá 0,02% mỗi chiều là giả định. Bỏ qua khối lượng ngoài 0,25–5 lần trung bình. Dừng khi sụt giảm từ đỉnh ≥3% vào cuối kỳ, có thể vượt ngưỡng. Không mô phỏng funding hoặc sổ lệnh quá khứ.
 <br>Theo dõi dùng 2.000 nến gần nhất và ghi dự báo mới. Tạm ngừng dự báo khi dữ liệu lỗi, spread trên 5 điểm cơ bản hoặc tổng 20 mức mỗi bên dưới 10.000 USDT. Ví theo dõi mở theo giá giữa sổ, đóng ở lần đọc hợp lệ đầu tiên của kỳ tiếp theo, có thể trễ khi mất mạng hoặc dừng. Phí và trượt giá như lịch sử. Dừng theo dõi sẽ tạm treo vị thế mô phỏng. Chỉ mở một tab. Bản ghi sau phút đầu không tính vào độ chính xác và không dùng để học dòng tiền. Nhật ký giữ tối đa 2.000 bản ghi trên trình duyệt này.</small></details>`
 const [start,stop,test,download]=root.querySelectorAll('button'),status=root.querySelector('output')
 const v3=experiment({coins,step,periods,cost})
 const updateV3=view(root,v3)
 const updateV4=viewArena(root,arena({coins,step},v3.settle))
 const pane=name=>root.querySelector('[data-'+name+']')
 const pct=x=>(100*x).toFixed(1)+'%',stamp=t=>new Date(t).toLocaleString('vi-VN')
 let w=wallet()
 let active=false,controller,timer,history=[],log=[],saved=true
 try{const state=JSON.parse(localStorage.getItem(key)||'{}'),data=state.log;if(state.w)w=state.w;if(Array.isArray(data))log=data.filter(x=>x&&typeof x==='object').slice(-2000)}catch{saved=false}
 function save(){
  log=log.slice(-2000)
  try{localStorage.setItem(key,JSON.stringify({log,w}));saved=true}catch{saved=false}
  stats()
 }
 function stats(){
  pane('wallet').innerHTML='<section><b>Ví theo dõi · '+w.cash.toFixed(2)+' USD</b> · Lãi/lỗ '+(w.cash-1400).toFixed(2)+' USD<br>Thắng '+w.wins+'/'+w.total+' · Sụt giảm tối đa '+pct(w.dd)+' · Đang mở '+w.positions.length+(w.dd>=.03?' · KHÓA 3%':'')+'<small>Vốn đầu 1.400 USD · Lãi/lỗ đã chốt · '+(saved?'Lưu riêng V2':'Lỗi lưu dữ liệu')+'</small></section>'
  const scores=['02','03','04','05'].map(code=>{
   const done=log.filter(x=>x.code===code&&Number.isFinite(x.net))
   return 'B'+code+' '+done.filter(x=>x.net>0).length+'/'+done.length
  })
  const live=periods.map(k=>{
   const done=log.filter(x=>!x.late&&x.k===k&&Number.isFinite(x.y))
   return k*5+'p '+done.filter(x=>+(x.p>.5)===x.y).length+'/'+done.length
  })
  pane('stats').innerHTML='<section><b>Dự báo đã theo dõi · đúng/tổng</b><br>'+live.join(' · ')+
   '<br><b>Tín hiệu quan sát · có lãi/tổng</b><br>'+scores.join(' · ')+
   '<small>BTC và ETH trong tab này từ khi bật. Đo từ giá báo đến lúc đóng nến 5 phút đầu tiên sau ít nhất 15 phút, trừ 0,14%. Chờ kết quả '+log.filter(x=>x.exit==null&&!x.expired).length+' · thiếu dữ liệu '+log.filter(x=>x.expired).length+(saved?'':' · Không lưu được trên máy')+'</small></section>'
  download.disabled=!history.length&&!log.length
 }
 function controls(){
  start.disabled=test.disabled=!!controller;stop.disabled=!controller
 }
 function halt(){
  active=false;clearTimeout(timer);controller?.abort();controller=null;controls();status.textContent='Đã dừng · Kết quả bên dưới là lần cập nhật trước'
 }
 stop.onclick=halt
 async function get(path,signal){
  const res=await fetch('https://fapi.binance.com/fapi/v1/'+path,{signal:AbortSignal.any([signal,AbortSignal.timeout(15000)]),cache:'no-store',credentials:'omit'})
  if(!res.ok)throw Error('Binance HTTP '+res.status)
  return res.json()
 }
 async function candles(coin,end,pages,signal){
  let rows=[]
  for(let i=0;i<pages;i++){
   const until=end-i*1000*step
   const r=await get('klines?symbol='+coin+'USDT&interval=5m&limit=1000&endTime='+(until-1),signal)
   if(r.length!==1000)throw Error('Thiếu lịch sử '+coin)
   rows=parse(r,until).concat(rows)
  }
  return fit(rows)
 }
 function table(models){
  return coins.map(coin=>{
   const m=models[coin],last=m.rows.at(-1),f=m.f.at(-1)
   return '<section><b>'+coin+' · '+last.c+'</b><small>RVOL '+f.rv.toFixed(2)+' · CVD20 '+f.cvd.toFixed(2)+'</small><table><tr><th>Kỳ</th><th>P tăng</th><th>Đúng</th><th>Tăng gốc</th><th>Brier</th><th>N</th></tr>'+
    periods.map(k=>{
     const r=m.out[k],p=r.p.at(-1)
     return '<tr><td>'+k*5+'p</td><td style="color:'+(p>.5?'#69e6bb':'#ffa1a9')+'">'+pct(p)+'</td><td>'+pct(r.hit/r.n)+'</td><td>'+pct(r.up)+'</td><td>'+r.brier.toFixed(3)+'</td><td>'+r.n+'</td></tr>'
    }).join('')+'</table><small>Thống kê lịch sử cuốn chiếu · P tăng ở nến cuối</small></section>'
  }).join('')
 }
 function settle(models,end){
  for(const x of log){
   if(x.exit!=null||x.expired||x.due>end)continue
   const row=models[x.coin]?.rows.find(r=>r.t+step===x.due)
   if(!row){x.expired=true;continue}
   x.exit=row.c
   if(x.code)x.net=x.side*(row.c/x.price-1)-cost
   else x.y=+(row.c>x.price)
  }
 }
 async function run(back){
  if(controller)return
  active=!back
  const ctl=controller=new AbortController(),signal=ctl.signal
  controls()
  async function tick(){
   if(signal.aborted)return
   status.textContent=back?'Đang kiểm tra lịch sử…':'Đang lấy nến đã đóng…'
   const end=Math.floor((Date.now()-2000)/step)*step,models={}
   try{
    for(const coin of coins)models[coin]=await candles(coin,end,back?4:2,signal)
    signal.throwIfAborted()
    if(back){
     const r=replay(models),ref=replay(models,false);history=r.trades
     updateV3(models,null,r)
     updateV4(models,true)
     pane('back').innerHTML='<section><small>Đối chứng cùng mô hình, ngưỡng 56/44, bỏ lọc vòng và lợi thế · '+ref.trades.length+' lệnh · '+ref.balance.toFixed(2)+' USD</small><b>Lịch sử V2 · '+stamp(end)+'</b><br>'+history.length+' / 1.000 lệnh mục tiêu · Thắng '+(history.length?pct(history.filter(x=>x.net>0).length/history.length):'—')+
      '<br>1.400 → '+r.balance.toFixed(2)+' USD · Sụt giảm tối đa '+pct(r.dd)+' · Bỏ qua '+r.paused+(r.dd>=.03?' · ĐÃ DỪNG 3%':'')+'</section>'+table(models)
     stats();status.textContent='Hoàn tất kiểm tra lịch sử · Theo dõi đang tắt'
     return
    }
    const context=await Promise.all(coins.map(async coin=>{
     const q='?symbol='+coin+'USDT'
     const [d,oi,rate]=await Promise.all([get('depth'+q+'&limit=20',signal),get('openInterest'+q,signal).catch(()=>null),get('premiumIndex'+q,signal).catch(()=>null)])
     return {coin,d,oi,rate}
    }))
    signal.throwIfAborted()
    if(Date.now()-end>=step)throw Error('Nến đã trễ')
    const signals={}
    const lines=context.map(({coin,d,oi,rate})=>{
     const b=book(d,Date.now())
     const interest=Number(oi?.openInterest),fund=Number(rate?.lastFundingRate)
     if(!(interest>0&&Number.isFinite(fund)&&rate?.lastFundingRate!=null&&Math.abs(Date.now()-oi.time)<120000&&Math.abs(Date.now()-rate.time)<120000))throw Error('Thiếu hoặc trễ OI / funding '+coin)
     signals[coin]={b,interest,fund,price:(b.ask+b.bid)/2}
     return coin+' · Spread '+b.spread.toFixed(2)+' bp · Lệch sổ '+pct(b.imb)+' · OI '+(Number(oi?.openInterest)||'—')+' · Funding '+(Number.isFinite(+rate?.lastFundingRate)?(+rate.lastFundingRate*100).toFixed(4)+'%':'—')
    })
    settle(models,end)
    const cards=coins.map(coin=>{
     const s=signals[coin],m=models[coin],u=m.f.at(-1),base=m.out[1].p.at(-1)
     const extra=flow(log,coin,base,s.b,s.interest,s.fund,u.x[7],end)
     const reason=Date.now()-end>60000?'Đã qua phút đầu':decide(u,extra.p)
     Object.assign(s,{extra,p:extra.p,side:u.side,reason})
     const labels=['M5','M15','M30','H1','H4']
     return ()=>'<section><b>'+coin+' · '+(w.dd>=.03?'Khóa ví':reason?'Chờ · '+reason:u.side===1?'🟢 LONG':'🔴 SHORT')+'</b><br>'+
      (u.regime===1?'Tăng':u.regime===-1?'Giảm':'Đi ngang')+' · '+u.dirs.map((d,i)=>labels[i]+(d>0?'↑':d<0?'↓':'→')).join(' ')+
      '<br>P tăng 5p đã điều chỉnh '+pct(extra.p)+' · '+extra.samples+' mẫu trực tiếp'+
      '<small>Độ tách EMA '+u.pe.toFixed(2)+' · MACD '+u.pm.toFixed(2)+' ATR · Lãi/lỗ TB sau phí '+(u.edge*100).toFixed(3)+'% trên '+u.n+' mẫu cùng nhóm</small></section>'
    })
    updateV3(models,signals)
    updateV4(models,false)
    advance(w,end,signals)
    for(const coin of coins)for(const k of periods){
     const id=[coin,end,k].join('-')
     if(!log.some(x=>x.id===id))log.push({id,coin,k,late:Date.now()-end>60000,now:end,due:end+k*step,price:models[coin].rows.at(-1).c,p:models[coin].out[k].p.at(-1),...(k===1?signals[coin].extra:{})})
    }
    save()
    pane('live').innerHTML=cards.map(render=>render()).join('')+table(models)+'<small>'+lines.join('<br>')+'</small>'
    status.textContent='Đang theo dõi · Nến đóng '+stamp(end)
   }catch(e){
    if(signal.aborted)return
    status.textContent='Tạm dừng · '+e.message
    if(!back)pane('live').textContent=''
    if(/HTTP (418|429|403)/.test(e.message))active=false
   }finally{
    if(controller===ctl){
     if(active)timer=setTimeout(tick,step-Date.now()%step+3500)
     else{controller=null;controls()}
    }
   }
  }
  await tick()
 }
 start.onclick=()=>run(false);test.onclick=()=>run(true)
 window.addEventListener('viet13-observe',e=>{
  if(!active)return
  const x=alert(e.detail.id,e.detail.text,Date.now())
  if(x&&!log.some(r=>r.id===x.id)){log.push(x);save()}
 })
 download.onclick=()=>{
  const data=[...w.closed.map(x=>({source:'walletUSD',...x})),...history.map(x=>({source:'history',...x})),...log.map(x=>({...x,source:x.code?'signal':'forward'}))]
  const keys=['source','coin','code','tf','t','now','due','k','side','p','price','o','c','exit','y','net','expired','base','oi','rate','delayed','late']
  const csv=[keys.join(','),...data.map(x=>keys.map(k=>String(x[k]??'').replace(/[^a-zA-Z0-9.-]/g,'')).join(','))].join('\n')
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='bot13.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
 function mount(){
  if(root.isConnected)return
  const anchor=document.getElementById('vietBot10R148'),host=document.querySelector('#vr249controls .vr249grid')||document.getElementById('vr249controls')
  if(anchor)anchor.after(root);else host?.append(root)
 }
 stats();controls();mount();setInterval(mount,3000);window.addEventListener('pagehide',halt)
}
export function install13(html){
 const marker='async function sendRelay(id,text){return relayRequest('
 if(html.split(marker).length!==2)throw Error('BOT 13 relay marker')
 const script='('+mount13.toString()+')('+engine13.toString()+','+experiment13.toString()+','+view13.toString()+','+arena13.toString()+','+viewArena13.toString()+');'
 new Function(script)
 return html.replace(marker,"async function sendRelay(id,text){try{if(/^(dual-h3-v3|macd-wide04-v2|ema-wide05-v1):/.test(id))window.dispatchEvent(new CustomEvent('viet13-observe',{detail:{id,text}}))}catch{}return relayRequest(")+
  '<script id="bot13">'+script+'</script>'
}
