import assert from 'node:assert/strict'
import {makeLiveFootprintR150} from './bot10-public/live-footprint-r150.mjs'
import {flowEngine} from './flow-audit.mjs'
const {analyze,assess,alert}=flowEngine(),now=1800000+59000
const bar=(t,buy=15)=>[t,98,101,90,100,1,t+59999,100,1,1,buy]
const bars=Array.from({length:20},(_,i)=>bar(600000+i*60000,i<17?10:35))
const snap={at:now,closed:false,bar:bar(1800000,20)}
snap.bar[6]=1859999
const b=analyze(bars,snap,now)
assert.ok(b.live&&b.down&&!b.up&&b.d===-60&&b.cvd===-90&&b.slope>0)
assert.equal(assess(b,null,{},1).decision,'THIẾU')
assert.equal(analyze(bars,{...snap,at:now-6000},now).live,false)
assert.equal(analyze(bars.slice(0,10),snap,now),null)
let socket,clock=now
const hub=makeLiveFootprintR150({clock:()=>clock,Socket:class {constructor(){socket=this}close(){}}})
hub.watch('BTCUSDT')
let id=1
function send(t,p,m){clock=t;socket.onmessage({data:JSON.stringify({e:'aggTrade',s:'BTCUSDT',a:id++,m,T:t,p,q:1})})}
for(let i=0;i<=60;i++)send(now-60000+i*1000,i<30?91:100,i!==1&&i<30)
let z=hub.zones('BTCUSDT',b.t,b.end,b.l,b.h,now)
assert.equal(z.bs,28*91);assert.equal(z.bb,91);assert.equal(z.tb,31*100)
assert.equal(assess(b,z,{},1).excess,27*91)
assert.equal(assess({...b,down:false},z,{},1).excess,null)
assert.equal(assess({...b,up:true},z,{},-1).excess,3100)
assert.equal(hub.zones('BTCUSDT',b.t,b.end,b.l,b.h,now+8000),null)
id++;send(now,100,false)
assert.equal(hub.zones('BTCUSDT',b.t,b.end,b.l,b.h,now),null)
for(const [i,prefix] of ['dual-h3-v3:macd','dual-h3-v3:ema','macd-wide04-v2:smartmacd','ema-wide05-v1:smartema','early182:boll','entry-reference182:boll'].entries()){
 assert.equal(alert(prefix+':BTCUSDT:15m:-1:123').bot,'0'+Math.min(i+2,6))
}
assert.equal(alert('test:macd:BTCUSDT:15m:1:123'),null)
console.log('FLOW 02-06 signs, trend, wick, zone volume, missing data, routing PASS')
