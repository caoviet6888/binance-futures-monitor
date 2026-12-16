import assert from 'node:assert/strict';
import {makeLiveFootprintR150,liveFootprintBriefR150} from './bot10-public/live-footprint-r150.mjs';
let t=1800000000000;const sockets=[];class Mock{constructor(url){this.url=url;sockets.push(this)}close(){this.closed=true}}
const h=makeLiveFootprintR150({clock:()=>t,Socket:Mock,maxSymbols:2});assert(h.watch('BTCUSDT','BRAIN'));assert(h.watch('BTCUSDT','BOT10'));assert.equal(sockets.length,1);assert.match(sockets[0].url,/market\/ws\/btcusdt@aggTrade$/);
const ws=sockets[0];ws.onopen();const send=(id,s='BTCUSDT')=>ws.onmessage({data:JSON.stringify({e:'aggTrade',s,a:id,T:t,p:'100',q:'1',m:id%2===0})});
for(let i=1;i<=310;i++){t+=1000;send(i)}
let v=h.snapshot('BTCUSDT');for(const key of ['30s','M1','M3','M5'])assert(v[key].complete,key);assert.match(liveFootprintBriefR150(v),/M5 Δ/);assert(v.M5.count>=300);
h.release('BOT10');assert(!ws.closed);t+=1000;send(313);v=h.snapshot('BTCUSDT');assert(!v['30s'].complete,'gap reset');t+=6000;assert.equal(h.snapshot('BTCUSDT'),null);
h.release('BRAIN');assert(ws.closed);assert.equal(h.status().length,0);
console.log('R150 shared socket, multi-window warmup, gap reset, stale rejection and owner release PASS');
