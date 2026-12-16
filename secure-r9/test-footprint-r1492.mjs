import assert from 'node:assert/strict';
import {orderFlowEngine as main} from './order-flow-r139.mjs';
import {orderFlowEngine as bot10} from './bot10-public/footprint-r1483.mjs';
const t=1800000000000,row=(id,T)=>({a:id,T,p:'100',q:'1',m:id%2===0});
for(const make of [main,bot10]){
 const e=make();let calls=0;
 const recent=Array.from({length:1000},(_,i)=>row(2000+i,t-10000+i*10));
 const prior=Array.from({length:1000},(_,i)=>row(1000+i,t-40000+i*30));
 const ok=await e.collect(async path=>{calls++;return path.includes('fromId=1000')?prior:recent},'BTCUSDT',()=>t);
 assert.equal(calls,2);assert.equal(ok.complete,true);assert.equal(ok.pages,2);assert(ok.count>1000);
 const short=await e.collect(async path=>path.includes('fromId')?Array.from({length:1000},(_,i)=>row(1000+i,t-19000+i*9)):recent,'BTCUSDT',()=>t);
 assert.equal(short.complete,false);assert.equal(short.truncated,true);
 const gap=recent.slice();gap[25]={...gap[25],a:gap[24].a};assert.equal(await e.collect(async()=>gap,'BTCUSDT',()=>t),null);
}
console.log('R149.2 Footprint bounded pagination, truncation and invalid sequence PASS (both readers)');
