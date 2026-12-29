import {tape14} from './live14.mjs'
export function trend14(){
 const frames=['3m','5m','15m','30m','1h','4h','1d']
 const names=['Giảm mạnh','Giảm','Giảm suy yếu','Đi ngang','Tăng suy yếu','Tăng','Tăng mạnh']
 const avg=a=>a.reduce((s,x)=>s+x,0)/a.length
 function ema(a,n){
  let x=a[0]
  return a.map(y=>x+=(y-x)*2/(n+1))
 }
 // All five readings are rule-based. Keep partial volume out of closed-bar comparisons.
 // Reconstruct the same episode on every scan. Only the last preview row is provisional.
 function episode(rows,fast,slow,hist,partial,lane=0){
  let e=null,stage=0,streak=0,invalid='',lastDelta=null,progress=0
  for(let i=20;i<rows.length;i++){
   const [,o,h,l,c,end,v,b]=rows[i],prev=rows[i-1][4]
   const live=partial&&i===rows.length-1
   const delta=v?100*(2*b/v-1):null
   const band=rows.slice(i-10,i),lo=Math.min(...band.map(x=>x[3])),hi=Math.max(...band.map(x=>x[2]))
   const rv=v/(avg(rows.slice(i-20,i).map(x=>x[6]))||v||1)
   const impulse=delta!=null&&Math.abs(delta)>=10&&rv>=1.4&&Math.sign(c-prev)===Math.sign(delta)
   const tail=h-l
   const absorb=tail&&rv>=1.4&&delta!=null&&
    (l<=lo&&c>lo&&delta<=-10&&(Math.min(o,c)-l)/tail>=.35?1:
     h>=hi&&c<hi&&delta>=10&&(h-Math.max(o,c))/tail>=.35?-1:0)
   invalid=''
   if(e){
    const broken=e.side*(c-e.edge)<0
    const counter=impulse&&delta*e.side<0&&stage>=4
    if(broken||(!lane&&(counter||absorb===-e.side))){
     invalid=broken?'Giá vượt vùng đã giữ':counter?'Áp lực ngược trở lại':'Hấp thụ ngược chiều'
     e=null;stage=0;streak=0
    }
   }
   if(absorb&&(!lane||absorb===lane)){
    e={side:absorb,edge:absorb>0?l:h,pivot:absorb>0?h:l,at:end,memory:Math.round(Math.min(100,40+30*Math.min(rv/2,1)+30*Math.min(Math.abs(delta)/25,1)))}
    stage=3;streak=0
   }else if(impulse&&(!lane||lane*delta<0)&&(!e||stage<3&&delta*e.side<0)){
    const side=-Math.sign(delta)
    e={side,edge:side>0?l:h,pivot:side>0?h:l,at:end,memory:0}
    stage=1;streak=0
   }
   if(e){
    const d=e.side,flow=d*delta,macd=d*(hist[i]-hist[i-1])>0
    const follow=flow>0&&d*(c-prev)>=0
    streak=follow?streak+1:0
    // V4 keeps the original support/resistance until its own boundary breaks.
    if(lane&&stage>=5&&flow<0&&impulse)stage=e.memory?3:2
    if(lane&&stage===1&&streak>=2&&macd)stage=2
    if(stage===2&&flow<=-10&&impulse&&!macd)stage=1
    if(stage===1&&lastDelta!=null&&d*lastDelta<0&&delta!=null&&d*(delta-lastDelta)>=5&&macd)stage=2
    if(stage>=2&&stage<=4){
     if(flow>0&&follow&&(macd||streak>=2))stage=4
     else if(stage===4&&flow<=0)stage=e.memory?3:2
     if(stage===4&&streak>=2&&macd&&d*(c-e.pivot)>0&&!live)stage=5
    }else if(stage>=5){
     if(d*(c-e.pivot)<0&&flow<0)stage=e.memory?3:2
     else if(!live)stage=d*(fast[i]-slow[i])>0&&d*(slow[i]-slow[i-1])>0&&flow>0?6:5
    }
    progress=Math.min(100,[0,5,20,35,50,75,90][stage]+(e.memory?5:0)+(streak>=2?10:0)+(macd?5:0)+(lane&&stage===4&&follow?5:0))
   }
   lastDelta=delta
  }
  const side=e?.side||0,up=side>0
  const title=['Chưa có chu kỳ',up?'Bán tháo':'Mua mạnh',up?'Lực bán suy yếu':'Lực mua suy yếu',
   up?'Hấp thụ bán':'Hấp thụ mua',up?'Dòng tiền chuyển dương':'Dòng tiền chuyển âm',
   up?'Xác nhận đảo chiều tăng':'Xác nhận đảo chiều giảm',up?'Xu hướng tăng':'Xu hướng giảm'][stage]
  const bias=stage>=4?side:stage>0?-side:0
  return {stage,side,title,bias,invalid,delta:lastDelta,edge:e?.edge,at:e?.at,memory:e?.memory||0,
   reversal:e?progress:0,streak,early:stage===4&&progress>=60&&lastDelta*side>0}
 }
 function dual(rows,fast,slow,hist,partial){
  const long=episode(rows,fast,slow,hist,partial,1)
  const short=episode(rows,fast,slow,hist,partial,-1)
  // The two candidate regions coexist. A tie is observation only.
  const lead=long.stage===short.stage?null:long.stage>short.stage?long:short
  return {long,short,lead}
 }
 function freshSignal(before,x,now){
  const a=before?.live,b=x.live
  if(!a||!b||b.seen<=a.seen||b.seen-a.seen>900000||now>b.end)return null
  for(const k of ['long','short']){
   const v=b.v4[k]
   if(v.early&&!a.v4[k].early)return v
  }
  return null
 }
 function flowView(before,x){
  const a=before?.live,b=x.live
  const wait={note:'Chờ hai mẫu OI và giá trong cùng nến',delta:null,oi:null}
  if(!a||!b||a.end!==b.end||b.seen<=a.seen||b.seen-a.seen>180000||
   !(before.totalOI>0&&x.totalOI>0))return wait
  const buy=b.buy-a.buy,sell=b.sell-a.sell
  if(buy<0||sell<0||!(buy+sell>0))return wait
  const delta=100*(buy-sell)/(buy+sell),oi=100*(x.totalOI/before.totalOI-1)
  const d=Math.sign(b.c-a.c),against=x.macro*d<0
  let note='Chưa rõ hướng dòng tiền'
  if(d*delta>=5){
   if(oi<=-.05)note=d>0?'Có thể đóng SHORT':'Có thể đóng LONG'
   else if(oi>=.05)note=d>0?'Mua chủ động · OI tăng':'Bán chủ động · OI tăng'
   else note=d>0?'Lực mua trội · OI ít đổi':'Lực bán trội · OI ít đổi'
   if(against&&oi<.05)note+=' · Có thể hồi kỹ thuật'
  }else if(d*delta<=-5)note='Giá và dòng tiền trái chiều'
  return {note,delta,oi}
 }
 function transition(before,x,now){
  const a=before?.live,b=x.live
  return !!(a&&b&&b.seen>a.seen&&b.seen-a.seen<=900000&&now<=b.end&&b.v3.early&&
    (!a.v3.early||a.v3.side!==b.v3.side))
 }
 function grade(rows,r,partial){
  const clamp=n=>Math.max(0,Math.min(1,n)),points=n=>Math.round(100*clamp(n))
  const tail=rows.slice(-4),a=tail.at(-1),prior=tail.at(-2)
  const deltas=tail.map(x=>x[6]?100*(2*x[7]/x[6]-1):null)
  const ready=deltas.every(Number.isFinite)
  const d=Math.sign(r.spread)||Math.sign(r.structure)
  const side=-d,low=d<0,wick=low?r.wick:r.top
  const extreme=low?a[3]:a[2]
  const zone=low?Math.min(...rows.slice(-11,-1).map(x=>x[3])):Math.max(...rows.slice(-11,-1).map(x=>x[2]))
  const test=d!==0&&d*(extreme-zone)>=-.15*r.atr
  const held=test&&side*(r.c-zone)>0
  const pressure=x=>low?x[6]-x[7]:x[7]
  const delta=deltas.at(-1),prev=deltas.at(-2)
  const trend=points(.35*clamp(Math.abs(r.spread)/1.5)+.25*clamp(Math.abs(r.slope))+
   .2*Number(d!==0&&r.structure===d)+.2*clamp(d*r.mom/.25))
  if(!ready||!d)return {trend,d,side,deltas,flow:ready?points(Math.abs(r.f)/30):null,absorption:null,exhaustion:null,reversal:null,early:false}
  const flow=points(.55*clamp(Math.abs(r.f)/30)+.25*clamp(Math.abs(delta)/35)+
   .2*clamp(Math.abs(r.cvd)/(.2*r.vol20||1)))
  const resistance=clamp(d*delta/25)
  const absorption=points(Number(test)*clamp(wick/.55)*clamp(r.rv/1.4)*
   (.6*resistance+.4*clamp(d*prev/25))*(held?1:.5))
  const easing=side*(delta-prev),weakening=easing>0&&d*prev>0
  const [first,second,third]=partial?tail.slice(0,3):tail.slice(1)
  const drying=pressure(first)>pressure(second)&&pressure(second)>pressure(third)
  const divergence=test&&side*(extreme-(low?prior[3]:prior[2]))<=0&&weakening
  const exhaustion=points(.35*clamp(easing/15)*Number(weakening)+.25*Number(drying)+
   .2*Number(divergence)+.2*clamp(side*r.change/.05))
  const reversal=points(.22*Number(held)+.18*clamp(side*r.change/.05)+.15*clamp(side*(r.c-prior[4])/r.atr)+
   .15*clamp(side*delta/15)+.15*absorption/100+.15*exhaustion/100)
  const early=held&&weakening&&side*r.change>0&&reversal>=60&&
   (absorption>=40||exhaustion>=55)&&(wick>=.35||side*(r.c-prior[4])>0)
  return {trend,d,side,deltas,flow,absorption,exhaustion,reversal,early,drying,weakening,divergence}
 }
 function preview(raw,now,closed){
  const last=raw.at(-1)
  if(+last?.[0]!==closed.end+1||now<+last[0]||now>+last[6])return null
  try{
   const r=read(raw,'15m',+last[6]+1,true)
   return {...r,seen:now}
  }catch{return null}
 }
 function crossing(before,x,now){
  const live=x.live,old=before?.live
  return !!(old&&live&&live.seen>old.seen&&live.seen-old.seen<=900000&&now<=live.end&&
   live.g.early&&(!old.g.early||old.g.side!==live.g.side))
 }
 function read(raw,tf,now,partial=false){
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
  const r={atr,slope:(slow.at(-1)-slow.at(-4))/atr,vol20:rows.slice(-20).reduce((n,r)=>n+r[6],0),tf,end,c,state,structure,breakout,f,prev,rv,cvd,wick,top,absorb,buy:b,sell:v-b,spread:spread/atr,mom:momentum/atr,change:change/atr,acc:acc/atr}
  if(tf==='15m'){
   Object.assign(r,{volumes:rows.slice(-20).map(x=>x[6]),ranges:rows.slice(-14).map((x,i)=>Math.max(x[2],close.at(i-15))-Math.min(x[3],close.at(i-15))),fast:fast.at(-1),slow:slow.at(-1),a:a.at(-1),z:z.at(-1),signal:signal.at(-1),hist:hist.at(-1),low:l,high:h,mean:avg(rows.slice(-20).map(x=>x[6]))})
   r.g=grade(rows,r,partial);r.v3=episode(rows,fast,slow,hist,partial);r.v4=dual(rows,fast,slow,hist,partial)}
  return r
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
 return {frames,names,read,combine,preview,crossing,transition,freshSignal,flowView}
}
export function mount14(make,relay,makeTape){
 if(document.getElementById('vietBot14'))return
 const {frames,names,read,combine,preview,flowView}=make()
 const tape=makeTape()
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
 #vietBot14 .b14scores{padding:10px 0;border-top:1px solid #344c63;margin-top:10px}
 #vietBot14 .b14meter{display:grid;grid-template-columns:minmax(0,1.8fr) minmax(40px,1fr) 32px;align-items:center;gap:5px;font-size:13px;margin:5px 0}
 #vietBot14 .b14meter b{text-align:right;cursor:default}
 </style>
 <summary>BOT 14 V36 · Đa khung · V190<span data-badge14></span><br><span data-state36 style="font-size:13px"></span>
 <small data-last36 style="display:block;font-weight:normal"></small><br>
 <button type="button" data-hide14>Hiện bot</button> <button type="button" data-run14>Bật quét</button></summary>
 <small>Nhóm mã LIVE M15 của V6 · V29 chọn riêng bên dưới · Chạy trong tab này · Không đặt lệnh</small><br>
 <select aria-label="Nhóm mã"><option>BTC + ETH</option><option>Top 10 khối lượng</option><option>Top 50 khối lượng</option><option>Tất cả USDT vĩnh cửu</option><option>Tự chọn</option><option>BTC + ETH + XAU</option></select>
 <input type="text" aria-label="Danh sách mã" placeholder="BTC, ETH, SOL" hidden>
 <button data-start>Bật quét</button> <button data-stop disabled>Dừng</button><br>
 <label><input type="checkbox"> Telegram riêng B14</label><br>
 <small>Ghi nhớ lựa chọn trên trình duyệt này. Sau khi tải lại, cần khóa đã lưu hợp lệ và bấm Bật quét.</small><br>
 <input data-key14 type="password" autocomplete="off" aria-label="Relay Key B14" placeholder="Relay Key B14 · 64 HEX" maxlength="128" style="width:100%;box-sizing:border-box">
 <div><button type="button" data-remember14>Ghi nhớ khóa B14</button> <button type="button" data-forget14>Quên khóa B14</button>
 <small data-memory14 role="status" style="display:block">Đang kiểm tra quyền đã lưu…</small></div>
 <button type="button" data-checkmemory14>Kiểm tra khóa đã lưu</button> <button data-status14btn>Kiểm tra Telegram B14</button> <button data-test14btn>Gửi thử B14</button>
 <small data-status14 role="status" style="display:block">Ẩn bot vẫn quét. Dừng hoặc đóng trang sẽ ngừng quét.</small><br>
 <label><input type="checkbox" data-live> Gửi tín hiệu và hủy LIVE V6</label><br>
 <label><input type="checkbox" data-tg29> Telegram V34 · theo dõi các khung V29</label>
 <br><label><input type="checkbox" data-rr34> Chỉ gửi dự kiến có R/R ròng TP2 ≥ 1,5</label>
 <br><label><input type="checkbox" data-sos14> 🚨 SOS · Chạm hoặc xuyên Entry V29</label>
 <small>Chỉ vùng đã khóa · một lần mỗi kịch bản · cần Telegram riêng B14. Có thể bật độc lập với tin V29.</small>
 <br><label><input type="checkbox" data-priority33> Telegram V33 · Đổi hướng ưu tiên V32</label>
 <br><label><input type="checkbox" data-sos33> 🚨 SOS V33 · Chạm hoặc xuyên Entry ưu tiên</label>
 <small style="display:block">Hai mục độc lập với V34 và SOS V29. V33 có thể báo cả vùng tham khảo chưa xác nhận.</small>
 <small data-log33 role="status" style="display:block"></small>
 <small data-soslog14 role="status"></small>
 <small data-ready14 role="status" style="display:block"></small><small data-log29 role="status"></small>
 <div style="margin:8px 0"><button type="button" data-report14>Gửi chi tiết các khung V34</button>
 <small data-reportlog14 role="status" style="display:block"></small>
 <small>Sau 15 giây, V34 gửi tổng hợp. Mỗi sóng giữ nguyên Entry, SL và TP đã gửi. Bộ lọc chỉ áp dụng cho dự kiến mới, không chặn hủy hoặc SOS. Tin tham khảo chưa xác nhận. V29 giữ nguyên điều kiện khóa và xác nhận.</small>
 <details><summary>V36 · Trạng thái gửi từng khung V34</summary><small data-frames14 style="white-space:pre-line;display:block"></small></details></div>
 <div data-ws hidden></div>
 <div data-old14 hidden><details open><summary>Nhật ký LIVE V6</summary><div data-events style="max-height:280px;overflow:auto"></div></details><details><summary>V5 · Nhật ký đối chứng</summary><div data-shadow></div></details>

 </div><div data-msg role="status">Chưa quét</div><div data-tg></div><div data-old14 hidden>
 <details open><summary>V4 · Đối chứng M15 và đa khung</summary><div data-board></div></details>
 <details><summary>Lịch sử V4 · đối chứng M15</summary><div data-log></div></details>
 <details><summary>Cách đọc và giới hạn</summary>
 V6 dùng tín hiệu nhanh V5 sau khi có 5 phút dữ liệu liên tục. Nếu V4 pha 5–6 cùng chiều, Δ 5 phút phải trên −5% theo hướng tín hiệu. Nếu thiếu xu hướng hoặc ngược hướng, cần Δ 1 và 5 phút cùng hướng từ 5%, cùng đa số các kỳ 5/10/15 phút đã có. Vượt mốc nến lúc báo thì hủy ngay. Trường hợp khác cần Δ 15/30/60 giây cùng ngược từ 10%, giá 30 giây đi ngược và EMA9 cùng MACD hoặc toàn bộ Δ dài hạn đảo chiều trong 10 giây liên tục. Chốt lời là giả thuyết. Tín hiệu hết hạn cuối M15. V5 và V4 chỉ đối chứng. Nhật ký V6 giữ 100 sự kiện gần nhất trên thiết bị. Telegram cần bật cả hai ô và công tắc chính.
 V4 theo dõi riêng vùng đáy LONG và vùng đỉnh SHORT. Tên chu kỳ chỉ hướng đang theo dõi. Hai vùng có thể tồn tại đồng thời. Khi vượt mốc bất lợi, chỉ vùng tương ứng bị hủy. Nến LIVE không ghi đè nến đã đóng. Nhận định dòng tiền dùng hai lượt quét cách nhau tối đa 3 phút trong cùng nến. So sánh thay đổi giá với Δ giao dịch mới từ 5% và biến động OI từ 0,05%. Đóng vị thế và hồi kỹ thuật là giả thuyết.
 V4 dựng lại chu kỳ từ tối đa 499 nến M15. Pha 1 áp lực mạnh, 2 suy yếu, 3 hấp thụ, 4 dòng tiền đổi chiều, 5 xác nhận, 6 xu hướng mới. Có thể bỏ qua pha nếu thiếu bằng chứng. Hấp thụ ước tính khi thử cực trị 10 nến, râu ≥35%, RVOL ≥1,4 và Δ ngược ≥10%. Giữ mốc hấp thụ cho đến khi giá đóng vượt mốc bất lợi hoặc xuất hiện hấp thụ mới cùng phía. LIVE chỉ là bản tạm tính. Pha 5 cần hai nến liên tiếp thuận chiều, vượt biên nến mốc và MACD cải thiện. Pha 6 cần EMA và dòng tiền đồng hướng.
 Điểm tiến trình dùng quy tắc, không phải xác suất. Δ từng nến là chênh lệch mua bán chủ động, Δ trong bảng tính trên 3 nến. Chu kỳ dẫn đầu là bên có số pha cao hơn. Nếu bằng nhau, chỉ theo dõi. V2 và V3 chỉ đối chứng trên các lần chu kỳ dẫn đầu V4 đổi pha có hướng, không gửi Telegram. Thống kê bên dưới chỉ dành cho phiên bản đối chứng. Lưu tối đa 500 thay đổi trên trình duyệt, chấm hướng theo giá đóng M15 tiếp theo, chưa trừ phí.</details></div>`
 const $=s=>root.querySelector(s),group=$('select'),custom=$('[type=text]'),start=$('[data-start]'),stop=$('[data-stop]'),msg=$('[data-msg]'),tg=$('[type=checkbox]'),board=$('[data-board]')
 const key14=$('[data-key14]'),status14=$('[data-status14]'),badge=$('[data-badge14]'),hide=$('[data-hide14]')
 function syncDock(){
  hide.textContent=root.open?'Ẩn bot':'Hiện bot'
  hide.setAttribute('aria-expanded',String(root.open))
  badge.textContent=stop.disabled?' · Đã dừng':' · Đang quét'
  $('[data-run14]').textContent=stop.disabled?'Bật quét':'Dừng'
  try{localStorage.setItem('viet14.open',root.open?'1':'0')}catch{}
 }
 try{root.open=localStorage.getItem('viet14.open')==='1'}catch{}
 root.ontoggle=syncDock
 hide.onclick=e=>{e.preventDefault();root.open=!root.open;syncDock()}
 $('[data-run14]').onclick=e=>{e.preventDefault();(stop.disabled?start:stop).click()}
 syncDock()
 const tg29=$('[data-tg29]'),sos14=$('[data-sos14]'),live14=$('[data-live]')
 const priority33=$('[data-priority33]'),sos33=$('[data-sos33]')
 root.enabled33=()=>tg.checked&&!stop.disabled&&(priority33.checked?'priority':sos33.checked?'sos':false)
 const sent33=new Set()
 root.send33=async data=>{
  const sos=data.id.endsWith(':sos'),enabled=()=>root.enabled33()&&(sos?sos33:priority33).checked
  if(!enabled()||sent33.has(data.id))return
  const log=$('[data-log33]')
  sent33.add(data.id)
  if(sent33.size>500)sent33.delete(sent33.values().next().value)
  try{
   const ack=await deliver14(data,enabled,Date.now()+15000,log)
   log.textContent=(ack.duplicate?'Đã báo trước đó':'Đã gửi')+' · V33 '+data.id.split(':').slice(1,4).join(' ')+' · '+time(Date.now())
  }catch(e){log.textContent='V33 · '+e.message}
 }
 const pref36='viet14.telegram36',last36='viet14.last36'
 let generation14=0,wanted36=false,storageIssue36=false
 const state36=$('[data-state36]'),lastLine36=$('[data-last36]')
 function read36(key){
  try{return JSON.parse(localStorage.getItem(key))}catch{return null}
 }
 function write36(key,data){
  try{localStorage.setItem(key,JSON.stringify(data))}catch{storageIssue36=true}
 }
 function showLast36(info){
  lastLine36.textContent=info&&Number.isFinite(info.at)&&info.at>0&&info.at<8640000000000000&&['V34','V29','V33','V6','SOS','Thử'].includes(info.kind)?
   'Đã gửi gần nhất · '+info.kind+' · '+new Intl.DateTimeFormat('vi-VN',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).format(info.at):
   'Chưa ghi nhận tin gửi thành công trên trình duyệt này'
 }
 showLast36(read36(last36))
 function show14(){
  const types=[live14.checked&&'V6',tg29.checked&&'V34',sos14.checked&&'SOS',priority33.checked&&'Ưu tiên V33',sos33.checked&&'SOS V33'].filter(Boolean)
  const enabled=tg.checked&&types.length&&!stop.disabled
  state36.textContent='Telegram '+(!tg.checked?(wanted36?'· Chờ kiểm tra khóa':'TẮT'):!types.length?'BẬT · Chưa chọn loại tin':stop.disabled?'BẬT · Chờ bật quét':'BẬT · '+types.join(', '))+(storageIssue36?' · Không lưu được trên thiết bị':'')
  if(state36.style)state36.style.color=enabled?'#76f1ce':'#ffd184'
  $('[data-ready14]').textContent=!tg.checked?'Tự động đang tắt · Tin thử vẫn gửi được.':
   !types.length?'Chọn loại tin V6, V34, V33 hoặc SOS.':stop.disabled?'Đã dừng · Bấm Bật quét để nhận '+types.join(', '):
   'Đang theo dõi '+types.join(', ')+' · V34/V33/SOS cần chọn khung và hướng.'
 }
 for(const el of [priority33,sos33])el.addEventListener('change',show14)
 for(const el of [tg,tg29,sos14,live14])el.addEventListener('change',()=>{generation14++;queueMicrotask(show14)})
 for(const ev of ['begin14','end14'])root.addEventListener(ev,()=>{generation14++;queueMicrotask(show14)})
 show14()
 let remembered=false
 const validKey14=()=>/^[a-f0-9]{64}$/i.test(key14.value.trim())||(!key14.value.trim()&&remembered)
 async function send14(path,data={},restore=""){
  const key=key14.value.trim()
  const headers={'Content-Type':'application/json'}
  if(path!=='memory'&&path!=='forget'){
   if(!key&&remembered&&path!=='remember')headers['X-B14-Remembered']='1'
   else if(/^[a-f0-9]{64}$/i.test(key))headers['X-Relay-Key']=key
   else throw Error('Nhập Relay Key B14 gồm 64 ký tự HEX')
  }
  if(path==='remember')headers['X-B14-Backup']='1'
  if(path==='memory'&&restore)headers['X-B14-Restore']=restore
  if(path==='status')headers['X-B14-Verify']='1'
  const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),18000)
  try{
   const r=await fetch('/relay14/'+path,{method:'POST',credentials:'same-origin',redirect:'error',headers,body:JSON.stringify(data),signal:ctl.signal})
   let out
   try{out=await r.json()}catch{}
   if(!r.ok||!out?.ok)throw Object.assign(Error(out?.error||'B14 · HTTP '+r.status),{retry:r.status===429?Number(out?.retry_after)||3:0})
   if(!out.duplicate&&['test','alert','frames'].includes(path)){
    const kind=path==='test'?'Thử':path==='frames'?'V34':data.id?.endsWith(':sos')?'SOS':data.id?.startsWith('priority33:')?'V33':data.id?.startsWith('trend14v6:')?'V6':'V29'
    const info={kind,at:Date.now()}
    write36(last36,info);showLast36(info)
   }
   return out
  }catch(e){
   if(ctl.signal.aborted||e.name==='TypeError')throw Error('B14 · Không nhận được phản hồi máy chủ. Kiểm tra mạng và phiên đăng nhập.')
   throw e
  }finally{clearTimeout(timer)}
 }
 for(const path of ['status','test']){
  const btn=$('[data-'+path+'14btn]')
  btn.onclick=async()=>{
   const original=key14.value
   for(const b of root.querySelectorAll('[data-status14btn],[data-test14btn]'))b.disabled=true
   status14.textContent=path==='status'?'Đang kiểm tra bot và cuộc trò chuyện…':'Đang gửi thử…'
   try{
    const out=await send14(path)
    if(key14.value===original)status14.textContent=path==='status'?(out.verified?'Telegram xác nhận token và Chat ID · bấm Gửi thử B14':'Cấu hình hợp lệ · chưa xác minh Telegram'):
     'Telegram đã nhận tin thử B14'+(out.message_id?' · #'+out.message_id:'')
   }catch(e){if(key14.value===original)status14.textContent=e.message}
   finally{for(const b of root.querySelectorAll('[data-status14btn],[data-test14btn]'))b.disabled=false}
  }
 }
 key14.oninput=()=>{generation14++;tg.checked=false;wanted36=false;savePrefs36();status14.textContent='Đã tắt gửi tự động khi đổi khóa';show14()}
 tg.onchange=()=>{if(tg.checked&&!validKey14()){tg.checked=false;status14.textContent='Nhập Relay Key B14 trước khi bật'}else status14.textContent=tg.checked?'Đã bật Telegram riêng B14':'Đã tắt Telegram riêng B14'
  wanted36=tg.checked;savePrefs36();show14()
 }
 async function deliver14(data,enabled,until,log){
  const generation=generation14
  for(let attempt=0;attempt<3;attempt++){
   if(generation!==generation14||!enabled()||Date.now()>until)throw Error('Đã dừng hoặc tin đã hết hạn')
   try{return await send14('alert',data)}catch(e){
    if(!e.retry||attempt>=2||Date.now()+e.retry*1000>until)throw e
    log.textContent='B14 · Telegram giới hạn tốc độ, thử lại sau '+e.retry+' giây'
    await new Promise(resolve=>setTimeout(resolve,Math.max(1000,e.retry*1000)))
   }
  }
 }
 const frameInfo=$('[data-frames14]'),reportBtn=$('[data-report14]'),reportLog=$('[data-reportlog14]')
 const receipts=new Map(),attempts=new Map()
 let rows14=[],lastSet='',changedAt=0,reported=false,reporting=false,updated14=0
 const active29=()=>tg.checked&&tg29.checked&&!stop.disabled
 const previews30=new Map(),uncertain30=new Map()
 const fingerprint30=r=>r.invalid?'cancel':r.levels?.slice(3,8).map(x=>x?.toFixed(2)).join('|')
 let retryAt30=0
 const rr34=$('[data-rr34]')
 const cache34='viet14.preview34'
 const choices36={live:live14,frames:tg29,sos:sos14,priority:priority33,prioritySOS:sos33,rr:rr34}
 function savePrefs36(){
  const prefs={master:wanted36}
  for(const [name,box] of Object.entries(choices36))prefs[name]=!!box.checked
  write36(pref36,prefs)
 }
 const prefs36=read36(pref36)
 wanted36=prefs36?.master===true
 tg.checked=false
 for(const [name,box] of Object.entries(choices36)){
  if(prefs36)box.checked=prefs36[name]===true
  else if(name==='rr')try{box.checked=sessionStorage.getItem('viet14.rr34')==='1'}catch{}
  box.addEventListener('change',()=>{savePrefs36();show14()})
 }
 show14()
 root.preview35=(key,now)=>{
  const p=previews30.get(key)
  if(!active29()||!p||p.closed||p.reason||!(now<p.expires))return null
  return p.levels.slice()
 }
 function save34(){
  try{sessionStorage.setItem(cache34,JSON.stringify([...previews30]))}catch{}
 }
 try{
  for(const [key,p] of JSON.parse(sessionStorage.getItem(cache34)||'[]')){
   if(Number.isFinite(p.wave)&&Array.isArray(p.levels)&&p.levels.length===9)previews30.set(key,p)
  }
 }catch{}
 // Observe the published Entry independently of the zone currently ranked first.
 function observe34(r){
  const p=previews30.get(r.key)
  if(!p||p.closed||p.reason)return
  if(Date.now()>p.expires){
   if(!(r.wave>p.wave&&r.code==='watch'&&r.levels&&(!rr34.checked||r.levels[8]>=1.5))){
    p.reason='Hết hạn theo dõi';save34()
   }
   return
  }
  const price=r.price??r.levels?.[0],s=r.side==='LONG'?1:-1
  const [, , ,entry,sl,tp1]=p.levels
  const touched=p.touched
  if(Number.isFinite(price)){
   if(price===entry||(p.last-entry)*(price-entry)<0)p.touched=true
   p.last=price
   if(s*(price-sl)<=0)p.reason='Chạm SL'
   else if(p.touched&&s*(price-tp1)>=0)p.reason='Đã qua TP1 sau chạm'
  }
  if(r.broken&&r.wave===p.wave)p.reason='Phá gốc sóng'
  if(p.reason||p.touched!==touched)save34()
 }
 function changed30(r){
  const p=previews30.get(r.key)
  if(r.current||r.code==='end')return null
  if(p?.reason&&!p.closed)return {...r,invalid:true,code:'cancel',reason:p.reason,levels:null,prior:p.levels[3]}
  if(!r.levels||r.code!=='watch'||r.broken||r.invalid||!Number.isFinite(r.wave))return null
  if(rr34.checked&&!(r.levels[8]>=1.5))return null
  if(p&&r.wave<=p.wave)return null
  const change=!p||p.closed?{code:'new'}:{code:'replace',prior:p.levels[3]}
  return {...r,...change}
 }
 function select34(rows,summary,manual){
  const out=[]
  for(const r of rows){
   const p=previews30.get(r.key)
   let next=changed30(r)
   if(summary&&next?.code==='new')next={...next,code:'watch'}
   if(summary&&!next&&r.code!=='watch'&&!p)next=r
   if(manual&&!next&&p&&!p.closed&&!p.reason&&Number.isFinite(r.price)&&(!rr34.checked||p.levels[8]>=1.5)){
    next={...r,wave:p.wave,levels:[r.price,...p.levels.slice(1)],code:'watch',reason:'Dự kiến',repeat:true}
   }
   if(next&&(manual||uncertain30.get(r.key)!==fingerprint30(next)||!uncertain30.has(r.key)))out.push(next)
  }
  return out
 }
 function clearReport14(){uncertain30.clear();retryAt30=0;reported=false;changedAt=Date.now();attempts.clear();reportLog.textContent=''}
 for(const el of [tg,tg29,key14])el.addEventListener(el===key14?'input':'change',clearReport14)
 for(const ev of ['begin14','end14'])root.addEventListener(ev,()=>{clearReport14();rows14=[];frameInfo.textContent=ev==='end14'?'Đã dừng quét':'Đang tải các khung…';receipts.clear()})
 async function report14(extra=false,manual=false){
  if(reporting)return
  if(!active29()){reportLog.textContent='Bật quét, Telegram riêng B14 và Telegram V34 trước.';return}
  if(!rows14.length||Date.now()-updated14>6000){reportLog.textContent='Chọn LONG hoặc SHORT theo khung và chờ cập nhật.';return}
  reporting=true;reported=true;retryAt30=0;reportBtn.disabled=true
  const signature=lastSet,stamp=changedAt
  const selected=select34(rows14,!extra,manual).slice(0,extra?10:60)
  const size=10
  let sent=0,inFlight=[]
  try{
   if(!selected.length){reportLog.textContent='V34 · Không có mục mới đủ điều kiện. Mở Trạng thái gửi từng khung để xem lý do.';return}
   for(let i=0;i<selected.length;i+=size){
    if(i)await new Promise(resolve=>setTimeout(resolve,1250))
    if(!active29()||stamp!==changedAt||signature!==lastSet)return
    const keys=new Set(selected.slice(i,i+size).map(r=>r.key))
    const batch=select34(rows14.filter(r=>keys.has(r.key)),!extra,manual)
    if(!batch.length)continue
    const records=batch.map(r=>[r.coin,r.tf,r.side,r.code,r.reason,r.levels??null,...(r.prior==null?[]:[r.prior])])
    reportLog.textContent='Đang gửi chi tiết… '+sent+'/'+selected.length
    inFlight=batch
    await send14('frames',{records})
    if(stamp!==changedAt||signature!==lastSet)return
    for(const r of batch){
     uncertain30.delete(r.key)
     if(r.repeat)continue
     if(r.code==='cancel'){
      const p=previews30.get(r.key)
      if(p)p.closed=true
     }else if(r.levels&&['watch','new','replace'].includes(r.code)){
      const [last,,,entry]=r.levels
      previews30.set(r.key,{wave:r.wave,expires:r.expires,levels:r.levels.slice(),last,touched:last===entry})
     }
    }
    save34()
    sent+=batch.length
   }
   reportLog.textContent='Telegram đã nhận chi tiết · '+sent+' lựa chọn · '+time(Date.now())
  }catch(e){
   if(stamp!==changedAt||signature!==lastSet)return
   retryAt30=Date.now()+Math.max(3000,(e.retry||5)*1000)
   if(!e.retry)for(const r of inFlight)uncertain30.set(r.key,fingerprint30(r))
   if(!extra&&e.retry&&!sent){reported=false;changedAt=Date.now()}
   reportLog.textContent='Đã gửi '+sent+'/'+selected.length+' · '+e.message+(e.retry?'':' · Kiểm tra Telegram trước khi gửi lại thủ công.')
  }
  finally{reporting=false;reportBtn.disabled=false}
 }
 reportBtn.onclick=()=>report14(false,true)
 function explain36(r,now){
  if(!tg.checked)return 'Tắt Telegram riêng B14'
  if(stop.disabled)return 'Đã dừng quét'
  if(!tg29.checked)return 'Tắt bản tin V34'
  if(r.current)return receipts.get(r.key)||'Đang kiểm tra tín hiệu V29'
  const p=previews30.get(r.key)
  if(retryAt30>now)return 'Tạm chờ sau lỗi gửi · xem nhật ký'
  if(uncertain30.has(r.key))return 'Chưa rõ kết quả gửi · kiểm tra Telegram'
  if(p?.reason&&!p.closed)return 'Chờ báo hủy · '+p.reason
  if(r.code==='end')return 'Kịch bản đã kết thúc'
  if(p&&r.wave<=p.wave)return p.closed?'Đã kết thúc · chờ sóng mới':'Đã gửi · giữ Entry '+Number(p.levels[3].toFixed(2))
  if(r.invalid||r.broken)return 'Vùng không còn hợp lệ'
  if(!r.levels||r.code!=='watch')return 'Chờ kịch bản có Entry'
  if(!Number.isFinite(r.wave))return 'Chờ dữ liệu sóng'
  if(rr34.checked&&!(r.levels[8]>=1.5))return 'Lọc R/R '+r.levels[8].toFixed(2)+' dưới 1,5'
  if(!reported&&now-changedAt<15000)return 'Chờ tổng hợp '+Math.ceil((15000-now+changedAt)/1000)+' giây'
  return reporting?'Đang xử lý bản tin':'Chờ gửi'
 }
 root.frames29=rows=>{
  const now=Date.now(),signature=rows.map(r=>r.key).join('|')
  if(lastSet!==signature){lastSet=signature;clearReport14()}
  updated14=now;rows14=rows
  const lines=rows.map(r=>r.coin+' '+r.tf+' '+r.side+' · '+r.reason+' · '+explain36(r,now))
  const info=rows.length?lines.join('\n'):'Chưa chọn khung và hướng LONG/SHORT.'
  if(frameInfo.textContent!==info)frameInfo.textContent=info
  if(!active29()||!rows.length)return
  for(const r of rows){
   if(r.current||r.code==='end'){
    const p=previews30.get(r.key)
    if(p&&!p.closed){p.closed=true;save34()}
    uncertain30.delete(r.key)
   }else observe34(r)
  }
  if(!reporting&&now>=retryAt30){
   if(!reported&&now-changedAt>=15000)void report14()
   else if(reported&&select34(rows,false,false).length)void report14(true)
  }
  for(const r of rows){
   if(r.current&&attempts.get(r.key)!==r.current.id)void root.sendSwing29(r.current)
  }
 }
 const pending29=new Set()
 const sent29=new Set()
 root.sosEnabled14=()=>tg.checked&&$('[data-sos14]').checked
 root.sendSwing29=async({id,text})=>{
  const sos=id.endsWith(':sos')
  const enabled=()=>tg.checked&&(sos?sos14:tg29).checked&&!stop.disabled
  if(!enabled())return
  const [,coin,frame,direction]=id.split(':'),key=coin+frame+':'+direction
  if(!sos)attempts.set(key,id)
  if(sent29.has(id)||pending29.has(id))return
  const log=$(sos?'[data-soslog14]':'[data-log29]')
  if(!/^trend14v29:(BTC|ETH|XAU):[0-9]+[mhd]:(LONG|SHORT):[0-9]+:(?:[1-79]|sos)$/.test(id)||!text.startsWith('BOT 14 V29 · ')){log.textContent='Sai định dạng V29 · '+key;return}
  const slot=(sos?'viet14.private.sos.':'viet14.private.v29.')+id.split(':').slice(1,4).join('.')
  try{const last=localStorage.getItem(slot)?.split(':')
   if(last&&+last[0]===+id.split(':')[4]&&(sos||+last[1]>=+id.at(-1))){if(!sos&&!receipts.has(key))receipts.set(key,'Đã báo trước đó');return}
  }catch{}
  pending29.add(id)
  if(!sos)receipts.set(key,'Đang gửi')
  try{
   const ack=await deliver14({id,text},enabled,Date.now()+(sos?10000:20000),log)
   sent29.add(id)
   if(!sos)receipts.set(key,(ack.duplicate?'Đã báo':'Đã gửi')+' '+time(Date.now()))
   if(sent29.size>500)sent29.delete(sent29.values().next().value)
   try{localStorage.setItem(slot,id.split(':').slice(-2).join(':'))}catch{}
   log.textContent=(ack.duplicate?' Đã gửi trước đó · ':sos?' Đã gửi SOS · ':' Đã gửi ')+text.split('\n')[0]+' · '+time(Date.now())
  }catch(e){if(!sos){receipts.set(key,'Lỗi · '+e.message)}log.textContent=(sos?' SOS · ':' V29 · ')+e.message}finally{pending29.delete(id)}
 }
 function mount(){if(!root.isConnected)document.getElementById('vietBot13')?.after(root)}
 const rememberBtn=$('[data-remember14]'),forgetBtn=$('[data-forget14]'),memoryLog=$('[data-memory14]')
 const initialHint=key14.placeholder,checkMemory=$('[data-checkmemory14]')
 // IndexedDB holds only an encrypted, expiring restore grant. The raw relay key is never persisted.
 async function vault31(mode,grant){
  if(!window.indexedDB||!window.crypto?.subtle)return null
  const db=await new Promise((resolve,reject)=>{
   const req=indexedDB.open('viet14.device31',1)
   req.onupgradeneeded=()=>req.result.createObjectStore('access')
   req.onerror=req.onblocked=()=>reject(Error('Kho trình duyệt không khả dụng'))
   req.onsuccess=()=>resolve(req.result)
  })
  try{
   let value
   if(mode==='save'){
    const k=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt'])
    const iv=crypto.getRandomValues(new Uint8Array(12))
    value={k,iv,body:await crypto.subtle.encrypt({name:'AES-GCM',iv},k,new TextEncoder().encode(grant))}
   }
   const item=await new Promise((resolve,reject)=>{
    const tx=db.transaction('access',mode==='read'?'readonly':'readwrite'),store=tx.objectStore('access')
    const request=mode==='save'?store.put(value,'b14'):mode==='read'?store.get('b14'):store.delete('b14')
    tx.oncomplete=()=>resolve(request.result)
    tx.onabort=tx.onerror=()=>reject(Error('Kho trình duyệt không khả dụng'))
   })
   if(mode==='read'&&item)return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:item.iv},item.k,item.body))
   return mode==='read'?null:true
  }finally{db.close()}
 }
 let memoryBusy=false
 async function memory14(action){
  if(memoryBusy)return
  memoryBusy=true
  rememberBtn.disabled=forgetBtn.disabled=checkMemory.disabled=true
  const before=key14.value
  memoryLog.textContent='Đang kiểm tra quyền B14…'
  if(action==='forget'){remembered=false;key14.value='';key14.dispatchEvent(new Event('input'));key14.placeholder=initialHint}
  try{
   let backed=false
   if(action==='forget'){
    const removed=await vault31('delete').catch(()=>false)
    await send14('forget')
    if(removed===false)throw Error('Chưa xóa được bản khôi phục trong trình duyệt.')
   }
   if(action==='remember'){
    const saved=await send14('remember')
    if(saved.backup)backed=await vault31('save',saved.backup).catch(()=>false)
    if(!backed)await vault31('delete').catch(()=>{})
   }
   let result=await send14('memory')
   if(!result.remembered&&action==='memory'){
    const grant=await vault31('read').catch(()=>null)
    if(grant){
     const ack=await send14('memory',{},grant)
     if(ack.restored)result=await send14('memory')
     else if(!ack.remembered)await vault31('delete').catch(()=>{})
    }
   }
   remembered=!!result.remembered
   key14.placeholder=remembered?'🔒 Đã ghi nhớ B14 · Không cần nhập lại':initialHint
   if(action==='remember'&&!remembered)throw Error('Chưa lưu được cookie. Hãy dùng cùng một cửa sổ Safari thường.')
   if(action==='forget'&&remembered)throw Error('Chưa xóa được quyền ghi nhớ. Hãy thử lại.')
   if(action==='remember'&&key14.value===before)key14.value=''
   memoryLog.textContent=remembered?'🔒 Đã ghi nhớ B14 · tối đa 30 ngày · Ô khóa để trống khi dùng khóa đã lưu.'+(action==='remember'&&!backed?' Chỉ lưu bằng cookie.':''):action==='forget'?'Đã quên khóa B14 và tắt gửi tự động.':'Chưa có quyền B14 trên trình duyệt này. Nhập khóa và bấm Ghi nhớ một lần.'
   rememberBtn.textContent=remembered?'Cập nhật khóa B14':'Ghi nhớ khóa B14'
   if(remembered&&!key14.value){
    if(wanted36&&!tg.checked){
     tg.checked=true;tg.dispatchEvent(new Event('change'))
    }
    status14.textContent=tg.checked?'Telegram riêng B14 đã bật':'Có thể bật Telegram riêng B14 hoặc gửi thử.'
   }
   if(!remembered&&!key14.value&&wanted36){wanted36=false;savePrefs36();show14()}
   if(!remembered&&!key14.value&&tg.checked){tg.checked=false;tg.dispatchEvent(new Event('change'))}
  }catch(e){memoryLog.textContent=(action==='forget'?'Chưa xác nhận xóa khóa. ':'')+e.message+' · Bấm Kiểm tra khóa đã lưu để thử lại.'}
  finally{memoryBusy=false;rememberBtn.disabled=forgetBtn.disabled=checkMemory.disabled=false}
 }
 rememberBtn.onclick=()=>memory14(remembered&&!key14.value.trim()?'memory':'remember')
 forgetBtn.onclick=()=>memory14('forget')
 checkMemory.onclick=()=>memory14('memory')
 window.addEventListener('pageshow',ev=>{if(ev.persisted)void memory14('memory')})
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!key14.value)void memory14('memory')})
 void memory14('memory')
 mount();setInterval(mount,3000)
 group.onchange=()=>custom.hidden=group.selectedIndex!==4

 const data=new Map(),interest=new Map(),cache=new Map(),events=[],storage='viet14.trend.v4'
 let history=[],run,ws,selected=''
 const valid=s=>typeof s==='string'&&/^[A-Z0-9_]{1,32}USDT$/.test(s)
 try{history=JSON.parse(localStorage.getItem(storage)||'[]').filter(x=>valid(x?.s)&&Number.isFinite(x.t)).slice(0,500)}catch{}
 const fmt=x=>x==null?'—':Number(x).toFixed(1),money=x=>x==null?'—':Math.round(x).toLocaleString('en-US'),time=t=>new Date(t).toLocaleString('vi-VN')
 const label=r=>names[r.state+3],dot=x=>x>0?'🟢':x<0?'🔴':'⚪'
 function log(){
  const done=history.filter(x=>x.hit!=null&&x.controlHit!=null&&x.oldHit!=null)
  $('[data-log]').innerText='Cùng mẫu · V4 đúng '+done.filter(x=>x.hit).length+'/'+done.length+' · V3 đúng '+done.filter(x=>x.oldHit).length+'/'+done.length+' · V2 đúng '+done.filter(x=>x.controlHit).length+'/'+done.length+'\n'+history.map(x=>time(x.t)+' '+x.s+' '+x.title+' · V3 '+(x.oldHit==null?'—':x.oldHit?'Đúng':'Sai')+' · V4 '+(x.hit==null?'—':x.hit?'Đúng':'Sai')+' · V2 '+(x.controlHit==null?'—':x.controlHit?'Đúng':'Sai')).join('\n')
 }
 log()
 function dualPanel(r,live=false){
  const line=(v,name)=>`<div data-lane="${name}" style="border-left:3px solid ${name==='LONG'?'#70dfc0':'#fb8997'};padding-left:9px;margin:8px 0">
   <b>${name}</b> · ${v.stage?v.stage+'/6 · ':''}${v.title}
   ${v.stage?'<br><small>Tiến trình '+v.reversal+'/100 · '+v.streak+' nến thuận chiều<br>Mốc '+v.edge+' · '+(live&&r.end===v.at?'tạm tính':time(v.at+1))+(v.memory?'<br>Ghi nhớ hấp thụ '+v.memory+'/100':'')+'</small>':''}
   ${v.invalid?'<br><small>'+(live?'Tạm tính · ':'')+v.invalid+'</small>':''}</div>`
  return `<div data-v4 class="b14scores"><strong>${live?'M15 LIVE · '+time(r.seen):'M15 đã đóng · '+time(r.end+1)}</strong>
   ${line(r.v4.long,'LONG')}${line(r.v4.short,'SHORT')}
   <small>Δ từng nến (%) · ${r.g.deltas.map(fmt).join(' → ')}<br>Cường độ dòng tiền ${r.g.flow??'—'}/100
   ${live?'<br>Nến chưa đóng · Có thể thay đổi':''}</small></div>`
 }
 function phasePanel(r,live=false){
  const v=r.v3
  return `<div class="b14scores" data-v3><strong>${live?'M15 LIVE · '+time(r.seen):'M15 đã đóng · '+time(r.end+1)}</strong><br>
   ${dot(v.bias)} ${v.stage?('Giai đoạn '+v.stage+'/6 · '):''}${v.title}<br>
   ${v.invalid?'<small>'+v.invalid+' · Hủy chu kỳ trước</small><br>':''}
   ${v.memory?'<b>Ghi nhớ hấp thụ '+(v.side>0?'bán':'mua')+' · '+v.memory+'/100</b><br><small>Mốc '+v.edge+' · '+(live&&v.at===r.end?'tạm thời':time(v.at+1))+'</small><br>':''}
   <small>Δ từng nến (%) · ${r.g.deltas.map(fmt).join(' → ')}<br>
   Cường độ dòng tiền ${r.g.flow??'—'}/100<br>
   ${v.streak} nến thuận chiều${live?' (tạm tính)':''}<br>
   ${v.stage?'Tiến trình đảo chiều '+(v.side>0?'tăng':'giảm')+' · '+v.reversal+'/100':''}
   ${live?'<br>Nến chưa đóng · Có thể thay đổi':''}</small></div>`
 }
 function panel(r,live=false){
  const g=r.g,dir=t=>t>0?'Tăng':t<0?'Giảm':'Ngang'
  const name=g.d<0?'bán':g.d>0?'mua':'—'
  const meter=(label,n,color)=>`<div class="b14meter"><span>${label}</span><span style="background:#29394c;border-radius:4px;overflow:hidden"><span style="display:block;height:7px;width:${n??0}%;background:${color}"></span></span><b>${n??'—'}</b></div>`
  return `<div class="b14scores"><strong>${live?'M15 LIVE · '+time(r.seen):'M15 đã đóng · Điểm /100'}</strong><br>
   ${g.early?dot(g.side)+' Theo dõi đảo chiều '+dir(g.side).toLowerCase():g.divergence?'Giá thử cực trị, áp lực '+name+' giảm':'Chưa đủ dấu hiệu đảo chiều'}
   ${meter('Xu hướng · '+dir(g.d),g.trend,'#8abafa')}
   ${meter('Dòng tiền '+(r.f>0?'+':r.f<0?'−':'≈0'),g.flow,r.f<0?'#fb8997':'#65dfbd')}
   ${meter('Hấp thụ '+name,g.absorption,'#b5a2ff')}
   ${meter('Cạn lực '+name,g.exhaustion,'#f7c66c')}
   ${meter('Đảo chiều · '+dir(g.side),g.reversal,'#70dfea')}
   <small>Δ từng nến (%) · ${g.deltas.map(fmt).join(' → ')}<br>
   ${g.drying?'Khối lượng '+name+' chủ động giảm 3 nến đóng. ':''}
   ${live?'Nến chưa đóng · Điểm có thể thay đổi.':''}</small></div>`
 }
 function draw(){
  const all=[...data.values()],top=(title,list)=>'<article><strong>'+title+'</strong><br>'+(list.slice(0,6).map(x=>'<button data-s="'+x.s+'">'+x.s.slice(0,-4)+' '+(x.mark||'')+x.score+'</button>').join(' ')||'—')+'</article>'
  const order=(a,b)=>b.score-a.score
  const rank=(check,live=false)=>all.flatMap(a=>{
   const r=live?a.live:a.m
   if(!r||live&&Date.now()>r.end)return []
   return [r.v4.long,r.v4.short].filter(check).map(v=>({s:a.s,mark:v.side>0?'↑':'↓',score:v.reversal}))
  }).sort(order)
  const x=data.get(selected)||all[0]
  if(!x){board.replaceChildren();return}
  const m=x.m
  const expanded=board.querySelector('[data-control]')?.open
  board.innerHTML=top('V4 · Xu hướng tăng',rank(v=>v.stage===6&&v.side>0))+
   top('V4 · Xu hướng giảm',rank(v=>v.stage===6&&v.side<0))+
   top('Theo dõi đảo chiều · M15',rank(v=>[3,4,5].includes(v.stage)))+
   top('V4 · LIVE đối chứng',rank(v=>v.early,true))+
   '<select aria-label="Xem mã">'+all.map(a=>'<option '+(a===x?'selected':'')+'>'+a.s+'</option>').join('')+'</select>'+
   `<article><strong>${x.s} · ${m.c} · M15</strong>
   <div data-flow><b>${x.flow.note}</b>${x.flow.oi==null?'':'<br><small>Giữa hai lượt · Δ '+fmt(x.flow.delta)+'% · OI '+x.flow.oi.toFixed(3)+'%</small>'}</div>
   ${dualPanel(m)}
   ${x.live&&Date.now()<=x.live.end?dualPanel(x.live,true):'<br>Chưa có nến LIVE hợp lệ'}
   <details data-control><summary>V3 + V2 · Đối chứng</summary><strong>V3 · Một chu kỳ</strong>
   ${phasePanel(m)}
   ${x.live&&Date.now()<=x.live.end?phasePanel(x.live,true):'<br>Chưa có nến LIVE hợp lệ'}
   <strong>V2 · ${dot(x.bias)} ${x.score}/100</strong><br>
   ${label(m)} · ${x.phase||'Đa khung'} · Đồng thuận ${x.score}/100
   ${x.live&&Date.now()<=x.live.end?panel(x.live,true):''}
   ${panel(m)}</details>
   <small>Xu hướng từng khung · Nến đã đóng</small>
   <table><thead><tr><th>Khung</th><th>Xu hướng</th><th>Δ %</th><th>RVOL</th></tr></thead><tbody>${x.rows.map(r=>'<tr><td>'+r.tf+'</td><td>'+dot(r.state)+' '+label(r)+'</td><td>'+fmt(r.f)+'</td><td>'+fmt(r.rv)+'</td></tr>').join('')}</tbody></table>
   <b>Dòng tiền M15 · ${fmt(m.prev)}% → ${fmt(m.f)}%</b><br>
   Mua ${money(m.buy)} · Bán ${money(m.sell)} USDT<br>CVD20 ${money(m.cvd)} · RVOL ${fmt(m.rv)}×<br>
   Râu dưới ${fmt(100*m.wick)}% · trên ${fmt(100*m.top)}% · ${m.absorb?'Có dấu hiệu hấp thụ '+(m.absorb>0?'bán':'mua'):'Nến này chưa có hấp thụ mới'}<br>
   <small>EMA 9–20 ${m.spread.toFixed(2)} ATR · MACD Hist ${m.mom.toFixed(2)} ATR · ${m.breakout?'Phá '+(m.breakout>0?'đỉnh':'đáy'):'Trong biên'}<br>OI ${money(x.totalOI)} · Δ OI ${x.oi==null?'chờ 2 mẫu':fmt(x.oi)+'%'} · Funding ${x.funding==null?'—':(100*x.funding).toFixed(4)+'%'} · Thanh lý ròng ${x.liq==null?(ws?.readyState===1?'chưa có mẫu':'chưa kết nối'):money(x.liq)+' USDT'}</small></article>`
  if(expanded)board.querySelector('[data-control]').open=true
 }
 board.onclick=e=>{if(e.target.dataset.s){selected=e.target.dataset.s;draw()}}
 board.onchange=e=>{selected=e.target.value;draw()}
 function stream(symbols,signal){
  const ticks=new Map(symbols.map(s=>[s,tape.state()])),connections=new Set(),timers=new Set()
  const sent=new Map(),queue=new Map(),recent=[],shadow=[]
  const key='viet14.v6.events'
  try{recent.push(...JSON.parse(localStorage.getItem(key)||'[]').filter(v=>typeof v==='string').slice(0,100))}catch{}
  const renderLog=()=>{$('[data-events]').innerText=recent.slice(0,100).join('\n')}
  renderLog();$('[data-shadow]').textContent='Chưa có thay đổi'
  let lastTick=Date.now()
  function connect(group,delay=1500){
   if(signal.aborted)return
   let socket,last=Date.now(),ended=false
   function restart(){
    if(ended)return
    ended=true;connections.delete(entry)
    for(const s of group)tape.reset(ticks.get(s))
    if(signal.aborted)return
    const id=setTimeout(()=>{timers.delete(id);connect(group,Math.min(30000,delay*2))},delay)
    timers.add(id)
   }
   const entry={stop(){restart();socket?.close()},check(now){if(now-last>20000)this.stop()}}
   try{
    const names=group.flatMap(s=>[s.toLowerCase()+'@aggTrade',s.toLowerCase()+'@kline_15m',...(['BTCUSDT','ETHUSDT','XAUUSDT'].includes(s)?[s.toLowerCase()+'@kline_5m']:[])])
    socket=new WebSocket('wss://fstream.binance.com/market/stream?streams='+names.join('/'))
    connections.add(entry)
    socket.onclose=restart
    socket.onerror=()=>entry.stop()
    socket.onmessage=e=>{
     if(ended||signal.aborted)return
     try{
      const d=JSON.parse(e.data).data
      if(!group.includes(d.s))return
      last=Date.now();delay=1500
      if(d.k?.i==='5m'){root.dispatchEvent(new CustomEvent('m5live',{detail:d}));return}
      tape.ingest(ticks.get(d.s),d,last)
     }catch{}
    }
   }catch{restart()}
  }
  function publish(s,event,r){
   const {kind,side,end}=event
   const text=(kind==='open'?dot(side):kind==='cancel'?'✖':'⚪')+' '+s.slice(0,-4)+' m15 '+(kind==='open'?'LIVE '+(side>0?'LONG':'SHORT')+' Δ '+fmt(r.prev)+'→'+fmt(r.windows[15].delta)+'%':kind==='cancel'?'HỦY '+(side>0?'LONG':'SHORT'):'HẾT LIVE')+' · '+(event.price??'—')+' · '+event.reason+' · B14 V6'
   recent.unshift(time(Date.now())+' · '+text);recent.length=Math.min(100,recent.length)
   try{localStorage.setItem(key,JSON.stringify(recent))}catch{}
   renderLog()
   if(kind==='end')return
   const enabled=()=>!signal.aborted&&tg.checked&&$('[data-live]').checked
   if(!enabled())return
   const job=(queue.get(s)||Promise.resolve()).then(async()=>{
    if(!enabled()||Date.now()>end||kind==='cancel'&&sent.get(s)!==end)return
    await deliver14({id:'trend14v6:'+s+':15m:'+end+':'+kind,text:'BOT 14 V6 · '+s+' · '+text},enabled,Math.min(end,Date.now()+20000),$('[data-tg]'))
    if(kind==='open')sent.set(s,end)
    if(!signal.aborted)$('[data-tg]').textContent='Đã gửi '+text
   }).catch(e=>{if(!signal.aborted)$('[data-tg]').textContent='Chưa xác nhận gửi '+s+' · '+e.message})
   queue.set(s,job)
  }
  function tick(){
   if(signal.aborted)return
   const now=Date.now(),current=data.has(selected)?selected:data.keys().next().value||symbols[0]
   for(const entry of connections)entry.check(now)
   let count=0,ready=0,focus
   const active=[]
   for(const [s,t] of ticks){
    if(now-lastTick>6000)tape.reset(t)
    const m=data.get(s)?.m
    if(m&&(!t.seed||m.end>=t.seed.end))t.seed=m
    const r=tape.sample(t,now),control=tape.step(t,r,now)
    if(control){
     const why=control.kind==='open'?'Báo':control.kind==='end'?'Hết nến':
      control.side*(r.k.c-control.edge)<0?'Hủy · phá mốc':control.side*r.windows[15].delta<=-10?'Hủy · Δ15s ngược':'Hủy · EMA9 và MACD'
     shadow.unshift(time(now)+' · '+s+' '+(control.side>0?'LONG':'SHORT')+' · '+why)
     shadow.length=Math.min(12,shadow.length)
     $('[data-shadow]').innerText=shadow.join('\n')
    }
    const event=tape.step6(t,r,now,m)
    if(['BTCUSDT','ETHUSDT','XAUUSDT'].includes(s))root.dispatchEvent(new CustomEvent('tape10',{detail:{s,r,x:data.get(s),at:now,active:t.live6?.side||0}}))
    if(event)publish(s,event,r)
    if(r.k)count++
    if(r.k&&r.hist!=null&&r.windows[300])ready++
    if(t.live6)active.push(s.slice(0,-4)+(t.live6.side>0?' ↑':' ↓')+(r.k&&r.windows[15]?'':' (chờ)'))
    if(s===current)focus=r
   }
   lastTick=now
   const r=focus
   $('[data-ws]').innerHTML=`<article><strong>V6 · ${current} · ${r.k?r.k.c:'—'}</strong><br>
    <small>${time(now)} · Có dữ liệu ${count}/${ticks.size} · Đủ 5 phút ${ready}</small><br>
    <b>${r.note}</b><br><small>${r.context||'Đang đồng bộ'} · V5 đối chứng · ${r.reason}</small><br>Đang theo dõi · ${active.join(' · ')||'—'}
    ${r.hist==null?'':`<br><small>Râu dưới ${fmt(r.wick*100)}% · trên ${fmt(r.top*100)}% · RVOL ${fmt(r.rv)}×<br>
     EMA9 ${r.ema.toPrecision(6)} · Hist ${r.hist.toPrecision(4)}<br>
     ${r.absorbed?'Có dấu hiệu hấp thụ':'Chưa rõ hấp thụ'} · ${r.support?'Dòng tiền dài hơn cùng chiều':'Chưa xác nhận dài hơn'}</small>`}
    <br><small>Giao dịch gộp lớn nhất 1s · ${compact(r.windows[1]?.largest)} USDT ${r.burst?'· Đột biến':''}<br>Δ 5s so với 15s · ${fmt(r.speed)} điểm %</small>
    <table><thead><tr><th>Kỳ</th><th>Mua</th><th>Bán</th><th>Δ %</th></tr></thead><tbody>
    ${tape.periods.map(n=>{
      const w=r.windows[n]
      return '<tr><td>'+(n<60?n+'s':n/60+'p')+'</td><td>'+compact(w?.buy)+'</td><td>'+compact(w?.sell)+'</td><td style="color:'+(w?.delta>0?'#70dfc0':w?.delta<0?'#fb8997':'inherit')+'">'+fmt(w?.delta)+'</td></tr>'
    }).join('')}</tbody></table><small>USDT · K nghìn, M triệu, B tỷ · — đang chờ mẫu</small></article>`
  }
  const compact=n=>n==null?'—':n>=1e9?fmt(n/1e9)+'B':n>=1e6?fmt(n/1e6)+'M':n>=1e3?fmt(n/1e3)+'K':money(n)
  for(let i=0;i<symbols.length;i+=40)connect(symbols.slice(i,i+40))
  const timer=setInterval(tick,1000)
  signal.addEventListener('abort',()=>{
   clearInterval(timer);for(const id of timers)clearTimeout(id)
   for(const entry of connections)entry.stop()
   $('[data-ws]').textContent='V6 đã dừng'
  },{once:true})
  tick()
 }
 function halt(){
  root.dispatchEvent(new Event('end14'))
  run?.abort();run=null;ws?.close();ws=null
  group.disabled=custom.disabled=start.disabled=false;stop.disabled=true;syncDock()
  msg.textContent='Đã dừng · Dữ liệu lần quét cuối'
 }
 stop.onclick=halt;window.addEventListener('pagehide',halt)
 start.onclick=async()=>{
  if(run)return
  document.dispatchEvent(new Event('sync14'))
  run=new AbortController()
  root.dispatchEvent(new Event('begin14'))
  const {signal}=run
  start.disabled=group.disabled=custom.disabled=true;stop.disabled=false;syncDock()
  data.clear();interest.clear();cache.clear();events.length=0;draw()
  $('[data-tg]').textContent=''
  $('[data-events]').textContent=''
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
   if(i===5)symbols=symbols.filter(s=>['BTCUSDT','ETHUSDT','XAUUSDT'].includes(s))
   else if(i===0||i===4){
    const wanted=i===0?['BTCUSDT','ETHUSDT']:custom.value.toUpperCase().split(/[,\s]+/).filter(Boolean).map(s=>s.endsWith('USDT')?s:s+'USDT')
    symbols=[...new Set(wanted)].filter(s=>symbols.includes(s))
   }else if(i<3)symbols=(await get('ticker/24hr')).filter(x=>symbols.includes(x.symbol)).sort((a,b)=>b.quoteVolume-a.quoteVolume).slice(0,i===1?10:50).map(x=>x.symbol)
   if(!symbols.length)throw Error('Không tìm thấy mã phù hợp')
   signal.throwIfAborted();socket();stream(symbols,signal)
   let round=0
   while(!signal.aborted){
    const begin=Date.now(),fund=new Map((await optional('premiumIndex')||[]).filter(x=>x.lastFundingRate!==''&&Number.isFinite(parseFloat(x.lastFundingRate))).map(x=>[x.symbol,+x.lastFundingRate]))
    let count=0,err=''
    round++
    for(const s of symbols){
     signal.throwIfAborted()
     msg.textContent='Vòng '+round+' · '+(++count)+'/'+symbols.length+' · '+s+' '+err
     try{
      const rows=[],now=Date.now();let live=null
      for(const tf of frames){
       const key=s+'|'+tf
       let r=cache.get(key)
       if(tf==='15m'||!r||now>=r.end+1+parseInt(tf)*({m:60000,h:3600000,d:86400000}[tf.at(-1)])){
        const raw=await get('klines?symbol='+s+'&interval='+tf+'&limit=499')
        signal.throwIfAborted()
        const sampled=Date.now()
        root.dispatchEvent(new CustomEvent('bars14',{detail:{s,tf,raw}}))
        r=read(raw,tf,sampled);cache.set(key,r)
        if(tf==='15m')live=preview(raw,sampled,r)
       }
       rows.push(r)
      }
      const oi=+(await optional('openInterest?symbol='+s))?.openInterest
      signal.throwIfAborted()
      const last=interest.get(s),delta=oi>0&&last?100*(oi/last-1):null
      if(oi>0)interest.set(s,oi)
      const samples=events.filter(e=>e.s===s&&e.t>Date.now()-300000)
      const x={s,live,totalOI:oi>0?oi:null,...combine(rows,delta,fund.get(s),samples.length?samples.reduce((a,e)=>a+e.n,0):null)}
      const before=data.get(s),m=x.m
      x.flow=flowView(before,x)
      data.set(s,x)
      let dirty=false
      for(const item of history)if(item.s===s&&item.hit==null&&item.bias&&item.t+900000===m.end+1){
       item.hit=(m.c-item.c)*item.bias>0;item.oldHit=item.old?(m.c-item.c)*item.old>0:null;item.controlHit=item.control?(m.c-item.c)*item.control>0:null;dirty=true
      }
      const v=m.v4.lead,old=before?.m.v4.lead
      const changed=before&&v&&(old?.stage!==v.stage||old?.side!==v.side)&&m.end-before.m.end===900000
      if(changed&&!history.some(a=>a.s===s&&a.t===m.end+1)){
       const title=dot(v.bias)+' '+v.title
       history.unshift({s,title,t:m.end+1,c:m.c,bias:v.bias,old:m.v3.bias,control:x.bias});history.length=Math.min(history.length,500);dirty=true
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
 const code='queueMicrotask(()=>('+mount14.toString()+')('+trend14.toString()+',relayRequest,'+tape14.toString()+'));\n'
 return html.replace(marker,()=>code+marker)
}
