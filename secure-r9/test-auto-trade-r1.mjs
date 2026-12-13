import assert from 'node:assert/strict';
import fs from 'node:fs';
import {paperEngineR1,paperMetricsR13} from './auto-trade-r1.mjs';
const n=100000,e={tf:'1h',side:1,entry:100,sl:99.8,tp1:101,tp2:102,tp3:103,netRR:3},q={sym:'BTCUSDT',price:100.4,at:n};
const mk=()=>{const a=paperEngineR1();assert(a.start(n));return a};
const feed=(a,es=[e],price=100.4,meta={active:true},t=n)=>a.snapshot07('BTCUSDT',es,{...q,price,at:t},t,meta);
const a=mk();assert.equal(a.ingest('main','BTCUSDT',[e],q,n),0);assert.equal(feed(a).n,1);const o=a.s.orders[0];assert.equal(o.leverage,100);assert(o.margin<=100);assert.equal(o.mode,'LIMIT');assert.equal(feed(a).n,0);a.tick('BTCUSDT',100,n+1,n+1);assert.equal(o.state,'OPEN');a.tick('BTCUSDT',101,n+2,n+2);assert.equal(o.next,1);a.stop(n+3);a.tick('BTCUSDT',103,n+4,n+4);assert.equal(o.state,'CLOSED');assert.equal(o.next,3);
const b=mk();feed(b,[e],99.9);assert.equal(b.s.orders[0].mode,'STOP');b.tick('BTCUSDT',99.95,n+1,n+1);assert.equal(b.s.orders[0].state,'WAIT');b.tick('BTCUSDT',100,n+2,n+2);assert.equal(b.s.orders[0].state,'OPEN');
const c=mk();feed(c);feed(c,[],100.4,{active:true,invalid:[{tf:'1h',side:1}]},n+1);assert.equal(c.s.orders[0].state,'CANCEL');
const d=mk();feed(d);feed(d,[],100.4,{active:true},n+1);d.tick('BTCUSDT',100,n+2,n+2);assert.equal(d.s.orders[0].state,'OPEN');
const k=mk();feed(k,[{...e,sl:95}]);k.tick('BTCUSDT',100,n+1,n+1);k.tick('BTCUSDT',99,n+2,n+2);assert.equal(k.s.orders[0].reason,'LIQ EST');
const reload=paperEngineR1(a.s);assert.equal(reload.s.enabled,false);
const h=fs.readFileSync('secure-r9/dist/index.html','utf8');assert(h.includes('AUTO TRADE R1.7 · BOT07 x100 PAPER'));assert(h.includes('window.autoTradeR1?.feed("bot07"'));assert(!h.includes('window.autoTradeR1?.feed("main"'));assert(!h.includes('PAPER AUX'));assert(h.includes('autoTradeVisibleR11'));assert(h.includes('autoTradeLaunchR11'));assert(h.includes('Kết quả lọc BOT07 → TRADE'));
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

const ui15=h.match(/host\.innerHTML='<h3[^']*AUTO TRADE R1\.7[^']*';/)?.[0]||'';
assert(ui15.includes('data-overview'));assert(ui15.indexOf('data-overview')<ui15.indexOf('data-wait-title'));assert(ui15.indexOf('data-wait-title')<ui15.indexOf('data-open-title'));assert(ui15.indexOf('data-open-title')<ui15.indexOf('data-account'));assert(h.includes('switchPaint'));assert(h.includes('data-atr-state=on'));assert(h.includes('data-atr-state=off'));assert(h.includes("['Entry',f(o.entry),'#e8bf67']"));
console.log('R1.5 compact order priority and independent state colors passed');

const frameEngine=mk();frameEngine.setFrames(['1m','3m','5m'],n);
const filtered=frameEngine.snapshot07('BTCUSDT',[e,{...e,tf:'3m'}],q,n,{active:true,frames:['1h','3m']});assert.equal(filtered.n,1);assert.equal(frameEngine.s.orders[0].tf,'3m');assert.equal(filtered.rows[0].status,'KHUNG TRADE TẮT');assert.deepEqual(filtered.frames,['3m','1h']);
frameEngine.setFrames(['5m'],n+1);assert.equal(frameEngine.s.orders[0].state,'CANCEL');assert.equal(frameEngine.s.orders[0].reason,'TRADE FRAME OFF');assert.deepEqual(paperEngineR1(frameEngine.s).s.tradeFrames,['5m']);
const held=mk();feed(held);held.tick('BTCUSDT',100,n+1,n+1);held.setFrames(['3m'],n+2);assert.equal(held.s.orders[0].state,'OPEN');held.tick('BTCUSDT',103,n+3,n+3);assert.equal(held.s.orders[0].state,'CLOSED');
const emptyFrames=mk();emptyFrames.setFrames([],n);assert.equal(feed(emptyFrames).n,0);assert.deepEqual(paperEngineR1(emptyFrames.s).s.tradeFrames,[]);
assert(h.includes('NGẮN M1–M5'));assert(h.includes('data-trade-frame')||h.includes('dataset.tradeFrame'));assert(h.includes('frames:st.selected'));
console.log('R1.6 separate Trade timeframe selection, no excluded pending fills, preserve open positions and persistence passed');

const late=mk();feed(late);feed(late,[],100.4,{active:true},n+25000);late.tick('BTCUSDT',100,n+26000,n+26000,1);assert.equal(late.s.orders[0].state,'OPEN');
late.tick('BTCUSDT',101,n+26000,n+26000,2);assert.equal(late.s.orders[0].next,1);late.tick('BTCUSDT',103,n+26000,n+26000,2);assert.equal(late.s.orders[0].next,1);late.tick('BTCUSDT',103,n+26000,n+26000,3);assert.equal(late.s.orders[0].state,'CLOSED');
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
