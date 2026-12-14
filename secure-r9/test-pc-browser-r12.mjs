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
const page=await browser.newPage({viewport:{width:1920,height:1080}});
page.setDefaultTimeout(12000);
const errors=[];
page.on('pageerror',e=>{if(errors.length<30)errors.push(String(e.message));});
await page.route('**/*',route=>route.request().url().startsWith(base+'/')?route.continue():route.abort());
try{
 await page.goto(base+'/pc',{waitUntil:'domcontentloaded',timeout:45000});
 await page.locator('#vrPcToolbarR112').waitFor({state:'visible'});
 await page.locator('#vr249controls').waitFor({state:'visible'});
 const chart=page.locator('#master07entry:not([hidden]):not(.b07hidden19)');await chart.waitFor({state:'visible'});await chart.locator('canvas').first().waitFor({state:'visible'});
 await page.waitForTimeout(800);
 const root=page.locator('#vr1'),nav=page.locator('#vrPcBotNavR14');
 const click=async id=>{await page.locator('#vrPcToolbarR112 [data-pc-action="'+id+'"]').click();console.log('real click:',id)};
 const geometry=async()=>{const c=await chart.boundingBox(),l=await page.locator('#vr249controls').boundingBox();assert(c&&c.width>600&&c.height>300);if(l)assert(l.x+l.width<=c.x+2);return c};
 const baseChart=await geometry();
 assert.equal(await nav.locator('[data-pc-bot]').count(),9);
 for(const id of ['01','02','03','04','05','06','07','08','09']){
  const button=nav.locator('[data-pc-bot="'+id+'"]');await button.click();assert.equal(await button.getAttribute('aria-expanded'),'true');
  assert.equal(await page.locator('#vr249controls').getAttribute('data-pc-selected-bot'),id);
  if(id==='08'){await page.locator('#autoTradeR1').waitFor({state:'visible'});assert.equal(await page.locator('#vrPcTradeControlR14').isVisible(),true)}
  else if(id==='09'){await page.locator('#vrPcSettingsR17').waitFor({state:'visible'});assert((await page.locator('#vrPcSettingsR17>[data-pc-advanced]').count())>0)}
  else assert.equal(await page.locator('#vr249controls [data-pc-card-visible="1"]').count(),1);
  await geometry();assert.equal(await chart.isVisible(),true);
 }
 for(const view of ['main','aux','results07']){await click(view);assert.equal(await root.getAttribute('data-pc-view'),view);await geometry()}
 await click('chart');await click('focus');assert.equal(await root.getAttribute('data-pc-left'),'0');assert((await geometry()).width>baseChart.width+100);
 await page.locator('[data-pc-rail="left"]').click();assert.equal(await root.getAttribute('data-pc-left'),'1');
 await page.locator('#vrPcToolbarR112 select').selectOption('chart');assert.equal(await root.getAttribute('data-pc-width'),'chart');
 await click('right');await page.locator('#autoTradeR1').waitFor({state:'visible'});await geometry();
 const frame=page.locator('#autoTradeR1 [data-trade-frame="1m"]');const oldFrame=await frame.getAttribute('aria-pressed');await frame.click();assert.notEqual(await frame.getAttribute('aria-pressed'),oldFrame);await frame.click();
 await page.locator('#vrGlobalLockBarR6 [data-lock]').click();
 const dialog=page.locator('#vrGlobalLockDialogR6');await dialog.waitFor({state:'visible'});assert.equal(await dialog.evaluate(el=>el.open),true);
 await dialog.locator('input').fill('synthetic-test-only');await dialog.locator('button[type=submit]').click();await dialog.waitFor({state:'hidden'});
 await click('chart');await page.locator('#vrPcChartPickerR17 [data-pc-chart-symbol="ETH"]').click();await page.locator('#vrPcChartPickerR17 [data-pc-chart-symbol="BTC"]').click();
 await click('hide');assert.equal(await chart.isVisible(),false);await click('chart');await chart.waitFor({state:'visible'});await geometry();
 console.log('PASS: actual desktop pointer clicks, width select, original controls, lock/unlock, V190 view, BOT07 results; external network blocked; no live orders or Telegram.');
}catch(e){
 console.error('PC browser smoke failure',e.message,JSON.stringify(errors));
 try{console.error('DOM diagnostics',await page.evaluate(()=>({bodyClass:document.body.className,ancestors:[...document.querySelectorAll('#vr1,#vrPcToolbarR112,#radarStandalone20')].map(x=>({id:x.id,rect:x.getBoundingClientRect().toJSON(),display:getComputedStyle(x).display,visible:getComputedStyle(x).visibility,attrs:[...x.attributes].map(a=>[a.name,a.value])})),modal:[...document.querySelectorAll('dialog[open]')].map(x=>({id:x.id,display:getComputedStyle(x).display})),root:document.getElementById('vr1')?.dataset.pcView,hit:document.elementFromPoint(150,110)?.outerHTML.slice(0,300)})))}catch{}
 throw e;
}finally{await browser.close();await new Promise(resolve=>server.close(resolve))}
