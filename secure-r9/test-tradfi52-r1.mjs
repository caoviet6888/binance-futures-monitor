import assert from 'node:assert/strict';
import {tradfi52Engine,applyTradfi52R1} from './tradfi52-r1.mjs';
import {radarIdentity09,normalizeRelay09,configIssues09,rateKey} from './worker.mjs';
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

const verified={...ref,official:true,underlying:'AAPL',asOf:'2026-12-11',recent:[{date:'2026-12-09',close:100},{date:'2026-12-10',close:100},{date:'2026-12-11',close:100}]};
const idxRows=verified.recent.map(r=>[Date.parse(r.date),0,0,0,100]);
const comp=E.referenceCheck(verified,idxRows);assert.equal(comp.ok,true);
assert.equal(E.referenceCheck({...verified,official:false},idxRows).ok,false);
assert.equal(E.referenceCheck(verified,idxRows.map(r=>[...r.slice(0,4),150])).ok,false);
const stock={symbol:'AAPLUSDT',baseAsset:'AAPL',quoteAsset:'USDT'};
assert.equal(E.crossGate(verified,stock,comp,100,now,{indexPrice:100,time:now},now).ok,true);
assert.equal(E.crossGate(verified,stock,comp,103,now,{indexPrice:100,time:now},now).ok,false);
assert.equal(E.crossGate(verified,stock,comp,100,now-180000,{indexPrice:100,time:now},now).ok,false);
assert.equal(E.crossGate(verified,{...stock,baseAsset:'OTHER'},comp,100,now,{indexPrice:100,time:now},now).ok,false);
assert.deepEqual(E.liveClassify(80.01,b,3).events,['TOUCH LOW']);
assert.deepEqual(E.liveClassify(79.9,b,3).events,['BREAK LOW']);
assert.deepEqual(E.liveClassify(80.2,b,3,[],79.9).events,['RECOVER LOW']);
assert.deepEqual(E.liveClassify(120,b,3).events,['TOUCH HIGH']);
assert.equal(E.oiChange([{timestamp:now-300000,sumOpenInterest:'100'},{timestamp:now,sumOpenInterest:'110'}],now),10.000000000000009);
assert.equal(E.oiChange([{timestamp:now-900000,sumOpenInterest:'100'},{timestamp:now,sumOpenInterest:'110'}],now),null);
assert.ok(radarIdentity09({id:'bot09:AAPLUSDT:RECOVER_LOW:80',text:'AAPLUSDT · BOT 09 · TRADFI 52W\nRECOVER LOW\nLIVE: 80.2'}));
assert.equal(mapping09('IBITUSDT').official,true);assert.equal(mapping09('NVDLUSDT').official,true);assert.equal(mapping09('CRCLUSDT').official,true);
console.log('BOT09 R2.3 compatibility gate, LIVE states, OI, mapping, Telegram identity passed.');

const stockData={e:'price',rates:[{s:'AAPL',ac:'EQ_AAPL',p:'101',t:now,mp:'PRE',lrc:'100'},{s:'BAD',ac:'EQ_OTHER',p:'1',t:now,mp:'O'},{s:'MSFT',p:'400',t:null,mp:'C'}]};
const stocks=E.stockSnapshot(stockData,now);assert.equal(stocks.size,2);assert.equal(stocks.get('AAPL').price,101);assert.equal(stocks.get('MSFT').t,null);
assert.equal(E.stockSnapshot({data:stockData},now).size,2);assert.equal(E.stockSnapshot({e:'foo'},now),null);
const sr={...verified,price:100,high:120,low:80};
assert.ok(E.stockRadar(sr,stock,stocks.get('AAPL'),3,now));
assert.equal(E.stockRadar(sr,stock,{...stocks.get('AAPL'),phase:'C'},3,now),null);
assert.equal(E.stockRadar(sr,stock,{...stocks.get('AAPL'),t:now-180000},3,now),null);
assert.equal(E.stockRadar(sr,stock,{...stocks.get('AAPL'),lrc:50},3,now),null);
assert.equal(E.stockRadar(sr,{...stock,baseAsset:'OTHER'},stocks.get('AAPL'),3,now),null);
assert.deepEqual(E.stockRadar(sr,stock,{...stocks.get('AAPL'),price:79},3,now).events,['BREAK LOW']);
assert.equal(mapping09('IBKRUSDT').exchange,'NASDAQ');
console.log('BOT09 R2.4 public Stocks snapshot, stale/closed/identity gate and stock-level radar passed.');

const merged=E.mergeStocks(stocks,new Map([['NVDA',{symbol:'NVDA',price:120,t:now,received:now}]]),now);
assert.equal(merged.size,3);assert.equal(E.mergeStocks(merged,new Map(),now+121000).size,0);
assert.equal(E.mergeStocks(stocks,new Map([['AAPL',{...stocks.get('AAPL'),price:1,t:now-1000}]]),now).get('AAPL').price,101);
assert.equal(E.sideRank({events:['NEAR LOW'],dl:2,stockHit:{events:['NEAR LOW'],dl:1}},'LOW'),1);
assert.equal(E.sideRank({events:['NEAR HIGH'],dh:1},'LOW'),Infinity);
assert.equal(E.sideRank({error:'stale',events:['NEAR LOW'],dl:1},'LOW'),Infinity);
const bars=Array.from({length:22},(_,i)=>[now-(23-i)*60000,100,105,95,102,10,now-(22-i)*60000,0,0,6]);
assert.equal(E.reactionSummary(bars,now).direction,'TĂNG');assert.equal(E.reactionSummary(bars,now).cvd,20);assert.equal(E.reactionSummary(bars,now).vol,1);
assert.equal(mapping09('XLEUSDT').exchange,'NYSE');assert.equal(mapping09('CRMUSDT').official,true);
assert.ok(radarIdentity09({id:'bot09stock:AAPLUSDT:NEAR_LOW:80',text:'AAPLUSDT · BOT 09 · TRADFI 52W\nNEAR LOW\nCỔ PHIẾU Binance: 81'}));
assert.equal(radarIdentity09({id:'bot09stock:AAPLUSDT:NEAR_LOW:80',text:'AAPLUSDT · BOT 09 · TRADFI 52W\nNEAR LOW\nLIVE: 81'}),null);
console.log('BOT09 R2.5 snapshot merge, side ranking, MTF and stock Telegram identity passed.');

const cachedMap=new Map([['hist:r5:CRMUSDT',{until:now+10000,data:{ok:true,official:false,underlying:'CRM'}}]]);
const cachedStore={get:async k=>cachedMap.get(k)};
const promoted=await history09(new Request('https://internal/bot09-history?symbol=CRMUSDT'),{TWELVE_DATA_API_KEY:'mock'},cachedStore,async()=>{throw Error('must use cache')},now);
assert.equal((await promoted.json()).official,true);
console.log('BOT09 R2.5 retained cache mapping upgrade passed.');

assert.equal(mapping09('WMTUSDT').exchange,'NASDAQ');
const wmtCache=new Map([['hist:r5:WMTUSDT',{until:now+3600000,data:{ok:false,code:'PROVIDER_404'}}],['hist:r5-wmt-nasdaq:WMTUSDT',{until:now+3600000,data:{ok:true,underlying:'WMT'}}]]);
const wmtResponse=await history09(new Request('https://internal/bot09-history?symbol=WMTUSDT'),{TWELVE_DATA_API_KEY:'mock'},{get:async k=>wmtCache.get(k)},async()=>{throw Error('must use corrected cache')},now);
assert.equal((await wmtResponse.json()).ok,true);
console.log('BOT09 R2.5.1 WMT NASDAQ migration and cache isolation passed.');

const focusContract={symbol:'FOCUSUSDT',baseAsset:'FOCUS',status:'TRADING',quoteAsset:'USDT',contractType:'TRADIFI_PERPETUAL'};
const focusMap=new Map([[focusContract.symbol,focusContract]]);
const focusRow={sym:'FOCUSUSDT',b:{...b,source:'Binance Futures'},price:81,quoteAt:now,events:['NEAR LOW'],dl:1.25};
assert.ok(E.futuresHit(focusRow,focusMap,()=>true,now));
assert.equal(E.futuresHit({...focusRow,sym:'OTHERUSDT'},focusMap,()=>true,now),false);
assert.equal(E.futuresHit({...focusRow,events:[],stockHit:{events:['NEAR LOW'],dl:0.1}},focusMap,()=>true,now),false);
assert.equal(E.futuresHit({...focusRow,reference:true},focusMap,()=>true,now),false);
assert.equal(E.futuresHit({...focusRow,b:{...b,source:'Binance Index (tham chiếu)'}},focusMap,()=>true,now),false);
assert.equal(E.futuresHit({...focusRow,quoteAt:now-121000},focusMap,()=>true,now),false);
assert.ok(E.futuresHit({...focusRow,b:{...b,source:'Twelve Data'},liveRef:true},focusMap,()=>true,now));
assert.equal(E.futuresRank({...focusRow,stockHit:{events:['NEAR LOW'],dl:0.1}},'LOW',focusMap,()=>true,now),1.25);
assert.deepEqual([...E.focusStocks(new Map([['FOCUS',{}],['OTHER',{}]]),focusMap).keys()],['FOCUS']);
const frame={change:0.1,cvd:10,vol:1.5,at:now-1000};
const frames=Object.fromEntries(['1m','5m','15m','1h','4h'].map(tf=>[tf,frame]));
assert.equal(E.smartReaction(frames,now).score,100);
assert.equal(E.smartReaction(frames,now).bias,'ÁP LỰC MUA');
assert.equal(E.smartReaction({'1m':frame},now).ok,false);
assert.equal(E.smartReaction(Object.fromEntries(Object.keys(frames).map(tf=>[tf,{...frame,at:now-86400000}])),now).ok,false);
assert.equal(E.smartReaction(Object.fromEntries(Object.keys(frames).map(tf=>[tf,{...frame,vol:0}])),now).ok,false);
console.log('BOT09 R2.6 futures-only universe, ranking, stale data and convergence passed.');

const zt=60000;
const zoneBars=Array.from({length:20},(_,i)=>[now-(21-i)*zt,81,82,80.5,81,10,now-(20-i)*zt,0,0,5]);
const sweep=[now-2*zt,80.5,81,79.8,80.9,20,now-zt,0,0,7];
const zbase=[...zoneBars.slice(0,-1),sweep];
const zlow=E.zoneReaction(zbase,b,'LOW',80.9,3,zt,now);
assert.equal(zlow.stage,'RÚT RÂU / LẤY LẠI MỐC');assert.ok(zlow.absorption);assert.equal(zlow.confirmed,false);
const after=[now-zt,80.9,81.6,80.7,81.5,20,now,0,0,14];
const zfollow=E.zoneReaction([...zbase.slice(1),after],b,'LOW',81.5,3,zt,now+1);
assert.equal(zfollow.confirmed,true);assert.equal(zfollow.stage,'PHẢN ỨNG ĐƯỢC CỦNG CỐ');
const below1=[now-3*zt,80.2,80.3,79,79.5,12,now-2*zt,0,0,3],below2=[now-2*zt,79.5,79.8,78.8,79.1,12,now-zt,0,0,3];
assert.ok(E.zoneReaction([...zoneBars.slice(0,-2),below1,below2],b,'LOW',79.1,3,zt,now).continuation);
assert.equal(E.zoneReaction(zbase.slice(-2),b,'LOW',80.9,3,zt,now).fresh,false);
assert.equal(E.zoneReaction(zbase,b,'LOW',80.9,3,zt,now+4*zt).fresh,false);
assert.equal(E.zoneReaction(zbase,b,'LOW',90,3,zt,now),null);
assert.ok(E.zoneOpinion({...focusRow,zones:[{...zlow,tf:'1m'}]},null,'1m',now).includes('chưa xác nhận đảo chiều'));
assert.ok(E.zoneOpinion({...focusRow,reference:true},null,'1m',now).startsWith('Chưa có'));
for(const symbol of ['AMD','QCOM','USAR','LITE','ORCL','DIS','UBER','CSCO','HD','INTC','HOOD'])assert.ok(mapping09(symbol+'USDT').official);

console.log('BOT09 R2.7 reaction and mappings passed.');

const a175=E.adaptiveBounds(rows.slice(-175),now);
assert.equal(a175.ok,true);assert.equal(a175.count,175);assert.equal(a175.partial,true);assert.equal(a175.high,120);assert.equal(a175.low,80);
assert.deepEqual(Object.keys(a175.windows),['7','30','90']);
assert.equal(E.adaptiveBounds(rows,now).full52,true);
assert.equal(E.adaptiveBounds(rows.slice(-6),now).watchOnly,true);
assert.equal(E.adaptiveBounds(rows.slice(0,-1),now).ok,false);
assert.equal(E.adaptiveBounds([...rows.slice(0,-8),...rows.slice(-7)],now).count,7);
assert.equal(E.adaptiveBounds([...rows,[end,100,999,1,100]],now).high,120);
assert.equal(E.adaptiveBounds([...rows,[end-E.DAY,100,999,1,100]],now).ok,false);
const partialRow={...focusRow,b:{...a175,source:'Binance Futures'}};
assert.ok(E.futuresHit(partialRow,focusMap,()=>true,now));
assert.equal(E.futuresHit({...partialRow,b:{...E.adaptiveBounds(rows.slice(-6),now),source:'Binance Futures'}},focusMap,()=>true,now),false);
assert.ok(E.rangeLabel(partialRow.b).includes('175 ngày'));
assert.ok(E.zoneOpinion({...partialRow,b:{ok:false}},null,'1m',now).includes('Chưa có lịch sử'));
assert.ok(E.zoneOpinion({...partialRow,b:{...partialRow.b,watchOnly:true}},null,'1m',now).includes('không phát tín hiệu'));
const partialText='AAPLUSDT · BOT 09 · TRADFI 52W\nNEAR HIGH\nMốc: Futures 175 ngày (không phải 52W)\nFutures LIVE: 118';
assert.ok(radarIdentity09({id,text:partialText}));

console.log('BOT09 R2.8 adaptive history passed.');

const monthStart=Date.UTC(2026,11,1),onboard=Date.UTC(2026,9,10);
const moRow=(a,z,h,l)=>[a,100,h,l,100,10,z,0,0,5];
const moRows=[moRow(Date.UTC(2026,9,1),Date.UTC(2026,10,1)-1,160,70),moRow(Date.UTC(2026,10,1),monthStart-1,140,75),moRow(monthStart,Date.UTC(2027,0,1)-1,999,1)];
const mo=E.monthlyRange(moRows,E.adaptiveBounds(rows.slice(-65),now),onboard,now);
assert.equal(mo.ok,true);assert.equal(mo.high,160);assert.equal(mo.low,70);assert.equal(mo.open.high,999);
assert.equal(E.monthlyRange(moRows.slice(1),E.adaptiveBounds(rows,now),onboard,now).ok,false);
assert.equal(E.monthlyRange(moRows,E.adaptiveBounds(rows.slice(-3),now),onboard,now).ok,false);
assert.equal(E.eventEnabled('BREAK HIGH',{breakHigh:true,breakLow:false}),true);
assert.equal(E.eventEnabled('BREAK LOW',{breakHigh:true,breakLow:false}),false);
assert.equal(E.eventEnabled('FALSE BREAK HIGH',{breakHigh:true,reject:false}),false);
assert.equal(E.eventEnabled('BREAK LOW',{breakHigh:false,breakLow:true}),true);
assert.equal(E.listingAge({onboardDate:0},now),null);
assert.ok(E.ageOrder({symbol:'A',onboardDate:onboard},{symbol:'B',onboardDate:monthStart},now)<0);
assert.equal(E.chartStructure([],now),null);

console.log('BOT09 R2.9 monthly range, age and independent breakout controls passed.');

const native={...E.adaptiveBounds(rows.slice(-175),now),source:'Binance Futures'};
const e30=E.extremeRange(native,null,'30');
assert.equal(e30.ok,true);assert.equal(e30.scope,'30');assert.equal(e30.high,120);
assert.equal(E.extremeRange(native,null,'180').ok,false);
assert.equal(E.extremeRange(native,null,'history').provisional,true);
assert.equal(E.extremeRange(native,{ok:true,verified:true,high:150,low:70,days:175},'history').high,150);
assert.equal(E.extremeRange({...native,source:'Twelve Data'},null,'30').ok,false);
assert.deepEqual(E.extremeEvents(150,e30,2),['BREAK HIGH']);
assert.deepEqual(E.extremeEvents(60,e30,2),['BREAK LOW']);
assert.deepEqual(E.extremeEvents(120,e30,2),['TOUCH HIGH']);
assert.deepEqual(E.extremeEvents(80,e30,2),['TOUCH LOW']);
assert.deepEqual(E.extremeEvents(118,e30,2),['NEAR HIGH']);
assert.deepEqual(E.extremeEvents(81,e30,2),['NEAR LOW']);
assert.deepEqual(E.extremeEvents(100,e30,2),[]);
assert.equal(E.eventEnabled('TOUCH HIGH',{nearHigh:true,touchHigh:false}),false);
assert.equal(E.eventEnabled('TOUCH LOW',{nearLow:false,touchLow:true}),true);
assert.equal(E.extremeColor(['BREAK LOW']),'breaklow');
assert.equal(E.extremeColor(['BREAK HIGH']),'breakhigh');
assert.ok(E.nativeHit({...focusRow,b:e30},focusMap,()=>true,now));
assert.equal(E.nativeHit({...focusRow,b:{...e30,source:'Twelve Data'},liveRef:true},focusMap,()=>true,now),false);

console.log('BOT09 R3.0 extreme radar checks passed.');

const jobs=[{s:'old',at:3,hit:false},{s:'new',at:0,hit:true},{s:'done',at:5,hit:true},{s:'other',at:0,hit:false}];
assert.deepEqual(E.priorityOrder(jobs,x=>x.hit,x=>x.at).map(x=>x.s),['new','done','other','old']);
const ca={key:E.analysisKey(e30,'15m'),at:now-1000};
assert.ok(E.analysisFresh(ca,e30,'15m',now));
assert.equal(E.analysisFresh(ca,e30,'5m',now),false);
assert.equal(E.analysisFresh(ca,{...e30,low:79},'15m',now),false);
assert.equal(E.analysisFresh({...ca,at:now-90000},e30,'15m',now),false);
const zl={side:'LOW',level:80,fresh:true,at:now-1000,continuation:true};
assert.equal(E.zoneStage(zl,79,e30,now),'TIẾP DIỄN QUA MỐC');
assert.equal(E.zoneStage({...zl,continuation:false},79,e30,now),'VƯỢT MỐC LIVE · CHỜ XÁC NHẬN');
assert.equal(E.zoneStage({...zl,sweep:true},81,e30,now),'PHÁ GIẢ / LẤY LẠI MỐC');
assert.equal(E.zoneStage({...zl,confirmed:true},81,e30,now),'PHỤC HỒI / TỪ CHỐI ĐƯỢC CỦNG CỐ');
assert.equal(E.zoneStage({...zl,at:now-1800001},81,e30,now),'CHƯA ĐỦ XÁC NHẬN');
assert.equal(E.zoneStage({...zl,level:79},81,e30,now),'CHƯA ĐỦ XÁC NHẬN');
assert.equal(E.zoneStage({...zl,side:'HIGH',level:120,continuation:true},121,e30,now),'TIẾP DIỄN QUA MỐC');

console.log('BOT09 R3.1 priority and reaction checks passed.');


{
 const day=86400000,start=Date.UTC(2026,5,1),asof=Date.UTC(2026,11,14,15),end=Math.floor(asof/day)*day;
 const candle=(t,z,h,l)=>[t,100,h,l,100,0,z];
 const daily=[];for(let t=start;t<=end;t+=day)daily.push(candle(t,t+day-1,t===start+14*day?169.85:t===end?180:129.8,t===start+150*day?73.9:90));
 const month=t=>{const x=new Date(t);return Date.UTC(x.getUTCFullYear(),x.getUTCMonth(),1)};
 const next=t=>{const x=new Date(t);return Date.UTC(x.getUTCFullYear(),x.getUTCMonth()+1,1)};
 const week=t=>Math.floor((t-4*day)/(7*day))*7*day+4*day;
 const aggregate=(bucket,next)=>{const m=new Map();for(const x of daily){const t=bucket(x[0]),old=m.get(t);m.set(t,candle(t,next(t)-1,Math.max(old?.[2]??0,x[2]),Math.min(old?.[3]??Infinity,x[3])))}return [...m.values()]};
 const m=aggregate(month,next),w=aggregate(week,t=>t+7*day),v=E.fullHistoryRange(m,w,daily,asof);
 assert.equal(v.ok,true);assert.equal(v.high,169.85);assert.equal(v.low,73.9);assert.equal(v.first,start);assert.equal(v.chartHigh,180);
 const b=E.extremeRange({ok:true,source:'Binance Futures',count:196},v,'history');
 assert.deepEqual(E.extremeEvents(127.29,b,2),[]);assert.deepEqual(E.extremeEvents(180,b,2),['BREAK HIGH']);
 assert.deepEqual(E.extremeEvents(70,b,2),['BREAK LOW']);
 assert.equal(E.fullHistoryRange(m.slice(1),w,daily,asof).ok,false);
 assert.equal(E.fullHistoryRange(m,w,daily.slice(15),asof).ok,false);
 assert.equal(E.fullHistoryRange(m,w,daily.filter((_,i)=>i!==5),asof).ok,false);
 const wrong=w.map(x=>x.slice());wrong[2][2]=130;assert.equal(E.fullHistoryRange(m,wrong,daily,asof).ok,false);
 assert.equal(E.extremeRange({ok:true,source:'Binance Futures'},null,'history').ok,false);
 assert.equal(E.fullHistoryRange(m,w,daily.concat(daily[0]),asof).ok,false);
}

console.log('BOT09 R3.2 full history checks passed');

const athText='AAPLUSDT · BOT 09 · ATH/ATL\nNEAR HIGH\nFutures LIVE: 118';
assert.deepEqual(radarIdentity09({id,text:athText}),{kind:'entry',key:id});
assert.equal(radarIdentity09({id,text:athText.replace('NEAR HIGH','BREAK LOW')}),null);
console.log('BOT09 R3.3 ATH/ATL Telegram format passed');


{
 const k='a'.repeat(64),env09={BOT09_TELEGRAM_TOKEN:'123456:'+ 'b'.repeat(35),BOT09_TELEGRAM_CHAT_ID:'12345',BOT09_RELAY_KEY:' \r\n'+k+'\n\t'};
 assert.equal(normalizeRelay09(env09.BOT09_RELAY_KEY),k);
 assert.deepEqual(configIssues09(env09),[]);
 assert.equal(configIssues09({...env09,BOT09_RELAY_KEY:k.slice(0,31)+' '+k.slice(31)}).length,1);
 assert.equal(configIssues09({...env09,BOT09_RELAY_KEY:k.slice(1)}).length,1);
 assert.equal(configIssues09({...env09,BOT09_RELAY_KEY:' '+ 'z'.repeat(64)}).length,1);
 assert.equal(configIssues09({...env09,BOT09_RELAY_KEY:undefined}).length,1);
 assert.equal(configIssues09({...env09,BOT09_TELEGRAM_TOKEN:' '+env09.BOT09_TELEGRAM_TOKEN}).length,1);
}


{
 const now=Date.UTC(2026,11,14,12),b={ok:true,verified:true,scope:'history',source:'Binance Futures',high:243,low:123};
 const frames=Object.fromEntries(['1m','5m','15m','1h','4h'].map(tf=>[tf,{change:1,cvd:10,vol:2,at:now-1000}]));
 const down=Object.fromEntries(Object.entries(frames).map(([tf,f])=>[tf,{...f,change:-1,cvd:-10}]));
 const upStruct={'1h':{trend:'HH/HL · TĂNG',at:now-1000}},downStruct={'1h':{trend:'LH/LL · GIẢM',at:now-1000}};
 const r={sym:'NVDAUSDT',b,price:125,quoteAt:now,analysisReady:true,reactionAt:now-1000,reactionTf:'15m',cvd:12.5,volRatio:1.3,oi:3.2,oiPeriod:'15m',zones:[{side:'LOW',tf:'15m',level:123,fresh:true,at:now-1000,sweep:true}]};
 const sc=E.scenario09(r,'NEAR LOW',frames,upStruct,'15m',now);
 assert.equal(sc.side,'LONG');
 assert.equal(E.scenario09({...r,zones:[]},'NEAR LOW',frames,upStruct,'15m',now).side,'WAIT');
 assert.equal(E.scenario09(r,'NEAR LOW',down,upStruct,'15m',now).side,'WAIT');
 assert.equal(E.scenario09(r,'NEAR LOW',frames,downStruct,'15m',now).side,'WAIT');
 assert.equal(E.scenario09({...r,price:121,cvd:-10,zones:[{...r.zones[0],continuation:true}]},'BREAK LOW',down,downStruct,'15m',now).side,'SHORT');
 assert.equal(E.scenario09({...r,price:121,cvd:-10},'BREAK LOW',down,downStruct,'15m',now).side,'WAIT');
 assert.equal(E.scenario09({...r,price:245,zones:[{...r.zones[0],side:'HIGH',level:243,continuation:true}]},'BREAK HIGH',frames,upStruct,'15m',now).side,'LONG');
 assert.equal(E.scenario09({...r,price:241,cvd:-12,zones:[{...r.zones[0],side:'HIGH',level:243}]},'NEAR HIGH',down,downStruct,'15m',now).side,'SHORT');
 assert.equal(E.scenario09({...r,reactionAt:now-91000},'NEAR LOW',frames,upStruct,'15m',now).side,'WAIT');
 const msg=E.telegramText09(r,'NEAR LOW',sc,'15m',frames,now);
 assert.ok(msg.includes('Cách đáy: 1.63%'));assert.ok(msg.includes('Cách đỉnh: 48.56%'));assert.ok(msg.includes('KỊCH BẢN: 🟢 LONG'));
 const base='bot09:NVDAUSDT:NEAR_LOW:123';
 assert.equal(E.alertId09(base,sc,{[base]:now-1000},now),base+':LONG');
 assert.equal(E.alertId09(base,sc,{[base+':LONG']:now-1000},now),null);
 assert.equal(E.alertId09(base,{side:'WAIT'},{[base+':LONG']:now-1000},now),null);
 assert.ok(radarIdentity09({id:base+':LONG',text:msg}));
 assert.equal(radarIdentity09({id:base+':SHORT',text:msg}),null);
 assert.equal(E.relayKey09(' '+'a'.repeat(64)+'\n'),'a'.repeat(64));
 assert.equal(E.relayKey09('a'.repeat(63)),'');
}

console.log('BOT09 R3.4 scenarios, alerts and remembered key validation passed');


{
 const gate=E.relayGate09(),a='a'.repeat(64),b='b'.repeat(64),now=100000;
 assert.equal(gate.ready(a,now),false);
 let t=gate.begin(a,false,now);assert.ok(t);assert.equal(gate.begin(a,false,now),null);
 gate.fail(t,401,now);gate.finish();
 assert.equal(gate.begin(a,false,now+1000),null);
 t=gate.begin(a,true,now+1000);assert.ok(t);gate.success(t);gate.finish();assert.equal(gate.ready(a,now+1000),true);
 t=gate.begin(a,false,now+1000);gate.fail(t,429,now+1000);gate.finish();
 gate.reset();assert.equal(gate.begin(b,true,now+2000),null);assert.equal(gate.delay(now+2000),59);
 t=gate.begin(b,false,now+61000);assert.ok(t);gate.reset();gate.success(t);gate.finish();assert.equal(gate.ready(b,now+61000),false);
 t=gate.begin(b,false,now+62000);gate.success(t);gate.finish();assert.equal(gate.ready(b,now+62000),true);
 t=gate.begin(b,false,now+62000);gate.fail(t,503,now+62000);gate.finish();assert.equal(gate.begin(b,false,now+63000),null);
 const req={headers:{get:()=> '203.0.113.8'}};
 assert.notEqual(rateKey(req,'bot07-auth'),rateKey(req,'bot09-auth'));
 assert.notEqual(rateKey(req,'bot09-test'),rateKey(req,'bot09-auth'));
 assert.notEqual(rateKey(req),rateKey(req,'bot09-auth'));
}

assert.equal(normalizeRelay09('  '+ 'AB'.repeat(32)+'\n'),'ab'.repeat(32));
assert.equal(E.relayKey09('AB'.repeat(32)),'ab'.repeat(32));
assert.equal(E.relayKey09('AB'.repeat(31)+'ZZ'),'');
