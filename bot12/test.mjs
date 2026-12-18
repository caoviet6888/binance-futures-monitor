import assert from 'node:assert/strict'
import app from './dist/server/index.js'
const get=path=>app.fetch(new Request('http://local/'+path))
assert.equal((await get('market?symbol=OTHER&interval=1h')).status,400)
const js=(await (await get('')).text()).split('<script>').at(-1).split('</script>')[0]
const {calc,classify}=new Function(js.split("$('pair').onchange")[0]+';return {calc,classify}')()
const baseTime=Date.now()
const rows=Array.from({length:80},(_,i)=>[0,0,0,0,1+i,0,baseTime-(79-i)*60000-5000])
assert.equal(calc(rows,0).dir,1)
assert.equal(calc(rows.slice(0,60),0),null)
assert.equal(calc(rows.filter((_,i)=>i!==30),0),null)
assert.equal(calc([...rows,[0,0,0,0,1,0,Date.now()+5000]],0).last,80)
assert.equal(calc(rows.map(r=>r.map((p,i)=>i===4?100-p:p)),0).dir,-1)
assert.equal(classify({title:'BTC ETF approved'}).dir,1)
assert.equal(classify({title:'ETH hacked'}).dir,-1)
assert.equal(classify({title:'BTC ETF not approved'}).dir,0)
global.fetch=async url=>{
 if(!url.includes('decrypt.co'))throw Error()
 const el='<item><title><![CDATA[BTC news]]></title><link>https://decrypt.co/test</link><pubDate>'+new Date().toUTCString()+'</pubDate></item>'
 return new Response(el+el+el.replace('decrypt.co','other.com').replace('BTC','ETH'))
}
const news=await (await get('news')).json()
assert.equal(news.items.length,1)
assert.equal(news.sources.filter(s=>s.ok).length,1)
console.log('PASS')
const {evaluate,largeTrades,delta}=new Function(js.split("$('pair').onchange")[0]+';return {evaluate,largeTrades,delta}')()
const sym='BTCUSDT',now=Date.now()
const ticks=Array.from({length:1000},(_,i)=>({T:now-i*-1-1000,m:i%4===0,p:40000,q:3}))
assert.equal(largeTrades(ticks,sym).value,.5)
assert.equal(largeTrades(ticks.map(t=>({...t,q:1})),sym).value,null)
assert.equal(largeTrades(ticks.map(t=>({...t,T:t.T-999999})),sym),null)
const data=Array.from({length:13},(_,i)=>({symbol:sym,timestamp:now-300000*(12-i),v:100+i}))
assert(Math.abs(delta(data,sym,'v').diff-12)<.0001)
assert.equal(delta(data,'SOLUSDT','v'),null)
const parts=['t','n','w','m','f','f'].map((key,i)=>({key,v:1,w:[25,25,20,15,10,5][i]}))
assert.deepEqual(evaluate(parts),{weight:100,score:100})
assert.equal(evaluate(parts.slice(1)).score,null)
assert.equal(evaluate(parts.slice(0,2)).score,null)
assert.equal(evaluate(parts.map(p=>({...p,v:-1}))).score,0)
assert.equal(evaluate(parts.map(p=>({...p,v:0}))).score,50)
assert.equal(evaluate(parts.map(p=>({...p,v:null}))).score,null)
assert.equal(evaluate([parts[0],parts[2],parts[3]]).score,100)
global.fetch=async url=>new Response('invalid')
const context=await (await get('context')).json()
assert.equal(context.FNG,null)
assert.equal(context.SP500,null)
console.log('PASS V2')
const makeDay=offset=>{const t=new Date();return new Date(Date.UTC(t.getUTCFullYear(),t.getUTCMonth()-offset,1)).toISOString().slice(0,10)}
global.fetch=async url=>new Response(url.includes('CPIAUCNS')?[13,12,1,0].map(i=>makeDay(i)+','+({0:105,1:103,12:100,13:''}[i])).join('\n'):'invalid')
const testApp=(await import('./dist/server/index.js?missing')).default
const c=await (await testApp.fetch(new Request('http://local/context'))).json()
assert.equal(c.CPI.prev,null)
assert.equal(Math.round(c.CPI.val),5)
console.log('PASS CPI')
import {DB} from './local.mjs'
const worker=(await import('./dist/server/index.js?history')).default
const key='ff'.repeat(32),env={DB,BOT12_VAULT:key}
const request=async(p,body,user=false)=>worker.fetch(new Request('http://local/'+p,body?{method:'POST',headers:{'X-Bot12':'scan',...(user?{'oai-authenticated-user-id':'local'}:{})},body:JSON.stringify(body)}:{}),env)
let sent=0
global.fetch=async url=>{
 if(url.startsWith('https://api.telegram.org/')){sent++;return Response.json({ok:true})}
 return new Response('unavailable',{status:404})
}
const realNow=Date.now
let clock=Math.floor(realNow()/60000)*60000+10000
Date.now=()=>clock
function payload(){
 const bars=[1,5,15,60,240,1440,10080].map(step=>Array.from({length:100},(_,j)=>[101+j,clock-10001-(99-j)*step*60000]))
 const trades=Array.from({length:100},()=>({T:clock-100,p:50000,q:5,m:false}))
 return {at:clock,data:{BTCUSDT:{bars,trades,oi:null,funding:null}}}
}
assert.equal((await request('record',payload(),true)).status,403)
assert.equal((await request('notify',{enable:true})).status,403)
assert.equal((await request('record',payload())).status,200)
await request('record',payload())
assert.equal((await (await request('history')).json()).rows.length,1)
assert.equal(sent,0)
clock+=3600000+60000
await request('record',payload())
const result=await (await request('history')).json()
assert.equal(result.rows[1].after_price,200)
assert.equal(result.rows[0].after_price,null)
assert.equal((await request('notify',{enable:true,token:'123456:'+('x'.repeat(35)),chat:'123456'},true)).status,200)
assert.equal(sent,1)
assert(!DB.prepare('SELECT config FROM notify').first().config.includes('xxxxxxxxxxx'))
assert.equal((await request('notify',{enable:false},true)).status,200)
Date.now=realNow
console.log('PASS V3')
const brief=(body,user=false)=>request('brief',body,user)
const stamp=Date.now(),slot=Math.floor(stamp/3600000)
const msg={slot,observed:stamp,title:'test data',summary:'abc',assets:{BTCUSDT:'abc',ETHUSDT:'abc',SOLUSDT:'abc'},global:'abc',counter:'abc',watch:'abc',limits:'abc',discovery:'abc',events:[]}
await DB.prepare('DELETE FROM scans').run()
assert.equal((await brief(msg,true)).status,403)
assert.equal((await brief(msg)).status,409)
for(const k of Object.keys(msg.assets))await DB.prepare('INSERT INTO scans(sym,slot,stamp,price,score,weight,info) VALUES(?,?,?,?,?,?,?)').bind(k,slot,stamp,1,53,80,'{}').run()
assert.equal((await brief({...msg,observed:stamp-3700000})).status,400)
assert.equal((await brief({...msg,events:[{date:'2026-12-18',kind:'Báo chí',source:'abc',fact:'abc',impact:'abc',url:'javascript:alert(1)'}]})).status,400)
assert.equal((await brief(msg)).status,200)
await brief({...msg,title:'duplicate'})
const items=(await (await brief()).json()).reports
assert.equal(items.length,1)
assert.equal(items[0].title,msg.title)
assert.equal(items[0].scans.length,3)
console.log('PASS V5')
const forecast=async()=>await (await request('forecast')).json()
const pred={slot}
for(const k of Object.keys(msg.assets)){
 pred[k]={d:[1,0,-1,0],why:'test forecast only'}
 DB.prepare('UPDATE scans SET info=? WHERE sym=?').bind(JSON.stringify({parts:[1,-1,0,null,.3,.1]}),k).run()
}
assert.equal((await request('forecast',pred,true)).status,403)
assert.equal((await request('forecast',{...pred,BTCUSDT:{...pred.BTCUSDT,d:[3,2]}})).status,400)
assert.equal((await request('forecast',{...pred,slot:slot-1})).status,409)
assert.equal((await (await request('forecast',pred)).json()).inserted,true)
assert.equal((await (await request('forecast',pred)).json()).inserted,false)
const first=await forecast()
assert.equal(first.recent.length,1)
const ref=first.recent[0].anchor
assert(ref>stamp&&ref%60000===59999)
Date.now=()=>clock
for(const h of [0,1,4,12,24]){
 clock=ref+h*3600000+10001
 const batch=payload()
 batch.data.BTCUSDT.bars[0].at(-1)[0]=({0:100,1:101,4:100.3,12:101,24:99.3})[h]
 const ok=await request('record',batch)
 assert.equal(ok.status,200)
}
const after=await forecast()
assert.deepEqual(after.recent[0].detail.BTCUSDT.results.map(x=>x.status),['hit','hit','miss','hit'])
assert.equal(after.tally.ETHUSDT[0].missing,1)
assert.equal(after.tally.ETHUSDT[0].n,0)
assert.equal(after.factors[0].hit,1)
assert.equal(after.factors[1].hit,0)
assert.deepEqual(after.suggested,after.rates)
const rec=DB.prepare('SELECT * FROM outlook').first()
for(let i=1;i<20;i++)DB.prepare('INSERT INTO outlook VALUES(?,?,?,?,?)').bind(slot-i,rec.created,rec.anchor,rec.predictions,rec.prices).run()
assert.deepEqual((await forecast()).suggested,after.rates)
for(let i=20;i<60;i++)DB.prepare('INSERT INTO outlook VALUES(?,?,?,?,?)').bind(slot-i,rec.created,rec.anchor,rec.predictions,rec.prices).run()
const suggested=(await forecast()).suggested
assert.equal(suggested.reduce((x,y)=>x+y),100)
assert.deepEqual(suggested,[26,23,20,15,11,5])
Date.now=realNow
new Function(js)
console.log('PASS V6 access / immutable / 4 horizons / exact close / missing / weights')
const page6=await (await get('')).text()
const code6=page6.slice(page6.indexOf(';(()=>{\n const el=id=>'),page6.indexOf('connect();setInterval(()=>{showLiq()'))
class Element6 {
 children=[];selectedIndex=0
 append(node){this.children.push(node)}
 replaceChildren(){this.children=[]}
 addEventListener(){}
 get textContent(){return this.label+this.children.map(c=>typeof c==='string'?c:c.textContent).join(' ')}
 set textContent(t){this.label=t}
}
const store6={}
new Function('document','fetch','setInterval',code6)({createElement:()=>new Element6(),getElementById:id=>store6[id]??=new Element6()},async()=>Response.json(after),()=>{})
await new Promise(resolve=>setTimeout(resolve,10))
assert.match(store6.grid6.textContent,/BTC.*✓.*✗.*ETH.*SOL/s)
assert.match(store6.audit6.textContent,/100%/)
console.log('PASS V6 render + stats')
const step7=300000,now7=Date.now(),t7=Math.floor(now7/step7)*step7
const candles7=Array.from({length:499},(_,i)=>[t7-(498-i)*step7,100+i/10])
const pack7={at:now7,bars:Object.fromEntries(Object.keys(msg.assets).map(k=>[k,candles7]))}
const event7=t7-60*step7+73000
const eventObj={kind:'Báo chí',fact:'Bài thử',impact:'Đang theo dõi',source:'ABC',date:new Date(event7).toISOString().slice(0,10),url:'https://example.org/post',publishedAt:event7}
DB.prepare('UPDATE briefs SET body=?').bind(JSON.stringify({...msg,events:[eventObj,{...eventObj,url:eventObj.url+'2',publishedAt:undefined},{...eventObj,url:eventObj.url+'3',publishedAt:event7+1800000}]})).run()
assert.equal((await request('impact',pack7,true)).status,403)
assert.equal((await request('impact',{...pack7,at:now7-720000})).status,400)
assert.equal((await request('impact',{...pack7,bars:{}})).status,400)
assert.equal((await (await request('impact',pack7)).json()).saved,true)
assert.equal((await (await request('impact',pack7)).json()).saved,false)
const resp7=await (await request('impact')).json()
const first7=resp7.events[0]
assert.equal(first7.after-first7.before,step7)
assert.equal(first7.nearby,1)
assert.equal(resp7.events[1].at,null)
const btc7=first7.readings.BTCUSDT
assert(Math.abs(btc7.post-100*(145.1/143.9-1))<1e-8)
assert(btc7.normal>0&&btc7.multiple>0)
assert.equal(first7.broad,'Cả ba mã cùng tăng')
const exact7=await (await request('impact?at='+t7)).json()
assert.equal(exact7.after,exact7.before)
assert.equal(exact7.readings.BTCUSDT.short,null)
assert.equal((await request('impact?at='+(now7+3600000))).status,400)
const draw7=new Function(js.slice(js.indexOf('let reaction7='),js.indexOf('async function load7()'))+';reaction7=arguments[0];return draw7')(resp7)
const root7=new Element6()
draw7(root7,eventObj,(e,t,s)=>{const node=new Element6();node.textContent=s||'';e.append(node);return node})
assert.match(root7.textContent,/Phản ứng giá.*BTC.*ETH.*SOL.*mức thường lệ/s)
console.log('PASS V7 timing, stale, duplicate, unknown times, returns, overlap, rendering')
const {review8,trial8}=new Function('const coins=["BTCUSDT","ETHUSDT","SOLUSDT"],hour=3600000,finite=Number.isFinite,horizons=[1,4,12,24],bands=[.15,.30,.55,.8],rates=[25,25,20,15,10,5];'+(await import('node:fs')).readFileSync('review.js','utf8')+';return {review8,trial8}')()
const coin8=Object.keys(msg.assets)
const stamp8=100*3600000
const sample8={slot:100,anchor:stamp8,predictions:JSON.stringify(Object.fromEntries(coin8.map(k=>[k,{d:[1,-1,0,0],trial:{score:65}}]))),prices:JSON.stringify({BTCUSDT:{0:100,1:101,4:100,12:105},ETHUSDT:{0:100,1:99,4:99},SOLUSDT:{0:100,1:101}})}
const scans8=coin8.map((sym,i)=>({sym,slot:100,score:[50,40,null][i]}))
const reviewResult=review8([sample8],scans8,[{slot:100}],stamp8+5*3600000)
assert.equal(reviewResult.expected,5)
assert.deepEqual(reviewResult.gaps.map(g=>g.slot),[101,102,103,104])
assert.deepEqual(reviewResult.paired.ALL[0],{n:2,ai:1,chief:1,flat:0,disagree:2,aiOnly:1,chiefOnly:1,trialN:2,trialHits:1,originalHits:1})
assert.equal(reviewResult.paired.ALL[1].flat,1)
assert.equal(reviewResult.paired.ALL[2].n,0)
assert.equal(reviewResult.paired.SOLUSDT[0].n,0)
assert.equal(reviewResult.misses.length,2)
assert.equal(reviewResult.misses[0].truth,0)
assert.equal(trial8([1,1,1,1,1,1],[25,25,20,15,10,5]),null)
assert.match(store6.bench8.textContent,/AI so với CHIEF/)
const next8=slot+26
Date.now=()=>stamp+26*3600000
for(const k of coin8)DB.prepare('INSERT INTO scans(sym,slot,stamp,price,score,weight,info) VALUES(?,?,?,?,?,?,?)').bind(k,next8,Date.now(),1,50,100,JSON.stringify({parts:[1,-1,0,0,1,0]})).run()
assert.equal((await brief({...msg,observed:Date.now(),slot:next8})).status,200)
assert.equal((await request('forecast',{...pred,slot:next8})).status,200)
const frozen=(await forecast()).recent[0].detail.BTCUSDT.trial
assert.deepEqual(frozen.weights,[26,23,20,15,11,5])
assert.equal(frozen.score,57)
assert.equal((await forecast()).review.paired.ALL[0].trialN,0)
Date.now=realNow
console.log('PASS V8 pairing, gaps, frozen trial weights, UI, exclusion of future and unpaired samples')
