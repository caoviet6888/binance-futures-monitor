export function quoteChooseR176(native,radar,now){
 const valid=q=>q&&Number.isFinite(q.p)&&q.p>0&&Number.isFinite(q.at)&&q.at<=now+1000&&now-q.at<=5000;
 return valid(native)?native:valid(radar)?{p:radar.p,at:radar.at,source:'RADAR_TICKER'}:native;
}

export function batchLimitR176(frames,last,enabled){
 if(!enabled||!Number.isInteger(frames)||frames<=0||!last||last.error||last.limited||last.ms>60000)return 60;
 return last.ms<=30000&&frames<=4?120:last.ms<=45000&&frames<=4?100:60;
}

export function depthFlowR176(st,event,now){
 if(!event||event.e!=='depthUpdate'||!Array.isArray(event.b)||!Array.isArray(event.a)||!event.b.length||!event.a.length)return false;
 const at=Number(event.E),seq=Number(event.u);
 if(!Number.isFinite(at)||at>now+1000||now-at>5000||!Number.isSafeInteger(seq)||seq<=st.seq||at<=st.at)return false;
 const read=(rows,bid)=>{const v=rows.map(x=>[+x[0],+x[1]]);if(v.some(x=>!Number.isFinite(x[0])||!Number.isFinite(x[1])||x[0]<=0||x[1]<0))return null;return v.filter(x=>x[1]>0).sort((a,b)=>bid?b[0]-a[0]:a[0]-b[0])[0]};
 const b=read(event.b,true),a=read(event.a,false);if(!b||!a||b[0]>=a[0])return false;
 if(st.prev&&at-st.at<=5000){
  const p=st.prev.b,q=st.prev.a,db=(b[0]>=p[0]?b[1]:0)-(b[0]<=p[0]?p[1]:0),da=(a[0]<=q[0]?a[1]:0)-(a[0]>=q[0]?q[1]:0);
  st.events.push({at,v:db-da,n:Math.abs(db)+Math.abs(da)});
 }else st.events=[];
 st.prev={b,a};st.at=at;st.seq=seq;st.events=st.events.filter(x=>at-x.at<=30000).slice(-80);return true;
}

export function depthSnapshotR176(st,now){
 if(!st||now-st.at>5000||st.at>now+1000)return null;
 const rows=st.events.filter(x=>now-x.at<=30000),n=rows.reduce((s,x)=>s+x.n,0);
 if(rows.length<3||!n)return null;
 return {bookAt:st.at,events:rows.length,ofi:100*rows.reduce((s,x)=>s+x.v,0)/n,source:'DEPTH20_SNAPSHOTS'};
}

export function createDepthR176(){
 let ws=null,signature='',wanted=[],states=new Map(),retry=0,gen=0,lastChange=0;
 const close=()=>{gen++;if(ws){ws.onclose=null;ws.close()}ws=null;states.clear()};
 function connect(now){
  if(!wanted.length||ws||now<retry)return;
  const id=++gen;try{ws=new WebSocket('wss://fstream.binance.com/public/stream?streams='+wanted.map(s=>s.toLowerCase()+'@depth20@500ms').join('/'));}catch{retry=now+15000;return}
  ws.onmessage=e=>{if(id!==gen)return;try{const d=JSON.parse(e.data).data;if(!wanted.includes(d?.s))return;let st=states.get(d.s);if(!st){st={at:0,seq:-1,prev:null,events:[]};states.set(d.s,st)}depthFlowR176(st,d,Date.now())}catch{}};
  ws.onclose=()=>{if(id!==gen)return;ws=null;states.clear();retry=Date.now()+15000};ws.onerror=()=>{try{ws?.close()}catch{}};
 }
 function sync(symbols,now){
  const next=[...new Set(symbols)].filter(s=>typeof s==='string'&&/^[A-Z0-9_]{2,32}$/.test(s)).slice(0,10).sort(),sig=next.join('|');
  if(sig!==signature&&(!signature||!next.length||now-lastChange>=60000)){close();wanted=next;signature=sig;lastChange=now;retry=0;}
  connect(now);
 }
 return {sync,snapshot:(sym,now)=>depthSnapshotR176(states.get(sym),now),stop:()=>{close();wanted=[];signature='';retry=0;lastChange=0},status:()=>({watch:wanted.length,ready:ws?.readyState===1?'LIVE':wanted.length?'CHỜ':'TẮT'})};
}

export function liveSelfTestR176(){
 const now=1800000000000,n={p:10,at:now-200},r={p:11,at:now-100};
 if(quoteChooseR176(n,r,now)!==n||quoteChooseR176({...n,at:now-6000},r,now).source!=='RADAR_TICKER'||quoteChooseR176(null,{...r,at:now-6000},now)!==null||quoteChooseR176(null,{...r,at:now+2000},now)!==null)throw Error('R176 quote freshness');
 if(batchLimitR176(2,{ms:20000},true)!==120||batchLimitR176(3,{ms:40000},true)!==100||batchLimitR176(4,{ms:20000},true)!==120||batchLimitR176(1,{ms:1000,error:1},true)!==60||batchLimitR176(4,{ms:50000},true)!==60||batchLimitR176(1,{ms:1000},false)!==60)throw Error('R176 bounded batch');
 const st={at:0,seq:-1,prev:null,events:[]};
 for(let i=0;i<4;i++)if(!depthFlowR176(st,{e:'depthUpdate',E:now+i*500,u:i,b:[[100,10+i]],a:[[101,10]]},now+i*500))throw Error('R176 depth');
 if(depthSnapshotR176(st,now+1500)?.ofi!==100||depthSnapshotR176(st,now+7000)!==null||depthFlowR176(st,{e:'depthUpdate',E:now+2000,u:1,b:[[100,10]],a:[[101,10]]},now+2000))throw Error('R176 OFI freshness');
 return true;
}

export function triFocusR176(now){
 const out=[],seen=new Set();
 for(const z of crossHits248.values()){
  const owner=z.boll266?'boll':z.crossing262?crossingOwner262(z.kind):null;
  if(!owner||!route274(owner,z.sym,z.tf)||!dirTFAllowedR44(owner,z.side,z.tf)||!z.valid252||now-(z.lockedAt||z.detectedAt||0)>Math.min(span239(z.tf)*2,1800000)||seen.has(z.sym))continue;
  const record=moneyPlansR168.get(crossIdentity248(z));if(record?.ended)continue;
  seen.add(z.sym);out.push({sym:z.sym,at:z.lockedAt||z.detectedAt||0,locked:!!record?.plan});
 }
 return out.sort((a,b)=>Number(b.locked)-Number(a.locked)||b.at-a.at).slice(0,10).map(x=>x.sym);
}

export function triQuoteR176(sym,now,native){
 return quoteChooseR176(native,triRadarEngineR166?.quote?.(sym,now),now);
}

export function bollAuditR176(key,reason,now,side=0){
 bollAuditMapR176.set(key,{reason,now,side});if(bollAuditMapR176.size>1500)bollAuditMapR176.delete(bollAuditMapR176.keys().next().value);
}

export function moneyRadarR168(make,symbols){
 const base=make(symbols),allowed=new Set(symbols),tape=new Map();let atRank=0,ranked=[];
 function ingest(batch,now){const n=base.ingest(batch,now);for(const x of Array.isArray(batch)?batch:[]){if(!allowed.has(x?.s)||x.e!=='24hrMiniTicker'||[x.E,x.c,x.q].some(v=>v==null||v===''))continue;const at=+x.E,p=+x.c,q=+x.q;if(![at,p,q].every(Number.isFinite)||p<=0||q<0||at>now+1000||now-at>15000)continue;const old=tape.get(x.s);if(old&&at<=old.at)continue;let h=old&&at-old.at<=15000?old.h.filter(y=>at-y.at<=90000):[];if(!h.length||at-h.at(-1).at>=4000)h.push({at,p,q});tape.set(x.s,{at,p,q,h});}return n}
 function info(now,long,short){const v=base.info(now,long,short);if(now-atRank>=5000){atRank=now;ranked=[];for(const [sym,x] of tape){if(now-x.at>15000||x.at>now+1000)continue;const old=x.h.find(y=>x.at-y.at>=55000&&x.at-y.at<=70000);if(!old||old.q<=0)continue;const move=100*(x.p/old.p-1),change=100*(x.q/old.q-1);if(Math.abs(move)<=.35&&change>0)ranked.push({sym,move,change,at:x.at});}ranked.sort((a,b)=>b.change-a.change);}return {...v,quiet:ranked.filter(x=>now-x.at<=15000).slice(0,30)}}
 function quote(sym,now){const x=tape.get(sym);return x&&now-x.at<=5000&&x.at<=now+1000?{p:x.p,at:x.at,source:'RADAR_TICKER'}:null}
 return {ingest,info,quote};
}

export function moneyFlowR168(b,fp,ofi,market,now){
 const fresh=(t,limit)=>Number.isFinite(t)&&t<=now+1000&&now-t<=limit,clamp=x=>Math.max(-100,Math.min(100,x));
 const live=fp?.complete&&fresh(fp.last,5000)&&Number.isFinite(fp.delta)?fp.delta:null;
 const bar=b&&fresh(b.at,10000)&&Number.isFinite(b.takerDeltaPct)?b.takerDeltaPct:null;
 const book=ofi&&fresh(ofi.bookAt,8000)&&ofi.events>=3&&Number.isFinite(ofi.ofi)?ofi.ofi:null;
 const oi=market?.oi&&fresh(market.oi.at,600000)&&Number.isFinite(market.oi.pct)?market.oi.pct:null;
 const funding=market?.funding&&fresh(market.funding.at,120000)&&Number.isFinite(market.funding.pct)?market.funding.pct:null;
 let w=0,sum=0;for(const [v,k] of [[live,45],[bar,35],[book,20]])if(v!==null){w+=k;sum+=clamp(v)*k}
 const delta=w?sum/w:null,side=delta===null||Math.abs(delta)<5?0:Math.sign(delta);
 const strength=delta===null?null:Math.round(Math.min(100,Math.abs(delta)*2+(oi!==null&&oi>0?Math.min(10,oi*2):0)));
 return {side,strength,coverage:w,live,bar,book,oi,funding,absorption:live!==null?fp.absorption||null:null};
}

export function moneyPlanR168(z,raw,b,price,diag={}){
 diag.reason='THIẾU DỮ LIỆU GIÁ / CẤU TRÚC';
 const d=z.side,a=z.atr,stop=z.wick??z.sl,origin=z.entry;
 if(![1,-1].includes(d)||![a,stop,origin,price].every(Number.isFinite)||a<=0||stop<=0||price<=0||d*(price-stop)<=0||!Array.isArray(raw))return null;
 const bars=raw.slice(-150);if(bars.length<30||bars.some(r=>![+r[1],+r[2],+r[3],+r[4]].every(Number.isFinite)||+r[3]<=0||+r[2]<Math.max(+r[1],+r[4])||+r[3]>Math.min(+r[1],+r[4])))return null;
 const piv=[];for(let i=2;i<bars.length-2;i++)for(const side of [1,-1]){const ix=side===1?3:2,v=+bars[i][ix];if([i-2,i-1,i+1,i+2].every(j=>side*(+bars[j][ix]-v)>=0)&&[i-2,i-1,i+1,i+2].some(j=>side*(+bars[j][ix]-v)>0))piv.push({side,v,i})}
 const candidates=[{e:origin,source:'LIVE gốc'}];
 for(const x of piv.filter(x=>x.side===d&&x.i>=bars.length-40)){candidates.push({e:x.v,source:'Swing hồi kiểm định'});}
 for(const x of piv.filter(x=>x.side===-d&&x.i>=bars.length-40)){if(d*(price-x.v)>0&&bars.slice(x.i+1).some(r=>d*(+r[4]-x.v)>0))candidates.push({e:x.v,source:'Retest cản đã vượt'});}
 const anchor=d===1?b?.avwapLow:b?.avwapHigh;if(Number.isFinite(anchor)&&piv.some(x=>x.side===d&&Math.abs(x.v-anchor)<=.25*a))candidates.push({e:anchor,source:'AVWAP hội tụ swing'});
 const levels=[...piv.filter(x=>x.side===-d).map(x=>x.v),...(z.resistance||[]),...(z.targets239||[]).map(x=>x.p)].filter(v=>Number.isFinite(v)&&v>0).sort((u,v)=>d*(u-v));
 const plans=[],stops=[{v:stop,source:'Cực trị nhịp gốc'}];
 // A tighter stop must be an intact confirmed local swing.
 for(const x of piv.filter(x=>x.side===d&&x.i>=bars.length-20&&d*(x.v-stop)>.15*a&&d*(price-x.v)>=.5*a)){
  const after=bars.slice(x.i+1),ix=d===1?3:2;
  if(after.every(r=>d*(+r[ix]-x.v)>0)&&after.some(r=>d*(+r[4]-x.v)>=.5*a))stops.push({v:x.v,source:'Swing bảo vệ đã xác nhận'});
 }
 diag.entries=0;diag.targets=0;diag.risk=0;diag.rr=0;diag.bestRR=null;
 for(const {e,source} of candidates)for(const {v:sl,source:stopSource} of stops){
  const risk=d*(e-sl);if(!Number.isFinite(e)||e<=0||d*(price-e)<0||Math.abs(price-e)>1.5*a||d*(origin-e)<-.05*a||Math.abs(origin-e)>1.5*a)continue;
  diag.entries++;if(risk<.35*a||risk>2*a||d*(price-sl)<=0)continue;diag.risk++;
  const ts=[];for(const v of levels){if(d*(v-price)<=0||d*(v-e)<=0||ts.some(t=>Math.abs(t-v)<.15*a))continue;ts.push(v);if(ts.length===3)break;}
  // Do not skip an intervening real barrier just to increase RR.
  const near=levels.find(v=>d*(v-e)>0);if(near!==undefined&&d*(near-price)<=0)continue;
  if(ts.length!==3)continue;diag.targets++;
  const rr=(d*(ts[0]-e)-e*.0014)/(risk+e*.0014);diag.bestRR=diag.bestRR===null?rr:Math.max(diag.bestRR,rr);if(rr<1.5)continue;diag.rr++;
  plans.push({entry:e,sl,targets:ts,rr,source,stopSource,mode:Math.abs(price-e)<=.05*a?'LIVE THAM CHIẾU':'CHỜ HỒI'});
 }
 diag.reason=plans.length?'CÓ PHƯƠNG ÁN CẤU TRÚC':!diag.entries?'KHÔNG CÓ ENTRY TRONG 1,5 ATR':!diag.risk?'SL NGOÀI 0,35–2 ATR':!diag.targets?'THIẾU 3 TP / CẢN GẦN CHƯA VƯỢT':'RR RÒNG TỐT NHẤT '+diag.bestRR.toFixed(2)+' < 1,5';
 return plans.sort((x,y)=>y.rr-x.rr||Math.abs(price-x.entry)-Math.abs(price-y.entry))[0]||null;
}

export function moneyQualityR168(b,higher,f,side,plan,threshold=65){
 const known=Number.isFinite(b?.longScore),local=known?(side===1?b.longScore:100-b.longScore):null,mtf=Number.isFinite(higher)?(side===1?higher:100-higher):null;
 let w=0,s=0;for(const [v,k] of [[local,50],[mtf,20],[f.live===null?null:50+side*f.live/2,15],[f.bar===null?null:50+side*f.bar/2,10],[f.book===null?null:50+side*f.book/2,5]])if(Number.isFinite(v)){w+=k;s+=Math.max(0,Math.min(100,v))*k}
 const score=w?Math.round(s/w):null,conflict=f.live!==null&&side*f.live<-35||f.book!==null&&side*f.book<-35||f.bar!==null&&side*f.bar<-35||mtf!==null&&mtf<35||b&&(side===1?b.breakout==='DOWN'||b.sweep==='HIGH':b.breakout==='UP'||b.sweep==='LOW');
 const ok=!!plan&&known&&w>=65&&score>=threshold&&!conflict;
 return {score,coverage:w,rr:plan?.rr??null,ok,reason:!plan?'CHƯA CÓ ENTRY/3 TP/SL HỢP LỆ':!known?'CHỜ AI':conflict?'DÒNG TIỀN / CẤU TRÚC NGƯỢC':w<65?'THIẾU DỮ LIỆU AI':score<threshold?'AI DƯỚI '+threshold:'AI ĐẠT LỌC',flow:f,plan};
}

export function moneyLifeR168(plan,side,atr,q,now,expires){
 if(!plan||!q||!Number.isFinite(q.at)||!Number.isFinite(q.p)||q.p<=0||q.at>now+1000||now-q.at>5000)return 'STALE';
 if(now>=expires||side*(q.p-plan.sl)<=0||side*(plan.targets[0]-q.p)<=0)return 'ENDED';
 if(side*(q.p-plan.entry)<-.05*atr)return 'TOUCHED';
 if(Math.abs(q.p-plan.entry)>1.5*atr)return 'WAIT_FAR';
 if(Math.abs(q.p-plan.entry)>.65*atr)return 'WAIT_ENTRY';
 return 'NEAR';
}

export function moneySelfTestR168(){
 const now=1800000000000,f=moneyFlowR168({at:now,takerDeltaPct:30},{complete:true,last:now,delta:40},{bookAt:now,events:4,ofi:20},{oi:{at:now,pct:3}},now);
 if(f.side!==1||f.coverage!==100||moneyFlowR168(null,null,null,null,now).side!==0||moneyFlowR168(null,{complete:true,last:now-6000,delta:99},null,null,now).coverage!==0)throw Error('R168 flow');
 const bars=Array.from({length:80},(_,i)=>{const p=100+Math.sin(i*Math.PI/4)*(i<40?9:3);return [now-(80-i)*60000,p,p+.2,p-.2,p,1,now-(79-i)*60000-1,100,0,0,60]});
 const flat=Array.from({length:40},()=>[0,100,100.1,99.9,100]);
 const z={side:1,atr:2,wick:98,entry:100,resistance:[105,108,111],targets239:[]},p=moneyPlanR168(z,flat,null,100);
 if(!p||p.targets.length!==3||p.sl!==98||!moneyQualityR168({longScore:80},75,f,1,p).ok||moneyQualityR168({longScore:80},75,{...f,live:-60},1,p).ok)throw Error('R168 plan/quality');
 if(moneyLifeR168({...p,entry:98.5},1,2,{p:100,at:now},now,now+1000)!=='WAIT_ENTRY'||moneyLifeR168(p,1,2,{p:99.8,at:now},now,now+1000)!=='TOUCHED'||moneyPlanR168({...z,resistance:[105]},flat,null,100)||moneyLifeR168(p,1,2,{p:97,at:now},now,now+1000)!=='ENDED'||moneyLifeR168(p,1,2,{p:100,at:now-6000},now,now+1000)!=='STALE')throw Error('R168 no fabricated TP/life');
 const short=moneyPlanR168({...z,side:-1,wick:102,resistance:[95,92,89]},flat,null,100);if(!short||short.sl!==102||short.targets[0]!==95)throw Error('R168 short');
 const swing=Array.from({length:40},(_,i)=>{const v=99.1+i*.02;return [0,v,v+.03,v-.05,v]});swing[33]=[0,99.1,99.2,98.8,99.1];const tight=moneyPlanR168({...z,wick:92},swing,null,100);if(!tight||tight.sl!==98.8||tight.stopSource!=='Swing bảo vệ đã xác nhận')throw Error('R170 confirmed protective swing');
 swing[38]=[0,99.1,99.2,98.6,99.1];if(moneyPlanR168({...z,wick:92},swing,null,100))throw Error('R170 broken swing cannot tighten SL');
 const diag={};moneyPlanR168({...z,resistance:[100.1,100.5,101]},flat,null,100,diag);if(!diag.reason.startsWith('RR RÒNG'))throw Error('R170 reason');
 return true;
}

export function moneySnapshotR168(sym,now,b){
 const fp=window.vietLiveFootprintR150?.snapshot(sym,now)?.['30s'],nativeOfi=window.vietOrderFlowR139?.snapshot(sym,now),ofi=nativeOfi&&Number.isFinite(nativeOfi.ofi)&&nativeOfi.events>=3&&now-nativeOfi.bookAt<=8000&&nativeOfi.bookAt<=now+1000?nativeOfi:depthHubR176.snapshot(sym,now),market=window.vietMarketR143?.cached(sym,now);
 return moneyFlowR168(b,fp,ofi,market,now);
}

export function moneyReviewR168(z,now){
 if(!z?.owners251?.some(id=>['smartmacd','smartema','boll'].includes(id)))return null;
 const b=triBrainR166(z.sym,z.tf,now),hs=['15m','1h','4h','1d'].filter(tf=>span239(tf)>span239(z.tf)).map(tf=>triBrainR166(z.sym,tf,now)?.longScore).filter(Number.isFinite),f=moneySnapshotR168(z.sym,now,b);
 const threshold=window.vietThresholdR173?.(z.boll266?'boll':crossingOwner262(z.kind))??65;
 const id=crossIdentity248(z),q0=triQuoteR176(z.sym,now,quotes.get(z.sym)),q=z.boll266?bollQuote266(z,q0):q0,raw=cache.get(z.sym+' '+z.tf)?.closed252,expiry=(z.lockedAt||z.detectedAt||0)+Math.min(span239(z.tf)*2,1800000);
 let record=moneyPlansR168.get(id),preview=null,diag={reason:'LIVE CŨ / THIẾU DỮ LIỆU'};
 if(!record&&q&&now-q.at<=5000&&q.at<=now+1000&&now<expiry&&Number.isFinite(z.entry)){
  const p=moneyPlanR168(z,raw,b,q.p,diag);preview=p;const quality=moneyQualityR168(b,hs.length?hs.reduce((a,b)=>a+b,0)/hs.length:null,f,z.side,p,threshold);
  if(p&&quality.ok){record={plan:p,expires:expiry,ended:false};moneyPlansR168.set(id,record);if(moneyPlansR168.size>2000)moneyPlansR168.delete(moneyPlansR168.keys().next().value);}
 }
 const review=moneyQualityR168(b,hs.length?hs.reduce((a,b)=>a+b,0)/hs.length:null,f,z.side,record?.plan||preview,threshold),life=record?moneyLifeR168(record.plan,z.side,z.atr,q,now,record.expires):'NONE';
 if(record&&life==='ENDED')record.ended=true;
 if(!record&&now<expiry)return {...review,ok:false,plan:preview,life:'NONE',reason:preview?review.reason:diag.reason};
 if(now>=expiry||record?.ended)return {...review,ok:false,reason:'KỊCH BẢN AI HẾT HIỆU LỰC',life:'ENDED'};
 if(record&&!['NEAR','WAIT_ENTRY'].includes(life))return {...review,ok:false,reason:life==='WAIT_FAR'?'CHỜ GIÁ GẦN ENTRY':life==='TOUCHED'?'ĐÃ QUA ENTRY · CHỜ XÁC NHẬN':'GIÁ LIVE CŨ',life};
 return {...review,life,reason:review.ok&&life==='WAIT_ENTRY'?'ĐẠT AI · CHỜ ENTRY':review.reason};
}

export function flowBarsR175(raw,tf,now){
 const span=Number(tf.slice(0,-1))*({m:60000,h:3600000,d:86400000}[tf.slice(-1)]||0);
 if(!span||!Array.isArray(raw))return null;
 const a=raw.filter(r=>Array.isArray(r)&&Number.isFinite(+r[6])&&+r[6]<now).slice(-30);
 if(a.length<30||now-+a.at(-1)[6]>span+5000)return null;
 if(a.some((r,i)=>[0,1,2,3,4,6,7,10].some(k=>r[k]==null||r[k]===''||!Number.isFinite(+r[k]))||+r[1]<=0||+r[3]<=0||+r[4]<=0||+r[2]<Math.max(+r[1],+r[4])||+r[3]>Math.min(+r[1],+r[4])||+r[6]!==+r[0]+span-1||+r[7]<0||+r[10]<0||+r[10]>+r[7]||(i&&+r[0]-+a[i-1][0]!==span)))return null;
 const sum=r=>r.reduce((s,x)=>s+ +x[7],0),delta=r=>{const q=sum(r);return q>0?100*r.reduce((s,x)=>s+2*+x[10]- +x[7],0)/q:null};
 const recent=a.slice(-5),prior=a.slice(-10,-5),baseline=a.slice(0,-5),d=delta(recent),prev=delta(prior),old=delta(a.slice(-20,-10)),ref=sum(baseline)/baseline.length,rv=ref>0?sum(recent)/recent.length/ref:null;
 const windows=[old,prev,d],persist=windows.every(Number.isFinite)?windows.reduce((s,v)=>s+(Math.abs(v)>=5?Math.sign(v):0),0)/3:null;
 const start=+recent[0][1],close=+recent.at(-1)[4],move=100*(close/start-1),atr=a.slice(-15).slice(1).reduce((s,r,i)=>s+Math.max(+r[2]- +r[3],Math.abs(+r[2]- +a[a.length-15+i][4]),Math.abs(+r[3]- +a[a.length-15+i][4])),0)/14;
 const moveATR=atr>0?(close-start)/atr:null;
 const divergence=Number.isFinite(d)&&Math.abs(d)>=15&&Number.isFinite(moveATR)&&Math.abs(moveATR)>=.35&&Math.sign(d)!==Math.sign(moveATR)?'GIÁ / DELTA TRÁI CHIỀU':null;
 const balance=Number.isFinite(d)&&Math.abs(d)>=15&&Number.isFinite(rv)&&rv>=1.25&&Number.isFinite(moveATR)&&Math.abs(moveATR)<=.5?(d>0?'LỰC MUA / GIÁ NÉN':'LỰC BÁN / GIÁ NÉN'):null;
 return {tf,at:+a.at(-1)[6],delta:d,previous:prev,acceleration:Number.isFinite(d)&&Number.isFinite(prev)?d-prev:null,persistence:persist,rvol:rv,move,moveATR,divergence,balance};
}

export function flowRankR175(f,bars,fp,now){
 const clamp=(v,l=-100,h=100)=>Math.max(l,Math.min(h,v)),valid=Number.isFinite;
 const usable=x=>x?.complete&&valid(x.last)&&x.last<=now+1000&&now-x.last<=5000&&valid(x.delta);
 const multi=bars.filter(x=>x&&valid(x.delta)),primary=multi[0],fp30=fp?.['30s'];
 const fpFrames=['30s','M1','M3','M5'].map(k=>fp?.[k]).filter(usable);
 const live=usable(fp30)?fp30.delta:null,cvd=primary?.delta??f.bar??null,book=f.book;
 const accel=primary?.acceleration??null,persistValues=multi.map(x=>x.persistence).filter(Number.isFinite),persist=persistValues.length?persistValues.reduce((s,v)=>s+v,0)/persistValues.length:null;
 const rvol=primary?.rvol??null;
 const independent=Number(valid(live))+Number(valid(cvd))+Number(valid(book));
 const mtf=multi.length>=2?multi.reduce((s,x)=>s+(Math.abs(x.delta)>=5?Math.sign(x.delta):0),0)/multi.length:null;
 const vConfirm=valid(cvd)&&valid(rvol)?Math.sign(cvd)*Math.min(100,Math.max(0,rvol-1)*70)*Math.min(1,Math.abs(cvd)/15):null;
 // OI itself is not directional. A contribution is only allowed when price and taker delta agree.
 const oiConfirm=valid(f.oi)&&valid(cvd)&&valid(primary?.moveATR)&&Math.abs(primary.moveATR)>=.25&&Math.sign(cvd)===Math.sign(primary.moveATR)?Math.sign(cvd)*Math.min(100,Math.max(0,f.oi)*15):null;
 const features=[['FP',25,valid(live)?clamp(live*2):null],['CVD',30,valid(cvd)?clamp(cvd*2):null],['OFI',10,valid(book)?clamp(book*2):null],['Gia tốc',10,valid(accel)?clamp(accel*2):null],['Độ bền',10,valid(persist)?clamp(persist*100):null],['RVOL',10,vConfirm],['OI',5,oiConfirm]];
 let signed=0,coverage=0;for(const [,w,v] of features)if(valid(v)){coverage+=w;signed+=w*v/100;}
 const direction=Math.abs(signed)>=5?Math.sign(signed):0;
 const conflict=direction!==0&&([live,cvd,book].filter(valid).some(v=>direction*v<=-20)||mtf!==null&&direction*mtf<-.5);
 const absorption=usable(fp30)?fp30.absorption||null:null;
 const diverge=primary?.divergence||fpFrames.some(x=>x.divergence)&&'GIÁ / DELTA TRÁI CHIỀU'||null;
 const uncertainty=!!absorption||!!diverge;
 // No renormalization to 100 when evidence is missing. Divergence/absorption is a watch flag, not a reversal call.
 const strength=coverage?Math.round(Math.max(0,Math.min(100,Math.abs(signed)*(conflict?.55:1)*(uncertainty?.8:1)))):null;
 const qualified=direction!==0&&coverage>=50&&independent>=2&&strength>=25&&!conflict&&!uncertainty;
 return {...f,live,bar:cvd,book,side:direction,strength,coverage,independent,qualified,conflict,absorption,divergence:diverge,balance:primary?.balance??null,rvol,acceleration:accel,persistence:persist,mtf,tf:primary?.tf??null,frames:multi.map(x=>x.tf),fpFrames:fpFrames.length,features};
}

export function flowSelfTestR175(){
 const now=1800000000000,span=60000,raw=Array.from({length:30},(_,i)=>{const p=100+i*.01,q=i>=25?200:100;return [now-(30-i)*span,p,p+.1,p-.1,p+.01,1,now-(29-i)*span-1,q,0,0,q*(i>=25?.8:.6)]});
 const b=flowBarsR175(raw,'1m',now);
 if(!b||b.rvol!==2||Math.abs(b.delta-60)>1e-8||Math.abs(b.acceleration-40)>1e-8||b.persistence!==1)throw Error('R175 candle features');
 if(flowBarsR175(raw.slice(0,29),'1m',now)||flowBarsR175(raw,'1m',now+120000))throw Error('R175 stale');
 const none={live:null,bar:null,book:null,oi:null,funding:null},fp={'30s':{complete:true,last:now,delta:40}};
 const only=flowRankR175(none,[],fp,now),strong=flowRankR175({...none,book:30,oi:3},[b],fp,now);
 if(only.qualified||only.coverage!==25||only.strength!==20||!strong.qualified||strong.side!==1||strong.strength<=only.strength)throw Error('R175 confidence');
 const reverse=flowRankR175({...none,book:-60},[b],fp,now);if(reverse.qualified||!reverse.conflict)throw Error('R175 conflict');
 const absorbed=flowRankR175(none,[b],{'30s':{...fp['30s'],absorption:'SELL_ABSORPTION_CANDIDATE'}},now);if(absorbed.qualified||!absorbed.absorption)throw Error('R175 absorption');
 const absent=flowRankR175(none,[],{},now);if(absent.strength!==null||absent.side!==0||absent.coverage!==0)throw Error('R175 missing');
 return true;
}

export function moneyRankR168(info,now){
 const candidates=new Map();for(const x of info.shortlist||[])candidates.set(x.sym,{...x,quiet:false});for(const x of info.quiet||[])if(!candidates.has(x.sym))candidates.set(x.sym,{...x,quiet:true,score:0,side:0});
 const rows=[];
 for(const x of candidates.values()){
  const bs=[];let b=null;
  for(const tf of ['1m','3m','5m','15m','1h','4h']){
   const raw=cache.get(x.sym+' '+tf)?.closed252;if(!raw)continue;
   const old=moneyBarsMemoR175.get(raw);let v=old&&old.tf===tf&&now-old.at<=5000?old.v:null;
   if(!old||old.tf!==tf||now-old.at>5000){v=flowBarsR175(raw,tf,now);moneyBarsMemoR175.set(raw,{tf,at:now,v});}
   if(v)bs.push(v);if(!b)b=triBrainR166(x.sym,tf,now);
  }
  const f=moneySnapshotR168(x.sym,now,b),fp=window.vietLiveFootprintR150?.snapshot(x.sym,now),flow=flowRankR175(f,bs,fp,now);
  // Confirmed flow first, partial evidence next, then radar-only candidates. No forced reversal on divergence.
  const priority=flow.qualified?200+flow.strength:flow.side?80+(flow.strength||0)*.6+(flow.balance?5:0):x.quiet?15:x.score;
  rows.push({...x,flow,priority});
 }
 return rows.sort((a,b)=>b.priority-a.priority||a.sym.localeCompare(b.sym));
}

export function moneyWatchR168(rows,now){
 const hub=window.vietLiveFootprintR150;
 if(hub&&now-moneyWatchAtR168>=60000){
  moneyWatchAtR168=now;
  const focus=triFocusR176(now),keep=rows.filter(r=>moneyWatchedR175.has(r.sym)&&!focus.includes(r.sym)).slice(0,2),pool=[...focus.slice(0,6).map(sym=>({sym})),...keep,...rows.filter(r=>r.quiet&&!keep.some(k=>k.sym===r.sym)).slice(0,1),...rows.filter(r=>!keep.some(k=>k.sym===r.sym))];
  const next=new Set();for(const r of pool){if(next.has(r.sym))continue;next.add(r.sym);if(next.size>=10)break;}
  for(const sym of moneyWatchedR175)if(!next.has(sym))hub.release('TRI175:'+sym);
  moneyWatchedR175=new Set();for(const sym of next)if(hub.watch(sym,'TRI175:'+sym,100000))moneyWatchedR175.add(sym);
 }
 depthHubR176.sync([...triFocusR176(now),...rows.filter(r=>r.flow.side).map(r=>r.sym),...rows.map(r=>r.sym)],now);
 // One request opportunity per 30s; shared market provider retains its existing limits.
 if(rows.length&&now-moneyMarketAtR175>=30000){moneyMarketAtR175=now;const p=window.vietMarketR143;const pool=rows.slice(0,12),start=Math.floor(now/30000)%pool.length;for(let i=0;i<pool.length;i++){const r=pool[(start+i)%pool.length];if(!p?.cached(r.sym,now)&&!p?.pending(r.sym)){p?.ensure(r.sym,now);break;}}}
}

export function moneyPinsR168(now){
 triRadarTickR166(now);if(!triRadarEngineR166)return [];
 const info=triRadarEngineR166.info(now,true,true),rows=moneyRankR168(info,now);moneyWatchR168(rows,now);moneyLastR168=rows;
 const lanes=[];for(const id of ['smartmacd','smartema','boll'])for(const side of [1,-1])if(active&&requested274.has(id)&&botMask249.has(id)&&dirAllowed267(id,side)&&activeSideFramesR44[id]?.[side===1?'long':'short']?.length){
 const allowed=rows.filter(x=>botUniverse274.get(id)?.has(x.sym));
 lanes.push([...allowed.filter(x=>x.flow.side===side),...allowed.filter(x=>!x.flow.side&&(x.side===side||x.quiet))]);}
 const out=triFocusR176(now);for(let n=0;n<130&&out.length<15;n++)for(const lane of lanes){const s=lane[n]?.sym;if(s&&!out.includes(s)&&out.length<15)out.push(s)}
 return out;
}

export function moneyPaintR168(){
 if(!triRadarEngineR166)return;const now=Date.now();if(now-moneyPaintAtR168>=5000){moneyPaintAtR168=now;moneyLastR168=moneyRankR168(triRadarEngineR166.info(now,true,true),now);moneyWatchR168(moneyLastR168,now);}
 for(const id of ['smartmacd','smartema','boll']){const cell=botButtons249.get(id)?.parentElement;if(!cell)continue;let d=cell.querySelector('[data-money-r168]');if(!d){d=document.createElement('details');d.setAttribute('data-money-r168','');const h=document.createElement('summary'),pre=document.createElement('pre');h.textContent='R176 · AI DÒNG TIỀN / RADAR';pre.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;max-height:220px;overflow:auto;font-size:11px';d.append(h,pre);cell.append(d)}
 if(!d.open)continue;const rows=moneyLastR168.filter(r=>botUniverse274.get(id)?.has(r.sym)),f=rows.filter(r=>r.flow.side),good=f.filter(r=>r.flow.qualified),lines=['R176 · AI DÒNG TIỀN','OFI riêng '+depthHubR176.status().ready+' · '+depthHubR176.status().watch+'/10 mã · giữ ứng viên '+triFocusR176(now).length,'Có hướng '+f.length+'/'+rows.length+' · đa nguồn đạt '+good.length+' · theo dõi FP '+moneyWatchedR175.size,'Đa nguồn LONG '+good.filter(r=>r.flow.side===1).length+' / SHORT '+good.filter(r=>r.flow.side===-1).length+' · sơ bộ '+(f.length-good.length),'Điểm sức mạnh không phải xác suất. KL 24h chỉ là proxy; N/A không cộng điểm.'];
 for(const r of rows.slice(0,12)){const x=r.flow,fmt=v=>Number.isFinite(v)?v.toFixed(1)+'%':'N/A';lines.push(r.sym+' · '+(x.side===1?'MUA':x.side===-1?'BÁN':'SƠ LỌC')+' · '+(x.qualified?'ĐA NGUỒN':'SƠ BỘ')+' · sức mạnh '+(x.strength??'N/A')+'/100 · DL '+x.coverage+'% · '+x.independent+'/3 nguồn\nFP '+fmt(x.live)+' / CVD '+fmt(x.bar)+' / OFI '+fmt(x.book)+' / OI '+fmt(x.oi)+' / Funding '+fmt(x.funding)+'\nRVOL '+(Number.isFinite(x.rvol)?x.rvol.toFixed(2)+'x':'N/A')+' · gia tốc '+fmt(x.acceleration)+' · độ bền '+fmt(Number.isFinite(x.persistence)?x.persistence*100:null)+' · nến '+(x.frames.join('/')||'N/A')+' · FP '+x.fpFrames+'/4 cửa sổ'+(x.conflict?' · XUNG ĐỘT':'')+(x.absorption?' · '+x.absorption:'')+(x.divergence?' · '+x.divergence:'')+(x.balance?' · '+x.balance:'')+(r.quiet?' · NÉN GIÁ?':''))}
 const txt=lines.join('\n');if(d.lastElementChild.textContent!==txt)d.lastElementChild.textContent=txt;}
}

export function applyMoneyR168(html){
 moneySelfTestR168();flowSelfTestR175();liveSelfTestR176();
 const one=(a,b)=>{if(html.split(a).length!==2)throw Error('R168 anchor '+a.slice(0,90)+' '+(html.split(a).length-1));html=html.replace(a,()=>b)};
 const js=[quoteChooseR176,batchLimitR176,depthFlowR176,depthSnapshotR176,createDepthR176,triFocusR176,triQuoteR176,bollAuditR176,flowBarsR175,flowRankR175,moneyRadarR168,moneyFlowR168,moneyPlanR168,moneyQualityR168,moneyLifeR168,moneySnapshotR168,moneyReviewR168,moneyRankR168,moneyWatchR168,moneyPinsR168,moneyPaintR168].map(f=>f.toString()).join('\n')+'\nconst moneyPlansR168=new Map();let moneyWatchAtR168=0,moneyPaintAtR168=0,moneyLastR168=[],moneyMarketAtR175=0,moneyWatchedR175=new Set();const moneyBarsMemoR175=new WeakMap(),depthHubR176=createDepthR176(),bollAuditMapR176=new Map();let scanLastR176=null;';
 one('function triPlanR166(z){',js+'\nfunction triPlanR166(z){');
 one('triRadarEngineR166=marketRadarR162(syms);','triRadarEngineR166=moneyRadarR168(marketRadarR162,syms);');
 one('const radarPinsR166=triRadarPinsR166(Date.now());','const radarPinsR166=moneyPinsR168(Date.now());');
 one('triRadarTickR166(Date.now());triRadarPaintR166()','triRadarTickR166(Date.now());triRadarPaintR166();moneyPaintR168()');
 one('function halt(){triRadarStopR166();','function halt(){moneyPlansR168.clear();window.vietLiveFootprintR150?.release("TRI168");for(const sym of moneyWatchedR175)window.vietLiveFootprintR150?.release("TRI175:"+sym);moneyWatchedR175.clear();depthHubR176.stop();bollAuditMapR176.clear();scanLastR176=null;moneyMarketAtR175=0;moneyWatchAtR168=0;moneyLastR168=[];triRadarStopR166();');
 one('function triReviewR166(z,now){','function triReviewR166(z,now){return moneyReviewR168(z,now);}\nfunction triReviewLegacyR166(z,now){');
 // AI plan replaces only the outgoing detail, original lifecycle and technical detector remain untouched.
 one('title="R166 · "+title;detail+="\\nAI "+review.score+"/100 · dữ liệu "+review.coverage+"% · RR ròng 1:"+review.rr.toFixed(2);','const p=review.plan;title="R168 · "+title+" · "+p.mode;detail="ENTRY: "+fmt(p.entry)+" · "+p.source+"\\n"+p.targets.map((v,i)=>"TP"+(i+1)+": "+fmt(v)).join("\\n")+"\\nSL: "+fmt(p.sl)+"\\nAI "+review.score+"/100 · dữ liệu "+review.coverage+"% · RR ròng 1:"+review.rr.toFixed(2)+"\\nDòng tiền: "+(review.flow.side===1?"MUA":review.flow.side===-1?"BÁN":"CHƯA RÕ")+" · tham chiếu, chưa khớp";');
 return html;
}
