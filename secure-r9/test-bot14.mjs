import assert from 'node:assert/strict'
import {trend14} from './bot14.mjs'
const {read,combine}=trend14(),ms=900000,now=250*ms
const candles=d=>Array.from({length:251},(_,i)=>{
 const c=500+d*i,t=i*ms
 return [t,c,c+1,c-1,c,10,t+ms-1,100,1,2,50+20*d]
})
for(const d of [-1,0,1]){
 const a=candles(d),r=read(a,'15m',now)
 assert.equal(r.state,d*3)
 assert.equal(r.c,500+d*249)
 assert.equal(r.cvd,800*d)
 assert.equal(combine(Array(7).fill(r)).bias,d)
 assert.throws(()=>read(a.slice(80),'15m',now))
 assert.throws(()=>read(a.slice(0,-2),'15m',now))
 a.splice(180,1)
 assert.throws(()=>read(a,'15m',now))
}
const up=read(candles(1),'15m',now),down=read(candles(-1),'15m',now)
assert.equal(combine([up,up,{...down,change:1,f:20},down,down,down,down]).phase,'Đảo chiều sớm')
console.log('B14 closed candles, stale, missing, trend, flow and transition PASS')
