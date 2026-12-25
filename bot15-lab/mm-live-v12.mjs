// V0.3: synchronized live candle flow, provisional alerts only.
const intervals=['1m','3m','5m','15m','1h','4h'];
export function liveSignal(spot,futures,now=Date.now()){
 if(!Array.isArray(spot)||!Array.isArray(futures)||spot.length<21||futures.length<21)return {status:'insufficient'};
 const s=spot.at(-1),f=futures.at(-1);
 if(s[0]!==f[0]||s[6]!==f[6]||now<s[0]||now>s[6])return {status:'unsynchronized'};
 const elapsed=(now-s[0])/(s[6]-s[0]+1);
 if(now-s[0]<5000)return {status:'warming',elapsed};
 const flow=k=>+k[7]>0?(2*+k[10]-+k[7])/+k[7]:NaN;
 const sd=flow(s),fd=flow(f),range=+s[2]-+s[3];
 const baseline=spot.slice(-21,-1).reduce((a,k)=>a+ +k[7],0)/20;
 const pace=+s[7]/(baseline*Math.max(elapsed,.05)),pos=range>0?(+s[4]-+s[3])/range:.5;
 if(![sd,fd,pace,pos].every(Number.isFinite))return {status:'invalid'};
 const low=Math.min(...spot.slice(-21,-1).map(k=>+k[3])),high=Math.max(...spot.slice(-21,-1).map(k=>+k[2]));
 const spring=+s[3]<low&&+s[4]>low&&pos>.65;
 const upthrust=+s[2]>high&&+s[4]<high&&pos<.35;
 const sellAbsorption=sd<-.15&&pos>.7&&pace>=1.5;
 const buyAbsorption=sd>.15&&pos<.3&&pace>=1.5;
 const long=spring&&sd>.1&&fd>.05&&pace>=1.5;
 const short=upthrust&&sd<-.1&&fd<-.05&&pace>=1.5;
 return {status:'provisional',early:elapsed<.15,elapsed,spotDelta:sd,futuresDelta:fd,volumePace:pace,spring,upthrust,sellAbsorption,buyAbsorption,signal:long?'LONG_WATCH':short?'SHORT_WATCH':'WAIT',flowType:fd>.15&&sd<=0?'futures_buy_without_spot_confirmation':fd<-.15&&sd>=0?'futures_sell_without_spot_confirmation':'mixed_or_aligned',candleOpen:s[0]};
}
export async function scanLive(symbol='BTCUSDT',interval='5m',signal){
 if(!['BTCUSDT','ETHUSDT'].includes(symbol)||!intervals.includes(interval))throw Error('Unsupported market');
 const q='?symbol='+symbol+'&interval='+interval+'&limit=21';
 const get=async u=>{const r=await fetch(u,{signal,cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status);return r.json()};
 const [s,f]=await Promise.all([get('https://api.binance.com/api/v3/klines'+q),get('https://fapi.binance.com/fapi/v1/klines'+q)]);
 return {...liveSignal(s,f),symbol,interval,observedAt:Date.now()};
}
