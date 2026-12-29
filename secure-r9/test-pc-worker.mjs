import assert from 'node:assert/strict'
import pc from './pc-worker.mjs'
let ok=false,calls=0
const env={APP:{async fetch(r){
 const path=new URL(r.url).pathname
 if(path==='/session/status')return Response.json({ok}, {status:r.headers.has('cookie')&&r.headers.get('cookie')?'200':401})
 if(path==='/login')return new Response('login')
 return new Response(path)
}},ASSETS:{async fetch(){calls++;return new Response('desktop')}}}
const req=(path='/',cookie='')=>pc.fetch(new Request('https://example.test'+path,{headers:{cookie}}),env)
assert.equal(await (await req()).text(),'login')
assert.equal((await req('/index.html','expired')).status,503)
assert.equal(calls,0)
ok=true
const page=await req('/','session')
assert.equal(await page.text(),'desktop')
assert.equal(page.headers.get('cache-control'),'no-store, private')
assert.equal(await (await req('/relay14/status')).text(),'/relay14/status')
assert.equal(calls,1)
console.log('PASS PC assets require valid session, no cached app, same relay path')
