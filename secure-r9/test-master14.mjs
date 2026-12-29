import assert from 'node:assert/strict'
import {master14,panel14} from './master14.mjs'
const M=master14(),now=14400000+60000
function setup(s){
 const z={T:14399999,c:100,atr:2,fan:s,st:s,bias:s,hist:s,fast:s,r:50+s,k:50+s,d:50,bos:s,sweep:0,touch:0,dbl:0,X:Array(31).fill(0)}
 const list=Array.from({length:4},()=>({s,R:[{...z,bos:-s},z]}))
 const tape={live:{s,c:100,model:"Test"},at:now,r:{hist:s,k:{event:now,end:15299999,c:100},windows:{15:{delta:s},60:{delta:s},300:{delta:s,move:s}}},x:{m:{cvd:s,end:z.T},oi:.01,funding:0}}
 return {list,tape}
}
for(const s of [-1,1]){
 const {list,tape}=setup(s),log=[],out=M.evaluate(list,tape,now,log)
 assert.equal(out.s,s);assert.equal(out.shift,s)
 assert(M.record(log,out,now));assert(!M.record(log,out,now))
 const t=log[0].start
 assert.equal(t,14700000)
 const b={t,o:100,T:t+299999,h:101,l:99,c:100}
 assert(!M.settle(log,[list[0].R[1]]))
 assert(M.settle(log,[b]));assert(!log[0].done)
 assert.equal(log[0].sl,100-3*s);assert.equal(log[0].tp,100+6*s)
 for(const [h,l,reason] of [[108,92,'SL'],[s>0?108:101,s>0?99:92,'TP']]){
  const a=structuredClone(log);M.settle(a,[{...b,h,l}]);assert.equal(a[0].done,reason)
  assert.equal(Math.sign(a[0].r),reason==='TP'?1:-1)
  assert(!M.settle(a,[b]))
 }
 M.settle(log,Array.from({length:6},(_,i)=>({...b,t:t+i*300000,T:t+(i+1)*300000-1})))
 assert.equal(log[0].done,'6 nến');assert(log[0].r<0)
 assert.equal(M.weights(Array(9).fill(log[0]))[2],1)
 assert.equal(M.weights(Array(10).fill(log[0]))[2],.75)
 assert.equal(M.evaluate(list,tape,now+7000,[]).s,0)
 assert.equal(M.evaluate(list,null,now,[]).s,0)
 assert.equal(M.evaluate(list.slice(0,3),tape,now,[]).s,0)
 tape.r.windows[15].delta=-40*s
 assert.equal(M.evaluate(list,tape,now,[]).s,0)
 delete tape.r.windows[300];assert.equal(M.evaluate(list,tape,now,[]).s,0)
}
const nodes={},map=new Map(),{list,tape}=setup(1)
;['5m','15m','1h','4h'].forEach((k,i)=>map.set('BTC'+k,list[i]))
const clock=Date.now;Date.now=()=>now
const saved={}
globalThis.localStorage={getItem:k=>saved[k],setItem:(k,v)=>saved[k]=v}
for(let i=0;i<2;i++){
 const p=panel14(master14,['BTC'],map,k=>nodes[k]??={},()=>true,()=>tape.live)
 p.receive({...tape,s:'BTCUSDT'});p.update('BTC',true)
 assert.equal(JSON.parse(saved['viet14.master10.BTC']).length,1)
 assert.match(nodes.verdict.textContent,/LONG/)
}
Date.now=clock
console.log('PASS master14 both sides, missing/stale, conflict, expiry, fees, duplicate, persistence and weights')
import {bank9,match9,engine81} from './radar14-v81.mjs'
const rows=Array.from({length:498},(_,i)=>{
 const c=100+Math.sin(i*.3)
 return [i*300000,c-.1,c+.5,c-.3,c,5,i*300000+299999,3]
})
const R=engine81().model(rows).R
assert(M.seed(R,match9,bank9).every(x=>x>=.75&&x<=1.25))
import {select14} from './select14.mjs'
import {refs14} from './refs14.mjs'
assert.equal(new Set(refs14.groups.flatMap(g=>g[1])).size,116)
const t0=R.at(-1).T+1
const event={E:t0+100,k:{i:'5m',x:false,t:t0,T:t0+299999,o:100,h:104,l:100,c:103,v:10,V:9}}
const calc=(a,n=t0+100)=>select14(R,a,n,engine81().study,refs14,match9,bank9)
assert(calc(event).model)
assert(!calc(event,t0+7200))
assert(!calc({...event,k:{...event.k,x:true}}))
assert(!calc({...event,k:{...event.k,V:12}}))
assert.equal(R.length,498)
for(const s of [-1,1]){
 const {list,tape}=setup(s)
 for(const live of [null,{s:-s},{s:0,conflict:true}])assert.equal(M.evaluate(list,{...tape,live},now,[]).s,0)
}
console.log('PASS M5 provisional, stale, closed, invalid, conflict, isolated history')
// 08:25 snapshot with tiny volume must not be reused at 08:30.
const {hasSuccessor}=engine81()
for(const step of [60000,180000,300000,900000,3600000,14400000,21600000,28800000,43200000,86400000]){
 const boundary=1000*step
 const bar=(t,v)=>[t,100,104,99,101,v,t+step-1]
 const early=[bar(boundary-2*step,50),bar(boundary-step,.01)]
 assert(hasSuccessor(early,boundary-1,step))
 assert(!hasSuccessor(early,boundary,step))
 assert(!hasSuccessor(early,boundary+37000,step))
 assert(!hasSuccessor([early[0],bar(boundary,1)],boundary+37000,step))
 assert(hasSuccessor([bar(boundary-step,54),bar(boundary,1)],boundary+37000,step))
 assert(!hasSuccessor(undefined,boundary,step))
}
console.log('PASS closed bar rollover and stale cache rejection on all 10 intervals')
import {decide14} from './watch14.mjs'
for(const s of [-1,1]){
 const m={R:[{atr:2}],s:0},x={s,hist:s,c:100,rsi:50+s}
 for(const mask of [1,2,3]){
  const a=decide14(mask,m,x)
  assert.equal(a.s,s)
  assert.equal(a.hit,!!(mask&(s===1?1:2)))
  if(a.hit){assert.equal(a.tp,100+6*s);assert.equal(a.sl,100-3*s)}
  else assert.equal(a.entry,undefined)
  assert.equal(decide14(mask,m,{...x,conflict:true}).s,0)
  assert.equal(decide14(mask,{...m,s:-s},x).s,0)
 }
}
for(const [tf,span] of [['3m',180000],['15m',900000],['1h',3600000]]){
 const history=engine81().study(rows.map((a,i)=>[i*span,...a.slice(1,6),(i+1)*span-1,a[7]]))
 const t=history.at(-1).T+1,d={E:t+100,k:{...event.k,i:tf,t,T:t+span-1}}
 assert(select14(history,d,d.E,engine81().study,refs14,match9,bank9,tf).path.length===16)
 assert(!select14(history,d,d.E,engine81().study,refs14,match9,bank9,'1m'))
}
console.log('PASS independent watch masks, opposing verdicts, plans and custom intervals')
import {geometry14} from './geometry14.mjs'
{
 const G=geometry14(bank9),step=900000
 for(const n of [20,50,100,200]){
  const test=Array.from({length:n+1},(_,i)=>{
   const h=110-4*i/n,l=90+4*i/n,v=100+(h-100)*Math.sin(2*Math.PI*(i/n)*3)
   return {t:i*step,T:(i+1)*step-1,o:v,c:v,h:v+.2,l:v-.2,atr:2}
  })
  const pattern=G.fit(test).find(p=>p.n===n&&p.name==='Tam giác cân')
  assert(pattern,'triangle '+n);assert.equal(pattern.state,'Đang hình thành')
  const confirmed=G.fit([...test.slice(0,-1),{...test.at(-1),c:116,h:117}]).find(p=>p.n===n&&p.name==='Tam giác cân')
  assert.equal(confirmed.s,1)
 }
 for(const s of [1,-1]){
  const name='Hai đáy',log=[],out={hit:true,s,p:{name,step},entry:100,tp:100+s*6,sl:100-s*3}
  const R=[{t:0,T:step-1,c:100}],x={event:step+100,t:step,c:100}
  assert(G.track(log,out,x,R).changed)
  const saved=JSON.parse(JSON.stringify(log))
  const after=G.track(saved,{...out,entry:101,tp:111,sl:92},{...x,event:x.event+1,c:101},R)
  assert.equal(after.current.entry,100);assert.equal(after.current.tp,out.tp);assert.equal(after.current.sl,out.sl)
  G.track(saved,out,{...x,event:x.event+2,c:out.tp},R)
  assert.equal(saved[0].done,'TP');assert.equal(saved.length,1)
  G.track(log,out,{...x,event:x.event+2,c:out.sl},R)
  assert.equal(log[0].done,'SL')
  assert(G.stats(Array(10).fill(log[0]),name).weight<1)
  assert(G.stats(Array(10).fill(saved[0]),name).weight>1)
  assert.equal(G.stats(Array(9).fill(saved[0]),name).weight,1)
 }
 console.log('PASS V12 geometry 20/50/100/200, breakout, persisted lock, outcomes, bounded weights')
}
{
 const step=300000,n=50
 const R=Array.from({length:n+1},(_,i)=>{
  const v=100+(10-4*i/n)*Math.sin(6*Math.PI*i/n)
  return {t:i*step,T:(i+1)*step-1,o:v,c:v,h:v+.2,l:v-.2,atr:2,e20:100,flow:.5}
 })
 Object.assign(R[n],{c:116,h:117})
 const a=Array.from({length:16},(_,i)=>{
  const w=R.slice(Math.floor(i*R.length/16),Math.floor((i+1)*R.length/16))
  return w.reduce((v,z)=>v+(z.c+z.o)/2,0)/w.length
 })
 const g=geometry14([[['Tam giác cân ↑',1,a.map(v=>100*(v-Math.min(...a))/(Math.max(...a)-Math.min(...a)))]]])
 const x={c:117,hist:1,rsi:60,s:1}
 assert(g.assess(1,{R},x,[]).hit)
 assert(!g.assess(2,{R},x,[]).hit)
 assert.equal(g.assess(1,{R},{...x,hist:-1},[]).s,0)
 assert.equal(g.assess(1,{R},{...x,c:101},[]).s,0)
 assert.equal(g.assess(1,{R},{...x,conflict:true},[]).s,0)
 assert.equal(g.assess(1,{R:R.map(b=>({...b,flow:-.1}))},x,[]).s,0)
 console.log('PASS V12 confirmation, mask, reentry, MACD and flow gates')
}
import {parallel14} from './parallel14.mjs'
{
 const lab=parallel14(),now=20000000
 for(const s of [1,-1]){
  const R=Array.from({length:100},(_,i)=>({t:i*60000,T:i*60000+59999,o:100-s,c:100,h:101,l:99,atr:1,e5:100,e20:100-s,ema:[0,0,0,0,0,100-2*s],cv:s,rv:2,X:Array(31).fill(0),fast:s,hist:0,r:50}))
  const x={c:100+2*s,hist:s,rsi:50+5*s,t:6000000,event:now}
  const tape={at:now,r:{k:{event:now,end:now+5000},windows:{15:{delta:10*s},60:{delta:10*s},300:{delta:5*s}}}}
  const get=(mask=3,t=tape,pat=null)=>lab.score(R,x,pat,t,now,mask)
  const a=get()
  assert.equal(a.s,s);assert(a.hit);assert.equal(a.method,'Chỉ báo + dòng tiền')
  assert.equal(get(s>0?2:1).s,0)
  assert.equal(get(3,null).s,0)
  assert.equal(get(3,{...tape,at:now-6001}).s,0)
  assert.equal(get(3,tape,{s:-s,similarity:85}).s,0)
  assert(a.sides.every(v=>v.parts.every((q,i)=>q>=0&&q<=lab.caps[i])))
  const cand=raw=>({c:raw.map(x=>({x})),lines:[1,-1].map(side=>({side,br:-1,A:{i:80,v:100-side*2},B:{i:90,v:100-side*1.5}}))})
  const v=lab.score(R.slice(),x,null,tape,now,3,cand)
  assert.equal(v.p.shape,'Hội tụ V190');assert.equal(v.p.lines.length,2)
  assert.equal(v.s,s)
  const trial=[],legacy=[]
  geometry14(bank9).track(trial,v,x,R)
  assert.equal(trial[0].entry,x.c);assert.equal(legacy.length,0)
  delete tape.r.windows[300];assert.equal(get().s,0)
 }
 console.log('PASS V13 isolated score, both sides, V190, no pattern, flow gaps, masks, conflict')
}
import {wave14} from './wave14.mjs'
for(const s of [1,-1]){
 const engine=wave14(),geo=geometry14(bank9),step=300000,t=50*step,now=t+10000,mask=s===1?1:2
 const bars=Array.from({length:50},(_,i)=>({t:i*step,T:(i+1)*step-1,o:100,h:101,l:99,c:100,v:10,cv:0,atr:2,hist:-s,m:-2*s,r:50}))
 bars[44][s>0?'l':'h']=100-1.2*s
 bars[48].cv=8*s
 const k={t,T:t+step-1,o:100-.8*s,h:s>0?100.1:102,l:s>0?98:99.9,v:10,V:s>0?2:8}
 const x={t,c:100-.7*s,event:now,macd:-s,hist:-.5*s,rsi:50+5*s}
 const first={log:[]},w=Object.fromEntries([5,15,30,60,180,300].map(n=>[n,{delta:8*s}]))
 const sample=(state,change={},windows=w,bar=k,history=bars,allowed=mask,at=now)=>engine.advance(state,history,{...x,event:now+1,...change},bar,{at,r:{k:{event:at,end:now+step},windows}},now+1,allowed,geo)
 const a=sample(first,{event:now},{5:w[5],15:w[15],30:w[30]})
 assert.match(a.reason,/Cảnh báo sớm/)
 assert(a.plan.notes.some(n=>n.includes('Hấp thụ')))
 assert(a.plan.notes.some(n=>n.includes('CVD')))
 assert(a.plan.notes.includes("Phân kỳ RSI/MACD/MACD Hist/CVD"))
 assert.equal(first.log.length,0)
 assert.equal(sample({log:[]},{},w,k,bars,3-mask).plan,undefined)
 const copy=()=>JSON.parse(JSON.stringify(first))
 const old=copy();sample(old,{},w,k,bars,mask,now-8000);assert.equal(old.log.length,0)
 for(const n of [180,300]){
  const test=copy();sample(test,{},{...w,[n]:{delta:-8*s}});assert.equal(test.log.length,0)
 }
 const expired=copy()
 assert.match(sample(expired,{t:t+step*3},w,{...k,t:t+step*3,T:t+4*step-1}).reason,/Hết hạn/)
 const roll=copy()
 const b=sample(roll,{t:t+step,c:100-.6*s},{},{...k,t:t+step,T:t+2*step-1})
 assert.deepEqual(b.plan,first.plan)
 assert.match(sample(copy(),{c:first.plan.sl}).reason,/xuyên/)
 const locked=copy()
 const result=sample(locked)
 assert(result.plan.hit);assert.equal(locked.log.length,1)
 assert.equal(result.plan.tp,x.c+2*(x.c-first.plan.sl))
 sample(locked,{event:now+2,c:result.plan.tp})
 assert.equal(locked.log[0].done,'TP')
 assert.equal(locked.log.length,1)
 const stopped=copy();sample(stopped);sample(stopped,{event:now+2,c:result.plan.sl})
 assert.equal(stopped.log[0].done,'SL')
}
console.log('PASS V14 mirrored absorption, divergences, early warning, no stale entry, veto, persistence, invalidation, lock and settlement')

import {consensus14} from './consensus14.mjs'
{
 const j=consensus14(),cost=j.costs(-1,49425.83,49348.31,49464.60)
 assert.equal(cost.gain.toFixed(2),'18.26')
 assert.equal(cost.risk.toFixed(2),'98.10')
 assert(cost.rr<.19)
 for(const s of [1,-1]){
  const R=Array.from({length:24},()=>({o:100,c:100,h:101,l:99,hist:0,r:50,e20:100,atr:1}))
  const v={m:{R},mask:s===1?1:2,d:{k:R[0]},x:{c:100+2*s,hist:s,rsi:50+s,t:10,event:11},
   signal:{s,hit:true},live:{s,hit:true,ready:true,p:{upper:106,lower:94,step:1},sides:[{s:1},{s:-1}]},
   wave:{f:{15:s,60:s,300:s},plan:{hit:true,s,sl:100}}}
  assert.equal(j.decide(v,[v]).s,s)
  assert.equal(j.decide({...v,mask:3-v.mask},[]).s,0)
  assert.equal(j.decide({...v,wave:{f:{}}},[]).s,0)
  assert.equal(j.decide({...v,signal:{s:-s}},[]).s,0)
  const q=j.sample('BTC5m',v),bank=[1,2,3,4,5].map(t=>({...q,t,label:s}))
  assert.equal(j.predict(bank,q).label,s)
  assert.equal(j.predict(bank,{...q,t:5}),undefined)
  assert.equal(j.predict(bank,{...q,key:'BTC1h'}),undefined)
  R[10][s===1?'h':'l']=100+s*2.1
  assert.equal(j.decide(v,[]).s,0)
 }
 const a={s:1,step:10,at:5,r:1,done:'TP'}
 assert.deepEqual(j.race([[a],[{...a,at:4}],[]],50).wins,[0,1,0,0])
 assert.deepEqual(j.race([[a],[a],[]],50).wins,[0,0,0,1])
 assert.equal(j.race([[a],[a],[]],10).count,0)
 console.log('PASS V15 net risk, nearby pivot, opposing votes, masks, flow, historical labels and timing')
}

import {replay16} from './replay16.mjs'
{
 const r=replay16(),R=Array.from({length:520},(_,i)=>({t:i*100,o:10+i,h:12+i,l:9+i,c:11+i,atr:1,e20:8+i,hist:1,r:55,flow:.1}))
 const v={x:{event:49901,t:49900,c:510,rsi:55,hist:1},m:{R:R.slice(0,499)},d:{k:R[499]},wave:{f:{5:42,15:21,30:35}},live:{p:{step:100,upper:511,lower:503}},final:{s:0,reason:'CHỜ'}}
 const log=[],obs=r.inspect(v)
 assert.equal(obs.side,1)
 assert.match(obs.reason,/thiếu Δ/)
 assert.equal(r.history(v.m.R).stats[0].up,12)
 assert(r.record(log,v,obs))
 assert(!r.record(log,v,obs))
 assert.equal(log[0].bars.length,24)
 v.m.R=R.slice(0,504)
 r.record(log,v,obs)
 assert.deepEqual(log[0].results,[3])
 v.m.R=R
 r.record(log,v,obs)
 assert.deepEqual(log[0].results,[3,5,10,20])
 console.log('PASS V16 prior matches, partial flow, first wait snapshot and delayed outcomes')
}

import {structure17} from './structure17.mjs'
{
 const w=structure17(),cost=consensus14().costs
 assert.equal(w.consensus([1,undefined]),0)
 assert.equal(w.consensus([1,-1]),0)
 assert.equal(w.consensus([-1,-1]),-1)
 for(const s of [1,-1]){
  const R=Array.from({length:101},(_,i)=>({t:i*100,T:i*100+99,o:100,c:100,l:99,h:101,rv:1,cv:0,v:100,atr:2,e20:100}))
  const z=R.at(-1)
  Object.assign(z,{rv:1.4,cv:s*30,c:100+s*2,h:s>0?103:101,l:s>0?99:97})
  const v={m:{R},x:{c:z.c,hist:s},mask:s>0?1:2}
  let b=w.evaluate(v,cost)
  assert.equal(b.s,s)
  assert(b.plan.net.rr>1.5)
  assert.equal(w.evaluate({...v,mask:3-v.mask},cost).s,0)
  assert.equal(w.evaluate({...v,x:{c:100,hist:s}},cost).s,0)
  const bar={...z,rv:2,o:100-s*.6,c:100-s*.5,cv:-s*30,l:s>0?98:99,h:s>0?101:102}
  const a=w.scan([...R.slice(0,-1),bar])
  assert.equal(a.sweep,s)
  assert.equal(a.absorb,0) // midpoint is ambiguous
  const rejection=w.scan([...R.slice(0,-1),{...bar,o:100-s*.3,c:100-s*.2}])
  assert.equal(rejection.absorb,s)
  const arr=R.map(t=>({...t}))
  arr[70].h=104;arr[75].l=95;arr[80].h=105;arr[85].l=96
  arr[100].c=94;arr[100].l=93
  assert.match(w.scan(arr).phase,/CHoCH/)
  assert.equal(w.scan(arr).structure,'HH / HL')
 }
 console.log('PASS V17 mirrored breakouts, failed holds, sweeps, absorption, higher pivots, character change and consensus')
}

import {pivot18} from './pivot18.mjs'
{
 const p=pivot18(),g=geometry14(bank9),cost=consensus14().costs
 for(const s of [1,-1]){
  const anchor={role:300000,direction:s,mask:3},other={role:3600000,context:s,mask:3}
  assert.equal(p.group([anchor,other]),s)
  for(const t of [null,{...other,context:-s},{...other,conflict:true},{...other,mask:s>0?2:1}])assert.equal(p.group([anchor,t]),0)
  const R=Array.from({length:300},(_,i)=>({t:i*300000,T:(i+1)*300000-1,o:100,c:100,h:s>0?110:101,l:s>0?99:90,atr:2,v:100,rv:1,cv:0,r:50,m:0,hist:0,e20:100}))
  const z=R.at(-1)
  Object.assign(z,{o:100-s*.3,c:100,h:s>0?100.2:101.2,l:s>0?98.8:99.8,rv:2,cv:-s*40,r:50+s*5,m:s*.2,e20:100-s*.1})
  R[294].e20=100-s*.2;R[295][s>0?"l":"h"]=100-s*1.1
  const q=p.features(R,299,s)
  assert.deepEqual(q.flags,[true,true,true,true,true])
  const v={m:{R},x:{event:z.T+2,t:z.T+1,c:100+s*.1,hist:s*.1},d:{k:{l:99.8,h:100.2}},mask:s>0?1:2,wy:{main:s}}
  const logs=Array.from({length:5},()=>[])
  const b=p.update(v,logs,g.track,cost)
  assert.equal(b.direction,s)
  assert(b.methods.every(t=>t.active&&s*(t.active.tp-t.active.tp1)>0))
  p.update(v,logs,g.track,cost)
  assert(logs.every(log=>log.length===1))
  const altered=R.map((t,i)=>i>=225&&i<270?{...t,c:500,h:600}:t)
  assert.deepEqual(p.features(R,224,s),p.features(altered,224,s))
  assert.equal(p.learn(R).trained,p.learn(altered).trained)
  assert.deepEqual(p.learn(R).current,p.learn(altered).current)
  const off={...v,mask:s===1?2:1}
  assert.equal(p.update(off,logs,g.track,cost).direction,0)
 }
 console.log('PASS V18 mirrored 5 methods, independent locks, masks, context, missing, conflict and split isolation')
}

import {memory19} from './memory19.mjs'
{
 const p=memory19()
 const bar=(i,l=99,h=101,c=100,cv=0)=>({t:i*60000,T:(i+1)*60000-1,o:100,h,l,c,v:10,cv})
 for(const s of [1,-1]){
  const a=p.fresh()
  const feed=b=>p.roll(a,s===1?b:{...b,l:200-b.h,h:200-b.l,c:200-b.c,cv:-b.cv})
  for(let i=0;i<20;i++)feed(bar(i))
  feed(bar(20,98.4,100.1,99.8,-3))
  feed(bar(21,99.4,100.4,100.3,4))
  assert.equal(a.zones[s===1?0:1].stage,4)
  const old=structuredClone(a.events)
  feed(bar(22,99.8,101,100.8,5))
  assert.equal(p.active({report:true,state:a},3),s)
  assert.equal(p.active({report:true,state:a},s===1?2:1),0)
  assert.deepEqual(a.events.slice(0,old.length),old)
  feed(bar(23,97,115,101))
  assert.equal(a.total,1);assert.equal(a.win,0)
  assert.equal(a.events.find(e=>e.type==='loss').why,'SL')
  assert.throws(()=>feed(bar(25)),/gián đoạn/)
 }
 const st=p.fresh()
 for(let i=0;i<20;i++)p.roll(st,bar(i))
 p.roll(st,bar(20,98.4,100.1,99.8,-3))
 for(let i=21;i<25;i++)p.roll(st,bar(i))
 assert.equal(st.miss,0)
 p.roll(st,bar(25,99,104,103))
 assert.equal(st.miss,1)
 const missed=st.events.find(e=>e.type==='miss')
 assert.equal(missed.origin,20*60000);assert.equal(missed.at,26*60000-1)
 const rows=Array.from({length:120},(_,i)=>bar(i,99-i%3,101,100))
 const test=p.train(rows)
 assert.deepEqual(test.learn,p.train(rows.map((b,i)=>i<90?b:bar(i,90,110,105))).learn)
 assert.equal(test.n,30)
 assert.throws(()=>p.raw([[1,1,1,1,1,1,60,1,1,.5]],60,60))
 console.log('PASS V19 long/short lifecycle, gap rejection, SL precedence, delayed misses and frozen holdout')
}

import {forecast20} from './forecast20.mjs'
{
 const api=forecast20()
 const rows=Array.from({length:800},(_,i)=>({T:i,c:100+i,h:101+i,l:99+i,o:100+i,cv:1}))
 const p=api.train(rows)
 assert.equal(p.m.s,1)
 const changed=api.train(rows.map((b,i)=>i<600?b:{...b,c:10,h:11,l:9}))
 assert.deepEqual([...changed.models.values()].map(m=>m.moves),[...p.models.values()].map(m=>m.moves))
 for(const s of [1,-1]){
  const mock={m:{s,n:50,moves:[0,0,s,0],tests:12,net:1},stats:{n:31,net:2},z:{c:100+s,atr:1},t:1,plan:{e:100,t1:100+s,t2:100+2*s,sl:100-s,rr:1.6}}
  const v={future:mock,x:{c:100+s,event:10,t:1},mask:3,m:{R:[{T:0}]},d:{k:{T:100,h:101,l:99}}}
  v.d.k={T:100,h:s>0?101:100,l:s>0?100:99}
  const items=[{f:'1h',v}],read=()=>api.combine('BTC',items)
  assert.equal(read().ready,false)
  v.x.c=100;assert.equal(read().ready,false)
  v.x.event++;v.x.c+=s*.05;assert.equal(read().ready,true)
  v.x.c=100-s;assert.equal(read().cancel,true)
  v.x.c=100;assert.equal(read().cancel,true)
  v.mask=s>0?2:1;assert.match(read().status,/đã tắt/)
  assert.equal(api.combine('BTC',[...items,{f:'5m'}]).ready,false)
  const u=api.trade([{}, {o:100,l:95,h:105}],0,{c:100+s,atr:1},{s,offset:1,stop:1,take:2})
  assert.equal(u.net,-1)
 }
 console.log('PASS V20 frozen forecasts, mirrored reactions, wait, cancellation, masks, missing live and stop priority')
}

import {wave21} from './wave21.mjs'
{
 const engine=wave21()
 for(const s of [1,-1]){
  const r=Array.from({length:800},(_,i)=>({T:i,c:1000+s*i,o:1000+s*(i-.5),l:999+s*i,h:1001+s*i,cv:s,v:10}))
  const a=engine.train(r),b=engine.train(r.map((x,i)=>i>=600?{...x,c:1000+s*(1200-i),l:999+s*(1200-i),h:1001+s*(1200-i)}:x))
  assert.equal(a.m.s,s);assert.equal(a.z.trend,s);assert.equal(a.stats.correct,a.stats.n)
  assert.equal(b.stats.correct,0)
  assert.equal(engine.replay([{}, {o:100,l:93,h:107}],0,{s,e:100,sl:100-s,t2:100+2*s,risk:1.12,rr:1.6}).net<0,true)
  const v={x:{event:1,t:0,c:100},mask:3,d:{k:{T:100,h:100,l:100}},m:{R:[{T:0}]},q21:{z:{atr:1,trend:s},t:0,m:{s,trainNet:1},stats:{trades:50,net:1},local:{n:15,net:1},plan:{s,e:100,t1:100+s,sl:100-s,t2:100+2*s,rr:1.6}}}
  const selected=[{f:'1h',v}]
  assert.equal(engine.group('A',selected).ready,false)
  v.x.event++;v.x.c+=s*.02
  assert.equal(engine.group('A',selected).ready,true)
  const lower={...v,q21:{...v.q21,m:{s:-s}},d:{k:{T:30}}}
  assert.match(engine.group('A',[...selected,{f:'15m',v:lower}]).status,/M15/)
  assert.equal(engine.group('A',[...selected,{f:'5m'}]).missing,true)
  v.mask=s>0?2:1;assert.match(engine.group('A',selected).status,/tắt/)
  v.d.k.l=90;v.d.k.h=110;assert.equal(engine.group('A',selected).cancel,true)
  const canvas={fillText(t){this.t??=t},fillRect(){}}
  engine.draw(canvas,v,'M5',{cancel:true,status:'HỦY'},()=>1,x=>x,0,100,300,false)
  assert.match(canvas.t,/M5 riêng/)
 }
 console.log('PASS V21 both sides, chronological holdout, stop priority, local chart, live gates, veto and invalidation')
}

import {sequence22} from './sequence22.mjs'
{
function sample22(N){
 let seed=17,price=50000
 function random(){seed=seed*16807%2147483647;return seed/2147483647}
 const r=Array.from({length:N},(_,i)=>{
  const o=price,c=price+=Math.sin(i/22)*32+(random()-.5)*210
  return {t:i*3e5,T:(i+1)*3e5-1,o,c,h:Math.max(o,c)+30,l:Math.min(o,c)-30,cv:Math.sign(c-o),v:5}
 })
 return [1,3,12,48].map(k=>Array.from({length:Math.floor(N/k)},(_,j)=>{
  const a=r.slice(j*k,(j+1)*k)
  return {...a.at(-1),t:a[0].t,o:a[0].o,h:Math.max(...a.map(b=>b.h)),l:Math.min(...a.map(b=>b.l)),cv:a.reduce((s,b)=>s+b.cv,0)}
 }))
}
 const api=sequence22(),rs=sample22(10000),q=api.build(rs)
 assert(q.m&&q.b.n>0)
 const t=rs[0][8123].T
 assert.deepEqual(api.context(rs,8123),api.context(rs.map(r=>r.filter(x=>x.T<=t)),8123))
 assert.equal(api.context([rs[0],rs[1].slice(0,100),...rs.slice(2)],8123),null)
 const alt=rs[0].map((x,i)=>i>=7500&&i<9900?{...x,h:x.h+500,l:x.l-500}:x)
 assert.deepEqual(api.build([alt,...rs.slice(1)]).m,q.m)
 const items=['5m','15m','1h','4h'].map((f,i)=>({f,v:{mask:3,m:{R:rs[i]},d:{k:rs[i].at(-1)},x:{c:rs[i].at(-1).c}}}))
 assert.match(api.update('BTC',items.slice(0,3)).text,/Chọn M5/)
 const out=api.update('BTC',items)
 assert.match(out.text,/Chạm trước/)
 let count=0
 api.draw(new Proxy({},{get:(_,k)=>()=>{if(k==='lineTo')count++}}),out,160,n=>100,0,220,300)
 assert(count>=2)
 for(const s of [1,-1]){
  const p={s,entry:100,width:.2,sl:100-s*2,t2:100+s*5}
  const candles=[{}, {o:100-s,c:100,l:99,h:101,cv:s},{o:100,l:94,h:106}]
  const u=api.replay(candles,0,p)
  assert(u.both&&u.net<0&&u.at===1)
  assert.equal(api.replay([{}, {o:100,l:s>0?101:94,h:s>0?106:99}],0,p).reason,'miss')
 }
 assert.equal(api.path([{},...Array(24).fill({h:102,l:98,c:100})],0,{c:100,atr:1}).first,2)
 console.log('PASS V22 MTF alignment, future isolation, 10k replay, simultaneous touches, missed trades, overlay and stop priority')
}

import {turn23} from './turn23.mjs'
{
 const api=turn23()
 for(const s of [1,-1]){
  const z={s,c:100,i:0,lo:99,hi:101,atr:1}
  const r=Array.from({length:17},()=>({h:100.3,l:99.7,c:100}))
  r[2]={h:s<0?102:100,l:s>0?98:100,c:100}
  r[4]={h:s>0?103:100,l:s<0?97:100,c:100+s*2}
  assert.deepEqual(api.label(r,z),{type:'turn',depth:2,lead:2,duration:4})
  r[4]=r[3];assert.equal(api.label(r,z).type,'bounce')
  r[3]={l:95,h:105,c:100}
  r[4]={l:94,h:106,c:100}
  assert.equal(api.label(r,z).type,'continue')
  const plan={e:100,s,sl:100-s*2,tp:100+s*5,duration:6}
  const hit=api.replay([{}, {o:100,h:108,l:92}],0,plan)
  assert.equal(hit.net,-1)
  assert.equal(api.replay([{}, {o:100,h:101,l:99},{o:100,h:108,l:92}],0,plan).net,-1)
  assert.equal(api.status({z,m:{alert:true},p:plan},{mask:s===1?2:1}),'CHỜ · Hướng tắt')
 }
 const r=Array.from({length:1000},(_,i)=>{
  const c=100+Math.sin(i*.31)*4
  return {o:c-.1,h:c+.45,l:c-.45,c,v:10,cv:Math.cos(i),t:i*100,T:i*100+99}
 })
 const ind=api.indicators(r),i=r.findIndex((_,i)=>i>800&&api.features(r,ind,i))
 assert(i>800)
 const prefix=r.slice(0,i+1)
 assert.deepEqual(api.features(prefix,api.indicators(prefix),i),api.features(r,ind,i))
 const altered=r.map((x,j)=>j>=750&&j<900?{...x,h:120,l:80}:x)
 const a=api.build(r),b=api.build(altered)
 assert(a.b.n>0&&a.tops>0&&a.bottoms>0)
 assert.deepEqual([a.tops,a.bottoms],[b.tops,b.bottoms])
 const l=r.findLastIndex((x,k)=>k>950&&api.features(r,ind,k))
 const m=api.build(r.slice(0,l+1),750).m
 assert(m)
 assert.deepEqual(m,api.build(altered.slice(0,l+1),750).m)
 console.log('PASS V23 mirrored early extremes, bounce, continuation, stop priority, mask and holdout isolation')
}

import {entry24} from './entry24.mjs'
{
 const engine=entry24(),t=144000000
 function bars(step,radius=1,end=t){
  return Array.from({length:40},(_,i)=>({t:end-(40-i)*step,T:end-(39-i)*step-1,o:100,c:100,h:100+radius,l:100-radius,cv:0}))
 }
 const view=(step,radius=1)=>({x:{event:t,c:100},m:{R:bars(step,radius)}})
 const data=new Map()
 const main=view(900000)
 const run=(mask,v=main)=>engine.update('BTC','15m',mask,v,data,v.x.event)
 assert.deepEqual(run(0),[])
 const long=run(1)
 assert.equal(long.length,1);assert.equal(long[0].s,1);assert.equal(long[0].e,99)
 const both=run(3)
 assert.deepEqual(both.map(x=>x.s),[1,-1])
 assert.equal(both[0].e,long[0].e)
 assert.equal(both[1].e,101)
 main.x.c=both[0].sl-.01
 const after=run(3)
 assert.match(after[0].state,/HỦY/)
 assert.equal(after[1].e,101)
 assert.deepEqual(run(2).map(x=>x.s),[-1])
 assert.deepEqual(run(0),[])
 main.x.c=100
 for(const [f,step,radius] of [['15m',900000,1],['1h',3600000,2],['4h',14400000,3]]){
  const q=engine.update('BTC',f,1,view(step,radius),data,t)
  assert.deepEqual(q.map(x=>x.e),[100-radius])
 }
 for(const s of [1,-1]){
  const api=entry24(),v=view(900000),bit=s>0?1:2
  v.x.event=t+59000;v.x.c=100-s
  const check=()=>api.update('ETH','15m',bit,v,data,v.x.event)[0]
  data.clear()
  assert.equal(check().fill,undefined)
  const small=bars(60000,1,t+60000)
  Object.assign(small.at(-1),{o:100-1.1*s,c:100-s,cv:s,h:102,l:98})
  data.set('ETH1m',{R:small})
  v.x.event+=1500
  assert.equal(check().fill,undefined)
  data.set('ETH5m',{R:bars(300000)})
  const trigger=bars(180000,1,t+180000)
  Object.assign(trigger.at(-1),small.at(-1),{t,T:t+179999})
  data.set('ETH3m',{R:trigger})
  for(;v.x.event<t+180000;v.x.event+=10000)assert.equal(check().fill,undefined)
  const q=check()
  assert.equal(q.trigger,'3m');assert.equal(q.fill,100-s)
  v.x.c=q.t2
  assert.match(check().state,/TP2/)
  v.m.R=bars(900000,1,t+900000);v.x.event=t+900000;v.x.c=100
  assert.equal(check().s,s);assert(check().e)
  assert.equal(api.update('ETH','15m',bit,v,data,v.x.event+6100)[0].e,undefined)
 }
 console.log('PASS V24 no direction, LONG-only M15/H1/H4, SHORT-only, both, toggle, lower confirmation, TP, invalidation and same-side reset')
}

import {quality25} from './quality25.mjs'
{
 const api=quality25()
 const zone=(f,s,l,h)=>({f,s,e:(l+h)/2,w:(h-l)/2})
 const areas=[zone('15m',1,48831.23,48944.77),zone('1h',1,48846.36,49028.30),zone('4h',1,48769.29,49054.71),zone('1h',-1,49330.03,49511.97),zone('4h',-1,49411.96,49697.38)]
 const groups=api.overlap(areas)
 assert.match(groups,/LONG · M15\/H1\/H4 · 48846.36 – 48944.77/)
 assert.match(groups,/SHORT · H1\/H4 · 49411.96 – 49511.97/)
 assert.equal(api.overlap([zone('1h',1,10,20),zone('4h',-1,10,20)]),'')
 assert.match(api.block({s:1,e:49031.37,sl:48935.19,t2:49271.81,structure:true}),/1.17/)
 let seed=12,c=100
 const r=Array.from({length:10000},(_,i)=>{
  const o=c
  seed=seed*16807%2147483647
  c=100+Math.sin(i/15)*6+seed/2147483647*3
  return {t:i*60000,T:(i+1)*60000-1,o,c,h:Math.max(c,o)+.2,l:Math.min(c,o)-.2,cv:Math.sign(c-o)}
 })
 for(const s of [1,-1]){
  for(const method of ['pivot','edge']){
   const a=api.replay(r,s,method)
   assert.ok(a.n>0&&Number.isFinite(a.sum)&&a.wins+a.loss<=a.n)
  }
  const m={R:r.slice(0,100)}
  while(api.block(api.propose(m.R,s,m.R.at(-1).c,[])))m.R.push(r[m.R.length])
  const v={m,x:{event:m.R.at(-1).T+1,c:m.R.at(-1).c}},bit=s===1?1:2
  const tick=price=>{v.x.c=price;v.x.event+=1000;return api.update('BTC','1m',bit,v,new Map(),v.x.event)[0]}
  const q=tick(v.x.c)
  assert.ok(s*(q.e-q.sl)>q.w&&s*(q.t2-q.t1)>0)
  assert.equal(tick(q.e).reaction,'Chạm Entry')
  assert.equal(tick(q.e-s*q.w/2).reaction,'Xuyên Entry')
  assert.equal(tick(q.e).reaction,'Phục hồi')
  const t=m.R.at(-1).T+1
  while(v.x.event<t+55000)tick(q.e)
  m.R.push({t,T:t+59999,o:q.e-s*.01,c:q.e,cv:s,h:q.e+.01,l:q.e-.01})
  v.x.event=t+60000
  assert.equal(tick(q.e).fill,q.e)
  assert.match(tick(q.t2).state,/TP2/)
  assert.match(api.audit('BTC1m',s,v),/Đã chạm TP2/)
 }
 console.log('PASS V25 direction, intersections, R/R, recovery, simulated fills, ledger, 10k synthetic replay')
}
{
 const a=quality25(),step=60000
 const rows=Array.from({length:498},(_,i)=>({t:i*step,T:(i+1)*step-1,c:100,o:100,h:103,l:99,cv:0,v:5}))
 for(const s of [1,-1]){
  const z=a.estimate(rows,s,100,4)
  assert.equal(z.n,40)
  assert.equal(z.mid,s===1?99:103)
  assert.equal(a.estimate(rows.slice(-100),s,100,4),null)
  const tick=(c,offset)=>a.update('BTC','1m',s>0?1:2,{m:{R:rows},x:{event:498*step+offset,c}},new Map(),498*step+offset)[0]
  const p=tick(100,0),next=tick(100,15000)
  assert.match(next.previous,/LIVE/)
  assert.equal(next.forecast.mid,z.mid)
  const again=tick(next.t2+s*.1,16000)
  assert.match(again.previous,/giá đã chạy/)
  assert.ok(again.e&&again.s===s&&!again.fill)
  const g={fillRect(){},beginPath(){},moveTo(){},lineTo(){},stroke(){},setLineDash(){}}
  a.draw(g,p,'1m',x=>200-x,0,200,300)
  assert.match(a.legend(p,'1m'),/Entry .*SL .*TP1 .*TP2/)
  assert.doesNotMatch(a.legend(p,'1m'),/V25/)
 }
 console.log('PASS V25.1 six-bar ranges, refresh after gap/overshoot, no chart text')
}

import {wave26} from './wave26.mjs'
{
 const a=wave26(),t=100000
 const event=(s,E,c)=>({s:s+'USDT',E,k:{c:String(c),x:false}})
 const feed=[event('BTC',t-100,49151),event('ETH',t,2900),event('BTC',t-300,49133),event('BTC',t,'bad')]
 assert.equal(a.latest('BTC',feed,t).price,49151)
 assert.equal(a.latest('ETH',feed,t).price,2900)
 assert.equal(a.latest('XAU',feed,t),null)
 assert.equal(a.latest('BTC',feed,t+6001),null)
 assert.equal(a.latest('BTC',[event('BTC',t+1200,5)],t),null)
 assert.equal(a.latest('BTC',[{...feed[0],k:{c:123,x:true}}],t),null)
 const r=Array.from({length:498},(_,i)=>{
  const c=100+Math.sin((i-497)/4)*5
  return {t:i*60000,T:(i+1)*60000-1,c,o:c,h:c+1,l:c-1,cv:0,v:10}
 })
 for(const s of [1,-1]){
  const q=a.get('BTC15m',r,s)
  assert.equal(q.zones.length,3)
  const frozen=JSON.stringify(q)
  for(const price of [99,100,101])assert.doesNotMatch(a.describe(q,s,price,[]),/NaN|Infinity|0\/0/)
  assert.equal(JSON.stringify(a.get('BTC15m',r,s)),frozen)
  assert.equal(a.distance(100,{e:100,w:.1}),'Trong vùng')
  for(const z of q.zones)assert.ok(z.bounces<=z.hits&&z.hits<=z.n)
 }
 console.log('PASS V26 fresh symbol quotes, stale rejection, stable three-zone projections')
}

import {flow27} from './flow27.mjs'
{
 const api=flow27(wave26())
 let seed=33
 const data=Array.from({length:10000},(_,i)=>{
  seed=seed*16807%2147483647
  const o=100+Math.sin((i-1)/6)*5,c=100+Math.sin(i/6)*5+(seed/2147483647-.5)*2
  return {t:i*60000,T:(i+1)*60000-1,o,c,h:Math.max(o,c)+.3,l:Math.min(o,c)-.3,v:10,cv:Math.sign(c-o)}
 })
 for(const s of [1,-1]){
  const r=Array.from({length:45},(_,i)=>({t:i*60000,T:(i+1)*60000-1,c:100,o:100,h:101,l:99,v:10,cv:s}))
  if(s>0)r[40].l=98.5;else r[40].h=101.5
  const bar={T:46*60000-1,l:s>0?98:99,h:s>0?101:102,c:100+s*.5,o:100,v:20,cv:-s}
  r.push(bar)
  const a=api.inspect(r,45,s,api.indicators(r))
  assert.ok(a.sweep&&a.absorption&&a.cvd)
  const z={e:100,w:.25}
  api.advance(z,s,bar,{...a,breakout:true})
  assert.ok(z.signal&&!z.confirm)
  const next={...bar,T:bar.T+60000,c:100+3*s,h:104,l:96,cv:5*s}
  r.push(next)
  api.advance(z,s,next,api.inspect(r,46,s,api.indicators(r)))
  assert.equal(z.confirm,next.T)
  const replay=api.replay(data,s)
  assert.ok(replay.every(h=>h.n>0&&h.confirm<=h.signal&&h.signal<=h.touch&&h.touch<=h.n))
  assert.match(api.report('BTC1m',s,data),/10000\/10.000/)
  const closed=data.slice(0,498),now=closed.at(-1).T+1
  const tick=(price,d)=>api.update('BTC1m','1m',s,closed,closed,{price,time:now+d},now+d)
  const p=tick(closed.at(-1).c,0)
  assert.ok(p&&p.zones.length===3)
  const q=tick(p.zones[1].e,100)
  assert.equal(q,p)
  let drawn=0
  const g={fillRect(){drawn++},beginPath(){},moveTo(){},lineTo(){},stroke(){},setLineDash(){}}
  api.draw(g,p,x=>200-x,0,200,300)
  assert.equal(drawn,3)
  assert.match(api.legend(p,'1m'),/Nông .*Chuẩn .*Sâu/)
  assert.ok(tick(p.origin-s,200).cancel)
  api.prune('BTC1m',0)
  assert.notEqual(tick(closed.at(-1).c,300),p)
 }
 console.log('PASS V27 mirrored flow, sweep, delayed breakout, pruning, drawing and 10k synthetic replay')
}

import {confluence28} from './confluence28.mjs'
{
 const api=confluence28(wave26())
 const zone=(f,s,name,e,w)=>({f,s,name,e,w})
 const sample=[zone('5m',1,'Sâu',48835.02,6),zone('1h',1,'Chuẩn',48835.93,30),zone('1h',-1,'Chuẩn',49865.12,32),zone('4h',-1,'Chuẩn',49885.95,45)]
 const joined=api.merge(sample)
 assert.equal(joined.length,2)
 assert.match(api.summary(joined),/M5 Sâu \+ H1 Chuẩn/)
 assert.match(api.summary(joined),/H1 Chuẩn \+ H4 Chuẩn/)
 assert.equal(api.merge([sample[0],{...sample[1],s:-1}]).length,0)
 assert.equal(api.merge([sample[0],{...sample[1],passed:true}]).length,0)
 assert.equal(api.merge([sample[0],{...sample[1],f:'5m'}]).length,0)
 const chain=[0,1,2].map((i)=>zone(i+'m',1,'x',100+i*1.5,1))
 assert.deepEqual(api.merge(chain).map(g=>g.count),[2,2])
 const bars=Array.from({length:10000},(_,i)=>{
  const c=100+Math.sin(i/5)*5
  return {t:i*60000,T:(i+1)*60000-1,c,o:c,h:c+1,l:c-1,v:20,cv:-4}
 })
 const now=bars.at(-1).T+1
 for(const s of [1,-1]){
  const p=api.row('1m',s,bars,null,100,bars,now)
  api.combine([p])
  assert.equal(p.best.reason,'Vùng thay thế')
  assert.ok(s*(p.best.e-p.best.sl)>0&&s*(p.best.t2-p.best.t1)>0)
  assert.equal(p.flow.against,s===1)
  assert.equal(api.row('1m',s,bars,{cancel:true},100,bars,now),null)
  assert.equal(api.row('1m',s,bars,null,100,bars,now+61000),null)
  assert.match(api.report('BTC',[{f:'1m',r:bars}],'1m',s),/10000\/10.000/)
  let fills=0
  api.draw({fillRect(){fills++},setLineDash(){},beginPath(){},moveTo(){},lineTo(){},stroke(){}},p,x=>200-x,0,200,300)
  assert.equal(fills,1)
 }
 const short=bars.slice(0,400)
 const future=bars.slice(400).map(b=>({...b,c:200,h:201,l:199}))
 const run=r=>api.replay([{f:'1m',r:short},{f:'3m',r}],'1m',1)
 assert.deepEqual(run(short),run(short.concat(future)))
 console.log('PASS V28 intersections, snapshot isolation, pressure, fallback, chart, 10k synthetic replay')
}

import {swing29} from './swing29.mjs'
for(const s of [1,-1]){
 const sw=swing29(),frames=['1m','3m','5m','15m','1h','4h','1d'],result=new Map()
 const now=10000000000,coin='BTC',picks={BTC1h:s>0?1:2}
 for(const f of frames){
  const dt=parseInt(f)*({m:60000,h:3600000,d:86400000}[f.at(-1)])
  result.set(coin+f,{R:Array.from({length:60},(_,i)=>{
   const c=100+s*i/5
   return {t:now-(60-i)*dt,T:now-(59-i)*dt-1,c,o:c-s,e20:c-s,h:c+1,l:c-1,cv:s,v:10}
  })})
 }
 const z={s,name:'Sâu',e:100,w:.4,atr:2,rr:2,valid:true,sl:100-s*2,t1:100+s*2,t2:100+s*5,n:30,hits:12,bounces:4,tags:[],count:1}
 const w={s,origin:100-4*s,tip:100+8*s,atr:2,confirmed:true,start:now-1,end:now+200000,fresh:true,sub:'15m'}
 const v={x:{s,model:'Mẫu',why:'thử'},plans27:[w],plans28:[{s,zones:[z],flow:{against:false}}]}
 const view=new Map([['BTC1h',v]]),events=[]
 let time=now
 const tick=d=>sw.update(coin,frames,picks,view,result,{price:100+s*d},time+=1000,e=>events.push(e))
 assert.match(tick(6),/Chờ hồi/)
 assert.equal(events.length,0)
 assert.equal(sw.plots.size,1)
 const alarms=[]
 const live=(d,age=0)=>sw.observe(coin,frames,picks,{price:100+s*d,time:time-age},time,e=>alarms.push(e))
 const original=JSON.stringify(z)
 live(0);assert.equal(alarms.length,0)
 for(const d of [0,-.25]){
  sw.reset();tick(1);live(1);time+=200
  live(d,7000);assert.equal(alarms.length,0)
  live(d);time+=500;live(1);time+=500;live(-.5)
  assert.equal(alarms.length,1);assert.ok(alarms[0].id.endsWith(':sos'))
  assert.ok(alarms[0].text.includes(d?'XUYÊN ENTRY':'CHẠM ENTRY'))
  assert.equal(JSON.stringify(z),original)
  alarms.length=0
 }
 sw.reset();tick(1);live(1);time+=500;live(-3);assert.equal(alarms.length,0)
 sw.reset();events.length=0
 v.x.conflict=true;tick(1.7);assert.equal(events.length,0)
 const check35=()=>[...sw.plots.values()][0].rank.check
 assert.match(check35(),/^Theo dõi/)
 v.x.conflict=false;tick(1.7);tick(1);tick(0);tick(0)
 assert.match(check35(),/^Chờ xác nhận/)
 assert.deepEqual(events.map(e=>e.id.at(-1)),['1','2','3'])
 z.confirm=now-1;tick(.2)
 assert.equal(check35(),'Đã xác nhận · Entry 6/6')
 tick(0);tick(2);tick(2);tick(5)
 assert.deepEqual(events.map(e=>e.id.at(-1)),['1','2','3','4','5','6'])
 assert.ok(events.every(e=>e.text.includes('Entry 100')&&e.text.includes(s>0?'LONG':'SHORT')))
 sw.reset();events.length=0;tick(.1);tick(2);assert.match(events.at(-1).text,/HỦY/)
 sw.reset();events.length=0;tick(0);tick(-2);assert.match(events.at(-1).text,/Chạm SL/)
 sw.reset();events.length=0;tick(1);time+=15000;tick(0);assert.match(events.at(-1).text,/gián đoạn/)
 sw.reset();events.length=0;z.rr=.19;const weak=tick(0);assert.match(weak,/R\/R dưới 1,5/);assert.ok(!weak.includes('Entry'));assert.equal(events.length,0)
 picks.BTC1h=0;assert.equal(tick(0),'')
}
console.log('PASS V29 mirrored continuation, conditions, locked levels, alerts, missing data, opt-out')
