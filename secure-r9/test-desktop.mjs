import assert from 'node:assert/strict';import fs from 'node:fs';import http from 'node:http';import {createRequire} from 'node:module';
const require=createRequire('/tmp/vr-pc-smoke/package.json'),{chromium}=require('playwright');
const html=fs.readFileSync('secure-r9/dist/index.html');const server=http.createServer((req,res)=>{const path=new URL(req.url,'http://localhost').pathname;if(path==='/'){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(html)}if(path==='/top10-v2.0.29-price-cursor.js'){res.setHeader('Content-Type','text/javascript');return res.end(fs.readFileSync('secure-r9/dist/top10-v2.0.29-price-cursor.js'))}if(['/session/status','/session/renew','/verify'].includes(path)){res.setHeader('Content-Type','application/json');return res.end('{"ok":true}')}res.statusCode=404;res.end('{}')});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;const browser=await chromium.launch({executablePath:process.env.PC_CHROME,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});const page=await browser.newPage({viewport:{width:1440,height:900},isMobile:false,hasTouch:false});page.setDefaultTimeout(20000);const errors=[];page.on('pageerror',e=>{if(errors.length<30)errors.push(e.message)});
await page.routeWebSocket('**/*',ws=>{
 if(!ws.url().includes('btcusdt@aggTrade/btcusdt@kline_15m'))return
 let a=0
 const timer=setInterval(()=>{
  const T=Date.now(),t=Math.floor(T/900000)*900000
  ws.send(JSON.stringify({data:{s:'BTCUSDT',e:'aggTrade',T,a:a++,m:false,p:'131.234',q:'3'}}))
  ws.send(JSON.stringify({data:{s:'BTCUSDT',e:'kline',E:T,k:{t,T:t+899999,i:'15m',h:'135',l:'125',o:'130',c:'131.234',q:'7000',x:false}}}))
 },250)
 ws.onClose(()=>clearInterval(timer))
});
await page.route('**/*',route=>{const u=new URL(route.request().url());if(u.origin===base)return route.continue();if(u.hostname==='fapi.binance.com'&&u.pathname==='/fapi/v1/exchangeInfo')return route.fulfill({json:{symbols:['BTCUSDT','ETHUSDT','XAUUSDT','SOLUSDT'].map(symbol=>({symbol,status:'TRADING',quoteAsset:'USDT',contractType:'PERPETUAL'}))}});if(u.hostname==='fapi.binance.com'&&u.pathname==='/fapi/v1/klines'){const tf=u.searchParams.get('interval')||'15m',n=Number(tf.slice(0,-1)),span=n*({m:60000,h:3600000,d:86400000,w:604800000,M:2592000000}[tf.slice(-1)]||60000),now=Math.floor(Date.now()/span)*span;return route.fulfill({json:Array.from({length:300},(_,i)=>{const t=now-(299-i)*span,o=100+i*.1+Math.sin(i/3),c=o+.1*Math.sin(i);return [t,String(o),String(Math.max(o,c)+.3),String(Math.min(o,c)-.3),String(c),'100',t+span-1,'10000',100,'55','5500','0']})})}return route.abort()});
try{
 await page.goto(base,{waitUntil:'domcontentloaded'})
 await page.waitForSelector('#vietBot14',{state:'attached'})
 await page.waitForTimeout(2000)
 const measure=()=>page.evaluate(()=>{
  const pos=e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height,e.scrollWidth-e.clientWidth].map(Math.round)}
  const q=s=>document.querySelector(s)
  return {size:innerWidth,scroll:document.documentElement.scrollWidth,header:pos(q('#pcDesk')),main:pos(q('#radarStandalone20')),chart:pos(q('#r148IndependentChart')),canvas:pos(window.r148IndependentViewer.panes()[0].canvas),bots:[...document.querySelectorAll('[data-bot-r46]')].map(pos),info:[...q('#vr1').children].filter(x=>x.offsetHeight).slice(0,12).map(x=>[x.id,...pos(x)])}
 })
 await page.waitForFunction(()=>window.r148IndependentViewer?.panes()[0]?.geom42?.a?.length)
 for(const width of [1440,1280,1920]){
  await page.setViewportSize({width,height:width===1280?720:960});await page.waitForTimeout(500)
  const m=await measure()
  console.log('PC chart',JSON.stringify({...m,info:undefined}))
  assert.ok(m.header[2]>1000&&m.main[0]<12&&m.main[2]+m.main[0]<=m.chart[0]&&m.canvas[2]>375&&m.canvas[3]>210)
  assert.ok(m.bots.every(b=>b[0]+b[2]<=m.chart[0]))
 }
 await page.waitForSelector('.pcPick:visible')
 assert.ok((await measure()).chart[2]>1380)
 const moves=await page.evaluate(async()=>{
  const panel=document.getElementById('vr1')
  let n=0
  const obs=new MutationObserver(rows=>{for(const r of rows)if([...r.removedNodes].includes(panel))n++})
  obs.observe(document.body,{subtree:true,childList:true})
  await new Promise(resolve=>setTimeout(resolve,650))
  obs.disconnect()
  return n
 })
 assert.equal(moves,0,'Bot panel was moved while controls were active')
 await page.click('[data-go="01"]')
 await page.locator('[data-bot-r46="01"] .vr274run').click({delay:160})
 await page.waitForSelector('[data-bot-r46="01"] .vr1321config[open]')
 await page.locator('[data-bot-r46="01"] .vr1321config>summary').click()
 console.log('PASS PC stable bot controls across frames')
 const runs=await page.evaluate(()=>[...document.querySelectorAll('.vr267botCell .vr274run')].map(run=>{
   const cell=run.closest('.vr267botCell'),pick=cell.querySelector('.pcPick')
   const layout=cell.querySelector('.vr1321config').getBoundingClientRect().top>=run.getBoundingClientRect().bottom-1
   if(!pick.hidden)pick.click()
   const ready=run.dataset.ready
   run.click()
   const on=run.dataset.running
   if(on==='true')run.click()
   return [layout,ready,on,run.dataset.running]
 }))
 console.log('PC start/stop',runs)
 assert.deepEqual(runs,Array(6).fill([true,'true','true','false']))
 await page.click('#pcDesk [data-go="14"]')
 await page.waitForTimeout(300)
 await page.click('#vietBot14 [data-run14]')
 await page.waitForFunction(()=>document.querySelector('[data-run14]').textContent==='Dừng')
 await page.click('#vietBot14 [data-run14]')
 console.log('PASS PC 01–06 and 14 start and stop')
 console.log('PC 14',await page.locator('#vietBot14').boundingBox())
 await page.click('#pcDesk [data-expand]')
 await page.waitForTimeout(200)
 assert.ok((await measure()).chart[2]>1850)
 await page.click('#pcDesk [data-grid]')
 await page.waitForTimeout(300)
 console.log('PC grid',await page.evaluate(()=>JSON.stringify([...document.querySelectorAll('[data-bot-r46]')].map(e=>[e.offsetLeft,e.offsetWidth,e.scrollWidth]))))
 await page.click('#pcDesk .pcQuick button:nth-child(2)')
 await page.waitForFunction(()=>window.r148IndependentViewer.panes()[0]?.active43==='ETHUSDT')
 await page.click('#pcDesk [data-lockpc]')
 await page.waitForSelector('#vrGlobalLockDialogR6[open]')
 assert.equal(await page.locator('#pcDesk').isVisible(),false)
 console.log('PASS PC lock, quick switch, bot navigation',errors.slice(0,3))
}finally{await browser.close();server.close()}
