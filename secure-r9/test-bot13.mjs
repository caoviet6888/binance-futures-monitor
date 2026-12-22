import assert from 'node:assert/strict'
import {engine13} from './bot13.mjs'
const {step,parse,fit,replay,book,alert,periods}=engine13()
const rows=Array.from({length:4000},(_,i)=>{
 const t=i*step,o=100+5*Math.sin(i/9),c=100+5*Math.sin((i+1)/9)
 return [t,o,106,94,c,100,t+step-1,0,0,50]
})
const end=rows.length*step
assert.throws(()=>parse(rows.slice(1,10),end))
const bars=parse(rows,end),model=fit(bars),prefix=fit(bars.slice(0,700))
for(const k of periods){
 assert.deepEqual(model.out[k].p.slice(0,700),prefix.out[k].p)
 assert.equal(model.out[k].n,4000-240-k)
 assert.ok(model.out[k].brier>=0&&model.out[k].brier<=1)
}
const sim=replay({BTC:model,ETH:model})
assert.ok(sim.trades.length>=1000)
console.log('Synthetic only, trades',sim.trades.length)
const loss=structuredClone(model)
loss.out[1].p.fill(.9)
loss.rows.forEach(r=>r.c=r.o*.98)
const stopped=replay({BTC:loss,ETH:loss})
assert.ok(stopped.dd>=.03&&stopped.trades.length<300)
const d={asks:[[100.01,200]],bids:[[100,200]],E:100}
assert.ok(book(d,101).spread<5)
assert.throws(()=>book(d,30000))
assert.throws(()=>book({...d,bids:[[100,1]]},101))
assert.equal(alert('dual-h3-v3:ema:BTCUSDT:5m:1:10','Entry tham chiếu 100',100).code,'03')
assert.equal(alert('ema-wide05-v1:smartema:ETHUSDT:15m:-1:10','Giá nến LIVE 10',100).code,'05')
assert.equal(alert('dual-h3-v3:ema:FILUSDT:5m:1:10','Entry tham chiếu 100',100),undefined)
console.log('BOT 13 PASS')
