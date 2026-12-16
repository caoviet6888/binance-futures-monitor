import assert from 'node:assert/strict';
import fs from 'node:fs';import http from 'node:http';import {createRequire} from 'node:module';
import worker from '../secure-r9/worker.mjs';
const {chromium}=createRequire('/tmp/vr-pc-smoke/package.json')('playwright');
const origin='https://local.example',password='Smoke-test-only-2026!';
const env={APP_PASSWORD:password,APP_SESSION_KEY:'a'.repeat(64),AUTH_LIMIT:{limit:async()=>({success:true})},ASSETS:{fetch:async req=>{const p=new URL(req.url).pathname;const path='secure-r9/dist'+(p==='/bot10/'?'/bot10/index.html':p);if(!fs.existsSync(path)||!fs.statSync(path).isFile())return new Response('missing',{status:404});return new Response(fs.readFileSync(path),{headers:{'Content-Type':p.endsWith('.mjs')?'text/javascript; charset=utf-8':'text/html; charset=utf-8'}})}}};
const login=await worker.fetch(new Request(origin+'/login',{method:'POST',headers:{Origin:origin},body:new URLSearchParams({password})}),env);
assert.equal(login.status,303);const cookie=login.headers.get('set-cookie').split(';')[0];
const server=http.createServer(async(req,res)=>{try{const headers=new Headers();headers.set('Cookie',cookie);const response=await worker.fetch(new Request(origin+req.url,{headers}),env);res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()))}catch(e){res.statusCode=500;res.end(String(e))}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({executablePath:process.env.PC_CHROME,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
try{
 for(const block of [false,true]){
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  await context.route('**/*',route=>{const u=new URL(route.request().url());if(u.origin===base){if(block&&u.pathname==='/bot10/footprint-r1483.mjs')return route.fulfill({status:404,body:'missing'});return route.continue();}
   if(u.hostname==='fapi.binance.com'&&u.pathname==='/fapi/v1/exchangeInfo')return route.fulfill({json:{symbols:['BTCUSDT','ETHUSDT'].map(symbol=>({symbol,status:'TRADING',quoteAsset:'USDT',contractType:'PERPETUAL'}))},headers:{'Access-Control-Allow-Origin':'*'}});
   if(u.hostname==='fapi.binance.com'&&u.pathname==='/fapi/v1/klines'){const tf=u.searchParams.get('interval'),span=Number(tf.slice(0,-1))*({m:60000,h:3600000,d:86400000}[tf.slice(-1)]),now=Math.floor(Date.now()/span)*span;return route.fulfill({json:Array.from({length:250},(_,i)=>{const t=now-(249-i)*span,o=100+i*.01+Math.sin(i/3),c=o+.1*Math.sin(i);return [t,String(o),String(Math.max(o,c)+.3),String(Math.min(o,c)-.3),String(c),'100',t+span-1,'10000',100,'55','5500','0']}) ,headers:{'Access-Control-Allow-Origin':'*'}});}
   if(u.hostname==='fapi.binance.com'&&u.pathname==='/fapi/v1/aggTrades')return route.fulfill({json:Array.from({length:60},(_,i)=>({a:i+1,T:Date.now()-28000+i*450,p:'100',q:'1',m:!!(i%2)})),headers:{'Access-Control-Allow-Origin':'*'}});
   return route.abort();
  });
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(20000);
  await page.goto(base+'/bot10/');await page.waitForFunction(()=>document.getElementById('universeStatus').textContent.includes('2 hợp đồng'));
  await page.waitForFunction(block=>document.getElementById('footprintStatus').textContent.includes(block?'không nạp được':'sẵn sàng'),block);
  await page.locator('#start').click();await page.waitForFunction(()=>document.getElementById('stats').textContent.includes('ĐANG CHẠY'));
  await page.locator('#stop').click();await page.waitForFunction(()=>document.getElementById('stats').textContent.includes('ĐÃ DỪNG'));assert.deepEqual(errors,[]);
  console.log('PASS BOT10 mobile startup/start/stop; Footprint '+(block?'404 isolated':'authenticated module loaded'));await context.close();
 }
}finally{await browser.close();await new Promise(r=>server.close(r));}
