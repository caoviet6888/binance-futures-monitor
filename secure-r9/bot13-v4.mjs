// Six independent paper books and one walk-forward selector.
// All trades share the V3 fill, stop, fee and trailing rules.
export function arena13({step,coins},settle){
 const names={A:'EMA vòng lớn',B:'MACD vòng lớn',C:'Hồi EMA20',D:'Bollinger phá siết',E:'Phân kỳ RSI',F:'Phá và kiểm tra lại'}
 const ids=Object.keys(names)
 const book=()=>({cash:1400,peak:1400,dd:0,locked:false,open:[],long:[0,0,0],short:[0,0,0]})
 function fresh(){
  return {last:null,books:Object.fromEntries([...ids,'AI'].map(k=>[k,book()])),memory:{},trades:[],notes:{}}
 }
 function detect({rows,f},i){
  const u=f[i],p=f[i-1],r=rows[i],prev=rows[i-1],result={}
  if(i<65||!u.ready||!(u.atr>0&&u.rv>=.25&&u.rv<=5))return result
  const delta=u.x[6]
  for(const [id,gap,line,ok] of [['A','emaGap','ema9',u.pe>=.65],['B','hist','dif',u.pm>=.12]]){
   const s=-Math.sign(u[gap])
   if(ok&&s&&p[gap]*u[gap]>0&&Math.abs(u[gap])<Math.abs(p[gap])&&
      s*(u[line]-p[line])>0&&s*(p[line]-f[i-2][line])<=0)result[id]=s
  }
  const side=u.regime
  if(side&&side*u.emaGap>0&&side*(prev.c-p.ema20)>0&&side*(r.c-u.ema20)>0&&
    side*((side>0?r.l:r.h)-u.ema20)<=0&&side*(r.c-r.o)>0)result.C=side
  // Compare the preceding band's width against 40 earlier closed bars.
  const widths=f.slice(i-41,i-1).map(v=>v.sd/v.mid).sort((a,b)=>a-b)
  if(p.sd/p.mid<=widths[9]&&u.sd/u.mid>p.sd/p.mid&&u.rv>=1.3){
   if(r.c>p.mid+2*p.sd&&delta>0)result.D=1
   if(r.c<p.mid-2*p.sd&&delta<0)result.D=-1
  }
  for(const s of [1,-1]){
   const k=s===1?'l':'h'
   const pivot=j=>[1,2].every(n=>s*(rows[j][k]-rows[j-n][k])<0&&s*(rows[j][k]-rows[j+n][k])<0)
   const t=i-2
   if(s*delta>0&&s*u.cvd>0&&pivot(t)){
    for(let j=t-4;j>=t-36;j--)if(pivot(j)){
     if(s*(rows[t][k]-rows[j][k])<0&&s*(f[t].x[3]-f[j].x[3])>.06)result.E=s
     break
    }
   }
   // Previous bar broke the 20-bar range. The just-closed bar must retest it.
   const range=rows.slice(i-21,i-1)
   const level=s>0?Math.max(...range.map(b=>b.h)):Math.min(...range.map(b=>b.l))
   if(s*(prev.c-level)>0&&s*(r[k]-level)<=0&&s*(r.c-level)>0&&s*delta>0)result.F=s
  }
  return result
 }
 function score(values=[]){
  if(values.length<15)return null
  const avg=a=>a.reduce((s,x)=>s+x,0)/a.length
  const train=values.slice(0,-5),test=values.slice(-5)
  const a=avg(train),b=avg(test)
  if(!(a>0&&b>0))return null
  const mean=avg(values),se=Math.sqrt(avg(values.map(x=>(x-mean)**2))/(values.length-1))
  const rank=Math.min(a,b,mean-se)
  return rank>0?rank:null
 }
 const group=p=>[p.id,p.coin,p.side].join('/')
 function finish(w,models,i,record,live){
  for(const [key,b] of Object.entries(w.books)){
   const remain=[]
   for(const p of b.open){
    const z=settle(p,models[p.coin].rows[i])
    if(!z){remain.push(p);continue}
    if(key!=='AI'){
     const a=w.memory[group(p)]??=[]
     a.push(z.net)
     if(a.length>30)a.shift()
    }
    if(!record||z.prime)continue
    const stats=z.side>0?b.long:b.short
    stats[0]+=+(z.net>0);stats[1]++;stats[2]+=z.net
    b.cash+=z.net
    w.trades.push({...z,book:key})
   }
   b.open=remain
   b.peak=Math.max(b.peak,b.cash)
   b.dd=Math.max(b.dd,1-b.cash/b.peak)
   if(b.dd>=.03){
    b.locked=true
    b.open=remain.filter(p=>p.o!=null)
   }
  }
  if(live&&w.trades.length>2000)w.trades=w.trades.slice(-2000)
 }
 function enter(w,coin,end,atr,signals,prime){
  const picks=[],ai=w.books.AI
  for(const id of ids){
   const side=signals[id],b=w.books[id]
   if(!side||b.locked||b.open.some(p=>p.coin===coin))continue
   const p={coin,id,side,signal:end,t:end+step,k:6,atr,prime}
   b.open.push(p)
   const past=w.memory[group(p)]||[],rank=score(past)
   if(rank!=null&&!prime)picks.push({...p,rank,n:past.length})
  }
  if(prime)return
  const best=picks.sort((a,b)=>b.rank-a.rank)[0]
  if(ai.locked)w.notes[coin]='Khóa 3%'
  else if(ai.open.some(p=>p.coin===coin))w.notes[coin]='Đang có vị thế'
  else if(best){
   ai.open.push(best);w.notes[coin]=best.id
  }else w.notes[coin]=Object.keys(signals).length?'Chưa có mẫu đạt chuẩn hoặc ví đang bận':'Chưa có tín hiệu'
 }
 function run(w,models,live=false){
  const rows=models.BTC.rows,last=rows.length-1
  if(!rows.length||models.ETH.rows.length!==rows.length||rows.some((r,i)=>r.t!==models.ETH.rows[i].t||(i&&r.t!==rows[i-1].t+step)))throw Error('Nến V4 lệch giờ')
  const first=live&&w.last==null
  if(w.last!=null&&rows[0].t>w.last&&Object.values(w.books).some(b=>b.open.length))throw Error('Thiếu nến để xử lý vị thế V4')
  for(let i=0;i<=last;i++){
   const end=rows[i].t+step
   if(w.last!=null&&end<=w.last)continue
   const prime=first&&i<last
   finish(w,models,i,!prime,live)
   if(first&&i===last)for(const b of Object.values(w.books))b.open=[]
   if(!live||first||i===last){
    for(const coin of coins)enter(w,coin,end,models[coin].f[i].atr,detect(models[coin],i),prime)
   }
   w.last=end
  }
  return w
 }
 return {fresh,run,detect,score,enter,names}
}

export function viewArena13(root,lab){
 const box=root.querySelector('[data-v4]'),key='viet13.paper.v4'
 box.innerHTML=`<section style="background:#11263a;padding:10px;border-radius:12px;border:1px solid #356282">
 <b style="color:#78dfff">V4 · Sáu chiến lược BTC / ETH</b>
 <small>Ví AI chọn riêng cho từng mã · 1.400 USD mỗi ví mô phỏng</small>
 <div data-v4live></div><div data-v4back></div>
 <button type="button">CSV lệnh V4</button>
 <details><summary>Cách chọn và giới hạn V4</summary>
 <small>A và B tìm EMA9 hoặc DIF đổi hướng sau khi tách xa. C tìm hồi EMA20 theo xu hướng. D yêu cầu dải Bollinger siết và phá với RVOL ≥1,3. E dùng hai cực trị đã xác nhận, phân kỳ RSI và dòng tiền. F yêu cầu phá biên 20 nến rồi kiểm tra lại.
 <br>Mỗi ví thử độc lập 10 USD/lệnh, tối đa một vị thế mỗi mã. Chờ một nến M5 trước khi vào, giữ tối đa 30 phút. SL 1 ATR, TP 2 ATR, dời SL sau khi đi thuận 1 ATR. Ưu tiên SL khi chạm cả hai. Chi phí 0,14% hai chiều, chưa tính funding. Khóa lệnh mới khi vốn đã chốt giảm 3% từ đỉnh.
 <br>AI dùng tối đa 30 lệnh đã đóng cùng mã, chiều và chiến lược. Cần ít nhất 10 lệnh học và 5 lệnh kiểm tra gần nhất. Hai nhóm đều phải lãi trung bình sau phí. Điểm là số nhỏ nhất trong hai mức trung bình và trung bình chung trừ một sai số chuẩn. Chỉ chọn điểm dương cao nhất trong các tín hiệu mới đủ điều kiện. Đây là tiêu chí thử nghiệm. Kết quả ví AI chỉ tính lệnh sau khi chọn.
 <br>Lịch sử dùng 4.000 nến mỗi mã. Theo dõi học ban đầu trên 2.000 nến, không cộng lãi quá khứ vào ví. Dùng chung công tắc V2/V3. Chỉ mở một tab. Không tạo tín hiệu mới lúc đóng trang. CSV giữ 2.000 lệnh theo dõi gần nhất và lần kiểm tra lịch sử trong tab.</small></details></section>`
 const now=box.querySelector('[data-v4live]'),past=box.querySelector('[data-v4back]'),csv=box.querySelector('button')
 const cash=x=>Number(x).toFixed(2),rate=x=>(100*x).toFixed(2)+'%'
 const label=key=>key==='AI'?'AI chọn':lab.names[key]
 let live,back
 function render(w,title){
  const a=w.books.AI
  const row=(id,b)=>{
   const {long:l,short:s}=b,n=l[1]+s[1],profit=b.cash-1400
   return '<tr><td>'+id+(b.locked?' 🔒':'')+'</td><td>'+ (+l[0]+ +s[0])+'/'+n+'</td><td style="color:'+(profit<0?'#ffacb2':profit>0?'#6ee8ce':'inherit')+'">'+cash(profit)+'</td><td>'+rate(b.dd)+'</td></tr>'
  }
  const position=p=>p.coin.replace(/[^A-Z]/g,'')+' '+(p.side===1?'🟢 LONG':'🔴 SHORT')+' · '+String(p.id).replace(/[^A-F]/g,'')+' · '+(p.o==null?'Chờ giá mở '+new Date(p.t).toLocaleTimeString('vi-VN'):Number(p.o)+' · SL '+cash(p.stop)+' · TP '+cash(p.target))
  const lines=Object.keys(lab.names).concat('AI')
  return '<section><b>'+title+'</b><small>'+(w.last?new Date(w.last).toLocaleString('vi-VN'):'Chưa chạy')+'</small>'+
   '<b>AI · '+cash(a.cash)+' USD</b>'+
   ['BTC','ETH'].map(c=>{
    const p=a.open.find(x=>x.coin===c)
    return '<div>'+(p?position(p):c+' · '+(a.locked?'Khóa 3%':String(w.notes[c]||'Chờ').replace(/[<>&]/g,'')))+'</div>'
   }).join('')+
   '<table><tr><th>Ví</th><th>Thắng/N</th><th>Lãi USD</th><th>Sụt tối đa</th></tr>'+lines.map(k=>row(k,w.books[k])).join('')+'</table>'+
   '<details><summary>LONG / SHORT và vị thế từng ví</summary>'+lines.map(k=>{
    const b=w.books[k]
    const line=z=>Number(z[0])+'/'+Number(z[1])+' · '+cash(z[2])+' USD'
    return '<section><b>'+k+' · '+label(k)+' · '+cash(b.cash)+' USD</b><small>🟢 LONG '+line(b.long)+'<br>🔴 SHORT '+line(b.short)+'</small>'+b.open.map(position).join('<br>')+'</section>'
   }).join('')+'</details></section>'
 }
 function controls(){csv.disabled=!live?.trades.length&&!back?.trades.length}
 try{
  live=JSON.parse(localStorage.getItem(key)||'null')||lab.fresh()
  now.innerHTML=render(live,'Theo dõi')
 }catch{live=null;now.textContent='Không đọc được ví V4'}
 controls()
 csv.onclick=()=>{
  const cols=['book','id','coin','side','signal','t','due','o','exit','reason','net','rank','n']
  const out=['source,'+cols.join(',')]
  for(const [src,w] of [['history',back],['forward',live]])for(const z of w?.trades||[])out.push(src+','+cols.map(k=>String(z[k]??'').replace(/[^A-Za-z0-9.-]/g,'')).join(','))
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([out.join('\n')],{type:'text/csv'}));a.download='bot13-v4.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
 return (models,history)=>{
  try{
   if(history){
    back=lab.run(lab.fresh(),models)
    past.innerHTML=render(back,'Lịch sử · kiểm tra cuốn chiếu')
   }else if(live){
    const next=lab.run(structuredClone(live),models,true)
    localStorage.setItem(key,JSON.stringify(next));live=next;now.innerHTML=render(live,'Theo dõi')
   }
   controls()
  }catch(e){(history?past:now).textContent='V4 tạm dừng · '+e.message}
 }
}
