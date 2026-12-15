import assert from 'node:assert/strict';import fs from 'node:fs';import http from 'node:http';import {createRequire} from 'node:module';
const require=createRequire('/tmp/vr-pc-smoke/package.json'),{chromium}=require('playwright');
const html=fs.readFileSync('secure-r9/dist/index.html');const server=http.createServer((req,res)=>{const path=new URL(req.url,'http://localhost').pathname;if(path==='/'){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(html)}if(path==='/top10-v2.0.29-price-cursor.js'){res.setHeader('Content-Type','text/javascript');return res.end(fs.readFileSync('secure-r9/dist/top10-v2.0.29-price-cursor.js'))}if(['/session/status','/session/renew','/verify'].includes(path)){res.setHeader('Content-Type','application/json');return res.end('{"ok":true}')}res.statusCode=404;res.end('{}')});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;const browser=await chromium.launch({executablePath:process.env.PC_CHROME,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});const page=await browser.newPage({viewport:{width:430,height:932},isMobile:true,hasTouch:true});page.setDefaultTimeout(20000);const errors=[];page.on('pageerror',e=>{if(errors.length<30)errors.push(e.message)});
await page.routeWebSocket('**/*',()=>{});
await page.route('**/*',route=>{const u=new URL(route.request().url());if(u.origin===base)return route.continue();if(u.hostname==='fapi.binance.com'&&u.pathname==='/fapi/v1/exchangeInfo')return route.fulfill({json:{symbols:['BTCUSDT','ETHUSDT','XAUUSDT','SOLUSDT'].map(symbol=>({symbol,status:'TRADING',quoteAsset:'USDT',contractType:'PERPETUAL'}))}});if(u.hostname==='fapi.binance.com'&&u.pathname==='/fapi/v1/klines'){const tf=u.searchParams.get('interval')||'15m',n=Number(tf.slice(0,-1)),span=n*({m:60000,h:3600000,d:86400000,w:604800000,M:2592000000}[tf.slice(-1)]||60000),now=Math.floor(Date.now()/span)*span;return route.fulfill({json:Array.from({length:300},(_,i)=>{const t=now-(299-i)*span,o=100+i*.1+Math.sin(i/3),c=o+.1*Math.sin(i);return [t,String(o),String(Math.max(o,c)+.3),String(Math.min(o,c)-.3),String(c),'100',t+span-1,'10000',100,'55','5500','0']})})}return route.abort()});
try{
 await page.goto(base,{waitUntil:'domcontentloaded',timeout:45000});await page.waitForFunction(()=>typeof window.r148IndependentViewer?.open==='function'&&typeof window.bot07Charts==='function');
 await page.waitForFunction(()=>!!document.getElementById('bot07OpenDock'));
 await page.evaluate(()=>document.getElementById('bot07OpenDock').click());
 await page.waitForFunction(()=>document.querySelectorAll('#master07entry .mc36pane').length===3);
 const old=await page.locator('#master07entry .mc36pane').first().elementHandle();const initial=await page.locator('#master07entry .mc36bar input[aria-label="Mã hợp đồng"]').evaluateAll(e=>e.map(x=>x.value));
 await page.evaluate(()=>window.canvas85Main('SOLUSDT','15m'));
 const viewer=page.locator('#r148IndependentChart');await viewer.waitFor({state:'visible'});await viewer.locator('canvas').first().waitFor({state:'visible'});
 await page.waitForFunction(()=>window.r148IndependentViewer.panes()[0]?.geom42?.a?.length>0);
 assert((await viewer.locator('canvas').first().boundingBox()).height>100);
 await viewer.locator('.mc36bar select').first().selectOption('5m');
 await page.waitForFunction(()=>window.r148IndependentViewer.panes()[0]?.tf.value==='5m'&&window.r148IndependentViewer.panes()[0]?.geom42?.a?.length>0);
 await page.evaluate(()=>window.openRadarChart233('ETHUSDT','1h'));
 await page.waitForFunction(()=>window.r148IndependentViewer.panes()[0]?.active43==='ETHUSDT'&&window.r148IndependentViewer.panes()[0]?.tf.value==='1h');
 assert.deepEqual(await page.locator('#master07entry .mc36bar input[aria-label="Mã hợp đồng"]').evaluateAll(e=>e.map(x=>x.value)),initial);
 await viewer.locator('[data-close]').click();await viewer.waitFor({state:'detached'});assert(await old.evaluate(e=>e.isConnected));assert.equal(await page.locator('#master07entry .mc36pane').count(),3);
 await page.evaluate(()=>window.canvas85Main('BTCUSDT','15m'));await viewer.waitFor({state:'visible'});await page.keyboard.press('Escape');await viewer.waitFor({state:'detached'});assert(await old.evaluate(e=>e.isConnected));
 console.log('PASS mobile V190 actual canvas, symbol/frame change, close and Escape keep original BOT07 chart nodes.');
}catch(e){console.error('Browser failure:',e.message,JSON.stringify(errors));throw e}finally{await browser.close();await new Promise(r=>server.close(r))}
