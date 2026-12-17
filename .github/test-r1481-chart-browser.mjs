import assert from 'node:assert/strict';import fs from 'node:fs';import http from 'node:http';import {createRequire} from 'node:module';
const require=createRequire('/tmp/vr-pc-smoke/package.json'),{chromium}=require('playwright');
const html=fs.readFileSync('secure-r9/dist/index.html');const server=http.createServer((req,res)=>{const path=new URL(req.url,'http://localhost').pathname;if(path==='/'){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(html)}if(path==='/top10-v2.0.29-price-cursor.js'){res.setHeader('Content-Type','text/javascript');return res.end(fs.readFileSync('secure-r9/dist/top10-v2.0.29-price-cursor.js'))}if(['/session/status','/session/renew','/verify'].includes(path)){res.setHeader('Content-Type','application/json');return res.end('{"ok":true}')}res.statusCode=404;res.end('{}')});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;const browser=await chromium.launch({executablePath:process.env.PC_CHROME,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});const page=await browser.newPage({viewport:{width:430,height:932},isMobile:true,hasTouch:true});page.setDefaultTimeout(20000);const errors=[];page.on('pageerror',e=>{if(errors.length<30)errors.push(e.message)});
await page.routeWebSocket('**/*',()=>{});
await page.route('**/*',route=>{const u=new URL(route.request().url());if(u.origin===base)return route.continue();if(u.hostname==='fapi.binance.com'&&u.pathname==='/fapi/v1/exchangeInfo')return route.fulfill({json:{symbols:['BTCUSDT','ETHUSDT','XAUUSDT','SOLUSDT'].map(symbol=>({symbol,status:'TRADING',quoteAsset:'USDT',contractType:'PERPETUAL'}))}});if(u.hostname==='fapi.binance.com'&&u.pathname==='/fapi/v1/klines'){const tf=u.searchParams.get('interval')||'15m',n=Number(tf.slice(0,-1)),span=n*({m:60000,h:3600000,d:86400000,w:604800000,M:2592000000}[tf.slice(-1)]||60000),now=Math.floor(Date.now()/span)*span;return route.fulfill({json:Array.from({length:300},(_,i)=>{const t=now-(299-i)*span,o=100+i*.1+Math.sin(i/3),c=o+.1*Math.sin(i);return [t,String(o),String(Math.max(o,c)+.3),String(Math.min(o,c)-.3),String(c),'100',t+span-1,'10000',100,'55','5500','0']})})}return route.abort()});
try{
 await page.goto(base,{waitUntil:'domcontentloaded',timeout:45000});await page.waitForFunction(()=>typeof window.r148IndependentViewer?.open==='function'&&typeof window.bot07Charts==='function');
 await page.waitForFunction(()=>!!document.getElementById('bot07OpenDock'));
 await page.waitForFunction(()=>typeof window.vietAuxResultsR173?.snapshot==='function'&&document.querySelector('[data-results-r171="boll"]'));
 const dashboard=await page.evaluate(()=>['macd','ema','smartmacd','smartema','boll'].map(id=>window.vietAuxResultsR173.snapshot(id)));
 assert.equal(dashboard.length,5);for(const s of dashboard){assert.equal(s.threshold,['smartmacd','smartema','boll'].includes(s.id)?75:65);assert(Array.isArray(s.sides.long.frames));assert(Array.isArray(s.sides.short.frames));assert(Number.isFinite(s.telegram.waiting));}
 await page.evaluate(()=>document.querySelector('[data-results-r171="boll"]>button').click());
 await page.waitForFunction(()=>document.querySelector('[data-results-r171="boll"] [data-r173-lane="long"] summary')?.textContent.includes('LONG'));
 assert(!await page.locator('[data-results-r171="boll"]').innerText().then(t=>t.includes('LỖI KẾT NỐI BẢNG')));
 await page.locator('[data-results-r171="boll"] select').selectOption('80');await page.waitForFunction(()=>window.vietAuxResultsR173.snapshot('boll').threshold===80);assert.equal(await page.evaluate(()=>window.vietAuxResultsR173.snapshot('smartema').threshold),75);
 await page.locator('[data-results-r171="boll"] select').selectOption('75');
 // Test the actual lexical relay callback with a deliberately invalid key: must reach validation, not ReferenceError.
 const relay=await page.evaluate(async()=>{const k=document.getElementById('vr234key'),old=k.value;k.value='';try{await window.vietAuxResultsR173.test('boll');return 'unexpected success'}catch(e){return String(e?.message||e)}finally{k.value=old}});
 assert(!/not defined|find variable|initialization|unexpected success/i.test(relay),relay);assert(/key|relay|bận/i.test(relay),relay);
 console.log('PASS R174 five actual dashboard snapshots, LONG/SHORT rendering, independent score control, relay callback scope');
 await page.evaluate(()=>document.querySelector('[data-results-r171="boll"]>button').click());
 // R182.1: fold UI only, keep engine, controls, stored state and launcher intact.
 const trade=page.locator('#autoTradeR1'),fold=trade.locator('[data-trade-toggle-r182]'),panel=trade.locator('[data-trade-panel-r182]');
 await fold.waitFor({state:'visible'});assert(await panel.isVisible());
 const tradeBefore=await page.evaluate(()=>({enabled:window.autoTradeR1.enabled(),saved:localStorage.getItem('viet-auto-paper-r1')}));
 const originalPanel=await panel.elementHandle();await fold.click();assert.equal(await fold.getAttribute('aria-expanded'),'false');assert(!(await panel.isVisible()));assert(await trade.locator('[data-trade-summary-r182]').isVisible());
 assert.equal(await page.evaluate(()=>localStorage.getItem('vietTradePanelOpenR182')),'0');
 await page.waitForTimeout(1600);assert(!(await panel.isVisible()));assert.equal(await page.evaluate(()=>window.autoTradeR1.enabled()),tradeBefore.enabled);assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('viet-auto-paper-r1')||'{}').enabled),JSON.parse(tradeBefore.saved||'{}').enabled);
 await fold.click();assert(await panel.isVisible());assert(await originalPanel.evaluate(el=>el===document.getElementById('autoTradePanelR182')));
 await fold.click();await page.locator('#autoTradeLaunchR11').click();assert(await panel.isVisible());assert.equal(await fold.getAttribute('aria-expanded'),'true');
 await fold.click();await page.reload({waitUntil:'domcontentloaded'});await fold.waitFor({state:'visible'});assert(!(await panel.isVisible()));await fold.click();assert(await panel.isVisible());assert.equal(await page.evaluate(()=>localStorage.getItem('vietTradePanelOpenR182')),'1');
 console.log('PASS R182.1 BOT TRADE fold, launcher, reload persistence, engine status unchanged');
 await page.evaluate(()=>document.getElementById('bot07OpenDock').click());
 await page.waitForFunction(()=>document.querySelectorAll('#master07entry .mc36pane').length===3);
 const old=await page.locator('#master07entry .mc36pane').first().elementHandle();const initial=await page.locator('#master07entry .mc36bar input[aria-label="Mã hợp đồng"]').evaluateAll(e=>e.map(x=>x.value));
 await page.locator('#vr200symbol').fill('SOLUSDT');await page.locator('#r148ChartOpen').click();
 const viewer=page.locator('#r148IndependentChart[open]');await viewer.waitFor({state:'visible'});await viewer.locator('canvas').first().waitFor({state:'visible'});
 await page.waitForFunction(()=>window.r148IndependentViewer.panes()[0]?.geom42?.a?.length>0);
 assert((await viewer.locator('canvas').first().boundingBox()).height>100);
 await viewer.locator('.mc36bar select').first().selectOption('5m');
 await page.waitForFunction(()=>window.r148IndependentViewer.panes()[0]?.tf.value==='5m'&&window.r148IndependentViewer.panes()[0]?.geom42?.a?.length>0);
 const routed=await page.evaluate(()=>({result:window.openRadarChart233('ETHUSDT','1h'),pane:window.r148IndependentViewer.panes().map(p=>({symbol:p.symbol.value,request:p.request114,tf:p.tf.value})),router:String(window.openRadarChart233).slice(0,180)}));console.log('Independent chart router:',JSON.stringify(routed));
 await page.waitForFunction(()=>window.r148IndependentViewer.panes()[0]?.active43==='ETHUSDT'&&window.r148IndependentViewer.panes()[0]?.tf.value==='1h');
 assert.deepEqual(await page.locator('#master07entry .mc36bar input[aria-label="Mã hợp đồng"]').evaluateAll(e=>e.map(x=>x.value)),initial);
 const flow=viewer.locator('[data-of191]'),filter=viewer.locator('[data-pro180]');await flow.waitFor({state:'visible'});if(await flow.getAttribute('aria-pressed')==='true'){await flow.click();await page.waitForFunction(()=>window.r148IndependentViewer.panes().every(p=>p.of196===false));}
 await flow.click();await page.waitForFunction(()=>window.r148IndependentViewer.panes().every(p=>p.of196===true));await page.waitForFunction(()=>window.r148IndependentViewer.panes().some(p=>p.of200side&&!p.of200side.hidden));await flow.click();await page.waitForFunction(()=>window.r148IndependentViewer.panes().every(p=>p.of196===false&&p.of200side?.hidden&&!p.canvas.closest('.mc36pane').classList.contains('of200enabled')));
 await filter.click();const fp=viewer.locator('#proFilter184panel');await fp.waitFor({state:'visible'});assert(await fp.locator('#pf180go').isVisible());await fp.locator('#pf187hide').click();await fp.waitFor({state:'hidden'});await filter.click();await fp.waitFor({state:'visible'});await fp.locator('#pf180close').click();await fp.waitFor({state:'detached'});
 console.log('PASS mobile EXCHANGE FLOW on/off, FILTER PRO open/hide/reopen/close inside V190 modal');
 await viewer.locator('[data-close]').click();await viewer.waitFor({state:'detached'});assert(await old.evaluate(e=>e.isConnected));assert.equal(await page.locator('#master07entry .mc36pane').count(),3);
 await page.evaluate(()=>window.canvas85Main('BTCUSDT','15m'));await viewer.waitFor({state:'visible'});await page.keyboard.press('Escape');await viewer.waitFor({state:'detached'});assert(await old.evaluate(e=>e.isConnected));
 console.log('PASS mobile V190 actual canvas, symbol/frame change, close and Escape keep original BOT07 chart nodes.');
}catch(e){console.error('Browser failure:',e.message,JSON.stringify(errors));try{console.error('Viewer diagnostics',await page.evaluate(()=>({body:document.body.className,html:document.documentElement.className,host:[...document.querySelectorAll('#r148IndependentChart,#r148IndependentChart .mc36,#r148IndependentChart canvas')].map(x=>({tag:x.tagName,id:x.id,open:x.open,display:getComputedStyle(x).display,visibility:getComputedStyle(x).visibility,rect:x.getBoundingClientRect().toJSON()})),panes:window.r148IndependentViewer?.panes().map(p=>({symbol:p.symbol.value,tf:p.tf.value,status:p.status.textContent,n:p.data.length}))}))) }catch{}throw e}finally{await browser.close();await new Promise(r=>server.close(r))}
