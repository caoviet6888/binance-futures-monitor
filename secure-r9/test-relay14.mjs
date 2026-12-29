import {readFileSync} from "node:fs"
import assert from 'node:assert/strict'
import {confluence28} from './confluence28.mjs'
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
  return {coin,tf,side,code,wave:1,key:coin+f+':'+side,reason:'Chờ'}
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
 assert.match(el('[data-last36]').textContent,/Đã gửi gần nhất · V34/)
 const reports=requests.slice(-6).map(x=>JSON.parse(x.init.body).text)
 assert.equal(reports.join(' ').match(/(?:BTC|ETH|XAU) [MHD]\d+ (?:LONG|SHORT)/g).length,60)
 for(const fragment of ['🟢 BTC M15 LONG · Tham khảo','🔴 BTC M15 SHORT','D1/H4 chưa cùng hướng','LIVE 48139.8','Vùng 48077.13 – 48145.18','Entry dự kiến 48111.16 · SL 47997.75','TP1 48417.1 · TP2 48486.8 · TP3 48723','R/R ròng TP2 1.86'])assert.ok(reports[0].includes(fragment),fragment)
 assert.match(el('[data-reportlog14]').textContent,/Telegram đã nhận chi tiết · 60/)
 Object.assign(selected[1],{code:'watch',levels:[48139.8,48077.13,48145.18,48111.16,48417.1,47997.75,47900,47800,1.86],reason:'THAM KHẢO · Chờ hồi'})
 root.frames29(selected);await flush();root.frames29(selected)
 assert.equal(jobs.length,8)
 assert.match(el('[data-frames14]').textContent,/BTC M1 LONG · Chờ · Đã gửi/)
 assert.match(el('[data-frames14]').textContent,/Đã gửi · giữ Entry 48111.16/)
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
 await next30({levels:revised})
 await next30({levels:values})
 assert.equal(jobs.length,8)
 const replaced=await next30({levels:revised,wave:2})
 assert.match(replaced,/THAY ENTRY · Tham khảo\nHủy Entry dự kiến cũ 48111.16\nEntry dự kiến 48244.07/)
 assert.match(replaced,/0.77 ⚠ R\/R dưới 1,5/)
 assert.equal(jobs.length,9)
 await next30({levels:[48320,...revised.slice(1)]})
 await next30({levels:null,code:'live',invalid:false})
 await next30({levels:revised,code:'watch'})
 assert.equal(jobs.length,9)
 const levels30=revised.slice();levels30[4]=48060;levels30[8]=-.00144
 await next30({levels:levels30})
 assert.equal(jobs.length,9)
 const canceled=await next30({invalid:true,broken:true,levels:null,code:'wait',reason:'Phá gốc sóng'})
 assert.ok(canceled.includes('HỦY DỰ KIẾN')&&canceled.includes('48244.07'))
 await next30({})
 await next30({levels:values,invalid:false,broken:false,code:'watch',reason:'THAM KHẢO'})
 assert.equal(jobs.length,10)
 assert.match(await next30({wave:3}),/MỚI · Tham khảo/)
 const xau=selected.find(r=>r.coin==='XAU'&&r.tf==='M15'&&r.side==='SHORT')
 const levels34=[3600.49,3599.36,3600.59,3599.98,3602.23,3593.8,3590.8,3576.81,.74]
 const tick34=async(price,invalid=false)=>{
  Object.assign(xau,{price,invalid,code:invalid?'wait':'watch',levels:invalid?null:[price,...levels34.slice(1)],reason:invalid?'Đã qua TP1 sau chạm':'THAM KHẢO'})
  return next30({})
 }
 const filter=el('[data-rr34]')
 filter.checked=true
 await tick34(3600.49)
 assert.match(el('[data-frames14]').textContent,/Lọc R.R 0.74 dưới 1,5/)
 assert.equal(jobs.length,11)
 filter.checked=false
 assert.match(await tick34(3600.49),/V34 · KỊCH BẢN/)
 for(const v of [3600.61,3600.02,3600.61,3600.32,3594.32])await tick34(v,v>3600.59)
 assert.equal(jobs.length,12)
 filter.checked=true
 assert.match(await tick34(3593.8,true),/3599.98.*\nĐã qua TP1 sau chạm/)
 filter.checked=false
 await tick34(3600.32);await tick34(3593.7,true)
 assert.equal(jobs.length,13)
 xau.wave=2
 assert.match(await tick34(3600.32),/MỚI · Tham khảo/)
 assert.match(await tick34(3602.24,true),/Chạm SL/)
 tg.checked=false;await next30({levels:revised,wave:4})
 assert.equal(jobs.length,15)
 const mem34=new Map(),messages34=[]
 function tab34(){
  const ui=new Map(),get=k=>{if(!ui.has(k))ui.set(k,new EventTarget());return ui.get(k)}
  const mock=async(_,opts)=>{messages34.push(JSON.parse(opts.body).records);return Response.json({ok:true})}
  const session={getItem:k=>mem34.get(k),setItem:(k,v)=>mem34.set(k,v)}
  new Function('root','tg','$','key14','stop','fetch','Date','time','localStorage','sessionStorage',src.slice(src.indexOf('const tg29=$'),src.indexOf('function mount(){if(!root.isConnected')))(get('root'),get('tg'),get,Object.assign(get('key'),{value:key}),{disabled:false},mock,clock,String,{},session)
  get('tg').checked=get('[data-tg29]').checked=true
  return get
 }
 let tab=tab34(),now34=clock.now()
 clock.now=()=>now34
 async function btc34(entry,first=false){
  tab('root').frames29([{coin:'BTC',tf:'H1',side:'LONG',key:'BTC1h:LONG',wave:1800000000000,expires:1800021600000,reason:'THAM KHẢO',code:'watch',levels:[48300,entry-50,entry+50,entry,entry===48125.37?47922.23:47462.5,48486.8,49438,49580,2.76]}])
  if(first)await tab('[data-report14]').onclick()
  await flush()
 }
 await btc34(48125.37,true);await btc34(47930.93);await btc34(48125.37)
 tab=tab34();await btc34(47930.93);now34+=16000;await btc34(47930.93)
 assert.equal(tab('root').preview35('BTC1h:LONG',now34)[3],48125.37)
 assert.equal(tab('root').preview35('BTC1h:LONG',1800021600000),null)
 assert.equal(tab('root').preview35('BTC1h:SHORT',now34),null)
 assert.equal(messages34.length,1)
 assert.equal(messages34[0][0][5][3],48125.37)
 console.log('PASS BTC H1 A/B/A lock across tab reload')
 const watchSource=readFileSync(new URL('./watch14.mjs',import.meta.url),'utf8')
 const join35=confluence28({})
 const chart35=new Function('join28','label','entry',watchSource.slice(watchSource.indexOf(' function chart35'),watchSource.indexOf(' function priceLabels30'))+';return chart35')(join35,f=>f.at(-1).toUpperCase()+f.slice(0,-1),{fmt:v=>String(+v.toFixed(2))})
 const sent35=[48940.7,48487.42,48597.41,48542.41,48359.1,48960,49438,49580,3.47]
 const live35={s:1,best:{e:48125.37,w:40},legend:'LIVE'}
 const peers35=[{f:'15m',s:1,e:48612.24,w:28.94},{f:'4h',s:1,e:48580.035,w:93.575},{f:'5m',s:-1,e:48590,w:1}]
 const draw35=chart35(live35,sent35,1,'1h',peers35)
 assert.equal(draw35.groups.length,1)
 assert.ok(draw35.legend.includes('48583.3 – 48597.41')&&draw35.legend.includes('Telegram V34'))
 assert.equal(draw35.groups[0].count,3)
 assert.deepEqual([draw35.best.e,draw35.best.sl,draw35.best.t1,draw35.best.t2,draw35.t3],sent35.slice(3,8))
 assert.equal(chart35(live35,null,1,'1h',peers35).best.e,48125.37)
 assert.equal(chart35(null,null,1,'1h',peers35),null)
 console.log('PASS V35 BTC triple overlap, side isolation, Telegram chart levels, expiry and LIVE fallback')
 const rank32=new Function(watchSource.slice(watchSource.indexOf(' function rank32'),watchSource.indexOf(' const panel31='))+';return rank32')()
 const now32=1800000000000,samples=new Map()
 function bars32(f,s){
  const dt=parseInt(f)*({m:60000,h:3600000,d:86400000}[f.at(-1)])
  samples.set('BTC'+f,{R:Array.from({length:40},(_,i)=>({T:Math.floor(now32/dt)*dt-(39-i)*dt-1,c:100+s*(i+1),e20:100+s*i,v:100,cv:20*s,rv:1.4,r:50+15*s,hist:s}))})
 }
 for(const f of ['5m','15m','1h','4h','1d'])bars32(f,1)
 const plan32=(tf,e,s=1,rr=2)=>({coin:'BTC',tf,side:s>0?'LONG':'SHORT',code:'watch',reason:'THAM KHẢO · Chờ',levels:[e+s,e-3,e+3,e,e-10*s,e+10*s,e+20*s,null,rr],rank:{stage:0,quality:true}})
 const inputs=[plan32('M5',100),plan32('M15',105),plan32('H1',110),plan32('H4',110,-1),{...plan32('H1',100),coin:'ETH'}]
 const photo32=[
  ['M5',1,48230.36,48257.78,48244.07,.57],
  ['M15',1,48225.04,48263.1,48244.07,.64],
  ['H1',1,47874.09,47970.2,47922.14,2.81],
  ['H4',1,47734.34,47961.6,47847.97,4.19],
  ['H1',-1,48639.58,48772.44,48706.01,3.69],
  ['H4',-1,48592.38,48819.64,48706.01,9.68]
 ].map(([tf,s,lo,hi,e,rr])=>{const r=plan32(tf,e,s,rr);r.levels[1]=lo;r.levels[2]=hi;return r})
 const matches32=rank32('BTC',photo32,samples,now32).groups.map(g=>[g.frames,g.best.side,g.lo,g.hi]).sort((a,b)=>a[2]-b[2])
 assert.deepEqual(matches32,[['H1+H4','LONG',47874.09,47961.6],['M5+M15','LONG',48230.36,48257.78],['H1+H4','SHORT',48639.58,48772.44]])
 console.log('PASS six BTC zones grouped into three intersections')
 const snapshot=JSON.stringify(inputs)
 const run32=(rows=inputs)=>rank32('BTC',rows,samples,now32)
 const a32=run32()
 assert.equal(a32.groups.length,3)
 assert.deepEqual(a32.groups.map(g=>g.frames),['M5+M15','H1','H4'])
 assert.deepEqual([a32.groups[0].lo,a32.groups[0].hi],[102,103])
 assert.equal(a32.top.score,75)
 assert.match(a32.top.diagnostic,/Xu hướng 6.6/)
 assert.match(run32([plan32('M5',100,1,.64)]).head,/R.R dưới 1,5/)
 assert.equal(run32(inputs.slice().reverse()).head,a32.head)
 assert.equal(JSON.stringify(inputs),snapshot)
 assert.ok(!run32([plan32('M5',100,1,.64)]).top)
 bars32('1d',-1)
 assert.match(run32().context,/đảo chiều/)
 assert.equal(run32().top.side,'LONG')
 bars32('1h',-1);bars32('4h',-1)
 assert.match(run32().context,/Sóng hồi/)
 assert.equal(run32([plan32('H1',120,-1),plan32('H4',120,-1)]).top.side,'SHORT')
 samples.delete('BTC1d')
 assert.equal(run32().top.side,'LONG')
 samples.get('BTC5m').R.at(-1).T-=1
 assert.equal(run32().short,null)
 assert.ok(!run32([inputs[0],inputs[1]]).top)
 assert.equal(run32().medium,-1)
 assert.equal(run32([inputs[3]]).top.side,'SHORT')
 assert.match(run32([]).head,/Chờ vùng/)
 console.log('PASS V32 symmetric zone intersection, chain separation, CVD/volume/momentum, independent groups, pullback, reversal, stale data and R/R')
 const make33=new Function(watchSource.slice(watchSource.indexOf(' function audit33'),watchSource.indexOf(' const host33='))+';return audit33')()
 const signals=[],mem={getItem(){return this.log},setItem(k,v){this.log=v}}
 const audit=make33(mem,x=>signals.push(x))
 let stamp=1800000000000
 const long33={...plan32('M5',100),key:'BTC5m:LONG',score:70},short33={...plan32('H4',120,-1),key:'BTC4h:SHORT',score:80}
 long33.levels[7]=130
 const feed=(price,rows,top,enabled=true,step=500)=>{
  stamp+=step
  audit.update('BTC',{groups:[{rows}],top,day:1,short:1,medium:-1},rows,{price,time:stamp},stamp,enabled)
 }
 const both=[long33,short33]
 feed(105,both,long33);feed(104,both,long33);feed(99,both,long33);feed(100,both,long33)
 assert.equal(signals.length,2);assert.ok(signals[1].id.endsWith(':sos'))
 assert.equal(audit.history.length,2)
 assert.equal(audit.history[1].trend,'Ngược D1')
 feed(111,both,short33)
 assert.equal(signals[2].old,'LONG')
 const adjusted33={...long33,levels:long33.levels.slice()}
 adjusted33.levels[3]=107
 const pair=[adjusted33,short33]
 feed(120,pair,short33);feed(131,pair,null)
 assert.equal(audit.history[0].levels[3],100)
 assert.ok(audit.history[0].tp1&&audit.history[0].tp2&&audit.history[0].tp3)
 assert.ok(audit.history[1].sl&&!audit.history[1].tp1)
 assert.match(audit.summarize(audit.history),/50.0% \(1\/2\)/)
 assert.ok(signals.at(-1).id.endsWith(':off'))
 feed(90,pair,null,true,8000)
 assert.equal(audit.history[2].status,'Gián đoạn')
 assert.ok(!audit.history[2].hit)
 audit.persist(stamp,true)
 const reopened=make33(mem,()=>{})
 assert.equal(reopened.history.length,audit.history.length)
 assert.ok(reopened.history.every(a=>a.end))
 const n33=signals.length
 audit.stop(stamp);feed(110,[short33],short33,'sos');feed(121,[short33],short33,'sos')
 assert.equal(signals.length,n33+1)
 assert.ok(signals.at(-1).id.endsWith(':sos'))
 feed(98,[short33],short33,'sos')
 assert.ok(audit.history.at(-1).tp2)
 audit.stop(stamp)
 feed(105,[long33],long33,false)
 for(let i=0;i<300;i++)feed(105,[long33],long33,false,6000)
 assert.equal(audit.history.at(-1).status,'Chưa chạm')
 assert.equal(signals.length,n33+1)
 const base33=requests.length
 tg.checked=true;el('[data-priority33]').checked=true;el('[data-sos33]').checked=false
 await root.send33(signals[0]);await root.send33(signals[0]);await root.send33(signals[1])
 assert.equal(requests.length,base33+1)
 assert.match(JSON.parse(requests.at(-1).init.body).text,/ƯU TIÊN THEO DÕI.*\n🟢 M5 LONG/)
 el('[data-sos33]').checked=true
 await root.send33(signals[1]);await root.send33(signals[2])
 assert.match(JSON.parse(requests.at(-2).init.body).text,/🚨 SOS/)
 assert.match(JSON.parse(requests.at(-1).init.body).text,/LONG → SHORT/)
 await root.send33(signals[4])
 assert.match(JSON.parse(requests.at(-1).init.body).text,/Tạm hết ưu tiên/)
 assert.equal((await post(alert,signals[1]).then(r=>r.json())).duplicate,true)
 assert.equal((await post(alert,{...signals[0],score:101})).status,400)
 console.log('PASS V33 locked history, 6 bars, gaps, LONG/SHORT, entry, TP1-3, SL, priority flips, dedicated SOS, Telegram dedup, reload')
 const draw30=new Function(watchSource.slice(watchSource.indexOf(' function priceLabels30'),watchSource.indexOf(' window.paintWatch14='))+';return priceLabels30')()
 const labels=[]
 const ctx={setLineDash(){},measureText:t=>({width:t.length*6}),beginPath(){},moveTo(){},lineTo(){},stroke(){},fillRect(){},fillText:(t,x,y)=>labels.push([t,y])}
 draw30(ctx,{s:1,best:{e:100,sl:99,t1:101,t2:102},t3:103},v=>150-v,20,130,310)
 assert.deepEqual(labels.map(l=>l[0]),['TP3 103','TP2 102','TP1 101','Entry 100','SL 99'])
 assert.ok(labels.every(([,y],i)=>y>=20&&y<=130&&(!i||y-labels[i-1][1]>=16)))
 console.log('PASS V34 wave lock, XAU replay, R/R filter, LIVE gap, SL, TP1, cancellation, renewal, opt-out, chart label layout')
 assert.match(el('[data-frames14]').textContent,/Tắt Telegram riêng B14/)
 assert.match(el('[data-frames14]').textContent,/XAU D1 SHORT/)
 console.log('PASS V36 frame reasons, master off, successful delivery time, RR and duplicate filters')
 console.log('PASS V29 60 selections, late enable, automatic report, duplicate suppression, validation')
 console.log('PASS private B14 session, origin, secrets, route isolation, stage dedup, V6, test')
}finally{globalThis.fetch=original}
