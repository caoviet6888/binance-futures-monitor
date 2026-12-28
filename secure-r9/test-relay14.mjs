import {readFileSync} from "node:fs"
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
 const save='/relay14/remember',forget='/relay14/forget',memory='/relay14/memory'
 assert.equal((await post(save,{},'bad')).status,403)
 const persisted=(await post(save)).headers.get('set-cookie')
 assert.match(persisted,/Path=\/relay14\/; Max-Age=2592000; HttpOnly; Secure; SameSite=Strict/)
 assert.ok(!persisted.includes(key))
 const ticket=persisted.split(';')[0],login=cookie
 const withTicket=(path,credentials=cookie)=>worker.fetch(new Request(origin+path,{method:'POST',headers:{Origin:origin,Cookie:credentials,'X-B14-Remembered':'1'},body:'{}'}),env)
 assert.equal((await withTicket(status,ticket)).status,401)
 cookie=login+'; '+ticket
 assert.equal((await (await post(memory,{},'')).json()).remembered,true)
 assert.equal((await withTicket(status)).status,200)
 assert.equal((await withTicket(save)).status,403)
 assert.equal((await post(status,{},'bad')).status,403)
 env.BOT14_RELAY_KEY='c'.repeat(64)
 assert.equal((await withTicket(status)).status,403)
 env.BOT14_RELAY_KEY=key
 assert.match((await withTicket(forget)).headers.get('set-cookie'),/Max-Age=0;/)
 cookie=login
 assert.equal((await withTicket(status)).status,403)
 console.log('PASS B14 remember, session, key rotation, forget, no raw key stored')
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
 assert.ok(calls[0].text.startsWith('🟢 BTC H1 LONG'))
 assert.match(calls.at(-1).text,/^🟢 BTC H1 LONG .*\n🚨 SOS/)
 const short={id:'trend14v29:XAU:15m:SHORT:1790000000000:4',text:'BOT 14 V29 · XAUUSDT · M15 SHORT · MÔ PHỎNG\nXÁC NHẬN · LIVE 3660\nVùng 3659 – 3661\nEntry 3660 · SL 3670\nTP1 3650'}
 assert.equal((await post(alert,short)).status,200)
 assert.match(calls.at(-1).text,/^🔴 XAU M15 SHORT .*\nXÁC NHẬN .*\nEntry 3660 · SL 3670\nTP1 3650/)
 const example=['XAU','M15','LONG','active','XÁC NHẬN',[3660,3659,3661,3660,3650,3670,3680,null,2]]
 assert.equal((await post('/relay14/frames',{records:[example]})).status,200)
 assert.match(calls.at(-1).text,/🟢 XAU M15 LONG · Đã khóa\nEntry 3660 · SL 3650\nTP1 3670/)
 console.log('PASS V29 LONG/SHORT markers, XAU M15 prices, SOS')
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
 const records=[]
 for(const coin of ['BTC','ETH','XAU'])for(const tf of ['M1','M3','M5','M15','H1','H4','H6','H8','H12','D1'])for(const side of ['LONG','SHORT'])records.push([coin,tf,side,'wait'])
 const frames='/relay14/frames'
 const before=requests.length
 assert.equal((await post(frames,{records},'bad')).status,403)
 for(const rows of [[],[records[0],records[0]],[['ETH','H2','SHORT','active']],records.concat(records[0])])assert.equal((await post(frames,{records:rows})).status,400)
 assert.equal(requests.length,before)
 assert.equal((await post(frames,{records})).status,200)
 assert.equal(JSON.parse(requests.at(-1).init.body).text.split('\n').length,62)
 const src=readFileSync(new URL('./bot14.mjs',import.meta.url),'utf8')
 const elems=new Map(),el=k=>{if(!elems.has(k))elems.set(k,new EventTarget());return elems.get(k)}
 const root=el('root'),tg=el('tg'),clock={now:()=>1800000000000}
 const jobs=[]
 const relay=(path,opts)=>{
  const job=post(path,JSON.parse(opts.body),opts.headers['X-Relay-Key'])
  jobs.push(job);return job
 }
 const flush=async()=>{await Promise.all(jobs);await new Promise(r=>setImmediate(r))}
 new Function('root','tg','$','key14','stop','fetch','Date','time','localStorage',src.slice(src.indexOf('const tg29=$'),src.indexOf('function mount(){if(!root.isConnected')))(root,tg,el,Object.assign(el('key'),{value:key}),{disabled:false},relay,clock,String,{})
 const selected=records.map(([coin,tf,side,code])=>{
  const f=tf.slice(1)+tf[0].toLowerCase()
  return {coin,tf,side,code,key:coin+f+':'+side,reason:'Chờ'}
 })
 selected[0].current={id:'trend14v29:BTC:1m:LONG:1800000000000:2',text:'BOT 14 V29 · BTCUSDT · M1 LONG · MÔ PHỎNG\nKịch bản đang theo dõi'}
 const values=[48139.8,48077.13,48145.18,48111.16,47997.75,48417.1,48486.8,48723,1.86]
 const m15=selected.find(r=>r.coin==='BTC'&&r.tf==='M15'&&r.side==='LONG')
 Object.assign(m15,{code:'watch',levels:values,reason:'THAM KHẢO · D1/H4 chưa cùng hướng'})
 root.frames29(selected)
 assert.equal(jobs.length,0)
 tg.checked=el('[data-tg29]').checked=true
 tg.dispatchEvent(new Event('change'))
 root.frames29(selected);root.frames29(selected)
 await flush()
 assert.equal(jobs.length,1)
 assert.match(JSON.parse(requests.at(-1).init.body).text,/Kịch bản đang theo dõi/)
 clock.now=()=>1800000015001
 root.frames29(selected);root.frames29(selected)
 await flush()
 for(let i=0;i<85&&jobs.length<7;i++)await new Promise(r=>setTimeout(r,100))
 await flush()
 assert.equal(jobs.length,7)
 const reports=requests.slice(-6).map(x=>JSON.parse(x.init.body).text)
 assert.equal(reports.join(' ').match(/(?:BTC|ETH|XAU) [MHD]\d+ (?:LONG|SHORT)/g).length,60)
 for(const fragment of ['🟢 BTC M15 LONG · Tham khảo','🔴 BTC M15 SHORT','D1/H4 chưa cùng hướng','LIVE 48139.8','Vùng 48077.13 – 48145.18','Entry dự kiến 48111.16 · SL 47997.75','TP1 48417.1 · TP2 48486.8 · TP3 48723','R/R ròng TP2 1.86'])assert.ok(reports[0].includes(fragment),fragment)
 assert.match(el('[data-reportlog14]').textContent,/Telegram đã nhận chi tiết · 60/)
 Object.assign(selected[1],{code:'watch',levels:values,reason:'THAM KHẢO · Chờ hồi'})
 root.frames29(selected);await flush();root.frames29(selected)
 assert.equal(jobs.length,8)
 const extra=JSON.parse(requests.at(-1).init.body).text
 assert.ok(extra.includes('BTC M1 SHORT')&&!extra.includes('BTC M15 LONG'))
 assert.equal((await post(frames,{records:[['BTC','M1','SHORT','watch','Chờ hồi',['bad']]]})).status,400)
 console.log('PASS detailed BTC M15, six batches, missing levels follow-up, malformed payload')
 assert.match(el('[data-frames14]').textContent,/BTC M1 LONG · Chờ · Đã gửi/)
 assert.match(el('[data-frames14]').textContent,/XAU D1 SHORT/)
 console.log('PASS V29 60 selections, late enable, automatic report, duplicate suppression, validation')
 console.log('PASS private B14 session, origin, secrets, route isolation, stage dedup, V6, test')
}finally{globalThis.fetch=original}
