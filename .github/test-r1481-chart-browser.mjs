import assert from 'node:assert/strict';import fs from 'node:fs';import http from 'node:http';import {createRequire} from 'node:module';
const require=createRequire('/tmp/vr-pc-smoke/package.json'),{chromium}=require('playwright');
const html=fs.readFileSync('secure-r9/dist/index.html');const server=http.createServer((req,res)=>{const path=new URL(req.url,'http://localhost').pathname;if(path==='/'){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(html)}if(path==='/top10-v2.0.29-price-cursor.js'){res.setHeader('Content-Type','text/javascript');return res.end(fs.readFileSync('secure-r9/dist/top10-v2.0.29-price-cursor.js'))}if(['/session/status','/session/renew','/verify'].includes(path)){res.setHeader('Content-Type','application/json');return res.end('{"ok":true}')}res.statusCode=404;res.end('{}')});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;const browser=await chromium.launch({executablePath:process.env.PC_CHROME,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});const page=await browser.newPage({viewport:{width:430,height:932},isMobile:true,hasTouch:true});page.setDefaultTimeout(20000);const errors=[];page.on('pageerror',e=>{if(errors.length<30)errors.push(e.message)});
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
 await page.goto(base,{waitUntil:'domcontentloaded',timeout:45000});await page.waitForFunction(()=>typeof window.r148IndependentViewer?.open==='function'&&typeof window.bot07Charts==='function');
 await page.waitForFunction(()=>!!document.getElementById('bot07OpenDock'));
 await page.waitForFunction(()=>typeof window.vietAuxResultsR173?.snapshot==='function'&&document.querySelector('[data-results-r171="boll"]'));
 await page.waitForFunction(()=>document.querySelector('[data-main-locked1323] .vr1321config [data-main-r3-directions]')&&document.querySelector('[data-main-locked1323] [data-list01]'),null,{timeout:12000});
 await page.evaluate(()=>{
  const cell=id=>document.querySelector('#vr249controls [data-bot-r46="'+id+'"]');
  const keys=id=>Array.from(cell(id).querySelectorAll('.vr274groupGrid [data-key]'),b=>b.dataset.key).join(',');
  const active=id=>Array.from(cell(id).querySelectorAll('.vr274groupGrid [aria-pressed=true]'),b=>b.dataset.key).join(',');
  const main=cell('01'),cfg=main.querySelector('.vr1321config'),picker=cfg.querySelector('.vr274groupPicker');
  if(!keys('01')||keys('01')!==keys('02')||keys('01')!==keys('03'))throw Error('BOT01 group parity');
  const a=active('02'),b=active('03'),was=cfg.open,expanded=picker.open;
  cfg.open=true;picker.open=true;
  const btn=picker.querySelector('[data-key="btceth"]'),prev=btn.getAttribute('aria-pressed');
  if(!btn.getClientRects().length)throw Error('BOT01 group hidden');
  btn.click();
  if(btn.getAttribute('aria-pressed')===prev||a!==active('02')||b!==active('03'))throw Error('BOT01 group isolation');
  btn.click();picker.open=expanded;cfg.open=was;
 });
 console.log('PASS BOT01 visible group picker, parity and isolation');
 await page.waitForSelector('#viet06B .head06b button',{state:'attached'})
 await page.evaluate(()=>{
  const key='viet.1822.06b.v1',button=document.querySelector('#viet06B .head06b button')
  const original=window.fetch
  let signal
  window.fetch=(url,opts)=>{if(String(url).endsWith('/exchangeInfo')){
   signal=opts.signal
   return new Promise((resolve,reject)=>signal.addEventListener('abort',()=>reject(Error('stopped'))))
  }return original(url,opts)}
  try{
   button.click()
   const saved=localStorage.getItem(key)
   if(!signal||!JSON.parse(saved).on)throw Error('06B did not start')
   button.click()
   if(!signal.aborted||localStorage.getItem(key+'.run')||JSON.parse(localStorage.getItem(key)).on)throw Error('06B did not stop')
   localStorage.setItem(key,saved)
  }finally{window.fetch=original}
 })
 await page.reload({waitUntil:'domcontentloaded'})
 await page.waitForSelector('#viet06B button[aria-pressed=false]',{state:'attached'})
 await page.evaluate(()=>{
  const btn=document.querySelector('#viet06B .head06b button')
  btn.click()
  if(btn.getAttribute('aria-pressed')!=='true')throw Error('06B cannot restart')
  const frame=document.createElement('iframe')
  document.body.append(frame)
  frame.contentWindow.localStorage.removeItem('viet.1822.06b.v1.run')
  frame.remove()
 })
 await page.waitForFunction(()=>document.querySelector('#viet06B .status06b').textContent==='Đã tắt')
 console.log('06B stop, abort, stale reload and cross-tab stop PASS')
 await page.waitForSelector('#vietBot14',{state:'attached',timeout:7000})
 await page.evaluate(()=>{document.querySelector('#vietBot14').open=true;document.querySelector('#vietBot14 [data-start]').click()})
 await page.evaluate(()=>document.querySelector('#vietBot14 [data-hide14]').click())
 assert.equal(await page.evaluate(()=>document.getElementById('vietBot14').open),false)
 assert.equal(await page.locator('#vietBot14 [data-badge14]').textContent(),' · Đang quét')
 assert.equal(await page.locator('#vietBot14 [data-stop]').isDisabled(),false)
 await page.waitForFunction(()=>document.querySelector('#vietBot14 [data-msg]').textContent.includes('2/2 mã'),null,{timeout:16000})
 await page.waitForFunction(()=>document.querySelector('#vietBot14 [data-ws]').textContent.includes('131.234'),null,{timeout:7000})
 await page.evaluate(()=>document.querySelector('#vietBot14 [data-hide14]').click())
 assert.equal(await page.evaluate(()=>document.getElementById('vietBot14').open),true)
 assert.equal(await page.locator('#vietBot14 [data-tg29]').isChecked(),false)
 assert.equal(await page.locator('#vietBot14 [data-sos14]').isChecked(),false)
 assert.equal(await page.locator('#vietBot14 [data-test14btn]').count(),1)
 console.log('BOT14 hide while running and private controls PASS')
 assert.equal(await page.locator('#vietBot14 [data-ws] tbody tr').count(),9)
 assert.equal(await page.locator('#vietBot14 [data-board] tbody tr').count(),7)
 assert.equal(await page.locator("#vietBot14 .b14meter").count(),10)
 assert.equal(await page.locator("#vietBot14 [data-live]").isChecked(),false)
 // Simulate the five BTC selections, preserve an ETH-only pick and capture both private report batches.
 await page.evaluate(async()=>{
  const root=document.querySelector('#vietBot14'),ui=root.querySelector('#vietBot14Radar81').shadowRoot
  const el=s=>root.querySelector(s),q=s=>ui.querySelector(s)
  const pick=(frame,side)=>q('#watchRows').children[frame].children[side].click()
  const key=el('[data-key14]'),tg=el('[type=checkbox]'),v29=el('[data-tg29]')
  const saved=window.fetch,records=[]
  try{
   window.fetch=async(u,o)=>{
    if(!String(u).startsWith('/relay14/'))return saved(u,o)
    if(u==='/relay14/frames')records.push(...JSON.parse(o.body).records)
    return Response.json({ok:true})
   }
   q('#coins').children[1].click();pick(0,2)
   q('#coins').children[0].click()
   pick(3,1);pick(4,1);pick(4,2);pick(5,1);pick(5,2)
   q('#copyFrames29').click()
   const audit33=q('#audit33')
   if(!audit33||!audit33.querySelector('summary').textContent.includes('V33')||audit33.querySelectorAll('select').length!==2)throw Error('Missing V33 journal')
   if(el('[data-priority33]').checked||el('[data-sos33]').checked)throw Error('V33 opt-in')
   audit33.open=true
   audit33.querySelector('select').dispatchEvent(new Event('change'))
   if(!audit33.textContent.includes('TP1 trước SL'))throw Error('V33 stats')
   audit33.open=false
   console.log('PASS V33 journal and filters')
   const summary32=q('#ranking32 strong').textContent
   if(!summary32.includes('V35 · BTC')||!summary32.includes('M5/M15')||!summary32.includes('H1/H4')||!summary32.includes('D1'))throw Error('Missing V35 horizons')
   if(!Array.from(ui.querySelectorAll('button')).some(b=>b.textContent.includes('Vẽ V35 · H1 · LONG')))throw Error('Missing V35 H1 LONG chart control')
   const toggle=q('#toggleFrames29'),panel=q('#watchRows')
   toggle.click()
   if(!panel.hidden||panel.getClientRects().length||toggle.getAttribute('aria-expanded')!=='false'||el('[data-stop]').disabled)throw Error('B14 hide frames')
   if(!q('#coverage29').textContent.includes('BTC 5 · ETH 6 · XAU 5'))throw Error('Selection copy '+q('#coverage29').textContent)
   key.value='a'.repeat(64);key.dispatchEvent(new Event('input'));tg.click();v29.click()
   await el('[data-report14]').onclick()
   toggle.click()
   if(panel.hidden||!panel.getClientRects().length||panel.children[3].children[1].getAttribute('aria-pressed')!=='true')throw Error('B14 restore selections')
   if(records.length!==16)throw Error('Report count '+records.length)
   for(const coin of ['BTC','ETH','XAU'])for(const [tf,side] of [['M15','LONG'],['H1','LONG'],['H1','SHORT'],['H4','LONG'],['H4','SHORT']]){
    if(!records.some(r=>r[0]===coin&&r[1]===tf&&r[2]===side))throw Error('Missing '+coin+tf+side)
   }
  }finally{
   tg.checked=v29.checked=false;key.value='';key.dispatchEvent(new Event('input'));window.fetch=saved
  }
 })
 console.log('PASS BOT14 collapse, restore, BTC ETH XAU 16 selections across two mock Telegram batches')
 await page.evaluate(()=>{document.querySelector('#vietBot14 [data-stop]').click();document.querySelector('#vietBot14').open=false})
 assert.equal(await page.locator('#vietBot14 [data-v3]').count(),2)
 assert.equal(await page.locator('#vietBot14 [data-control]').count(),1)
 assert.equal(await page.locator('#vietBot14 [data-v4] [data-lane]').count(),4)
 assert.equal(await page.locator('#vietBot14 [data-flow]').count(),1)
 // Mock only the private B14 endpoint; never contact Telegram in CI.
 await page.evaluate(async()=>{
  const root=document.getElementById('vietBot14'),el=s=>root.querySelector(s),key=el('[data-key14]'),status=el('[data-status14]')
  const original=window.fetch,paths=[];let saved=false
  try{
   window.fetch=async(u,o)=>{
    if(!String(u).startsWith('/relay14/'))return original(u,o)
    paths.push(u)
    if(u==='/relay14/remember'){saved=o.headers['X-Relay-Key']==='a'.repeat(64);return Response.json({ok:true})}
    if(u==='/relay14/memory')return Response.json({ok:true,remembered:saved})
    if(u==='/relay14/forget'){saved=false;return Response.json({ok:true})}
    if(saved&&(o.headers['X-B14-Remembered']!=='1'||o.headers['X-Relay-Key']))throw Error('Incorrect saved relay request')
    if(u==='/relay14/status'&&o.headers['X-B14-Verify']==='1')return Response.json({ok:true,verified:true})
    if(u==='/relay14/test')return Response.json({ok:true,message_id:52})
    throw Error('Unexpected test path')
   }
   key.value='a'.repeat(64);key.dispatchEvent(new Event('input'))
   await el('[data-status14btn]').onclick()
   if(!status.textContent.includes('Chat ID'))throw Error('B14 verify status')
   await el('[data-test14btn]').onclick()
   if(!status.textContent.includes('#52')||paths.length!==2)throw Error('B14 test while stopped')
   await el('[data-remember14]').onclick()
   if(!saved||key.value||!key.placeholder.includes('Đã ghi nhớ'))throw Error('B14 remember')
   await el('[data-status14btn]').onclick()
   if(!status.textContent.includes('Chat ID'))throw Error('B14 remembered verify')
   await el('[data-forget14]').onclick()
   if(saved||key.value||!el('[data-memory14]').textContent.includes('Đã quên'))throw Error('B14 forget')
  }finally{window.fetch=original;key.value='';key.dispatchEvent(new Event('input'))}
 })
 console.log('PASS BOT14 verify, manual test, remember and forget while stopped')
 {
  const memoryPage=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  let remembered=false,restores=0
  await memoryPage.routeWebSocket('**/*',()=>{})
  await memoryPage.route('**/*',async r=>{
   const req=r.request(),url=new URL(req.url()),h=req.headers()
   if(url.origin!==base)return r.abort()
   if(!url.pathname.startsWith('/relay14/'))return r.continue()
   if(url.pathname==='/relay14/remember'){
    remembered=h['x-relay-key']==='a'.repeat(64)&&h['x-b14-backup']==='1'
    return r.fulfill({json:{ok:remembered,backup:'synthetic-restore-grant'}})
   }
   if(url.pathname==='/relay14/forget')remembered=false
   const restored=h['x-b14-restore']==='synthetic-restore-grant'
   if(restored){remembered=true;restores++}
   return r.fulfill({json:{ok:true,remembered,restored}})
  })
  const loadMemory=async()=>{
   await memoryPage.goto(base,{waitUntil:'domcontentloaded'})
   await memoryPage.waitForFunction(()=>document.querySelector('[data-checkmemory14]')?.disabled===false)
  }
  await loadMemory()
  await memoryPage.evaluate(async()=>{
   const k=document.querySelector('[data-key14]');k.value='a'.repeat(64);k.dispatchEvent(new Event('input'))
   await document.querySelector('[data-remember14]').onclick()
  })
  assert.ok(remembered)
  remembered=false
  await loadMemory()
  assert.equal(restores,1)
  assert.ok(await memoryPage.evaluate(()=>{
   const tg=document.querySelector('#vietBot14 [type=checkbox]');tg.click()
   return tg.checked&&!document.querySelector('[data-key14]').value&&document.querySelector('[data-memory14]').textContent.includes('Đã ghi nhớ')
  }))
  const flags36=['tg29','sos14','priority33','sos33','rr34','live']
  await memoryPage.evaluate(async flags=>{
   for(const flag of flags)document.querySelector('#vietBot14 [data-'+flag+']').click()
   await document.querySelector('#vietBot14 [data-test14btn]').onclick()
  },flags36)
  await loadMemory()
  assert.ok(await memoryPage.evaluate(flags=>{
   const el=s=>document.querySelector('#vietBot14 '+s)
   return el('[type=checkbox]').checked&&flags.every(f=>el('[data-'+f+']').checked)&&
    el('[data-stop]').disabled&&el('[data-state36]').textContent.includes('Chờ bật quét')&&
    el('[data-last36]').textContent.includes('Thử')&&!localStorage.getItem('viet14.telegram36').includes('a'.repeat(64))
  },flags36))
  await memoryPage.evaluate(()=>document.querySelector('#vietBot14 [type=checkbox]').click())
  await loadMemory()
  assert.equal(await memoryPage.locator('#vietBot14 label').filter({hasText:'Telegram riêng B14'}).locator('input[type=checkbox]').isChecked(),false)
  await memoryPage.evaluate(()=>document.querySelector('#vietBot14 [type=checkbox]').click())
  await memoryPage.evaluate(()=>document.querySelector('[data-forget14]').onclick())
  await loadMemory()
  assert.equal(restores,1);assert.equal(remembered,false)
  assert.equal(await memoryPage.locator('#vietBot14 label').filter({hasText:'Telegram riêng B14'}).locator('input[type=checkbox]').isChecked(),false)
  await memoryPage.evaluate(()=>localStorage.setItem('viet14.telegram36',JSON.stringify({master:true,frames:true})))
  await loadMemory()
  assert.equal(await memoryPage.locator('#vietBot14 label').filter({hasText:'Telegram riêng B14'}).locator('input[type=checkbox]').isChecked(),false)
  console.log('PASS V36 mobile Telegram preferences, manual opt-out, stopped state, last test, forgotten and missing key')
  await memoryPage.close()
  console.log('PASS BOT14 V31 mobile reload, IndexedDB recovery after simulated cookie loss, forget and reload')
 }
 console.log('BOT14 browser PASS V6 + V5 WS + V4 + V3 + V2')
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
 // Both paper engines remain available with no visible trading surfaces.
 const checkTradeHidden=async()=>{
  await page.waitForFunction(()=>window.autoTradeR1?.fleet&&document.getElementById('paperFleet182'));
  for(const sel of ['#autoTradeR1','#autoTradeLaunchR11','#fleetPower182','#paperFleet182','#autoTradePanelR182','[data-trade-toggle-r182]','[data-trade-summary-r182]']){
   const el=page.locator(sel);assert.equal(await el.count(),1,sel);assert.equal(await el.isVisible(),false,sel);
  }
  assert.equal(await page.locator('.trade06').isVisible(),false);
  return page.evaluate(()=>[window.autoTradeR1.enabled(),window.autoTradeR1.fleet.enabled(),typeof window.autoTradeR1.fleet.take]);
 };
 const beforeTrade=await checkTradeHidden();assert.equal(beforeTrade[2],'function');
 await page.waitForTimeout(1600);assert.deepEqual(await checkTradeHidden(),beforeTrade);
 await page.evaluate(()=>localStorage.setItem('vietTradePanelOpenR182','1'));
 await page.reload({waitUntil:'domcontentloaded'});assert.deepEqual(await checkTradeHidden(),beforeTrade);
 assert.equal(await page.evaluate(()=>localStorage.getItem('vietTradePanelOpenR182')),'1');
 console.log('PASS hidden trade launcher, panel, private wallets and reload with paper engines preserved');
 await page.evaluate(()=>document.getElementById('bot07OpenDock').click());
 await page.waitForFunction(()=>document.querySelectorAll('#master07entry .mc36pane').length===3);
 const old=await page.locator('#master07entry .mc36pane').first().elementHandle();const initial=await page.locator('#master07entry .mc36bar input[aria-label="Mã hợp đồng"]').evaluateAll(e=>e.map(x=>x.value));
 await page.locator('#vr200symbol').fill('SOLUSDT');await page.locator('#r148ChartOpen').click();
 const viewer=page.locator('#r148IndependentChart[open]');await viewer.waitFor({state:'visible'});await viewer.locator('canvas').first().waitFor({state:'visible'});
 await page.waitForFunction(()=>window.r148IndependentViewer.panes()[0]?.geom42?.a?.length>0);
 await page.evaluate(()=>{
  const p=window.r148IndependentViewer.panes()[0]
  const button=p.canvas.closest('.mc36pane').querySelector('[data-flag110="STC"]')
  if(!button)throw Error('V190 STC switch missing')
  const ctx=p.canvas.getContext('2d'),orig=ctx.fillText
  let painted=false
  ctx.fillText=function(label,...args){if(String(label).startsWith('STC 23/50/10'))painted=true;return orig.call(this,label,...args)}
  try{
   if(p.flags.STC)button.click()
   button.click()
   if(!p.flags.STC||!painted)throw Error('STC panel missing on canvas')
   button.click()
   if(p.flags.STC)throw Error('STC did not turn off')
  }finally{ctx.fillText=orig}
 })
 console.log('PASS V190 mobile STC on, canvas render and off')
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
 await page.waitForSelector('#turnAudit23',{state:'attached',timeout:7000})
 await import('../secure-r9/test-flow-audit.mjs');
 await page.waitForSelector('#vietFlowAudit',{state:'attached',timeout:7000})
 await import('../secure-r9/test-bot13.mjs');
 await page.waitForSelector('#vietBot13',{state:'attached',timeout:7000});
 await (async()=>{
const page=await browser.newPage({viewport:{width:360,height:760}})
const js=fs.readFileSync('secure-r9/dist/index.html','utf8').split('<script id="bot13">')[1].split('</script>')[0]
let n=0
page.on('pageerror',console.error)
await page.route('**/*',r=>{
 const u=new URL(r.request().url())
 if(u.host==='test.local')return r.fulfill({contentType:'text/html; charset=utf-8',body:'<meta charset=utf-8><div id="vietBot10R148"></div><script>'+js+'</script>'})
 n++
 const end=+u.searchParams.get('endTime')+1
 const json=u.pathname.includes('klines')?Array.from({length:1000},(_,i)=>{
 const t=end-(1000-i)*300000
 return [t,100,105,95,100+Math.sin(t/300000),50,t+299999,0,0,20]
 }):{asks:[[100.01,250]],bids:[[100,250]],E:Date.now(),lastFundingRate:.0001,openInterest:100,time:Date.now()}
 return r.fulfill({json,headers:{'Access-Control-Allow-Origin':'*'}})
})
await page.goto('https://test.local/')
await page.click('#vietBot13 > summary')
assert.equal(n,0)
await page.click('button:text-is("Kiểm tra lịch sử")')
await page.waitForSelector('text=Hoàn tất kiểm tra lịch sử',{timeout:6000})
await page.waitForSelector('[data-compare] table',{timeout:6000})
await page.waitForSelector('[data-v4back] table',{timeout:6000})
await page.click('button:text-is("Theo dõi")')
await page.waitForSelector('output:has-text("Đang theo dõi")',{timeout:6000})
assert.equal(await page.evaluate(()=>JSON.parse(localStorage['viet13.paper.v2']).log.length),8)
assert.equal(await page.evaluate(()=>JSON.parse(localStorage['viet13.paper.v3']).cash),1400)
assert.equal(await page.evaluate(()=>Object.keys(JSON.parse(localStorage['viet13.paper.v4']).books).length),7)
assert(await page.evaluate(()=>document.documentElement.scrollWidth<=360))
await page.click('button:text-is("Dừng")')
const {flowPanel,flowEngine}=await import('../secure-r9/flow-audit.mjs')
await page.evaluate(()=>{
 const host=document.createElement('div');host.id='vr249controls';host.innerHTML='<div class="vr249grid"></div>';document.body.append(host)
})
await page.evaluate(()=>{
 const t=Date.now()-45000
 const row=x=>[x,98,101,90,100,1,x+59999,100,1,1,20]
 const item={selected252:true,closed252:Array.from({length:20},(_,i)=>row(t+(i-20)*60000))}
 window.mockFeed={active:()=>true,items:()=>[['BTCUSDT 1m',item]],get:()=>item,snap:()=>({at:Date.now(),bar:row(t)}),quote:()=>null,flow:()=>({})}
})
await page.addScriptTag({content:'window.testFlow=('+flowPanel.toString()+')('+flowEngine.toString()+',window.mockFeed)'})
await page.click('#vietFlowAudit > summary')
await page.waitForSelector('#vietFlowAudit [data-focus]:has-text("Rút chân CÓ")',{timeout:5000})
await page.evaluate(()=>window.testFlow('dual-h3-v3:macd:BTCUSDT:1m:1:123'))
assert.equal(await page.evaluate(()=>JSON.parse(localStorage['viet.flow.audit.v1'])[0].delta),-60)
assert(await page.evaluate(()=>document.documentElement.scrollWidth<=360))
const {turnAudit}=await import('../secure-r9/turn-audit.mjs')
await page.addScriptTag({content:'window.testTurns=('+turnAudit.toString()+')()'})
await page.evaluate(()=>{
 window.testTurns('macd','BTCUSDT 15m','DIF chưa quay đầu',1,.62,null)
 window.testTurns('ema','ETHUSDT 1h','EMA9 chưa quay đầu',-1,1.1,.45)
})
await page.click('#turnAudit23 > summary')
await page.fill('#turnAudit23 input[type=search]','BTC')
await page.fill('#turnAudit23 input[aria-label="Khung kiểm tra"]','M15')
const reasons=await page.locator('#turnAudit23 [data-latest]').innerText()
assert(reasons.includes('DIF chưa quay đầu')&&!reasons.includes('ETHUSDT'))
assert(await page.evaluate(()=>document.documentElement.scrollWidth<=360))
console.log('Mobile turn audit PASS')
console.log('Mobile flow audit PASS',n)
console.log('Mobile mock PASS',n)
await page.close()
})();
}catch(e){console.error('Browser failure:',e.message,JSON.stringify(errors));try{console.error('Viewer diagnostics',await page.evaluate(()=>({body:document.body.className,html:document.documentElement.className,host:[...document.querySelectorAll('#r148IndependentChart,#r148IndependentChart .mc36,#r148IndependentChart canvas')].map(x=>({tag:x.tagName,id:x.id,open:x.open,display:getComputedStyle(x).display,visibility:getComputedStyle(x).visibility,rect:x.getBoundingClientRect().toJSON()})),panes:window.r148IndependentViewer?.panes().map(p=>({symbol:p.symbol.value,tf:p.tf.value,status:p.status.textContent,n:p.data.length}))}))) }catch{}throw e}finally{await browser.close();await new Promise(r=>server.close(r))}
