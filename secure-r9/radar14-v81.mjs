export function engine81(){
const frames=['1m','3m','5m','15m','1h','4h','6h','8h','12h','1d'],coins=['BTC','ETH','XAU'],avg=a=>a.reduce((s,v)=>s+v,0)/a.length,sg=Math.sign,abs=Math.abs,clip=x=>Math.max(-1,Math.min(1,x)),dir=d=>d>0?'LONG':d<0?'SHORT':'CHỜ'
function study(a){
 const rows=[],E={},ribbon=[5,7,9,15,20,50],smooth=(k,x,n,b=2/(n+1))=>E[k]=(E[k]??x)*(1-b)+x*b
 let top,bot,st=-1,sum=0,vol=0,day,ob,hi=[],lo=[],dx=0
 for(let i=0;i<a.length;i++){
 let [t,o,h,l,c,v,T,b]=a[i],p=rows.at(-1),pc=p?.c??c,u=c-pc,day0=Math.floor(t/86400000)
 if(day!==day0){sum=vol=0;day=day0}
 sum+=v*(h+l+c)/3;vol+=v
 let vw=vol?sum/vol:c,ema=ribbon.map(n=>smooth(n,c,n)),[e5,e7,e9,e15,e20,e50]=ema
 let tr=Math.max(h-l,abs(h-pc),abs(l-pc)),atr=smooth('tr',tr,14,1/14)||c*1e-8,band=3*smooth('st',tr,10,.1),mid=(h+l)/2
 top=top==null||pc>top?mid+band:Math.min(top,mid+band)
 bot=bot==null||pc<bot?mid-band:Math.max(bot,mid-band)
 st=st<0&&c>top?1:st>0&&c<bot?-1:st
 let gain=smooth('g',Math.max(u,0),14,1/14),loss=smooth('l',Math.max(-u,0),14,1/14),r=gain+loss?100*gain/(gain+loss):50
 let m=smooth(12,c,12)-smooth(26,c,26),f=smooth(8,c,8)-smooth(17,c,17),hist=m-smooth('s',m,9),fast=f-smooth('q',f,9)
 let w=rows.slice(-20),cs=w.slice(-19).map(x=>x.c).concat(c),ma=avg(cs),sd=Math.sqrt(avg(cs.map(x=>(x-ma)**2))),rv=v/(avg(w.map(x=>x.v))||1),delta=v?2*b/v-1:0
 let H=Math.max(...w.map(x=>x.h),h*0),L=Math.min(...w.map(x=>x.l),Infinity),bos=i<20?0:c>H?1:c<L?-1:0,sweep=i<20?0:+(l<L&&c>L)-+(h>H&&c<H)
 if(ob&&(ob.d>0?c<ob.l:c>ob.h))ob=null
 let touch=ob&&i-ob.i<=30&&l<=ob.h&&h>=ob.l?ob.d:0
 if(bos){let z=w.slice().reverse().find(x=>(x.c-x.o)*bos<0);if(z)ob={d:bos,h:z.h,l:z.l,i}}
 let gap=i<2?0:l>rows[i-2].h?1:h<rows[i-2].l?-1:0
 let fan=ema.every((x,j)=>!j||x<ema[j-1])?1:ema.every((x,j)=>!j||x>ema[j-1])?-1:0
 let plus=h-(p?.h??h),minus=(p?.l??l)-l,up=smooth('up',plus>minus&&plus>0?plus:0,14,1/14),dn=smooth('dn',minus>plus&&minus>0?minus:0,14,1/14)
 dx=smooth('dx',100*abs(up-dn)/(up+dn||1),14,1/14)
 let group=w.slice(-13),max=Math.max(h,...group.map(x=>x.h)),min=Math.min(l,...group.map(x=>x.l)),raw=100*(c-min)/(max-min||1),k=avg([raw,...group.slice(-2).map(x=>x.raw)]),d=avg([k,...group.slice(-2).map(x=>x.k)])
 let cv=delta*v,flow=w.slice(-9).reduce((s,x)=>s+x.cv,cv)/(w.slice(-9).reduce((s,x)=>s+x.v,v)||1)
 if(i>=5){
 let z=rows[i-2],g=w.slice(-4)
 if(z.h>h&&g.every(x=>x===z||x.h<z.h))hi.push(z)
 if(z.l<l&&g.every(x=>x===z||x.l>z.l))lo.push(z)
 }
 function div(list,s,key){
 let [x,y]=list.slice(-2),q=s>0?'l':'h'
 return y&&i-y.i<=6&&s*(y[q]-x[q])<0&&s*(y[key]-x[key])>0?s:0
 }
 let divergence=key=>div(lo,1,key)+div(hi,-1,key)
 function broken(list,s){
 let [x,y]=list.slice(-2),q=s>0?'h':'l'
 if(!y||i-y.i>24||s*(y[q]-x[q])>=0||s*(y.r-x.r)>=0)return 0
 let line=(key,j)=>y[key]+(j-y.i)*(y[key]-x[key])/(y.i-x.i)
 return s*(c-line(q,i))>0&&s*(r-line('r',i))>0&&s*(pc-line(q,i-1))<=0&&s*(p.r-line('r',i-1))<=0?s:0
 }
 let dbl=broken(hi,1)+broken(lo,-1),cross=p&&sg(e5-e20)!==sg(p.e5-p.e20)?sg(e5-e20):0
 let wick=(Math.min(o,c)-l-h+Math.max(o,c))/(h-l||1),eng=p&&u*(p.c-p.o)<0&&abs(c-o)>abs(p.c-p.o)&&sg(u)*(c-p.o)>0&&sg(u)*(o-p.c)<=0?sg(u):0
 let bias=sg(e20-e50)===st?st:0
 let X=[fan,st,cross===st?cross:0,(e5-e20)/atr,(e9-e15)/atr,(e7-e20)/atr,(e9-ma)/atr,(e20-(rows[i-4]?.e20??e20))/atr,(c-ma)/(2*sd||1),(c-vw)/(2*atr),(r-50)/35,m/atr,hist*3/atr,fast*3/atr,(hist-(p?.hist??0))*6/atr,rv-1,delta*2,flow*3,bos,sweep,touch,gap,wick,eng,divergence('r'),divergence('m'),dbl,dx/50,sg(up-dn)*(dx>25), (k-d)/20,(c-o)/atr].map(clip)
 rows.push({i,t,T,o,h,l,c,v,cv,flow,rv,ema,e5,e20,atr,ma,r,m,hist,fast,raw,k,d,dx,fan,bias,st,bos,touch,sweep,dbl,X})
 }
 return rows
}
// Simulate entry only at next open. A stop takes precedence on an ambiguous bar.
function paper(R,i,s){
 let e=R[i+1].o,risk=1.5*R[i].atr,sl=e-s*risk,tp=e+2*s*risk
 for(let j=i+1;j<=i+6;j++){
 let {o,h,l,c}=R[j],exit=s*(o-sl)<=0?o:s*(o-tp)>=0?tp:s>0?l<=sl?sl:h>=tp?tp:null:h>=sl?sl:l<=tp?tp:null
 if(exit!==null||j===i+6){exit??=c;return s*(exit-e)/risk-.0006*(e+exit)/risk}
 }
}
function model(a){
 let R=study(a),n=R.length
 for(let i=80;i<n-6;i++)R[i].pnl=[paper(R,i,1),paper(R,i,-1)]
 function predict(i){
 let near=[]
 for(let j=80;j<=i-6;j++){
 let y=R[j].X,dist=0
 for(let k=0;k<y.length;k++)dist+=(R[i].X[k]-y[k])**2
 near.push([dist,j])
 }
 near.sort((a,b)=>a[0]-b[0])
 let pool=[]
 for(let [,j] of near){if(pool.every(k=>abs(k-j)>=6))pool.push(j);if(pool.length===20)break}
 let [long,short]=[0,1].map(k=>avg(pool.map(j=>R[j].pnl[k]))),z=R[i],s=long>short?1:-1
 let reason=Math.max(long,short)<.1?'Lợi thế mẫu dưới 0,10R':z.bias!==s?'EMA 20/50 và Supertrend chưa cùng hướng dự kiến':s*z.flow<=0?'Dòng tiền 10 nến chưa xác nhận':s*z.hist<0&&s*z.fast<0?'Cả hai MACD ngược hướng':'Đủ điều kiện mô phỏng'
 return {s:reason.startsWith('Đủ')?s:0,long,short,reason,pool}
 }
 let log=[]
 for(let i=240;i<n-6;i+=6){let {s}=predict(i);log.push([R[i].T,s,s?R[i].pnl[s>0?0:1]:0,R[i+1].o,R[i].atr])}
 return {R,log,...predict(n-1)}
}
 return {frames,coins,dir,model}
}
function radar81(make){
 const {frames,coins,dir,model}=make(), host=document.createElement('div')
 host.id='vietBot14Radar81'
 host.style.cssText='grid-column:1/-1;width:100%;min-width:0'
 const root=host.attachShadow({mode:'open'}),$=id=>root.getElementById(id)
 root.innerHTML=`<style>
 details{padding:14px;border-radius:14px;border:1px solid #365771;background:#101d2c;color:#edf5ff;font:14px/1.55 system-ui;overflow-wrap:anywhere}
 summary{cursor:pointer;font-size:16px;font-weight:750;color:#8fe5d1}
 button{cursor:pointer;background:#213349;border:1px solid #425770;border-radius:9px;padding:8px 11px;color:inherit;font:600 14px system-ui;min-height:42px}
 button:disabled{opacity:.55}button[aria-pressed=true],#start{background:#83dfcc;color:#09232c}
 nav{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}
 #msg,.zero{color:#ffd185}.up{color:#83dfcc}.down{color:#ffa6a5}
 #rows{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(126px,100%),1fr));gap:6px}
 #rows button{display:flex;justify-content:space-between;background:#18283c;color:white}
 #rows [aria-pressed=true]{border-color:#83dfcc;box-shadow:inset 0 0 0 1px #83dfcc}
 p{margin:9px 0;color:#bfd1e8}#chart{color:#8fe5d1}strong{color:white}
 </style>
 <details><summary>BOT 14 · Radar đa khung V8.1 · V190</summary>
 <p>Binance USDⓈ-M · Chỉ mô phỏng trên nến đã đóng · Tự quét lại sau 3 phút khi bật.</p>
 <nav><button id="start">Bật quét</button><button id="stop" disabled>Dừng</button><button id="csv" disabled>Xuất CSV</button></nav>
 <p id="msg" role="status">Chưa bật quét</p>
 <nav id="coins"></nav><p id="mtf"></p><div id="rows"></div>
 <nav><button id="chart"></button></nav><p id="info"></p></details>`
 function mount(){
  const v6=document.getElementById('vietBot14')
  if(v6&&v6.nextElementSibling!==host)v6.after(host)
 }
 mount();setInterval(mount,3000)
 const cache=new Map(),result=new Map(),label=f=>f.at(-1).toUpperCase()+f.slice(0,-1)
 const tag=s=>'<b class="'+(s>0?'up':s<0?'down':'zero')+'">'+dir(s)+'</b>'
 const fmt=n=>n.toFixed(2),time=t=>new Date(t).toLocaleString('vi-VN')
 let coin='BTC',tf='5m',run=null,timer,request
 function buttons(id,keys,select){
  for(const k of keys){
   const b=document.createElement('button')
   b.onclick=()=>{select(k);render()}
   $(id).append(b)
  }
 }
 buttons('coins',coins,k=>coin=k);buttons('rows',frames,k=>tf=k)
 function render(){
  const list=frames.map(f=>result.get(coin+f)),base=list[2]?.s,ready=list.slice(2,6).every(x=>x?.R)
  $('mtf').innerHTML='M5 + M15/H1/H4 · '+(ready?tag(base&&list.slice(3,6).every(x=>x.R.at(-1).bias===base)?base:0):'Chưa đủ dữ liệu')
  coins.forEach((c,i)=>{const b=$('coins').children[i];b.textContent=c;b.setAttribute('aria-pressed',c===coin)})
  frames.forEach((f,i)=>{
   const b=$('rows').children[i],m=list[i]
   b.setAttribute('aria-pressed',f===tf)
   b.innerHTML=label(f)+(m?.R?tag(m.s):m?'Lỗi':'—')
  })
  $('chart').textContent='Mở V190 · '+coin+'USDT · '+label(tf)
  const m=result.get(coin+tf)
  if(!m?.R){$('info').textContent=m?.error||'Chưa có dữ liệu cho khung này.';return}
  const z=m.R.at(-1),tr=m.log.filter(x=>x[1])
  $('info').innerHTML=tag(m.s)+' · '+m.reason+'<br>'+m.source+' · Đóng '+time(z.T+1)+' · Giá '+z.c+
   '<br>20 mẫu tương tự · LONG '+fmt(m.long)+'R · SHORT '+fmt(m.short)+'R'+
   '<br>RSI '+fmt(z.r)+' · ADX '+fmt(z.dx)+' · RVOL '+fmt(z.rv)+'× · Delta 10 nến '+fmt(100*z.flow)+'%'+
   '<br>EMA 5 / 20 · '+fmt(z.e5)+' / '+fmt(z.e20)+' · Dải EMA '+(z.fan>0?'tăng':z.fan<0?'giảm':'đan xen')+
   '<br>Histogram 8/17/9 và 12/26/9 · '+fmt(z.fast)+' / '+fmt(z.hist)+
   (m.s?'<br>Mô phỏng theo giá đóng · SL '+fmt(z.c-m.s*1.5*z.atr)+' · TP '+fmt(z.c+m.s*3*z.atr):'')+
   '<br>Kiểm thử quá khứ · '+m.log.length+' lần xét · '+tr.length+' lệnh · '+tr.filter(x=>x[2]>0).length+' lãi · '+fmt(tr.reduce((s,x)=>s+x[2],0))+'R'
 }
 $('chart').onclick=()=>{if(!window.r148IndependentViewer?.open(coin+'USDT',tf))$('info').textContent='V190 chưa sẵn sàng. Thử lại sau.'}
 function normalize(raw,start,step){
  const a=raw.filter(x=>x[6]<start).slice(-498).map(x=>[0,1,2,3,4,5,6,9].map(j=>+x[j]))
  if(a.length<300||a.at(-1)[6]+step<start||a.some((x,i)=>!x.every(Number.isFinite)||x[6]-x[0]+1!==step||i&&x[0]!==a[i-1][6]+1))throw Error('Nến thiếu, cũ hoặc gián đoạn')
  return a
 }
 async function read(c,f,start){
  const step=+f.slice(0,-1)*({m:60000,h:3600000,d:86400000}[f.at(-1)]),symbol=c+'USDT',old=cache.get(c+f)
  for(const p of window.panes176?.()||[]){
   if(p.active43!==symbol||p.tf?.value!==f||!p.canvas?.isConnected)continue
   try{
    const a=normalize(p.data,start,step)
    if(a.length===498)return {...model(a),source:'V190'}
   }catch{}
  }
  if(old&&old.R.at(-1).T+step>=start)return old
  const ac=request=new AbortController(),timeout=setTimeout(()=>ac.abort(),12000)
  try{
   const res=await fetch('https://fapi.binance.com/fapi/v1/klines?symbol='+symbol+'&interval='+f+'&limit=499',{cache:'no-store',credentials:'omit',signal:ac.signal})
   if(!res.ok)throw Error('HTTP '+res.status)
   return {...model(normalize(await res.json(),start,step)),source:'Binance Futures'}
  }finally{clearTimeout(timeout);if(request===ac)request=null}
 }
 function stop(){
  run=null;clearTimeout(timer);request?.abort();$('start').disabled=false;$('stop').disabled=true
  $('msg').textContent='Đã dừng · Kết quả giữ nguyên tại thời điểm quét'
 }
 async function scan(token){
  const start=Date.now()
  result.clear();$('csv').disabled=true;render()
  let ok=0
  for(const c of coins)for(const f of frames){
   if(run!==token)return
   $('msg').textContent='Đang quét '+c+' '+label(f)+' · '+result.size+'/30'
   try{
    const m=await read(c,f,start)
    if(run!==token)return
    cache.set(c+f,m);result.set(c+f,m);ok++
   }catch(e){
    if(run!==token)return
    result.set(c+f,{error:String(e.message)})
    if(/^HTTP (418|429)$/.test(e.message)){stop();render();$('msg').textContent='Đã dừng do Binance giới hạn truy cập · '+e.message;return}
   }
   render();await new Promise(r=>setTimeout(r,100))
  }
  if(run!==token)return
  $('msg').textContent=time(start)+' · '+ok+'/30 khung có dữ liệu · '+(30-ok)+' lỗi · Quét lại sau 3 phút'
  $('csv').disabled=!ok
  timer=setTimeout(()=>scan(token),180000)
 }
 $('start').onclick=()=>{if(run)return;$('start').disabled=true;$('stop').disabled=false;scan(run={})}
 $('stop').onclick=stop
 $('csv').onclick=()=>{
  const out=['symbol,interval,utc,side,R,entry,SL,TP']
  for(const c of coins)for(const f of frames)for(const [t,s,r,e,a] of result.get(c+f)?.log||[])
   out.push([c+'USDT',f,new Date(t+1).toISOString(),s?dir(s):'WAIT',r,s?e:'',s?e-s*1.5*a:'',s?e+s*3*a:''].join(','))
  const l=document.createElement('a');l.href=URL.createObjectURL(new Blob([out.join('\n')],{type:'text/csv'}));l.download='BOT14_V81.csv';l.click();setTimeout(()=>URL.revokeObjectURL(l.href),2000)
 }
 render()
}
export function installRadar81(html){
 const script='('+radar81.toString()+')('+engine81.toString()+');'
 new Function(script)
 return html+'<script id="radar14v81">'+script+'</script>'
}
