import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import {createRequire} from 'node:module';
const require=createRequire('/tmp/vr-pc-smoke/package.json');
const {chromium}=require('playwright');
const html=fs.readFileSync('secure-r9/dist/pc.html');
const server=http.createServer((req,res)=>{
 const path=new URL(req.url,'http://localhost').pathname;
 if(path==='/pc'){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(html)}
 if(path==='/top10-v2.0.29-price-cursor.js'){res.setHeader('Content-Type','text/javascript');return res.end(fs.readFileSync('secure-r9/dist/top10-v2.0.29-price-cursor.js'))}
 if(path==='/verify'||path==='/session/status'||path==='/session/renew'){res.setHeader('Content-Type','application/json');return res.end('{"ok":true}')}
 res.statusCode=404;res.end('{}');
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({executablePath:process.env.PC_CHROME,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const page=await browser.newPage({viewport:{width:1920,height:948}});
page.setDefaultTimeout(12000);
const errors=[];
page.on('pageerror',e=>{if(errors.length<30)errors.push(String(e.message));});
// Local candle fixture only. No market sockets, alerts or trade requests.
const rows=Array.from({length:500},(_,i)=>{
 const price=k=>48980-k*3+137*Math.sin(k/3)+150*Math.sin(k/5.5)+61*Math.sin(k*6.77)+60*Math.cos(k*2.8);
 const t=Math.floor(Date.now()/900000)*900000-(499-i)*900000;
 const o=price(i-1),c=price(i),v=Math.round(270+75*Math.sin(i)+50*Math.cos(i*1.3)+120*Math.sin(i*0.7));
 const b=v*(0.48+0.23*Math.sin(i*.7));
 return [t,String(o),String(Math.max(o,c)+52+22*Math.sin(i)),String(Math.min(o,c)-63-34*Math.cos(i)),String(c),String(v),t+899999,String(c*v),1248,String(b),String(c*b),'0'];
});
await page.routeWebSocket('**/*',()=>{});
await page.route('**/*',route=>{
 const url=new URL(route.request().url());
 if(url.origin===base)return route.continue();
 if(url.hostname==='fapi.binance.com'&&url.pathname==='/fapi/v1/klines')return route.fulfill({json:rows});
 if(url.hostname==='fapi.binance.com'&&url.pathname==='/fapi/v1/exchangeInfo')return route.fulfill({json:{symbols:['BTCUSDT','ETHUSDT','XAUUSDT','SOLUSDT'].map(symbol=>({symbol,status:'TRADING',quoteAsset:'USDT',contractType:'PERPETUAL'}))}});
 return route.abort();
});

try{
 await page.goto(base+'/pc',{waitUntil:'domcontentloaded',timeout:45000});
 await page.locator('#vrPcToolbarR112').waitFor({state:'visible'});
 const heading=page.locator('#vrPcToolbarR112 > h1');
 assert(await heading.isVisible());
 assert.equal(await heading.textContent(),'VIET MONITOR PRO');
 assert.equal(await heading.evaluate(h=>getComputedStyle(h,'::after').content),'none');
 assert.equal(await page.title(),'VIET MONITOR PRO · PC R149 · V190');
 const chart=page.locator('#vrPcV190');await chart.waitFor({state:'visible'});const canvas=chart.locator('.mc36pane[data-pc-pane-hidden="0"] canvas').first();await canvas.waitFor({state:'visible'});
 const nav=page.locator('#vrPcBotNavR14'),root=page.locator('#vr1'),left=page.locator('#vrPcLeftR18');assert.equal(await nav.locator('[data-pc-bot]').count(),10);
 const geo=async()=>{const c=await chart.boundingBox(),l=await left.boundingBox(),v=await canvas.boundingBox();assert(c&&c.width>600&&c.height>350);assert(v&&v.height>250);if(l)assert(l.x+l.width<=c.x+2);return c};
 const baseChart=await geo();
 const single=async()=>{
  await geo();
  const v=await canvas.boundingBox(),size=page.viewportSize();
  assert(v.y>=0&&v.y<220&&v.y+v.height<=size.height+1&&v.height>=size.height*.58,JSON.stringify(v));
  assert(v.x+v.width<=size.width+1);
  assert.equal(await page.locator('#vr1>#autoTradeR1,#vr1>#main07R1Results,#vr1>#bot07Outside18').count(),0);
  assert.equal(await chart.locator('.b07read,#vr249controls,#autoTradeR1').count(),0);
 };
 await page.waitForFunction(()=>window.panes176?.()[0]?.geom42?.a?.length>0);
 const flow=chart.locator('.of200side').first(),toggle=chart.locator('[data-of196]').first();
 await flow.waitFor({state:'visible'});
 const withFlow=await canvas.boundingBox(),book=await flow.boundingBox();
 assert(withFlow.x+withFlow.width<=book.x+2);
 assert(Math.abs(withFlow.height-book.height)<3);
 await toggle.click();await flow.waitFor({state:'hidden'});
 assert((await canvas.boundingBox()).width>=withFlow.width+book.width-2);
 await toggle.click();await flow.waitFor({state:'visible'});
 await chart.locator('[data-pc-fx]').click();await chart.locator('.fx71').waitFor({state:'visible'});
 await chart.locator('[data-pc-fx]').click();await chart.locator('.fx71').waitFor({state:'hidden'});
 const original=await canvas.elementHandle();
 await single();
 for(const id of ['01','02','03','04','05','06','07','08','09','10']){await nav.locator('[data-pc-bot="'+id+'"]').click();assert.equal(await nav.locator('[data-pc-bot="'+id+'"]').getAttribute('aria-expanded'),'true');if(id==='08')await page.locator('#autoTradeR1').waitFor({state:'visible'});else if(id==='09')await page.locator('#vrBot09TradFi52').waitFor({state:'visible'});else if(id==='10')await page.locator('#vietBot10R148').waitFor({state:'visible'});else {await page.locator('#vr249controls').waitFor({state:'visible'});assert.equal(await page.locator('#vr249controls [data-pc-card-visible="1"]').count(),1);
   const visible=page.locator('#vr249controls [data-pc-card-visible="1"]');
   assert.equal(await visible.getAttribute('data-bot-r46'),id);
   assert(await visible.isVisible());
   assert.equal(await page.locator('#vr249controls [data-pc-card-visible="0"]:visible').count(),0);
   if(id==='03'){
    await page.waitForTimeout(1400);
    assert.equal(await page.locator('#main07R1Results:visible,#autoTradeR1:visible').count(),0);
   }
   if(id==='07'){
    await page.locator('[data-pc-tab="analysis"]').click();
    await page.locator('#vrPcDrawerR18 #master07entry:not([hidden]):not(.b07hidden19)').waitFor({state:'visible'});
    assert.equal(await page.locator('#master07entry .mc36pane').count(),3);
    await page.locator('[data-pc-tab="config"]').click();
   }
  }
  await single();assert(await original.evaluate(e=>e.isConnected));
 }
 await page.locator('[data-pc-bot="08"]').click();const frame=page.locator('#autoTradeR1 [data-trade-frame="1m"]');const old=await frame.getAttribute('aria-pressed');await frame.click();assert.notEqual(await frame.getAttribute('aria-pressed'),old);await frame.click();
 for(const id of ['01','07','02']){await nav.locator('[data-pc-bot="'+id+'"]').click();await page.locator('[data-pc-tab="results"]').click();const target=id==='01'?'#main07R1Results':id==='07'?'#bot07Outside18':'#vr32results';await page.locator(target).waitFor({state:'visible'});await geo()}
 await page.locator('[data-pc-tab="settings"]').click();await page.locator('#vrPcSettingsR17').waitFor({state:'visible'});assert((await page.locator('#vrPcSettingsR17>[data-pc-advanced]').count())>0);await geo();
 await page.locator('[data-pc-action="focus"]').click();assert.equal(await root.getAttribute('data-pc-left'),'0');assert((await geo()).width>baseChart.width+100);await page.locator('[data-pc-action="left"]').click();
 for(const s of ['ETH','XAU','BTC']){await page.locator('[data-pc-chart-symbol="'+s+'"]').click();assert.equal(await page.locator('[data-pc-chart-symbol="'+s+'"]').getAttribute('aria-pressed'),'true');assert.equal(await chart.locator('.mc36pane[data-pc-pane-hidden="0"]').count(),1);await geo()}
 await page.locator('#vrGlobalLockBarR6 [data-lock]').click();const dialog=page.locator('#vrGlobalLockDialogR6');await dialog.waitFor({state:'visible'});await dialog.locator('input').fill('synthetic-test-only');await dialog.locator('button[type=submit]').click();await dialog.waitFor({state:'hidden'});await geo();
 const viewerInput=chart.locator('.mc36bar input').first();
 await viewerInput.fill('SOL');await viewerInput.press('Enter');
 await page.waitForFunction(()=>window.panes176()[0]?.active43==='SOLUSDT');
 assert.deepEqual(await page.locator('#master07entry .mc36bar input[aria-label="Mã hợp đồng"]').evaluateAll(els=>els.map(el=>el.value)),['BTCUSDT','ETHUSDT','XAUUSDT']);
 await page.locator('[data-pc-action="fit"]').click();
 for(const [mode,count] of [['2',2],['4',4],['3',2],['1',1]]){
  await chart.locator('[data-mode="'+mode+'"]').click();
  await page.waitForFunction(n=>window.panes176().length===n&&window.panes176().every(p=>p.geom42?.a?.length&&p.canvas.clientHeight>150),count);
  assert.equal(await chart.locator('.mc36pane:visible').count(),count);
 }
 for(const [width,height] of [[1366,680],[1536,800],[1920,1080]]){
  await page.setViewportSize({width,height});
  await page.locator('[data-pc-bot="03"]').click();
  await single();
  await page.locator('[data-pc-bot="03"]').click();
  await single();
 }
 assert.equal(await page.title(),'VIET MONITOR PRO · PC R149 · V190');
 assert.deepEqual(errors,[]);
 console.log('PASS PC R1.9: 10 bot controls, chart and Flow bounds, real canvas drawing, original independent Bot 07, FX, lock, layout switch and viewport changes.');
}catch(e){
 console.error('PC browser smoke failure',e.message,JSON.stringify(errors));
 try{console.error('DOM diagnostics',await page.evaluate(()=>({bodyClass:document.body.className,ancestors:[...document.querySelectorAll('#vr1,#vrPcToolbarR112,#radarStandalone20,#vrPcV190,#vrPcV190 canvas')].map(x=>({id:x.id,rect:x.getBoundingClientRect().toJSON(),display:getComputedStyle(x).display,visible:getComputedStyle(x).visibility,attrs:[...x.attributes].map(a=>[a.name,a.value])})),modal:[...document.querySelectorAll('dialog[open]')].map(x=>({id:x.id,display:getComputedStyle(x).display})),root:document.getElementById('vr1')?.dataset.pcView,hit:document.elementFromPoint(150,110)?.outerHTML.slice(0,300)})))}catch{}
 throw e;
}finally{await browser.close();await new Promise(resolve=>server.close(resolve))}
