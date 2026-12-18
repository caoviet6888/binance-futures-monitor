(()=>{
'use strict';
if(window.top!==window.self||location.pathname!=='/'&&location.pathname!=='/index.html')return;
const by=id=>document.getElementById(id),html=document.documentElement;
function start(){
 const root=by('vr1');if(!root)return setTimeout(start,400);
 if(by('pcDesk'))return;
 const host=document.createElement('div');host.id='pcDesk';
 const view=host.attachShadow({mode:'open'}),$=s=>view.querySelector(s),all=s=>[...view.querySelectorAll(s)];
 const labels=['Bot chính','MACD Cross','EMA Cross','MACD giao cắt','EMA giao cắt','Bollinger','Đọc biểu đồ','Trade Paper','TradFi','Phân kỳ RSI'];
 const pad=n=>String(n).padStart(2,'0');
 view.innerHTML=`<style>
 *{box-sizing:border-box;scrollbar-color:#304253 transparent;scrollbar-width:thin}
 :host{--bg:#090f18;--card:#101925;--line:#223040;--muted:#91a5bd;--green:#46dfb4;--red:#ff7183;color:#e3ebf6;font:14px 'Segoe UI',Arial,sans-serif;font-variant-numeric:tabular-nums}
 button,input,select{font:inherit;color:inherit;background:none;border:none;border-radius:5px;padding:7px 10px;cursor:pointer;white-space:nowrap}
 button:hover,button.on{color:var(--green);background:#163832}
 button:focus-visible,input:focus-visible{outline:2px solid var(--green)}
 input,select{background:#192638;min-width:0}input{cursor:text;width:115px;font-weight:650;text-transform:uppercase}
 .desk{display:grid;grid-template:56px minmax(0,1fr) / var(--rail) minmax(0,1fr);height:100dvh;min-width:980px;overflow:auto;background:var(--bg)}
 header,aside,.box,.bar{background:var(--card)}
 header,.line,.bar,.tabs,.tools{display:flex;align-items:center;gap:8px}
 header{grid-column:1/-1;border-bottom:1px solid var(--line);padding-right:14px;gap:16px}
 .brand{width:var(--rail);padding-left:17px;letter-spacing:.5px;font-weight:800;font-size:16px}
 .green,.up,.brand span{color:var(--green)}.down{color:var(--red)}
 small,.dim,.tabs,.tools,aside{color:var(--muted)}small{font-size:12px}
 .push{margin-left:auto}header button{padding:7px;font-size:13px}
 header b{margin-left:7px}header .quote{border-left:1px solid var(--line);padding-left:13px}
 aside{overflow:auto;padding:10px;border-right:1px solid var(--line)}
 aside button{width:100%;text-align:left;display:flex;align-items:center;gap:12px;margin:2px 0;height:clamp(33px,4.4vh,46px);font-weight:550;color:#cad7e8}
 aside button.on{box-shadow:inset 3px 0 var(--green)}
 aside b{font:600 12px monospace;color:#89a1ba}
 aside h5{letter-spacing:1.6px;font-size:10px;margin:16px 10px 7px}
 main{display:grid;grid-template-columns:minmax(0,1fr) 29%;grid-template-rows:minmax(365px,1fr) clamp(185px,27vh,340px);padding:10px;gap:10px;overflow:auto}
 .box{min-width:0;min-height:0;border:1px solid var(--line);border-radius:9px;overflow:hidden;display:flex;flex-direction:column}
 .bar,.tabs,.tools{padding:9px 14px;border-bottom:1px solid var(--line);flex-wrap:wrap}
 .tabs,.tools{gap:3px;font-size:13px;padding:7px 12px}
 .tools button{padding:5px 7px}.bar strong{font-size:19px}
 .chart{position:relative;flex:1;min-height:180px}.chart canvas{position:absolute;inset:0;width:100%;height:100%;cursor:crosshair}
 #error{position:absolute;top:46%;left:10%;right:10%;text-align:center;pointer-events:none}
 #ohlc{padding:7px 15px;font-size:12px;min-height:30px;color:#a4b7ce}
 .bottom{grid-column:1/-1}.scroll{overflow:auto;flex:1}
 .empty{display:grid;place-content:center;justify-items:center;gap:10px;height:100%;color:var(--muted);padding:15px;text-align:center}
 .empty svg{width:38px;color:#507690}.empty button,.accent{background:#173b39;color:var(--green)}
 .tag{font:600 11px 'Segoe UI';padding:4px 7px;background:#283044;color:#becfee;border-radius:4px}
 .stats{display:flex;gap:24px;overflow:auto;padding:10px 16px;border-bottom:1px solid var(--line);white-space:nowrap}
 .stats b{margin-left:8px}.signal{margin:10px;padding:13px;background:#152232;border:1px solid #2d4156;border-radius:7px}
 .signal div{margin-top:9px;display:flex;justify-content:space-between}
 table{font-size:13px;width:100%;border-collapse:collapse;text-align:left;white-space:nowrap}td,th{padding:9px 15px;border-bottom:1px solid var(--line)}th{color:var(--muted);font-weight:500}
 #panel{padding:8px 14px;display:flex;align-items:center;gap:15px;height:52px} [hidden]{display:none!important}
 @media(max-width:1350px){:host{font-size:13px}header{gap:5px}.brand{font-size:14px}aside button{gap:7px;padding:6px}.stats{gap:14px}.bar{padding:6px 9px}.tools button{padding:4px}.tools{font-size:12px}header .quote{padding-left:6px}}
 </style>
 <div class="desk"><header><div class="brand">VIET <span>MONITOR</span> <small>PC</small></div>
 ${['BTC','ETH','XAU'].map(x=>'<button class="quote" data-symbol="'+x+'USDT">'+x+'<b>—</b></button>').join('')}
 <small class="push" id="connection">Đang kết nối</small><small>R183 PC</small><button id="lock">Khóa</button><button id="original">Giao diện cũ</button></header>
 <aside><button data-tab="home" class="on"><b>▦</b>Tổng quan</button><button data-tab="config"><b>☷</b>Cấu hình chung</button><h5>ĐIỀU KHIỂN BOT</h5>
 ${labels.map((x,i)=>'<button data-tab="'+pad(i+1)+'"><b>'+pad(i+1)+'</b>'+x+'</button>').join('')}
 <h5>PHÂN TÍCH</h5><button data-tab="ai">AI phân tích</button><button data-tab="brain">Super Brain</button><button data-tab="radar">Radar thị trường</button></aside>
 <div id="panel" hidden><button data-tab="home">← Tổng quan</button><strong></strong><small class="push">Esc để quay lại</small></div>
 <main><section class="box"><div class="bar"><form><input aria-label="Mã hợp đồng" value="BTCUSDT" maxlength="28" spellcheck="false"></form><strong id="price">—</strong><small id="change"></small><small class="push">Binance Futures</small><button id="reload" title="Tải lại">↻</button></div>
 <div class="tools">${['1m','3m','5m','15m','30m','1h','2h','4h','6h','8h','12h','1d'].map(t=>'<button data-tf="'+t+'">'+t+'</button>').join('')}<button class="push on" id="ema">EMA 7/20</button><button id="bb">BB</button><button id="advanced">V190</button><button id="zoom">⛶</button></div>
 <div id="ohlc"></div><div class="chart"><canvas></canvas><div id="error"></div></div></section>
 <section class="box" id="signals"><div class="bar"><b>Tín hiệu BOT 07</b><span class="push tag" id="count">0</span></div><div class="tabs"><button class="on" data-side="0">Tất cả</button><button data-side="1">Long</button><button data-side="-1">Short</button></div><div class="scroll" id="feed"></div><div class="bar"><small>Kịch bản đã lưu trên PC</small><button class="push accent" data-tab="07">Mở BOT 07</button></div></section>
 <section class="box bottom"><div class="tabs"><button class="on" data-list="OPEN">Vị thế</button><button data-list="WAIT">Lệnh chờ</button><button data-list="PNL">PnL theo bot</button><button data-list="DONE">Lịch sử</button><span class="push tag">PAPER</span><button data-tab="08" class="accent">BOT TRADE ↗</button></div>
 <div class="stats"></div><div class="scroll" id="orders"></div></section></main></div>`;
 const esc=x=>String(x??'—').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
 const price=x=>Number.isFinite(x)?x.toLocaleString('en-US',{maximumFractionDigits:Math.abs(x)>=100?2:Math.abs(x)>=1?5:10}):'—';
 const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
 const bind=(k,fn)=>all('[data-'+k+']').forEach(b=>b.onclick=()=>fn(b.dataset[k]));
 const mark=(k,val)=>all('[data-'+k+']').forEach(b=>b.classList.toggle('on',b.dataset[k]===val));
 const targets={config:'.vrrow,#vrConfigSaveR6,#vr249controls,#vr295botStatus,#vr229groups,#vr234alerts,#vr231frames','07':'#bot07LaunchDock,#bot07Outside18,#master07entry','08':'#autoTradeR1','09':'#vrBot09TradFi52','10':'#vietBot10R148',ai:'#vietBrainDockR140',brain:'#vietBrainDockR140',radar:'#main07R1Results'};
 let active='home';
 function clearPanel(){
  root.removeAttribute('data-pc-panel');
  root.querySelectorAll('[data-pc-hide],[data-pc-show]').forEach(e=>{delete e.dataset.pcHide;delete e.dataset.pcShow});
 }
 function tab(id){
  clearPanel();active=id;mark('tab',id);$('main').hidden=id!=='home';$('#panel').hidden=id==='home';
  if(id==='home'){draw();return}
  let sel=targets[id]||'[data-bot-r46="'+id+'"]';
  if(id==='01')sel+=',#main07R1Results';
  const nodes=[...root.querySelectorAll(sel)];
  $('#panel strong').textContent=$('aside [data-tab="'+id+'"]').textContent;
  if(!nodes.length){$('#panel strong').textContent+=' · Chưa tải bảng, xem Giao diện cũ';return}
  const keep=new Set(nodes);
  for(const n of nodes)for(let el=n;el!==root;el=el.parentElement)keep.add(el);
  for(const n of keep){
   n.dataset.pcShow='';
   for(const sibling of n.parentElement.children)if(!keep.has(sibling)&&!nodes.some(x=>x.contains(sibling)))sibling.dataset.pcHide='';
  }
  root.dataset.pcPanel=id;
  if(id==='09')by('vrBot09TradFi52').open=true;
  if(id==='08'&&by('autoTradePanelR182')?.hidden)root.querySelector('[data-trade-toggle-r182]')?.click();
  if(id==='brain'){const d=by('vietSuperBrainR138');if(d?.matches('details'))d.open=true}
  root.scrollTop=0;
 }
 bind('tab',tab);
 $('#lock').onclick=()=>by('vrGlobalLockBarR6')?.querySelector('[data-lock]')?.click();
 $('#original').onclick=()=>{tab('home');html.classList.remove('pc183');host.hidden=true;window.scrollTo(0,0)};
 const back=document.createElement('button');back.type='button';back.id='pcReturn';back.textContent='← R183 PC';root.prepend(back);
 back.onclick=()=>{host.hidden=false;html.classList.add('pc183');draw()};
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.querySelector('dialog[open]')&&active!=='home')tab('home')});
 let side='0',list='OPEN',sym='BTCUSDT',tf='15m',candles=[],cursor=null,limit=105,last=0,seq=0,abort;
 const canvas=$('canvas'),ctx=canvas.getContext('2d');
 const empty=(msg)=>'<div class="empty"><svg viewBox="0 0 40 32" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 3v26h34M8 22l9-10 7 5L36 4"/></svg>'+msg+'</div>';
 const set=(s,v)=>{let el=$(s);if(el._last!==v){el.innerHTML=v;el._last=v}};
 function update(){
  if(!html.classList.contains('pc183')||document.hidden)return;
  const raw=read('vrBot07LockedR18.v1',[]);
  const rows=(Array.isArray(raw)?raw:[]).filter(a=>Array.isArray(a)&&a[1]?.state==='ĐANG ĐƯỢC BỘ LỌC XÁC NHẬN'&&(!+side||a[0].split('|')[2]===side)).sort((a,b)=>b[1].confirmedAtR1473-a[1].confirmedAtR1473);
  $('#count').textContent=rows.length;
  set('#feed',rows.map(([key,r])=>{
   let [pair,t,d]=key.split('|'),age=Date.now()-(r.confirmedAtR1473||0);
   return '<article class="signal"><b class="'+(d==='1'?'up':'down')+'">'+(d==='1'?'LONG':'SHORT')+'</b>　'+esc(pair)+' · '+esc(t)+'<div><small>Entry</small>'+price(r.entry)+'</div><div class="up">TP 1 / 2 / 3 <span>'+[r.tp1,r.tp2,r.tp3].map(price).join(' / ')+'</span></div><div class="down">SL <span>'+price(r.sl)+'</span></div><div><small>'+(age>90000?'Dữ liệu cũ · ':'')+esc(new Date(r.confirmedAtR1473).toLocaleString('vi-VN'))+'</small></div></article>'
  }).join('')||empty('Chưa có kịch bản phù hợp'));
  const paper=read('viet-auto-paper-r1',{}),orders=Array.isArray(paper.orders)?paper.orders:[];
  const cards=s=>[...root.querySelectorAll('#autoTradeR1 ['+s+']>div')].map(x=>[x.querySelector('small')?.textContent,x.querySelector('strong')?.textContent]);
  set('.stats',cards('data-overview').slice(0,5).map(([k,v])=>'<small>'+esc(k)+'<b>'+esc(v)+'</b></small>').join(''));
  const table=(heads,lines)=>'<table><thead><tr>'+heads.map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+lines.map(row=>'<tr>'+row.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
  if(list==='PNL'){set('#orders',table(['Chỉ số','USDT / Kết quả'],cards('data-source-pnl')));return}
  const selection=orders.filter(o=>list==='DONE'?!['OPEN','WAIT'].includes(o.state):o.state===list).reverse();
  set('#orders',selection.length?table(['Thời gian tạo','Nguồn','Mã','Khung','Hướng','Entry','TP','SL','PnL đã ghi nhận','Trạng thái'],selection.map(o=>[new Date(o.created).toLocaleString('vi-VN'),o.source,o.sym,o.tf,o.side===1?'LONG':'SHORT',price(o.fill??o.entry),(o.targets||[]).map(price).join(' / '),price(o.sl),price(o.pnl),o.state])):empty(({OPEN:'Chưa có vị thế mở',WAIT:'Chưa có lệnh chờ',DONE:'Chưa có lệnh đã đóng'})[list]));
 }
 bind('side',s=>{side=s;mark('side',s);update()});bind('list',s=>{list=s;mark('list',s);update()});
 function draw(){
  if(!canvas.offsetWidth||!candles.length)return;
  const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(2,devicePixelRatio);
  canvas.width=w*dpr;canvas.height=h*dpr;ctx.scale(dpr,dpr);
  const a=candles.slice(-limit),n=a.length,dx=(w-96)/n,x=i=>12+dx*(i+.5);
  const high=Math.max(...a.map(b=>b[2])),low=Math.min(...a.map(b=>b[3])),range=high-low||1;
  const y=v=>12+(high-v)/range*(h*.73-18),vol=Math.max(1,...a.map(b=>b[5]));
  const line=(x1,y1,x2,y2,c)=>{ctx.strokeStyle=c;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()};
  ctx.font='11px Segoe UI,Arial';ctx.fillStyle='#92a5bc';
  for(let i=0;i<=5;i++){let v=low+i*range/5;line(0,y(v),w-80,y(v),'#203040');ctx.fillText(price(v),w-77,y(v)+4,75)}
  for(let i=0;i<n;i+=Math.max(1,Math.ceil(n/7))){let t=new Date(a[i][0]);line(x(i),0,x(i),h-24,'#1a2939');ctx.fillText(tf.endsWith('m')?t.toTimeString().slice(0,5):t.getDate()+'/'+(t.getMonth()+1)+' '+pad(t.getHours())+'h',x(i),h-6)}
  a.forEach((b,i)=>{const c=b[4]>=b[1]?'#2bcca0':'#f0667d',bw=Math.max(1,dx*.68);line(x(i),y(b[2]),x(i),y(b[3]),c);ctx.fillStyle=c;ctx.fillRect(x(i)-bw/2,y(Math.max(b[1],b[4])),bw,Math.max(1,Math.abs(y(b[1])-y(b[4]))));ctx.fillStyle=c+'88';ctx.fillRect(x(i)-bw/2,h-25,bw,-h*.16*b[5]/vol)});
  function plot(values,c){ctx.save();ctx.beginPath();ctx.rect(0,0,w-80,h*.76);ctx.clip();ctx.strokeStyle=c;ctx.lineWidth=1.4;ctx.beginPath();values.slice(-n).forEach((v,i)=>{if(Number.isFinite(v))ctx.lineTo(x(i),y(v))});ctx.stroke();ctx.restore()}
  if($('#ema').classList.contains('on'))for(const p of [7,20]){let e=candles[0][4];plot(candles.map(b=>e+=(b[4]-e)*2/(p+1)),p===7?'#f8bd59':'#9a95ff')}
  if($('#bb').classList.contains('on'))for(const s of [-1,1])plot(candles.map((b,i)=>{if(i<19)return NaN;let v=candles.slice(i-19,i+1).map(t=>t[4]),m=v.reduce((a,b)=>a+b)/20;return m+s*2*Math.sqrt(v.reduce((a,b)=>a+(b-m)**2,0)/20)}),'#53a8ee');
  let b=a.at(-1);ctx.setLineDash([4,4]);line(0,y(b[4]),w-80,y(b[4]),'#7bbfbc');
  if(cursor){let i=Math.max(0,Math.min(n-1,Math.floor((cursor.x-12)/dx)));b=a[i];line(x(i),0,x(i),h-24,'#91a6be');line(0,cursor.y,w-80,cursor.y,'#91a6be')}
  $('#ohlc').textContent=new Date(b[0]).toLocaleString('vi-VN')+'　 O '+price(b[1])+'　 H '+price(b[2])+'　 L '+price(b[3])+'　 C '+price(b[4])+'　 Vol '+price(b[5]);
 }
 canvas.onpointermove=e=>{cursor={x:e.offsetX,y:e.offsetY};draw()};canvas.onpointerleave=()=>{cursor=null;draw()};
 canvas.onwheel=e=>{e.preventDefault();limit=Math.max(30,Math.min(200,limit+Math.sign(e.deltaY)*10));draw()};
 for(const k of ['ema','bb'])$('#'+k).onclick=e=>{e.target.classList.toggle('on');draw()};
 $('#advanced').onclick=e=>{
  e.stopPropagation();
  setTimeout(()=>{
   host.dataset.advanced='1';
   try{if(!window.r148IndependentViewer?.open(sym,tf))$('#error').textContent='V190 chưa sẵn sàng'}
   finally{delete host.dataset.advanced}
  },0);
 };
 $('#zoom').onclick=()=>{let z=$('#signals').hidden=!$('#signals').hidden;$('.bottom').hidden=z;$('main').style.gridTemplate=z?'1fr / 1fr':'';draw()};
 new ResizeObserver(draw).observe(canvas);
 const base='https://fapi.binance.com/fapi/v1/';
 async function fetchChart(reset=false){
  if(!html.classList.contains('pc183')||document.hidden)return;
  const id=++seq;abort?.abort();abort=new AbortController();
  if(reset){candles=[];canvas.width=canvas.width;last=0;$('#ohlc').textContent='';$('#price').textContent='—';$('#change').textContent='';$('#error').textContent='Đang tải nến…';$('#connection').textContent='Đang kết nối'}
  const timer=setTimeout(()=>abort.abort(),7500);
  try{
   const res=await fetch(base+'klines?symbol='+encodeURIComponent(sym)+'&interval='+tf+'&limit=250',{signal:abort.signal,cache:'no-store'});
   const data=await res.json();if(id!==seq)return;
   if(!res.ok||!Array.isArray(data)||data.length<2)throw Error();
   const next=data.map(b=>b.slice(0,6).map(Number));if(next.some(b=>b.length!==6||!b.every(Number.isFinite)))throw Error();
   candles=next;last=Date.now();const b=candles.at(-1),p=(b[4]/b[1]-1)*100;
   $('#price').textContent=price(b[4]);$('#change').textContent=(p>=0?'+':'')+p.toFixed(2)+'% · '+tf;$('#change').className=p>=0?'up':'down';
   $('#connection').textContent='● Nến '+new Date(last).toLocaleTimeString('vi-VN');$('#connection').className='push up';$('#error').textContent='';draw();
  }catch{if(id===seq){$('#connection').textContent=last?'Nến cũ · '+new Date(last).toLocaleTimeString('vi-VN'):'Không có dữ liệu';$('#connection').className='push down';$('#error').textContent=last?'Đang hiển thị nến cũ':'Không tải được nến · Kiểm tra mã hoặc thử lại ↻'}}
  finally{clearTimeout(timer)}
 }
 async function quotes(){
  if(document.hidden||!html.classList.contains('pc183'))return;
  for(const b of all('[data-symbol]'))fetch(base+'ticker/price?symbol='+b.dataset.symbol,{signal:AbortSignal.timeout(6500),cache:'no-store'}).then(r=>r.json()).then(d=>{b.querySelector('b').textContent=d.symbol===b.dataset.symbol?price(+d.price):'—'}).catch(()=>b.querySelector('b').textContent='—')
 }
 function select(s){sym=s;$('input').value=s;mark('symbol',s);tab('home');fetchChart(true)}
 $('form').onsubmit=e=>{e.preventDefault();let s=$('input').value.trim().toUpperCase();if(/^[A-Z0-9]{1,28}$/.test(s))select(s.endsWith('USDT')?s:s+'USDT');else $('input').value=sym};
 bind('symbol',select);bind('tf',t=>{tf=t;mark('tf',tf);fetchChart(true)});mark('tf',tf);mark('symbol',sym);
 $('#reload').onclick=()=>{fetchChart();quotes()};
 const layout=()=>{html.style.setProperty('--rail','clamp(168px,13vw,228px)');if(innerWidth<1000){clearPanel();html.classList.remove('pc183');host.hidden=true}};
 document.body.append(host);html.classList.add('pc183');layout();if(html.classList.contains('pc183')&&by('r148IndependentChart')?.open)window.r148IndependentViewer?.close();window.addEventListener('resize',layout);
 const title=()=>{if(document.title!=='VIET MONITOR PRO · R183 PC')document.title='VIET MONITOR PRO · R183 PC'};
 title();update();quotes();fetchChart(true);
 setInterval(()=>{title();update()},2500);setInterval(fetchChart,10000);setInterval(quotes,15000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){quotes();fetchChart();update()}});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
