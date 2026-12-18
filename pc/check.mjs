import assert from 'node:assert/strict';import fs from 'node:fs';import http from 'node:http';import {createRequire} from 'node:module';
const require=createRequire('/tmp/vr-pc-smoke/package.json'),{chromium}=require('playwright');
const html=fs.readFileSync('secure-r9/dist/index.html');const server=http.createServer((req,res)=>{const path=new URL(req.url,'http://localhost').pathname;if(path==='/'){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(html)}if(path==='/top10-v2.0.29-price-cursor.js'){res.setHeader('Content-Type','text/javascript');return res.end(fs.readFileSync('secure-r9/dist/top10-v2.0.29-price-cursor.js'))}if(['/session/status','/session/renew','/verify'].includes(path)){res.setHeader('Content-Type','application/json');return res.end('{"ok":true}')}res.statusCode=404;res.end('{}')});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;const browser=await chromium.launch({executablePath:process.env.PC_CHROME,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});const page=await browser.newPage({viewport:{width:1920,height:945}});page.setDefaultTimeout(5000);const errors=[];page.on('pageerror',e=>{if(errors.length<30)errors.push(e.message)});
await page.routeWebSocket('**/*',()=>{});
await page.route('**/*',route=>{const u=new URL(route.request().url());if(u.origin===base)return route.continue();if(u.hostname==='fapi.binance.com'&&u.pathname==='/fapi/v1/exchangeInfo')return route.fulfill({json:{symbols:['BTCUSDT','ETHUSDT','XAUUSDT','SOLUSDT'].map(symbol=>({symbol,status:'TRADING',quoteAsset:'USDT',contractType:'PERPETUAL'}))}});if(u.hostname==='fapi.binance.com'&&u.pathname==='/fapi/v1/klines'){const tf=u.searchParams.get('interval')||'15m',n=Number(tf.slice(0,-1)),span=n*({m:60000,h:3600000,d:86400000,w:604800000,M:2592000000}[tf.slice(-1)]||60000),now=Math.floor(Date.now()/span)*span;return route.fulfill({json:Array.from({length:300},(_,i)=>{const t=now-(299-i)*span,o=100+i*.1+Math.sin(i/3),c=o+.1*Math.sin(i);return [t,String(o),String(Math.max(o,c)+.3),String(Math.min(o,c)-.3),String(c),'100',t+span-1,'10000',100,'55','5500','0']})})}return route.abort()});
try{
 await page.goto(base,{waitUntil:'domcontentloaded',timeout:45000});await page.waitForFunction(()=>typeof window.r148IndependentViewer?.open==='function'&&typeof window.bot07Charts==='function');
 await page.waitForFunction(()=>!!document.getElementById('bot07OpenDock'));
 await page.waitForFunction(()=>typeof window.vietAuxResultsR173?.snapshot==='function'&&document.querySelector('[data-results-r171="boll"]'));
 await page.locator('#vietBot10R148').waitFor({state:'attached',timeout:12000});
 const click=key=>page.locator('#v182Menu [data-key="'+key+'"]').click({timeout:5500});
 await page.waitForTimeout(4500);
 if(await page.locator('#r148IndependentChart[open]').isVisible()){
  console.log('PCLOG closing native auto chart before bot tests');
  await page.locator('#r148IndependentChart [data-close]').click();
  await page.locator('#r148IndependentChart').waitFor({state:'detached'});
 }
 const cells=page.locator('.vr249grid>.vr267botCell');
 for (const [key,id] of Object.entries({'01':'main','02':'macd','03':'ema','04':'smartmacd','05':'smartema','06':'boll'})){
  await click(key);
  const cell=page.locator('.vr267botCell[data-bot-r46="'+key+'"]');
  assert(await cell.isVisible(),key);
  assert.equal(await page.locator('.vr249grid>.vr267botCell:visible').count(),1);
  if(key==='01'){console.log('PCLOG main visible');continue}
  for(const side of ['long','short']){
   const box=cell.locator('.r46side[data-side="'+side+'"]');
   const title=box.locator('summary').first();
   if(!await box.evaluate(e=>e.open))await title.click();
   const frame=box.locator('.vr273frameGrid button').first();
   const old=await title.innerText();await frame.click();assert.notEqual(await title.innerText(),old);
   await frame.click();assert.equal(await title.innerText(),old);
  }
  const results=cell.locator('[data-results-r171="'+id+'"]');
  const toggle=results.locator(':scope>button');
  await toggle.click();await results.locator('select').first().waitFor({state:'visible'});
  const score=results.locator('select').first(),initial=await score.inputValue();
  await score.selectOption('80');assert.equal(await page.evaluate(id=>window.vietAuxResultsR173.snapshot(id).threshold,id),80);
  await score.selectOption(initial);await toggle.click();
  console.log('PCLOG tested directions, frames, result and threshold',key);
 }
 await click('08');const panel=page.locator('#autoTradePanelR182');
 await panel.waitFor({state:'visible'});await page.locator('[data-trade-toggle-r182]').click();
 assert(!await panel.isVisible());await click('08');assert(await panel.isVisible());
 await click('09');assert(await page.locator('#vrBot09TradFi52').evaluate(e=>e.open));await page.locator('#vrBot09TradFi52>summary').click();
 await click('10');assert(await page.locator('#vietBot10R148').isVisible());
 for(const key of ['ai','config','radar','all','07'])await click(key);
 await page.locator('#bot07OpenDock').click();
 await page.waitForFunction(()=>document.querySelectorAll('#master07entry .mc36pane').length===3);
 const original=await page.locator('#master07entry .mc36pane').first().elementHandle();
 await click('05');await click('07');assert(await original.evaluate(e=>e.isConnected));
 console.log('PCLOG native BOT07 chart retained across switches');
 await click('chart');
 const chart=page.locator('#r148IndependentChart[open]');await chart.waitFor({state:'visible'});
 await chart.locator('canvas').first().waitFor({state:'visible'});
 await chart.locator('.mc36bar select').first().selectOption('5m');
 await page.waitForFunction(()=>window.r148IndependentViewer.panes()[0]?.tf.value==='5m'&&window.r148IndependentViewer.panes()[0]?.geom42?.a?.length);
 await chart.locator('[data-close]').click();await chart.waitFor({state:'detached'});
 await page.setViewportSize({width:1366,height:720});await click('05');await click('all');
 assert(await original.evaluate(e=>e.isConnected));
 console.log('PCLOG V190 and original controls OK');
} catch(e){console.error('PCLOG FAIL',e.stack?.slice(0,900),JSON.stringify(errors.slice(0,2)));throw e}finally{await browser.close();server.close()}
