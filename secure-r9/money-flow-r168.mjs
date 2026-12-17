export function moneyRadarR168(make,symbols){
 const base=make(symbols),allowed=new Set(symbols),tape=new Map();let atRank=0,ranked=[];
 function ingest(batch,now){const n=base.ingest(batch,now);for(const x of Array.isArray(batch)?batch:[]){if(!allowed.has(x?.s)||x.e!=='24hrMiniTicker'||[x.E,x.c,x.q].some(v=>v==null||v===''))continue;const at=+x.E,p=+x.c,q=+x.q;if(![at,p,q].every(Number.isFinite)||p<=0||q<0||at>now+1000||now-at>15000)continue;const old=tape.get(x.s);if(old&&at<=old.at)continue;let h=old&&at-old.at<=15000?old.h.filter(y=>at-y.at<=90000):[];if(!h.length||at-h.at(-1).at>=4000)h.push({at,p,q});tape.set(x.s,{at,p,q,h});}return n}
 function info(now,long,short){const v=base.info(now,long,short);if(now-atRank>=5000){atRank=now;ranked=[];for(const [sym,x] of tape){if(now-x.at>15000||x.at>now+1000)continue;const old=x.h.find(y=>x.at-y.at>=55000&&x.at-y.at<=70000);if(!old||old.q<=0)continue;const move=100*(x.p/old.p-1),change=100*(x.q/old.q-1);if(Math.abs(move)<=.35&&change>0)ranked.push({sym,move,change,at:x.at});}ranked.sort((a,b)=>b.change-a.change);}return {...v,quiet:ranked.filter(x=>now-x.at<=15000).slice(0,30)}}
 return {ingest,info};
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
 const fp=window.vietLiveFootprintR150?.snapshot(sym,now)?.['30s'],ofi=window.vietOrderFlowR139?.snapshot(sym,now),market=window.vietMarketR143?.cached(sym,now);
 return moneyFlowR168(b,fp,ofi,market,now);
}

export function moneyReviewR168(z,now){
 if(!z?.owners251?.some(id=>['smartmacd','smartema','boll'].includes(id)))return null;
 const b=triBrainR166(z.sym,z.tf,now),hs=['15m','1h','4h','1d'].filter(tf=>span239(tf)>span239(z.tf)).map(tf=>triBrainR166(z.sym,tf,now)?.longScore).filter(Number.isFinite),f=moneySnapshotR168(z.sym,now,b);
 const threshold=window.vietThresholdR173?.(z.boll266?'boll':crossingOwner262(z.kind))??65;
 const id=crossIdentity248(z),q=z.boll266?bollQuote266(z,quotes.get(z.sym)):quotes.get(z.sym),raw=cache.get(z.sym+' '+z.tf)?.closed252,expiry=(z.lockedAt||z.detectedAt||0)+Math.min(span239(z.tf)*2,1800000);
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

export function moneyRankR168(info,now){
 const candidates=new Map();for(const x of info.shortlist||[])candidates.set(x.sym,{...x,quiet:false});for(const x of info.quiet||[])if(!candidates.has(x.sym))candidates.set(x.sym,{...x,quiet:true,score:0,side:0});
 // Existing cache only; no extra kline REST for ranking.
 const rows=[];for(const x of candidates.values()){let b=null;for(const tf of ['1m','3m','5m','15m']){b=triBrainR166(x.sym,tf,now);if(b)break}
 const f=moneySnapshotR168(x.sym,now,b);rows.push({...x,flow:f,priority:f.side?100+(f.strength||0)+(f.live!==null?20:0):x.quiet?15:x.score});}
 return rows.sort((a,b)=>b.priority-a.priority||a.sym.localeCompare(b.sym));
}

export function moneyWatchR168(rows,now){
 if(now-moneyWatchAtR168<60000)return;moneyWatchAtR168=now;
 const hub=window.vietLiveFootprintR150;if(!hub)return;hub.release('TRI168');
 const quiet=rows.filter(x=>x.quiet),active=rows.filter(x=>!x.quiet),pool=[...quiet.slice(0,2),...active.slice(0,4)];
 for(const r of pool)hub.watch(r.sym,'TRI168',75000);
 // Reuse market context budget: only one selected symbol per minute, shared provider enforces its own limits.
 if(pool.length)window.vietMarketR143?.ensure(pool[Math.floor(now/60000)%pool.length].sym,now);
}

export function moneyPinsR168(now){
 triRadarTickR166(now);if(!triRadarEngineR166)return [];
 const info=triRadarEngineR166.info(now,true,true),rows=moneyRankR168(info,now);moneyWatchR168(rows,now);moneyLastR168=rows;
 const lanes=[];for(const id of ['smartmacd','smartema','boll'])for(const side of [1,-1])if(active&&requested274.has(id)&&botMask249.has(id)&&dirAllowed267(id,side)&&activeSideFramesR44[id]?.[side===1?'long':'short']?.length){
 const allowed=rows.filter(x=>botUniverse274.get(id)?.has(x.sym));
 lanes.push([...allowed.filter(x=>x.flow.side===side),...allowed.filter(x=>!x.flow.side&&(x.side===side||x.quiet))]);}
 const out=[];for(let n=0;n<130&&out.length<12;n++)for(const lane of lanes){const s=lane[n]?.sym;if(s&&!out.includes(s)&&out.length<12)out.push(s)}
 return out;
}

export function moneyPaintR168(){
 if(!triRadarEngineR166)return;const now=Date.now();if(now-moneyPaintAtR168>=5000){moneyPaintAtR168=now;moneyLastR168=moneyRankR168(triRadarEngineR166.info(now,true,true),now);moneyWatchR168(moneyLastR168,now);}
 for(const id of ['smartmacd','smartema','boll']){const cell=botButtons249.get(id)?.parentElement;if(!cell)continue;let d=cell.querySelector('[data-money-r168]');if(!d){d=document.createElement('details');d.setAttribute('data-money-r168','');const h=document.createElement('summary'),pre=document.createElement('pre');h.textContent='R168 · AI DÒNG TIỀN / RADAR';pre.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;max-height:220px;overflow:auto;font-size:11px';d.append(h,pre);cell.append(d)}
 if(!d.open)continue;const rows=moneyLastR168.filter(r=>botUniverse274.get(id)?.has(r.sym)),f=rows.filter(r=>r.flow.side),lines=['AI có dấu dòng tiền '+f.length+'/'+rows.length+' ứng viên · dữ liệu không có = N/A','LONG '+f.filter(r=>r.flow.side===1).length+' / SHORT '+f.filter(r=>r.flow.side===-1).length,'Co động giá + thay đổi KL 24h chỉ là proxy, không phải dòng tiền ròng.'];
 for(const r of rows.slice(0,12)){const x=r.flow,fmt=v=>Number.isFinite(v)?v.toFixed(1)+'%':'N/A';lines.push(r.sym+' · '+(x.side===1?'MUA':x.side===-1?'BÁN':'SƠ LỌC')+' · '+(r.quiet?'TÍCH LŨY? ':'')+'FP '+fmt(x.live)+' / CVD nến '+fmt(x.bar)+' / OFI '+fmt(x.book)+' / OI '+fmt(x.oi)+' / Funding '+fmt(x.funding))}
 const txt=lines.join('\n');if(d.lastElementChild.textContent!==txt)d.lastElementChild.textContent=txt;}
}

export function applyMoneyR168(html){
 moneySelfTestR168();
 const one=(a,b)=>{if(html.split(a).length!==2)throw Error('R168 anchor '+a.slice(0,90)+' '+(html.split(a).length-1));html=html.replace(a,()=>b)};
 const js=[moneyRadarR168,moneyFlowR168,moneyPlanR168,moneyQualityR168,moneyLifeR168,moneySnapshotR168,moneyReviewR168,moneyRankR168,moneyWatchR168,moneyPinsR168,moneyPaintR168].map(f=>f.toString()).join('\n')+'\nconst moneyPlansR168=new Map();let moneyWatchAtR168=0,moneyPaintAtR168=0,moneyLastR168=[];';
 one('function triPlanR166(z){',js+'\nfunction triPlanR166(z){');
 one('triRadarEngineR166=marketRadarR162(syms);','triRadarEngineR166=moneyRadarR168(marketRadarR162,syms);');
 one('const radarPinsR166=triRadarPinsR166(Date.now());','const radarPinsR166=moneyPinsR168(Date.now());');
 one('triRadarTickR166(Date.now());triRadarPaintR166()','triRadarTickR166(Date.now());triRadarPaintR166();moneyPaintR168()');
 one('function halt(){triRadarStopR166();','function halt(){moneyPlansR168.clear();window.vietLiveFootprintR150?.release("TRI168");moneyWatchAtR168=0;moneyLastR168=[];triRadarStopR166();');
 one('function triReviewR166(z,now){','function triReviewR166(z,now){return moneyReviewR168(z,now);}\nfunction triReviewLegacyR166(z,now){');
 // AI plan replaces only the outgoing detail, original lifecycle and technical detector remain untouched.
 one('title="R166 · "+title;detail+="\\nAI "+review.score+"/100 · dữ liệu "+review.coverage+"% · RR ròng 1:"+review.rr.toFixed(2);','const p=review.plan;title="R168 · "+title+" · "+p.mode;detail="ENTRY: "+fmt(p.entry)+" · "+p.source+"\\n"+p.targets.map((v,i)=>"TP"+(i+1)+": "+fmt(v)).join("\\n")+"\\nSL: "+fmt(p.sl)+"\\nAI "+review.score+"/100 · dữ liệu "+review.coverage+"% · RR ròng 1:"+review.rr.toFixed(2)+"\\nDòng tiền: "+(review.flow.side===1?"MUA":review.flow.side===-1?"BÁN":"CHƯA RÕ")+" · tham chiếu, chưa khớp";');
 return html;
}
