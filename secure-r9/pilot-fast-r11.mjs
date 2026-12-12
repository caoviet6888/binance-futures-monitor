const radarSessionFmtR2=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
function radarSessionR2(sym,at){
 if(sym!=='XAUUSDT')return '24/7';
 const parts=radarSessionFmtR2.formatToParts(new Date(at)),get=k=>parts.find(x=>x.type===k)?.value;
 const day=get('weekday'),minute=60*Number(get('hour'))+Number(get('minute'));
 return day==='Sat'||day==='Fri'&&minute>=1020||day==='Sun'&&minute<1080?'NGOÀI PHIÊN THAM CHIẾU':'PHIÊN THAM CHIẾU THƯỜNG';
}
function adaptiveMetricsR2(a,sec,started){
 const sum=(arr,k)=>arr.reduce((n,x)=>n+x[k],0),clamp=(v,l,h)=>Math.min(h,Math.max(l,v)),q=(arr,p)=>{const s=[...arr].sort((a,b)=>a-b);return s[Math.floor((s.length-1)*p)]};
 const windows=[];
 for(const w of [5,15,30,60]){
  if(sec-started<w+25)continue;
  const recent=a.filter(x=>x.sec>=sec-w&&x.sec<sec),old=a.filter(x=>x.sec>=sec-w-120&&x.sec<sec-w);
  const n=sum(recent,'n');if(recent.length<Math.max(3,Math.ceil(w*.4))||n<Math.max(8,w)||old.length<15)continue;
  const groups=new Map();for(const b of old){const k=Math.floor(b.sec/5);let g=groups.get(k);if(!g)groups.set(k,g=[]);g.push(b)}
  const blocks=[...groups.entries()].filter(([k,g])=>k*5>=Math.max(started,sec-w-120)&&(k+1)*5<=sec-w&&g.length>=3).map(([,g])=>({rate:(sum(g,'buy')+sum(g,'sell'))/5,move:Math.abs(100*(g.at(-1).close/g[0].open-1)),imbalance:Math.abs(100*(sum(g,'buy')-sum(g,'sell'))/Math.max(1e-12,sum(g,'buy')+sum(g,'sell')))}));
  if(blocks.length<4)continue;
  const rate=q(blocks.map(x=>x.rate),.5);if(!(rate>0))continue;
  const buy=sum(recent,'buy'),sell=sum(recent,'sell'),vol=buy+sell;if(!(vol>0))continue;
  const rvol=vol/w/rate,cvd=100*(buy-sell)/vol,pct=100*(recent.at(-1).close/recent[0].open-1);
  const rLimit=clamp(1.35*q(blocks.map(x=>x.rate),.8)/rate,1.7,4.0),cLimit=clamp(q(blocks.map(x=>x.imbalance),.8)*.85,35,75),pLimit=clamp(q(blocks.map(x=>x.move),.8)*1.6*Math.sqrt(w/5),.025*Math.sqrt(w/5),.20*Math.sqrt(w/5));
  const prev=a.filter(x=>x.sec>=sec-2*w&&x.sec<sec-w),prevVol=sum(prev,'buy')+sum(prev,'sell');
  const accel=prevVol>0?vol/prevVol:null,aligned=Math.sign(cvd)===Math.sign(pct);
  const flow=rvol>=rLimit&&Math.abs(cvd)>=cLimit,impulse=flow&&aligned&&Math.abs(pct)>=pLimit,absorption=flow&&Math.abs(pct)<=pLimit*.35;
  const urgent=impulse&&rvol>=rLimit*1.5&&Math.abs(pct)>=pLimit*1.5;
  windows.push({w,rvol,cvd,pct,vol,buy,sell,n,accel,rLimit,cLimit,pLimit,impulse,absorption,urgent,kind:urgent?'ĐỘT BIẾN MẠNH':impulse?'XUNG LỰC':absorption?'NGHI HẤP THỤ':flow?'DÒNG TIỀN BẤT THƯỜNG':'BÌNH THƯỜNG'});
 }
 return windows;
}
function moneyFlowRadarR11(st,sym,price,qty,side,at,now){
 if(!['loading','reading'].includes(st.phase)||st.p.symbol.value!==sym||![price,qty,at,now].every(Number.isFinite)||price<=0||qty<=0||!Number.isFinite(price*qty)||![1,-1].includes(side)||at>now+1000||now-at>5000)return null;
 let m=st.moneyRadarR11;
 if(m?.sym===sym&&at<m.last)return null;
 const sessionSec=Math.floor(at/1000),session=sym!=='XAUUSDT'?'24/7':m?.sym===sym&&m.sessionSec===sessionSec?m.session:radarSessionR2(sym,at);
 if(!m||m.sym!==sym||at-m.last>30000||m.session!==session)m=st.moneyRadarR11={sym,session,last:at,buckets:[],started:at,checked:-1,latched:false,quiet:0,streak:0,prevHot:'',count:0};
 m.last=at;m.sessionSec=sessionSec;
 let d=st.radarDiagR11;
 if(!d||d.sym!==sym)d=st.radarDiagR11={sym,trades:0,checks:0,analyses:0,wakes:0,completed:0,failed:0,first:now};
 d.trades++;d.lastReceived=now;d.lastExchange=at;
 const sec=Math.floor(at/1000),a=m.buckets;let b=a.at(-1);
 if(!b||b.sec!==sec){b={sec,open:price,close:price,buy:0,sell:0,n:0};a.push(b)}
 b.close=price;b.n++;if(side===1)b.buy+=price*qty;else b.sell+=price*qty;
 while(a.length&&a[0].sec<sec-180)a.shift();
 if(sec===m.checked)return null;const contiguous=sec===m.checked+1;m.checked=sec;d.checks++;
 const windows=adaptiveMetricsR2(a,sec,Math.floor(m.started/1000));
 if(!windows.length){m.metrics=null;m.streak=0;m.quiet=0;return null}
 const hot=windows.filter(x=>x.impulse||x.absorption).sort((a,b)=>Number(b.urgent)-Number(a.urgent)||Number(b.impulse)-Number(a.impulse)||b.rvol/b.rLimit-a.rvol/a.rLimit)[0];
 const lead=hot||windows[0];m.metrics={...lead,windows,session,at,received:now};d.analyses++;
 if(!hot){m.streak=0;m.prevHot='';m.quiet=contiguous?m.quiet+1:1;if(m.quiet>=5)m.latched=false;return null}
 m.quiet=0;const key=(hot.impulse?'impulse':'absorption')+':'+Math.sign(hot.cvd);
 m.streak=contiguous&&m.prevHot===key?m.streak+1:1;m.prevHot=key;
 if(m.latched||now-(d.lastWake??-Infinity)<15000||!hot.urgent&&m.streak<2)return null;
 m.latched=true;m.count++;d.wakes++;d.lastWake=now;
 return {at,received:now,rvol:hot.rvol,cvd:hot.cvd,pct:hot.pct,kind:hot.kind,window:hot.w,count:m.count};
}
function liquidityBookR3(book,now,price){
 if(!book||!Number.isFinite(book.at)||book.at>now+1000||now-book.at>3000||!(price>0)||!Array.isArray(book.levels))return null;
 const out={at:book.at};
 for(const [key,field] of [['bid','b'],['ask','s']]){
  const levels=book.levels.filter(x=>Number.isFinite(x.p)&&x.p>0&&Number.isFinite(x[field])&&x[field]>0&&(key==='bid'?x.p<=price*1.002:x.p>=price*.998));
  if(levels.length<5)continue;
  const sizes=levels.map(x=>x[field]).sort((a,b)=>a-b),med=sizes[Math.floor(sizes.length/2)],wall=levels.reduce((a,b)=>a[field]>=b[field]?a:b);
  out[key]={p:wall.p,notional:wall[field],ratio:wall[field]/med,total:sizes.reduce((a,b)=>a+b,0)};
 }
 return out.bid&&out.ask?out:null;
}
function liquidityZonesR3(st,price,now,fresh){
 const out=[];for(const tf of st.selected||[]){
  const x=st.zones?.get(tf);if(!fresh(x,tf,now,st.p.symbol.value)||!(x.atr>0)||!(x.span12>0))continue;
  const t=Math.floor(now/x.span12)*x.span12;
  for(const [k,dir] of [['resistance',1],['support',-1]]){
   const l=x.anchorBand?.[k];if(!l)continue;
   const center=Number.isFinite(l.v)&&Number.isFinite(l.t)&&Number.isFinite(l.slope)?l.v+(t-l.t)*l.slope:l.level;
   if(!Number.isFinite(center)||center<=0||Number.isFinite(l.until)&&t>l.until)continue;
   out.push({tf,dir,level:center+dir*.15*x.atr,tol:.05*x.atr,source:l.kind||'HT/KC',readAt:x.at});
  }
 }return out;
}
function liquidityRadarR3(st,price,at,now,fresh){
 const m=st.moneyRadarR11,v=m?.metrics,sym=st.p.symbol.value;if(!['loading','reading'].includes(st.phase)||!m||m.sym!==sym||m.last!==at||!v||Math.floor(v.at/1000)!==Math.floor(at/1000)||now-v.received>2500||now-at>5000||at>now+1000)return null;
 const sec=Math.floor(at/1000);let d=st.liquidityR3;
 if(!d||d.sym!==sym||d.session!==m.session||d.run!==m.started)d=st.liquidityR3={sym,session:m.session,run:m.started,sec:-1,tracks:new Map(),lastEvent:-Infinity,events:0,checks:0};
 if(sec<=d.sec)return null;const gap=sec-d.sec;d.sec=sec;d.checks++;
 const w=v.windows.find(x=>x.w===5)||v.windows[0];if(!w)return null;
 const book=liquidityBookR3(st.flow16?.radarBookR3?.(),now,price);d.book=book;d.at=now;
 const signals=[];
 if(w.absorption){const wall=w.cvd>0?book?.ask:book?.bid;signals.push({kind:'NGHI HẤP THỤ '+(w.cvd>0?'LỰC MUA':'LỰC BÁN'),dir:Math.sign(w.cvd),rank:1,bookEvidence:!!(wall&&wall.ratio>=3&&Math.abs(wall.p-price)/price<=.001)});}
 if(gap<=2&&d.prev&&Math.abs(d.prev.cvd)>=d.prev.limit&&Math.abs(w.cvd)>=w.cLimit&&Math.sign(d.prev.cvd)!==Math.sign(w.cvd)&&w.rvol>=w.rLimit)signals.push({kind:'ĐẢO CHIỀU DÒNG TIỀN',dir:Math.sign(w.cvd),rank:2});
 d.prev={cvd:w.cvd,limit:w.cLimit};
 const zs=liquidityZonesR3(st,price,now,fresh),keys=new Set();
 for(const z of zs){
  const key=z.tf+'|'+z.dir;keys.add(key);let t=d.tracks.get(key);
  if(!t||Math.abs(t.level-z.level)>z.tol||gap>2||now-t.at>30000){t={level:z.level,dir:z.dir,at:now,prev:price,seenInside:z.dir*(price-z.level)<=0,phase:'watch',since:0};d.tracks.set(key,t)}
  const dist=z.dir*(price-t.level),prev=z.dir*(t.prev-t.level);
  if(t.phase==='watch'&&dist<=0)t.seenInside=true;
  if(t.phase==='watch'&&t.seenInside&&prev<=z.tol&&dist>z.tol){t.phase='cross';t.since=now;t.flow=w.impulse&&Math.sign(w.cvd)===z.dir;signals.push({kind:z.dir===1?'VƯỢT KHÁNG CỰ LIVE':'THỦNG HỖ TRỢ LIVE',dir:z.dir,tf:z.tf,level:t.level,rank:t.flow?3:2});}
  else if((t.phase==='cross'||t.phase==='hold')&&now-t.since<=15000&&dist< -z.tol){t.phase='failed';signals.push({kind:'NGHI PHÁ VỠ GIẢ',dir:z.dir,tf:z.tf,level:t.level,rank:3});}
  else if(t.phase==='cross'&&now-t.since>=3000&&now-t.since<=15000&&dist>z.tol&&w.impulse&&Math.sign(w.cvd)===z.dir){t.phase='hold';signals.push({kind:'PHÁ VỠ ĐANG GIỮ · CÓ DÒNG TIỀN',dir:z.dir,tf:z.tf,level:t.level,rank:3});}
  if(t.phase!=='watch'&&now-t.since>15000){t.phase='watch';t.seenInside=dist<=0}
  t.prev=price;t.at=now;
 }
 for(const k of d.tracks.keys())if(!keys.has(k))d.tracks.delete(k);
 const top=signals.sort((a,b)=>b.rank-a.rank)[0];d.current=top||null; if(top){d.lastObserved={...top,at:now};d.observed=(d.observed||0)+1;}
 if(!top||top.rank===1||now-d.lastEvent<15000)return null;
 d.lastEvent=now;d.events++;d.lastSignal={...top,at:now};return {...top,at,received:now};
}
function radarPlanAuditR3(st,now){
 const sym=st.p.symbol.value,cache=st.fastPlansR11,frames=(st.selected||[]).map(tf=>{const x=st.zones?.get(tf);return {tf,at:x?.sym===sym&&Number.isFinite(x.at)?x.at:null,closed:x?.sym===sym?x.closedAt??null:null,invalid:!!x?.invalidated}});
 const plans=cache?.sym===sym&&now-cache.at<=5000?cache.entries.map(e=>({tf:e.tf,side:e.side,entry:e.entry,sl:e.sl,tp1:e.tp1,tp2:e.tp2??null,tp3:e.tp3??null,status:e.status||''})):null;
 return {at:now,frames,plans};
}
function radarAuditDiffR3(before,after){
 if(!before?.plans||!after?.plans)return {result:'THIẾU KỊCH BẢN ĐỐI CHIẾU',changed:0};
 const key=e=>e.tf+'|'+e.side,map=new Map(before.plans.map(e=>[key(e),e])),next=new Map(after.plans.map(e=>[key(e),e]));let changed=0;
 for(const k of new Set([...map.keys(),...next.keys()])){const a=map.get(k),b=next.get(k);if(!a||!b||['entry','sl','tp1','tp2','tp3','status'].some(f=>a[f]!==b[f]))changed++}
 return {result:changed?'KỊCH BẢN THAY ĐỔI':'GIỮ KỊCH BẢN',changed};
}
function radarFollowAuditR3(st,now){
 for(const a of st.radarAuditR3||[]){
  if(a.sym!==st.p.symbol.value||a.follow||now-a.at>120000||!a.selected.length||!a.selected.every(tf=>a.freshReads.some(r=>r.tf===tf)))continue;
  const next=radarPlanAuditR3(st,now);if(next.plans===null)continue;
  a.follow=next;a.followDiff=radarAuditDiffR3(a.before,next);
 }
}
function radarViewR11(st,now){
 const sym=st.p.symbol.value,d=st.radarDiagR11?.sym===sym?st.radarDiagR11:null,m=st.moneyRadarR11?.sym===sym?st.moneyRadarR11:null,v=m?.metrics;
 const active=['loading','reading'].includes(st.phase),enabled=st.flowEnabled16!==false;
 const age=d?Math.max(0,now-d.lastReceived):null;
 const ws=st.flow16?.radarSocketR2?.(),session=radarSessionR2(sym,now);
 const state=!active?'TẠM DỪNG':!enabled?'FLOW TẮT':ws===false?'WS MẤT KẾT NỐI':!m?(d&&age>5000?'DỮ LIỆU CŨ':'CHỜ WS'):age>5000||now-m.last>5000?(ws===true?'WS ON · ÍT GIAO DỊCH':'DỮ LIỆU CŨ'):!v||now-v.received>5000?'LẤY MẪU':'LIVE';
 return {sym,state,session,ws,age,trades:d?.trades||0,checks:d?.checks||0,analyses:d?.analyses||0,wakes:d?.wakes||0,completed:d?.completed||0,failed:d?.failed||0,last:d?.lastReceived??null,delay:d?.delay??null,compute:d?.compute??null,warm:m?Math.min(30,Math.max(0,Math.floor((m.last-m.started)/1000))):0,metrics:state==='LIVE'?v:null};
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
 one("const j={ws:null,retry:0,ping:0};jobs.push(j);","const j={ws:null,retry:0,ping:0};jobs.push(j);if(v.name==='Binance Futures'&&role==='trade')v.radarTradeJobR2=j;");
 one('return {sym:scope,read,stop(){','return {sym:scope,read,radarSocketR2:()=>venues.find(v=>v.name===\'Binance Futures\')?.radarTradeJobR2?.ws?.readyState===1,radarBookR3:()=>{const v=venues.find(v=>v.name===\'Binance Futures\');return v?{at:v.bookAt,levels:v.book}:null},stop(){');
 one('function ensureFlow16(st){','const radarSessionFmtR2=new Intl.DateTimeFormat(\'en-US\',{timeZone:\'America/New_York\',weekday:\'short\',hour:\'2-digit\',minute:\'2-digit\',hourCycle:\'h23\'});\n'+[radarSessionR2,adaptiveMetricsR2,moneyFlowRadarR11,liquidityBookR3,liquidityZonesR3,liquidityRadarR3,radarPlanAuditR3,radarAuditDiffR3,radarFollowAuditR3,radarViewR11,fastTradeR11,fastPriorityR11,fastNextR11].map(f=>f.toString()).join('\n')+`
 function scheduleFastR11(st,ev){
  if(!alive()||!['loading','reading'].includes(st.phase))return;
  if(ev)fastPriorityR11(st,ev,Date.now());
  if(st.fastTimerR11!=null)return;
  const sym=st.p.symbol.value,wait=Math.max(0,250-(Date.now()-(st.fastCalcAtR11||0)));
  st.fastTimerR11=setTimeout(()=>{st.fastTimerR11=null;if(!alive()||st.p.symbol.value!==sym||!['loading','reading'].includes(st.phase))return;
   const now=Date.now();st.fastCalcAtR11=now;st.lastZonePaint=now;
   const pending=st.radarPendingR11;st.radarPendingR11=null;
   const begin=performance.now();
   try{zone10(st,now);if(pending&&pending.diag===st.radarDiagR11&&now-pending.received<=5000){const end=performance.now();pending.diag.completed++;pending.diag.delay=Math.max(0,begin-pending.mono);pending.diag.compute=Math.max(0,end-begin);const after=radarPlanAuditR3(st,now),a={sym,at:pending.received,reason:pending.reason,before:pending.before,after,...radarAuditDiffR3(pending.before,after),freshReads:[],selected:[...st.selected]};const j=st.radarAuditR3||(st.radarAuditR3=[]);j.unshift(a);if(j.length>20)j.length=20;}dispatchR124()}catch(e){if(pending&&pending.diag===st.radarDiagR11)pending.diag.failed++;st.lastError='FAST · '+String(e?.message||e)}
  },wait)
 }
 function ensureFlow16(st){`);
 one('st.flow16=bot07Flow16(sym);','st.flow16=bot07Flow16(sym,(code,p,t,n,q,side)=>{const radar=moneyFlowRadarR11(st,code,p,q,side,t,n);const ev=fastTradeR11(st,code,p,t,n,bot07Fresh13,(side,tf,sym)=>window.b07Allowed1320?.(side,tf,sym),bot07React12,bot07Breach11);const ls=st.moneyRadarR11,liq=ls?.metrics?.at===t&&ls.last===t&&st.liquidityR3?.sec!==Math.floor(t/1000)?liquidityRadarR3(st,p,t,n,bot07Fresh13):null;if((radar||liq)&&!st.radarPendingR11){const d=st.radarDiagR11;if(!radar&&liq){d.wakes++;d.lastWake=n}st.radarPendingR11={diag:d,received:n,mono:performance.now(),reason:[radar?.kind,liq?.kind].filter(Boolean).join(\' / \'),before:radarPlanAuditR3(st,n)}}if(liq?.tf)fastPriorityR11(st,{tf:liq.tf,rank:3},n);if(ev||radar||liq)scheduleFastR11(st,ev)});');
 one('summary13(st,activeEntriesR119,fmt,projections,flow,frameStates);outsidePaint18','st.fastPlansR11={sym:st.p.symbol.value,at:now,entries:activeEntriesR119.map(e=>{const x=st.zones.get(e.tf);return {...e,closedAt:x?.closedAt,bucket:x?.span12>0?Math.floor(now/x.span12)*x.span12:null}})};radarFollowAuditR3(st,now);summary13(st,activeEntriesR119,fmt,projections,flow,frameStates);outsidePaint18');
 // Immediately evaluate a newly saved chart snapshot, without reducing the original independent-read dwell.
 one("\n function saveZone14(st,value){","\n function saveZone14(st,value){for(const a of st.radarAuditR3||[]){if(a.sym===value.sym&&a.selected.includes(value.tf)&&Number.isFinite(value.at)&&value.at>a.at&&value.at-a.at<=120000&&!a.freshReads.some(x=>x.tf===value.tf))a.freshReads.push({tf:value.tf,at:value.at,closed:value.closedAt})}");
 one("st.idx++;next(st,now)}}\n  else if(now-st.since>18000)","scheduleFastR11(st,null);st.idx++;next(st,now)}}\n  else if(now-st.since>18000)");
 one('switchTo(st,st.selected[st.idx],now);','const urgent=fastNextR11(st,now);switchTo(st,urgent||st.selected[st.idx],now);');
 // Reset extra-read cursor before original rescan/start. A normal pass is guaranteed between extra reads.
 one("if(st.rescan18){st.rescan18=false;st.urgent18=false;start(st,now);return}","if(st.rescan18){st.fastResumeR11=null;st.fastPriorityR11=null;st.rescan18=false;st.urgent18=false;start(st,now);return}");
 one("if(st.urgent18){st.urgent18=false;st.idx=0;st.focusRound++;}","if(st.urgent18){st.fastResumeR11=null;st.fastPriorityR11=null;st.urgent18=false;st.idx=0;st.focusRound++;}");
 one("function start(st,now){if(!st.selected.length)return;","function start(st,now){if(!st.selected.length)return;st.fastResumeR11=null;st.fastPriorityR11=null;st.fastPlansR11=null;st.fastTradeR11=null;st.fastStatesR11=new Map();if(st.moneyRadarR11?.sym!==st.p.symbol.value)st.moneyRadarR11=null;");
 one("function pause(st,phase){st.phase=phase;","function pause(st,phase){if(st.fastTimerR11!=null)clearTimeout(st.fastTimerR11);st.fastTimerR11=null;st.fastPriorityR11=null;st.fastResumeR11=null;st.fastPlansR11=null;st.fastTradeR11=null;st.fastStatesR11=new Map();st.moneyRadarR11=null;st.radarPendingR11=null;st.phase=phase;");
 one("st.alerts18.clear();st.flow16?.stop();st.p.bot07Overlay14=null;st.box.remove()","st.alerts18.clear();if(st.fastTimerR11!=null)clearTimeout(st.fastTimerR11);st.fastTimerR11=null;st.flow16?.stop();st.p.bot07Overlay14=null;st.box.remove()");
 one("const lines=[sym+' · '+(active?'AUTO':st.phase==='inspect14'?'ĐANG XEM / giữ khung':'TẠM DỪNG')","const lines=[sym+' · '+(active?'AUTO FAST':st.phase==='inspect14'?'ĐANG XEM / giữ khung':'TẠM DỪNG')");
 {const start=html.indexOf('function outsidePaint18('),end=html.indexOf('function sampleSOS18(',start);if(start<0||end<0)throw Error('FAST UI scope');let part=html.slice(start,end);const one=(a,b)=>{if(part.split(a).length!==2)throw Error('FAST UI marker');part=part.replace(a,()=>b)};one("if(st.sos18&&now-st.sos18.at<900000)lines.push","if(st.moneyRadarR11?.sym===st.p.symbol.value){const m=st.moneyRadarR11,v=m.metrics;lines.push('M1 MONEY FLOW RADAR · '+(now-m.last>5000?'DỮ LIỆU CŨ':!v||now-v.received>5000?'ĐANG LẤY MẪU':'LIVE · RVOL '+v.rvol.toFixed(2)+'x · CVD '+v.cvd.toFixed(1)+'% · Δ giá '+v.pct.toFixed(3)+'%')+' · kích hoạt '+m.count)}if(st.fastLastR11&&now-st.fastLastR11.received<60000)lines.push('FAST WS · '+st.fastLastR11.tf.toUpperCase()+' '+(st.fastLastR11.side===1?'LONG':'SHORT')+' · '+({NEAR:'Gần vùng',ZONE:'Chạm vùng',ENTRY:'Quan sát tới Entry',INVALID:'Vượt mốc tham chiếu'}[st.fastLastR11.phase])+' · '+new Date(st.fastLastR11.received).toLocaleTimeString());if(st.sos18&&now-st.sos18.at<900000)lines.push");html=html.slice(0,start)+part+html.slice(end);}
 one('const outside18=dock18();',`const outside18=dock18();
 const radarPanelR11=document.createElement('section');radarPanelR11.id='b07RadarMonitorR11';
 radarPanelR11.style.cssText='margin:8px 0;padding:9px;border:1px solid #42665f;border-radius:8px;background:#121e26;color:#e0ebe8;font:12px/1.45 system-ui';
 const radarTitleR11=document.createElement('b');radarTitleR11.textContent='M1 MONEY FLOW RADAR V3.1 · SMART LIQUIDITY';radarTitleR11.style.color='#a8e4c5';radarPanelR11.append(radarTitleR11);
 const radarHintR11=document.createElement('small');radarHintR11.textContent='Binance Futures · aggTrade + depth20 · thanh khoản quan sát';radarHintR11.style.display='block';radarPanelR11.append(radarHintR11);
 const radarRowsR11=new Map();outside18.insertBefore(radarPanelR11,outside18.querySelector('small')||null);
 let radarPaintAtR31=0;
 function paintRadarR11(now){
  if(!radarPanelR11.isConnected||document.hidden||now-radarPaintAtR31<1000)return;radarPaintAtR31=now;
  const put31=(el,t)=>{if(el.textContent!==t)el.textContent=t};
  for(const sym of ['BTCUSDT','ETHUSDT','XAUUSDT']){
   let r=radarRowsR11.get(sym);
   if(!r){
    const el=document.createElement('div');el.style.cssText='border-top:1px solid #34444a;padding:7px 0;min-width:0;font-variant-numeric:tabular-nums';
    const h=document.createElement('div'),dot=document.createElement('span'),label=document.createElement('span');
    h.style.cssText='display:flex;align-items:center;gap:6px;font-weight:700;min-height:20px';
    dot.style.cssText='display:inline-block;flex:0 0 9px;width:9px;height:9px;border-radius:50%;background:#77838a';h.append(dot,label);
    const line=()=>{const e=document.createElement('div');e.style.cssText='height:20px;line-height:20px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0';return e};
    const core=line(),liquid=line(),latest=line(),bookLine=line();
    liquid.style.color='#a8e4c5';latest.style.color='#e9cf84';
    const detailBox=document.createElement('details'),detailLabel=document.createElement('summary'),detail=document.createElement('div');detailLabel.textContent='Dòng tiền / số liệu chi tiết';detail.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere';detailBox.append(detailLabel,detail);
    const journal=document.createElement('details'),summary=document.createElement('summary'),log=document.createElement('div');summary.textContent='Nhật ký trước / sau';log.style.cssText='white-space:pre-wrap;overflow:auto;max-height:250px;overflow-wrap:anywhere';journal.append(summary,log);
    el.append(h,core,liquid,latest,bookLine,detailBox,journal);radarPanelR11.append(el);
    r={dot,label,core,liquid,latest,bookLine,detailBox,detail,journal,summary,log,color:'',logKey:''};radarRowsR11.set(sym,r);
    for(const box of [detailBox,journal])box.addEventListener('toggle',()=>{if(box.open){radarPaintAtR31=0;paintRadarR11(Date.now())}});
   }
   const st=states.find(x=>x.p.symbol.value===sym),v=st?radarViewR11(st,now):null,fmt=(x,n=1)=>Number.isFinite(x)?x.toFixed(n):'—';
   const state=v?.state||'CHƯA CHỌN',color=['LIVE','LẤY MẪU'].includes(state)?'#36d68c':['DỮ LIỆU CŨ','WS MẤT KẾT NỐI','WS ON · ÍT GIAO DỊCH'].includes(state)?'#ef9c55':'#77838a';
   if(r.color!==color){r.dot.style.background=color;r.color=color}
   put31(r.label,sym.replace('USDT','')+' · '+state);
   put31(r.core,v?'M1: '+v.analyses+' phân tích · '+v.wakes+' kích hoạt · '+v.completed+' xử lý':'Chưa có bot');
   const l=st?.liquidityR3?.sym===sym?st.liquidityR3:null,b=l?.book&&now-l.book.at<=3000?l.book:null,active=v&&v.state==='LIVE'&&l&&now-l.at<=2500;
   put31(r.liquid,'V3: '+(l?.checks||0)+' kiểm tra · '+(l?.observed||0)+' dấu hiệu · '+(l?.events||0)+' kích hoạt');
   const o=l?.lastObserved;put31(r.latest,o?'Gần nhất: '+o.kind+(o.tf?' '+o.tf.toUpperCase():'')+' · '+new Date(o.at).toLocaleTimeString():active?'Chưa có dấu hiệu thanh khoản bất thường':'V3: chờ mẫu hợp lệ');
   r.latest.title=r.latest.textContent;
   put31(r.bookLine,b?'Bid '+fmt(b.bid.ratio,2)+'x · Ask '+fmt(b.ask.ratio,2)+'x · depth20 LIVE':'Depth20: chờ dữ liệu mới');
   const audits=(st?.radarAuditR3||[]).filter(a=>a.sym===sym);
   put31(r.summary,'Nhật ký trước / sau ('+audits.length+')');
   if(r.detailBox.open){
    const detail=v?((v.sym==='XAUUSDT'?v.session+' · Futures 24/7 (lịch tuần)\\n':'')+'Giao dịch '+v.trades.toLocaleString()+' · kiểm tra '+v.checks+' · lỗi '+v.failed+'\\n'+(v.metrics?v.metrics.kind+' · '+v.metrics.w+'s\\n'+[5,15,30,60].map(n=>{const w=v.metrics.windows.find(x=>x.w===n);return w?n+'s · RVOL '+fmt(w.rvol,2)+'/'+fmt(w.rLimit,2)+'x · CVD '+fmt(w.cvd)+'% · Δ '+fmt(w.pct,3)+'% · gia tốc '+fmt(w.accel,2)+'x':n+'s · chưa đủ mẫu'}).join('\\n'):'Lấy mẫu '+v.warm+'/30s · chờ đủ dữ liệu')+'\\nCập nhật '+(v.last===null?'—':new Date(v.last).toLocaleTimeString())+' · tuổi '+(v.age===null?'—':fmt(v.age/1000)+'s')+'\\nĐợi '+fmt(v.delay)+' ms · tính cache '+fmt(v.compute)+' ms'+(b?'\\nBid '+fmt(b.bid.p,3)+' · '+Math.round(b.bid.notional).toLocaleString()+' USDT / Ask '+fmt(b.ask.p,3)+' · '+Math.round(b.ask.notional).toLocaleString()+' USDT':'')+(o?'\\nDấu hiệu: '+o.kind+(o.tf?' · '+o.tf.toUpperCase():'')+(Number.isFinite(o.level)?' · mốc '+fmt(o.level,3):'')+(o.bookEvidence?' · cụm lệnh gần giá':''):'') ):'Chưa có dữ liệu';
    put31(r.detail,detail);
   }
   if(r.journal.open){
    const shown=audits.slice(0,8),key=shown.map(a=>[a.at,a.freshReads.length,!!a.follow,now-a.at>120000].join(':')).join('|');
    if(r.logKey!==key||!r.log.textContent){r.logKey=key;const show=z=>z.plans===null?'thiếu dữ liệu':z.plans.length?z.plans.map(e=>e.tf.toUpperCase()+' '+(e.side===1?'LONG':'SHORT')+' E '+e.entry+' TP '+e.tp1+' SL '+e.sl+' · '+e.status).join('\\n'):'không có kịch bản';
     put31(r.log,shown.map(a=>new Date(a.at).toLocaleTimeString()+' · '+a.reason+' · '+a.result+' ('+a.changed+')\\nTRƯỚC: '+show(a.before)+'\\nSAU tính cache: '+show(a.after)+'\\nĐọc lại '+a.freshReads.length+'/'+a.selected.length+' '+a.freshReads.map(x=>x.tf.toUpperCase()).join(', ')+(a.follow?'\\nSAU đủ lượt đọc: '+a.followDiff.result+' · '+show(a.follow):now-a.at>120000?'\\nHết hạn đối chiếu':'\\nChờ đối chiếu đủ khung')).join('\\n\\n')||'Chưa có lần kích hoạt');
    }
   }
  }
 }
 paintRadarR11(Date.now());`);
 one('const id=setInterval(()=>{try{tick()}finally{dispatchR124()}},500);','const id=setInterval(()=>{try{tick()}finally{dispatchR124();try{paintRadarR11(Date.now())}catch(e){console.warn(\'Radar UI\',e?.message)}}},500);');
 one('BOT 07 · PILOT R11 TELEGRAM FIX · KỊCH BẢN LIVE / TELEGRAM','BOT 07 · PILOT R11 SUPER FAST REACTION V3.1 · STABLE UI');
 return html;
}
export {moneyFlowRadarR11,radarViewR11,radarSessionR2,adaptiveMetricsR2,liquidityBookR3,liquidityZonesR3,liquidityRadarR3,radarPlanAuditR3,radarAuditDiffR3,radarFollowAuditR3,fastTradeR11,fastPriorityR11,fastNextR11};
