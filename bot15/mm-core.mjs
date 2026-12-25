/* BOT15 v0.1: isolated public-data prototype; no orders */
export function evaluate({spot,futures,depth,oi}) {
 const n=x=>Number(x), sum=a=>a.reduce((s,x)=>s+x,0);
 const flow=a=>{const v=sum(a.map(t=>n(t.p)*n(t.q)));return v?sum(a.map(t=>(t.m?-1:1)*n(t.p)*n(t.q)))/v:0};
 if(!spot?.length||!futures?.length||!depth?.bids?.length||!depth?.asks?.length||oi?.length<2)return {status:'insufficient'};
 const s=flow(spot), f=flow(futures), mid=(n(depth.bids[0][0])+n(depth.asks[0][0]))/2;
 const value=a=>sum(a.filter(t=>Math.abs(n(t[0])/mid-1)<=.002).map(t=>n(t[0])*n(t[1])));
 const b=value(depth.bids),a=value(depth.asks), imbalance=(b-a)/(b+a||1);
 const change=n(oi.at(-1).sumOpenInterest)/n(oi[0].sumOpenInterest)-1;
 const priceChange=n(spot.at(-1).p)/n(spot[0].p)-1;
 const clamp=x=>Math.max(0,Math.min(1,x));
 const score=d=>Math.round(25*clamp(d*s/.25)+20*clamp(d*f/.25)+15*clamp(d*imbalance/.4)+10*clamp(d*priceChange/.002)*(change>0?1:0));
 const long=score(1),short=score(-1);
 return {status:'experimental',long,short,maxScore:70,spotFlow:s,futuresFlow:f,imbalance,oiChange:change,priceChange,signal:Math.max(long,short)>=55&&Math.abs(long-short)>=15?(long>short?'LONG_WATCH':'SHORT_WATCH'):'WAIT',missing:['absorption history','liquidations','options','on-chain']};
}
export async function scan(symbol='BTCUSDT',signal){
 if(!['BTCUSDT','ETHUSDT'].includes(symbol))throw Error('Prototype supports BTC and ETH only');
 const get=async url=>{const r=await fetch(url,{signal,cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status);return r.json()};
 const q='symbol='+symbol, end=Date.now(), start=end-60000;
 const [spot,futures,depth,oi]=await Promise.all([
 get('https://api.binance.com/api/v3/aggTrades?'+q+'&startTime='+start+'&endTime='+end+'&limit=1000'),
 get('https://fapi.binance.com/fapi/v1/aggTrades?'+q+'&startTime='+start+'&endTime='+end+'&limit=1000'),
 get('https://fapi.binance.com/fapi/v1/depth?'+q+'&limit=100'),
 get('https://fapi.binance.com/futures/data/openInterestHist?'+q+'&period=5m&limit=2')]);
 if(spot.length>=1000||futures.length>=1000){const mid=(+depth.bids[0][0]+ +depth.asks[0][0])/2;const value=a=>a.filter(t=>Math.abs(+t[0]/mid-1)<=.002).reduce((s,t)=>s+ +t[0]* +t[1],0);const b=value(depth.bids),a=value(depth.asks);return {status:'experimental',symbol,observedAt:new Date().toISOString(),imbalance:(b-a)/(b+a||1),tradeWindow:'truncated',spotFlow:null,futuresFlow:null};}
 return {...evaluate({spot,futures,depth,oi}),symbol,observedAt:new Date().toISOString()};
}
