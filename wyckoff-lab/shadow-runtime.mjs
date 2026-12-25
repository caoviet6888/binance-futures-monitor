// Explicit host bridge: no exchange requests, no fabricated flow.
import {Sequence} from './sequence.mjs';
import {Master} from './master.mjs';
export class ShadowRuntime {
 constructor(){this.reset();}
 reset(){this.sequence=new Sequence();this.master=new Master();this.last=new Map();}
 feed(event,now=Date.now()){
 const {symbol,candles,flow}=event??{};
 if(!['BTCUSDT','ETHUSDT'].includes(symbol))return {status:'UNKNOWN'};
 if(!Array.isArray(candles)||!Number.isSafeInteger(flow?.ts)||now-flow.ts<0||now-flow.ts>5000){this.clear(symbol);return {status:'UNKNOWN'};}
 if(flow.ts<=(this.last.get(symbol)??-1))return {status:'IGNORED'};
 this.last.set(symbol,flow.ts);
 const stages={};for(const side of ['LONG','SHORT'])stages[side]=this.sequence.feed(symbol,side,candles,flow.ts,flow);
 if(Object.values(stages).some(s=>['RESET','INVALIDATED'].includes(s))){this.clear(symbol);return {status:'RESET',stages};}
 const active=Object.entries(stages).filter(([,s])=>['STOP','TURN','START_CANDIDATE'].includes(s));
 if(active.length>1){this.clear(symbol);return {status:'CONFLICT',stages};}
 if(active.length===1){const [side,stage]=active[0];this.master.ingest({symbol,method:6,side,stage:stage==='START_CANDIDATE'?'START':stage,tf:'LIVE',ts:flow.ts,price:flow.price});}
 return {status:'SHADOW_ONLY',stages,master:this.master.evaluate(symbol,flow.ts)};
 }
 clear(symbol){for(const side of ['LONG','SHORT'])this.sequence.states.delete(symbol+':'+side);for(const [key,v] of this.master.signals)if(v.symbol===symbol)this.master.signals.delete(key);this.master.first.delete(symbol);this.master.last.delete(symbol);}
}
