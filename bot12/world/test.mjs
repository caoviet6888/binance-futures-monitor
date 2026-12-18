import assert from 'node:assert/strict'
import {instruments,contract,parseDaily,parseHourly,movement} from './sources.mjs'
import app from '../dist/server/index.js'
const t=Date.now()
const bar=(end,p)=>[0,0,0,0,p,0,end]
const d=parseHourly([bar(t-3600001,100),bar(t-1,101),bar(t+3599999,5)],t)
assert.equal(d.length,2)
assert.equal(+movement(d,1,true).toFixed(2),1)
assert.equal(movement(d,24,true),null)
assert.equal(movement([[1,100],[7200001,99]],1,true),null)
const daily=parseDaily('date,v\n2026-11-01,10\n2026-11-02,\n2026-11-03,11')
assert.equal(daily.length,2)
assert.equal(+movement(daily,1,false).toFixed(2),10)
assert.equal(instruments.length,17)
assert.equal(instruments.filter(x=>contract(x[0])).length,10)
assert.equal((await app.fetch(new Request('http://test/global?id=INVALID'))).status,400)
const markup=await (await app.fetch(new Request('http://test/'))).text()
assert(markup.includes('Thị trường thế giới'))
for(const js of markup.split('<script>').slice(1))new Function(js.split('</script>')[0])
console.log('PASS 17 instruments / last closed bar / missing periods / source allowlist')
import {relation} from './sources.mjs'
const h=3600000
const seq=Array.from({length:48},(_,i)=>[i*h,100+Math.sin(i)*5+i])
const inverse=seq.map(([t,v])=>[t,1/v])
const flat=seq.map(([t])=>[t,50])
assert.equal(relation(seq,seq,h).n,36)
assert(Math.abs(relation(seq,inverse,h).r+1)<1e-9)
assert.equal(relation(seq,flat,h).r,null)
assert.equal(relation(seq,seq.slice(0,-1),h).r,null)
assert.equal(relation(seq.slice(0,21),seq,h).r,null)
assert.equal(relation(seq.slice(0,22),seq,h).r,1)
const spike=structuredClone(seq);spike.at(-1)[1]=5
const check=relation(spike,seq,h)
assert.equal(check.r,1)
assert(check.move<0)
assert.equal(relation(seq.filter((_,i)=>i!==46),seq,h).r,null)
console.log('PASS correlation, separate latest period, missing/flat data')
