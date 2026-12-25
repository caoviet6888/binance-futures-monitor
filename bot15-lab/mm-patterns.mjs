// BOT15 V0.2: closed-candle pattern candidates, not attributed to specific MM.
export function patterns(rows){
 if(!Array.isArray(rows)||rows.length<22)return {status:'insufficient'};
 const bars=rows.slice(0,-1).map(k=>({o:+k[1],h:+k[2],l:+k[3],c:+k[4],v:+k[7],buy:+k[10]}));
 if(bars.some(b=>!Object.values(b).every(Number.isFinite)||b.v<=0||b.h<b.l))return {status:'invalid'};
 const x=bars.at(-1), prev=bars.slice(-21,-1), mean=(a)=>a.reduce((s,v)=>s+v,0)/a.length;
 const low=Math.min(...prev.map(b=>b.l)),high=Math.max(...prev.map(b=>b.h)),range=x.h-x.l;
 const relativeVolume=x.v/mean(prev.map(b=>b.v)),delta=(2*x.buy-x.v)/x.v;
 const closePosition=range?(x.c-x.l)/range:.5;
 const recent=bars.slice(-5), drift=recent.at(-1).c/recent[0].o-1;
 const flow=recent.reduce((s,b)=>s+2*b.buy-b.v,0)/recent.reduce((s,b)=>s+b.v,0);
 const atr=mean(prev.map(b=>b.h-b.l));
 const flat=Math.abs(drift)*x.c<atr;
 return {status:'experimental',relativeVolume,delta,flow,closePosition,patterns:{
 sellAbsorption:relativeVolume>=1.5&&delta<-.15&&closePosition>.65,
 buyAbsorption:relativeVolume>=1.5&&delta>.15&&closePosition<.35,
 spring:x.l<low&&x.c>low&&closePosition>.6&&relativeVolume>=1.5,
 upthrust:x.h>high&&x.c<high&&closePosition<.4&&relativeVolume>=1.5,
 accumulationCandidate:flat&&flow>.12,
 distributionCandidate:flat&&flow<-.12},closedAt:+rows.at(-2)[6]};
}
export async function scanPatterns(symbol='BTCUSDT',interval='5m',signal){
 if(!['BTCUSDT','ETHUSDT'].includes(symbol)||!['1m','3m','5m','15m','1h','4h'].includes(interval))throw Error('Unsupported symbol or interval');
 const r=await fetch('https://api.binance.com/api/v3/klines?symbol='+symbol+'&interval='+interval+'&limit=61',{signal,cache:'no-store'});
 if(!r.ok)throw Error('HTTP '+r.status);
 return {...patterns(await r.json()),symbol,interval};
}
