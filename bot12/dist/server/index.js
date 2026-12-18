const feeds={
 CoinDesk:'https://www.coindesk.com/arc/outboundfeeds/rss/',
 Cointelegraph:'https://cointelegraph.com/rss',
 Decrypt:'https://decrypt.co/feed',
 Fed:'https://www.federalreserve.gov/feeds/press_all.xml'
}
function parse(xml,source){
 const host=new URL(feeds[source]).hostname.replace(/^www\./,'')
 return xml.split(/<item[ >]/i).slice(1,51).flatMap(chunk=>{
  try{
   function tag(k){return (chunk.split('<'+k+'>')[1]||'').split('</'+k+'>')[0].replace(/<!\[CDATA\[|\]\]>/g,'').replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(+n)).trim()}
   const title=tag('title').slice(0,320),link=new URL(tag('link')),at=Date.parse(tag('pubDate'))
   if(!title||link.protocol!=='https:'||link.hostname.replace(/^www\./,'')!==host||!Number.isFinite(at)||at>Date.now()+60000)return []
   link.search='';link.hash=''
   return [{source,title,at,url:link.href}]
  }catch{return []}
 })
}
async function sourceRead(url,headers={}){
 for(let n=0;n<2;n++){
 try{
 const r=await fetch(url,{signal:AbortSignal.timeout(8500),headers})
 if(r.status<500||n)return r
 await r.body?.cancel()
 }catch(e){if(n)throw e}
 await new Promise(resolve=>setTimeout(resolve,500))
 }
}
let cached,pending
async function news(){
 if(cached&&Date.now()-cached.at<(cached.sources.every(x=>x.ok)?240000:60000))return cached
 if(pending)return pending
 pending=Promise.all(Object.entries(feeds).map(async([name,url])=>{
  try{
   const r=await sourceRead(url,{Accept:'application/rss+xml,application/xml,text/xml'})
   if(!r.ok)throw Error()
   const list=parse(await r.text(),name)
   if(!list.length)throw Error()
   return {name,list,ok:true}
  }catch{return {name,list:[],ok:false}}
 })).then(groups=>{
 const seen=new Set(),items=groups.flatMap(g=>g.list).sort((a,b)=>b.at-a.at).filter(item=>{
 const k=item.title.toLowerCase().replace(/[^a-z0-9]/g,'')
 if(seen.has(k)||seen.has(item.url)||Date.now()-item.at>7*86400000)return false
 seen.add(k);seen.add(item.url);return true
 })
 return cached={items,at:Date.now(),sources:groups.map(g=>({name:g.name,ok:g.ok}))}
 }).finally(()=>pending=null)
 return pending
}
const api='https://fapi.binance.com/fapi/v1/'
let contextCache,contextJob
async function context(){
 if(contextCache&&Date.now()-contextCache.at<(Object.values(contextCache).includes(null)?120000:900000))return contextCache
 if(contextJob)return contextJob
 const urls={
 SP500:'https://fred.stlouisfed.org/graph/fredgraph.csv?id=SP500',
 USD:'https://fred.stlouisfed.org/graph/fredgraph.csv?id=DTWEXBGS',
 CPI:'https://fred.stlouisfed.org/graph/fredgraph.csv?id=CPIAUCNS',
 FED:'https://markets.newyorkfed.org/api/rates/unsecured/effr/last/2.json',
 GOLD:'https://api.binance.com/api/v3/klines?symbol=PAXGUSDT&interval=1d&limit=3',
 FNG:'https://api.alternative.me/fng/?limit=2'}
 contextJob=Promise.all(Object.entries(urls).map(async([k,url])=>{
 try{
 const r=await sourceRead(url)
 if(!r.ok)throw Error()
 let rows
 if(k==='FED')rows=(await r.json()).refRates.map(x=>[x.effectiveDate,x.percentRate])
 else if(k==='GOLD')rows=(await r.json()).filter(b=>b[6]<Date.now()).reverse().map(b=>[new Date(b[0]).toISOString().slice(0,10),b[4]])
 else if(k==='FNG')rows=(await r.json()).data.map(x=>[new Date(x.timestamp*1000).toISOString().slice(0,10),x.value])
 else rows=(await r.text()).trim().split(/\r?\n/).slice(-40).map(y=>y.split(',')).filter(y=>y[1]&&Number.isFinite(+y[1])).reverse()
 const [day,value]=rows[0],age=(Date.now()-Date.parse(day))/86400000
 if(!(age>=0&&age<({USD:14,CPI:80,FNG:2,GOLD:3}[k]||7))||!Number.isFinite(+value))throw Error()
 let prev=+rows[1][1],val=+value
 if(k==='CPI'){
 const yoy=([d,v])=>100*(v/rows.find(y=>y[0]===(+d.slice(0,4)-1)+d.slice(4))?.[1]-1)
 val=yoy(rows[0]);prev=yoy(rows[1])
 if(!Number.isFinite(val))throw Error()
 if(!Number.isFinite(prev)||Date.parse(day)-Date.parse(rows[1][0])>32*86400000)return [k,{day,val,prev:null}]}
 if(!Number.isFinite(prev+val))throw Error()
 return [k,{day,val,prev}]
 }catch{return [k,null]}
 })).then(data=>contextCache={at:Date.now(),...Object.fromEntries(data)}).finally(()=>contextJob=null)
 return contextJob
}
function otherPath(t,s){
 if(t==='trades')return api+'aggTrades?symbol='+s+'&limit=1000'
 if(t==='positions'||t==='history')return 'https://fapi.binance.com/futures/data/'+(t==='positions'?'topLongShortPositionRatio':'openInterestHist')+'?symbol='+s+'&period=5m&limit=13'
}
export default {async fetch(req){
 const u=new URL(req.url),p=u.pathname
 if(req.method!=='GET')return new Response(null,{status:405})
 if(p==='/context')return Response.json(await context())
 if(p==='/news')return Response.json(await news(),{headers:{'Cache-Control':'private,max-age=60'}})
 if(p==='/market'){
 const s=u.searchParams.get('symbol'),t=u.searchParams.get('interval')
 if(!['BTCUSDT','ETHUSDT','SOLUSDT'].includes(s)||!['1m','5m','15m','1h','4h','1d','1w','breadth','funding','oi','trades','positions','history'].includes(t))return new Response(null,{status:400})
 const path=t==='breadth'?'ticker/24hr':t==='funding'?'premiumIndex?symbol='+s:t==='oi'?'openInterest?symbol='+s:'klines?symbol='+s+'&interval='+t+'&limit=100'
 try{const r=await fetch(otherPath(t,s)||api+path,{signal:AbortSignal.timeout(7000)});if(r.ok)return Response.json(await r.json())}catch{}
 return new Response(null,{status:503})
 }
 if(p!=='/')return new Response(null,{status:404})
 return new Response(page,{headers:{'content-type':'text/html;charset=UTF-8','Cache-Control':'no-store','Content-Security-Policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self' https://fapi.binance.com wss://fstream.binance.com; base-uri 'none'; form-action 'none'"}})
}}
const page=String.raw`<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>BOT 12 · Thị trường & tin tức</title>
<style>
*{box-sizing:border-box}body{margin:auto;max-width:1200px;background:#0b121b;color:#edf2f8;font:16px/1.5 system-ui;padding:20px}header,.row,nav{display:flex;align-items:center;gap:12px;flex-wrap:wrap;justify-content:space-between}header{border-bottom:1px solid #293440;padding-bottom:16px}b,.up{color:#5be0bb}.down{color:#ff8a83}.mute,small,summary{color:#a5b5c7;font-size:14px}header strong{letter-spacing:1px}button,select{color:#edf2f8;background:#172431;border:1px solid #344659;border-radius:9px;font:inherit;padding:9px 12px;cursor:pointer}button:hover,select:hover{border-color:#5be0bb}h1{font-size:clamp(24px,4vw,36px);margin:22px 0 4px}h2{font-size:18px;margin:0}p{margin:7px 0}main{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:18px 0;align-items:start}section,details{border:1px solid #263443;background:#111c28;border-radius:16px;padding:18px;margin-bottom:14px;min-width:0}summary{cursor:pointer}#trend{font-size:28px;font-weight:700}#chart{width:100%;height:124px;display:block;margin:10px 0}#frames{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;margin:14px 0}.cell{border:1px solid #2f4051;text-align:left;padding:9px;min-width:0}.cell[aria-pressed=true]{border-color:#57d4bc;background:#183936}.cell span{display:block;font-size:15px;font-weight:600}#meter{height:9px;border-radius:6px;margin:12px 0;background:#344659}a{display:block;color:inherit;text-decoration:none;font-weight:550;margin-top:5px;overflow-wrap:anywhere}a:hover{text-decoration:underline;color:#82e6d4}article{border-top:1px solid #283746;padding:14px 0}#items{max-height:760px;overflow:auto}#filters{margin:12px 0}#filters select{max-width:100%;font-size:14px}.yellow{color:#f4c26c}.chip{color:#72d7ff;font-size:14px}#brief{border-left:3px solid #64d2bc;padding-left:12px;margin:15px 0}#sources{margin:10px 0;display:block}#quote{font-size:20px;font-weight:bold}#refresh{background:#65dfbc;color:#0c2120;font-weight:650}button:disabled{opacity:.55}details{font-size:15px} @media(max-width:800px){main{grid-template-columns:1fr;gap:0}body{padding:12px}section{padding:13px}.cell{padding:6px}#items{max-height:none}header,.row,nav{gap:7px}small{font-size:13px}}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:16px}.grid section{margin:0;display:flex;flex-direction:column}.tools{margin:14px 0;justify-content:flex-start}.tools button{margin-left:auto}.chief{background:linear-gradient(115deg,#143337,#121f2d);border-color:#2e5857}.chief h2 small{margin-left:10px}#result,#score{font-size:clamp(22px,4vw,32px);font-weight:750;margin:10px 0 2px}#scale{height:6px;border-radius:6px;background:linear-gradient(90deg,#f98483,#647182,#56dfbf);margin:10px 0;position:relative}#scale i{position:absolute;top:-5px;width:5px;height:16px;background:white;display:none;border-radius:3px}h3{font-size:19px;margin:10px 0}.stat{padding:7px 0;border-bottom:1px solid #ffffff12;display:flex;align-items:baseline;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:15px}.stat:last-child{border:0}.stat strong{margin-left:auto}.grid small{margin-top:6px}#related{align-self:flex-start;margin-top:auto}#nDetail{margin-bottom:12px}#nDetail a{font-weight:450;font-size:15px}#challenge{font-weight:550}#trendPanel,#stories{scroll-margin-top:12px}.grid h2,#trendPanel h2,.chief h2{letter-spacing:.6px;color:#7ee1d5}.grid .row small{margin:0}.grid .row{gap:5px}#brief{margin:8px 0 0}#clock{font-variant-numeric:tabular-nums}
@media(max-width:800px){.grid{grid-template-columns:1fr;gap:12px}.tools button{font-size:14px}.tools{gap:8px}.stat{font-size:14px}.chief h2 small{display:block;margin-left:0}#quote{font-size:16px}#result{font-size:22px}}
</style>
<header><strong>VIET MONITOR <b>PRO</b></strong><nav><small>BOT 12 / FREE · V2</small><button id="refresh">Cập nhật</button></nav></header>
<div class="row"><h1>Thị trường & tin tức</h1><small id="clock">Đang đồng bộ…</small></div>

<nav><a href="#stories" class="chip">Đến bảng tin ↓</a><label><input id="auto" type="checkbox" checked> Tự cập nhật khi mở trang</label></nav>
<div class="row tools"><select id="pair" aria-label="Hợp đồng"><option>BTCUSDT</option><option>ETHUSDT</option><option>SOLUSDT</option></select><strong id="quote">—</strong><button id="jump">Xem 7 khung ↓</button></div>
<section class="chief"><div class="row"><h2>06 · CHIEF <small>Tổng hợp & phản biện</small></h2><small id="coverage">Đang kiểm tra nguồn</small></div>
<div class="row"><div id="result">Đang phân tích…</div><strong id="score">—</strong></div>
<div id="scale"><i></i></div><div class="row mute"><span>Giảm</span><span>50 · Cân bằng</span><span>Tăng</span></div>
<p id="challenge"></p><div id="brief" class="mute" aria-live="polite"></div></section>
<div class="grid">
<section><div class="row"><h2>01 · NEWS</h2><small id="nScore">25%</small></div><h3 id="nTitle">Tin tức 24 giờ</h3><div id="nDetail"></div><button id="related">Lọc tin theo mã ↓</button></section>
<section><div class="row"><h2>02 · MACRO</h2><small id="mScore">15%</small></div><h3 id="mTitle">Bối cảnh vĩ mô</h3><div id="macro"></div><small>Fed New York · FRED · Binance. USD diện rộng, PAXG đại diện cho vàng. Ngày theo nguồn.</small></section>
<section><div class="row"><h2>03 · WHALE</h2><small id="wScore">20%</small></div><h3 id="wTitle">Giao dịch lớn</h3><div id="whale"></div><small>Giao dịch gộp trên Binance, không nhận diện chủ ví. Tỷ lệ Long/Short theo vị thế nhóm giao dịch hàng đầu.</small></section>
<section><div class="row"><h2>04 · FEAR</h2><small id="fScore">15%</small></div><h3 id="fTitle">Tâm lý & đòn bẩy</h3><div id="fear"></div><p id="liqs" class="mute">Đang kết nối thanh lý…</p><a class="chip" href="https://alternative.me/crypto/fear-and-greed-index/" target="_blank" rel="noopener">Fear & Greed · Alternative.me ↗</a></section>
</div>
<main><div><section id="trendPanel"><div class="row"><h2>05 · TREND</h2><small id="tScore">25%</small></div>
<p id="trend">Đang phân tích</p><small id="vote"></small><svg id="chart" viewBox="0 0 480 124" preserveAspectRatio="none" aria-label="Giá đóng cửa"></svg><div id="caption" class="mute"></div><div id="frames"></div><small id="ema"></small>
</section>
<section><h2>Độ rộng thị trường · 24 giờ</h2><div id="meter"></div><div class="row" id="breadth">Đang tải…</div><p class="mute">Các mã kết thúc bằng USDT trên Binance Futures</p><hr style="border:0;border-top:1px solid #304051"><div class="row"><span>Funding gần nhất</span><strong id="fund">—</strong></div><div class="row"><span>Hợp đồng mở (OI)</span><strong id="oi">—</strong></div></section>
<details><summary>Cách BOT 12 đánh giá</summary><p>CHIEF tính điểm xu hướng thử nghiệm theo quy tắc. 50 là cân bằng. Từ 60 là thiên tăng, từ 40 trở xuống là thiên giảm. Điểm không phải xác suất thắng. Cần TREND, ít nhất ba bộ phận và 60% trọng số. Chia lại theo tổng trọng số có dữ liệu.</p><p>NEWS 25% dùng chênh lệch số tiêu đề tích cực và tiêu cực chia cho số tin có hướng cộng 2. Cần ba tin có hướng trở lên. TREND 25% lấy trung bình phiếu +1, 0, −1. WHALE 20% dùng chênh lệch mua và bán chủ động chia tổng giá trị lớn, cần ít nhất ba giao dịch đạt ngưỡng.</p><p>MACRO 15% dùng biến động S&amp;P 500 cùng chiều, USD diện rộng, EFFR và CPI ngược chiều. Hệ số lần lượt 1, 2, 4, 2. Với lãi suất và CPI so sánh theo điểm phần trăm với kỳ trước. Cần hai chuỗi. PAXG chỉ để đối chiếu.</p><p>FEAR gồm 5% tâm lý và 10% phái sinh. Tín hiệu phái sinh lấy 65% hướng giá một giờ nhân mức tăng OI, trừ 35% Funding. Mốc chuẩn hóa 1%, 1,5% và 0,05%. Tín hiệu được giới hạn từ −1 đến +1. Thanh lý, Long/Short và độ rộng chỉ để đối chiếu. Thanh lý là mẫu sự kiện khớp gần nhất từ WebSocket, không phải tổng toàn sàn.</p><p>Vĩ mô và tâm lý được hỏi lại sau 30 phút. Nguồn cập nhật theo kỳ riêng. Mọi trọng số là thử nghiệm, chưa kiểm định lịch sử.</p><p>Mỗi khung dùng tối đa 100 nến đã đóng. Tăng khi giá trên EMA9 và EMA9 trên EMA20, giảm khi thứ tự đảo ngược. Còn lại là đi ngang. Cần ít nhất 5 khung hợp lệ và 60% cùng hướng để kết luận thiên tăng hoặc giảm.</p><p>Bảng tin giữ tối đa 7 ngày, lọc trùng theo đường dẫn hoặc tiêu đề chuẩn hóa. Nhãn sắc thái dựa trên từ khóa tiếng Anh, có thể hiểu sai ngữ cảnh. Chỉ đếm tin trong 24 giờ để đối chiếu với giá. Thời gian hiển thị theo thiết bị.</p><p>Dữ liệu giá làm mới mỗi phút, tin mỗi 5 phút khi trang đang hiển thị. BOT chỉ quan sát, không giao dịch.</p></details></div>
<section id="stories"><div class="row"><h2>Tin mới</h2><small id="stamp"></small></div><p id="mood"></p><small id="sources"></small>
<nav id="filters"><select id="src" aria-label="Nguồn"><option>Tất cả nguồn</option><option>CoinDesk</option><option>Cointelegraph</option><option>Decrypt</option><option>Fed</option></select><select id="topic" aria-label="Chủ đề"><option>Mọi chủ đề</option><option>BTC</option><option>ETH</option><option>SOL</option><option>Vĩ mô</option><option>ETF</option><option>Rủi ro</option></select></nav>
<div id="items">Đang tải tin…</div><button id="more" hidden>Xem thêm 12 tin</button></section></main>
<script>
const $=id=>document.getElementById(id),put=(id,v)=>$(id).textContent=v
const times=['1m','5m','15m','1h','4h','1d','1w'],labels=['M1','M5','M15','H1','H4','D1','W1'],ms=[1,5,15,60,240,1440,10080].map(x=>60000*x)
const fmt=x=>Number(x).toLocaleString('en-US',{maximumFractionDigits:5}),date=t=>new Date(t).toLocaleString('vi-VN',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})
let frames=[],focusIndex=3,posts=[],limit=12,newsAt=0,marketAt=0,seq=0,storyId=0,summary='',tone='',newsOK=false
function calc(bars,i){
 if(!Array.isArray(bars))return null
 const rows=bars.filter(r=>Array.isArray(r)&&+r[6]<Date.now()),prices=rows.map(r=>+r[4]),time=+rows.at(-1)?.[6]
 if(prices.length<40||Date.now()-time>ms[i]+90000||prices.some((p,j)=>!Number.isFinite(p)||p<=0||j>0&&+rows[j][6]-rows[j-1][6]!==ms[i]))return null
 const ema=n=>prices.reduce((e,p)=>e+(p-e)*2/(n+1)),f=ema(9),s=ema(20),last=prices.at(-1)
 return {prices,time,f,s,last,dir:last>f&&f>s?1:last<f&&f<s?-1:0}
}
function draw(){
 const fr=frames[focusIndex],svg=$('chart')
 svg.replaceChildren();put('caption',labels[focusIndex]+' · '+(fr?'Đóng lúc '+date(fr.time)+' · '+fmt(fr.last):'Chưa có nến hợp lệ'))
 put('ema',fr?'EMA9  '+fmt(fr.f)+'   /   EMA20  '+fmt(fr.s):'Chọn khung khác để xem')
 if(fr){
 const v=fr.prices,lo=Math.min(...v),hi=Math.max(...v)
 const line=document.createElementNS('http://www.w3.org/2000/svg','polyline')
 line.setAttribute('points',v.map((x,j)=>[j*480/(v.length-1),116-108*(x-lo)/(hi-lo||1)].join(',')).join(' '))
 line.setAttribute('fill','none');line.setAttribute('stroke',v.at(-1)>=v[0]?'#5be0bb':'#ff8a83');line.setAttribute('stroke-width',2.4);svg.append(line)}
 $('frames').replaceChildren(...labels.map((label,i)=>{
 const b=document.createElement('button'),d=frames[i]?.dir;b.className='cell';b.setAttribute('aria-pressed',i===focusIndex);b.textContent=label
 const k=document.createElement('span');k.className=d>0?'up':d<0?'down':'mute';k.textContent=d>0?'↗ Tăng':d<0?'↘ Giảm':d===0?'Ngang':'—';b.append(k);b.onclick=()=>{focusIndex=i;draw()};return b}))
}
let pendingNews=false,pendingCtx=false,ctx={},ctxAt=0,ctxSeq=0,flow={},liquid=[],socket,linkStatus='Đang kết nối',retry=0,timer
const clip=x=>Math.max(-1,Math.min(1,x)),finite=Number.isFinite,sign=x=>(x>0?'+':'')+x.toFixed(2),pctVal=x=>sign(x)+'%',cash=x=>fmt(Math.round(x))+' USDT'
const avg=a=>a.length?a.reduce((a,b)=>a+b,0)/a.length:null
function stat(box,k,v,dir=0){
 const row=document.createElement('div'),num=document.createElement('strong')
 row.className='stat';row.textContent=k;num.textContent=v;num.className=dir>0?'up':dir<0?'down':'';row.append(num);$(box).append(row)
}
function delta(rows,sym,key){
 if(!Array.isArray(rows)||rows.length!==13||rows.some((x,i)=>!x||x.symbol!==sym||!finite(+x[key])||+x[key]<=0||!finite(+x.timestamp)||i>0&&x.timestamp-rows[i-1].timestamp!==300000)||Math.abs(Date.now()-rows[12].timestamp)>900000)return null
 const last=+rows[12][key]
 return {last,diff:100*(last/rows[0][key]-1)}
}
function largeTrades(rows,sym){
 if(!Array.isArray(rows)||rows.length<100)return null
 const cut={BTCUSDT:100000,ETHUSDT:50000,SOLUSDT:25000}[sym]
 let buy=0,sell=0,count=0
 for(const x of rows){
 const usd=x?.p*x?.q
 if(!(usd>0&&finite(usd)&&finite(+x.T)&&typeof x.m==='boolean'))return null
 if(usd>=cut){count++;if(x.m)sell+=usd;else buy+=usd}
 }
 const last=rows.at(-1).T,seconds=Math.round((last-rows[0].T)/1000)
 if(seconds<0||seconds>3600||Math.abs(Date.now()-last)>180000)return null
 return {count,buy,sell,cut,seconds,total:rows.length,value:count>=3?(buy-sell)/(buy+sell):null}
}
function evaluate(parts){
 const valid=parts.filter(p=>finite(p.v)),weight=valid.reduce((a,b)=>a+b.w,0)
 const score=weight>=60&&valid.some(p=>p.key==='t')&&new Set(valid.map(p=>p.key)).size>=3?
 Math.round(50+50*valid.reduce((a,b)=>a+b.w*clip(b.v),0)/weight):null
 return {weight,score}
}
function header(k,w,v){put(k+'Score',w+'% · '+(finite(v)?Math.round(50+50*clip(v))+'/100':'chưa đủ mẫu'))}
function analyze(){
 const sym=$('pair').value,asset=sym.slice(0,-4),now=Date.now()
 for(const id of ['nDetail','macro','whale','fear'])$(id).replaceChildren()
 const fresh=newsOK&&now-newsAt<720000?posts.filter(x=>now-x.at<=86400000):[]
 const selected=fresh.filter(x=>x.subjects.includes(asset)),relevant=fresh.filter(x=>x.subjects.includes(asset)||!x.subjects.some(t=>['BTC','ETH','SOL'].includes(t)))
 const signed=relevant.filter(x=>x.dir),positive=signed.filter(x=>x.dir>0).length,negative=signed.length-positive
 const newsValue=signed.length>=3?(positive-negative)/(signed.length+2):null
 header('n',25,newsValue);put('nTitle',newsValue===null?'Chưa đủ tin có hướng':newsValue>.15?'Tin nghiêng tích cực':newsValue<-.15?'Tin nghiêng tiêu cực':'Tin trái chiều')
 if(!newsOK)stat('nDetail','Nguồn tin',pendingNews?'Đang tải…':'Không có dữ liệu');else {stat('nDetail','Tin liên quan '+asset,selected.length+' / '+fresh.length+' tin mới')
 stat('nDetail','Tin chung và '+asset,positive+' tích cực · '+negative+' tiêu cực')
 stat('nDetail','Chưa rõ sắc thái',relevant.length-signed.length)
 }
 const top=selected[0]||relevant[0]
 if(top){const a=document.createElement('a');a.href=top.url;a.textContent=top.source+' · '+top.title;a.target='_blank';a.rel='noopener noreferrer';$('nDetail').append(a)}
 const c=now-ctxAt<3600000?ctx:{},signals=[]
 for(const [key,label] of Object.entries({FED:'Lãi suất EFFR',CPI:'CPI Mỹ YoY',USD:'USD rộng',SP500:'S&P 500',GOLD:'PAXG/USDT'})){
 const x=c[key];if(!x){stat('macro',label,'—');continue}
 if(x.prev===null){stat('macro',label+' · '+x.day.slice(5).split('-').reverse().join('/'),x.val.toFixed(2)+'% · thiếu kỳ so sánh');continue}
 const rate=key==='FED'||key==='CPI',diff=rate?x.val-x.prev:100*(x.val/x.prev-1)
 if(key!=='GOLD')signals.push(clip(diff*({FED:-4,CPI:-2,USD:-2,SP500:1}[key])))
 stat('macro',label+' · '+x.day.slice(5).split('-').reverse().join('/'),fmt(+x.val.toFixed(2))+(rate?'%':'')+'  ('+(rate?sign(diff)+' đ.%':pctVal(diff))+')')
 }
 const macroValue=signals.length>=2?avg(signals):null
 header('m',15,macroValue);put('mTitle',macroValue===null?'Thiếu dữ liệu vĩ mô':macroValue>.15?'Hỗ trợ khẩu vị rủi ro':macroValue<-.15?'Áp lực vĩ mô':'Vĩ mô chưa rõ hướng')
 const live=now-marketAt<180000&&flow.sym===sym?flow:{}
 const a=live.trades,p=live.positions,oi=live.history
 const w=a?.value??null
 header('w',20,w);put('wTitle',w===null?'Chưa đủ 3 giao dịch lớn':w>.15?'Mua chủ động chiếm ưu thế':w<-.15?'Bán chủ động chiếm ưu thế':'Mua bán cân bằng')
 stat('whale','Mẫu giao dịch',a?a.total+' trong '+a.seconds+' giây':'—')
 stat('whale',a?'Từ '+cash(a.cut):'Giao dịch lớn',a?a.count+' giao dịch':'—')
 stat('whale','Mua / bán (USDT)',a?fmt(Math.round(a.buy))+' / '+fmt(Math.round(a.sell)):'—')
 stat('whale','Chênh lệch',a?cash(a.buy-a.sell):'—',a?a.buy-a.sell:0)
 stat('whale','Long/Short · thay đổi 1 giờ',p?p.last.toFixed(2)+'× · '+pctVal(p.diff):'—')
 const fng=c.FNG?.val,fr=live.rate,price=live.price
 const feel=finite(fng)&&fng>=0&&fng<=100?(fng-50)/50:null
 const deriv=oi&&finite(fr)&&finite(price)?clip(.65*clip(price)*clip(Math.max(0,oi.diff)/1.5)-.35*clip(fr/.05)):null
 const fv=deriv!==null&&feel!==null?(2*deriv+feel)/3:null
 put('fScore','10% + 5% · '+(fv===null?'xem dữ liệu':Math.round(50+50*fv)+'/100'))
 put('fTitle',feel===null?'Chưa có chỉ số tâm lý':(fng<=24?'Rất sợ hãi':fng<45?'Sợ hãi':fng<=55?'Trung lập':fng<=75?'Tham lam':'Rất tham lam')+' · '+fng+'/100')
 stat('fear','Funding gần nhất',finite(fr)?fr.toFixed(4)+'%':'—')
 stat('fear','OI · 1 giờ',oi?pctVal(oi.diff):'—')
 stat('fear','Giá · 12 nến M5',finite(price)?pctVal(price):'—')
 stat('fear','Tâm lý thị trường',feel===null?'—':c.FNG.day+' · '+sign(fng-c.FNG.prev)+' điểm')
 const good=live.sym?frames.filter(Boolean):[],trend=good.length>=5?avg(good.map(x=>x.dir)):null
 header('t',25,trend)
 const parts=[{key:'t',w:25,v:trend},{key:'n',w:25,v:newsValue},{key:'w',w:20,v:w},{key:'m',w:15,v:macroValue},{key:'f',w:10,v:deriv},{key:'f',w:5,v:feel}]
 const {weight,score}=evaluate(parts)
 const conflicts=[]
 if(finite(trend)&&Math.abs(trend)>=.2){
 for(const [name,v] of [['Tin tức',newsValue],['Dòng tiền lớn',w],['Vĩ mô',macroValue],['Tâm lý',feel],['Độ rộng thị trường',live.breadth]])if(finite(v)&&Math.abs(v)>=.15&&v*trend<0)conflicts.push(name+' trái chiều với giá')}
 if(live.sym&&frames[2]?.dir*frames[4]?.dir<0)conflicts.push('M15 và H4 ngược hướng')
 if(oi?.diff>2&&Math.abs(fr)>.03)conflicts.push('OI tăng nhanh cùng Funding cao')
 if(fresh.some(x=>x.subjects.includes('Rủi ro')&&x.subjects.includes(asset)&&now-x.at<3600000))conflicts.push('Có tiêu đề rủi ro mới về '+asset)
 const missing=parts.filter(x=>!finite(x.v)).map(x=>({t:'giá',n:'tin',w:'giao dịch lớn',m:'vĩ mô',f:x.w===10?'phái sinh':'tâm lý'}[x.key]))
 put('coverage','Trọng số được tính '+weight+'% · Vĩ mô '+signals.length+'/4')
 put('score',score===null?'—':score+'/100')
 put('result',asset+' · '+(score===null?'Chưa đủ dữ liệu':score>=60?'Thiên tăng':score<=40?'Thiên giảm':'Chưa rõ hướng'))
 const marker=$('scale').firstElementChild;marker.style.display=score===null?'none':'block';marker.style.left='calc('+score+'% - 2px)'
 put('challenge',(conflicts.length?conflicts.join(' · ')+'.':score===null?'Tạm ngừng kết luận.':'Chưa phát hiện mâu thuẫn rõ trong dữ liệu hiện có.')+(missing.length?'  Chưa tính '+missing.join(', ')+'.':''))
 $('challenge').className=conflicts.length?'yellow':''
}
async function loadContext(){
 pendingCtx=true;const id=++ctxSeq
 try{const data=await get('/context',21500);if(id!==ctxSeq)return
 if(Math.abs(Date.now()-data.at)>3600000)throw Error()
 ctx=data;ctxAt=data.at
 }catch{if(id!==ctxSeq)return;ctx={};ctxAt=Date.now()}
 pendingCtx=false;analyze()
}
function showLiq(){
 liquid=liquid.filter(x=>Date.now()-x.at<900000)
 const a=liquid.filter(x=>x.s===$('pair').value)
 const sum=side=>a.filter(x=>x.side===side).reduce((n,x)=>n+x.usd,0)
 put('liqs','Thanh lý · '+linkStatus+' · '+(a.length?'Long '+cash(sum('SELL'))+' / Short '+cash(sum('BUY')):'chưa ghi nhận')+'. Mẫu tối đa 15 phút khi mở trang.')
}
function connect(){
 clearTimeout(timer)
 if(socket||document.hidden||!$('auto').checked)return
 try{
 const ws=new WebSocket('wss://fstream.binance.com/market/ws/!forceOrder@arr');socket=ws
 ws.onopen=()=>{if(ws!==socket)return;retry=0;linkStatus='đang nghe';showLiq()}
 ws.onmessage=e=>{if(ws!==socket)return
 try{const o=JSON.parse(e.data).o,usd=o.ap*o.l
 if(['BTCUSDT','ETHUSDT','SOLUSDT'].includes(o.s)&&['BUY','SELL'].includes(o.S)&&finite(usd)&&usd>0&&Math.abs(Date.now()-o.T)<60000){
 liquid.push({s:o.s,side:o.S,at:+o.T,usd});showLiq()}}catch{}}
 ws.onclose=()=>{if(ws!==socket)return;socket=null;reconnect()}
 }catch{reconnect()}
}
function reconnect(){linkStatus='mất kết nối';showLiq();timer=setTimeout(connect,Math.min(120000,5000*2**Math.min(5,retry++)))}
function sync(){
 if(document.hidden||!$('auto').checked){clearTimeout(timer);const old=socket;socket=null;old?.close();linkStatus='tạm dừng';showLiq();return}
 connect();update()
}
function brief(){put('brief',[summary,tone].filter(Boolean).join(' · ')||'Đang đối chiếu…');analyze();showLiq()}
async function get(url,delay=8500){const r=await fetch(url,{signal:AbortSignal.timeout(delay),cache:'no-store'});if(!r.ok)throw Error();return r.json()}
async function market(){
 const id=++seq,sym=$('pair').value
 $('refresh').disabled=true;put('clock','Đang tải '+sym+'…')
 async function read(t){
 const extra={breadth:'ticker/24hr',funding:'premiumIndex?symbol='+sym,oi:'openInterest?symbol='+sym}
 const path=extra[t]||'klines?symbol='+sym+'&interval='+t+'&limit=100'
 const extraPath={trades:'fapi/v1/aggTrades?symbol='+sym+'&limit=1000',history:'futures/data/openInterestHist?symbol='+sym+'&period=5m&limit=13',positions:'futures/data/topLongShortPositionRatio?symbol='+sym+'&period=5m&limit=13'}
 try{return await get('https://fapi.binance.com/'+(extraPath[t]||'fapi/v1/'+path),6500)}catch{try{return await get('/market?symbol='+sym+'&interval='+t)}catch{return null}}
 }
 const all=await Promise.all([...times,'breadth','funding','oi','trades','positions','history'].map(read))
 if(id!==seq)return
 frames=times.map((_,i)=>calc(all[i],i))
 const ok=frames.filter(Boolean),n=ok.length,u=ok.filter(x=>x.dir===1).length,d=ok.filter(x=>x.dir===-1).length
 const title=n<5?'Thiếu dữ liệu':u/n>=.6?'Thiên tăng':d/n>=.6?'Thiên giảm':'Chưa đồng thuận'
 put('trend',title);$('trend').className=title==='Thiên tăng'?'up':title==='Thiên giảm'?'down':''
 put('vote',u+' tăng · '+d+' giảm · '+(n-u-d)+' đi ngang · '+(7-n)+' thiếu')
 const [breadth,funding,oi]=all.slice(7),valid=x=>x?.symbol===sym&&Math.abs(Date.now()-x.time)<180000
 put('quote',valid(funding)&&+funding.markPrice>0?fmt(funding.markPrice)+' USDT': '—')
 put('fund',valid(funding)&&Number.isFinite(parseFloat(funding.lastFundingRate))?(100*funding.lastFundingRate).toFixed(4)+'%':'—')
 put('oi',valid(oi)&&+oi.openInterest>0?fmt(oi.openInterest)+' '+sym.slice(0,-4):'—')
 const pool=Array.isArray(breadth)?breadth.filter(x=>/^[A-Z0-9]+USDT$/.test(x.symbol)&&+x.volume>0&&Math.abs(Date.now()-x.closeTime)<300000&&Number.isFinite(+x.priceChangePercent)):[]
 const count=pool.length,up=pool.filter(x=>+x.priceChangePercent>0).length,down=pool.filter(x=>+x.priceChangePercent<0).length,pct=count?100*up/count:0
 $('meter').style.background=count?'linear-gradient(to right,#5be0bb '+pct+'%,#ff8a83 '+pct+'% '+(pct+down*100/count)+'%,#556678 0)':''
 put('breadth',count?up+' tăng • '+down+' giảm • '+(count-up-down)+' ngang':'Chưa có dữ liệu hợp lệ')
 const m5=frames[1]?.prices
 flow={sym,trades:largeTrades(all[10],sym),positions:delta(all[11],sym,'longShortRatio'),history:delta(all[12],sym,'sumOpenInterest'),rate:valid(funding)&&funding.lastFundingRate!=null?+funding.lastFundingRate*100:null,price:m5?100*(m5.at(-1)/m5.at(-13)-1):null,breadth:count?(up-down)/count:null}
 summary=sym+' '+title.toLowerCase()+' · dữ liệu '+n+'/7 khung'+(count?' · '+pct.toFixed(0)+'% mã tăng trong 24 giờ':'')
 marketAt=Date.now();put('clock','Lần quét '+date(marketAt));$('refresh').disabled=false;draw();brief()
}
const tags={BTC:/\b(bitcoin|btc)\b/i,ETH:/\b(ethereum|eth|ether)\b/i,SOL:/\b(sol|solana)\b/i,'Vĩ mô':/\b(fed|cpi|rates?|inflation|fomc|treasury|jobs|pce|federal reserve)\b/i,ETF:/\betfs?\b/i,'Rủi ro':/\b(hack\w*|exploit\w*|stolen|liquidations?|fraud|outage|bankrupt\w*|scams?)\b/i}
function classify(x){
 const h=x.title,subjects=Object.keys(tags).filter(k=>tags[k].test(h)||k==='Vĩ mô'&&x.source==='Fed')
 const pos=/\b(gains?|surges?|soars?|rall(y|ies)|rises?|inflows?|approved|approval|jumps?|rebounds?|climbs?|bullish)\b/i.test(h)
 const neg=tags['Rủi ro'].test(h)||/\b(drops?|dips?|crash\w*|falls?|plunges?|declines?|outflows?|losses|bearish|rejected|ban|slumps?)\b/i.test(h)
 return {...x,subjects,dir:pos===neg||/\b(not|no|never|denies)\b|\?/i.test(h)?0:pos?1:-1}
}
function display(){
 const subset=posts.filter(x=>(!$('src').selectedIndex||x.source===$('src').value)&&(!$('topic').selectedIndex||x.subjects.includes($('topic').value)))
 const box=$('items');box.replaceChildren()
 if(!subset.length)box.textContent=newsOK?'Không có tin phù hợp trong 7 ngày.':'Không đọc được nguồn tin.'
 for(const x of subset.slice(0,limit)){
 const card=document.createElement('article'),a=document.createElement('a'),small=document.createElement('small'),badge=document.createElement('span')
 small.textContent=x.source+' · '+date(x.at)+' · ';badge.className=x.dir>0?'up':x.dir<0?'down':'mute';badge.textContent=x.dir>0?'Tích cực':x.dir<0?'Tiêu cực':'Chưa rõ'
 a.textContent=x.title;a.href=x.url;a.target='_blank';a.rel='noopener noreferrer';card.append(small,badge,a)
 if(x.subjects.length){const chip=document.createElement('div');chip.className='chip';chip.textContent=x.subjects.join(' · ');card.append(chip)}
 box.append(card)}
 $('more').hidden=subset.length<=limit
}
async function loadNews(){
 pendingNews=true;const id=++storyId;put('stamp','Đang tải…')
 try{
 const r=await get('/news',21500);if(storyId!==id)return
 if(!r.sources.some(x=>x.ok)||Math.abs(Date.now()-r.at)>600000)throw Error()
 posts=r.items.map(classify);newsAt=r.at;newsOK=true
 put('sources',r.sources.map(x=>x.name+(x.ok?' ✓':' lỗi')).join('  ·  '));put('stamp',date(r.at))
 const fresh=posts.filter(x=>Date.now()-x.at<86400000),u=fresh.filter(x=>x.dir>0).length,d=fresh.filter(x=>x.dir<0).length
 tone='Tin 24 giờ '+(fresh.length===0?'chưa có':Math.abs(u-d)<3?'chưa rõ xu hướng':u>d?'nghiêng tích cực':'nghiêng tiêu cực')
 put('mood','Toàn bộ 24 giờ · '+u+' tích cực, '+d+' tiêu cực, '+(fresh.length-u-d)+' chưa rõ')
 }catch{if(id!==storyId)return;newsOK=false;newsAt=Date.now();posts=[];tone='Thiếu dữ liệu tin tức';put('stamp','Lỗi tải tin');put('sources','');put('mood','')}
 pendingNews=false;display();brief()
}
function refresh(){market();loadNews();loadContext()}
$('pair').onchange=()=>{if(['BTC','ETH','SOL'].includes($('topic').value)){$('topic').value=$('pair').value.slice(0,-4);$('topic').onchange()}frames=[];flow={};draw();summary='';brief();for(const k of ['quote','trend','vote','oi','fund'])put(k,'—');market()}
$('refresh').onclick=refresh
$('src').onchange=$('topic').onchange=()=>{limit=12;$('items').scrollTop=0;display()}
$('more').onclick=()=>{limit+=12;display()}
function update(){if(document.hidden||!$('auto').checked)return
 if(Date.now()-marketAt>=60000&&!$('refresh').disabled)market()
 if(!pendingNews&&Date.now()-newsAt>=(newsOK?300000:90000))loadNews();if(!pendingCtx&&Date.now()-ctxAt>=(ctx.FNG&&!Object.values(ctx).includes(null)?1800000:180000))loadContext()}
document.addEventListener('visibilitychange',sync);$('auto').onchange=sync
$('jump').onclick=()=>$('trendPanel').scrollIntoView()
$('related').onclick=()=>{$('src').selectedIndex=0;$('topic').value=$('pair').value.slice(0,-4);$('topic').onchange();$('stories').scrollIntoView()}
connect();setInterval(()=>{showLiq();if(marketAt&&Date.now()-marketAt>180000){summary='Giá đã quá 3 phút, cần cập nhật';put('trend','Dữ liệu cũ');for(const k of ['quote','fund','oi','breadth','vote'])put(k,'—');$('meter').style.background='';frames=[];draw()}
 if(newsOK&&Date.now()-newsAt>=720000)tone='Bảng tin đã quá 12 phút'
 brief()},15000)
setInterval(update,15000);draw();refresh()
</script></html>`
