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
const sim=replay({BTC:model,ETH:model},false)
assert.ok(sim.trades.length>=1000)
console.log('Synthetic only, trades',sim.trades.length)
const loss=structuredClone(model)
loss.out[1].p.fill(.9)
loss.rows.forEach(r=>r.c=r.o*.98)
const stopped=replay({BTC:loss,ETH:loss},false)
assert.ok(stopped.dd>=.03&&stopped.trades.length<300)
const d={asks:[[100.01,200]],bids:[[100,200]],E:100}
assert.ok(book(d,101).spread<5)
assert.throws(()=>book(d,30000))
assert.throws(()=>book({...d,bids:[[100,1]]},101))
assert.equal(alert('dual-h3-v3:ema:BTCUSDT:5m:1:10','Entry tham chiếu 100',100).code,'03')
assert.equal(alert('ema-wide05-v1:smartema:ETHUSDT:15m:-1:10','Giá nến LIVE 10',100).code,'05')
assert.equal(alert('dual-h3-v3:ema:FILUSDT:5m:1:10','Entry tham chiếu 100',100),undefined)
console.log('BOT 13 PASS')
const {decide,flow,advance,wallet}=engine13()
const good={ready:true,rv:1,atr:1,wide:true,turn:1,side:1,regime:0,dirs:[-1,-1,-1,1,1],n:40,edge:.002}
assert.equal(decide(good,.61),'')
for(const patch of [{ready:false},{wide:false},{turn:0},{edge:0},{n:29},{rv:6},{regime:-1,dirs:[-1,-1,-1,-1,-1]}])assert.ok(decide({...good,...patch},.61))
assert.ok(decide(good,.53))
const w=wallet()
const quotes=price=>({BTC:{price,side:1,p:.65,reason:''}})
advance(w,step,quotes(100));advance(w,step,quotes(80))
assert.equal(w.total,0)
advance(w,2*step,quotes(101))
assert.ok(Math.abs(w.cash-1400.086)<1e-8)
for(let i=3;i<20;i++)advance(w,i*step,quotes(101*2**(2-i)))
assert.ok(w.dd>=.03&&w.positions.length===0)
const past=[{coin:'BTC',now:step,k:1,flow:[1,1,1,1],oi:100,base:.5,y:1}]
assert.ok(flow(past,'BTC',.5,{imb:.5},101,.001,.8,step*2).p>.5)
assert.equal(flow(past,'ETH',.5,{imb:.5},101,.001,.8,step*2).p,.5)
const wave=fit(bars.map((r,i)=>({...r,h:Math.max(r.o,r.c)+.01,l:Math.min(r.o,r.c)-.01})))
const filtered=replay({BTC:wave,ETH:wave})
console.log('Synthetic V2 trades',filtered.trades.length,'skips',filtered.paused)
assert.ok(filtered.paused>0&&filtered.trades.length>0)
assert.deepEqual(wave.f.slice(0,1700),fit(wave.rows.slice(0,1700)).f)
