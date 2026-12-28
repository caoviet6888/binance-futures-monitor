import {sample01} from './main-ema01.mjs';
import {signalIdentity} from './worker.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const span=900000,now=1800000001000,t=now-1000;
const bars=ps=>ps.map((p,i)=>{const o=t+(i+1-ps.length)*span;return [o,p,p,p,p,1,o+span-1]});
const flat=Array(300).fill(100);
for(const sign of [1,-1]){
 const series=flat.map((_,i)=>100+sign*(i<285?1:0));
 const read=(p,prior)=>sample01(bars([...series,100+sign*p]),span,now,prior);
 const first=read(4);
 assert.equal(first.hit,0);assert.ok(sign*(first.a-first.c)>0&&sign*(first.b-first.c)<0);
 assert.equal(read(12,first).hit,sign);
 const next=bars([...series,100+4*sign,100+12*sign]);
 const split=sample01(next,span,now);
 assert.equal(split.side,sign);assert.equal(split.hit,0);
 assert.equal(sample01(next,span,now,{...first,t:t-span}).hit,0);
 assert.equal(read(12).hit,sign);
 assert.equal(read(12,read(12)).hit,0);
 // A retracement back through both lines must also satisfy the slope test.
 const retrace=read(-1,read(12));
 assert.equal(retrace.side,-sign);assert.equal(retrace.hit,-sign);
 const weak=read(1,read(12));
 assert.equal(weak.side,-sign);assert.equal(weak.hit,0);
 assert.equal(sample01(bars([...series,100+12*sign,100+12*sign]),span,now).hit,0);
}
assert.equal(sample01(bars(flat),span,now+span),null);
const html=fs.readFileSync('secure-r9/dist/index.html','utf8');
const start=html.indexOf('window.main07R1='),source=html.slice(start,html.indexOf('window.vrMainRefreshR102?.();',start));
const els=new Map(),element=k=>{if(!els.has(k))els.set(k,{style:{},isConnected:true,querySelector:element,setAttribute(){},after(){}});return els.get(k)};
const calls=[];let socket,tick;
const env={Date:class extends Date{static now(){return now}},BOT07_FRAMES13:['15m'],localStorage:{getItem:()=>null,setItem(){}},
 document:{getElementById:element,createElement:element},setTimeout,clearTimeout,setInterval:f=>{tick=f},clearInterval(){},AbortController,
 WebSocket:class{constructor(){socket=this;this.readyState=1}send(){}close(){}},
 fetch:async()=>({ok:true,json:async()=>bars(flat)}),
 bot07Relay18:{enabled:()=>true,send:async(id,text)=>{assert.equal(signalIdentity({id,text})?.key,id);calls.push(text);return 'SENT'}}};
env.window=env;vm.runInNewContext(source,env);
const bot=env.main07R1;
await bot.start({frames:['15m'],dirs:3,long:['15m'],short:['15m'],resolve:async()=>({syms:['BTCUSDT']})});
await new Promise(setImmediate);tick();
assert.equal(bot.state().covered,1);
element('[data-main-trade-on45]').onclick();
const move=c=>socket.onmessage({data:JSON.stringify({s:'BTCUSDT',e:'kline',E:now,k:{t,i:'15m',o:100,h:105,l:95,c,v:1,T:t+span-1,q:1,n:1,V:1,Q:1,x:false}})});
assert.equal(calls.length,0);move(105);move(104);
assert.match(calls[0],/LONG.*BTCUSDT.*M15\n.*105/);
await new Promise(setImmediate);move(95);move(104);
assert.match(calls[1],/SHORT.*BTCUSDT.*M15\n.*95/);
await new Promise(setImmediate);tick();bot.stop();move(105);
assert.equal(calls.length,2);
console.log('PASS EMA01: same-bar simultaneous and sequential, reject split bars and wrong slope, stale, live WS, relay format, dedup and stop');

// Verify the actual group resolver emitted in the page with independent inputs.
const selection=['btceth','micro','sector:AI','list','custom272:1'];
const scope01={localStorage:{getItem:()=> 'SOL, BTC'},q:()=>({value:'XRP'}),validGroups274:()=>selection,
 main07SelectedR3:()=>({frames:['15m'],long:['15m'],short:[],dirs:1}),main07GetR3:()=>({}),
 customGroups272:[{id:1,syms:['ETHUSDT']}],customKey272:id=>'custom272:'+id,groupLabel271:k=>k,
 checkCustom271:(rec,syms)=>({syms}),deadlineR495:f=>f(),resolveMicro280:()=>Array.from({length:30},(_,i)=>'MICRO'+i+'USDT'),
 window:{vrResolve225:async (key,sector,list)=>key==='btceth'?['BTCUSDT','ETHUSDT']:sector==='AI'?['AIUSDT']:list==='SOL, BTC'?['SOLUSDT','BTCUSDT']:['ETHUSDT']}};
vm.runInNewContext(html.slice(html.indexOf('let manual01=null;'),html.indexOf('function missing276(id)')),scope01);
const resolved=await scope01.main07ConfigR1().resolve();
assert.deepEqual([...resolved.errors],[]);
assert.equal(resolved.syms.length,34);
for(const sym of ['BTCUSDT','ETHUSDT','MICRO29USDT','AIUSDT','SOLUSDT'])assert(resolved.syms.includes(sym));
assert(!resolved.syms.includes('XRPUSDT'));
assert(html.includes("let main07KeyR1=''"));
console.log('PASS BOT01 shared groups, BTC/ETH, Top 30, sector, custom, manual and dedup');
