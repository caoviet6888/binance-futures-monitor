// All decisions use completed bars. Pending orders wait for a full boundary
// after detection, so a late browser refresh cannot backdate an entry.
export function experiment13({step,coins,periods,cost}){
 function fresh(){
  return {last:null,cash:1400,peak:1400,dd:0,locked:false,open:[],samples:{},trades:[],count:0,wins:0,why:{},oi:{},runs:0}
 }
 function candidate(m,i){
  const u=m.f[i],s=u.turn
  if(!u.ready||!u.atr)return 'Chờ dữ liệu H4'
  if(!u.wide)return 'Vòng hẹp'
  if(!s)return 'Chờ hai đường cùng vòng lại'
  if(!(u.rv>=.25&&u.rv<=5))return 'Khối lượng bất thường'
  if(s*u.x[6]<=0&&s*u.x[7]<=0)return 'Dòng tiền chưa xác nhận'
  for(let j=i-1;j>=0;j--){
   const v=m.f[j]
   if(!v.ready||!v.wide||v.turn!==s)break
   if(v.rv>=.25&&v.rv<=5&&(s*v.x[6]>0||s*v.x[7]>0))return 'Đã xét lần quay đầu này'
  }
  return ''
 }
 function settle(p,bar){
  if(bar.t<p.t)return
  const s=p.side
  if(p.o==null){
   p.o=bar.o
   p.stop=p.o-s*p.atr
   p.target=p.o+s*2*p.atr
  }
  const high=s>0?bar.h:bar.l,low=s>0?bar.l:bar.h
  let exit,reason
  if(s*(bar.o-p.stop)<=0){exit=bar.o;reason=p.trail?'TRAIL':'SL'}
  else if(s*(bar.o-p.target)>=0){exit=p.target;reason='TP'}
  else if(s*(low-p.stop)<=0){exit=p.stop;reason=p.trail?'TRAIL':'SL'}
  else if(s*(high-p.target)>=0){exit=p.target;reason='TP'}
  else if(bar.t+step>=p.t+p.k*step){exit=bar.c;reason='TIME'}
  else{
   // Today's extreme only moves the stop on the following bar.
   if(s*(high-p.o)>=p.atr){
    const next=high-s*p.atr
    if(s*(next-p.stop)>0){p.stop=next;p.trail=true}
   }
   return
  }
  return {...p,exit,reason,due:bar.t+step,net:10*(s*(exit/p.o-1)-cost)}
 }
 function sample(state,coin,side,k){
  const id=[coin,side,k].join('/')
  return state.samples[id]??={coin,side,k,n:0,sum:0,wins:0}
 }
 function choose(state,coin,side){
  return periods.map(k=>sample(state,coin,side,k)).filter(b=>b.n>=10&&b.sum>0)
   .sort((a,b)=>b.sum/(b.n+10)-a.sum/(a.n+10))[0]
 }
 function closeBar(state,models,i){
  const pending=[]
  for(const p of state.open){
   const z=settle(p,models[p.coin].rows[i])
   if(!z){pending.push(p);continue}
   if(p.shadow){
    const b=sample(state,p.coin,p.side,p.k)
    b.n++;b.sum+=z.net;b.wins+=+(z.net>0)
   }else{
    state.cash+=z.net;state.count++;state.wins+=+(z.net>0)
    state.trades.push(z)
   }
  }
  state.open=pending
  state.peak=Math.max(state.peak,state.cash)
  state.dd=Math.max(state.dd,1-state.cash/state.peak)
  if(state.dd>=.03){
   state.locked=true
   state.open=pending.filter(p=>p.shadow||p.o!=null)
  }
 }
 function observe(state,models,i,mode,signals){
  const end=models.BTC.rows[i].t+step
  for(const coin of coins){
   const m=models[coin],u=m.f[i],side=u.turn
   let reason=candidate(m,i)
   const live=signals?.[coin],old=state.oi[coin]
   if(live){
    state.oi[coin]={end,value:live.interest}
    if(!reason&&side*live.b.imb<-.35)reason='Sổ lệnh ngược chiều'
    if(!reason&&old?.end===end-step&&live.interest<old.value*.998&&side*u.x[6]<=0)reason='OI giảm và lực chủ động ngược chiều'
   }
   if(!reason){
    const seed={coin,side,t:end+step,atr:u.atr,signal:end}
    // Shadow exits provide labels even while no funded trade is eligible.
    for(const k of periods){
     if(!state.open.some(p=>p.shadow&&p.coin===coin&&p.k===k))state.open.push({...seed,k,shadow:true})
    }
    const best=choose(state,coin,side)
    if(!best)reason='Chờ ≥10 mẫu cùng chiều có lãi trung bình'
    else if(mode==='learn')reason='Học lịch sử'
    else if(!state.open.some(p=>!p.shadow&&p.coin===coin)&&!state.locked){
     state.open.push({...seed,k:best.k,shadow:false,n:best.n,mean:best.sum/best.n})
    }
   }
   state.why[coin]=reason
  }
 }
 function run(state,models,signals=null){
  const rows=models.BTC.rows,last=rows.length-1
  if(!rows.length||rows.length!==models.ETH.rows.length||rows.some((r,i)=>r.t!==models.ETH.rows[i].t||(i&&r.t!==rows[i-1].t+step)))throw Error('Dữ liệu V3 lệch giờ')
  if(state.last!=null&&rows[0].t>state.last){
   if(state.open.some(p=>!p.shadow))throw Error('Thiếu nến để xử lý vị thế V3')
   state.open=[]
  }
  for(let i=0;i<=last;i++){
   const end=rows[i].t+step
   if(state.last!=null&&end<=state.last)continue
   closeBar(state,models,i)
   if(!signals)observe(state,models,i,'history')
   else if(i===last)observe(state,models,i,'live',signals)
   else if(!state.runs)observe(state,models,i,'learn')
   state.last=end
  }
  state.runs++
  if(signals)state.trades=state.trades.slice(-1000)
  return state
 }
 return {fresh,run,settle,choose,candidate}
}

export function view13(root,lab){
 const box=root.querySelector('[data-v3]'),key='viet13.paper.v3'
 box.innerHTML=`<section style="border:1px solid #38635e;padding:10px;border-radius:12px;background:#102a31">
 <b style="color:#79f6d4">V3 · Đỉnh và đáy · Ví riêng</b>
 <small>Dùng chung nút Theo dõi và Dừng với V2. Chỉ mô phỏng trong tab này.</small>
 <div data-current></div><div data-compare></div>
 <button type="button">CSV lệnh V3</button>
 <details><summary>Quy tắc V3</summary><small>
 EMA và MACD vòng lớn cùng thu hẹp. Lấy lần đầu đủ điều kiện dòng tiền trong nhịp quay đầu. Delta mua bán hoặc CVD20 xác nhận. Khi theo dõi, chặn lệch sổ ngược trên 35% hoặc OI giảm hơn 0,2% kèm delta ngược. Lịch sử không có hai bộ lọc trực tiếp này.
 <br>Thử độc lập 5/15/30/60 phút trên mẫu qua lọc. Mỗi mã và chiều cần ≥10 kết quả đã đóng cho kỳ xét. Chọn kỳ có tổng lãi dương cao nhất sau khi chia cho số mẫu cộng 10. Các mẫu thử không trừ vốn. Không dùng kết quả tương lai.
 <br>Vào 10 USD ở giá mở nến M5 sau một nến chờ. SL 1 ATR, TP 2 ATR. Khi đi thuận 1 ATR, dời SL cách đỉnh hoặc đáy 1 ATR từ nến sau. Nếu chạm cả hai trong nến, ưu tiên SL. Chi phí hai chiều 0,14%, chưa tính funding. Khóa lệnh mới nếu vốn đã chốt giảm 3% từ đỉnh.
 <br>V3 học ban đầu từ nến tải về. Khi mở lại trang, xử lý lệnh đã ghi theo nến đã đóng trong dữ liệu còn đủ. Không quét nền. Tối đa 1.000 lệnh theo dõi gần nhất trong CSV.</small></details></section>`
 const live=box.querySelector('[data-current]'),back=box.querySelector('[data-compare]'),btn=box.querySelector('button')
 const esc=v=>String(v).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))
 const money=x=>x.toFixed(2),pct=x=>(100*x).toFixed(2)+'%'
 let current,history
 function table(state){
  const buckets=Object.values(state.samples)
  return '<details><summary>Mẫu sau lọc · không trừ vốn</summary><table><tr><th>Mã</th><th>Kỳ</th><th>Thắng/N</th><th>TB ròng</th></tr>'+
   buckets.filter(b=>b.n).map(b=>'<tr><td>'+esc(b.coin)+(b.side>0?' ↑':' ↓')+'</td><td>'+b.k*5+'p</td><td>'+Number(b.wins)+'/'+Number(b.n)+'</td><td>'+pct(b.sum/b.n/10)+'</td></tr>').join('')+'</table></details>'
 }
 function line(name,balance,dd,wins,n){
  return '<tr><td>'+name+'</td><td>'+wins+'/'+n+'</td><td>'+money(balance-1400)+'</td><td>'+pct(dd)+'</td></tr>'
 }
 function render(){
  const w=current
  live.innerHTML=(w.last?'<small>Cập nhật đến '+new Date(w.last).toLocaleString('vi-VN')+'</small>':'')+'<b>'+money(w.cash)+' USD</b> · Lãi/lỗ '+money(w.cash-1400)+' USD<br>Thắng '+Number(w.wins)+'/'+Number(w.count)+' · Sụt giảm tối đa '+pct(w.dd)+(w.locked?' · KHÓA 3%':'')+
   ['BTC','ETH'].map(coin=>{
    const p=w.open.find(x=>x.coin===coin&&!x.shadow)
    return '<div>'+coin+' · '+(p?(p.side>0?'🟢 LONG':'🔴 SHORT')+' '+p.k*5+'p · '+(p.o==null?'Chờ nến xác nhận giá mở '+new Date(p.t).toLocaleTimeString('vi-VN'):Number(p.o)+' · SL '+p.stop.toFixed(2)+' · TP '+p.target.toFixed(2)):w.locked?'Đã khóa':esc(w.why[coin]||'Chưa theo dõi'))+'</div>'
   }).join('')+table(w)
  btn.disabled=!history?.trades.length&&!current.trades.length
 }
 try{current=JSON.parse(localStorage.getItem(key)||'null')||lab.fresh();render()}catch{live.textContent='Không đọc được ví V3';current=null}
 btn.onclick=()=>{
  const cols=['coin','side','signal','t','due','k','o','exit','stop','target','reason','net','n','mean']
  const lines=['source,'+cols.join(',')]
  for(const [src,w] of [['history',history],['forward',current]])for(const z of w?.trades||[])lines.push(src+','+cols.map(k=>String(z[k]).replace(/[^A-Za-z0-9.-]/g,'')).join(','))
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/csv'}));a.download='bot13-v3.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
 return (models,signals,r)=>{
  try{
   if(r){
    history=lab.run(lab.fresh(),models)
    const h=history
    back.innerHTML='<section><b>Lịch sử · cùng 4.000 nến mỗi mã</b><table><tr><th>Bản</th><th>Thắng/N</th><th>Lãi USD</th><th>Sụt tối đa</th></tr>'+
     line('V2',r.balance,r.dd,r.trades.filter(x=>x.net>0).length,r.trades.length)+line('V3',h.cash,h.dd,h.wins,h.count)+'</table><small>Chỉ tính lệnh đã đóng. V3 còn '+h.open.filter(x=>!x.shadow).length+' lệnh mở hoặc chờ.</small>'+table(h)+'</section>'
    btn.disabled=!history.trades.length&&!current?.trades.length
   }else{
    if(!current)return
    const next=lab.run(structuredClone(current),models,signals)
    localStorage.setItem(key,JSON.stringify(next));current=next;render()
   }
  }catch(e){(r?back:live).textContent='V3 tạm dừng · '+e.message}
 }
}
