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
let cached,pending
async function news(){
 if(cached&&Date.now()-cached.at<240000)return cached
 if(pending)return pending
 pending=Promise.all(Object.entries(feeds).map(async([name,url])=>{
  try{
   const r=await fetch(url,{signal:AbortSignal.timeout(8000),headers:{Accept:'application/rss+xml,application/xml,text/xml'}})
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
export default {async fetch(req){
 const u=new URL(req.url),p=u.pathname
 if(req.method!=='GET')return new Response(null,{status:405})
 if(p==='/news')return Response.json(await news(),{headers:{'Cache-Control':'private,max-age=60'}})
 if(p==='/market'){
 const s=u.searchParams.get('symbol'),t=u.searchParams.get('interval')
 if(!['BTCUSDT','ETHUSDT','SOLUSDT'].includes(s)||!['1m','5m','15m','1h','4h','1d','1w','breadth','funding','oi'].includes(t))return new Response(null,{status:400})
 const path=t==='breadth'?'ticker/24hr':t==='funding'?'premiumIndex?symbol='+s:t==='oi'?'openInterest?symbol='+s:'klines?symbol='+s+'&interval='+t+'&limit=100'
 try{const r=await fetch(api+path,{signal:AbortSignal.timeout(7000)});if(r.ok)return Response.json(await r.json())}catch{}
 return new Response(null,{status:503})
 }
 if(p!=='/')return new Response(null,{status:404})
 return new Response(page,{headers:{'content-type':'text/html;charset=UTF-8','Cache-Control':'no-store','Content-Security-Policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self' https://fapi.binance.com; base-uri 'none'; form-action 'none'"}})
}}
const page=String.raw`<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>BOT 12 · Thị trường & tin tức</title>
<style>
*{box-sizing:border-box}body{margin:auto;max-width:1200px;background:#0b121b;color:#edf2f8;font:16px/1.5 system-ui;padding:20px}header,.row,nav{display:flex;align-items:center;gap:12px;flex-wrap:wrap;justify-content:space-between}header{border-bottom:1px solid #293440;padding-bottom:16px}b,.up{color:#5be0bb}.down{color:#ff8a83}.mute,small,summary{color:#a5b5c7;font-size:14px}header strong{letter-spacing:1px}button,select{color:#edf2f8;background:#172431;border:1px solid #344659;border-radius:9px;font:inherit;padding:9px 12px;cursor:pointer}button:hover,select:hover{border-color:#5be0bb}h1{font-size:clamp(24px,4vw,36px);margin:22px 0 4px}h2{font-size:18px;margin:0}p{margin:7px 0}main{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:18px 0;align-items:start}section,details{border:1px solid #263443;background:#111c28;border-radius:16px;padding:18px;margin-bottom:14px;min-width:0}summary{cursor:pointer}#trend{font-size:28px;font-weight:700}#chart{width:100%;height:124px;display:block;margin:10px 0}#frames{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;margin:14px 0}.cell{border:1px solid #2f4051;text-align:left;padding:9px;min-width:0}.cell[aria-pressed=true]{border-color:#57d4bc;background:#183936}.cell span{display:block;font-size:15px;font-weight:600}#meter{height:9px;border-radius:6px;margin:12px 0;background:#344659}a{display:block;color:inherit;text-decoration:none;font-weight:550;margin-top:5px;overflow-wrap:anywhere}a:hover{text-decoration:underline;color:#82e6d4}article{border-top:1px solid #283746;padding:14px 0}#items{max-height:760px;overflow:auto}#filters{margin:12px 0}#filters select{max-width:100%;font-size:14px}.yellow{color:#f4c26c}.chip{color:#72d7ff;font-size:14px}#brief{border-left:3px solid #64d2bc;padding-left:12px;margin:15px 0}#sources{margin:10px 0;display:block}#quote{font-size:20px;font-weight:bold}#refresh{background:#65dfbc;color:#0c2120;font-weight:650}button:disabled{opacity:.55}details{font-size:15px} @media(max-width:800px){main{grid-template-columns:1fr;gap:0}body{padding:12px}section{padding:13px}.cell{padding:6px}#items{max-height:none}header,.row,nav{gap:7px}small{font-size:13px}}
</style>
<header><strong>VIET MONITOR <b>PRO</b></strong><nav><small>BOT 12 / FREE</small><button id="refresh">Cập nhật</button></nav></header>
<div class="row"><h1>Thị trường & tin tức</h1><small id="clock">Đang đồng bộ…</small></div>
<div id="brief" aria-live="polite">Đang đọc dữ liệu công khai…</div>
<nav><a href="#stories" class="chip">Đến bảng tin ↓</a><label><input id="auto" type="checkbox" checked> Tự cập nhật khi mở trang</label></nav>
<main><div>
<section><div class="row"><select id="pair" aria-label="Hợp đồng"><option>BTCUSDT</option><option>ETHUSDT</option><option>SOLUSDT</option></select><span id="quote">—</span></div>
<p id="trend">Đang phân tích</p><small id="vote"></small><svg id="chart" viewBox="0 0 480 124" preserveAspectRatio="none" aria-label="Giá đóng cửa"></svg><div id="caption" class="mute"></div><div id="frames"></div><small id="ema"></small>
</section>
<section><h2>Độ rộng thị trường · 24 giờ</h2><div id="meter"></div><div class="row" id="breadth">Đang tải…</div><p class="mute">Các mã kết thúc bằng USDT trên Binance Futures</p><hr style="border:0;border-top:1px solid #304051"><div class="row"><span>Funding gần nhất</span><strong id="fund">—</strong></div><div class="row"><span>Hợp đồng mở (OI)</span><strong id="oi">—</strong></div></section>
<details><summary>Cách BOT 12 đánh giá</summary><p>Mỗi khung dùng tối đa 100 nến đã đóng. Tăng khi giá trên EMA9 và EMA9 trên EMA20, giảm khi thứ tự đảo ngược. Còn lại là đi ngang. Cần ít nhất 5 khung hợp lệ và 60% cùng hướng để kết luận thiên tăng hoặc giảm.</p><p>Bảng tin giữ tối đa 7 ngày, lọc trùng theo đường dẫn hoặc tiêu đề chuẩn hóa. Nhãn sắc thái dựa trên từ khóa tiếng Anh, có thể hiểu sai ngữ cảnh. Chỉ đếm tin trong 24 giờ để đối chiếu với giá. Thời gian hiển thị theo thiết bị.</p><p>Dữ liệu giá làm mới mỗi phút, tin mỗi 5 phút khi trang đang hiển thị. BOT chỉ quan sát, không giao dịch.</p></details></div>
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
function brief(){put('brief',[summary,tone].filter(Boolean).join(' · ')||'Đang đối chiếu…')}
async function get(url,delay=8500){const r=await fetch(url,{signal:AbortSignal.timeout(delay),cache:'no-store'});if(!r.ok)throw Error();return r.json()}
async function market(){
 const id=++seq,sym=$('pair').value
 $('refresh').disabled=true;put('clock','Đang tải '+sym+'…')
 async function read(t){
 const extra={breadth:'ticker/24hr',funding:'premiumIndex?symbol='+sym,oi:'openInterest?symbol='+sym}
 const path=extra[t]||'klines?symbol='+sym+'&interval='+t+'&limit=100'
 try{return await get('https://fapi.binance.com/fapi/v1/'+path,6500)}catch{try{return await get('/market?symbol='+sym+'&interval='+t)}catch{return null}}
 }
 const all=await Promise.all([...times,'breadth','funding','oi'].map(read))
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
 const id=++storyId;put('stamp','Đang tải…')
 try{
 const r=await get('/news',13000);if(storyId!==id)return
 if(!r.sources.some(x=>x.ok)||Math.abs(Date.now()-r.at)>600000)throw Error()
 posts=r.items.map(classify);newsAt=r.at;newsOK=true
 put('sources',r.sources.map(x=>x.name+(x.ok?' ✓':' lỗi')).join('  ·  '));put('stamp',date(r.at))
 const fresh=posts.filter(x=>Date.now()-x.at<86400000),u=fresh.filter(x=>x.dir>0).length,d=fresh.filter(x=>x.dir<0).length
 tone='Tin 24 giờ '+(fresh.length===0?'chưa có':Math.abs(u-d)<3?'chưa rõ xu hướng':u>d?'nghiêng tích cực':'nghiêng tiêu cực')
 put('mood','Toàn bộ 24 giờ · '+u+' tích cực, '+d+' tiêu cực, '+(fresh.length-u-d)+' chưa rõ')
 }catch{if(id!==storyId)return;newsOK=false;newsAt=Date.now();posts=[];tone='Thiếu dữ liệu tin tức';put('stamp','Lỗi tải tin');put('sources','');put('mood','')}
 display();brief()
}
function refresh(){market();loadNews()}
$('pair').onchange=()=>{frames=[];draw();summary='';brief();for(const k of ['quote','trend','vote','oi','fund'])put(k,'—');market()}
$('refresh').onclick=refresh
$('src').onchange=$('topic').onchange=()=>{limit=12;$('items').scrollTop=0;display()}
$('more').onclick=()=>{limit+=12;display()}
function update(){if(document.hidden||!$('auto').checked)return
 if(Date.now()-marketAt>=60000&&!$('refresh').disabled)market()
 if(Date.now()-newsAt>=300000)loadNews()}
document.addEventListener('visibilitychange',update);$('auto').onchange=update
setInterval(update,15000);draw();refresh()
</script></html>`
