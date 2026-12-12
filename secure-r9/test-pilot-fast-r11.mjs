import assert from 'node:assert/strict';
import fs from 'node:fs';
import {moneyFlowRadarR11 as radar,radarViewR11 as view,radarSessionR2 as session,liquidityBookR3 as book,liquidityRadarR3 as liquidity,radarPlanAuditR3 as audit,radarAuditDiffR3 as diff,radarFollowAuditR3 as follow,fastTradeR11 as trade,fastPriorityR11 as priority,fastNextR11 as next} from './pilot-fast-r11.mjs';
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
assert.ok(html.includes('st.flow16=bot07Flow16(sym,(code,p,t,n,q,side)=>'));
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
assert.ok(html.includes('M1 MONEY FLOW RADAR V3.1'));assert.ok(html.includes('if(ev||radar||liq)scheduleFastR11(st,ev)'));assert.ok(html.includes('pending.diag.completed++'));console.log('Adaptive radar 4 windows, burst, sparse data, socket and session guards passed');

const absorption={phase:'reading',p:{symbol:{value:'ETHUSDT'}}},absEvents=[];
for(let i=0;i<85;i++){for(let j=0;j<4;j++){const t=epoch+i*1000+j*100;const e=radar(absorption,'ETHUSDT',100,i<70?1:12,i<70?(j%2?1:-1):1,t,t);if(e)absEvents.push(e)}}
assert.equal(absEvents.length,1);assert.equal(absEvents[0].kind,'NGHI HẤP THỤ');assert.ok(!('entry' in absEvents[0]));
const gapped=absorption.moneyRadarR11.last+31000;assert.equal(radar(absorption,'ETHUSDT',100,1,1,gapped,gapped),null);assert.equal(absorption.moneyRadarR11.buckets.length,1);
console.log('Absorption candidate and baseline reset passed');

const levels=Array.from({length:6},(_,i)=>[{p:99.99-i*.01,b:i===0?500:100,s:0},{p:100.01+i*.01,b:0,s:i===0?400:100}]).flat();
assert.equal(book({at:10000,levels},10001,100).bid.ratio,5);assert.equal(book({at:10000,levels},14000,100),null);
const ls={phase:'reading',p:{symbol:{value:'BTCUSDT'}},selected:['1h'],zones:new Map([['1h',{sym:'BTCUSDT',atr:10,span12:3600000,at:100000,anchorBand:{resistance:{level:100},support:{level:90}}}]]),moneyRadarR11:{sym:'BTCUSDT',session:'24/7',started:1}};
function lsRun(t,p){ls.moneyRadarR11.last=t;ls.moneyRadarR11.metrics={at:t,received:t,windows:[{w:5,cvd:65,cLimit:35,rvol:3,rLimit:2,impulse:true}]};return liquidity(ls,p,t,t,()=>true)}
assert.equal(lsRun(100000,100),null);assert.equal(lsRun(101000,103).kind,'VƯỢT KHÁNG CỰ LIVE');assert.equal(lsRun(102000,104),null);lsRun(103000,100);assert.equal(ls.liquidityR3.current.kind,'NGHI PHÁ VỠ GIẢ');assert.equal(ls.liquidityR3.events,1);
ls.fastPlansR11={sym:'BTCUSDT',at:100000,entries:[{tf:'1h',side:1,entry:90,sl:85,tp1:110}]};const before=audit(ls,100000);ls.fastPlansR11.entries[0].entry=91;assert.equal(diff(before,audit(ls,100001)).changed,1);assert.equal(diff(before,audit(ls,110000)).result,'THIẾU KỊCH BẢN ĐỐI CHIẾU');
assert.ok(html.includes('radarBookR3'));assert.ok(html.includes('a.freshReads.push'));assert.ok(html.includes('SAU tính cache'));console.log('V3 liquidity snapshot, live breach/fake candidate and plan audit passed');

const entry={sym:'BTCUSDT',at:100000,before,selected:['1h'],freshReads:[]};ls.radarAuditR3=[entry];follow(ls,100001);assert.equal(entry.follow,undefined);entry.freshReads.push({tf:'1h',at:100002});follow(ls,100003);assert.equal(entry.followDiff.changed,1);assert.ok(html.includes('radarFollowAuditR3(st,now);summary13'));console.log('Post-read audit requires all selected frame reads before recording follow-up');

assert.ok(html.includes('now-radarPaintAtR31<1000'));assert.ok(html.includes('if(r.journal.open)'));assert.ok(html.includes('if(r.detailBox.open)'));assert.ok(html.includes('V3: '));assert.ok(html.includes('d.lastObserved'));assert.ok(!found[1].includes('r.dot.animate'));assert.equal(ls.liquidityR3.lastObserved.kind,'NGHI PHÁ VỠ GIẢ');assert.ok(ls.liquidityR3.observed>=2);console.log('V3.1 bounded paint, collapsed journal and observed event counters passed');
