// BOT15 V0.6: deterministic fusion, no trading or fabricated missing scores.
export function fuse({live,closed,core,options,onchain},now=Date.now()){
 const reasons=[],missing=[],conflicts=[];
 let long=0,short=0,coverage=0;
 const fresh=(t,max)=>Number.isFinite(t)&&t<=now&&now-t<=max;
 const add=(name,w,l,s)=>{coverage+=w;long+=w*l;short+=w*s;reasons.push({name,long:w*l,short:w*s});};
 const clamp=x=>Math.max(0,Math.min(1,x));
 const liveOK=live?.status==='provisional'&&fresh(live.observedAt,30000)&&Number.isFinite(live.spotDelta)&&Number.isFinite(live.futuresDelta);
 if(liveOK){
 add('spot flow',25,clamp(live.spotDelta/.25),clamp(-live.spotDelta/.25));
 add('futures flow',15,clamp(live.futuresDelta/.25),clamp(-live.futuresDelta/.25));
 add('live sweep',20,live.spring&&live.volumePace>=1.5?1:0,live.upthrust&&live.volumePace>=1.5?1:0);
 if(live.spotDelta*live.futuresDelta<-.02)conflicts.push('spot_futures_divergence');
 }else missing.push('LIVE: '+(live?.status||'missing_or_stale'));
 const duration={'1m':60000,'3m':180000,'5m':300000,'15m':900000,'1h':3600000,'4h':14400000}[closed?.interval];
 if(closed?.status==='experimental'&&duration&&fresh(closed.closedAt,duration*2)&&closed.symbol===live?.symbol&&closed.interval===live?.interval){
 const p=closed.patterns||{};
 add('closed candle context',20,p.spring||p.sellAbsorption?1:p.accumulationCandidate?.5:0,p.upthrust||p.buyAbsorption?1:p.distributionCandidate?.5:0);
 }else missing.push('matching closed candle');
 const t=Date.parse(core?.observedAt);
 if(core?.status==='experimental'&&fresh(t,30000)&&core.symbol===live?.symbol&&Number.isFinite(core.imbalance)){
 add('order book',20,clamp(core.imbalance/.4),clamp(-core.imbalance/.4));
 }else missing.push('fresh order book');
 const ready=liveOK&&!live.early&&coverage>=80&&!conflicts.length;
 const signal=ready&&long>=75&&long-short>=25&&live.spotDelta>.1?'LONG_WATCH':ready&&short>=75&&short-long>=25&&live.spotDelta<-.1?'SHORT_WATCH':'WAIT';
 return {version:'1.2',liveStatus:live?.status??'missing',early:live?.early??false,symbol:live?.symbol,interval:live?.interval,observedAt:now,signal,long:Math.round(long),short:Math.round(short),coverage,missing,conflicts,reasons,context:{options:options?.expiries?.length??null,onchain:onchain?.status??'missing'},warning:'Heuristic score, not probability; no execution'};
}
