import {qualityR1501} from './quality-r1501.mjs';
// R141: independent review of copied signals. Never writes to the original bot or paper order engine.
export function decisionEngine(){
 const positive=x=>typeof x==='number'&&Number.isFinite(x)&&x>0,finite=Number.isFinite;
 const tfms={'1m':60000,'3m':180000,'5m':300000,'15m':900000,'30m':1800000,'1h':3600000,'2h':7200000,'4h':14400000,'6h':21600000,'8h':28800000,'12h':43200000,'1d':86400000,'1w':604800000};
 function normalize(source,sym,p,price,now){
  const side=p?.side===1||p?.side==='LONG'?1:p?.side===-1||p?.side==='SHORT'?-1:0,tf=p?.tf;
  if(!/^(?:BOT0[1-9]|BOT10)$/.test(source)||!/^[A-Z0-9_]{2,30}USDT$/.test(sym)||!side||!tfms[tf]||!finite(now))return null;
  const entry=positive(p.entry)?p.entry:null,sl=positive(p.sl)?p.sl:null,targets=(Array.isArray(p.targets)?p.targets:[p.tp1,p.tp2,p.tp3]).filter(positive).slice(0,3);
  const id=String(p.lifeR18||p.id||[tf,side,entry,sl,targets[0]].join('|')).slice(0,200);
  return {source,sym,tf,side,entry,sl,targets,price:positive(price)?price:null,id,now};
 }
 function evaluate(p,b,flow,costRate=.0014){
  const notes=[],d=p.side,valid=p.entry!==null&&p.sl!==null&&p.targets.length&&d*(p.entry-p.sl)>0&&p.targets.every((x,i)=>d*(x-p.entry)>0&&(!i||d*(x-p.targets[i-1])>0));
  const result={status:'WAIT',score:null,notes,original:p,revised:null};
  const rr=(e,s,t)=>{const cost=e*costRate,risk=d*(e-s)+cost;return risk>0?Math.max(0,d*(t-e)-cost)/risk:null;};
  if(!valid){notes.push('Thiếu Entry/SL/TP hoặc thứ tự giá không hợp lệ; không tự bịa mốc.');return result;}
  if(!p.price||d*(p.price-p.sl)<=0||d*(p.targets[0]-p.price)<=0){result.status='REJECT';notes.push('Giá live thiếu hoặc đã ra ngoài biên SL/TP1.');return result;}
  const originalRR=rr(p.entry,p.sl,p.targets[0]);result.originalRR=originalRR;
  if(!b||!finite(b.longScore)||!positive(b.atr)||!positive(b.price)||Math.abs(b.price-p.price)>Math.max(.5*b.atr,p.price*.002)){notes.push('Thiếu snapshot cùng mã/khung hoặc giá lệch; chưa phản biện.');return result;}
  const distance=Math.abs(p.price-p.entry)/b.atr,stopAtr=Math.abs(p.entry-p.sl)/b.atr,stopPct=100*Math.abs(p.entry-p.sl)/p.entry;
  result.distance=distance;result.stopAtr=stopAtr;
  notes.push('Entry cách '+distance.toFixed(2)+' ATR · SL '+stopAtr.toFixed(2)+' ATR / '+stopPct.toFixed(3)+'%');
  if(distance>3)notes.push('Entry chiến lược ở xa; chưa xác nhận chạm vùng, không đuổi giá.');
  if(stopAtr<.35)notes.push('SL hẹp dưới 0.35 ATR; nhạy với nhiễu và trượt giá.');
  const score=d===1?b.longScore:100-b.longScore,mtf=finite(b.mtf)?(d===1?b.mtf:100-b.mtf):null;
  const ofi=finite(flow?.ofi)&&flow.events>=3?d*flow.ofi:null,taker=flow?.flow?.complete&&finite(flow.flow.delta)?d*flow.flow.delta:null;
  let weight=50,total=score*50;if(mtf!==null){weight+=25;total+=mtf*25;}if(ofi!==null){weight+=15;total+=(50+ofi/2)*15;}if(taker!==null){weight+=10;total+=(50+taker/2)*10;}
  result.score=Math.round(total/weight);result.coverage=weight;
  notes.push('Cấu trúc '+b.regime+' · điểm cùng chiều '+score+(mtf===null?' · MTF thiếu':' · MTF '+mtf+' ('+b.mtfCount+' khung)'));
  notes.push('OFI '+(ofi===null?'thiếu':ofi.toFixed(1)+'% cùng chiều')+' · Taker 30s '+(taker===null?'mẫu thiếu':taker.toFixed(1)+'% cùng chiều'));
  const contrary=d===1?b.sweep==='HIGH'||b.breakout==='DOWN':b.sweep==='LOW'||b.breakout==='UP';
  if(contrary){notes.push('Cảnh báo cấu trúc/quét thanh khoản ngược chiều.');}
  if(b.regime==='VOLATILE'){notes.push('Biến động cao; không tự đổi điểm giá.');return result;}
  if(contrary||score<40||mtf!==null&&mtf<40||ofi!==null&&ofi<-35||taker!==null&&taker<-35){notes.push('Có mâu thuẫn; chờ xác nhận, không tự đảo chiều.');return result;}
  if(result.score<60||mtf===null){notes.push('Hội tụ chưa đủ, không dùng điểm thay cho xác suất thắng.');return result;}
  if(distance>3&&stopAtr<.35){notes.push('Entry xa đồng thời SL hẹp; cần phản ứng tại vùng, chưa xác nhận.');return result;}
  const anchors=d===1?[b.support,b.avwapLow]:[b.resistance,b.avwapHigh];
  const candidates=anchors.filter(positive).filter(e=>d*(p.entry-e)>.1*b.atr&&d*(e-p.sl)>.35*b.atr&&d*(p.price-e)>=0&&Math.abs(p.entry-e)<=b.atr);
  const next=candidates.map(e=>({e,r:rr(e,p.sl,p.targets[0])})).filter(x=>x.r>=1.5&&x.r>(originalRR??0)+.15).sort((a,b)=>b.r-a.r)[0];
  if(next){result.status='ADJUST';result.revised={entry:next.e,sl:p.sl,targets:p.targets.slice(),rr:next.r};notes.push('Entry chờ tại hỗ trợ/kháng cự hoặc AVWAP; giữ SL/TP gốc, RR ròng cải thiện.');return result;}
  if(!(originalRR>=1.5)){result.status='REJECT';notes.push('RR ròng TP1 dưới 1.5; không có Entry thay thế đạt điều kiện.');return result;}
  result.status='KEEP';result.revised={entry:p.entry,sl:p.sl,targets:p.targets.slice(),rr:originalRR};notes.push('Giữ giá gốc, chưa có căn cứ điều chỉnh tốt hơn.');return result;
 }
 // Stable economic identity, independent of producer ID, live price, score and timestamp.
 function levels(p){return [p?.entry,p?.sl,...(p?.targets||[])].map(x=>positive(x)?Number(x.toPrecision(7)):null);}
 function signature(r){const p=r.original;return JSON.stringify(['BRAIN2',p.source,p.sym,p.tf,p.side,r.status,levels(p),r.revised?levels(r.revised):null,...(r.independentKeys?[r.independentKeys]:[])]);}
 function near(a,b){if(!a||!b||a.length!==b.length)return false;const e=a[0],risk=Math.abs(e-a[1]);if(!positive(e)||!positive(risk))return false;const tol=Math.min(e*.0001,risk*.05);return a.every((v,i)=>positive(v)&&positive(b[i])&&Math.abs(v-b[i])<=tol);}
 function equivalent(r,old){return !!old&&old.status===r.status&&JSON.stringify(old.independentKeys||null)===JSON.stringify(r.independentKeys||null)&&near(levels(r.original),old.goc)&&(!r.revised&&!old.ai||!!r.revised&&near(levels(r.revised),old.ai));}
 function stamp(r,now){return {status:r.status,goc:levels(r.original),ai:r.revised?levels(r.revised):null,independentKeys:r.independentKeys||null,at:now};}
 return {normalize,evaluate,tfms,levels,signature,equivalent,stamp};
}
// Source gates are applied before evaluation, not merely before Telegram.
export function brainSourceQueueR142(initial){
 const ids=Array.from({length:10},(_,i)=>'BOT'+String(i+1).padStart(2,'0')),on=new Set(ids.filter(x=>initial.includes(x))),pending=new Map(ids.map(x=>[x,new Map()])),epoch=new Map(ids.map(x=>[x,0]));
 let cursor=0,done=0,dropped=0;
 function allowed(id){return on.has(id);}
 function set(id,value){if(!ids.includes(id)||allowed(id)===!!value)return false;value?on.add(id):on.delete(id);epoch.set(id,epoch.get(id)+1);dropped+=pending.get(id).size;pending.get(id).clear();return true;}
 function put(id,lane,item){if(!allowed(id))return false;const q=pending.get(id);if(q.has(lane)){q.set(lane,item);return true;}if(q.size>=24){q.delete(q.keys().next().value);dropped++;}q.set(lane,item);return true;}
 function take(now){for(let i=0;i<ids.length;i++){const id=ids[cursor++%ids.length],q=pending.get(id);while(allowed(id)&&q.size){const [k,v]=q.entries().next().value;q.delete(k);if(now-v.now>30000){dropped++;continue;}return v;}}return null;}
 return {ids,allowed,set,put,take,version:id=>epoch.get(id),selected:()=>ids.filter(allowed),mark:()=>{done++},stats:()=>({pending:[...pending.values()].reduce((n,q)=>n+q.size,0),done,dropped})};
}
export function decisionBrowser(make,makeGate,makeQuality){
 const E=make(),Q=makeQuality(),rows=new Map(),recent=new Map(),queue=new Map(),sent=new Set(),sentLanes=new Map(),inflight=new Set(),diag=new Map(),pairRecent=new Map(),approaches=new Map();let panel=null,key='',enabled=false,busy=false,lastSend=0,status='Telegram riêng TẮT',timer=0;
 const keyName='vietBrainRelayR141',cfgName='vietBrainConfigR141',sentName='vietBrainSentR141',laneName='vietBrainSentLanesR1472';
 let sources=['BOT01','BOT02','BOT03','BOT04','BOT05','BOT06','BOT07','BOT08','BOT09'],frames=Object.keys(E.tfms),dirs=['LONG','SHORT'],remember=true;
 try{key=localStorage.getItem(keyName)||'';const c=JSON.parse(localStorage.getItem(cfgName)||'{}');if(Array.isArray(c.sources))sources=c.sources;if(c.remember===false){remember=false;key='';}if(Array.isArray(c.frames))frames=c.frames;if(Array.isArray(c.dirs))dirs=c.dirs;for(const x of JSON.parse(localStorage.getItem(sentName)||'[]'))if(typeof x==='string')sent.add(x);}catch{}
 try{for(const [k,v] of JSON.parse(localStorage.getItem(laneName)||'[]'))if(v&&Date.now()-v.at<86400000)sentLanes.set(k,v)}catch{}
 const gate=makeGate(sources),buttons=new Map(),centralButtons=new Map(),knownHosts=new Map();
 function count(source,k){const d=diag.get(source)||{received:0,duplicate:0,reviewed:0,sent:0,error:0};d[k]++;diag.set(source,d);}
 const save=()=>{try{if(remember)localStorage.setItem(keyName,key);else localStorage.removeItem(keyName);localStorage.setItem(cfgName,JSON.stringify({sources:gate.selected(),frames,dirs,remember}));localStorage.setItem(sentName,JSON.stringify([...sent].slice(-600)));localStorage.setItem(laneName,JSON.stringify([...sentLanes].slice(-300)));}catch{}};
 const labels={KEEP:'GIỮ NGUYÊN',ADJUST:'ĐIỀU CHỈNH ENTRY',WAIT:'CHỜ XÁC NHẬN',REJECT:'LOẠI BỎ'};
 const fmt=x=>Number.isFinite(x)?Number(x.toPrecision(8)).toString():'—';
 function detailText(r){if(r.session)return sessionText(r);const p=r.original,n=r.revised;return ['VIET SUPER BRAIN R151 · PHẢN BIỆN',p.sym+' · '+p.tf.toUpperCase()+' · '+p.source+' · '+(p.side===1?'LONG':'SHORT'),'KẾT LUẬN: '+labels[r.status]+' · Hội tụ '+(r.score??'—')+'/100','GỐC: Entry '+fmt(p.entry)+' | SL '+fmt(p.sl)+' | TP '+p.targets.map(fmt).join(' / '),'RR gốc ròng: '+(Number.isFinite(r.originalRR)?r.originalRR.toFixed(2):'—'),n?'BẢN RIÊNG: Entry '+fmt(n.entry)+' | SL '+fmt(n.sl)+' | TP '+n.targets.map(fmt).join(' / ')+' | RR '+(Number.isFinite(n.rr)?n.rr.toFixed(2):'—'):'BẢN RIÊNG: Chưa có kế hoạch hợp lệ.',...r.notes,'Thống kê Gốc/AI: '+(r.study?.orig?.n??0)+'/'+(r.study?.ai?.n??0)+' mẫu rõ.','Không ghi đè bot gốc · chi phí giả định 0,14% khứ hồi (phí 0,10% + trượt giá 0,04%), chưa gồm funding.'].join('\n');}
 function shortText(r){if(r.session)return sessionText(r);
  const p=r.original,n=r.revised,q=n||p,rr=n?.rr??r.originalRR,pred=n?r.study?.ai:r.study?.orig,regime={RANGE:'Đi ngang',TREND_UP:'Xu hướng tăng',TREND_DOWN:'Xu hướng giảm',VOLATILE:'Biến động mạnh'}[r.regime]||'Chưa rõ';
  const percent=(v)=>Number.isFinite(v)&&p.side&&q.entry>0?(100*p.side*(v/q.entry-1)).toFixed(2)+'%':'—';
  const prob=Number.isFinite(pred?.win)?'Thắng '+pred.win+'% / Thua '+pred.loss+'% · '+pred.n+' mẫu · KTC95% '+pred.lo+'–'+pred.hi+'%':'Xác suất: thiếu mẫu '+(pred?.n??0)+'/50';
  const why=r.notes.find(x=>/^(Thiếu|Giá live|Cảnh báo|Có mâu thuẫn|Biến động cao|Hội tụ|Entry xa đồng thời|RR ròng|Entry chờ tại|Giữ giá gốc|CVD Spot và Futures|Hai sàn cùng lệch)/.test(x));
  const trigger=r.status==='REJECT'?'Không dùng kịch bản.':r.status==='WAIT'?'Chờ phản ứng tại Entry.':'Chờ Entry; chưa khớp.';
  const fp=v=>Number.isFinite(v)?Number(v.toPrecision(7)).toString():'—';
  return ['VIET SUPER BRAIN R151 · PHẢN BIỆN',p.sym+' · '+p.tf.toUpperCase()+' · '+p.source+' · '+(p.side===1?'🟢 LONG':'🔴 SHORT'),'KẾT LUẬN: '+labels[r.status],'LIVE '+fp(p.price)+' · '+regime+' · Hội tụ '+(r.score??'—')+'/100',...(r.status==='ADJUST'?['Entry gốc '+fp(p.entry)]:[]),'🟡 ENTRY: '+fp(q.entry),...q.targets.map((t,i)=>'🟢 TP'+(i+1)+': '+fp(t)+' ('+percent(t)+')'),'🔴 SL: '+fp(q.sl)+' ('+percent(q.sl)+') · RR ròng 1:'+(Number.isFinite(rr)?rr.toFixed(2):'—'),(n&&r.status==='ADJUST'?'AI: ':'Gốc: ')+prob,...(r.chartBrief?[r.chartBrief]:[]),...(r.footprintBrief?[r.footprintBrief]:[]),...(r.consensusBrief?[r.consensusBrief]:[]),...(why?[why]:[]),(p.approach?'Gần Entry · tái kiểm tra. ':p.source==='BOT08'?'Nguồn: BOT08 (kế thừa BOT07). ':'')+trigger+' · Paper 0,14%.'].join('\n');
 }
 function setSource(source,on){
  if(!gate.set(source,on))return;sources=gate.selected();
  for(const [k,z] of queue)if(z.r.original.source===source)queue.delete(k);
  for(const k of recent.keys())if(k.startsWith(source+'|'))recent.delete(k);
  for(const [k,r] of rows)if(r.original.source===source)rows.delete(k);
  save();syncButtons();paint();
 }
 function ingest(source,sym,p,price,now=Date.now()){
  try{if(!gate.allowed(source))return;const a=E.normalize(source,sym,p,price,now);if(!a)return;const lane=[source,sym,a.tf,a.side].join('|'),id=JSON.stringify(E.levels(a)),old=recent.get(lane),pair=Q.pairKey(a),other=pair&&pairRecent.get(pair);if(other&&other.source!==source&&gate.allowed(other.source)&&now-other.at<90000){count(source,'duplicate');return;}if(pair){pairRecent.set(pair,{source,at:now});if(pairRecent.size>300)pairRecent.delete(pairRecent.keys().next().value);}if(approaches.get(lane)?.id!==id)approaches.delete(lane);if(old&&old.id===id&&now-old.at<30000){count(source,'duplicate');return;}recent.set(lane,{id,at:now});count(source,'received');if(recent.size>500)recent.delete(recent.keys().next().value);gate.put(source,lane,a);}catch{}
 }
 function chartLine(c,tf){if(!c)return 'Biểu đồ '+tf.toUpperCase()+': chưa đủ nến xác minh';const trend={UP:'HH/HL',DOWN:'LH/LL',MIXED:'hỗn hợp',UNKNOWN:'chưa rõ'}[c.trend];return 'Biểu đồ '+tf.toUpperCase()+': '+trend+(c.event?' · '+c.event.type+' '+(c.event.dir>0?'↑':'↓')+' '+fmt(c.event.level):'')+' · HT '+fmt(c.swingL)+' / KC '+fmt(c.swingH)+(c.wick?' · râu '+(c.wick==='LOW'?'dưới':'trên'):'');}
 function sessionText(r){const p=r.original;return ['VIET SUPER BRAIN R151 · PHẢN BIỆN',p.sym+' · BOT09 · BIẾN ĐỘNG PHIÊN','Biến động '+p.move.toFixed(2)+'% · LIVE '+fmt(p.price)+' · mở '+fmt(p.open.price),r.chartBrief,'KẾT LUẬN: '+r.conclusion,'Không có Entry/TP/SL gốc · chưa đánh giá xác suất. Không suy đoán nguyên nhân tin tức.'].join('\n');}
 function ingestSession(x,tf){
  if(!gate.allowed('BOT09')||!x||!/^[A-Z0-9_]{2,30}USDT$/.test(x.sym)||!E.tfms[tf]||![5,10,15,20,30,50].includes(x.th)||!Number.isFinite(x.move)||Math.abs(x.move)+1e-9<x.th||!Number.isFinite(x.price)||x.price<=0||!Number.isFinite(x.open?.price)||x.open.price<=0||!Number.isFinite(x.at)||Date.now()-x.at>120000)return;
  const id=['SESSION',x.sym,x.open.day,x.th,x.dir].join('|'),now=Date.now(),lane='BOT09|'+id;if(sent.has(lane)||queue.has(lane)||now-(recent.get(lane)||0)<30000)return;
  recent.set(lane,now);if(recent.size>500)recent.delete(recent.keys().next().value);
  gate.put('BOT09',lane,{...x,source:'BOT09',tf,id,now,session:true});
 }
 function evaluateSession(a,now){
  const lane='BOT09|'+a.id,b=window.vietSuperBrainR138?.snapshot(a.sym,a.tf,now),c=b?.chart;
  if(!c&&now-a.now<12000&&window.vietChartR147?.ensure(a.sym,a.tf,now)){gate.put('BOT09',lane,a);return;}
  const r={session:true,original:a,status:'WAIT',chartBrief:chartLine(c,a.tf),conclusion:!c?'Thiếu biểu đồ mới; chỉ ghi nhận biến động':c.event?'Có phá cấu trúc theo nến đóng; chờ kiểm tra retest và dòng tiền':c.wick?'Có phản ứng râu nến; chưa xác nhận đảo chiều':'Theo dõi vùng swing, chưa đủ căn cứ xác nhận hướng giao dịch'};
  gate.mark();rows.delete(lane);rows.set(lane,r);if(rows.size>180)rows.delete(rows.keys().next().value);
  if(enabled&&frames.includes(a.tf)&&!sent.has(lane)&&!queue.has(lane)&&queue.size<80)queue.set(lane,{sig:lane,r,at:now,version:gate.version('BOT09')});
 }
 const lifeOK=(a,now)=>a.source!=='BOT07'||!!window.vietBot07LifeR1512?.(a.sym,a.tf,a.side,a.id,now);
 function evaluateOne(a,now){
  try{const {source,sym}=a;if(!gate.allowed(source)||!lifeOK(a,now))return;if(a.session){evaluateSession(a,now);return;}const lane=[source,sym,a.tf,a.side].join('|');
   const b=window.vietSuperBrainR138?.snapshot(sym,a.tf,now),flow=window.vietOrderFlowR139?.snapshot(sym,now);try{window.vietLiveFootprintR150?.watch(sym,'BRAIN',600000)}catch{}
   const market=window.vietMarketR143,m=market?.ensure(sym,now),fut=window.vietSuperBrainR138?.snapshot(sym,'5m',now)?.futuresCvd;
   if(now-a.now<22000&&(window.vietChartR147?.prepare(sym,a.tf,now,a.price)||(!m&&market?.pending(sym)))){gate.put(source,lane,a);return;}
   const r=E.evaluate(a,b,flow),p=b?.profile,c=b?.chart;
   // Shadow evidence only: no change to decision, score, original signal or trade.
   const tape=flow?.flow,foot=tape?.footprint;
   r.footprintBrief=foot&&tape.complete&&now-tape.last<=8000&&now>=tape.last?'FP30s · Δ '+tape.delta.toFixed(1)+'% · POC '+fmt(foot.poc)+' · Stack M/B '+foot.buyStack+'/'+foot.sellStack+(tape.absorption?' · nghi '+(tape.absorption==='BUY_ABSORPTION_CANDIDATE'?'hấp thụ bán':'hấp thụ mua'):'')+' · quan sát':(tape&&now>=tape.last&&now-tape.last<=8000?'FP30s · '+tape.count+' mẫu / '+((tape.spanMs||0)/1000).toFixed(1)+'s · '+(tape.truncated?'giới hạn mẫu':'thiếu thời lượng')+' · không kết luận':'FP30s · chưa có mẫu mới');
   const liveFP=window.vietLiveFootprintR150?.snapshot(sym,now),lf=liveFP?.['30s'];if(liveFP){r.footprintBrief='FP LIVE · '+window.vietLiveFootprintBriefR150(liveFP)+(lf?.complete?' · POC '+fmt(lf.footprint.poc)+' · Stack M/B '+lf.footprint.buyStack+'/'+lf.footprint.sellStack+(lf.absorption?' · nghi hấp thụ '+(lf.absorption==='BUY_ABSORPTION_CANDIDATE'?'bán':'mua'):'')+(lf.divergence?' · giá/Delta trái chiều':''):'');}if(liveFP){const q=Q.multi(liveFP,now);r.footprintBrief+=' · '+q.text;}r.notes.push(r.footprintBrief);
   try{const consensus=window.vietConsensusR149?.observe(a,lf?.complete?{...flow,flow:lf}:flow,now,!a.approach);r.independentKeys=consensus?.planKeys?.some(Boolean)?consensus.planKeys:null;r.consensusBrief=consensus?.brief||'AI/PB: '+(window.vietConsensusR149?.health(sym,a.tf,a.price,now)||'chưa đồng bộ');r.notes.push(r.consensusBrief);}catch{r.consensusBrief='R151 · chưa phân tích được';}
   r.chartBrief=chartLine(c,a.tf);r.notes.push(r.chartBrief);
   if(c){r.notes.push('Trendline hai swing (ước lượng): dưới '+fmt(c.lowerLine?.p)+' / trên '+fmt(c.upperLine?.p)+' · Vol nến đóng '+(Number.isFinite(c.volume)?c.volume.toFixed(2)+'x':'—'));if(c.fvg.length)r.notes.push('FVG chưa lấp hết: '+c.fvg.map(z=>(z.dir>0?'tăng ':'giảm ')+fmt(z.low)+'–'+fmt(z.high)).join(' / '));
    if(c.event&&c.event.dir!==a.side){r.notes.push('Cảnh báo biểu đồ: phá swing ngược chiều kịch bản.');if(r.status==='KEEP'||r.status==='ADJUST'){r.status='WAIT';r.revised=null;}}
   }
   const fp=Number.isFinite(fut?.pct)&&now-fut.at<=600000?fut:null,spot=m?.spot,oi=m?.oi,fund=m?.funding;
   const pct=x=>Number.isFinite(x)?x.toFixed(2)+'%':'—';
   r.notes.push('OI 60m '+pct(oi?.pct)+' · Funding '+pct(fund?.pct)+' · Basis '+pct(fund?.basis));
   r.notes.push('CVD 60m Spot '+pct(spot?.pct)+' / Futures '+pct(fp?.pct)+(spot&&fp&&spot.at===fp.at?' · cùng kỳ':' · chưa đủ cặp cùng kỳ'));
   if(p)r.notes.push('VPVR ước lượng '+p.bars+' nến đóng: POC '+fmt(p.poc)+' · VAH '+fmt(p.vah)+' · VAL '+fmt(p.val));
   if(!m)r.notes.push('Nguồn mở rộng chưa có mẫu / đang giới hạn API; dùng dữ liệu hiện có.');
   if(['BTCUSDT','ETHUSDT'].includes(sym)){
    const by=m?.bybit,ok=m?.okx,usd=x=>Number.isFinite(x)?(x/1e6).toFixed(2)+'M USD':'—',bp=by?.last,op=ok?.ticker?.last;
    r.notes.push('Bybit: OI '+usd(by?.oiUsd)+' · Funding '+pct(by?.funding)+' · Last '+fmt(bp));
    r.notes.push('OKX: OI '+usd(ok?.oi?.usd)+' · Funding '+pct(ok?.funding?.pct)+' · Last '+fmt(op));
    const diff=x=>Number.isFinite(x)&&a.price>0?100*(x/a.price-1):null,bd=diff(bp),od=diff(op);
    if(Number.isFinite(bd)||Number.isFinite(od))r.notes.push('Lệch Last so Binance lúc ghi nhận: Bybit '+pct(bd)+' / OKX '+pct(od)+' (khác thời điểm, không phải arbitrage).');
    if(Number.isFinite(bd)&&Number.isFinite(od)&&Math.abs(bd)>.5&&Math.abs(od)>.5&&Math.sign(bd)===Math.sign(od)){r.notes.push('Hai sàn cùng lệch giá >0.5%; cần kiểm tra đồng bộ nguồn.');if(r.status==='KEEP'||r.status==='ADJUST'){r.status='WAIT';r.revised=null;}}
   }else r.notes.push('Liên sàn R144: chưa ánh xạ hợp đồng ngoài BTC/ETH, không thay bằng tài sản khác.');
   const other=sym==='BTCUSDT'?'ETHUSDT':'BTCUSDT',ret=window.vietSuperBrainR138?.snapshot(sym,'5m',now)?.returns,refRet=window.vietSuperBrainR138?.snapshot(other,'5m',now)?.returns,cor=market?.correlation(ret,refRet);
   if(cor)r.notes.push('Tương quan lợi suất 5m với '+other+': '+cor.r.toFixed(2)+' ('+cor.n+' cặp nến đóng); không suy ra quan hệ nhân quả.');
   const divergence=spot&&fp&&spot.at===fp.at&&a.side*spot.pct<-15&&a.side*fp.pct>15;
   if(divergence){r.notes.push('CVD Spot và Futures trái chiều rõ; không xác nhận kịch bản ngay.');if(r.status==='KEEP'||r.status==='ADJUST'){r.status='WAIT';r.revised=null;}}
   if(oi&&Math.abs(oi.pct)>=3)r.notes.push('OI biến động mạnh; không suy ra riêng chiều Long/Short từ OI.');
   if(fund&&Math.abs(fund.pct)>=.05)r.notes.push('Funding tuyệt đối cao; kiểm tra rủi ro vị thế đông, không dùng riêng để đảo chiều.');
   r.regime=b?.regime;r.study=a.approach?rows.get(lane)?.study:window.vietOutcomeR145?.observe(a,r,b,now);if(a.approach)r.notes.push('Tái kiểm tra gần Entry · không xác nhận khớp.');else if(b?.atr>0&&a.entry>0&&a.sl>0&&a.targets.length&&r.status!=='REJECT'&&Math.abs(a.price-a.entry)>.5*b.atr){const id=JSON.stringify(E.levels(a)),old=approaches.get(lane);if(!old||old.id!==id){approaches.set(lane,{id,p:{...a,ttl:Math.min(E.tfms[a.tf]||900000,900000)},atr:b.atr,done:false});if(approaches.size>80)approaches.delete(approaches.keys().next().value);}}gate.mark();rows.delete(lane);rows.set(lane,r);if(rows.size>180)rows.delete(rows.keys().next().value);
   // Only one send per original identity + conclusion; new price observations do not mint new IDs.
   const sig=E.signature(r),last=sentLanes.get(lane);count(source,'reviewed');
   const same=last&&now-last.at<86400000&&E.equivalent(r,last);const pendingSame=[...queue.values()].some(z=>z.lane===lane&&E.equivalent(r,E.stamp(z.r,now)));
   if(enabled&&sources.includes(source)&&frames.includes(a.tf)&&dirs.includes(a.side===1?'LONG':'SHORT')&&a.entry!==null&&a.sl!==null&&a.targets.length&&!sent.has(sig)&&!queue.has(sig)&&!inflight.has(sig)&&!same&&!pendingSame){
    if(queue.size<80){for(const [k,z] of queue)if(z.lane===lane)queue.delete(k);queue.set(sig,{sig,r,lane,at:now,version:gate.version(source)});}
   }else if(same||pendingSame||sent.has(sig)||inflight.has(sig))count(source,'duplicate');
  }catch{}
 }
 function batch(source,sym,plans,price,now){if(!gate.allowed(source))return;for(const p of (Array.isArray(plans)?plans:[]).slice(0,32))ingest(source,sym,p,price,now);}
 function deferBatch(source,sym,plans,price,now){if(!gate.allowed(source)||!Array.isArray(plans)||!plans.length)return;const copy=plans.slice(0,32).map(p=>({tf:p.tf,side:p.side,entry:p.entry,sl:p.sl,tp1:p.tp1,tp2:p.tp2,tp3:p.tp3,targets:Array.isArray(p.targets)?p.targets.slice(0,3):undefined,lifeR18:p.lifeR18,id:p.id}));setTimeout(()=>batch(source,sym,copy,price,now),0);}
 function drain(){const now=Date.now();for(const [lane,z] of approaches){const p=z.p;if(now-p.now>p.ttl||!gate.allowed(p.source)||!lifeOK(p,now)){approaches.delete(lane);continue;}if(z.done)continue;const f=window.vietLiveFootprintR150?.snapshot(p.sym,now)?.['30s'];if(!f||!Number.isFinite(f.price))continue;if(p.side*(f.price-p.sl)<=0||p.side*(p.targets[0]-f.price)<=0){approaches.delete(lane);continue;}if(Q.approach(p,f.price,z.atr,now)){z.done=true;gate.put(p.source,lane,{...p,price:f.price,now,approach:true});break;}}const n=Math.min(3,gate.stats().pending);for(let i=0;i<n;i++){const a=gate.take(now);if(!a)break;evaluateOne(a,now);}}
 async function request(path,data={}){const res=await fetch('/relaybrain/'+path,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','X-Relay-Key':key},body:JSON.stringify(data),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(16000)});const x=await res.json();if(!res.ok||!x.ok){const e=Error(x.error||'HTTP '+res.status);e.http=res.status;throw e;}return x;}
 async function flush(){if(!enabled||busy||!queue.size||Date.now()-lastSend<2000)return;const [sig,z]=queue.entries().next().value;queue.delete(sig);if(Date.now()-z.at>120000||!lifeOK(z.r.original,Date.now())||!gate.allowed(z.r.original.source)||gate.version(z.r.original.source)!==z.version)return;busy=true;inflight.add(sig);lastSend=Date.now();
  try{const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(sig))),x=>x.toString(16).padStart(2,'0')).join('');if(!enabled||!lifeOK(z.r.original,Date.now())||!gate.allowed(z.r.original.source)||gate.version(z.r.original.source)!==z.version)return;const ack=await request('alert',{id:'brain:'+hash,text:shortText(z.r)});if(z.lane){sentLanes.delete(z.lane);sentLanes.set(z.lane,E.stamp(z.r,Date.now()));if(sentLanes.size>300)sentLanes.delete(sentLanes.keys().next().value);}count(z.r.original.source,ack.duplicate?'duplicate':'sent');sent.add(sig);if(sent.size>600)sent.delete(sent.values().next().value);save();status='Đã gửi Telegram riêng';}
  catch(e){status='Gửi lỗi / chưa rõ: '+e.message;count(z.r.original.source,'error');if(e.http===429&&Date.now()-z.at<60000&&(z.attempt||0)<2&&gate.allowed(z.r.original.source)){queue.set(sig,{...z,attempt:(z.attempt||0)+1});lastSend=Date.now()+10000;}else if(![400,401,403,404,405,413,415,429].includes(e.http)){sent.add(sig);if(z.lane)sentLanes.set(z.lane,E.stamp(z.r,Date.now()));if(sent.size>600)sent.delete(sent.values().next().value);save();}}finally{inflight.delete(sig);busy=false;}
 }
 function paint(){if(!panel?.open||document.hidden)return;const now=Date.now(),r=[...rows.values()].reverse().filter(x=>now-x.original.now<120000).slice(0,12);const stat=panel.querySelector('[data-state]'),out=panel.querySelector('pre');const st=gate.stats(),s=(enabled?'BẬT':'TẮT')+' · '+status+' · nguồn '+gate.selected().length+'/9 · chờ phân tích '+st.pending+' · đã phân tích '+st.done+' · bỏ/hết hạn '+st.dropped+' · chờ Telegram '+queue.size+(busy?' · đang gửi 1':'')+' · API Worker '+(window.vietChartR147?.stats().requests??0)+' · lỗi '+(window.vietChartR147?.stats().errors??0)+' · '+(window.vietChartR147?.stats().state||'chưa nạp');if(stat.textContent!==s)stat.textContent=s;const study=window.vietOutcomeR145?.stats(),cc=study?.count||{},label='NHẬT KÝ MÔ PHỎNG · '+(study?.storage?'lưu trên thiết bị':'chưa lưu được')+' · đang theo dõi '+(study?.active??0)+' · Gốc TP1/SL '+(cc.GOC_WIN||0)+'/'+(cc.GOC_LOSS||0)+' · AI TP1/SL '+(cc.AI_WIN||0)+'/'+(cc.AI_LOSS||0)+' · tổng '+(study?.total??0);const sl=panel.querySelector('[data-study]');if(sl&&sl.textContent!==label)sl.textContent=label;const audit=gate.ids.map(id=>{const d=diag.get(id)||{};return id+' · nhận '+(d.received||0)+' / phân tích '+(d.reviewed||0)+' / trùng '+(d.duplicate||0)+' / gửi '+(d.sent||0)+' / lỗi '+(d.error||0)}).join('\n');const t=audit+'\n────────────\n'+(r.length?r.map(detailText).join('\n\n────────────\n\n'):'Chờ các bot tạo kịch bản Long/Short. Không cần bật Telegram gốc.');if(out.textContent!==t)out.textContent=t;}
 function mount(){const host=document.getElementById('vietBrainDockR140')?.querySelector('[data-brain-panels]')||document.getElementById('vr1')||document.body;if(!host)return;if(panel){if(panel.parentNode!==host)host.append(panel);return;}
  panel=document.createElement('details');panel.id='vietDecisionR141';panel.innerHTML='<summary>SUPER BRAIN R147.2 · CHỐNG TRÙNG</summary><small>Chỉ nhận bản sao kịch bản. Worker tự lấy nến, sổ lệnh, dòng tiền và đa nguồn; không dùng tài nguyên BOT07.</small><div><input data-key type="password" autocomplete="off" maxlength="64" placeholder="Relay Key SUPER BRAIN (64 hex)"><button type="button" data-save>LƯU KEY</button><label><input type="checkbox" data-remember> GHI NHỚ KEY</label></div><div><button type="button" data-on>BẬT TELEGRAM</button><button type="button" data-off>TẮT</button><button type="button" data-test>GỬI THỬ</button></div><div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:3px" data-r142-direct></div><details><summary>Chọn nguồn / khung / chiều phản biện</summary><div data-filters></div></details><small data-state role="status"></small><small data-study role="status"></small><pre style="white-space:pre-wrap;overflow-wrap:anywhere;max-height:360px;overflow:auto;font-size:11px"></pre>';
  const q=s=>panel.querySelector(s);q('[data-key]').value=key;q('[data-remember]').checked=remember;q('[data-remember]').onchange=()=>{remember=q('[data-remember]').checked;save();};q('[data-key]').style.maxWidth='100%';q('[data-save]').onclick=()=>{const v=q('[data-key]').value.trim().toLowerCase();if(!/^[a-f0-9]{64}$/.test(v)){status='Key cần 64 ký tự hex';paint();return;}if(v!==key){enabled=false;queue.clear();}key=v;save();status='Đã lưu Key';paint();void autoBrain146();};
  let rev146=0;async function autoBrain146(){const rev=++rev146,k=key;if(!/^[a-f0-9]{64}$/.test(k))return;try{await request('status');if(rev===rev146&&key===k){enabled=true;status='Đã tự xác thực';}}catch(e){if(rev===rev146){enabled=false;status=e.message;}}paint();}
 q('[data-on]').onclick=autoBrain146;q('[data-off]').onclick=()=>{rev146++;enabled=false;queue.clear();status='Đã tắt trong phiên';paint();};if(key)setTimeout(()=>{if(!rev146)void autoBrain146()},1800);q('[data-test]').onclick=async()=>{try{await request('test');status='Đã gửi tin thử';}catch(e){status=e.message;}paint();};
  for(const [items,get,set] of [[gate.ids,()=>gate.selected(),x=>{for(const id of gate.ids)setSource(id,x.includes(id));}],[Object.keys(E.tfms),()=>frames,x=>frames=x],[['LONG','SHORT'],()=>dirs,x=>dirs=x]]){const div=document.createElement('div');for(const id of items){const label=document.createElement('label'),cb=document.createElement('input');cb.type='checkbox';cb.checked=get().includes(id);if(gate.ids.includes(id))cb.dataset.brainSourceFilter=id;cb.onchange=()=>{if(gate.ids.includes(id))setSource(id,cb.checked);else{set(cb.checked?[...new Set([...get(),id])]:get().filter(x=>x!==id));queue.clear();save();}};label.append(cb,document.createTextNode(id+' '));label.style.display='inline-block';label.style.margin='3px';div.append(label);}q('[data-filters]').append(div);}
  panel.style.cssText='padding:6px;border:1px solid #4fb6a1;border-radius:6px;min-width:0';host.append(panel);panel.addEventListener('toggle',paint);
 }
 function syncButtons(){
  for(const [id,b] of [...buttons,...centralButtons]){const on=gate.allowed(id),label=(b.dataset.central?'BOT '+id.slice(-2)+' · ':'SUPER BRAIN: ')+(on?'BẬT':'TẮT');if(b.textContent!==label)b.textContent=label;b.dataset.on=on?'1':'0';b.setAttribute('aria-pressed',String(on));}
  for(const cb of panel?.querySelectorAll('[data-brain-source-filter]')||[]){const on=gate.allowed(cb.dataset.brainSourceFilter);if(cb.checked!==on)cb.checked=on;}
 }
 function mountSwitches(){
  for(const id of gate.ids){
   const n=id.slice(-2),known=knownHosts.get(id),host=known?.isConnected?known:n==='08'?document.getElementById('autoTradeR1'):n==='09'?document.getElementById('vrBot09TradFi52')?.querySelector('.b09controls'):n==='07'?document.getElementById('bot07LaunchDock'):document.querySelector('.vr267botCell[data-bot-r46="'+n+'"]')||document.querySelector('.vr249bot[data-r46number="'+n+'"]')?.closest('.vr267botCell');
   if(!host)continue;let b=buttons.get(id);
   if(!b){b=document.createElement('button');b.type='button';b.className='vietBrainSourceR142';b.dataset.source=id;b.onclick=ev=>{ev.stopPropagation();setSource(id,!gate.allowed(id));};buttons.set(id,b);}
   if(b.parentNode!==host){const h=n==='08'?host.querySelector('h3'):n==='07'?host.querySelector('strong'):n==='09'?host.querySelector('[data-run]'):host.querySelector('.vr276status')||host.querySelector('.vr249bot');if(h?.parentNode===host)h.after(b);else host.prepend(b);}
  }const c=panel?.querySelector('[data-r142-direct]');if(c)for(const id of gate.ids){if(centralButtons.has(id))continue;const b=document.createElement('button');b.type='button';b.className='vietBrainSourceR142';b.dataset.central='1';b.onclick=()=>setSource(id,!gate.allowed(id));centralButtons.set(id,b);c.append(b);}syncButtons();
 }
 window.vietDecisionR141=Object.freeze({ingest,batch,deferBatch,ingestSession,setSource,sourceEnabled:gate.allowed,stats:()=>({...gate.stats(),sources:Object.fromEntries(diag)}),attachSource(id,host){if(gate.ids.includes(id)&&host)knownHosts.set(id,host);}});
 function init(){mount();mountSwitches();timer=setInterval(()=>{mount();mountSwitches();drain();paint();void flush()},1500);}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
}
export function decisionSelfTest(){
 const E=decisionEngine(),now=1000,p=E.normalize('BOT07','BTCUSDT',{side:1,tf:'1h',entry:100,sl:98,tp1:104},100,now);
 const b={price:100,atr:2,longScore:80,mtf:75,mtfCount:2,support:99,avwapLow:99,regime:'TREND_UP'};
 const a=E.evaluate(p,b,null);if(a.status!=='ADJUST'||a.revised.entry!==99||p.entry!==100)throw Error('R141 adjustment');
 if(E.evaluate(p,null,null).status!=='WAIT'||E.evaluate(p,{...b,sweep:'HIGH'},null).status!=='WAIT'||E.evaluate({...p,price:105},b,null).status!=='REJECT')throw Error('R141 safety');
 const x=E.normalize('BOT07','XAUUSDT',{side:1,tf:'5m',entry:3694.5811,sl:3693.0061,tp1:3712.57},3712.47,now),z=E.evaluate(x,{price:3712.47,atr:3.15,longScore:80,mtf:80,regime:'RANGE'},null);if(Math.abs(z.originalRR-1.90)>.02||z.status!=='KEEP'&&z.status!=='WAIT')throw Error('R144 BOT07 RR fixture');
 const g=brainSourceQueueR142(['BOT01','BOT07']);if(g.put('BOT02','x',{now})||!g.put('BOT01','a',{now})||!g.put('BOT07','b',{now}))throw Error('R142 source gate');g.set('BOT01',false);if(g.stats().pending!==1||g.take(now)?.now!==now||g.take(now)!==null)throw Error('R142 purge');g.set('BOT01',true);for(let i=0;i<30;i++)g.put('BOT01',String(i),{now});if(g.stats().pending!==24||g.stats().dropped!==7)throw Error('R142 queue cap');
  const r1={original:p,status:'WAIT',revised:null},r2={original:{...p,id:'other',price:102,now:2000},status:'WAIT',revised:null};
 if(E.signature(r1)!==E.signature(r2)||!E.equivalent(r2,E.stamp(r1,now)))throw Error('R147.2 stable ID');
 if(E.signature(r1)===E.signature({...r2,status:'KEEP'})||E.equivalent({...r2,status:'KEEP'},E.stamp(r1,now)))throw Error('R147.2 status change');
 if(E.equivalent({...r2,original:{...p,entry:100.2}},E.stamp(r1,now)))throw Error('R147.2 meaningful entry');
 if(!E.equivalent({...r2,original:{...p,entry:100.001}},E.stamp(r1,now)))throw Error('R147.2 tiny jitter');
 for(const source of g.ids){const x=E.normalize(source,'BTCUSDT',{tf:'5m',side:1,entry:100,sl:98,tp1:104},101,now);if(!x||x.source!==source)throw Error('R147.2 source '+source);}
 return true;
}
export function applyDecisionR141(html){
 decisionSelfTest();const one=(a,b)=>{const n=html.split(a).length-1;if(n!==1)throw Error('R141 marker '+n+' '+a.slice(0,100));html=html.replace(a,()=>b);};
 one("cell.dataset.botR46=String(botIDs249.indexOf(id)+1).padStart(2,'0');", "cell.dataset.botR46=String(botIDs249.indexOf(id)+1).padStart(2,'0');try{window.vietDecisionR141?.attachSource('BOT'+cell.dataset.botR46,cell)}catch{}");
 one('st.plansR4=activeEntriesR120.length;','try{if(ok)window.vietDecisionR141?.batch("BOT01",st.sym,activeEntriesR120,live.price,now)}catch{}st.plansR4=activeEntriesR120.length;');
 one('function crossStatus248(z,quote,now,span){if(z.boll266)quote=bollQuote266(z,quote);','function crossStatus248(z,quote,now,span){if(z.boll266)quote=bollQuote266(z,quote);');
 // Hook after existing cross-plan quote validation, before any Telegram routing; group ownership retained.
 one("if(z.sl===null)return {done:false,label:'Entry LIVE đã khóa · thiếu SL'};","if(z.sl===null)return {done:false,label:'Entry LIVE đã khóa · thiếu SL'};try{if(active&&fresh&&z.valid252&&Number.isFinite(z.entry)&&Number.isFinite(z.sl)&&Number.isFinite(first)&&now-z.lockedAt<Math.min(span,180000)&&owner251(z)){const map={macd:'BOT02',ema:'BOT03',smartmacd:'BOT04',smartema:'BOT05',boll:'BOT06'};const owner=z.crossing262?crossingOwner262(z.kind):z.kind.toLowerCase();if(map[owner]&&(z.owners251||[z.kind.toLowerCase()]).includes(owner)&&dirAllowed267(owner,z.side)&&route274(owner,z.sym,z.tf))window.vietDecisionR141?.ingest(map[owner],z.sym,{tf:z.tf,side:z.side,entry:z.entry,sl:z.sl,id:crossIdentity248(z),targets:z.targets239.map(t=>t.p)},quote.p,now)}}catch{}");
 one('function feed(source,sym,plans,live,now,meta){','function feed(source,sym,plans,live,now,meta){\n try{if(meta?.active&&live&&now-live.at<=15000)window.vietDecisionR141?.deferBatch("BOT07",sym,plans,live.price,now)}catch{}');
 // BOT08 forwards only actual new paper orders accepted by the existing paper engine, never BOT07 copies.
 one('const r=engine.snapshot07(sym,plans,live,now,meta);inbox.set(sym,{at:now,...r});','const r=engine.snapshot07(sym,plans,live,now,meta);try{if(r.n>0&&live&&window.vietDecisionR141?.sourceEnabled("BOT08"))for(const o of s.orders)if(o.sym===sym&&o.state==="WAIT"&&o.created===now)window.vietDecisionR141.ingest("BOT08",sym,{tf:o.tf,side:o.side,entry:o.entry,sl:o.sl,targets:o.targets,id:o.key},live.price,now)}catch{}inbox.set(sym,{at:now,...r});');
 // BOT09 has directional scenarios but no Entry/SL/TP in its native contract; never invent them.
 one("return {side:dir>0?'LONG':'SHORT',reason:outside?'Hai nến qua mốc, dòng tiền và cấu trúc đồng thuận':'Phản ứng lấy lại/từ chối mốc, dòng tiền và cấu trúc đồng thuận'};","try{if(typeof window!=='undefined')window.vietDecisionR141?.ingest('BOT09',r.sym,{side:dir,tf,id:event+'|'+level},r.price,now)}catch{}return {side:dir>0?'LONG':'SHORT',reason:outside?'Hai nến qua mốc, dòng tiền và cấu trúc đồng thuận':'Phản ứng lấy lại/từ chối mốc, dòng tiền và cấu trúc đồng thuận'};");
 const js='('+decisionBrowser.toString()+')('+decisionEngine.toString()+','+brainSourceQueueR142.toString()+','+qualityR1501.toString()+');';new Function(js);return html+'<style id="brainSourceStyleR142">html body .vietBrainSourceR142{display:block!important;visibility:visible!important;position:relative!important;grid-column:1/-1!important;grid-row:auto!important;order:0;width:100%;min-height:34px;box-sizing:border-box;border-radius:6px;font-size:11px;font-weight:700;touch-action:manipulation;margin:3px 0}html body .vietBrainSourceR142[data-on="1"]{background:#176b46!important;color:#e3fff0!important;border:1px solid #58ba91!important}html body .vietBrainSourceR142[data-on="0"]{background:#642e38!important;color:#ffe5e5!important;border:1px solid #c96974!important}html body #vietDecisionR141 [data-r142-direct] .vietBrainSourceR142{grid-column:auto!important;margin:0}html body #vr249controls .vr267botCell>.vietBrainSourceR142,html body #vr249controls #bot07LaunchDock>.vietBrainSourceR142{display:block!important;grid-column:1/-1!important;grid-row:auto!important;visibility:visible!important}</style><script id="vietDecisionR141Script">'+js+'</script>';
}
