import {sample01,stc01} from './main-ema01.mjs';
import {signalIdentity} from './worker.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const span=900000,now=1800000001000,t=now-1000;
const bars=ps=>ps.map((p,i)=>{const o=t+(i+1-ps.length)*span;return [o,p,p,p,p,1,o+span-1]});
const flat=Array(300).fill(100);
const series=Array.from({length:300},(_,i)=>i<250?100+3*Math.sin(i/6):i<285?110-(i-250)*.5:92.5);
const sequence=(sign,n)=>series.concat(Array.from({length:n},(_,i)=>93+i*1.5)).map(v=>100+sign*(v-100));
for(const sign of [1,-1]){
 const read=(n,vol=1,prior)=>{
  const r=bars(sequence(sign,n));r.at(-1)[5]=vol;
  return sample01(r,span,now,prior)
 };
 assert.equal(read(2).arm,sign);
 assert.equal(read(2).hit,0);
 const before=read(6),first=read(7);
 assert.equal(before.arm,sign);assert.equal(before.color,sign);
 assert.equal(first.hit,sign);assert.equal(first.color,sign);
 assert.ok((first.dif-first.dea)*sign>0&&(first.rsi-50)*sign>0);
 const closes=sequence(sign,7);
 for(const n of [20,50])assert.ok(Math.abs(first[n===20?'b':'c']-closes.slice(-n).reduce((x,y)=>x+y)/n)<1e-9);
 assert.equal(read(7,.99).hit,0);assert.equal(read(7,0).hit,0);
 assert.equal(read(7,2,first).hit,0);
 assert.equal(read(8).hit,0);
 const reverse=sample01(bars(sequence(sign,6).concat(100-sign*30)),span,now);
 assert.notEqual(reverse.arm,sign);assert.notEqual(reverse.hit,sign);
 assert.equal(read(7,NaN),null);
 assert.equal(first.stc,stc01(closes).values.at(-1));
}
assert.equal(sample01(bars(flat),span,now+span),null);
assert.equal(sample01(bars(flat),span,now).hit,0);
const html=fs.readFileSync('secure-r9/dist/index.html','utf8');
assert.ok(html.includes("STC:'STC'")&&html.includes('STC:[25,75]'));
const pos=html.lastIndexOf('function advanced92(');
const fn=html.slice(pos,html.indexOf('function ',html.indexOf('return {STC:',pos)));
const advanced=new Function('window',fn.slice(0,fn.lastIndexOf('}')+1)+';return advanced92')({opt67:()=>[14]});
const closes01=sequence(1,7);
assert.deepEqual([...advanced(bars(closes01),{flags:{STC:true}}).STC[0]],stc01(closes01).values);
const start=html.indexOf('window.main07R1='),source=html.slice(start,html.indexOf('window.vrMainRefreshR102?.();',start));
const els=new Map(),element=k=>{if(!els.has(k))els.set(k,{style:{},isConnected:true,querySelector:element,setAttribute(){},after(){}});return els.get(k)};
for(const sign of [1,-1]){
const calls=[];let socket,tick;
const env={Date:class extends Date{static now(){return now}},BOT07_FRAMES13:['15m'],localStorage:{getItem:()=>null,setItem(){}},
 document:{getElementById:element,createElement:element},setTimeout,clearTimeout,setInterval:f=>{tick=f},clearInterval(){},AbortController,
 WebSocket:class{constructor(){socket=this;this.readyState=1}send(){}close(){}},
 fetch:async()=>({ok:true,json:async()=>bars(sequence(sign,6).concat(100+sign*.5))}),
 bot07Relay18:{enabled:()=>true,send:async(id,text)=>{assert.equal(signalIdentity({id,text})?.key,id);calls.push(text);return 'SENT'}}};
env.window=env;vm.runInNewContext(source,env);
const bot=env.main07R1;
await bot.start({frames:['15m'],dirs:3,long:['15m'],short:['15m'],resolve:async()=>({syms:['BTCUSDT']})});
await new Promise(setImmediate);tick();
assert.equal(bot.state().covered,1);
element('[data-main-trade-on45]').onclick();
const move=c=>socket.onmessage({data:JSON.stringify({s:'BTCUSDT',e:'kline',E:now,k:{t,i:'15m',o:100,h:105,l:95,c,v:1,T:t+span-1,q:1,n:1,V:1,Q:1,x:false}})});
assert.equal(calls.length,0);move(100+2*sign);move(100+3*sign);
await new Promise(setImmediate);tick();
assert.equal(calls.length,1);
assert.ok(calls[0].includes(sign===1?'LONG':'SHORT'));
assert.match(calls[0],/BTCUSDT · M15\nEMA9 × SMA20 .* SMA50 · MACD RSI VOL STC/);
bot.stop();move(105);assert.equal(calls.length,1);
}
console.log('PASS BOT01 V2 mirrored multi-bar touch, reversal, volume, MACD RSI STC, V190, WS and Telegram dedup');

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
