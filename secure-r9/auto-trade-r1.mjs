// AUTO TRADE R1. Paper simulation only; no exchange credentials or order endpoints.
export function paperEngineR1(saved={}){
 const sources=['main','macd','ema','smartmacd','smartema','boll','bot07'];
 const s={balance:1000,initial:1000,maxNotional:100,riskPct:1,maxOpen:3,lossPct:3,fee:.0005,enabled:false,selected:sources.slice(),orders:[],seen:{},seq:0,day:'',dayStart:1000,dayPnl:0,blocked:'',...saved,enabled:false};
 const active=o=>o.state==='WAIT'||o.state==='OPEN';
 const day=t=>new Date(t).toISOString().slice(0,10);
 const roll=t=>{if(s.day!==day(t)){s.day=day(t);s.dayStart=s.balance;s.dayPnl=0;s.blocked=''}};
 const fresh=(q,sym,now)=>q&&q.sym===sym&&Number.isFinite(q.at)&&q.at<=now+1000&&now-q.at<=15000&&Number.isFinite(q.price)&&q.price>0;
 const key=(source,sym,e)=>[source,sym,e.tf,e.side,Number(e.entry.toPrecision(7)),Number(e.sl.toPrecision(7))].join('|');
 const trim=now=>{for(const k of Object.keys(s.seen))if(now-s.seen[k]>86400000)delete s.seen[k];const closed=s.orders.filter(o=>!active(o));if(closed.length>300)s.orders=s.orders.filter(active).concat(closed.slice(-300))};
 const event=(o,t,kind,price,qty,pnl)=>{o.log.push({t,kind,price,qty,pnl});o.updated=t};
 const halt=()=>s.dayPnl<=-s.dayStart*s.lossPct/100||s.balance<=0;
 function realize(o,price,qty,t,kind){
  qty=Math.min(o.remaining,qty);if(!(qty>0))return;
  const net=o.side*(price-o.fill)*qty-price*qty*s.fee;
  o.remaining=Math.max(0,o.remaining-qty);o.pnl+=net;s.balance+=net;s.dayPnl+=net;
  event(o,t,kind,price,qty,net);
  if(o.remaining<=o.qty*1e-8){o.remaining=0;o.state='CLOSED';o.reason=kind;s.seen[o.key]=t}
 }
 function cancel(o,t,why){o.state='CANCEL';o.reason=why;s.seen[o.key]=t;event(o,t,why,null,0,0)}
 function stop(t){s.enabled=false;for(const o of s.orders.filter(o=>o.state==='WAIT'))cancel(o,t,'PAUSE');return true}
 function start(t){roll(t);if(halt()){s.blocked='Chạm giới hạn lỗ ngày UTC';return false}s.enabled=true;s.blocked='';return true}
 function ingest(source,sym,candidates,q,now){
  if(!s.enabled||!s.selected.includes(source)||!sources.includes(source)||!fresh(q,sym,now)||!/^[A-Z0-9_]{2,30}USDT$/.test(sym))return 0;
  roll(now);trim(now);if(halt()){stop(now);s.blocked='Chạm giới hạn lỗ ngày UTC';return 0}
  let count=0;
  for(const e of candidates){
   if(!e||![1,-1].includes(e.side)||!/^\d+[mhd]$/.test(e.tf)||![e.entry,e.sl,e.tp1].every(v=>Number.isFinite(v)&&v>0))continue;
   const side=e.side,entry=e.entry,sl=e.sl,first=e.tp1;
   if(side*(entry-sl)<=0||side*(first-entry)<=0||side*(q.price-sl)<=0||side*(first-q.price)<=0)continue;
   const k=key(source,sym,e),existing=s.orders.find(o=>active(o)&&o.sym===sym);
   if(existing){if(existing.state==='WAIT'&&existing.key===k)existing.lastSignal=now;continue}
   if(s.seen[k]||s.orders.filter(active).length>=s.maxOpen)continue;
   const used=s.orders.filter(active).reduce((n,o)=>n+o.qty*o.entry,0),notional=Math.min(s.maxNotional,Math.max(0,s.balance-used));
   const qty=Math.min(notional/entry,s.balance*s.riskPct/100/(Math.abs(entry-sl)+2*entry*s.fee));
   if(!(qty>0))continue;
   const targets=[first];for(const v of [e.tp2,e.tp3])if(Number.isFinite(v)&&v>0&&side*(v-targets.at(-1))>0)targets.push(v);
   const weights=targets.length===3?[.5,.3,.2]:targets.length===2?[.6,.4]:[1];
   const o={id:++s.seq,key:k,source,sym,tf:e.tf,side,entry,sl,targets,weights,qty,remaining:qty,state:'WAIT',created:now,lastSignal:now,updated:now,fill:null,pnl:0,next:0,log:[],lastTick:0};
   event(o,now,'PLAN',entry,qty,0);s.orders.push(o);s.seen[k]=now;count++;
  }
  return count;
 }
 function tick(sym,price,at,now){
  if(!fresh({sym,price,at},sym,now))return false;
  roll(now);let changed=false;
  for(const o of s.orders.filter(o=>active(o)&&o.sym===sym)){
   if(at<=o.lastTick||at<o.created)continue;
   o.lastTick=at;o.mark=price;
   if(o.state==='WAIT'){
    if(!s.enabled||halt()||now-o.lastSignal>120000||now-o.created>1800000){cancel(o,now,'EXPIRED / PAUSE');changed=true;continue}
    if(o.side*(price-o.sl)<=0||o.side*(o.targets[0]-price)<=0){cancel(o,now,'INVALID BEFORE FILL');changed=true;continue}
    if(o.side*(price-o.entry)<=0){
     const fill=o.entry,fee=fill*o.qty*s.fee;
     o.state='OPEN';o.fill=fill;o.pnl=-fee;s.balance-=fee;s.dayPnl-=fee;event(o,now,'FILL',fill,o.qty,-fee);changed=true;
    }
   }
   if(o.state==='OPEN'){
    if(o.side*(price-o.sl)<=0){realize(o,price,o.remaining,now,'SL');changed=true;continue}
    while(o.next<o.targets.length&&o.side*(price-o.targets[o.next])>=0){const i=o.next++,amount=i===o.targets.length-1?o.remaining:o.qty*o.weights[i];realize(o,o.targets[i],amount,now,'TP'+(i+1));changed=true}
   }
  }
  if(halt()&&s.enabled){stop(now);s.blocked='Chạm giới hạn lỗ ngày UTC';changed=true}
  return changed;
 }
 function expire(now){let n=0;for(const o of s.orders.filter(o=>o.state==='WAIT'))if(!s.enabled||now-o.lastSignal>120000||now-o.created>1800000){cancel(o,now,'EXPIRED / PAUSE');n++}return n}
 function configure(v){
  if(s.orders.some(active)||s.enabled)return false;
  for(const [k,min,max] of [['maxNotional',1,100000],['riskPct',.1,5],['maxOpen',1,10],['lossPct',.1,20]])if(Number.isFinite(v[k]))s[k]=k==='maxOpen'?Math.trunc(Math.min(max,Math.max(min,v[k]))):Math.min(max,Math.max(min,v[k]));
  if(Array.isArray(v.selected))s.selected=sources.filter(x=>v.selected.includes(x));return true;
 }
 return {s,start,stop,ingest,tick,expire,configure,active};
}
export function paperUIR1(make){
 const key='viet-auto-paper-r1';let saved={};try{saved=JSON.parse(localStorage.getItem(key)||'{}')}catch{}
 const engine=make(saved),s=engine.s;let note='',lastPaint=0,host=null,launch=null,storageOK=true;const sockets=new Map();
 function save(){try{localStorage.setItem(key,JSON.stringify(s));storageOK=true}catch{storageOK=false;note='Không lưu được nhật ký; dừng mở lệnh mới';engine.stop(Date.now())}}
 const f=v=>Number.isFinite(v)?Number(v.toPrecision(8)).toString():'—',money=v=>Number(v).toFixed(2),names={main:'01 Chính',macd:'02 MACD',ema:'03 EMA',smartmacd:'04 Smart MACD',smartema:'05 Smart EMA',boll:'06 BOLL',bot07:'07 BTC / ETH / XAU'};
 function feed(source,sym,plans,live,now){
  if(!s.enabled)return 0;const n=engine.ingest(source,sym,plans,live,now);if(n){save();syncSockets();paint(true)}return n
 }
 function syncSockets(){
  const wanted=new Set(s.orders.filter(engine.active).map(o=>o.sym));
  for(const [sym,ws] of sockets)if(!wanted.has(sym)){sockets.delete(sym);ws.close()}
  for(const sym of wanted){const old=sockets.get(sym);if(old&&(old.readyState===0||old.readyState===1))continue;
   try{const ws=new WebSocket('wss://fstream.binance.com/ws/'+sym.toLowerCase()+'@aggTrade');sockets.set(sym,ws);
    ws.onmessage=e=>{if(sockets.get(sym)!==ws)return;try{const d=JSON.parse(e.data);if(d.s!==sym)return;const now=Date.now();if(engine.tick(sym,Number(d.p),Number(d.T),now)){save();paint(true)}else paint(false)}catch{}};
    ws.onerror=()=>{note='Luồng giá '+sym+' gặp lỗi; không giả lập khớp lệnh';paint(true)};
    ws.onclose=()=>{if(sockets.get(sym)===ws)sockets.delete(sym)};
   }catch{note='Không mở được luồng giá '+sym}
  }
 }
 function mount(){
  const root=document.getElementById('vr1');if(host){if(root&&host.parentNode!==root)root.prepend(host);else if(!host.isConnected)document.body.prepend(host);if(launch&&!launch.isConnected)document.body.append(launch);return}host=document.createElement('section');host.id='autoTradeR1';host.style.cssText='margin:8px 0;padding:10px;border:1px solid #52708a;border-radius:8px;background:#15212d;color:#dbe9f5;font:13px system-ui;overflow:auto';
  host.innerHTML='<h3 style="margin:0 0 6px">AUTO TRADE R1.1 · PAPER / MÔ PHỎNG</h3><small>Không có lệnh thật · chỉ chạy khi trình duyệt hoạt động · phí giả định 0,05% mỗi lượt, chưa gồm funding/trượt giá.</small><div data-ctrl style="display:flex;gap:6px;flex-wrap:wrap;margin:8px 0"><button data-start>▶ BẬT AUTO PAPER</button><button data-stop>■ DỪNG MỞ LỆNH</button></div><div data-settings style="display:flex;flex-wrap:wrap;gap:8px"><label>Vốn/lệnh tối đa USDT <input data-n type="number" min="1" max="100000" style="width:75px"></label><label>Rủi ro/lệnh % <input data-r type="number" min=".1" max="5" step=".1" style="width:60px"></label><label>Số mã tối đa <input data-m type="number" min="1" max="10" style="width:55px"></label><label>Lỗ ngày % <input data-l type="number" min=".1" max="20" step=".1" style="width:55px"></label><button data-save>LƯU CẤU HÌNH</button></div><div data-sources style="display:flex;flex-wrap:wrap;gap:8px;margin:6px 0"></div><pre data-stats style="white-space:pre-wrap"></pre><div data-table style="overflow:auto"></div><details><summary>Nhật ký lệnh gần nhất</summary><pre data-log style="white-space:pre-wrap;max-height:240px;overflow:auto"></pre></details>';
  const q=x=>host.querySelector(x);
  for(const [id,name] of Object.entries(names)){const label=document.createElement('label'),box=document.createElement('input');box.type='checkbox';box.value=id;box.checked=s.selected.includes(id);label.append(box,document.createTextNode(name));q('[data-sources]').append(label)}
  q('[data-n]').value=s.maxNotional;q('[data-r]').value=s.riskPct;q('[data-m]').value=s.maxOpen;q('[data-l]').value=s.lossPct;
  q('[data-save]').onclick=()=>{const ok=engine.configure({maxNotional:+q('[data-n]').value,riskPct:+q('[data-r]').value,maxOpen:+q('[data-m]').value,lossPct:+q('[data-l]').value,selected:[...q('[data-sources]').querySelectorAll('input:checked')].map(x=>x.value)});note=ok?'Đã lưu cấu hình PAPER':'Dừng và hoàn tất vị thế trước khi đổi cấu hình';save();paint(true)};
  q('[data-start]').onclick=()=>{if(!storageOK){note='Không thể lưu trạng thái';paint(true);return}engine.start(Date.now());save();paint(true)};
  q('[data-stop]').onclick=()=>{engine.stop(Date.now());note='Không nhận lệnh mới · tiếp tục theo dõi TP/SL của vị thế mở';save();paint(true)};
  if(root)root.prepend(host);else document.body.prepend(host);
  launch=document.createElement('button');launch.type='button';launch.id='autoTradeLaunchR11';launch.textContent='AUTO TRADE';launch.setAttribute('aria-controls','autoTradeR1');launch.onclick=()=>{if(document.documentElement.classList.contains('vrPasswordModalR6'))return;mount();host.scrollIntoView({block:'start',behavior:'smooth'});host.style.outline='2px solid #e8bf67';setTimeout(()=>{if(host)host.style.outline=''},1300)};document.body.append(launch);
 }
 function paint(force){
  const now=Date.now();if(!force&&now-lastPaint<1000)return;lastPaint=now;if(!document.body)return;mount();
  const q=x=>host.querySelector(x),open=s.orders.filter(o=>o.state==='OPEN'),wait=s.orders.filter(o=>o.state==='WAIT'),done=s.orders.filter(o=>o.state==='CLOSED'),unreal=open.reduce((v,o)=>v+(Number.isFinite(o.mark)?o.side*(o.mark-o.fill)*o.remaining:0),0);
  const stats='AUTO '+(s.enabled?'BẬT':'TẮT')+' · Vốn gốc '+money(s.initial)+' · Số dư '+money(s.balance)+' USDT · Equity theo giá cuối '+money(s.balance+unreal)+'\nChờ '+wait.length+' · Mở '+open.length+' · Đóng '+done.length+' · PnL thực hiện '+money(s.balance-s.initial)+' · PnL ngày UTC '+money(s.dayPnl)+'\n'+(s.blocked||note||'Chờ tín hiệu từ các bot đã chọn');
  if(q('[data-stats]').textContent!==stats)q('[data-stats]').textContent=stats;
  q('[data-start]').disabled=s.enabled;q('[data-stop]').disabled=!s.enabled&&!wait.length;if(launch){const label='TRADE '+(s.enabled?'● ON':'○ OFF')+' · '+(open.length+wait.length);if(launch.textContent!==label)launch.textContent=label;launch.dataset.running=String(s.enabled)}
  for(const x of host.querySelectorAll('[data-settings] input,[data-settings] button,[data-sources] input'))x.disabled=s.enabled||open.length+wait.length>0;
  const table=q('[data-table]'),rows=[...open,...wait,...s.orders.filter(o=>!engine.active(o)).slice(-12).reverse()];
  const data=rows.map(o=>[o.sym,names[o.source],o.tf,o.side===1?'LONG':'SHORT',o.state,o.created?new Date(o.created).toLocaleTimeString():'—',f(o.entry),o.targets.map(f).join(' / '),f(o.sl),f(o.mark),money(o.pnl),o.reason||'']);
  const sig=JSON.stringify(data);if(table.dataset.sig!==sig){table.dataset.sig=sig;const t=document.createElement('table');t.style.cssText='border-collapse:collapse;min-width:820px;text-align:left';for(const r of [['Mã','Bot','Khung','Chiều','Trạng thái','Giờ tạo','Entry','TP','SL','Giá cuối','PnL','Kết quả'],...data]){const tr=document.createElement('tr');for(const v of r){const td=document.createElement('td');td.textContent=v;td.style.cssText='padding:4px;border-bottom:1px solid #415367';tr.append(td)}t.append(tr)}table.replaceChildren(t)}
  const logs=s.orders.slice(-20).flatMap(o=>o.log.map(l=>({o,l}))).sort((a,b)=>b.l.t-a.l.t).slice(0,60).map(({o,l})=>new Date(l.t).toLocaleTimeString()+' '+o.sym+' '+l.kind+' '+f(l.price)+' PnL '+money(l.pnl)).join('\n');if(q('[data-log]').textContent!==logs)q('[data-log]').textContent=logs;
 }
 window.autoTradeR1={feed,enabled:()=>s.enabled};
 setInterval(()=>{if(engine.expire(Date.now()))save();syncSockets();paint(false)},1000);
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>paint(true),{once:true});else paint(true);
}
export function applyAutoTradeR1(html){
 const one=(a,b)=>{if(html.split(a).length!==2)throw Error('AUTO R1 marker '+a.slice(0,100));html=html.replace(a,()=>b)};
 one('let lifeBlocked4911=0;if(active&&planToggle07.checked&&tgSelected07(st))','if(active)try{window.autoTradeR1?.feed("bot07",sym,candidates07.map(p=>p.e),st.priceLive,now)}catch(err){console.warn("PAPER BOT07",err)}\n  let lifeBlocked4911=0;if(active&&planToggle07.checked&&tgSelected07(st))');
 one('offerPlanR4(st,candidatesR4,valid,now);st.validR3=valid;','try{window.autoTradeR1?.feed("main",st.sym,candidatesR4.map(p=>p.e),st.priceLive,now)}catch(err){console.warn("PAPER MAIN",err)}offerPlanR4(st,candidatesR4,valid,now);st.validR3=valid;');
 one("function collectAlerts(){let diag=document.getElementById('tgAuxDiag4911');","function collectAlerts(){if(active&&window.autoTradeR1?.enabled())try{const now=Date.now(),prefs=new Set(botIDs249);for(const z of crossHits248.values()){const type=crossAlertType249(z,botMask249,prefs),quote=quotes.get(z.sym);if(!type||!crossEligible249(z,quote,now,span239(z.tf)))continue;const qv=z.boll266?bollQuote266(z,quote):quote;const tp=(z.targets239||[]).map(t=>t.p);window.autoTradeR1.feed(botForType249(type),z.sym,[{tf:z.tf,side:z.side,entry:z.entry,sl:z.sl,tp1:tp[0],tp2:tp[1],tp3:tp[2]}],{sym:z.sym,price:qv?.p,at:qv?.at},now)}}catch(err){console.warn('PAPER AUX',err)}let diag=document.getElementById('tgAuxDiag4911');");
 html=html.replaceAll('LAB R0','AUTO TRADE R1.1 · PAPER');
 return html+'<style id="autoTradeVisibleR11">html body #autoTradeR1{display:block!important;visibility:visible!important;position:relative!important;grid-column:1/-1!important;min-width:0!important;width:auto!important;max-width:100%!important;box-sizing:border-box!important;scroll-margin-top:12px!important}html body #autoTradeLaunchR11{display:block!important;visibility:visible!important;position:fixed!important;right:10px!important;bottom:calc(12px + env(safe-area-inset-bottom,0px))!important;z-index:2147482000!important;background:#e8bf67!important;color:#17202a!important;border:1px solid #f5dc9e!important;border-radius:9px!important;font:700 12px system-ui!important;padding:9px 12px!important;box-shadow:0 2px 10px #0008!important;min-height:40px!important}html body #autoTradeLaunchR11[data-running=true]{background:#1c7654!important;color:white!important}html.vrPasswordModalR6 body #autoTradeLaunchR11{display:none!important}</style><script id="autoTradeR1Core">('+paperUIR1.toString()+')('+paperEngineR1.toString()+');</script>';
}
