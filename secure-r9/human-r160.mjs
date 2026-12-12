import {waveRead150,wavePlan150,waveBrain150} from './wave-r150.mjs';
import {regime151,earlyPlan151} from './regime-r151.mjs';
function read160(fresh,now){
 return fresh.flatMap(([tf,x])=>{const w=waveRead150(x.wave150||[],x.span12,now);return w&&w.at===x.closedAt?[{...w,tf,flow:x.ind18?.cvPct,fx:x.fxR125}]:[]}).sort((a,b)=>a.span-b.span);
}

function phase160(r,w,old){
 if(!r)return null;
 const time=r.closed,phase=r.phase,prev=old?.last;
 if(prev&&time<=prev.closed)return {...r,history:old.history||[],frozen:old.frozen||null};
 let frozen=old?.frozen||null;
 if(['NARROW','RANGE'].includes(phase)&&(!frozen||prev&&!['NARROW','RANGE'].includes(prev.phase)))frozen={lo:r.lo,hi:r.hi,at:r.eventAt};
 if(frozen&&['BREAKOUT','EXPANSION','RETEST','FALSE_BREAK'].includes(phase)&&Number.isFinite(r.edge)){
  const edge=r.side===1?frozen.hi:frozen.lo;
  if(Math.abs(edge-r.edge)>Math.max(r.unit||w.atr,w.atr)*.5)frozen={lo:r.lo,hi:r.hi,at:r.eventAt};
 }
 const history=[...(old?.history||[])];if(!prev||phase!==prev.phase||r.side!==prev.side)history.push({phase,side:r.side,closed:time});
 return {...r,history:history.slice(-8),frozen};
}

function plan160(w,r,all,p,now,s,sym){
 const a=w.atr,cost=p*.0014;
 const out=[],reasons=[];
 if(r?.phase==='FALSE_BREAK')reasons.push('Phá giả trên khung giao dịch; chờ cấu trúc mới');
 if(r?.phase==='BREAKOUT'||r?.phase==='EXPANSION')reasons.push('Đang phá biên, chờ phản ứng/retest');
 if(r?.phase==='RETEST'&&r.side===s){const c=earlyPlan151(r,w,all,p,side=>side===s,sym);if(c)out.push(c);else reasons.push('Retest chưa đủ phản ứng hoặc khoảng trống sau phí')}
 if(!r||['TREND','RANGE','TRANSITION'].includes(r.phase)){
  if(w.h&&w.l&&w.width>0){
   const range=r?.phase==='RANGE'&&r.width>3*cost;
   const view=range?{...w,trend:0,mode:'RANGE'}:w;
   for(const c of wavePlan150(view,all.filter(q=>q.h&&q.l&&q.width>0),p,now,side=>side===s,sym))out.push(c);
   if(w.trend===-s&&!range)reasons.push('Sóng đang ngược hướng chọn; cần chuyển pha hoặc đổi vai');
  }else reasons.push('Chưa đủ đỉnh đáy đã xác nhận');
 }
 if(r?.phase==='NARROW')reasons.push('Khung đã chọn đang nén biên; chờ mở rộng, không ép Entry');
 const checked=[];
 for(const c of out){
  const z=c.z,entry=z.entry,sl=z.sl,risk=s*(entry-sl),fee=entry*.0014;
  if(!(risk>0)||Math.abs(entry-p)>Math.max(2*a,cost)||s*(p-sl)<=0){reasons.push('Vùng hồi còn xa hoặc mất hiệu lực');continue}
  // Find actual intermediate barriers using recent significant pivots of the trading frame and nested frames.
  const walls=all.filter(q=>q.span<=w.span&&q.span>=w.span/15&&q.h&&q.l).flatMap(q=>q.piv.slice(-6).filter(v=>v.type===s&&s*(v.v-entry)>0).map(v=>({v:v.v-s*.08*q.atr,tf:q.tf})));
  const combined=z.targets.map((v,i)=>({v,tf:c.sourceTargets?.[i]||w.tf})).concat(walls).sort((u,v)=>s*(u.v-v.v));
  const targets=[],sources=[];
  for(const q of combined){if(s*(q.v-entry)<=0||targets.length&&Math.abs(q.v-targets.at(-1))<.15*a)continue;targets.push(q.v);sources.push(q.tf);if(targets.length===3)break}
  if(!targets.length||s*(targets[0]-p)<=fee||s*(targets[0]-entry)<=fee){reasons.push('Cản đầu gần, lợi nhuận còn lại không bù chi phí');continue}
  const rrs=targets.map(v=>(s*(v-entry)-fee)/(risk+fee)),weights=targets.length===3?[.5,.3,.2]:targets.length===2?[.6,.4]:[1],basket=rrs.reduce((v,x,i)=>v+x*weights[i],0);
  if(rrs[0]<=0||basket<1){reasons.push('RR ròng chưa đạt ngưỡng thử nghiệm');continue}
  const parent=all.filter(q=>q.span>w.span&&q.trend).sort((u,v)=>u.span-v.span)[0];
  const counter=parent?.trend===-s;
  c.z={...z,targets,rrs,basket};c.sourceTargets=sources;c.tradeTF=w.tf;c.maxWatchDistance=Math.max(2*a,cost);
  c.kind=c.name==='RANGE'||counter?'SCALP':c.kind;
  c.reason+=(counter?' · Ngược khung lớn, chỉ xem xét nhịp ngắn':'');
  checked.push(c);
 }
 checked.sort((a,b)=>Number(b.eligible)-Number(a.eligible)||Math.abs(a.z.entry-p)-Math.abs(b.z.entry-p)||b.score-a.score);
 return {candidate:checked[0]||null,why:checked[0]?.reason||[...new Set(reasons)].join(' · ')||'Chưa có phản ứng vùng hoặc lợi thế sau phí'};
}

function brain160(sym,p,now,fresh,frames,allowed,heat,memory,planner=plan160){
 const all=read160(fresh,now),base=waveBrain150(sym,p,now,fresh,frames.length,()=>false,heat),byTF=new Map(all.map(w=>[w.tf,w])),states=new Map(),rows=[],labels={NARROW:'NÉN BIÊN',RANGE:'SIDEWAY',EXPANSION:'MỞ RỘNG BIÊN',BREAKOUT:'PHÁ BIÊN',RETEST:'RETEST',FALSE_BREAK:'PHÁ GIẢ',TREND:'XU HƯỚNG',TRANSITION:'CHUYỂN PHA'};
 for(const w of all){
  const r=phase160(regime151(w,p),w,memory.get(w.tf));if(r){states.set(w.tf,r);memory.set(w.tf,{last:r,history:r.history,frozen:r.frozen})}
 }
 const dir=v=>v===1?'TĂNG':v===-1?'GIẢM':'CHƯA RÕ';
 for(const tf of frames)for(const side of [1,-1]){
  if(!allowed(side,tf,sym))continue;
  const w=byTF.get(tf),r=states.get(tf),key=tf+':'+side;
  if(!w){rows.push({key,tf,side,status:'CHỜ DỮ LIỆU',why:'Chuỗi nến chưa đủ hoặc chưa mới'});continue}
  const parent=all.find(q=>q.span>w.span&&q.trend),micro=all.filter(q=>q.span<w.span&&q.span>=w.span/15).at(-1);
  const context=(labels[r?.phase]||w.mode)+' · '+dir(w.trend);
  const bias='Khung trên '+(parent?parent.tf.toUpperCase()+' '+dir(parent.trend):'—')+' / khung dưới '+(micro?micro.tf.toUpperCase()+' '+dir(micro.trend):'—');
  const {candidate:c,why}=planner(w,r,all,p,now,side,sym);
  const range=r?.hi>r?.lo?{lo:r.lo,hi:r.hi}:w.h&&w.l?{lo:w.l.v,hi:w.h.v}:null;
  rows.push({key,tf,side,context,bias,range,flow:w.flow,phase:r,why,candidate:c||null,kind:c?.kind,status:c?.eligible?'XÁC NHẬN NGHIÊN CỨU':c?.watch?'CHỜ PHẢN ỨNG':'CHỜ'});
 }
 return {...base,rows,expected:frames.length,focus:[...new Set(rows.map(r=>r.tf).concat(base.focus||[]))],why:rows.length?'Mỗi hướng/khung được đánh giá riêng':'Chưa chọn khung LONG hoặc SHORT'};
}

function table160(pane,s){
 let root=pane.querySelector(':scope > [data-free142]');if(!root){root=document.createElement('section');root.dataset.free142='1';root.style.cssText='padding:8px;margin:6px 0;border:1px solid #52606d;border-radius:8px';pane.prepend(root)}
 const f=v=>Number.isFinite(v)?Number(v.toPrecision(8)).toString():'—';
 const rows=s?.rows||[],sig=JSON.stringify([s?.sym,s?.price,s?.count,s?.main,s?.liquidity,rows]);if(root.dataset.sig===sig)return;root.dataset.sig=sig;
 const opened=new Set([...root.querySelectorAll('details[open]')].map(d=>d.dataset.key));root.replaceChildren();
 const add=(p,t,v)=>{const e=document.createElement(t);e.textContent=v;p.append(e);return e};
 add(root,'strong',(s?.sym||'BOT 07')+' · R16.0 HUMAN TRADING BRAIN');add(root,'div','LIVE '+f(s?.price)+' · '+(s?.count||0)+'/'+(s?.expected||12)+' khung hỗ trợ');
 add(root,'small','Bối cảnh lớn: '+(s?.main?s.main.tf.toUpperCase()+' '+(s.main.side===1?'TĂNG':s.main.side===-1?'GIẢM':'CHƯA RÕ'):'—')+' · '+(s?.liquidity||'Chờ Heatmap')).style.display='block';
 if(!rows.length)add(root,'div','Chọn khung LONG/SHORT riêng từng mã để giao dịch.');
 const t=add(root,'table','');t.style.cssText='width:100%;table-layout:fixed;border-collapse:collapse;font-size:11px;white-space:normal';
 const cell=(tr,tag,v)=>{const e=add(tr,tag,v);e.style.cssText='padding:5px 2px;border-bottom:1px solid #39434b;overflow-wrap:anywhere;vertical-align:top;text-align:left';return e};
 const header=add(t,'tr','');for(const h of ['KHUNG','BỐI CẢNH','KẾT LUẬN'])cell(header,'th',h);
 for(const r of rows){const tr=add(t,'tr',''),c=r.candidate;cell(tr,'td',(r.side===1?'LONG ':'SHORT ')+r.tf.toUpperCase()).style.color=r.side===1?'#22c55e':'#ef4444';cell(tr,'td',r.context||'—');cell(tr,'td',r.status+(c?' · '+c.kind:''))}
 for(const r of rows){
  const c=r.candidate,d=add(root,'details','');d.dataset.key=r.key;d.open=opened.has(r.key);
  add(d,'summary',(r.side===1?'LONG ':'SHORT ')+r.tf.toUpperCase()+' · '+r.status+(c?' · Entry '+f(c.z.entry):'')).style.cssText='padding:8px 0;font-weight:600';
  const tab=add(d,'table','');tab.style.cssText='width:100%;table-layout:fixed;font-size:12px;border-collapse:collapse';
  const line=(n,v,col)=>{const tr=add(tab,'tr',''),th=cell(tr,'th',n),td=cell(tr,'td',v);th.style.width='38%';td.style.textAlign='right';if(col)td.style.color=col};
  line('Cấu trúc',r.context||'—');line('Đa khung',r.bias||'—');line('Biên theo dõi',r.range?f(r.range.lo)+'–'+f(r.range.hi):'—');line('CVD khung chọn',Number.isFinite(r.flow)?r.flow.toFixed(2)+'%':'Thiếu dữ liệu');
  if(c){line('Chiến lược',c.name+' · '+c.kind);line('Entry',f(c.z.entry),'#eab308');c.z.targets.forEach((v,i)=>line('TP'+(i+1),f(v)+' · '+(c.sourceTargets?.[i]||'').toUpperCase()+' · RR '+c.z.rrs[i].toFixed(2),'#22c55e'));line('SL / vô hiệu',f(c.z.sl),'#ef4444');line('RR tổng',c.z.basket.toFixed(2));line('Kích hoạt',c.confirmTF?.toUpperCase()||'Chưa có');line('CVD xác nhận',Number.isFinite(c.flow)?c.flow.toFixed(2)+'% · '+(c.flowTF||'').toUpperCase():'—')}
  add(d,'small',r.why||'').style.display='block';if(r.phase?.history?.length)add(d,'small','Diễn biến: '+r.phase.history.map(h=>h.phase).join(' → ')).style.display='block';if(r.phase?.frozen)add(d,'small','Biên ghi nhớ (đối chứng): '+f(r.phase.frozen.lo)+'–'+f(r.phase.frozen.hi)).style.display='block';
 }
}

function readMem160(store,sym){
 try{const o=JSON.parse(store.getItem('b07Research160:'+sym)||'{}');return new Map(Object.entries(o).filter(([k,p])=>/^(1m|3m|5m|15m|30m|1h|2h|4h|6h|8h|12h|1d):(-?1)$/.test(k)&&p.tf===k.split(':')[0]&&p.side===Number(k.split(':')[1])&&p.atr>0&&Number.isFinite(p.closed)&&Array.isArray(p.targets)&&p.targets.length&&p.targets.every(Number.isFinite)&&Array.isArray(p.rrs)&&p.rrs.length===p.targets.length&&p.rrs.every(Number.isFinite)&&Number.isFinite(p.basket)))}catch{return new Map()}
}

function id160(sym,key,e){return ['bot07','research160',sym,key,e.plan.kind,e.type,e.closed].join(':')}

function text160(sym,key,e){
 const p=e.plan,f=v=>Number.isFinite(v)?Number(v.toPrecision(8)).toString():'—';
 return sym+'\nR16.0 · '+key.split(':')[0].toUpperCase()+' · '+(p.side===1?'🟢 LONG':'🔴 SHORT')+' · '+p.kind+' · '+e.type+'\n'+p.name+'\n🟡 Entry '+f(p.entry)+'\n'+p.targets.map((v,i)=>'🟢 TP'+(i+1)+' '+f(v)+' · RR '+p.rrs[i].toFixed(2)).join('\n')+'\n🔴 SL '+f(p.sl)+'\nRR tổng '+p.basket.toFixed(2)+' · CVD '+(Number.isFinite(p.flow)?p.flow.toFixed(2)+'%':'—')+'\n'+e.why+'\nCảnh báo nghiên cứu · không xác nhận khớp lệnh.';
}

async function dispatch160(){
 const now=Date.now();if(busy141||now<after141||!alive()||testBusy07||!window.bot07Relay18?.enabled()||!states.length)return;
 for(let j=0;j<states.length;j++){
  const idx=(cursor141+j)%states.length,st=states[idx],sym=st.p.symbol.value,live=st.priceLive;
  if(!['loading','reading','watch'].includes(st.phase)||!tgSelected07(st)||live?.sym!==sym||!Number.isFinite(live.at)||now-live.at>10000||live.at>now+1000)continue;
  if(st.researchSym160!==sym){let store=null;try{store=localStorage}catch{}st.researchMem160=readMem160(store,sym);st.researchSym160=sym}
  const mem=st.researchMem160,save=()=>{try{localStorage.setItem('b07Research160:'+sym,JSON.stringify(Object.fromEntries(mem)))}catch{}};
  const fresh=contextRows13(st);for(const [tf,x] of st.zones)if(bot07Fresh13(x,tf,now,sym))fresh.set(tf,x);for(const [tf,x] of fresh)if(!bot07Fresh13(x,tf,now,sym))fresh.delete(tf);
  const cache=st.summary142,valid=cache?.sym===sym&&now-cache.at<=8000,rows=valid?cache.rows:[];
  for(const [key,p] of mem)if(!window.b07Allowed1320?.(p.side,p.tf,sym)){mem.delete(key);save()}
  // Round-robin across selected frame/direction pairs.
  const keys=[...new Set([...rows.map(r=>r.key),...mem.keys()])];const offset=(st.cursor160||0)%Math.max(1,keys.length);
  for(let i=0;i<keys.length;i++){
   const ki=(offset+i)%keys.length,key=keys[ki],prev=mem.get(key),row=rows.find(r=>r.key===key),c=row?.candidate,tf=key.split(':')[0],side=+key.split(':')[1];
   if(!window.b07Allowed1320?.(side,tf,sym))continue;
   const ok=c&&on141(c.kind)&&fresh.get(tf)?.closedAt===c.closed&&(!c.confirmTF||fresh.get(c.confirmTF)?.closedAt===c.confirmClosed)&&validCandidate151(c,live.price);
   if(prev&&!on141(prev.kind)&&!ok)continue;
   const e=bot07Event142(prev,ok?row:null,fresh,live.price);
   if(!e||(e.type==='WATCH'&&!planToggle07.checked)||(e.type==='SOS'&&!on141('SOS'))||(['UPDATE','CANCEL'].includes(e.type)&&!on141('UPDATE')))continue;
   busy141=true;cursor141=(idx+1)%states.length;st.cursor160=ki+1;
   try{const result=await window.bot07Relay18.send(id160(sym,key,e),text160(sym,key,e));if(result==='SENT'||result==='DUP'){mem.set(key,bot07Ack142(e));save();if(result==='SENT')st.sent07=(st.sent07||0)+1;else st.dup07=(st.dup07||0)+1;st.lastTgR124={id:id160(sym,key,e),at:Date.now(),result};researchStatus141.textContent='R16.0 · '+sym+' '+key+' '+e.type+' · '+result;after141=Date.now()+2000}}catch{after141=Date.now()+15000;researchStatus141.textContent='R16.0 · lỗi gửi'}finally{busy141=false}return;
  }
  // Optional transition alerts are scoped to the selected trading frame, not M1 for every plan.
  if(early151.checked&&valid)for(const r of rows){
   const rg=r.phase;if(!rg||rg.side&&rg.side!==r.side||fresh.get(r.tf)?.closedAt!==rg.closed||now-rg.closed>Math.min(2*rg.span,1800000))continue;
   const key='b07Regime160:'+sym+':'+r.tf;let old=null;try{old=JSON.parse(localStorage.getItem(key)||'null')}catch{}
   if(!['NARROW','EXPANSION','BREAKOUT','RETEST','FALSE_BREAK'].includes(rg.phase)){try{localStorage.removeItem(key)}catch{}continue}
   const e=alert151(sym,rg,old);if(!e)continue;const id=e.id.replace('regime151:'+sym+':','regime160:'+sym+':'+r.tf+':'),body=e.text.replace('R15.1','R16.0');
   busy141=true;cursor141=(idx+1)%states.length;try{const result=await window.bot07Relay18.send(id,body);if(result==='SENT'||result==='DUP'){try{localStorage.setItem(key,JSON.stringify({identity:e.identity,state:e.state,closed:e.closed}))}catch{}researchStatus141.textContent='R16.0 · '+sym+' '+r.tf+' '+rg.phase;after141=Date.now()+2000}}catch{after141=Date.now()+15000}finally{busy141=false}return;
  }
 }
}

export function applyR160(html){
 const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error('R160 marker '+a.slice(0,120));return s.replace(a,()=>b)};
 const runtime=[read160,phase160,plan160,brain160,table160,readMem160,id160,text160].map(f=>f.toString()).join('\n');
 html=one(html,'function waveSnapshot150(c){',runtime+'\nfunction waveSnapshot150(c){');
 // Keep all context frames available, but require a selected direction/frame to start.
 html=one(html,"window.b07CanStart1322=sym=>window.b07Frames1320(sym).length>0;","window.b07CanStart1322=sym=>sym?!!cfg[sym]&&union(cfg[sym]).length>0:symbols.some(s=>union(cfg[s]).length>0);");
 html=one(html,"window.b07Frames1320=sym=>(sym?(window.b07Direction142(1,sym)||window.b07Direction142(-1,sym)):symbols.some(s=>window.b07Direction142(1,s)||window.b07Direction142(-1,s)))?frames.slice():[];","window.b07Frames1320=sym=>(sym?!!cfg[sym]&&union(cfg[sym]).length>0:symbols.some(s=>union(cfg[s]).length>0))?frames.slice():[];");
 html=one(html,"s=brain151(sym,live.price,now,fresh,BOT07_FRAMES13.length,(side,code)=>window.b07Direction142(side,code),adaptiveContextR127(st,fresh[0]?.[0]||'1m',now).heat)","s=brain160(sym,live.price,now,fresh,BOT07_FRAMES13,(side,tf,code)=>window.b07Allowed1320(side,tf,code),adaptiveContextR127(st,fresh[0]?.[0]||'1m',now).heat,(st.phaseSym160===sym?st.phaseMem160:(st.phaseSym160=sym,st.phaseMem160=new Map())))");
 html=one(html,'waveTable150(pane,st.summary142||{sym:st.p.symbol.value,expected:BOT07_FRAMES13.length});','table160(pane,st.summary142||{sym:st.p.symbol.value,expected:BOT07_FRAMES13.length});');
 const a=html.indexOf('async function dispatch141(){'),b=html.indexOf('function dispatchR124(){',a);if(a<0||b<a)throw Error('R160 dispatch');
 html=html.slice(0,a)+dispatch160.toString().replace('async function dispatch160(){','async function dispatch141(){')+'\n '+html.slice(b);
 html=html.replaceAll('R15.1 REGIME & NESTED WAVE','R16.0 HUMAN TRADING BRAIN').replaceAll('R15.1 · REGIME & NESTED WAVE','R16.0 · HUMAN TRADING BRAIN').replaceAll('R15.1 · Bật','R16.0 · Bật').replaceAll('R15.1 tự đọc 12 khung khi LONG/SHORT được bật; chọn khung cũ chỉ áp dụng cảnh báo legacy.','R16.0: chọn khung LONG/SHORT để giao dịch; 12 khung chỉ hỗ trợ bối cảnh.').replaceAll('cảnh báo R15.1','cảnh báo R16.0');
 // Explicitly label and prioritize chosen frames; no global narrow-range veto.
 console.log('R16.0 per-frame decision and independent relay integrated');
 return html;
}
export {brain160,phase160,id160,plan160};
