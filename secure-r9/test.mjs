import worker from './worker.mjs';
import assert from 'node:assert/strict';
const origin='https://test.workers.dev', password='synthetic-test-password-not-production';
const env={APP_PASSWORD:password,APP_SESSION_KEY:'a'.repeat(64),AUTH_LIMIT:{limit:async()=>({success:true})},ASSETS:{fetch:async()=>new Response('TEST PROTECTED ASSET')}};
const call=(path,opts={},e=env)=>worker.fetch(new Request(origin+path,opts),e);
let r=await call('/');assert.equal(r.status,200);assert.match(await r.text(),/ĐĂNG NHẬP/);
r=await call('/index.html',{},{});assert.equal(r.status,503);
r=await call('/top10-v2.0.29-price-cursor.js');assert.equal(r.status,401);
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
