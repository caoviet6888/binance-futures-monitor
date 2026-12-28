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
 const restoreReq=(path,opts={},cred=login)=>worker.fetch(new Request(origin+path,{method:'POST',headers:{Origin:origin,Cookie:cred,...opts},body:'{}'}),env)
 const issue=await restoreReq(save,{'X-Relay-Key':key,'X-B14-Backup':'1'})
 const backup=(await issue.json()).backup
 assert.ok(backup&&!backup.includes(key))
 const headers31={'X-B14-Restore':backup}
 assert.equal((await restoreReq(memory,headers31,'')).status,401)
 assert.equal((await restoreReq(status,headers31)).status,403)
 const renewed=(await post('/session/renew',{password:env.APP_PASSWORD})).headers.get('set-cookie').split(';')[0]
 const recovery=await restoreReq(memory,headers31,renewed)
 assert.ok((await recovery.json()).restored)
 const replacement=recovery.headers.get('set-cookie').split(';')[0]
 assert.equal((await withTicket(status,renewed+'; '+replacement)).status,200)
 assert.equal((await withTicket(status,renewed+'; __Secure-vr14relay='+backup)).status,403)
 env.BOT14_RELAY_KEY='c'.repeat(64)
 assert.equal((await (await restoreReq(memory,headers31)).json()).remembered,false)
 env.BOT14_RELAY_KEY=key
 console.log('PASS V31 restore on new session, login gate, isolation, rotation')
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
 const next30=async patch=>{
  Object.assign(m15,patch)
  root.frames29(selected);root.frames29(selected);await flush()
  return JSON.parse(requests.at(-1).init.body).text
 }
 const revised=[48306.3,48225.04,48263.1,48244.07,48063.3,48417.1,48486.8,48723,.77]
 const replaced=await next30({levels:revised})
 assert.match(replaced,/THAY ENTRY · Tham khảo\nHủy Entry dự kiến cũ 48111.16\nEntry dự kiến 48244.07/)
 assert.match(replaced,/0.77 ⚠ R\/R dưới 1,5/)
 assert.equal(jobs.length,9)
 await next30({levels:[48320,...revised.slice(1)]})
 await next30({levels:null,code:'live',invalid:false})
 await next30({levels:revised,code:'watch'})
 assert.equal(jobs.length,9)
 const levels30=revised.slice();levels30[4]=48060;levels30[8]=-.00144
 const adjusted=await next30({levels:levels30})
 assert.match(adjusted,/CẬP NHẬT SL\/TP/)
 assert.match(adjusted,/≈ 0 \(âm sau phí\)/)
 assert.equal(jobs.length,10)
 const canceled=await next30({invalid:true,levels:null,code:'wait',reason:'Phá gốc sóng'})
 assert.match(canceled,/HỦY DỰ KIẾN\nHủy Entry dự kiến cũ 48244.07/)
 await next30({})
 assert.equal(jobs.length,11)
 assert.match(await next30({levels:values,invalid:false,code:'watch',reason:'THAM KHẢO'}),/MỚI · Tham khảo/)
 tg.checked=false;await next30({levels:revised})
 assert.equal(jobs.length,12)
 const watchSource=readFileSync(new URL('./watch14.mjs',import.meta.url),'utf8')
 const rank31=new Function(watchSource.slice(watchSource.indexOf(' function rank31'),watchSource.indexOf(' const panel31='))+';return rank31')()
 const row31=(tf,e,side='LONG',main=1,rr=2)=>({coin:'BTC',tf,side,code:'watch',reason:'Mô phỏng',levels:[100,e-3,e+3,e,90,110,120,null,rr],rank:{ready:true,main,hour:1,stage:0,quality:true}})
 const rows31=[row31('M5',99),row31('H1',100),row31('H4',130,'SHORT'),row31('M15',100,'LONG',1,.64),{...row31('M1',99),coin:'ETH'}]
 const prior31=JSON.stringify(rows31),a31=rank31('BTC',rows31)
 assert.equal(a31.rows.length,4);assert.equal(a31.top.side,'LONG')
 assert.equal(a31.top.group,'M5+H1+M15')
 assert.equal(a31.top.score,80)
 assert.equal(JSON.stringify(rows31),prior31)
 assert.equal(rank31('BTC',[row31('M5',99,'LONG',1,.5)]).top,undefined)
 assert.equal(rank31('BTC',[row31('M5',99,'LONG',0)]).top,undefined)
 const bear=row31('H4',105,'SHORT',-1);bear.rank.hour=-1;bear.levels=[100,103,107,105,110,95,90,85,2]
 assert.equal(rank31('BTC',[bear]).top.side,'SHORT')
 assert.match(rank31('ETH',[]).head,/Chờ vùng/)
 console.log('PASS V31 isolated ranking, overlap, mirrored trend, low R/R, neutral and missing')
 const draw30=new Function(watchSource.slice(watchSource.indexOf(' function priceLabels30'),watchSource.indexOf(' window.paintWatch14='))+';return priceLabels30')()
 const labels=[]
 const ctx={setLineDash(){},measureText:t=>({width:t.length*6}),beginPath(){},moveTo(){},lineTo(){},stroke(){},fillRect(){},fillText:(t,x,y)=>labels.push([t,y])}
 draw30(ctx,{s:1,best:{e:100,sl:99,t1:101,t2:102},t3:103},v=>150-v,20,130,310)
 assert.deepEqual(labels.map(l=>l[0]),['TP3 103','TP2 102','TP1 101','Entry 100','SL 99'])
 assert.ok(labels.every(([,y],i)=>y>=20&&y<=130&&(!i||y-labels[i-1][1]>=16)))
 console.log('PASS V30 replacement, low R/R, LIVE gap, revision, cancellation, renewal, opt-out, chart label layout')
 assert.match(el('[data-frames14]').textContent,/BTC M1 LONG · Chờ · Đã gửi/)
 assert.match(el('[data-frames14]').textContent,/XAU D1 SHORT/)
 console.log('PASS V29 60 selections, late enable, automatic report, duplicate suppression, validation')
 console.log('PASS private B14 session, origin, secrets, route isolation, stage dedup, V6, test')
}finally{globalThis.fetch=original}
