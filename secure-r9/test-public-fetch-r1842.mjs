import {publicCandleFetchR1842} from './worker.mjs';
import assert from 'node:assert/strict';
let calls=0;
const fake=async (url,opts)=>{calls++;assert.equal(typeof url,'string');assert.equal(opts.redirect,'manual');assert.equal(opts.method,'GET');assert.equal(opts.headers,undefined);assert.ok(opts.signal);return new Response(null,{status:302,headers:{Location:'https://example.invalid/'}})};
for(const url of ['https://fapi.binance.com/fapi/v1/klines?symbol=BTCUSDT','https://data.binance.vision/data/futures/um/daily/klines/BTCUSDT/1h/BTCUSDT-1h-2026-11-01.zip']){
 const res=await publicCandleFetchR1842(url,1000,fake);assert.equal(res.status,302);
}
assert.equal(calls,2);
await assert.rejects(()=>publicCandleFetchR1842('https://example.invalid/',1000,fake),/Invalid public/);
assert.equal(calls,2);
console.log('R184.2 public fetch compatibility: REST/ZIP manual, no credentials, host allowlist; passed');
