import assert from 'node:assert/strict';
import {entrySOS07Plan, entrySOS07Event, entrySOS07Id, entrySOS07Message} from './bot07-entry-sos.mjs';
import {signalIdentity} from './worker.mjs';

const now = 1800000000000;
const row = Object.freeze({tf:'15m',side:1,lifeR18:'1799999900000-1799999099999',entry:100,tp1:110,sl:90,atr:2,
  state:'ĐANG ĐƯỢC BỘ LỌC XÁC NHẬN',firstAt:now-10000,confirmedAtR1473:now-10000});
const plan = entrySOS07Plan('BTCUSDT',row,now);
const quote = price => ({sym:'BTCUSDT',price,at:now});
assert.equal(entrySOS07Event(plan,quote(101),now),null);
assert.equal(entrySOS07Event(plan,quote(100),now),'TOUCH');
assert.equal(entrySOS07Event(plan,quote(100.02),now),'TOUCH');
assert.equal(entrySOS07Event(plan,quote(99.9),now),'BREAK');
const short = entrySOS07Plan('BTCUSDT',{...row,side:-1,tp1:90,sl:110},now);
assert.equal(entrySOS07Event(short,quote(99),now),null);
assert.equal(entrySOS07Event(short,quote(100),now),'TOUCH');
assert.equal(entrySOS07Event(short,quote(100.1),now),'BREAK');
for (const patch of [{at:now-5001},{at:now+1001},{price:NaN},{price:Infinity},{price:0},{sym:'ETHUSDT'}])
  assert.equal(entrySOS07Event(plan,{...quote(100),...patch},now),null);
for (const patch of [{state:'HẾT HIỆU LỰC'},{state:'CHỜ DỮ LIỆU MỚI'},{lifeR18:''},{entry:NaN},
  {side:0},{sl:101},{tf:'BAD'},{confirmedAtR1473:now-5*900000}])
  assert.equal(entrySOS07Plan('BTCUSDT',{...row,...patch},now),null);
const touch = {id:entrySOS07Id(plan,'TOUCH'),text:entrySOS07Message(plan,'TOUCH',quote(100))};
const broken = {id:entrySOS07Id(plan,'BREAK'),text:entrySOS07Message(plan,'BREAK',quote(99))};
const keys = [touch,broken,{id:entrySOS07Id(short,'TOUCH'),text:entrySOS07Message(short,'TOUCH',quote(100))},
  {id:entrySOS07Id({...plan,life:'1800000000000-1799999999999'},'TOUCH'),text:touch.text},
  {id:entrySOS07Id({...plan,entry:100.01},'TOUCH'),text:touch.text}].map(signalIdentity);
assert(keys.every(key=>key?.kind==='sos'&&!key.error));
assert.equal(new Set(keys.map(key=>key.key)).size,keys.length,'Worker must not collapse event / timeframe / side / scenario IDs');
assert.equal(signalIdentity(touch).key,signalIdentity(touch).key);
assert(touch.id.length<=250 && touch.text.length<=3500);
assert.match(touch.text,/BOT 07 · 🚨 SOS ENTRY · CHẠM ENTRY/);
assert.match(broken.text,/XUYÊN ENTRY/);
assert.equal(row.entry,100); assert.equal(row.state,'ĐANG ĐƯỢC BỘ LỌC XÁC NHẬN');
console.log('PASS BOT07 SOS Entry: LONG/SHORT, zone tolerance, fresh quotes, valid plans, existing server dedup identities');
