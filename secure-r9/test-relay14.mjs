import assert from 'node:assert/strict'
import worker,{SignalGuardR121} from './worker.mjs'
const calls=[],guards=new Map(),origin='https://dev.example',key='a'.repeat(64)
const env={APP_PASSWORD:'local-test-only',APP_SESSION_KEY:'b'.repeat(64),AUTH_LIMIT:{limit:async()=>({success:true})},ASSETS:{},SIGNAL_GUARD:{idFromName:x=>x,get(name){
 if(!guards.has(name)){
  const values=new Map(),storage={transaction:f=>f(storage),get:k=>values.get(k),put:(k,v)=>values.set(k,v),setAlarm:()=>{}}
  guards.set(name,new SignalGuardR121({storage},env))
 }
 return guards.get(name)
}}}
let cookie=''
const post=(path,data={},k=key,site=origin)=>worker.fetch(new Request(origin+path,{method:'POST',headers:{Origin:site,Cookie:cookie,'X-Relay-Key':k,'Content-Type':'application/json'},body:JSON.stringify(data)}),env)
const original=globalThis.fetch
globalThis.fetch=async(url,init)=>{
 assert.equal(url,'https://api.telegram.org/bot'+env.BOT14_TELEGRAM_TOKEN+'/sendMessage')
 const msg=JSON.parse(init.body);assert.equal(msg.chat_id,'-12345')
 calls.push(msg);return Response.json({ok:true})
}
try{
 const status='/relay14/status',alert='/relay14/alert'
 assert.equal((await post(status)).status,401)
 cookie=(await post('/session/renew',{password:env.APP_PASSWORD})).headers.get('set-cookie').split(';')[0]
 assert.equal((await post(status)).status,503)
 Object.assign(env,{BOT14_RELAY_KEY:key,BOT14_TELEGRAM_TOKEN:'123456:synthetic_token_test_only',BOT14_TELEGRAM_CHAT_ID:'-12345'})
 assert.equal((await post(status,{},'bad')).status,403)
 assert.equal((await post(status,{},key,'https://other.example')).status,403)
 assert.equal((await post(status)).status,200);assert.equal(calls.length,0)
 assert.equal((await post(alert,{id:'bot07:test',text:'abc'})).status,400)
 const data={id:'trend14v29:BTC:1h:LONG:1790000000000:4',text:'BOT 14 V29 · BTCUSDT · H1 LONG · MÔ PHỎNG\nEntry 100 · SL 99 · TP1 103'}
 assert.equal((await post(alert,data)).status,200)
 assert.equal((await (await post(alert,data)).json()).duplicate,true)
 assert.equal(calls.length,1)
 assert.equal((await post(alert,{...data,id:data.id.slice(0,-1)+'5'})).status,200)
 assert.equal((await post(alert,{id:'trend14v6:ETHUSDT:15m:1790000000000:open',text:'BOT 14 V6 · ETHUSDT · LIVE'})).status,200)
 assert.equal((await post('/relay14/test')).status,200)
 const sos={...data,id:data.id.slice(0,-1)+'sos'}
 assert.equal((await post(alert,sos)).status,400)
 sos.text=data.text.replace('Entry 100','🚨 SOS · XUYÊN ENTRY · LIVE 99.8\nEntry 100')
 assert.equal((await post(alert,sos)).status,200)
 assert.equal((await (await post(alert,sos)).json()).duplicate,true)
 assert.equal(calls.length,5)
 // A failed test must not lock a later manual test as an unknown Entry.
 const test='/relay14/test',token=env.BOT14_TELEGRAM_TOKEN
 Object.assign(env,{BOT14_TELEGRAM_TOKEN:' '+token+' ',BOT14_RELAY_KEY:' '+key+' ',BOT14_TELEGRAM_CHAT_ID:' -12345 '})
 let mode='network',requests=[]
 globalThis.fetch=async(url,init)=>{
  requests.push({url,init})
  if(mode==='network')throw new TypeError('synthetic')
  if(mode==='blocked')return Response.json({ok:false,description:'bot was blocked by the user'},{status:403})
  if(mode==='rate')return Response.json({ok:false,parameters:{retry_after:2}},{status:429})
  return Response.json({ok:true,result:{message_id:123}})
 }
 assert.equal((await post(test)).status,502)
 mode='ok'
 assert.equal((await (await post(test)).json()).message_id,123)
 assert.equal(requests.length,2)
 for(const {url,init} of requests){
  assert.equal(url,'https://api.telegram.org/bot'+token+'/sendMessage')
  assert.equal(init.redirect,'manual')
  assert.equal(JSON.parse(init.body).chat_id,'-12345')
 }
 const verify=()=>worker.fetch(new Request(origin+status,{method:'POST',headers:{Origin:origin,Cookie:cookie,'X-Relay-Key':key,'X-B14-Verify':'1'}}),env)
 assert.equal((await (await verify()).json()).verified,true)
 assert.deepEqual(requests.slice(-2).map(x=>x.url.split('/').at(-1)),['getMe','getChat'])
 mode='blocked'
 assert.match((await (await post(test)).json()).error,/Bỏ chặn/)
 mode='rate'
 const next={...data,id:data.id.slice(0,-1)+'6'}
 assert.equal((await (await post(alert,next)).json()).retry_after,2)
 mode='ok'
 assert.equal((await (await post(alert,next)).json()).message_id,123)
 assert.equal((await (await post(alert,next)).json()).duplicate,true)
 console.log('PASS private B14 session, origin, secrets, route isolation, stage dedup, V6, test')
}finally{globalThis.fetch=original}
