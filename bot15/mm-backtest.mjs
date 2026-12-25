// V0.8 closed-candle pattern baseline only, not a replay of live MTF/orderbook.
import {patterns} from './mm-patterns.mjs';
export function backtest(rows,{stopPct=.01,targetPct=.02,fee=.0005,slippage=.0002,initial=1000,maxBars=24}={}){
 if(!Array.isArray(rows)||rows.length<24||![stopPct,targetPct,fee,slippage,initial,maxBars].every(Number.isFinite)||stopPct<=0||stopPct>=1||targetPct<=0||targetPct>=1||fee<0||slippage<0||initial<=0||maxBars<1)throw Error('Invalid inputs');
 const bars=rows.slice(0,-1);
 if(bars.some((b,i)=>![b[0],b[1],b[2],b[3],b[4],b[6],b[7],b[10]].every(x=>Number.isFinite(+x))||+b[3]<=0||+b[2]<+b[3]||(i&&+b[0]<=+bars[i-1][0])))throw Error('Invalid candle sequence');
 let equity=initial,peak=initial,drawdown=0,pos=null;
 const trades=[];
 for(let i=21;i<bars.length;i++){
 const b=bars[i],o=+b[1],h=+b[2],l=+b[3],c=+b[4];
 if(!pos){
 const p=patterns(rows.slice(Math.max(0,i-61),i+1)).patterns;
 if(p){const long=p.spring||p.sellAbsorption,short=p.upthrust||p.buyAbsorption;
 if(long!==short){const d=long?1:-1,entry=o*(1+d*slippage);pos={d,entry,i,stop:entry*(1-d*stopPct),target:entry*(1+d*targetPct),time:+b[0]};}}
 }
 if(!pos)continue;
 const {d,entry,stop,target}=pos;
 const hitStop=d===1?l<=stop:h>=stop,hitTarget=d===1?h>=target:l<=target;
 const raw=hitStop?(d===1?Math.min(o,stop):Math.max(o,stop)):hitTarget?target:i-pos.i+1>=maxBars||i===bars.length-1?c:null;
 if(raw!==null){
 const exit=raw*(1-d*slippage),ret=d*(exit-entry)/entry-fee*(1+exit/entry);
 equity*=1+ret;peak=Math.max(peak,equity);drawdown=Math.max(drawdown,1-equity/peak);
 trades.push({side:d===1?'LONG':'SHORT',entry,exit,entryTime:pos.time,exitTime:+b[6],returnPct:ret*100,reason:hitStop?'SL':hitTarget?'TP':'TIME',equity});pos=null;
 }
 }
 const wins=trades.filter(t=>t.returnPct>0),losses=trades.filter(t=>t.returnPct<0);
 const grossWin=wins.reduce((a,t)=>a+t.returnPct,0),grossLoss=-losses.reduce((a,t)=>a+t.returnPct,0);
 return {scope:'closed-candle pattern baseline',initial,equity,returnPct:(equity/initial-1)*100,closedTradeDrawdownPct:drawdown*100,trades:trades.length,winRate:trades.length?wins.length/trades.length*100:null,profitFactor:grossLoss?grossWin/grossLoss:null,journal:trades,assumptions:'1x full equity notional, next open entry, stop first on ambiguous bars, no funding, no intratrade drawdown, no live orderbook or MTF replay'};
}
