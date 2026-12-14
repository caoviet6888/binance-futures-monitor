import assert from 'node:assert/strict';
import {tradfi52Engine,applyTradfi52R1} from './tradfi52-r1.mjs';
import {radarIdentity09} from './worker.mjs';
const E=tradfi52Engine(),now=Date.UTC(2026,11,14,12),end=Math.floor(now/E.DAY)*E.DAY;
const rows=Array.from({length:364},(_,i)=>[end-(364-i)*E.DAY,100,120,80,100,10,0,0,0,6]);
assert.equal(E.universe({symbols:[{symbol:'AAPLUSDT',status:'TRADING',quoteAsset:'USDT',contractType:'TRADIFI_PERPETUAL'},{symbol:'BTCUSDT',status:'TRADING',quoteAsset:'USDT',contractType:'PERPETUAL'}]}).length,1);
assert.deepEqual(E.bounds(rows,now),{ok:true,high:120,low:80,count:364,start:end-364*E.DAY,end});
assert.equal(E.bounds(rows.slice(1),now).ok,false);
assert.equal(E.bounds([...rows.slice(1),rows[1]],now).ok,false);
assert.equal(E.bounds([...rows,[end,100,200,1,100]],now).high,120);
const b=E.bounds(rows,now);
assert.deepEqual(E.classify(118,b).events,['NEAR HIGH']);assert.deepEqual(E.classify(81,b).events,['NEAR LOW']);
assert.deepEqual(E.classify(121,b).events,['BREAK HIGH']);assert.deepEqual(E.classify(79,b).events,['BREAK LOW']);
assert.ok(E.classify(119,b,3,[[0,119,125,117,119]]).events.includes('FALSE BREAK HIGH'));
assert.equal(E.classify(100,b).events.length,0);assert.equal(E.classify(100,{ok:false}),null);
assert.equal(E.flow(rows),20);
const id='bot09:AAPLUSDT:NEAR_HIGH:120',text='AAPLUSDT · BOT 09 · TRADFI 52W\nNEAR HIGH\nLIVE: 118';
assert.deepEqual(radarIdentity09({id,text}),{kind:'entry',key:id});
assert.equal(radarIdentity09({id,text:'fake'}),null);
assert.ok(applyTradfi52R1('<div id="vr249controls"></div>').includes('bot09Tradfi52R1'));
console.log('BOT09 tests passed');

import {mapping09,summarizeUnderlying09,history09} from './tradfi52-source-r2.mjs';
assert.equal(mapping09('AAPLUSDT').exchange,'NASDAQ');assert.equal(mapping09('NFLXUSDT').exchange,'NASDAQ');assert.equal(mapping09('XOMUSDT').exchange,'NYSE');assert.equal(mapping09('DELLUSDT').exchange,'NYSE');assert.equal(mapping09('UNKNOWNSYMBOLUSDT'),null);
const stockValues=[];for(let d=0;d<430;d++){const t=now-d*86400000,dt=new Date(t);if(dt.getUTCDay()!==0&&dt.getUTCDay()!==6)stockValues.push({datetime:dt.toISOString().slice(0,10),high:'120',low:'80',close:'100'});}
const payload={meta:{symbol:'AAPL',exchange:'NASDAQ',currency:'USD'},values:stockValues};
const ref=summarizeUnderlying09(payload,mapping09('AAPLUSDT'),now);assert.equal(ref.ok,true);assert.equal(ref.high,120);assert.equal(ref.price,100);assert.ok(ref.count>=220&&ref.count<364);
assert.equal(summarizeUnderlying09({...payload,values:stockValues.slice(0,100)},mapping09('AAPLUSDT'),now).ok,false);
assert.equal(summarizeUnderlying09({...payload,meta:{...payload.meta,currency:'EUR'}},mapping09('AAPLUSDT'),now).ok,false);
const mem=new Map(),store={get:async k=>mem.get(k),put:async(k,v)=>mem.set(k,v),transaction:async cb=>cb(store)};
let calls=0;const getMock=async (url,opts)=>{calls++;assert.equal(url.hostname,'api.twelvedata.com');assert.equal(url.searchParams.get('adjust'),'splits');assert.equal(url.searchParams.has('apikey'),false);assert.equal(opts.headers.Authorization,'apikey mock');return new Response(JSON.stringify(payload))};
const req=new Request('https://internal/bot09-history?symbol=AAPLUSDT');assert.equal((await history09(req,{},store,getMock,now)).status,503);
assert.equal((await (await history09(req,{TWELVE_DATA_API_KEY:'mock'},store,getMock,now)).json()).ok,true);
assert.equal((await (await history09(req,{TWELVE_DATA_API_KEY:'mock'},store,getMock,now)).json()).ok,true);assert.equal(calls,1);
console.log('BOT09 R2 mapping, coverage, key guard and cache tests passed.');

const badReq=new Request('https://internal/bot09-history?symbol=MSFTUSDT');
const bad=await history09(badReq,{TWELVE_DATA_API_KEY:'do-not-display'},store,async()=>new Response(JSON.stringify({code:401,status:'error',message:'do-not-display'}),{status:401}),now);
assert.equal(bad.status,401);const badText=await bad.text();assert.ok(badText.includes('PROVIDER_401'));assert.ok(!badText.includes('do-not-display'));
const throttled=await history09(badReq,{TWELVE_DATA_API_KEY:'mock'},store,async()=>new Response(JSON.stringify({code:429}),{status:429}),now);assert.equal(throttled.status,429);
const malformed=await history09(badReq,{TWELVE_DATA_API_KEY:'mock'},store,async()=>new Response('oops',{status:502}),now);assert.equal(malformed.status,502);assert.equal((await malformed.json()).code,'NON_JSON');
console.log('BOT09 R2.1 provider diagnostic tests passed.');

const network=await history09(badReq,{TWELVE_DATA_API_KEY:'mock'},store,async()=>{throw new TypeError('Illegal invocation: secret must not appear')},now);
const net=await network.json();assert.equal(net.code,'FETCH_INVOCATION');assert.ok(!JSON.stringify(net).includes('secret must not appear'));
const redirect=await history09(badReq,{TWELVE_DATA_API_KEY:'mock'},store,async()=>new Response(null,{status:302,headers:{Location:'https://example.com'}}),now);
assert.equal((await redirect.json()).code,'REDIRECT');
const invalid=await history09(badReq,{TWELVE_DATA_API_KEY:'abc def'},store,getMock,now);assert.equal(invalid.status,401);assert.equal((await invalid.json()).code,'KEY_FORMAT');
const defaultReq=new Request('https://internal/bot09-history?symbol=NVDAUSDT');
const defaultPayload={...payload,meta:{...payload.meta,symbol:'NVDA'}};
const previousFetch=globalThis.fetch;
try{globalThis.fetch=function(url,opts){assert.equal(this,globalThis);assert.equal(typeof url,'string');assert.equal(opts.redirect,'manual');return Promise.resolve(new Response(JSON.stringify(defaultPayload)))};const response=await history09(defaultReq,{TWELVE_DATA_API_KEY:'mock'},store,undefined,now+60000);assert.equal((await response.json()).ok,true)}finally{globalThis.fetch=previousFetch}
console.log('BOT09 R2.2 fetch binding, redirect guard and stage diagnostics passed.');
