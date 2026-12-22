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
const {preview,crossing}=trend14()
for(const d of [-1,1]){
 const a=candles(d),closed=read(a,'15m',now)
 const before={live:preview(a,now,closed)}
 assert.equal(before.live.g.early,false)
 a[250].splice(1,4,...(d<0?[251,254,246,253]:[749,754,746,747]))
 a[250][7]=200;a[250][10]=100-20*d
 const live=preview(a,now+60000,closed)
 assert.deepEqual(read(a,'15m',now+60000),closed)
 assert.equal(live.g.side,-d)
 assert.equal(live.g.early,true)
 for(const k of ['trend','flow','absorption','exhaustion','reversal'])assert(live.g[k]>=0&&live.g[k]<=100)
 assert(!crossing(null,{live},now+60000))
 assert(crossing(before,{live},now+60000))
 assert(!crossing({live},{live:{...live,seen:now+120000}},now+120000))
 assert(!crossing(before,{live},now+ms))
 assert.equal(preview(a,now+ms,closed),null)
 a[250][7]=40;a[250][10]=20+12*d
 const weak=preview(a,now+60000,closed)
 assert(!weak.g.early&&weak.g.absorption<40&&!weak.g.weakening)
 a[250][10]=42
 assert.equal(preview(a,now+60000,closed),null)
}
console.log('V2 live mirrored reversal, stronger pressure, first scan, repeats and expiry PASS')
const {transition}=trend14()
for (const side of [1,-1]){
 const series=Array.from({length:235},(_,i)=>[i*ms,100,101,99,100,1,(i+1)*ms-1,100,1,1,50])
 const steps=[[100,100,93,94,250,50],[94,99,93,98,110,45],[95,98,90,96,250,75],
  [96,101,96,100,180,110],[100,104,100,103,170,100],[103,108,103,107,180,110],[107,108,89,89,100,20]]
 let prev,anchor
 for (const [i,[o,h,l,c,v,b]] of steps.entries()){
  const t=series.length*ms,closed=read(series,'15m',t)
  series.push([t,...(side===1?[o,h,l,c]:[200-o,200-l,200-h,200-c]),1,t+ms-1,v,1,1,side===1?b:v-b])
  const live=preview(series,t+100,closed)
  assert.deepEqual(read(series,'15m',t+100),closed)
  const r=read(series,'15m',t+ms)
  assert.equal(r.v3.stage,(i+1)%7)
  if(i===2)anchor=r.v3.at
  if(i>=2&&i<6){
   assert.equal(r.v3.at,anchor)
   assert(r.v3.memory>0)
   assert.equal(r.v3.side,side)
  }
  if(i===3){
   assert.equal(side>0?r.wick:r.top,0)
   assert(transition({live:prev},{live},t+100))
   assert(!transition(null,{live},t+100))
   assert(!transition({live},{live:{...live,seen:t+200}},t+200))
   assert(!transition({live:prev},{live},t+ms))
  }
  if(i===4)assert.equal(live.v3.stage,4)
  if(i===6){
   assert.equal(r.v3.memory,0)
   assert(r.v3.invalid)
   series.at(-1)[4]=side===1?107:93
   assert.equal(preview(series,t+200,closed).v3.at,anchor)
  }
  prev=live
 }
}
console.log('V3 six phases, wickless continuation, tentative invalidation, reset and mirrored alerts PASS')
const {freshSignal,flowView}=trend14()
for(const side of [1,-1]){
 const rows=Array.from({length:225},(_,i)=>[i*ms,100,101,99,100,1,(i+1)*ms-1,100,1,1,50])
 const primary=side===1?'long':'short',opposite=side===1?'short':'long'
 function push(o,h,l,c,v,d){
  const t=rows.length*ms
  rows.push([t,...(side===1?[o,h,l,c]:[200-o,200-l,200-h,200-c]),1,t+ms-1,v,1,1,v*(1+side*d/100)/2])
  return read(rows,'15m',t+ms)
 }
 const anchor=push(100,101,90,99.5,200,-19.3)
 assert.equal(anchor.v4[primary].stage,3)
 const quiet=push(99.5,100,95,97,40,-9.5)
 const spike=push(97,105,97,104,200,17.2)
 assert.equal(spike.v4[primary].stage,4)
 assert.equal(spike.v4[opposite].stage,1)
 const next=push(104,109,103,108,95,8.7)
 assert.equal(next.v4[primary].stage,5)
 assert.equal(next.v4[opposite].stage,0)
 assert.equal(next.v4[primary].at,anchor.v4[primary].at)
 const check=(a,b)=>freshSignal({live:{...a,seen:a.end}},{live:{...b,seen:b.end}},b.end)
 assert.equal(check(quiet,spike).side,side)
 assert.equal(check(spike,next),null)
 const counter=push(108,110,97,98,250,-21)
 assert.equal(counter.v4[primary].at,anchor.v4[primary].at)
 assert(counter.v4[primary].memory>0)
 const invalid=push(98,99,88,89,90,-18)
 assert.equal(invalid.v4[primary].memory,0)
 const base={totalOI:100,live:{end:ms,seen:1,c:100,buy:30,sell:30}}
 const sample={totalOI:99,macro:-side,live:{end:ms,seen:60001,c:100+side,buy:60+side*5,sell:60-side*5}}
 assert.match(flowView(base,sample).note,side===1?/đóng SHORT/:/đóng LONG/)
 assert.match(flowView(base,sample).note,/hồi kỹ thuật/)
 assert.match(flowView(base,{...sample,totalOI:101}).note,/OI tăng/)
 assert.equal(flowView(null,sample).delta,null)
 assert.equal(flowView(base,{...sample,live:{...sample.live,end:ms*2}}).delta,null)
}
console.log('V4 mirrored BTC delta, independent regions, invalidation, OI and sample boundaries PASS')
