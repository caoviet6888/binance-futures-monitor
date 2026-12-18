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
