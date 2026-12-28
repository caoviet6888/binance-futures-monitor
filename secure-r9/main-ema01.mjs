// One LIVE close per candle. Never accumulate intrabar ticks as extra candles.
export function sample01(rows,span,now,prior){
 if(!Array.isArray(rows)||rows.length<51)return null;
 const end=rows.length-1,t=+rows[end][0];
 if(!(t<=now&&now<t+span&&+rows[end][6]===t+span-1))return null;
 let a,b,c;
 for(let i=0;i<end;i++){
  const p=+rows[i][4];
  if(!(Number.isFinite(p)&&p>0&&+rows[i][0]===t-(end-i)*span))return null;
  if(!i)a=b=c=p;
  else {a+=(p-a)*2/10;b+=(p-b)*2/21;c+=(p-c)*2/51}
 }
 const price=+rows[end][4];
 if(!(Number.isFinite(price)&&price>0))return null;
 const prev=prior?.t===t?prior.side:a>c&&b>c?1:a<c&&b<c?-1:0;
 a+=(price-a)*2/10;b+=(price-b)*2/21;c+=(price-c)*2/51;
 const side=a>c&&b>c?1:a<c&&b<c?-1:0;
 return {t,side,price,a,b,c,hit:side!==prev?side:0,at:now};
}

function run01(){
 const ms=tf=>Number(tf.slice(0,-1))*({m:60000,h:3600000,d:86400000}[tf.slice(-1)]||0);
 const MODES=[5,10,20,30],REST_MAX=3,INFLIGHT_MAX=4,GAP=1800;
 let maxActive=20;try{const n=+localStorage.getItem('main07R162capacity');if(MODES.includes(n))maxActive=n}catch{}
 let running=false,session=0,cfg=null,slots=[],queue=[],all=[],timer=null,ui=null,phase='DỪNG',note='',pauseUntil=0;
 let tgTestR3=false,tgLastR3='',restTimes=[],market=null,busy=false;
 const done=new Set(),history=[],observed=new Map(),pending=new Map(),seen=new Map();
 // ORIGINAL_CONTROLS
 // ORIGINAL_DATA
 const current=(id,st)=>running&&session===id&&slots.includes(st);
 const wsFrames=()=>cfg.frames;
 function resetMarket(){for(const st of slots){st.cache.clear();st.latest.clear();st.nextAt=0}}
 function state(){return {running,phase,note,total:all.length,active:slots.filter(s=>[...s.values.values()].some(x=>Date.now()-x.at<=15000)).length,allocated:slots.length,covered:done.size,capacity:maxActive}}
 let lastMainResultPaintR110=0;
 function paint(){
  const p=panel();if(!p)return;
  const get=x=>p.querySelector('['+x+']'),write=(x,s)=>{const el=get(x);if(el&&el.textContent!==s)el.textContent=s};
  get('data-cap').disabled=running;
  for(const on of [true,false])get('data-main-trade-'+(on?'on':'off')+'45').setAttribute('aria-pressed',String(on===get('data-tg').checked));
  write('data-state',phase+' · '+done.size+'/'+all.length+' mã đủ khung · '+state().active+'/'+slots.length+' LIVE · '+note);
  const status=get('data-tg').checked?window.bot07Relay18?.status?.()||'Chờ Relay':'TẮT';
  write('data-tgstate','Telegram · '+status);write('data-r48-main-status',status);
  write('data-tgstats','Chờ gửi '+pending.size+' · '+tgLastR3);
  if(window.vrUiScrollingR110?.()||Date.now()-lastMainResultPaintR110<1500)return;
  lastMainResultPaintR110=Date.now();
  const lines=slots.map(st=>st.sym+' · '+(st.error||[...st.values].map(([tf,x])=>tf+' '+(Date.now()-x.at>15000?'chờ giá':x.side===1?'↑':x.side===-1?'↓':'↔')).join(' · ')||'Đang tải'));
  get('data-results').style.whiteSpace='pre-wrap';
  write('data-results',history.join('\n')+'\n'+lines.join('\n'));
 }
 function enabled(){return ui?.querySelector('[data-tg]')?.checked&&window.bot07Relay18?.enabled()}
 async function drain(){
  if(!running||busy||tgTestR3)return;
  if(!enabled()){pending.clear();return}
  const id=session;
  for(const [key,v] of pending){
   if(Date.now()>v.until){pending.delete(key);tgLastR3='Hết hạn · '+v.sym;continue}
   busy=true;
   try{
    const r=await window.bot07Relay18.send(key,v.text);
    if(session!==id)return;
    if(r==='BUSY'){tgLastR3='Relay bận';return}
    pending.delete(key);tgLastR3=v.sym+' · '+(r==='SENT'?'Đã gửi':r==='DUP'?'Đã báo':r);
   }catch(e){if(session===id){tgLastR3='Lỗi gửi · '+e.message;pending.delete(key)}}
   finally{busy=false}
   return;
  }
 }
 function check(st,tf,rows,now){
  const pair=st.sym+':'+tf,x=sample01(rows,ms(tf),now,observed.get(pair));
  if(!x)return false;
  observed.set(pair,x);st.values.set(tf,x);
  if(st.values.size===cfg.frames.length)done.add(st.sym);
  if(!x.hit||!(x.hit>0?cfg.long:cfg.short).includes(tf))return true;
  const key='ema01:'+pair+':'+x.hit+':'+x.t;
  if(seen.has(key))return true;
  seen.set(key,x.t+ms(tf));
  const label=tf.slice(-1).toUpperCase()+tf.slice(0,-1);
  const text=(x.hit>0?'🟢 BOT 01 · LONG':'🔴 BOT 01 · SHORT')+' · '+st.sym+' · '+label+'\nEMA9 & EMA20 '+(x.hit>0?'↑':'↓')+' EMA50 · Giá LIVE '+x.price;
  history.unshift(new Date(now).toLocaleTimeString()+' · '+text);history.length=Math.min(history.length,20);
  if(enabled()){pending.set(key,{sym:st.sym,text,until:Math.min(x.t+ms(tf)-1,now+20000)});void drain()}
  return true;
 }
 function refill(){
  while(slots.length<maxActive&&queue.length){
   const sym=queue.shift();
   slots.push({sym,selected:cfg.frames,initialQueue:[...cfg.frames],idx:0,nextAt:0,firstComplete:0,cache:new Map(),latest:new Map(),values:new Map(),alerts:new Map()});
  }
 }
 function tick(id){
  if(!running||session!==id)return;
  const now=Date.now();
  for(const [k,end] of seen)if(now>=end)seen.delete(k);
  for(const st of [...slots])if(queue.length&&st.firstComplete&&now-st.firstComplete>=60000&&!st.busy){
   slots.splice(slots.indexOf(st),1);queue.push(st.sym);refill()
  }
  if(!market)market=stream('market',id);market.sync();
  if(now>=pauseUntil)for(const st of slots.filter(s=>!s.busy&&now>=s.nextAt).sort((a,b)=>a.nextAt-b.nextAt))void job(st,id);
  void drain();phase=now<pauseUntil?'NGHỈ API':'EMA 9/20/50 · LIVE';
  note='WS '+(market.ws?.readyState===1?'ON':'CHỜ')+' · '+queue.length+' mã chờ lượt · '+cfg.resolveWarnings;
  paint()
 }
 function stop(){
  running=false;session++;clearInterval(timer);market?.stop();market=null;
  for(const st of slots)st.controller?.abort();
  slots=[];queue=[];pending.clear();observed.clear();phase='DỪNG';note='';paint()
 }
 // ORIGINAL_START
 return {start,stop,state,frames:BOT07_FRAMES13,paintRecoveryR495:paint};
}

export function install01(html){
 const begin=html.indexOf('window.main07R1=(()=>{'),end=html.indexOf('window.vrMainRefreshR102?.();',begin);
 if(begin<0||end<begin)throw Error('Missing BOT01');
 const old=html.slice(begin,end);
 function slice(s,a,b){
  const i=s.indexOf(a),j=s.indexOf(b,i+a.length);
  if(i<0||j<0)throw Error('BOT01 anchor '+a+' / '+b);
  return s.slice(i,j);
 }
 const part=(a,b)=>slice(old,a,b);
 let panel=part('function panel()', 'function state()')
  .replace('BOT CHÍNH · R163 · RADAR + QUALITY','BOT CHÍNH · EMA 9/20/50 LIVE')
  .replace('WS dùng chung · Flow Binance Futures (1/4 nguồn, không giả lập nguồn khác)','Binance Futures · Báo khi cả EMA9 và EMA20 vừa cùng phía EMA50')
  .replace('BOT 01–06 · ENTRY / TP / SL','Telegram BOT 01–06')
  .replace('<span>SOS BOT CHÍNH</span>','<span hidden>SOS BOT CHÍNH</span>')
  .replaceAll('type="button" data-main-sos','hidden type="button" data-main-sos')
  .replace('<label><input type="checkbox" data-plan-r4>','<label hidden><input type="checkbox" data-plan-r4>')
  .replace(/'BOT CHÍNH ENGINE 07 R6 .*?'\);tgLastR3/,"'BOT 01 · EMA 9/20/50 · Tin kiểm tra Telegram');tgLastR3")
  .replace("const update45=(kind,el,key)=>{","const update45=(kind,el,key)=>{if(kind==='trade'&&!el.checked)pending.clear();");
 const stream=part('function stream(role,id)','function syncStreams(id)');
 const ws=slice(stream,'function stream(role,id)','const wanted=')+
  'const wanted=()=>new Set(slots.flatMap(st=>wsFrames().map(tf=>st.sym.toLowerCase()+"@kline_"+tf)));'+
  slice(stream,'function sync(){','const now=Date.now(),v=st.flowData;')+
  `const now=Date.now(),tf=d.k?.i;
   if(d.e!=='kline'||!cfg.frames.includes(tf)||Math.abs(now-Number(d.E))>10000||d.k.x||!(+d.k.c>0)) {
    if(d.e==='kline'&&cfg.frames.includes(tf)&&d.k.x&&Math.abs(now-Number(d.E))<=10000)mergeKline(st,tf,d.k,d.E);
    return;
   }
   mergeKline(st,tf,d.k,d.E);
   const cache=st.cache.get(tf);
   if(cache&&cache.at===+d.E&&cache.rows.at(-1)[0]===d.k.t)check(st,tf,cache.rows,now);
  `+stream.slice(stream.indexOf('}catch{}};ws.onerror')).replace("if(role==='market')resetMarket();else resetBook();","resetMarket();");
 const jobs=part('async function job(st,id)','function refill()');
 const job=slice(jobs,'async function job(st,id)','const value=readTrend')+
  `if(!check(st,tf,data,now))throw Error('Dữ liệu EMA không hợp lệ');
    if(!st.initialQueue.length&&!st.firstComplete)st.firstComplete=now;st.error='';
   }catch(e){if(current(id,st)){st.cache.delete(tf);st.error=tf+' '+e.message;if(!st.initialQueue.length&&!st.firstComplete)st.firstComplete=Date.now()}}`+
  jobs.slice(jobs.lastIndexOf('finally{st.busy=false'));
 const start=part('async function start(config)','return {start,stop,state')
  .replace(slice(old,'reports.clear();mainMemoryR120.clear();','paint();try{const result=await cfg.resolve()'),"history.length=0;tgLastR3='';")
  .replace(slice(old,'radarR162=marketRadarR162(all);','timer=setInterval(()=>tick(id)'),"refill();")
  .replace('setInterval(()=>tick(id),500)','setInterval(()=>tick(id),250)');
 const code=run01.toString()
  .replace('// ORIGINAL_CONTROLS',()=>panel)
  .replace('// ORIGINAL_DATA',()=>[sample01.toString(),part('function restAllowed(now)','function makeFlow(st)'),ws,job].join('\n'))
  .replace('// ORIGINAL_START',()=>start);
 if(/calculate\(|readTrend\(|mainCopy|aiPriority|radarWSR162|vietDecisionR141/.test(code))throw Error('Legacy BOT01 engine still connected');
 new Function('return ('+code+')');
 return (html.slice(0,begin)+'window.main07R1=('+code+')();\n'+html.slice(end))
  .replace('▶ KHỞI CHẠY ENGINE 07','▶ CHẠY EMA 9/20/50')
  .replace('BOT 01 · BOT CHÍNH · ENGINE 07 · CŨ KHÓA · R10.5','BOT 01 · EMA 9/20/50 LIVE')
  .replace("id==='01'?' · AI FIRST'","id==='01'?' · EMA 9/20/50'")
  .replace("'#main07R1Results','BOT 01 · AI FIRST'","'#main07R1Results','BOT 01 · EMA 9/20/50'");
}
