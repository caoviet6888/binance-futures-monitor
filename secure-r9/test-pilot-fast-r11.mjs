import assert from 'node:assert/strict';
import fs from 'node:fs';
import {entryDistanceR4 as distance,moneyFlowRadarR11 as radar,radarViewR11 as view,radarSessionR2 as session,fastTradeR11 as trade,fastPriorityR11 as priority,fastNextR11 as next} from './pilot-fast-r11.mjs';
const now=100000,sym='BTCUSDT',tf='1m',x={atr:10,span12:60000,closedAt:59999,watch12:{}},e={tf,side:1,entry:100,sl:95,tp1:125,from:{low:98.5,high:101.5},closedAt:59999,bucket:60000};
const st={stage:2,idx:1,target:'3m',selected:['1m','3m','5m'],phase:'reading',p:{symbol:{value:sym}},zones:new Map([[tf,x]]),fastPlansR11:{sym,at:now,entries:[e]}};
let hits=0;const react=(p,x,live)=>{hits++;x.watch12[String(p.side)]={hitAt:live.at}};
const run=(p,t,n=now,code=sym)=>trade(st,code,p,t,n,()=>true,()=>true,react,()=>false);
assert.equal(run(110,now-10),null);
assert.equal(run(103,now-8)?.phase,'NEAR');
assert.equal(run(100,now-6)?.phase,'ENTRY');assert.equal(hits,1);
assert.equal(run(100,now-5),null);assert.equal(hits,1);
assert.equal(run(99,now-7),null,'out of order');
assert.equal(run(100,now-3,now,'ETHUSDT'),null);
assert.equal(run(94,now-2)?.phase,'INVALID');assert.equal(hits,1);
st.phase='paused';assert.equal(run(100,now-1),null);
st.phase='reading';st.fastPlansR11.at=now-6000;assert.equal(run(100,now),null);
st.fastPlansR11.at=now;st.fastStatesR11=new Map();x.watch12={};
assert.equal(run(100,now+1,now+1)?.phase,'ENTRY');
priority(st,{tf,rank:3},now);assert.equal(next(st,now),tf);assert.equal(st.fastResumeR11,1);
st.idx=2;assert.equal(next(st,now+1),null);assert.equal(st.idx,1);
priority(st,{tf,rank:3},now+2);assert.equal(next(st,now+2),null);
const html=fs.readFileSync('secure-r9/dist/index.html','utf8');
assert.ok(html.includes('st.flow16=bot07Flow16(sym,(code,p,t,n,q,side,id)=>'));
assert.ok(html.includes('onTradeR11(scope,p,t,now,q,side,id)'));
assert.ok(html.includes('window.autoTradeR1?.priceTick(code,p,t,n,id)'));
assert.ok(html.includes('const radar=moneyFlowRadarR11(st,code,p,q,side,t,n)'));
assert.ok(html.includes('if(ev||radar)scheduleFastR11(st,ev)'));
assert.ok(html.includes('scheduleFastR11(st,null);st.idx++;next(st,now)'));
assert.ok(html.includes('bot07FilterPlanR11Fix(stableRowsR117'));
assert.ok(html.includes('function bot07Ready18'));
const scripts=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script\s*>/gi)];
const found=scripts.find(m=>m[1].includes('function scheduleFastR11'));
assert.ok(found);new Function(found[1]);
console.log('PILOT FAST R11: event touch, invalidation, stale/out-of-order/symbol guards, bounded scheduling, priority cursor and syntax passed');


const rs={phase:'reading',p:{symbol:{value:'BTCUSDT'}}},events=[];
const epoch=200000;
function sample(sec,p,q,dir){for(let j=0;j<4;j++){const t=epoch+sec*1000+j*100;const ev=radar(rs,'BTCUSDT',p,q,dir===0?(j%2?1:-1):dir,t,t);if(ev)events.push(ev)}}
for(let i=0;i<145;i++)sample(i,100,1,0);
assert.equal(events.length,0);assert.deepEqual(rs.moneyRadarR11.metrics.windows.map(w=>w.w),[5,15,30,60]);
for(let i=145;i<159;i++)sample(i,100+(i-144)*.05,10,1);
assert.equal(events.length,1,'one wake for same burst');assert.ok(!('entry' in events[0])&&!('side' in events[0]));
const old=rs.moneyRadarR11.last;assert.equal(radar(rs,'BTCUSDT',100,1,1,old-6000,old),null);assert.equal(radar(rs,'ETHUSDT',100,1,1,old+1,old+1),null);assert.equal(rs.moneyRadarR11.last,old);
const liveView=view(rs,old);assert.equal(liveView.state,'LIVE');assert.equal(liveView.trades,636);assert.ok(liveView.analyses>0);assert.equal(liveView.wakes,1);assert.equal(liveView.completed,0);assert.equal(view(rs,old+6000).state,'DỮ LIỆU CŨ');rs.flow16={radarSocketR2:()=>true};assert.equal(view(rs,old+6000).state,'WS ON · ÍT GIAO DỊCH');rs.flow16={radarSocketR2:()=>false};assert.equal(view(rs,old).state,'WS MẤT KẾT NỐI');rs.phase='paused';assert.equal(view(rs,old).state,'TẠM DỪNG');rs.phase='reading';rs.flowEnabled16=false;assert.equal(view(rs,old).state,'FLOW TẮT');
const sparse={phase:'reading',p:{symbol:{value:'XAUUSDT'}}};for(let i=0;i<180;i+=10){const t=epoch+i*1000;assert.equal(radar(sparse,'XAUUSDT',100,1,1,t,t),null)}assert.equal(sparse.radarDiagR11.wakes,0);
assert.equal(session('XAUUSDT',Date.parse('2026-12-12T12:00:00Z')),'NGOÀI PHIÊN THAM CHIẾU');assert.equal(session('XAUUSDT',Date.parse('2026-12-14T12:00:00Z')),'PHIÊN THAM CHIẾU THƯỜNG');assert.equal(session('BTCUSDT',epoch),'24/7');
assert.ok(html.includes('M1 MONEY FLOW RADAR V4'));assert.ok(html.includes('if(ev||radar)scheduleFastR11(st,ev)'));assert.ok(html.includes('pending.diag.completed++'));console.log('Adaptive radar 4 windows, burst, sparse data, socket and session guards passed');

const absorption={phase:'reading',p:{symbol:{value:'ETHUSDT'}}},absEvents=[];
for(let i=0;i<85;i++){for(let j=0;j<4;j++){const t=epoch+i*1000+j*100;const e=radar(absorption,'ETHUSDT',100,i<70?1:12,i<70?(j%2?1:-1):1,t,t);if(e)absEvents.push(e)}}
assert.equal(absEvents.length,1);assert.equal(absEvents[0].kind,'NGHI HẤP THỤ');assert.ok(!('entry' in absEvents[0]));
const gapped=absorption.moneyRadarR11.last+31000;assert.equal(radar(absorption,'ETHUSDT',100,1,1,gapped,gapped),null);assert.equal(absorption.moneyRadarR11.buckets.length,1);
console.log('Absorption candidate and baseline reset passed');

assert.equal(distance(100,95,5),'ENTRY GẦN · cách 1.00 ATR');
assert.equal(distance(100,85,5),'ENTRY CHỜ · cách 3.00 ATR');
assert.equal(distance(100,80,5),'ENTRY XA · cách 4.00 ATR');
assert.equal(distance(100,70,5),'ENTRY CHIẾN LƯỢC · cách 6.00 ATR');
assert.equal(distance(100,70,0),'CHƯA RÕ KHOẢNG CÁCH');
const pSrc=found[1],extract=(a,b)=>{const i=pSrc.indexOf(a),j=pSrc.indexOf(b,i);assert.ok(i>=0&&j>i);return pSrc.slice(i,j)};
const engine=new Function('const BOT07_COST12=.0014;'+extract('function bot07Plan11(','function bot07Level12(')+extract('function entryDistanceR4(','function bot07PlanR115(')+extract('function bot07PlanR115(','function bot07SourceR116(')+extract('function bot07SourceR116(','function bot07SameR119(')+';return bot07PlanR116')();
const mk=(level,kind)=>({level,v:level,t:0,slope:0,until:60000,low:level-.75,high:level+.75,touches:3,kind});
const band=(lo,hi)=>{const support=mk(lo,'HT XA'),resistance=mk(hi,'KC XA');return {inside:true,overlap:false,support,resistance,supports:[support],resistances:[resistance]}};
for(const price of [105,115,120,130,140]){const r=engine(band(100,160),1,5,price,{pivots12:[]});assert.ok(r.plan,'LONG retained at '+price);assert.equal(r.plan.entry,100);assert.equal(r.plan.sl,97.5);assert.ok(r.plan.netRR>=1.5)}
for(const price of [155,145,140,130,120]){const r=engine(band(100,160),-1,5,price,{pivots12:[]});assert.ok(r.plan,'SHORT retained at '+price);assert.equal(r.plan.entry,160);assert.equal(r.plan.sl,162.5)}
assert.equal(engine(band(100,160),1,5,161,{pivots12:[]}).plan,null);
assert.equal(engine(band(100,103),1,5,101,{pivots12:[]}).plan,null);
assert.equal(engine(band(100,160),1,5,130,{pivots12:[{side:-1,v:110},{side:-1,v:110.1}]}).plan,null,'passed pivot guard unchanged');
// Confirmed passage can retire a crossed barrier, not a still-ahead barrier.
for(const side of [1,-1]){
 const price=130,span=900000,closedAt=1800000000000,passed=side===1?110:150,ahead=side===1?145:115;
 const ctx={span12:span,closedAt,candles12:[{c:price,closeAt:closedAt-span},{c:price,closeAt:closedAt}],pivots12:[{side:-side,v:passed},{side:-side,v:passed+.1},{side:-side,v:ahead},{side:-side,v:ahead+.1}]};
 assert.equal(engine(band(100,160),side,5,price,ctx).plan?.tp1,side===1?ahead:ahead+.1);
 assert.equal(engine(band(100,160),side,5,price,{...ctx,candles12:ctx.candles12.slice(-1)}).plan,null);
}

assert.ok(pSrc.includes('entryDistanceR4(price,e.entry,x?.atr)'));
assert.ok(!pSrc.includes('if(Math.abs(price-from.level)>3*a)'));
console.log('V4 distance-only classification, LONG/SHORT beyond 3/5 ATR and unchanged risk/pivot guards passed');

const dockStart=pSrc.indexOf(' function dock18(){'),dockEnd=pSrc.indexOf(' function sampleSOS18(',dockStart);
assert.ok(dockStart>=0&&dockEnd>dockStart);
const dock=pSrc.slice(dockStart,dockEnd);
assert.ok(dock.includes('privateRelay07R4.send('));assert.ok(dock.includes('data-key07r4'));assert.ok(!dock.includes('window.bot07Relay18'));
assert.ok(html.includes("window.bot07Relay18.send('main07:test:'"));assert.ok(pSrc.includes("fetch('/relay07/'+path"));
console.log('BOT07 private client and MAIN07 routing isolation passed');

const script44=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script\s*>/gi)].find(x=>x[1].includes('function normalizeSideFramesR44'))[1];new Function(script44);
const start44=script44.indexOf('function normalizeSideFramesR44'),end44=script44.indexOf('function dirAllowed267',start44);
const core44=new Function("const scanFrames264=(a,b)=>[...new Set(a)].filter(x=>b.includes(x));const supportedBotFrames273=(id,all)=>all;"+script44.slice(start44,end44)+";return {normalizeSideFramesR44,unionSideFramesR44,sideFrameAllowedR44}")();
const ids44=['main','macd','ema','smartmacd','smartema','boll'],all44=['5m','15m','1h','4h'],old44=Object.fromEntries(ids44.map(id=>[id,['15m','1h']])),dirs44=Object.fromEntries(ids44.map(id=>[id,3]));
let cfg44=core44.normalizeSideFramesR44(ids44,all44,old44,{macd:{long:['5m'],short:['4h']}});
assert.deepEqual(cfg44.ema,{long:['15m','1h'],short:['15m','1h']});
for(const id of ids44.slice(1)){cfg44[id]={long:['5m'],short:['4h']};assert.ok(core44.sideFrameAllowedR44(id,1,'5m',cfg44,dirs44));assert.ok(!core44.sideFrameAllowedR44(id,-1,'5m',cfg44,dirs44));assert.ok(core44.sideFrameAllowedR44(id,-1,'4h',cfg44,dirs44));assert.ok(!core44.sideFrameAllowedR44(id,1,'4h',cfg44,dirs44));}
assert.deepEqual(core44.unionSideFramesR44(ids44,all44,old44,cfg44,dirs44).macd,['5m','4h']);
assert.deepEqual(core44.unionSideFramesR44(ids44,all44,old44,cfg44,{...dirs44,macd:1}).macd,['5m']);
assert.deepEqual(core44.unionSideFramesR44(ids44,all44,old44,cfg44,{...dirs44,macd:0}).macd,[]);
assert.deepEqual(core44.unionSideFramesR44(ids44,all44,old44,cfg44,dirs44).main,old44.main);
assert.ok(script44.includes('dirTFAllowedR44(botForType249(item.type),item.side,item.tf)'));assert.ok(script44.includes('sideFrames:chosenSideFramesR44'));assert.ok(html.includes('data-disable07r44'));
console.log('R44 five bots directional routing, union, legacy migration and Telegram switch markup passed');

const private45=pSrc.slice(pSrc.indexOf('function makePrivateRelay07(){'),pSrc.indexOf(' const privateRelay07R4=makePrivateRelay07();'));
const make45=new Function('localStorage','fetch','AbortController','setTimeout','clearTimeout',private45+';return makePrivateRelay07') ;
for(const trade of [false,true])for(const sos of [false,true]){
 const db=new Map([['vrPrivateRelay07.v4','d'.repeat(64)],['vrPrivateRelay07.enabled.v4',trade?'1':'0'],['vrPrivateRelay07.sos.v45',sos?'1':'0']]);
 const relay=make45({getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v),removeItem:k=>db.delete(k)},async url=>{assert.equal(url,'/relay07/status');return {ok:true,json:async()=>({ok:true})}},class{abort(){}},()=>0,()=>{})();
 assert.equal(relay.desired('trade'),trade);assert.equal(relay.desired('sos'),sos);
 assert.equal(relay.enabled('any'),false);
 await relay.verify();
 assert.equal(relay.enabled('trade'),trade);assert.equal(relay.enabled('sos'),sos);assert.equal(relay.enabled('any'),trade||sos);
 relay.disable('trade');assert.equal(relay.enabled('sos'),sos);assert.equal(relay.enabled('trade'),false);
}
const main45=pSrc.slice(pSrc.indexOf('function mainKindR45'),pSrc.indexOf('function tgStatusR3'));
for(const trade of [false,true])for(const sos of [false,true]){const check=new Function('ui',main45+';return mainKindR45')({querySelector:s=>({checked:s==='[data-main-sos45]'?sos:trade})});assert.equal(check('trade'),trade);assert.equal(check('entry'),trade);assert.equal(check('plan'),trade);assert.equal(check('sos'),sos)}
assert.ok(pSrc.includes("!tgSelected07(st,a.kind==='sos'?'sos':'trade')"));assert.ok(pSrc.includes('!mainKindR45(a.kind)||!alertValidR4'));assert.ok(html.includes('triGateR169(type,mainTradeGateR45())&&!wasSent237'));assert.ok(html.includes("window.bot07Relay18.send(first[0],first[1].body)"));assert.ok(pSrc.includes("privateRelay07R4.send(id,a.body)"));
console.log('R45 two independent switches per destination, four combinations, queue gates and route separation passed');


const script46=scripts.find(x=>x[1].includes('function normalizeSideFramesR44'))[1];
assert.ok(html.includes('id="r46horizontalRows"'));
assert.ok(html.includes('grid-template-columns:minmax(0,1fr)!important'));
assert.ok(script46.includes("cell.dataset.botR46=String(botIDs249.indexOf(id)+1).padStart(2,'0')"));
assert.ok(script46.includes("box.className='r46side';box.dataset.side=k"));
assert.ok(html.includes("dock.dataset.botR46='07'"));
assert.ok(script46.includes("['main','Robot chính'"));
assert.ok(script46.includes("['macd','MACD CROSS'"));
assert.ok(script46.includes("['ema','EMA CROSS'"));
assert.ok(script46.includes("['smartmacd','MACD GIAO CẮT'"));
assert.ok(script46.includes("['smartema','EMA GIAO CẮT'"));
assert.ok(script46.includes("['boll','BOLL 20/2.2'"));
const missing46=script46.slice(script46.indexOf('function missing276('),script46.indexOf('function canRun274('));
const verify46=new Function('chosenDirs267','chosenSideFramesR44','validGroups274',missing46+';return missing276') ;
for(const id of ids44.slice(1)){
 const cfg={ [id]:{long:['15m'],short:[]} };
 assert.deepEqual(verify46({[id]:3},cfg,()=>['top'])(id),[]);
 assert.deepEqual(verify46({[id]:1},cfg,()=>['top'])(id),[]);
 assert.deepEqual(verify46({[id]:2},cfg,()=>['top'])(id),['khung SHORT']);
 assert.deepEqual(verify46({[id]:3},{[id]:{long:[],short:['4h']}},()=>['top'])(id),[]);
 assert.deepEqual(verify46({[id]:3},{[id]:{long:[],short:[]}},()=>['top'])(id),['khung LONG','khung SHORT']);
 assert.deepEqual(verify46({[id]:1},{[id]:{long:[],short:['4h']}},()=>['top'])(id),['khung LONG']);
 assert.deepEqual(verify46({[id]:3},cfg,()=>[])(id),['nhóm mã']);
 assert.deepEqual(verify46({[id]:0},cfg,()=>['top'])(id),['LONG hoặc SHORT']);
}
console.log('R46 ordinal, original names, independent selectors, horizontal CSS and per-side readiness passed');
