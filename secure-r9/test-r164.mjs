import {plan164,event164,id164,text164,load164} from './live-r164.mjs';
import {signalIdentity} from './worker.mjs';
const x={atr:10,closedAt:1000,candles12:[{closeAt:1000,c:150}]},row={tf:'15m',side:1,flow:0,analysis:{stage:'CHỜ GIÁ',view:'SIDEWAY',source:'HT XA V190',zone:{lo:98.5,hi:101.5},preliminary:{valid:true,entry:101.5,sl:95,targets:[120,130,140]}}},opts={watch:true,confirm:true,sos:true};
const p=plan164(row,x,150,false);if(!p)throw Error('R164 plan far from live / above TP');
const e=event164(null,p,null,x,150,opts);if(e?.type!=='WATCH'||!text164('BTCUSDT',e).includes('CHƯA XÁC NHẬN ENTRY'))throw Error('R164 preconfirm alert');
if(event164(e.next,p,null,x,150,opts))throw Error('R164 duplicate');
if(event164(e.next,{...p,closed:2000},null,{...x,closedAt:2000},150,opts))throw Error('R164 same geometry next candle');
const near=event164(e.next,p,null,x,104,opts);if(near?.type!=='NEAR'||event164(near.next,p,null,x,104,opts))throw Error('R164 near once');
const touch=event164(near.next,p,null,x,101,opts);if(touch?.type!=='TOUCH'||event164(touch.next,p,null,x,101,opts))throw Error('R164 touch once');
const conf={...p,stage:'CONFIRMED',confirmTF:'1m'},c=event164(touch.next,p,conf,x,102,opts);if(c?.type!=='CONFIRMED'||event164(c.next,p,conf,x,102,opts))throw Error('R164 same candle confirmation');
const newer={...p,lo:88,hi:91,anchor:89.5,invalid:87,entry:91,sl:84,closed:1000};const n=event164(e.next,newer,null,x,150,opts);if(n?.type!=='NEW'||n.id===e.id)throw Error('R164 new plan same candle');
const can=event164(e.next,null,null,{...x,closedAt:2000,candles12:[{closeAt:2000,c:96}]},96,opts);if(can?.type!=='CANCEL'||event164(can.next,p,null,x,150,opts))throw Error('R164 invalidated plan no repeat');
if(event164(null,p,null,x,150,{...opts,watch:false}))throw Error('R164 opt out');
if(plan164({...row,analysis:{...row.analysis,stage:'DỰ PHÒNG · CHỜ CẤU TRÚC MỚI'}},x,150,false))throw Error('R164 reserve');
if(plan164({...row,analysis:{...row.analysis,preliminary:{...row.analysis.preliminary,valid:false}}},x,150,false))throw Error('R164 invalid RR');
for(const ev of [e,near,touch,c,n,can]){const data={id:id164('BTCUSDT','15m:1',ev),text:text164('BTCUSDT',ev)},sig=signalIdentity(data);if(!sig||sig.error)throw Error('R164 worker format '+JSON.stringify(sig));}
const m=load164({getItem:()=>JSON.stringify({'15m:1':e.next})},'BTCUSDT');if(event164(m.get('15m:1'),p,null,x,150,opts))throw Error('R164 reload dedupe');
console.log('R164 pre-confirmation watch, new plan same candle, near/touch, confirmation, cancel, opt-out, RR, worker format and reload dedupe passed');
