import {queueTestR1511} from './telegram-07-queue-r1511.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {tgPriceOK4911} from './telegram-4911.mjs';
const h=fs.readFileSync('secure-r9/dist/index.html','utf8');
const long='BTCUSDT · H1 · 🟢 LONG\nENTRY: 🟡 100\nTP1: 🟢 110\nSL: 🔴 95',short='ETHUSDT · M15 · 🔴 SHORT\nENTRY: 🟡 100\nTP1: 🟢 90\nSL: 🔴 105';
const now=30000;
for(const [sym,body] of [['BTCUSDT',long],['ETHUSDT',short],['XAUUSDT',long.replace('BTCUSDT','XAUUSDT')]]){
 assert(tgPriceOK4911(body,{sym,price:100,at:now-19000},sym,now));
 assert(!tgPriceOK4911(body,{sym,price:100,at:now-21000},sym,now));
 assert(!tgPriceOK4911(body,{sym,price:111,at:now},sym,now));
 assert(!tgPriceOK4911(body,{sym,price:90,at:now},sym,now));
 assert(!tgPriceOK4911(body,{sym:'OTHERUSDT',price:100,at:now},sym,now));
}
assert(h.includes('V4.9.11 TELEGRAM FULL FIX'));
assert(h.includes("now-(st.validAtR124||0)<=20000"));
assert(h.includes("until:Math.min(x.t+ms(tf)-1,now+20000)") && h.includes("if(Date.now()>v.until){pending.delete(key)"));
assert(h.includes("tgSelected07(st,a.kind==='sos'?'sos':'trade')"));
assert(h.includes("lifeBlocked:lifeBlocked4911"));
assert(h.includes("auxStat4911(item.type,ack.duplicate?'dup':'sent')"));
assert(h.includes("return void wait()"));
assert(h.includes("tgAuxDiag4911"));
for(const m of h.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script\s*>/gi))if(m[1].includes('tgPriceOK4911')||m[1].includes('tgAuxStats4911'))new Function(m[1]);
console.log('V4.9.11 price freshness, invalidation, independent SOS gates, auxiliary queue and generated script syntax passed');

assert(queueTestR1511());assert(h.includes('function tgQueuePruneR1511'));assert(h.includes('tgQueueStateR1511(st,id,a,now)'));console.log('R151.1 queue retention and revalidation passed');
