import {recoverySelfTestR1514} from './bot07-recovery-r1514.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {paperEngineR1,paperMetricsR13} from './auto-trade-r1.mjs';
const n=100000,e={tf:'1h',side:1,entry:100,sl:99.8,tp1:101,tp2:102,tp3:103,netRR:3},q={sym:'BTCUSDT',price:100.4,at:n};
const mk=()=>{const a=paperEngineR1();assert(a.start(n));return a};
const feed=(a,es=[e],price=100.4,meta={active:true},t=n)=>a.snapshot07('BTCUSDT',es,{...q,price,at:t},t,meta);
const a=mk();assert.equal(a.ingest('main','BTCUSDT',[e],q,n),0);assert.equal(feed(a).n,1);const o=a.s.orders[0];assert.equal(o.leverage,100);assert(o.margin<=100);assert.equal(o.mode,'LIMIT');assert.equal(feed(a).n,0);a.tick('BTCUSDT',100,n+1,n+1);assert.equal(o.state,'OPEN');a.tick('BTCUSDT',101,n+2,n+2);assert.equal(o.next,1);a.stop(n+3);a.tick('BTCUSDT',103,n+4,n+4);assert.equal(o.state,'CLOSED');assert.equal(o.next,3);
const b=mk();feed(b,[e],99.9);assert.equal(b.s.orders[0].mode,'STOP');b.tick('BTCUSDT',99.95,n+1,n+1);assert.equal(b.s.orders[0].state,'WAIT');b.tick('BTCUSDT',100,n+2,n+2);assert.equal(b.s.orders[0].state,'OPEN');
const c=mk();feed(c);feed(c,[],100.4,{active:true,invalid:[{tf:'1h',side:1}]},n+1);assert.equal(c.s.orders[0].state,'CANCEL');
const d=mk();feed(d);feed(d,[],100.4,{active:true},n+1);d.tick('BTCUSDT',100,n+2,n+2);assert.equal(d.s.orders[0].state,'WAIT');feed(d,[e],100.4,{active:true},n+3);d.tick('BTCUSDT',100,n+4,n+4);assert.equal(d.s.orders[0].state,'OPEN');
const k=mk();feed(k,[{...e,sl:95}]);k.tick('BTCUSDT',100,n+1,n+1);k.tick('BTCUSDT',99,n+2,n+2);assert.equal(k.s.orders[0].reason,'LIQ EST');
const reload=paperEngineR1(a.s);assert.equal(reload.s.enabled,false);
const h=fs.readFileSync('secure-r9/dist/index.html','utf8');assert(h.includes('AUTO TRADE R1.13 · BOT07 + BOT10 x100 PAPER'));assert(h.includes('window.autoTradeR1?.feed("bot07"'));assert(!h.includes('window.autoTradeR1?.feed("main"'));assert(!h.includes('PAPER AUX'));assert(h.includes('autoTradeVisibleR11'));assert(h.includes('autoTradeLaunchR11'));assert(h.includes('Kết quả lọc BOT07 / BOT10 → TRADE'));
for(const m of h.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script\s*>/gi))if(m[1].includes('autoTradeR1'))new Function(m[1]);
console.log('R1.2 BOT07-only, x100 sizing, limit/stop, invalidation, stale scan, TP and approximate liquidation passed');

const metricEngine=mk();feed(metricEngine);let m=paperMetricsR13(metricEngine.s,metricEngine.available(),n);assert.equal(m.wait,1);assert(m.pending>0);assert.equal(m.used,0);
metricEngine.tick('BTCUSDT',100,n+1,n+1);metricEngine.tick('BTCUSDT',101,n+2,n+2);m=paperMetricsR13(metricEngine.s,metricEngine.available(),n+2);assert.equal(m.open,1);assert(m.profit>0);assert(m.loss>0);assert(Math.abs(m.net-(m.profit-m.loss))<1e-6);
assert.equal(paperMetricsR13(metricEngine.s,metricEngine.available(),n+20000).stale,1);
metricEngine.tick('BTCUSDT',103,n+3,n+3);m=paperMetricsR13(metricEngine.s,metricEngine.available(),n+3);assert.equal(m.closed,1);assert.equal(m.used,0);assert.equal(m.open,0);
assert.equal(paperEngineR1(metricEngine.s).s.totalsR13.closed,1);
assert(h.includes('VỊ THẾ ĐÃ KHỚP'));assert(h.includes('LỆNH ĐANG CHỜ'));assert(h.includes('TỔNG TÀI SẢN'));assert(h.includes('PNL ròng sau phí'));
console.log('R1.3 dashboard balances, realized gains/losses, partial margin, stale prices, lifetime totals and persistence passed');

const tgEngine=mk();tgEngine.s.tradeTG.enabled=true;tgEngine.s.tradeTG.install='a'.repeat(32);feed(tgEngine);assert.equal(tgEngine.s.tradeTG.queue.length,0);tgEngine.tick('BTCUSDT',100,n+1,n+1);assert.equal(tgEngine.s.tradeTG.queue.length,1);tgEngine.tick('BTCUSDT',101,n+2,n+2);assert.equal(tgEngine.s.tradeTG.queue.length,1);tgEngine.stop(n+3);tgEngine.tick('BTCUSDT',103,n+4,n+4);assert.equal(tgEngine.s.tradeTG.queue.length,2);assert.match(tgEngine.s.tradeTG.queue[1].text,/PNL ròng: \+/);assert.equal(paperEngineR1(tgEngine.s).s.tradeTG.queue.length,2);assert.equal(a.s.tradeTG.queue.length,0);assert(h.includes('/relaytrade/'));assert(h.includes('TELEGRAM TRADE · độc lập'));console.log('R1.4 trade open and final close notifications, no plan or partial TP messages, independent switch and persistence passed');

const ui15=h.match(/host\.innerHTML='<h3[^']*AUTO TRADE R1\.13[^']*';/)?.[0]||'';
assert(ui15.includes('data-overview'));assert(ui15.indexOf('data-overview')<ui15.indexOf('data-wait-title'));assert(ui15.indexOf('data-wait-title')<ui15.indexOf('data-open-title'));assert(ui15.indexOf('data-open-title')<ui15.indexOf('data-account'));assert(h.includes('switchPaint'));assert(h.includes('data-atr-state=on'));assert(h.includes('data-atr-state=off'));assert(h.includes("['Entry',f(o.entry),'#e8bf67']"));
console.log('R1.5 compact order priority and independent state colors passed');

const frameEngine=mk();frameEngine.setFrames(['1m','3m','5m'],n);
const filtered=frameEngine.snapshot07('BTCUSDT',[e,{...e,tf:'3m'}],q,n,{active:true,frames:['1h','3m']});assert.equal(filtered.n,1);assert.equal(frameEngine.s.orders[0].tf,'3m');assert.equal(filtered.rows[0].status,'KHUNG TRADE TẮT');assert.deepEqual(filtered.frames,['3m','1h']);
frameEngine.setFrames(['5m'],n+1);assert.equal(frameEngine.s.orders[0].state,'CANCEL');assert.equal(frameEngine.s.orders[0].reason,'TRADE FRAME OFF');assert.deepEqual(paperEngineR1(frameEngine.s).s.tradeFrames,['5m']);
const held=mk();feed(held);held.tick('BTCUSDT',100,n+1,n+1);held.setFrames(['3m'],n+2);assert.equal(held.s.orders[0].state,'OPEN');held.tick('BTCUSDT',103,n+3,n+3);assert.equal(held.s.orders[0].state,'CLOSED');
const emptyFrames=mk();emptyFrames.setFrames([],n);assert.equal(feed(emptyFrames).n,0);assert.deepEqual(paperEngineR1(emptyFrames.s).s.tradeFrames,[]);
assert(h.includes('NGẮN M1–M5'));assert(h.includes('data-trade-frame')||h.includes('dataset.tradeFrame'));assert(h.includes('frames:st.selected'));
console.log('R1.6 separate Trade timeframe selection, no excluded pending fills, preserve open positions and persistence passed');

const late=mk();feed(late);feed(late,[],100.4,{active:true},n+25000);late.tick('BTCUSDT',100,n+26000,n+26000,1);assert.equal(late.s.orders[0].state,'WAIT');
feed(late,[e],100.4,{active:true},n+26001);late.tick('BTCUSDT',100,n+26002,n+26002,2);assert.equal(late.s.orders[0].state,'OPEN');late.tick('BTCUSDT',101,n+26002,n+26002,3);assert.equal(late.s.orders[0].next,1);late.tick('BTCUSDT',103,n+26002,n+26002,3);assert.equal(late.s.orders[0].next,1);late.tick('BTCUSDT',103,n+26002,n+26002,4);assert.equal(late.s.orders[0].state,'CLOSED');
const expired=mk();feed(expired);expired.tick('BTCUSDT',100,n+120001,n+120001,1);assert.equal(expired.s.orders[0].state,'CANCEL');
const gap=mk();feed(gap);gap.tick('BTCUSDT',99,n+1,n+1,1);assert.equal(gap.s.orders[0].state,'CANCEL');
assert(h.includes("priceTick(code,p,t,n,id)"));assert(h.includes("onTradeR11(scope,p,t,now,q,side,id)"));assert(h.includes("wss://fstream.binance.com/market/ws/"));assert(h.includes('data-trade-feed'));
console.log('R1.7 BOT07 price event hook, market websocket fallback, pending lifetime, same-ms dedupe, expiry and gap handling passed');

const shortAudit=mk(),shortPlan={...e,side:-1,sl:100.2,tp1:99,tp2:98,tp3:97};
shortAudit.s.tradeTG.enabled=true;shortAudit.s.tradeTG.install='b'.repeat(32);
feed(shortAudit,[shortPlan],99.6);
assert.equal(shortAudit.s.orders[0].mode,'LIMIT');
shortAudit.tick('BTCUSDT',99.9,n+1,n+1,11);assert.equal(shortAudit.s.orders[0].state,'WAIT');
shortAudit.tick('BTCUSDT',100.05,n+2,n+2,12);assert.equal(shortAudit.s.orders[0].state,'OPEN');
shortAudit.tick('BTCUSDT',99,n+3,n+3,13);assert.equal(shortAudit.s.orders[0].next,1);
shortAudit.tick('BTCUSDT',97,n+4,n+4,14);assert.equal(shortAudit.s.orders[0].state,'CLOSED');
assert.equal(shortAudit.s.tradeTG.queue.length,2);assert(shortAudit.s.orders[0].pnl>0);
const staleAudit=mk();feed(staleAudit);staleAudit.tick('BTCUSDT',100,n+1,n+16002,1);assert.equal(staleAudit.s.orders[0].state,'WAIT');
const stopAudit=mk();feed(stopAudit);stopAudit.tick('BTCUSDT',100,n+1,n+1,1);stopAudit.tick('BTCUSDT',99.7,n+2,n+2,2);assert.equal(stopAudit.s.orders[0].reason,'SL');assert(stopAudit.s.orders[0].pnl<0);
assert(Math.abs(stopAudit.s.balance-stopAudit.s.initial-stopAudit.s.orders[0].pnl)<1e-7);
console.log('R1.7 audit: SHORT limit crossing, partial/final TP, Telegram events, stale tick rejection and net SL accounting passed');

const lockedTrade=mk();const p18={...e,lifeR18:'100000-99999'};
feed(lockedTrade,[p18]);const original18=lockedTrade.s.orders[0];
feed(lockedTrade,[{...p18,tp2:102.001}],100.4,{active:true},n+1);
assert.equal(lockedTrade.s.orders.length,1);assert.equal(original18.targets[1],102);assert.equal(original18.state,'WAIT');
feed(lockedTrade,[{...p18,lifeR18:'100002-99999',entry:100.01}],100.4,{active:true},n+2);
assert.equal(original18.state,'CANCEL');assert.equal(lockedTrade.s.orders[1].state,'WAIT');
const legacy18=mk();feed(legacy18);feed(legacy18,[{...p18,tp2:102.001}],100.4,{active:true},n+1);assert.equal(legacy18.s.orders.length,1);assert.equal(legacy18.s.orders[0].lifeR18,null);assert.equal(legacy18.s.orders[0].scanOK,false);assert.equal(legacy18.s.orders[0].targets[1],102);feed(legacy18,[p18],100.4,{active:true},n+2);assert.equal(legacy18.s.orders[0].lifeR18,p18.lifeR18);
const raw18=mk();feed(raw18);feed(raw18,[{...e,tp2:102.001}],100.4,{active:true},n+1);assert.equal(raw18.s.orders.length,1);
const part18=(a,b)=>h.slice(h.indexOf(a),h.indexOf(b,h.indexOf(a)+1));
const store18=new Map();const api18=new Function('localStorage',part18('function bot07SameR119(','function bot07TP3R119(')+part18('function bot07StepR119(','function bot07EligibleSyncR119(')+part18('function lockedPlanR18(','const bot07LocksR18=')+part18('const tgLifeR9=','function bot07Text18(')+'return {lock:lockedPlanR18,step:bot07StepR119,life:tgLifeR9}')({getItem:k=>store18.get(k)||null,setItem:(k,v)=>store18.set(k,v)});
const a18={tf:'5m',side:1,entry:46891.73,sl:46839.66,tp1:47800,netRR:4,sourceR115:'HT XA'},b18={...a18,entry:46887.38,tp1:47840.23},x18={atr:100,at:n,closedAt:59999,price:47500};
let l18=api18.lock(null,a18,x18,47693,true,n,'',api18.step);
const id18=l18.lifeR18;const msg18=api18.life.candidate('bot07','BTCUSDT',{...l18.planR18,lifeR18:id18},x18,'plan',n);assert(msg18);api18.life.ack(msg18.id);
for(let i=1;i<=12;i++){l18=api18.lock(l18,i%4<2?b18:a18,{...x18,at:n+i*1000},47693,true,n+i*1000,'',api18.step);assert.equal(l18.entry,a18.entry);assert.equal(l18.lifeR18,id18);assert.equal(api18.life.candidate('bot07','BTCUSDT',{...l18.planR18,lifeR18:l18.lifeR18},x18,'plan',n+i*1000),null)}
l18=api18.lock(l18,null,{...x18,at:n+13000},46800,true,n+13000,'',api18.step);assert.equal(l18.state,'HẾT HIỆU LỰC');
const next18={...a18,entry:46600,sl:46500,tp1:47000};
l18=api18.lock(l18,next18,{...x18,at:n+14000},46700,true,n+14000,'',api18.step);assert.equal(l18.state,'HẾT HIỆU LỰC');
l18=api18.lock(l18,next18,{...x18,at:n+15000},46700,true,n+15000,'',api18.step);assert.equal(l18.entry,a18.entry);assert.equal(l18.lifeR18,id18);assert.equal(l18.state,'HẾT HIỆU LỰC');
l18=api18.lock(l18,next18,{...x18,at:n+314000,closedAt:x18.closedAt+300000},46700,true,n+314000,'',api18.step);assert.equal(l18.entry,46600);assert.notEqual(l18.lifeR18,id18);
assert(api18.life.candidate('bot07','BTCUSDT',{...l18.planR18,lifeR18:l18.lifeR18},{...x18,at:n+314000,closedAt:x18.closedAt+300000},'plan',n+314000));
console.log('R1.8 immutable plan, A/B alternation, Telegram identity, TP-only changes, legacy migration and explicit replacement passed');
 // R147.3 replay: a confirmed H1 plan is 3 hours old, still within its own price bounds.
 const oldH={tf:'1h',side:1,entry:44000,sl:43500,tp1:46000,netRR:3,sourceR115:'HT XA',from:{low:43950,high:44050}};
 const newH={...oldH,entry:44800,sl:44400,tp1:46500,from:{low:44750,high:44850},sourceR115:'TREND CẤU TRÚC'};
 const oldX={atr:200,at:n,closedAt:3599999,price:45000},lateH1473=n+3*3600000;
 let h3=api18.lock(null,oldH,oldX,45000,true,n,'',api18.step),hId=h3.lifeR18;
 const hMsg=api18.life.candidate('bot07','ETHUSDT',{...h3.planR18,lifeR18:hId},oldX,'plan',n);assert(hMsg);api18.life.ack(hMsg.id);
 const newX={...oldX,at:lateH1473,closedAt:oldX.closedAt+3*3600000};
 h3=api18.lock(h3,newH,newX,45000,true,lateH1473,'',api18.step);assert.equal(h3.lifeR18,hId);assert.equal(h3.state,'ĐANG ĐƯỢC BỘ LỌC XÁC NHẬN');assert.equal(h3.pending.entry,44800);
 h3=api18.lock(h3,newH,newX,45000,true,lateH1473+1,'',api18.step);assert.equal(h3.lifeR18,hId);
 h3=api18.lock(h3,newH,{...newX,at:lateH1473+1000},45000,true,lateH1473+1000,'',api18.step);assert.equal(h3.entry,44000);assert.equal(h3.lifeR18,hId);
 const nextX1501={...newX,at:lateH1473+3600000,closedAt:newX.closedAt+3600000};h3=api18.lock(h3,newH,nextX1501,45000,true,nextX1501.at,'',api18.step);assert.equal(h3.entry,44800);assert.notEqual(h3.lifeR18,hId);assert.equal(h3.archiveR1473[0].entry,44000);assert.equal(h3.archiveR1473[0].state,'THEO DÕI VÙNG CŨ');
 const hNew=api18.life.candidate('bot07','ETHUSDT',{...h3.planR18,lifeR18:h3.lifeR18,priorWhyR19:h3.prior.why},nextX1501,'plan',nextX1501.at);assert(hNew);api18.life.ack(hNew.id);
 assert.equal(api18.life.candidate('bot07','ETHUSDT',{...h3.planR18,lifeR18:h3.lifeR18},nextX1501,'plan',nextX1501.at+1000),null);
 const newId=h3.lifeR18;h3=api18.lock(h3,oldH,{...nextX1501,at:nextX1501.at+1000},45000,true,nextX1501.at+1000,'',api18.step);assert.equal(h3.lifeR18,newId);assert.equal(h3.pending,null);
 console.log('R147.3 H1 3-hour active setup: distinct closed-candle replacement, same-read rejection, archived zone and Telegram dedupe passed');


const eth19={tf:'3m',side:1,entry:1461.192,tp1:1470.436,tp2:1473.54,tp3:1474.47,sl:1460.101,netRR:2.29,sourceR115:'HT XA',from:{low:1460.865,high:1461.52}};
const ethNext19={...eth19,entry:1461.057,tp1:1473.5,sl:1459.984,netRR:3.33,from:{low:1460.735,high:1461.379}};
const xx19={atr:2.18,at:n,closedAt:59999,price:1469.56};
let ethLock19=api18.lock(null,eth19,xx19,1469.56,true,n,'',api18.step);
const first19=ethLock19.lifeR18,msg19=api18.life.candidate('bot07','ETHUSDT',{...ethLock19.planR18,lifeR18:first19},xx19,'plan',n);assert(msg19);api18.life.ack(msg19.id);
ethLock19=api18.lock(ethLock19,null,{...xx19,at:n+1000},1470.5,true,n+1000,'',api18.step);
assert.equal(ethLock19.state,'HẾT HIỆU LỰC');assert.equal(ethLock19.touched,false);assert.match(ethLock19.why,/trước khi xác minh chạm Entry/);
api18.life.retire07('ETHUSDT','3m',1,ethLock19,n+1000);
for(let i=2;i<=12;i++){
 ethLock19=api18.lock(JSON.parse(JSON.stringify(ethLock19)),ethNext19,{...xx19,at:n+i*180000,closedAt:59999+i*180000},1470.31,true,n+i*180000,'',api18.step);
 assert.equal(ethLock19.state,'HẾT HIỆU LỰC');assert.equal(ethLock19.lifeR18,first19);assert.equal(ethLock19.zoneHeldR19,true);assert.equal(ethLock19.pending,null);
 assert.equal(api18.life.candidate('bot07','ETHUSDT',{...ethLock19.planR18,lifeR18:first19},xx19,'plan',n+i*180000),null);
}
const overlap19={...ethNext19,entry:1461.8,from:{low:1461.3,high:1462.2}};
ethLock19=api18.lock(ethLock19,overlap19,{...xx19,at:n+2300000,closedAt:2339999},1470.31,true,n+2300000,'',api18.step);
assert.equal(ethLock19.zoneHeldR19,true);assert.equal(ethLock19.lifeR18,first19);
const newZone19={...ethNext19,entry:1465,sl:1463.5,tp1:1473.5,from:{low:1464.6,high:1465.4}};
ethLock19=api18.lock(ethLock19,newZone19,{...xx19,at:n+2400000,closedAt:2519999},1470.31,true,n+2400000,'',api18.step);
assert.equal(ethLock19.state,'HẾT HIỆU LỰC');
ethLock19=api18.lock(ethLock19,newZone19,{...xx19,at:n+2401000,closedAt:2519999},1470.31,true,n+2401000,'',api18.step);assert.equal(ethLock19.lifeR18,first19);assert.equal(ethLock19.state,'HẾT HIỆU LỰC');
const nextEth1501={...xx19,at:n+2580000,closedAt:2699999};ethLock19=api18.lock(ethLock19,newZone19,nextEth1501,1470.31,true,nextEth1501.at,'',api18.step);
assert.equal(ethLock19.entry,1465);assert.notEqual(ethLock19.lifeR18,first19);
const newMsg19=api18.life.candidate('bot07','ETHUSDT',{...ethLock19.planR18,lifeR18:ethLock19.lifeR18,priorWhyR19:ethLock19.prior?.why},nextEth1501,'plan',nextEth1501.at);assert(newMsg19);assert.match(newMsg19.note,/trước khi xác minh chạm Entry/);api18.life.ack(newMsg19.id);
assert.equal(api18.life.candidate('bot07','ETHUSDT',{...ethLock19.planR18,lifeR18:ethLock19.lifeR18},nextEth1501,'plan',nextEth1501.at+1000),null);
const miss19=mk();feed(miss19);miss19.tick('BTCUSDT',101,n+1,n+1,1);assert.equal(miss19.s.orders[0].state,'CANCEL');assert.equal(miss19.s.orders[0].reason,'MISSED ENTRY / TP1');assert.equal(miss19.s.balance,1000);assert.equal(miss19.s.tradeTG.queue.length,0);
const sh19={tf:'3m',side:-1,entry:100,sl:101,tp1:95,netRR:3,sourceR115:'KC XA',from:{low:99.5,high:100.5}};
let shLock19=api18.lock(null,sh19,{...xx19,at:n,price:98},98,true,n,'',api18.step);shLock19=api18.lock(shLock19,null,{...xx19,at:n+1},94,true,n+1,'',api18.step);assert.equal(shLock19.state,'HẾT HIỆU LỰC');
shLock19=api18.lock(shLock19,{...sh19,entry:100.1,tp1:93,from:{low:99.6,high:100.6}},{...xx19,at:n+180000,closedAt:239999},98,true,n+180000,'',api18.step);assert.equal(shLock19.zoneHeldR19,true);
console.log('R1.9 ETH M3 overlap, TP1-before-entry retirement, multi-candle reload, distinct zone confirmation, SHORT symmetry and no false PnL passed');

assert(h.includes('stableScrollR110'));assert(h.includes('window.vrUiScrollingR110'));assert(h.includes('lastMainResultPaintR110'));assert(h.includes('dataset.orderR110'));assert(h.includes('dataset.gridR110'));assert(h.includes('window.autoTradeR1?.priceTick(code,p,t,n,id)'));assert(h.includes('dispatchR124()'));
console.log('R1.10 UI-only scroll guard, keyed order cards, stable result containers and live execution hook passed');

const strict12={...e,lifeR18:'200000-99999'};
for(const bad of [{tp2:100.5},{tp2:101},{tp2:null,tp3:103},{tp3:101.5},{tp3:Infinity},{sl:101},{tp1:null}]){
 const z=mk(),r=feed(z,[{...strict12,...bad}]);assert.equal(r.n,0);assert.equal(z.s.orders.length,0);assert.match(r.rows[0].status,/TỪ CHỐI/);
}
for(const [tail,want] of [[{tp2:null,tp3:null},[101]],[{tp3:null},[101,102]],[{},[101,102,103]]]){const z=mk();assert.equal(feed(z,[{...strict12,...tail}]).n,1);assert.deepEqual(z.s.orders[0].targets,want)}
const exact12=mk();feed(exact12,[strict12]);const o12=exact12.s.orders[0],before12=JSON.stringify([o12.entry,o12.sl,o12.targets,o12.qty]);let r12=feed(exact12,[{...strict12,tp2:102.5}],100.4,{active:true},n+1);assert.match(r12.rows[0].status,/TỪ CHỐI/);assert.equal(o12.scanOK,false);exact12.tick('BTCUSDT',100,n+2,n+2,1);assert.equal(o12.state,'WAIT');feed(exact12,[strict12],100.4,{active:true},n+3);exact12.tick('BTCUSDT',100,n+4,n+4,2);assert.equal(o12.state,'OPEN');feed(exact12,[{...strict12,lifeR18:'200001-99999',entry:100.1}],100.4,{active:true},n+5);assert.equal(exact12.s.orders.length,2);assert.equal(JSON.stringify([o12.entry,o12.sl,o12.targets,o12.qty]),before12);
const many12=mk(),all12=many12.frames.flatMap(tf=>[{...strict12,tf},{...strict12,tf,side:-1,sl:100.2,tp1:99,tp2:98,tp3:97}]);
for(const sym of ['BTCUSDT','ETHUSDT','XAUUSDT']){const r=many12.snapshot07(sym,all12,{sym,price:100,at:n},n,{active:true});assert.equal(r.n,24)}
assert.equal(many12.s.orders.length,72);assert(many12.allocation().used<=200+1e-7);assert(many12.available()>=100-1e-7);assert(many12.s.orders.every(o=>o.qty>0));assert.equal(many12.snapshot07('BTCUSDT',all12,{sym:'BTCUSDT',price:100,at:n+1},n+1,{active:true}).n,0);
const loss12=mk();loss12.s.dayPnl=-200;assert.equal(loss12.start(n),false);assert.equal(feed(loss12).n,0);loss12.s.dayPnl=-190;assert.equal(loss12.start(n),false);assert.equal(loss12.start(n+86400000),true);
const saved12=paperEngineR1({lossPct:3,maxOpen:3});assert.equal(saved12.s.lossPct,20);assert.equal(saved12.s.maxOpen,undefined);
const rep12=mk();feed(rep12,[strict12]);feed(rep12,[{...strict12,lifeR18:'200001-99999',tp2:100.5}],100.4,{active:true},n+1);assert.equal(rep12.s.orders[0].state,'WAIT');feed(rep12,[{...strict12,lifeR18:'200001-99999',entry:100.1}],100.4,{active:true},n+2);assert.equal(rep12.s.orders[0].state,'CANCEL');assert.equal(rep12.s.orders[1].state,'WAIT');
console.log('R1.12 exact plan, 72 independent lanes, capital/risk caps, duplicate guard and 20% UTC loss latch passed');

// R148: distinct bot lanes and durable realized accounting, confirmed signals only.
{const z=mk(),p={...e,pivot:90000,previousPivot:60000,method:'FAST'};assert.equal(feed(z).n,1);assert.equal(z.snapshot10('BTCUSDT','1h',[p],q,n).n,1);assert.equal(z.s.orders.length,2);assert.equal(z.snapshot10('BTCUSDT','1h',[p],q,n).n,0);assert.equal(z.snapshot10('HYPEUSDT','1h',[{...p,provisional:true}],{...q,sym:'HYPEUSDT'},n).n,0);assert.equal(z.snapshot10('HYPEUSDT','1h',[p],{...q,sym:'HYPEUSDT',at:n-16000},n).n,0);z.tick('BTCUSDT',100,n+1,n+1,1);assert.equal(z.s.sourceTotalsR148.bot07.fills,1);assert.equal(z.s.sourceTotalsR148.bot10.fills,1);z.tick('BTCUSDT',103,n+2,n+2,2);assert.equal(z.s.sourceTotalsR148.bot10.wins,1);assert(Math.abs(z.s.sourceTotalsR148.bot07.net+z.s.sourceTotalsR148.bot10.net-(z.s.balance-z.s.initial))<1e-7);assert.equal(paperEngineR1(z.s).s.sourceTotalsR148.bot10.closed,1);const y=mk();assert.equal(y.snapshot10('HYPEUSDT','1h',[p],{...q,sym:'HYPEUSDT'},n).n,1);y.pauseSource10(n+1);assert.equal(y.s.orders[0].state,'CANCEL');}
assert(h.includes('PNL THEO BOT'));assert(h.includes('VIET_BOT10_TRADE_R148'));console.log('R148 confirmed BOT10 paper admission, independent lanes, per-source net PNL and persistence PASS');


// R151.2: reproduce the actual reported core defects against emitted browser logic.
for(const [tf,span] of [['3m',180000],['5m',300000],['1h',3600000],['4h',14400000]])for(const side of [1,-1]){
 const q={atr:1,at:n,closedAt:n-1,price:100+side*5},p={tf,side,entry:100,sl:100-side*2,tp1:100+side*10,netRR:4,sourceR115:'A',from:{low:99.5,high:100.5}};
 const candidate={...p,entry:100+side*3,sl:100+side,tp1:100+side*12,from:{low:100+side*3-.5,high:100+side*3+.5}};
 const initial=()=>api18.lock(null,p,q,q.price,true,n,'',api18.step,true);
 let r=initial(),id=r.lifeR18;r=api18.lock(r,null,q,p.sl,false,n+1000,'',api18.step,true);assert.equal(r.state,'HẾT HIỆU LỰC');r=api18.lock(r,null,{...q,at:n+2000},q.price,true,n+2000,'',api18.step,true);assert.equal(r.state,'HẾT HIỆU LỰC');assert.equal(r.lifeR18,id);
 r=api18.lock(initial(),null,q,p.tp1,false,n+1000,'',api18.step,true);assert.equal(r.state,'HẾT HIỆU LỰC');
 r=api18.lock(initial(),null,q,p.sl,false,n+1000,'',api18.step,false);assert.equal(r.state,'CHỜ DỮ LIỆU MỚI');
 r=api18.lock(initial(),null,{...q,at:n+24*span},q.price,true,n+24*span,'',api18.step,true);assert.equal(r.state,'HẾT HIỆU LỰC');
 r=api18.lock(initial(),candidate,{...q,at:n+1000},q.price,true,n+1000,'',api18.step,true);assert(r.pending);
 r=api18.lock(r,null,q,q.price,false,n+2000,'',api18.step,true);assert(r.pending);
 r=api18.lock(r,candidate,{...q,at:n+span,closedAt:q.closedAt+span},q.price,true,n+span,'',api18.step,true);assert.equal(r.entry,candidate.entry);
}
const missing1512=mk();feed(missing1512,[p18]);const m1512=missing1512.s.orders[0];feed(missing1512,[],100.4,{active:true},n+1);assert.equal(m1512.scanOK,false);missing1512.tick('BTCUSDT',100,n+2,n+2,1);assert.equal(m1512.state,'WAIT');
console.log('R151.2 actual emitted lock: stale chart SL/TP, no resurrection, expiry, pending retention and paper snapshot guard passed');


// R151.3: penetration, recovery, and new same-area setup after a later structural pivot.
for(const side of [1,-1]){
 const n3=1800000000000,span=180000,quote={atr:1,at:n3,closedAt:n3-1,price:100+side*2};
 const p={tf:'3m',side,entry:100,sl:100-side*3,tp1:100+side*8,netRR:2,sourceR115:'A',from:{low:99.5,high:100.5,t:n3-span}};
 let r=api18.lock(null,p,quote,quote.price,true,n3,'',api18.step,true),id=r.lifeR18;
 r=api18.lock(r,null,quote,100-side,false,n3+1000,'',api18.step,true);assert.equal(r.entryPhaseR1513,'XUYÊN ENTRY');assert(r.touched);
 r=api18.lock(r,p,{...quote,at:n3+2000},100+side,true,n3+2000,'',api18.step,true);assert.equal(r.entryPhaseR1513,'HỒI QUA ENTRY');assert.equal(r.lifeR18,id);
 r=api18.lock(r,null,quote,p.sl,false,n3+3000,'',api18.step,true);assert.equal(r.state,'HẾT HIỆU LỰC');
 const p2={...p,entry:100+side*.05,from:{...p.from,t:n3+span}};
 const x2={...quote,at:n3+2*span,closedAt:n3+2*span-1};
 r=api18.lock(r,p2,x2,quote.price,true,x2.at,'',api18.step,true);assert.equal(r.state,'HẾT HIỆU LỰC');assert(r.pending);
 r=api18.lock(r,p2,{...x2,at:x2.at+1000},quote.price,true,x2.at+1000,'',api18.step,true);assert.equal(r.lifeR18,id);
 const x3={...x2,at:x2.at+span,closedAt:x2.closedAt+span};
 r=api18.lock(r,p2,x3,quote.price,true,x3.at,'',api18.step,true);assert.equal(r.state,'ĐANG ĐƯỢC BỘ LỌC XÁC NHẬN');assert.notEqual(r.lifeR18,id);
}
console.log('R151.3 observed entry penetration and fresh same-area pivot rearm passed');

assert(recoverySelfTestR1514());assert(h.includes('rebuildBandR1514(q,x,price,t)'));assert(h.includes('recoveryRows1514:c.slice(-250)'));console.log('R151.4 confirmed swing recovery and terminal UI cleanup passed');

// R152: do not reset the candidate on temporary missing reads, tolerate target drift,
// and expire an unconfirmed plan after five candles. Mirror long and short.
for(const side of [1,-1])for(const [tf,span] of [['3m',180000],['15m',900000],['1h',3600000],['4h',14400000]]){
 const t=1800000000000,x={atr:1,at:t,closedAt:t-1,price:100+side*5};
 const p={tf,side,entry:100,sl:100-side*2,tp1:100+side*10,netRR:4,sourceR115:'A',from:{low:99.5,high:100.5}};
 const q={...p,entry:100+side*3,sl:100+side,tp1:100+side*12,sourceR115:'B',from:{low:100+side*3-.5,high:100+side*3+.5}};
 const lock=(r,e,z,price=x.price,ok=true,now=z.at)=>api18.lock(r,e,z,price,ok,now,'',api18.step,true);
 let r=lock(null,p,x),id=r.lifeR18;r=lock(r,q,{...x,at:t+1000});assert(r.pending);
 r=lock(r,null,{...x,at:t+2000});assert(r.pending);assert.equal(r.lifeR18,id);
 r=lock(r,{...q,tp1:q.tp1+side*.6},{...x,at:t+span,closedAt:x.closedAt+span});assert.notEqual(r.lifeR18,id);
 r=lock(null,p,x);r=lock(r,null,{...x,at:t+5*span});assert.equal(r.state,'HẾT HIỆU LỰC');
}
console.log('R152 pending survives missing scans, moving TP, 5-candle expiry, LONG/SHORT M3/M15/H1/H4 passed');
