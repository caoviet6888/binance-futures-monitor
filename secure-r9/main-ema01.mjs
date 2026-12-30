// Schaff Trend Cycle: two stochastic passes on MACD(23,50), cycle 10, smoothing 0.5.
export function stc01(close){
 let fast=close[0],slow=fast;
 const macd=close.map(x=>{fast+=(x-fast)*2/24;slow+=(x-slow)*2/51;return fast-slow});
 function pass(input){
  let raw=0,last;
  return input.map((v,i)=>{
   if(i<9||input[i-9]==null)return null;
   let lo=v,hi=v;
   for(let j=i-9;j<i;j++){lo=Math.min(lo,input[j]);hi=Math.max(hi,input[j])}
   if(hi>lo)raw=100*(v-lo)/(hi-lo);
   last=last==null?raw:(last+raw)/2;
   return last
  })
 }
 const values=pass(pass(macd));
 let color=0,turned=false;
 const colors=values.map((v,i)=>{
  if(i>0&&values[i-1]!=null&&v!==values[i-1]){
   const next=Math.sign(v-values[i-1]);
   if(color&&color!==next)turned=true;
   color=next
  }
  return color
 });
 return {values,colors,turned}
}

// Compare the last two confirmed price pivots in 60 closed candles.
// Two closed neighbors on either side, no live candle used for confirmation.
export function divergence01(rows,rsis,side){
 const end=rows.length-1,start=Math.max(0,end-60),col=side===1?3:2;
 let newer=-1;
 for(let i=end-3;i>=start+2;i--){
  const v=+rows[i][col];
  if(![-2,-1,1,2].every(k=>side*(+rows[i+k][col]-v)>0))continue;
  if(newer>=0)return side*(v-rows[newer][col])>0&&side*(rsis[newer]-rsis[i])>0;
  newer=i
 }
 return false
}

// Reconstruct the last setup from closed candles, then process one live observation.
export function sample01(rows,span,now,prior){
 if(!Array.isArray(rows)||rows.length<80)return null;
 const end=rows.length-1,t=+rows[end][0];
 if(!(t<=now&&now<t+span&&+rows[end][6]===t+span-1))return null;
 const close=rows.map(r=>+r[4]),price=close[end];
 let a=close[0],fast=a,slow=a,dea=0,dif=0,gain=0,loss=0,rsi=50,prevRsi;
 let b,c,prev9,prev20,prev50,arm=0,cycle=0,touch=0,vol=0;
 const rsis=[];
 let sum20=0,sum50=0,prevDif;
 for(let i=0;i<=end;i++){
  const p=close[i],bar=+rows[i][0];
  if(!(Number.isFinite(p)&&p>0&&bar===t-(end-i)*span))return null;
  if(i>=end-20&&i<end){
   if(rows[i][5]==null||!(+rows[i][5]>=0))return null;
   vol+=+rows[i][5]
  }
  const delta=i?p-close[i-1]:0;
  gain+=(Math.max(delta,0)-gain)/(i<=14?Math.max(i,1):14);
  loss+=(Math.max(-delta,0)-loss)/(i<=14?Math.max(i,1):14);
  prevRsi=rsi;rsi=gain+loss?100*gain/(gain+loss):50;
  rsis.push(rsi);
  prevDif=dif;fast+=(p-fast)*2/13;slow+=(p-slow)*2/27;dif=fast-slow;dea+=(dif-dea)*.2;
  prev9=a;prev20=b;prev50=c;
  a+=(p-a)*.2;
  sum20+=p-(i>=20?close[i-20]:0);sum50+=p-(i>=50?close[i-50]:0);
  if(i<49)continue;
  b=sum20/20;c=sum50/50;
  if(i===49)continue;
  const high=+rows[i][2],low=+rows[i][3];
  if(!(low>0&&low<=p&&p<=high&&Number.isFinite(high)))return null;
  const resume=bar===prior?.t;
  if(resume){
   prev9=prior.a;prev20=prior.b;prev50=prior.c;arm=prior.arm;cycle=prior.cycle;
   if(i===end)touch=prior.touch;
   else if(prior.touch)arm=0
  }
  const cross=a>b&&prev9<=prev20?1:a<b&&prev9>=prev20?-1:0;
  if(cross&&cross!==arm){cycle=bar;arm=cross;touch=0}
  if(arm&&arm*(a-b)<0){arm=0;touch=0}
  // With two snapshots of this candle ignore wicks already present before the cross.
  const reached=resume
   ? (prior.price-prev50)*(p-c)<=0||(high>prior.high&&prior.price<prev50&&high>=c)||(low<prior.low&&prior.price>prev50&&low<=c)
   : low<=c&&high>=c;
  if(arm&&reached){
   if(i===end)touch=arm;
   else arm=0
  }
 }
 const volume=+rows[end][5];
 if(!Number.isFinite(volume+vol)||volume<0||rows[end][5]==null)return null;
 const st=stc01(close),color=st.colors.at(-1),rvol=vol>0?volume/(vol/20):0;
 const side=a>b?1:a<b?-1:0;
 const divergence=side!==0&&divergence01(rows,rsis,side);
 const rsiOK=side*(rsi-prevRsi)>0||divergence;
 const aligned=side!==0&&side*(dif-dea)>0&&side*(dif-prevDif)>0&&rsiOK&&
  color===side&&st.turned&&rvol>=1;
 const hit=touch===side&&aligned?touch:0;
 return {t,price,high:+rows[end][2],low:+rows[end][3],divergence,rsiOK,a,b,c,side,arm,cycle,touch,aligned,hit,at:now,rsi,dif,dea,rvol,stc:st.values.at(-1),color}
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
  const lines=slots.map(st=>st.sym+' · '+(st.error||[...st.values].map(([tf,x])=>tf+' '+(Date.now()-x.at>15000?'chờ giá':x.hit?'Đã phát hiện':x.touch?'đã chạm SMA50 · chờ bộ lọc':x.arm?(x.arm===1?'↑':'↓')+' chờ giá chạm SMA50':'chờ cắt SMA20')).join(' · ')||'Đang tải'));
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
  for(const [k,v] of pending)if(v.pair===pair&&(v.bar!==x.t||v.direction!==x.side||!x.aligned))pending.delete(k);
  if(st.values.size===cfg.frames.length)done.add(st.sym);
  if(!x.hit||!(x.hit>0?cfg.long:cfg.short).includes(tf))return true;
  const key='ema01:'+pair+':'+x.hit+':'+x.cycle;
  if(seen.has(key))return true;
  for(const k of seen.keys())if(k.startsWith('ema01:'+pair+':')&&!k.endsWith(':'+x.cycle))seen.delete(k);
  seen.set(key,x.t+300*ms(tf));
  const label=tf.slice(-1).toUpperCase()+tf.slice(0,-1);
  const text=(x.hit>0?'🟢 BOT 01 · LONG':'🔴 BOT 01 · SHORT')+' · '+st.sym+' · '+label+'\nEMA9 × SMA20 '+(x.hit>0?'↑':'↓')+' SMA50 · MACD RSI VOL STC · Giá LIVE '+x.price;
  history.unshift(new Date(now).toLocaleTimeString()+' · '+text);history.length=Math.min(history.length,20);
  if(enabled()){pending.set(key,{pair,bar:x.t,direction:x.hit,sym:st.sym,text,until:Math.min(x.t+ms(tf)-1,now+20000)});void drain()}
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

function chartSTC01(html){
 // Both V190 chart paths use the same indicator and pane layout.
 const patch=(anchor,replacement)=>{
  if(!html.includes(anchor))throw Error('STC chart anchor '+anchor);
  html=html.replaceAll(anchor,()=>replacement)
 };
 patch('RSI:15,STOCHRSI:15','RSI:15,STC:15,STOCHRSI:15');
 patch("RSI:[14,'#d6b65e'],STOCHRSI:","RSI:[14,'#d6b65e'],STC:[10,'#26d7a1'],STOCHRSI:");
 patch("num.disabled=n==='VWAPUTC'","if(n==='STC'){num.title='STC 23/50/10';color.disabled=true}num.disabled=n==='STC'||n==='VWAPUTC'");
 patch("MA20:'MA20',BB:'BB',VWAP:'VWAP',EMA50:","MA20:'MA20',STC:'STC',BB:'BB',VWAP:'VWAP',EMA50:");
 patch("'RSI','STOCHRSI','ADX'","'RSI','STC','STOCHRSI','ADX'");
 patch("RSI:[30,50,70],STOCHRSI:","RSI:[30,50,70],STC:[25,75],STOCHRSI:");
 patch('return {RSI:[rsi],STOCHRSI:',"const stc=p.flags.STC?("+stc01.toString()+")(c):null;return {STC:stc?[Object.assign(stc.values,{colors:stc.colors})]:[],RSI:[rsi],STOCHRSI:");
 patch('function advanced92(data){','function advanced92(data,p){');
 patch('const adv=advanced92(p.data),','const adv=advanced92(p.data,p),');
 patch("if(k==='SUPERTREND')g.strokeStyle=", "if(k==='STC'){const dir=adv.STC[0].colors[start+i];g.strokeStyle=dir>0?'#26d7a1':dir<0?'#ff586b':'#a6b0bb';g.lineWidth=1.6}if(k==='SUPERTREND')g.strokeStyle=");
 patch("g.fillText(k+' '+arrays.map", "if(k==='STC'){const dir=adv.STC[0].colors[start+idx];g.fillStyle=dir>0?'#26d7a1':dir<0?'#ff586b':'#a6b0bb'}g.fillText((k==='STC'?'STC 23/50/10':k)+' '+arrays.map");
 return html
}

export function install01(html){
 html=chartSTC01(groups01(html));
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
  .replace('WS dùng chung · Flow Binance Futures (1/4 nguồn, không giả lập nguồn khác)','Binance Futures · EMA9 cắt SMA20, giá chạm SMA50 (kể cả râu nến) · MACD 12/26/9 · RSI 14 cùng dốc hoặc phân kỳ cùng hướng (2 đỉnh/đáy xác nhận trong 60 nến, không giới hạn 50) · Vol LIVE ≥ TB20 · STC 23/50/10 cùng màu')
  .replace('BOT 01–06 · ENTRY / TP / SL','Telegram BOT 01–06')
  .replace('<span>SOS BOT CHÍNH</span>','<span hidden>SOS BOT CHÍNH</span>')
  .replaceAll('type="button" data-main-sos','hidden type="button" data-main-sos')
  .replace('<label><input type="checkbox" data-plan-r4>','<label hidden><input type="checkbox" data-plan-r4>')
  .replace(/'BOT CHÍNH ENGINE 07 R6 .*?'\);tgLastR3/,"'BOT 01 · V3 · EMA9 × SMA20 → Giá chạm SMA50 + STC · Tin kiểm tra Telegram');tgLastR3")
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
  .replace('// ORIGINAL_DATA',()=>[stc01.toString(),divergence01.toString(),sample01.toString(),part('function restAllowed(now)','function makeFlow(st)'),ws,job].join('\n'))
  .replace('// ORIGINAL_START',()=>start);
 if(/calculate\(|readTrend\(|mainCopy|aiPriority|radarWSR162|vietDecisionR141/.test(code))throw Error('Legacy BOT01 engine still connected');
 new Function('return ('+code+')');
 return (html.slice(0,begin)+'window.main07R1=('+code+')();\n'+html.slice(end))
  .replaceAll('EMA 9/20/50','V3 · EMA9 × SMA20 → Giá chạm SMA50 + STC')
  .replace('▶ KHỞI CHẠY ENGINE 07','▶ CHẠY BOT 01 V3')
  .replace('BOT 01 · BOT CHÍNH · ENGINE 07 · CŨ KHÓA · R10.5','BOT 01 · V3 · EMA9 × SMA20 → Giá chạm SMA50 + STC LIVE')
  .replace("id==='01'?' · AI FIRST'","id==='01'?' · V3 · STC'")
  .replace("'#main07R1Results','BOT 01 · AI FIRST'","'#main07R1Results','BOT 01 · V3 · EMA9 × SMA20 → Giá chạm SMA50 + STC'");
}

// Same catalog, multi-select buttons and Top 30 roster as 02/03.
// Keep a separate editable list so typing in 01 cannot retarget other bots.
function groupSetup01(){
 let manual01=null;
 try{manual01=localStorage.getItem('ema01.symbols')}catch{}
 function list01(){return (manual01??q('vrsymbols').value).trim().replace(/\s+/g,' ')}
 function mountList01(g){
  const picker=g.list.parentElement;
  let input=picker.querySelector('[data-list01]');
  if(!input){
   input=document.createElement('input');input.dataset.list01='1';
   input.placeholder='BTC, ETH, SOL';input.setAttribute('aria-label','Danh sách riêng BOT 01');
   input.style.cssText='box-sizing:border-box;width:100%;min-height:44px;font-size:16px;margin-top:6px';
   input.oninput=()=>{
    manual01=input.value;
    try{localStorage.setItem('ema01.symbols',manual01)}catch{}
    if(window.main07R1?.state().running)main07StopR1();
    paintRun274()
   };
   picker.append(input)
  }
  input.hidden=!validGroups274('main').includes('list');
  if(document.activeElement!==input)input.value=manual01??q('vrsymbols').value;
 }
 function main07MissingR102(d,groups){
  const c=main07SelectedR3(d);
  return [!d.longOn&&!d.shortOn?'LONG hoặc SHORT':null,!c.frames.length?'khung LONG / SHORT':null,!groups.length?'nhóm mã':null,groups.includes('list')&&!list01()?'nhập danh sách mã':null].filter(Boolean)
 }
 function main07ConfigR1(){
  const {frames,dirs,long,short}=main07SelectedR3(main07GetR3()),groups=validGroups274('main').slice();
  const list=groups.includes('list')?list01():'',custom=customGroups272.filter(g=>groups.includes(customKey272(g.id))).map(g=>({...g,syms:[...g.syms]}));
  return {frames,dirs,long,short,groups,key:JSON.stringify([long,short,groups,list,custom]),async resolve(){
   const syms=new Set(),errors=[],groupCounts=[];
   for(const key of groups){
    const [scope,sector='']=key.split(':'),label=groupLabel271(key);
    try{
     let raw;
     if(key.startsWith('custom272:')){
      const rec=custom.find(g=>customKey272(g.id)===key);
      if(!rec)throw Error('Nhóm chưa lưu');
      raw=checkCustom271(rec,await deadlineR495(()=>window.vrResolve225('list','',rec.syms.join(' '),300))).syms;
     }else raw=await deadlineR495(()=>scope==='micro'?resolveMicro280():window.vrResolve225(scope,sector,list,25));
     if(!Array.isArray(raw))throw Error('Danh mục sai định dạng');
     groupCounts.push(label+' '+new Set(raw).size);
     for(const sym of raw)syms.add(sym)
    }catch(e){errors.push(label+' · '+e.message)}
   }
   return {syms:[...syms],errors,groupCounts}
  }}
 }
}
function groups01(html){
 function swap(a,b){
  if(html.split(a).length!==2)throw Error('BOT01 selector anchor '+a.slice(0,60));
  html=html.replace(a,()=>b)
 }
 function span(a,b,replacement=''){
  const i=html.indexOf(a),j=html.indexOf(b,i+a.length);
  if(i<0||j<=i)throw Error('BOT01 selector range '+a);
  swap(html.slice(i,j),replacement)
 }
 span('function mainAllowedR497(', 'function mainMicroNormalizeR6(');
 span('function mainMicroChooseR6(', 'function missing276(',groupSetup01.toString().split('{').slice(1).join('{').slice(0,-1));
 span('function main07ConfigR1(){const {frames,dirs','let main07KeyR1=');
 swap('main07MountR3();mainMicroMountR6();mountMainGroupsR104();','main07MountR3();mountList01(g);');
 span("manage.onclick=()=>{if(id==='main'){if(!validGroups274('main')","groupBox.open=true;microBox280.open=true;","manage.onclick=()=>{");
 span("if(id==='main'){const d=mainMicroGetR6(),m=g.list.querySelector","if(b){const t=(micro280.locked?");
 span("+(validGroups274('main').includes('micro')?' · Dưới 10M ",";if(g.status.textContent!==statusMain", "+' · EMA 9/20/50 LIVE')");
 swap("(id==='main'?'CHỌN NHÓM BOT CHÍNH · ':'Nhóm mã · ')","'Nhóm mã · '");
 span("if(id==='main'){const wrapper=g.summary.closest('.vr1321config')","for(const b of g.list.children)");
 span('if(isMain&&groups){','if(cell.querySelector(\'.vr1321config\'))return;',`if(isMain&&groups){
  const wrapper=cell.querySelector('.vr1321config'),panel=cell.querySelector('[data-main-r3-directions]');
  if(wrapper&&panel&&panel.parentElement!==wrapper)groups.before(panel);
 }
 `);
 swap('if(!isMain)d.append(groups);',"if(isMain){const panel=cell.querySelector('[data-main-r3-directions]');if(panel)d.append(panel)}d.append(groups);");
 swap('html body #vr249controls [data-main-locked1323="1"]>.vr1321config{display:none!important}', 'html body #vr249controls [data-main-locked1323="1"]>.vr1321config{display:block!important} #vr249controls [data-list01][hidden]{display:none!important}');
 swap("for(const [id,fs] of Object.entries(chosenSideFramesR44)){const sum=", "for(const [id,fs] of Object.entries(chosenSideFramesR44)){if(id==='main')continue;const sum=");
 swap('main07MountR3();mountList01(g);',`main07MountR3();mountList01(g);
 const cell=botButtons249.get('main').parentElement,summary=cell.querySelector('.vr1321config>summary');
 if(summary){const description=[...cell.querySelectorAll('[data-main-r3-directions] summary')].map(el=>el.textContent).concat(label).join(' · ');if(summary.textContent!==description)summary.textContent=description}
 `);
 swap('symbols:q(\'vrsymbols\').value,alerts:',"symbols:q('vrsymbols').value,ema01Symbols:manual01,alerts:");
 swap("main07SaveR3(main);q('vrsymbols').value=",`main07SaveR3(main);manual01=typeof v.ema01Symbols==='string'?v.ema01Symbols:null;
 try{if(manual01===null)localStorage.removeItem('ema01.symbols');else localStorage.setItem('ema01.symbols',manual01)}catch{}
 q('vrsymbols').value=`);
 return html
}
