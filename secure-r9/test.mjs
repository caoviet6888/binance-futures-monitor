import worker,{SignalGuardR121,signalIdentity} from './worker.mjs';
import assert from 'node:assert/strict';
const origin='https://test.workers.dev', password='synthetic-test-password-not-production';
const env={APP_PASSWORD:password,APP_SESSION_KEY:'a'.repeat(64),AUTH_LIMIT:{limit:async()=>({success:true})},ASSETS:{fetch:async()=>new Response('TEST PROTECTED ASSET')}};
const call=(path,opts={},e=env)=>worker.fetch(new Request(origin+path,opts),e);
let r=await call('/');assert.equal(r.status,200);assert.match(await r.text(),/ĐĂNG NHẬP/);
r=await call('/index.html',{},{});assert.equal(r.status,503);
assert.match(await r.text(),/APP_PASSWORD: chưa có/);
for(const [patch,expected,notExpected] of [
 [{APP_PASSWORD:'short'},'APP_PASSWORD: cần tối thiểu 12 ký tự','APP_SESSION_KEY:'],
 [{APP_SESSION_KEY:'not-a-valid-secret-value'},'APP_SESSION_KEY: cần đúng 64 ký tự HEX','APP_PASSWORD:'],
 [{APP_SESSION_KEY:'a'.repeat(64)+'\n'},'APP_SESSION_KEY: cần đúng 64 ký tự HEX','APP_PASSWORD:'],
 [{AUTH_LIMIT:undefined},'AUTH_LIMIT: thiếu binding','APP_PASSWORD:'],
 [{ASSETS:undefined},'ASSETS: thiếu binding','APP_PASSWORD:']
]){
 const d=await call('/',{}, {...env,...patch});assert.equal(d.status,503);const text=await d.text();assert.ok(text.includes(expected));assert.ok(!text.includes(notExpected));assert.ok(!text.includes('not-a-valid-secret-value'));assert.ok(!text.includes(password));
}
const hidden=await call('/top10-v2.0.29-price-cursor.js',{},{});assert.equal(hidden.status,503);assert.ok(!(await hidden.text()).includes('APP_SESSION_KEY'));
console.log('BOT09 auth diagnostic regression passed; no secret values exposed.');

r=await call('/top10-v2.0.29-price-cursor.js');assert.equal(r.status,401);
r=await call('/bot09/history/status');assert.equal(r.status,401);
r=await call('/bot09/history?symbol=AAPLUSDT');assert.equal(r.status,401);
r=await call('/login',{method:'POST',headers:{Origin:origin},body:'password=incorrect'});assert.equal(r.status,401);
r=await call('/login',{method:'POST',headers:{Origin:origin},body:new URLSearchParams({password})});assert.equal(r.status,303);
const cookie=r.headers.get('set-cookie').split(';')[0];assert.match(r.headers.get('set-cookie'),/HttpOnly; Secure; SameSite=Strict/);
r=await call('/',{headers:{Cookie:cookie}});assert.equal(await r.text(),'TEST PROTECTED ASSET');
r=await call('/',{headers:{Cookie:cookie+'0'}});assert.match(await r.text(),/ĐĂNG NHẬP/);
r=await call('/verify',{method:'POST',headers:{Cookie:cookie,Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({password})});assert.equal(r.status,200);
r=await call('/verify',{method:'POST',headers:{Cookie:cookie,Origin:'https://other.example'},body:JSON.stringify({password})});assert.equal(r.status,403);
r=await call('/relay/alert',{method:'POST',headers:{Origin:origin},body:'{}'});assert.equal(r.status,401);
r=await call('/login',{method:'POST',headers:{Origin:origin},body:new URLSearchParams({password})},{...env,AUTH_LIMIT:{limit:async()=>({success:false})}});assert.equal(r.status,429);
// Regression: form navigation may send Origin:null in mobile browsers.
r=await call('/login');assert.equal(r.headers.get('referrer-policy'),'same-origin');
const csrfCookie=r.headers.get('set-cookie').split(';')[0],csrf=(await r.text()).match(/name="csrf" value="([a-f0-9]{64})"/)[1];
assert.match(r.headers.get('set-cookie'),/HttpOnly; Secure; SameSite=Strict/);
r=await call('/login',{method:'POST',headers:{Origin:'null',Cookie:csrfCookie},body:new URLSearchParams({password,csrf})});assert.equal(r.status,303);
r=await call('/login',{method:'POST',headers:{Origin:'null'},body:new URLSearchParams({password,csrf})});assert.equal(r.status,403);
r=await call('/login',{method:'POST',headers:{Origin:'https://other.example',Cookie:csrfCookie},body:new URLSearchParams({password,csrf})});assert.equal(r.status,403);
r=await call('/login',{method:'POST',headers:{Origin:'null',Cookie:csrfCookie},body:new URLSearchParams({password,csrf:'b'.repeat(64)})});assert.equal(r.status,403);
console.log('Mobile login Origin:null regression tests passed.');
console.log('Protected host tests passed: missing secret, login, bad password, direct asset, cookie, local unlock, origin, relay, rate limit.');

 // Telegram service binding regression: authenticated forwarding only, no live Telegram calls.
const relayKey='c'.repeat(64), relayHeaders={Cookie:cookie,Origin:origin,'X-Relay-Key':relayKey,'Content-Type':'application/json'};
let relayCalls=0;
const bound={...env,TELEGRAM_RELAY:{fetch:async req=>{relayCalls++;assert.equal(req.method,'POST');assert.equal(req.redirect,'manual');assert.equal(new URL(req.url).pathname,'/alert');assert.equal(req.headers.get('X-Relay-Key'),relayKey);assert.equal(req.headers.get('Origin'),'https://caoviet6888.github.io');assert.deepEqual(await req.json(),{test:true});return new Response(JSON.stringify({ok:true}),{status:200})}}};
r=await call('/relay/alert',{method:'POST',headers:relayHeaders,body:'{"test":true}'},bound);assert.equal(r.status,200);assert.deepEqual(await r.json(),{ok:true});assert.equal(relayCalls,1);
r=await call('/relay/alert',{method:'POST',headers:{...relayHeaders,Cookie:''},body:'{"test":true}'},bound);assert.equal(r.status,401);assert.equal(relayCalls,1);
r=await call('/relay/alert',{method:'POST',headers:{...relayHeaders,Origin:'https://other.example'},body:'{"test":true}'},bound);assert.equal(r.status,403);assert.equal(relayCalls,1);
r=await call('/relay/alert',{method:'POST',headers:{...relayHeaders,'X-Relay-Key':'bad'},body:'{"test":true}'},bound);assert.equal(r.status,401);assert.equal(relayCalls,1);
r=await call('/relay/alert',{method:'POST',headers:relayHeaders,body:'{"test":true}'},env);assert.equal(r.status,503);
r=await call('/relay/alert',{method:'POST',headers:relayHeaders,body:'{"test":true}'},{...env,TELEGRAM_RELAY:{fetch:async()=>new Response('bad gateway',{status:502})}});assert.equal(r.status,502);assert.match((await r.json()).error,/HTTP 502/);
r=await call('/relay/chat-id',{method:'POST',headers:relayHeaders,body:'{}'},{...env,TELEGRAM_RELAY:{fetch:async req=>{assert.equal(new URL(req.url).pathname,'/chat-id');return new Response(JSON.stringify({ok:false,error:'Relay Key không đúng'}),{status:401})}}});assert.equal(r.status,401);assert.equal((await r.json()).ok,false);
console.log('Telegram service binding regression tests passed (mocked, no live sends).');

r=await call('/session/status');assert.equal(r.status,401);assert.equal((await r.json()).code,'APP_SESSION_REQUIRED');
r=await call('/session/status',{headers:{Cookie:cookie}});assert.equal(r.status,200);
r=await call('/session/renew',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({password})});assert.equal(r.status,200);const renewed=r.headers.get('set-cookie').split(';')[0];assert.match(r.headers.get('set-cookie'),/HttpOnly; Secure; SameSite=Strict/);
r=await call('/session/status',{headers:{Cookie:renewed}});assert.equal(r.status,200);
r=await call('/session/renew',{method:'POST',headers:{Origin:'https://other.example'},body:JSON.stringify({password})});assert.equal(r.status,403);
r=await call('/session/renew',{method:'POST',headers:{Origin:origin},body:JSON.stringify({password:'bad'})});assert.equal(r.status,401);
r=await call('/session/renew',{method:'POST',headers:{Origin:origin},body:JSON.stringify({password})},{...env,AUTH_LIMIT:{limit:async()=>({success:false})}});assert.equal(r.status,429);
console.log('Session renewal regression passed.');

r=await call('/relay/alert',{method:'POST',headers:relayHeaders,body:'{"test":true}'},{...env,TELEGRAM_RELAY:{fetch:async req=>{assert.equal(req.redirect,'manual');return new Response(null,{status:302,headers:{Location:'https://other.example'}})}}});assert.equal(r.status,502);assert.match((await r.json()).error,/HTTP 302/);
console.log('Manual redirect compatibility regression passed.');

 // R12.1 content guard: synthetic requests, no live Telegram calls.
 const text121="CXMTUSDT\nR12.1 · M15 · LONG\nLIVE 5.975\nENTRY: 🟡 5.9668\nTP1: 🟢 6.021128\nSL: 🔴 5.957083\nHT 5.96–5.97 · 2 điểm chạm\nKC 6.01–6.03 · 3 điểm chạm\nCVD20 ÂM −6.36%",payload121=(id,text=text121)=>({id,text});
 const p121=payload121('main07:plan:CXMTUSDT:15m:1:123'),p122=payload121('bot07:plan:CXMTUSDT:15m:1:456',text121.replace('5.975','5.968'));
 assert.equal(signalIdentity(p121).key,signalIdentity(p122).key);
 assert.notEqual(signalIdentity(p121).key,signalIdentity(payload121(p121.id,text121.replace('5.9668','5.9600'))).key);
 assert.notEqual(signalIdentity(p121).key,signalIdentity(payload121(p121.id,text121.replace('6.021128','6.031128'))).key);
 assert.notEqual(signalIdentity(p121).key,signalIdentity(payload121(p121.id,text121.replace('5.957083','5.955083'))).key);
 assert.ok(signalIdentity(payload121(p121.id,text121.replace('R12.1 · ',''))).error);
 let sends121=0;const db121=new Map();
 let chain121=Promise.resolve();const storage121={transaction(fn){const p=chain121.then(()=>fn(this));chain121=p.catch(()=>{});return p},async get(k){return db121.get(k)},async put(k,v){db121.set(k,structuredClone(v))},async delete(k){db121.delete(k)},async setAlarm(){}};
 const guard121=new SignalGuardR121({storage:storage121},{TELEGRAM_RELAY:{fetch:async()=>{sends121++;return new Response(JSON.stringify({ok:true,message_id:123}),{status:200})}}});
 const invoke121=p=>guard121.fetch(new Request('https://signal-guard.internal/alert',{method:'POST',headers:{'X-Relay-Key':relayKey},body:JSON.stringify(p)}));
 assert.equal((await invoke121(p121)).status,200);assert.equal((await (await invoke121(p122)).json()).duplicate,true);assert.equal(sends121,1);
 const confirmed121=payload121('main07:entry:CXMTUSDT:15m:1:123');assert.equal((await invoke121(confirmed121)).status,200);assert.equal(sends121,2);
 assert.equal((await (await invoke121(p121)).json()).duplicate,true);assert.equal(sends121,2);
 console.log('R12.1 server dedupe tests passed.');
 
 // Private route: synthetic secret values and mocked Telegram; never sends real messages.
 const secret07='d'.repeat(64),route07={...env,BOT07_RELAY_KEY:secret07,BOT07_TELEGRAM_TOKEN:'123456789:ABCDEFGHIJKLMNOPQRSTUVWXYZ_123456789',BOT07_TELEGRAM_CHAT_ID:'-1234567'};
 const h07={...relayHeaders,'X-Relay-Key':secret07};
 const req07=(path,data={},e=route07,h=h07)=>call('/relay07/'+path,{method:'POST',headers:h,body:JSON.stringify(data)},e);
 assert.equal((await req07('status',{},env)).status,503);
 const sample07=await req07('status',{},{...route07,BOT07_TELEGRAM_TOKEN:'invalid-synthetic-token'});
 const detail07=await sample07.json();assert.equal(sample07.status,503);assert.equal(detail07.code,'TG07_CONFIG');assert.ok(detail07.error.includes('BOT07_TELEGRAM_TOKEN: sai định dạng'));assert.ok(!detail07.error.includes('invalid-synthetic-token'));assert.ok(!detail07.error.includes('BOT07_RELAY_KEY'));
 const space07=await req07('status',{},{...route07,BOT07_TELEGRAM_TOKEN:route07.BOT07_TELEGRAM_TOKEN+'\n'});assert.match((await space07.json()).error,/BOT07_TELEGRAM_TOKEN: thừa khoảng trắng/);
 const missing07=await req07('status',{},{...route07,BOT07_TELEGRAM_CHAT_ID:''});assert.match((await missing07.json()).error,/BOT07_TELEGRAM_CHAT_ID: thiếu hoặc rỗng/);
 const invalidKey07=await req07('status',{},{...route07,BOT07_RELAY_KEY:'invalid-key'});assert.match((await invalidKey07.json()).error,/BOT07_RELAY_KEY: sai định dạng/);
 const unauth07=await req07('status',{},env,{...h07,Cookie:''});assert.equal(unauth07.status,401);assert.ok(!(await unauth07.text()).includes('BOT07_TELEGRAM_TOKEN'));
 assert.equal((await req07('status',{},route07,relayHeaders)).status,401);
 assert.equal((await req07('status',{},route07,{...h07,Cookie:''})).status,401);
 assert.equal((await req07('status',{},route07,{...h07,Origin:'https://other.example'})).status,403);
 assert.equal((await req07('status')).status,200);
 assert.equal((await req07('status',{},{...route07,BOT07_RELAY_KEY:' \t'+secret07+'\r\n'})).status,200);
 assert.equal((await req07('status',{},{...route07,BOT07_RELAY_KEY:secret07.slice(0,32)+' '+secret07.slice(32)})).status,503);
 const originalFetch=globalThis.fetch;let privateSends=0,oldSends=0;const guards=new Map();
 try{
 globalThis.fetch=async(url,options)=>{privateSends++;assert.equal(options.redirect,'manual');assert.equal(new URL(url).hostname,'api.telegram.org');assert.equal(JSON.parse(options.body).chat_id,'-1234567');return new Response(JSON.stringify({ok:true,result:{message_id:42}}),{status:200})};
 route07.TELEGRAM_RELAY={fetch:async()=>{oldSends++;return new Response(JSON.stringify({ok:true}),{status:200})}};
 route07.SIGNAL_GUARD={idFromName:x=>x,get(id){if(!guards.has(id)){const db=new Map(),storage={async transaction(fn){return fn(this)},async get(k){return db.get(k)},async put(k,v){db.set(k,structuredClone(v))},async delete(k){db.delete(k)},async setAlarm(){}};guards.set(id,new SignalGuardR121({storage},route07))}return guards.get(id)}};
 assert.equal((await req07('alert',{id:'bot07:test:123',text:'Test'})).status,200);
 assert.equal((await req07('alert',p121)).status,400);
 assert.equal((await req07('alert',p122)).status,200);
 route07.BOT07_RELAY_KEY=' \t'+secret07+'\r\n';
 assert.equal((await (await req07('alert',p122)).json()).duplicate,true);
 assert.equal(privateSends,2);assert.equal(oldSends,0);
 assert.equal((await call('/relay/alert',{method:'POST',headers:relayHeaders,body:JSON.stringify(p121)},route07)).status,200);
 assert.equal(oldSends,1);assert.equal(privateSends,2);assert.equal(guards.size,2);
 for(const id of ['bot07:entry:CXMTUSDT:15m:1:456','bot07:sos:CXMTUSDT:1:123']){
  const data=payload121(id);
  assert.equal((await req07('alert',data)).status,200);
  assert.equal((await (await req07('alert',data)).json()).duplicate,true);
 }
 assert.equal(privateSends,4);
 globalThis.fetch=async(url,options)=>{assert.equal(options.redirect,'manual');return new Response(null,{status:302,headers:{Location:'https://other.example'}})};
 const redirected=await req07('alert',{id:'bot07:test:124',text:'Test redirect'});assert.equal(redirected.status,502);assert.equal((await redirected.json()).code,'TG07_REDIRECT');
 globalThis.fetch=async()=>{throw new TypeError('synthetic secret-free network failure')};const failed=await req07('alert',{id:'bot07:test:125',text:'Test error'});assert.equal(failed.status,502);assert.equal((await failed.json()).code,'TG07_TYPE');
 }finally{globalThis.fetch=originalFetch}
 console.log('Telegram 07 private route: authentication, fail closed, separate dedupe, main relay unchanged passed (mocked)');

const tradePayload={id:'trade:open:'+('a'.repeat(32))+':BTCUSDT:1:123',text:'BTCUSDT\nAUTO TRADE · PAPER · 🟢 ĐÃ MỞ LỆNH\nMô phỏng · không phải giao dịch tiền thật.'};
const tradeCall=(data,headers=h07,path='alert')=>call('/relaytrade/'+path,{method:'POST',headers,body:JSON.stringify(data)},route07);
try{let tgs=0;globalThis.fetch=async()=>{tgs++;return new Response(JSON.stringify({ok:true,result:{message_id:77}}),{status:200})};
assert.equal((await tradeCall({},h07,'status')).status,200);
assert.equal((await tradeCall(tradePayload,{...h07,Cookie:''})).status,401);
assert.equal((await tradeCall(tradePayload,{...h07,Origin:'https://other.example'})).status,403);
assert.equal((await tradeCall(p122)).status,400);
assert.equal((await tradeCall(tradePayload)).status,200);
assert.equal((await (await tradeCall(tradePayload)).json()).duplicate,true);
const close={id:tradePayload.id.replace(':open:',':close:'),text:tradePayload.text.replace('🟢 ĐÃ MỞ LỆNH','🏁 ĐÃ ĐÓNG LỆNH')};
assert.equal((await tradeCall(close)).status,200);assert.equal(tgs,2);
assert.equal((await req07('alert',tradePayload)).status,400);
}finally{globalThis.fetch=originalFetch}
console.log('Trade private route independent identity, authentication and server dedupe passed (mocked)');
route07.BOT07_RELAY_KEY=secret07;

// R147.2 cross-client content identity, no Telegram network calls.
{const {brainIdentity}=await import('./worker.mjs');const msg="XAUUSDT · 15M · BOT07 · 🟢 LONG\nKẾT LUẬN: CHỜ XÁC NHẬN\nLIVE 3699.77 · Hội tụ 47/100\n🟡 ENTRY: 3678.9924\n🟢 TP1: 3710.9319 (0.87%)\n🔴 SL: 3674.0703 (-0.13%)";const a=brainIdentity({id:'brain:'+'a'.repeat(64),text:'VIET SUPER BRAIN R147 · PHẢN BIỆN\n'+msg}),b=brainIdentity({id:'brain:'+'b'.repeat(64),text:'VIET SUPER BRAIN R147.2 · PHẢN BIỆN\n'+msg.replace('3699.77','3700').replace('3678.9924','3678.992').replace('3710.9319','3710.932').replace('3674.0703','3674.07')});assert.ok(a&&b);assert.equal(a.key,b.key);assert.notEqual(a.key,brainIdentity({id:'brain:'+'c'.repeat(64),text:'VIET SUPER BRAIN R147.2 · PHẢN BIỆN\n'+msg.replace('CHỜ XÁC NHẬN','GIỮ NGUYÊN')}).key);assert.equal(a.key,brainIdentity({id:'brain:'+'d'.repeat(64),text:'VIET SUPER BRAIN R149.2 · PHẢN BIỆN\n'+msg}).key);assert.equal(a.key,brainIdentity({id:'brain:'+'e'.repeat(64),text:'VIET SUPER BRAIN R150.1 · PHẢN BIỆN\n'+msg}).key);assert.equal(a.key,brainIdentity({id:'brain:'+'f'.repeat(64),text:'VIET SUPER BRAIN R151 · PHẢN BIỆN\n'+msg}).key);assert.notEqual(a.key,brainIdentity({id:'brain:'+'f'.repeat(64),text:'VIET SUPER BRAIN R151 · PHẢN BIỆN\n'+msg+'\nAI SHORT · CHỜ ENTRY 3700 · SL 3710 · TP1 3650 · RR 2.1'}).key);console.log('R151 compatible content and new plan identity passed');}

// R148 UI FIX 2: reproduce the default Cloudflare directory/index.html canonical redirect.
const assetPaths148=[];const bot10Env148={...env,ASSETS:{fetch:async req=>{const p=new URL(req.url).pathname;assetPaths148.push(p);if(p==='/bot10/index.html')return new Response(null,{status:307,headers:{Location:'/bot10/'}});if(p==='/bot10/')return new Response('<html>BOT10</html>',{headers:{'Content-Type':'text/html'}});return new Response('export const test=1',{headers:{'Content-Type':'text/javascript'}})}}};
for(const p of ['/bot10','/bot10/index.html','/bot10/','/bot10/app.mjs','/bot10/scanner.mjs','/bot10/engine.mjs','/bot10/footprint-r1483.mjs','/bot10/telegram-queue-r1491.mjs','/bot10/live-footprint-r150.mjs'])assert.equal((await call(p,{},bot10Env148)).status,401);
for(const p of ['/bot10','/bot10/index.html']){const r=await call(p,{headers:{Cookie:cookie}},bot10Env148);assert.equal(r.status,307);assert.equal(r.headers.get('Location'),'/bot10/')}
const panel148=await call('/bot10/',{headers:{Cookie:cookie}},bot10Env148);assert.equal(panel148.status,200);assert.match(await panel148.text(),/BOT10/);assert.equal(panel148.headers.get('X-Frame-Options'),'SAMEORIGIN');assert.match(panel148.headers.get('Content-Security-Policy'),/frame-ancestors 'self'/);
for(const p of ['/bot10/app.mjs','/bot10/scanner.mjs','/bot10/engine.mjs','/bot10/footprint-r1483.mjs','/bot10/telegram-queue-r1491.mjs','/bot10/live-footprint-r150.mjs'])assert.equal((await call(p,{headers:{Cookie:cookie}},bot10Env148)).status,200);
assert.deepEqual(assetPaths148,['/bot10/','/bot10/app.mjs','/bot10/scanner.mjs','/bot10/engine.mjs','/bot10/footprint-r1483.mjs','/bot10/telegram-queue-r1491.mjs','/bot10/live-footprint-r150.mjs']);console.log('R148.4 canonical directory, authenticated assets including Footprint and same-origin frame PASS');

// R1.3.2 Telegram: no network on status; test requires auth, same origin and correct separate key.
{const k='b'.repeat(64),se={...env,BOT10_RELAY_KEY:k,BOT10_TELEGRAM_TOKEN:'123456789:'+'X'.repeat(35),BOT10_TELEGRAM_CHAT_ID:'12345678'},headers={Cookie:cookie,Origin:origin,'X-Relay-Key':k,'Content-Type':'application/json'},opts={method:'POST',headers,body:'{}'};let calls=0;const savedFetch=globalThis.fetch;try{globalThis.fetch=async(url,init)=>{calls++;assert.match(String(url),/^https:\/\/api\.telegram\.org\/bot/);const msg=JSON.parse(init.body);assert.equal(msg.chat_id,se.BOT10_TELEGRAM_CHAT_ID);assert.match(msg.text,/Tin thử/);return new Response(JSON.stringify({ok:true}),{headers:{'Content-Type':'application/json'}})};assert.equal((await call('/relay10/status',opts,se)).status,200);assert.equal(calls,0);assert.equal((await call('/relay10/test',{...opts,headers:{...headers,Cookie:''}},se)).status,401);assert.equal((await call('/relay10/test',{...opts,headers:{...headers,Origin:'https://other.example'}},se)).status,403);assert.equal((await call('/relay10/test',{...opts,headers:{...headers,'X-Relay-Key':'c'.repeat(64)}},se)).status,401);assert.equal(calls,0);assert.equal((await call('/relay10/test',opts,se)).status,200);assert.equal(calls,1)}finally{globalThis.fetch=savedFetch}}console.log('BOT10 Telegram status/test route auth and delivery mock PASS');

// R182.2 all private relay paths: surrounding whitespace accepted; malformed and wrong keys rejected.
// Synthetic credentials only. No real Telegram calls.
{
 const cases=[['07','BOT07'],['09','BOT09'],['10','BOT10'],['brain','BRAIN'],['trade','BOT07']];
 const k='a1b2c3d4'.repeat(8),token='123456789:'+'X'.repeat(35),chat='12345678';
 const before=globalThis.fetch;let sends=0;
 try{
  globalThis.fetch=async(url,opts)=>{sends++;assert.equal(new URL(url).hostname,'api.telegram.org');assert.equal(JSON.parse(opts.body).chat_id,chat);return new Response(JSON.stringify({ok:true,result:{message_id:100}}),{status:200})};
  for(const [route,prefix] of cases){
   const se={...env,[prefix+'_RELAY_KEY']:' \t'+k+'\r\n',[prefix+'_TELEGRAM_TOKEN']:token,[prefix+'_TELEGRAM_CHAT_ID']:chat};
   const hdr={Cookie:cookie,Origin:origin,'X-Relay-Key':k,'Content-Type':'application/json'};
   const request=(path,e=se,h=hdr,data={})=>call('/relay'+route+'/'+path,{method:'POST',headers:h,body:JSON.stringify(data)},e);
   assert.equal((await request('status')).status,200,route+' padded key');
   assert.equal((await request('status',se,{...hdr,'X-Relay-Key':'f'.repeat(64)})).status,401,route+' wrong key');
   assert.equal((await request('status',{...se,[prefix+'_RELAY_KEY']:k.slice(0,32)+' '+k.slice(32)})).status,503,route+' interior space');
   assert.equal((await request('status',{...se,[prefix+'_RELAY_KEY']:k.slice(1)})).status,503,route+' short key');
   assert.equal((await request('status',{...se,[prefix+'_RELAY_KEY']:'g'.repeat(64)})).status,503,route+' non hex');
   assert.equal((await request('status',se,{...hdr,Cookie:''})).status,401,route+' no session');
   if(route==='07')assert.equal((await request('alert',se,hdr,{id:'bot07:test:1822',text:'R182.2 synthetic'})).status,200);
   else if(route!=='trade')assert.equal((await request('test')).status,200,route+' delivery');
  }
  assert.equal(sends,4);
 }finally{globalThis.fetch=before}
 console.log('R182.2 private Telegram all five paths: padded HEX, wrong/malformed key rejection, session, four mocked sends and Trade status PASS');
}

{
 let sent=0;const compact=[];
 const isolated={...env,TELEGRAM_MODE:'ALL_BOTS',TELEGRAM_RELAY:{fetch:async req=>{sent++;compact.push(await req.json());return Response.json({ok:true})}}};
 const guards=new Map();
 isolated.SIGNAL_GUARD={idFromName:x=>x,get(id){
  if(!guards.has(id)){const db=new Map(),storage={async transaction(fn){return fn(this)},async get(k){return db.get(k)},async put(k,v){db.set(k,structuredClone(v))},async delete(k){db.delete(k)},async setAlarm(){}};guards.set(id,new SignalGuardR121({storage},isolated))}
  return guards.get(id)
 }};
 const post=(data,path='/relay/alert')=>call(path,{method:'POST',headers:relayHeaders,body:JSON.stringify(data)},isolated);
 for(const id of ['wave164:BTCUSDT:5m:1:123:early','BTCUSDT:5m:1:123:cross253-ema','BTCUSDT:5m:1:123:cross253-macd'])assert.equal((await post({id,text:'legacy'})).status,403);
 for(const d of [1,-1]){
  const id='ema-wide05-v1:smartema:BTCUSDT:5m:'+d+':1800000000000';
  const text='R182 · EMA VÒNG LỚN · GIÁ CẮT EMA20\nBOT 05 · BTCUSDT 5m '+(d===1?'LONG':'SHORT')+' · LIVE\nGiá cắt '+(d===1?'lên':'xuống')+' EMA20 · LIVE · t\nEMA9 đang quay về EMA20 · chưa giao cắt\nGiá nến LIVE 100\nVòng gần nhất 1.23 ATR · Độ tách cực đại 0.332%';
  assert.equal((await post({id,text:text.replace('Giá nến LIVE 100','ENTRY 100')})).status,403);
  assert.equal((await post({id,text:text.replace('Vòng gần nhất','Vòng')})).status,403);
  assert.equal((await post({id,text:text.replace('Giá cắt','EMA9 cắt')})).status,403);
  for(const prefix of ['early182','entry-reference182'])assert.equal((await post({id:id.replace('ema-wide05-v1',prefix),text})).status,403);
  for(const [a,b] of [['1.23 ATR','0.99 ATR'],['0.332%','0.100%'],['ATR · Độ','ATR · 10 nến · Độ'],['BOT 05','BOT 04']])assert.equal((await post({id,text:text.replace(a,b)})).status,403);
  assert.equal((await post({id,text})).status,200);
  assert.equal((await (await post({id,text})).json()).duplicate,true);
 }
 assert.equal(sent,2);
 for(const id of ['turn-wide-v1:macd','turn-wide-v1:ema','turn-h3-v2:macd','turn-h3-v2:ema'])assert.equal((await post({id:id+':BTCUSDT:5m:1:1800000000000',text:'legacy'})).status,403);
 for(const [name,bot,d] of [['macd','02',1],['ema','03',-1]]){
  const id='dual-h3-v3:'+name+':BTCUSDT:5m:'+d+':1800000000000';
  const text='BOT '+bot+' · '+(d===1?'ĐÁY LONG':'ĐỈNH SHORT')+' · BTCUSDT 5m\n'+(d===1?'2 đỏ rỗng · cột 3 đỏ LIVE':'2 xanh rỗng · cột 3 xanh đặc LIVE')+'\nHistogram '+(d===1?[-3,-4,-3,-2,-3]:[2,1,3,4,2]).join(' → ')+'\nMACD 0.51 ATR · EMA 1.23 ATR · 0.456%\n'+(d===1?'DIF -2 → -1':'EMA9 102 → 101')+'\nEntry tham chiếu 100 · AI tham khảo 12/100';
  const line=d===1?'DIF -2 → -1':'EMA9 102 → 101';
  for(const wrong of ['',d===1?'EMA9 -2 → -1':'DIF 102 → 101',d===1?'DIF -2 → -3':'EMA9 102 → 103',d===1?'DIF -2 → -2':'EMA9 102 → 102'])
   assert.equal((await post({id,text:text.replace(line+'\n',wrong?wrong+'\n':'')})).status,403);
  for(const [a,b] of [['0.51','0.49'],['1.23','0.99'],['0.456','0.123'],['4 →','2 →']])
   assert.equal((await post({id,text:text.replace(a,b)})).status,403);
  assert.equal((await post({id,text})).status,200);
  assert.equal((await (await post({id,text})).json()).duplicate,true);
 }
 for(const id of ['entry-reference182:boll','boll06b:BTCUSDT','test:123'])assert.equal((await post({id:id+':BTCUSDT:5m:1:1800000000000',text:'router test'})).status,200);
 assert.equal(sent,7);
 for(const d of [1,-1]){
  const id='macd-wide04-v2:smartmacd:BTCUSDT:5m:'+d+':1800000000000';
  const text='R182 · MACD VÒNG LỚN · GIÁ CHẠM EMA20\nBOT 04 · BTCUSDT 5m '+(d===1?'LONG':'SHORT')+' · LIVE\nGiá chạm EMA20 từ '+(d===1?'dưới':'trên')+' · LIVE · t\nEMA20 100\nGiá nến LIVE 100\nVòng gần nhất 0.61 ATR · DIF quay đầu '+(d===1?'lên':'xuống');
  assert.equal((await post({id,text:text.replace('Giá nến LIVE 100','ENTRY 100')})).status,403);
  for(const prefix of ['early182','entry-reference182'])assert.equal((await post({id:id.replace('macd-wide04-v2',prefix),text})).status,403);
  for(const [a,b] of [['0.61 ATR','0.48 ATR'],['EMA20 100','EMA20 '+(100+d)],['DIF quay đầu','MACD cắt'],['GIÁ CHẠM EMA20','GIAO CẮT LIVE']])assert.equal((await post({id,text:text.replace(a,b)})).status,403);
  assert.equal((await post({id,text})).status,200);
  assert.equal((await (await post({id,text})).json()).duplicate,true);
 }
 assert.equal(sent,9);
 assert.deepEqual(compact.filter(x=>x.text.startsWith('🟢')||x.text.startsWith('🔴')).map(x=>x.text),[
  '🟢 BTC m5 Giá X EMA20 · 100 · B05','🔴 BTC m5 Giá X EMA20 · 100 · B05',
  '🟢 BTC m5 MACD ĐÁY · 100 · AI 12 · B02','🔴 BTC m5 EMA ĐỈNH · 100 · AI 12 · B03',
  '🟢 BTC m5 MACD · Giá chạm EMA20 · 100 · B04','🔴 BTC m5 MACD · Giá chạm EMA20 · 100 · B04'
 ]);

 console.log('All Telegram routes: legacy routes, narrow arcs and duplicates blocked. LONG/SHORT passed');
}

// Use the deployed WebSocket handler logic with a mock transport and real relay validators.
{
 const {tickCrossR182,notifyCrossR182,arcR182}=await import('./live-priority-r176.mjs');
 for(const [kind,id,drop,len,j] of [['EMA','smartema',.4,16,3],['MACD','smartmacd',.6,2,37]])for(const d of [1,-1]){
  const t=1800000000000,at=t+15000,tf='1m',sym='BTCUSDT',key=sym+' '+tf;
  const a=[...Array(100).fill(100),...Array.from({length:16},(_,i)=>100-d*drop*(i+1)),...Array.from({length:len},(_,i)=>100+d*(-drop*16+(i+1)*.05))];
  const closed=a.map((p,i)=>[t+(i-a.length)*60000,p,p,p,p,0,t+(i-a.length+1)*60000-1]);
  const snap=(i,ms)=>{const p=a.at(-1)+d*i/10;return {at:at+ms,bar:[t,p,p,p,p,0,t+59999]}};
  const pre=snap(j-1,-100),hit=snap(j,0),msgs=[];
  const env={arcR182,Date:class extends Date{static now(){return at}},cache:new Map([[key,{selected252:true,closed252:closed,value:{sym,tf,atr:1}}]]),
   liveCrossStatesR182:new Map(),crossSendingR182:new Set(),earlySeenR178:new Set(),earlyStatsR178:new Map(),
   active:true,q:()=>({checked:true}),validRelayKey:()=>true,alertPrefs249:new Set([id]),dirTFAllowedR44:()=>true,
   route274:()=>true,wasSent237:()=>false,rememberAlert:()=>{},sendRelay:(id,text)=>msgs.push({id,text}),coreFaultR179:(_,e)=>{throw e}};
  const notify=Function(...Object.keys(env),tickCrossR182.toString()+';return '+notifyCrossR182.toString())(...Object.values(env));
  for(const first of [hit,{...hit,closed:true},{...hit,at:at-6000}]){
   assert.deepEqual(tickCrossR182({},closed,first,1,at),[]);
  }
  const narrow={};tickCrossR182(narrow,closed,pre,20,at);assert.deepEqual(tickCrossR182(narrow,closed,hit,20,at),[]);
  if(kind==='EMA'){
   const check={};tickCrossR182(check,closed,pre,1,at);
   const [fast,slow]=check.lines[1][3](hit.bar[4]);
   assert(d*(hit.bar[4]-slow)>0&&d*(fast-slow)<0);
   const late=snap(40,0);
   assert(d*(check.lines[1][3](late.bar[4])[0]-check.lines[1][3](late.bar[4])[1])>0);
   assert(!tickCrossR182(check,closed,late,1,at).some(h=>h.kind==='EMA'));
   const far={};tickCrossR182(far,closed,pre,.6,at);
   assert(Math.abs(fast-slow)>.4*.6);
   assert(tickCrossR182(far,closed,hit,.6,at).some(h=>h.kind==='EMA'));
  }
  if(kind==='MACD'){
   const state={};tickCrossR182(state,closed,pre,1,at);
   const level=state.lines[1][2].at(-1),[dif,signal]=state.lines[0][3](level);
   assert(d*(dif-signal)<0); // DIF has not crossed Signal.
   const touch={at,bar:[t,level,level,level,level,0,t+59999]};
   assert(tickCrossR182(state,closed,touch,1,at).some(x=>x.kind==='MACD'&&x.price===level));
   assert(!tickCrossR182(state,closed,snap(j,100),1,at+100).some(x=>x.kind==='MACD'));
   const arc=values=>arcR182(values.map(g=>-d*g),values.map(()=>0),d,1,'MACD_TOUCH').ok;
   assert(arc([0,.6,.3])&&arc([0,...Array(130).fill(.6),.3]));
   assert(!arc([0,.6,.7])&&!arc([0,.8,.05,.25,.15])&&!arc([0,.49,.2]));
  }
  notify(key,pre);await Promise.resolve();assert.equal(msgs.length,0);
  notify(key,hit);notify(key,snap(j+1,100));await new Promise(setImmediate);
  notify(key,snap(j-1,200));notify(key,snap(j,300));await new Promise(setImmediate);
  assert.equal(msgs.length,1);assert.equal(signalIdentity(msgs[0])?.key,msgs[0].id);
  assert(msgs[0].text.includes('Giá nến LIVE '+hit.bar[4]+'\n'));assert(!msgs[0].text.includes('ENTRY'));
  assert(msgs[0].text.includes(kind==='EMA'?(d===1?'cắt lên':'cắt xuống'):(d===1?'DIF quay đầu lên':'DIF quay đầu xuống')));
 }
 console.log('04/05 live large cross, tick price, no stale/duplicate or small arcs, LONG/SHORT PASS');
}

// An 87-bar continuous sign run can contain a near-touch and a separate small arc.
{
 const {arcR182}=await import('./live-priority-r176.mjs');
 for(const side of [1,-1]){
  const first=[...Array(80).fill(-.01),...Array.from({length:34},(_,i)=>1.87*(i+1)/34),
   ...Array.from({length:44},(_,i)=>1.87-1.82*(i+1)/44)];
  const check=peak=>{
   const gap=[...first,...[.2,.4,.65,.9,1,.9,.7,.5,.3,.2].map(v=>v*peak)];
   const arc=arcR182(gap.map(v=>100-side*v),gap.map(()=>100),side,1,'EMA');
   assert(!('bars' in arc));assert(Math.abs(arc.depth-peak)<1e-9);assert(Math.abs(arc.peakPct-peak)<1e-9);
   return arc.ok;
  };
  assert.equal(check(.55),false);assert.equal(check(1.5),true);
 }
 console.log('BOT 05: near-touch resets 87-bar history, latest peak only, both directions PASS');
}

{
 const {arcR182}=await import('./live-priority-r176.mjs');
 for(const side of [1,-1]){
  const check=g=>arcR182(g.map(v=>100-side*v),g.map(()=>100),side,1,'EMA')?.ok;
  assert(check([0,1.4,1.39]));
  assert(check([0,...Array(180).fill(1.4),1.39]));
  assert(!check([0,...Array(180).fill(.8),.2]));
  assert(!check([0,1.4,1.41]));
  assert(!check([0,1.4,1.4]));
  assert(!arcR182([100,100-side*1.4,100-side*1.5],[100,100,100-side*.5],side,1,'EMA').ok);
 }
 console.log('BOT 05 EMA geometry independent of duration, real turn required PASS');
}

// Simulated 4h history matching the displayed ETH EMA values and its LONG mirror.
{
 const {tickCrossR182}=await import('./live-priority-r176.mjs');
 const span=14400000,t=1800000000000,at=t+60000,p=1515.91;
 const fast=(1537.45-.2*p)/.8,slow=(1518.21-2*p/21)*21/19;
 const rise=(fast-slow)/((19/21)**8-.8**8),base=slow-rise*(1-(19/21)**8);
 for(const side of [-1,1]){
  const mirror=v=>side===-1?v:2*slow-v;
  const closed=Array.from({length:120},(_,i)=>{
   const v=mirror(i<112?base:base+rise);
   return [t+(i-120)*span,v,v,v,v,0,t+(i-119)*span-1];
  });
  const state={},tick=(v,ms)=>tickCrossR182(state,closed,{at:at+ms,bar:[t,slow,slow+4,slow-4,mirror(v),0,t+span-1]},20,at+ms);
  assert(!tick(slow+1,-200).some(x=>x.kind==='EMA'));
  assert(!tick(slow+.1,-100).some(x=>x.kind==='EMA'));
  const hit=tick(p,0).find(x=>x.kind==='EMA');
  assert.equal(hit?.side,side);assert.equal(hit.price,mirror(p));
  const [f,s]=state.lines[1][3](mirror(p));
  assert(Math.abs(f-mirror(1537.45))<1e-8&&Math.abs(s-mirror(1518.21))<1e-8);
  assert(!tick(p-.1,100).some(x=>x.kind==='EMA'));
 }
 console.log('BOT 05 ETH 4h synthetic SHORT and mirrored LONG PASS');
}
