function moneyFlowRadarR11(st,sym,price,qty,side,at,now){
 if(!['loading','reading'].includes(st.phase)||st.p.symbol.value!==sym||![price,qty,at,now].every(Number.isFinite)||price<=0||qty<=0||!Number.isFinite(price*qty)||![1,-1].includes(side)||at>now+1000||now-at>5000)return null;
 let m=st.moneyRadarR11;
 if(!m||m.sym!==sym||at-m.last>5000)m=st.moneyRadarR11={sym,last:at,buckets:[],started:at,checked:-1,latched:false,quiet:0,lastTrigger:-Infinity,count:0};
 if(at<m.last)return null;
 m.last=at;
 const sec=Math.floor(at/1000),a=m.buckets;let b=a.at(-1);
 if(!b||b.sec!==sec){b={sec,open:price,close:price,buy:0,sell:0,n:0};a.push(b)}
 b.close=price;b.n++;if(side===1)b.buy+=price*qty;else b.sell+=price*qty;
 while(a.length&&a[0].sec<sec-59)a.shift();
 // Evaluate once per second, during the running M1 candle. No candle close required.
 if(sec===m.checked)return null;m.checked=sec;
 const recent=a.filter(x=>x.sec>=sec-5&&x.sec<sec),base=a.filter(x=>x.sec>=sec-60&&x.sec<sec-5);
 if(at-m.started<30000||recent.length<4||base.length<20)return null;
 const sum=(arr,k)=>arr.reduce((n,x)=>n+x[k],0),buy=sum(recent,'buy'),sell=sum(recent,'sell'),vol=buy+sell,baseline=(sum(base,'buy')+sum(base,'sell'))/Math.max(1,sec-5-base[0].sec);
 if(!(vol>0&&baseline>0)||sum(recent,'n')<8)return null;
 const rvol=vol/5/baseline,cvd=100*(buy-sell)/vol,pct=100*(recent.at(-1).close/recent[0].open-1);
 const hot=rvol>=2&&Math.abs(cvd)>=35&&Math.abs(pct)>=.04&&Math.sign(cvd)===Math.sign(pct);
 m.metrics={rvol,cvd,pct,at,received:now};
 if(!hot){if(++m.quiet>=5)m.latched=false;return null}
 m.quiet=0;
 if(m.latched||now-m.lastTrigger<15000)return null;
 m.latched=true;m.lastTrigger=now;m.count++;
 // Radar emits a wake-up only; no side, entry, TP, SL or alert is assigned to the brain.
 return {at,received:now,rvol,cvd,pct,count:m.count};
}
function fastTradeR11(st,sym,price,at,now,fresh,allowed,react,breach){
 if(!['loading','reading'].includes(st.phase)||st.p.symbol.value!==sym||!Number.isFinite(price)||price<=0||!Number.isFinite(at)||at>now+1000||now-at>5000)return null;
 const old=st.fastTradeR11;
 if(old?.sym===sym&&at<old.at)return null;
 const live={sym,price,at,source:'AGGTRADE WS'};
 // Exchange events can share a millisecond. Exact touches still count; crossings require ordered timestamps.
 const prev=old?.sym===sym?old:null;st.fastTradeR11=live;
 if(st.priceLive?.sym!==sym||at>(st.priceLive?.at||0)){
  st.prevLive12=prev&&prev.at<at?prev:(st.priceLive?.sym===sym?st.priceLive:null);st.priceLive=live;
 }
 const cache=st.fastPlansR11;if(!cache||cache.sym!==sym||now-cache.at>5000)return null;
 let best=null;
 for(const e of cache.entries){
  if(!allowed(e.side,e.tf,sym)||!st.selected.includes(e.tf))continue;
  const x=st.zones.get(e.tf),a=x?.atr,s=e.side;
  if(!(a>0)||!fresh(x,e.tf,now,sym)||x.invalidated||x.closedAt!==e.closedAt||!e.from||!(x.span12>0))continue;
  const t=Math.floor(now/x.span12)*x.span12;
  if(t!==e.bucket||!Number.isFinite(e.from.low)||!Number.isFinite(e.from.high))continue;
  const tol=Math.max(e.entry*1e-8,.02*a),inside=price>=e.from.low&&price<=e.from.high;
  const exact=Math.abs(price-e.entry)<=tol;
  const cross=prev&&at>prev.at&&at-prev.at<=15000&&s*(prev.price-e.entry)>tol&&s*(price-e.entry)<-tol&&inside;
  const hit=x.watch12?.[String(s)]?.hitAt;
  const invalid=s*(price-e.sl)<=0||s*(e.tp1-price)<=0||breach(x.anchorBand,price,t,a);
  const distance=Math.max(0,e.from.low-price,price-e.from.high);
  const phase=invalid?'INVALID':exact||cross?'ENTRY':inside?'ZONE':distance<=.25*a?'NEAR':'FAR';
  const key=e.tf+'|'+s;const states=st.fastStatesR11||(st.fastStatesR11=new Map()),prior=states.get(key);
  const changed=!prior||prior.entry!==e.entry||prior.phase!==phase;
  states.set(key,{entry:e.entry,phase});
  if(!invalid&&!hit&&(exact||cross)){
   // Use the original reaction reader to record the observed touch. It retains its own closed-candle confirmation.
   react({...e,touch:inside,near:distance<=.25*a},x,live,prev,now,true);
  }
  if(!changed||phase==='FAR')continue;
  const rank={NEAR:1,ZONE:2,ENTRY:3,INVALID:4}[phase];
  if(!best||rank>best.rank)best={tf:e.tf,side:s,phase,rank,at,received:now};
 }
 if(best){st.fastLastR11=best;return best}
 return null;
}
function fastPriorityR11(st,ev,now){
 if(st.stage!==2||ev.rank<2||!st.selected.includes(ev.tf)||ev.tf===st.target)return;
 const last=st.fastPriorityAtR11||{};
 if(now-(last[ev.tf]||0)<15000)return;
 if(!st.fastPriorityR11||ev.rank>=st.fastPriorityR11.rank)st.fastPriorityR11={...ev,queued:now};
}
function fastNextR11(st,now){
 const resume=st.fastResumeR11;
 if(Number.isInteger(resume)){st.idx=resume;st.fastResumeR11=null;return null}
 const ev=st.fastPriorityR11;
 if(!ev||st.stage!==2)return null;
 st.fastPriorityR11=null;
 if(now-ev.queued>10000||!st.selected.includes(ev.tf)||ev.tf===st.selected[st.idx]||ev.tf===st.target)return null;
 st.fastResumeR11=st.idx;(st.fastPriorityAtR11||(st.fastPriorityAtR11={}))[ev.tf]=now;
 return ev.tf;
}
export function applyFastR11(html){
 const one=(a,b)=>{if(html.split(a).length!==2)throw Error('FAST R11 marker '+a.slice(0,130));html=html.replace(a,()=>b)};
 one('function bot07Flow16(sym){','function bot07Flow16(sym,onTradeR11){');
 one('v.at=now;v.first||=now;v.lastPrice=p;','v.at=now;v.first||=now;v.lastPrice=p;if(v.name===\'Binance Futures\'&&onTradeR11)try{onTradeR11(scope,p,t,now,q,side)}catch(e){console.warn(\'BOT07 FAST tick\',e?.message)}');
 one('function ensureFlow16(st){',[moneyFlowRadarR11,fastTradeR11,fastPriorityR11,fastNextR11].map(f=>f.toString()).join('\n')+`
 function scheduleFastR11(st,ev){
  if(!alive()||!['loading','reading'].includes(st.phase))return;
  if(ev)fastPriorityR11(st,ev,Date.now());
  if(st.fastTimerR11!=null)return;
  const sym=st.p.symbol.value,wait=Math.max(0,250-(Date.now()-(st.fastCalcAtR11||0)));
  st.fastTimerR11=setTimeout(()=>{st.fastTimerR11=null;if(!alive()||st.p.symbol.value!==sym||!['loading','reading'].includes(st.phase))return;
   const now=Date.now();st.fastCalcAtR11=now;st.lastZonePaint=now;
   try{zone10(st,now);dispatchR124()}catch(e){st.lastError='FAST · '+String(e?.message||e)}
  },wait)
 }
 function ensureFlow16(st){`);
 one('st.flow16=bot07Flow16(sym);','st.flow16=bot07Flow16(sym,(code,p,t,n,q,side)=>{const radar=moneyFlowRadarR11(st,code,p,q,side,t,n);const ev=fastTradeR11(st,code,p,t,n,bot07Fresh13,(side,tf,sym)=>window.b07Allowed1320?.(side,tf,sym),bot07React12,bot07Breach11);if(ev||radar)scheduleFastR11(st,ev)});');
 one('summary13(st,activeEntriesR119,fmt,projections,flow,frameStates);outsidePaint18','st.fastPlansR11={sym:st.p.symbol.value,at:now,entries:activeEntriesR119.map(e=>{const x=st.zones.get(e.tf);return {...e,closedAt:x?.closedAt,bucket:x?.span12>0?Math.floor(now/x.span12)*x.span12:null}})};summary13(st,activeEntriesR119,fmt,projections,flow,frameStates);outsidePaint18');
 // Immediately evaluate a newly saved chart snapshot, without reducing the original independent-read dwell.
 one("st.idx++;next(st,now)}}\n  else if(now-st.since>18000)","scheduleFastR11(st,null);st.idx++;next(st,now)}}\n  else if(now-st.since>18000)");
 one('switchTo(st,st.selected[st.idx],now);','const urgent=fastNextR11(st,now);switchTo(st,urgent||st.selected[st.idx],now);');
 // Reset extra-read cursor before original rescan/start. A normal pass is guaranteed between extra reads.
 one("if(st.rescan18){st.rescan18=false;st.urgent18=false;start(st,now);return}","if(st.rescan18){st.fastResumeR11=null;st.fastPriorityR11=null;st.rescan18=false;st.urgent18=false;start(st,now);return}");
 one("if(st.urgent18){st.urgent18=false;st.idx=0;st.focusRound++;}","if(st.urgent18){st.fastResumeR11=null;st.fastPriorityR11=null;st.urgent18=false;st.idx=0;st.focusRound++;}");
 one("function start(st,now){if(!st.selected.length)return;","function start(st,now){if(!st.selected.length)return;st.fastResumeR11=null;st.fastPriorityR11=null;st.fastPlansR11=null;st.fastTradeR11=null;st.fastStatesR11=new Map();st.moneyRadarR11=null;");
 one("function pause(st,phase){st.phase=phase;","function pause(st,phase){if(st.fastTimerR11!=null)clearTimeout(st.fastTimerR11);st.fastTimerR11=null;st.fastPriorityR11=null;st.fastResumeR11=null;st.fastPlansR11=null;st.fastTradeR11=null;st.fastStatesR11=new Map();st.moneyRadarR11=null;st.phase=phase;");
 one("st.alerts18.clear();st.flow16?.stop();st.p.bot07Overlay14=null;st.box.remove()","st.alerts18.clear();if(st.fastTimerR11!=null)clearTimeout(st.fastTimerR11);st.fastTimerR11=null;st.flow16?.stop();st.p.bot07Overlay14=null;st.box.remove()");
 one("const lines=[sym+' · '+(active?'AUTO':st.phase==='inspect14'?'ĐANG XEM / giữ khung':'TẠM DỪNG')","const lines=[sym+' · '+(active?'AUTO FAST':st.phase==='inspect14'?'ĐANG XEM / giữ khung':'TẠM DỪNG')");
 {const start=html.indexOf('function outsidePaint18('),end=html.indexOf('function sampleSOS18(',start);if(start<0||end<0)throw Error('FAST UI scope');let part=html.slice(start,end);const one=(a,b)=>{if(part.split(a).length!==2)throw Error('FAST UI marker');part=part.replace(a,()=>b)};one("if(st.sos18&&now-st.sos18.at<900000)lines.push","if(st.moneyRadarR11?.sym===st.p.symbol.value){const m=st.moneyRadarR11,v=m.metrics;lines.push('M1 MONEY FLOW RADAR · '+(now-m.last>5000?'DỮ LIỆU CŨ':!v||now-v.received>5000?'ĐANG LẤY MẪU':'LIVE · RVOL '+v.rvol.toFixed(2)+'x · CVD '+v.cvd.toFixed(1)+'% · Δ giá '+v.pct.toFixed(3)+'%')+' · kích hoạt '+m.count)}if(st.fastLastR11&&now-st.fastLastR11.received<60000)lines.push('FAST WS · '+st.fastLastR11.tf.toUpperCase()+' '+(st.fastLastR11.side===1?'LONG':'SHORT')+' · '+({NEAR:'Gần vùng',ZONE:'Chạm vùng',ENTRY:'Quan sát tới Entry',INVALID:'Vượt mốc tham chiếu'}[st.fastLastR11.phase])+' · '+new Date(st.fastLastR11.received).toLocaleTimeString());if(st.sos18&&now-st.sos18.at<900000)lines.push");html=html.slice(0,start)+part+html.slice(end);}
 one('BOT 07 · PILOT R11 TELEGRAM FIX · KỊCH BẢN LIVE / TELEGRAM','BOT 07 · PILOT R11 SUPER FAST REACTION V1 · M1 MONEY FLOW RADAR');
 return html;
}
export {moneyFlowRadarR11,fastTradeR11,fastPriorityR11,fastNextR11};
