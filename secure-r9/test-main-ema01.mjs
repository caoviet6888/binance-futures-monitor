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
 assert.equal(sample01(bars([...series,100+4*sign,100+12*sign]),span,now).hit,sign);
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
console.log('PASS EMA01: simultaneous, sequential, stale, live WS, relay format, dedup and stop');
