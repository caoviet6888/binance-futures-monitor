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
 await page.locator('#autoTradeR1').waitFor({state:'visible'});
 const chart=page.locator('#master07entry:not([hidden]):not(.b07hidden19)');await chart.waitFor({state:'visible'});await chart.locator('canvas').first().waitFor({state:'visible'});
 await page.waitForTimeout(1500);
 const samples=[];for(let i=0;i<8;i++){samples.push(await page.evaluate(()=>{const e=document.querySelector('#vrPcToolbarR112 [data-pc-action=left]'),r=e.getBoundingClientRect(),top=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {rect:[r.x,r.y,r.width,r.height],root:getComputedStyle(document.getElementById('vr1')).display,legacy:!!document.querySelector('#radarChartHost20 .mc36'),hit:top?.closest('button')?.textContent,scrollY:window.scrollY}}));await page.waitForTimeout(180)}console.log('PC input geometry',JSON.stringify(samples));assert(samples.every(x=>x.rect[2]>0&&x.rect[3]>0&&!x.legacy));
 console.log('PC visible: toolbar, seven bots, trade. Browser errors so far:',JSON.stringify(errors));
 const click=async id=>{const el=page.locator('#vrPcToolbarR112 [data-pc-action="'+id+'"]');await el.click({timeout:10000});console.log('real click:',id)};
 const root=page.locator('#vr1');
 await click('left');assert.equal(await root.getAttribute('data-pc-left'),'0');assert.equal(await page.locator('#vr249controls').isVisible(),false);
 await click('left');assert.equal(await root.getAttribute('data-pc-left'),'1');
 await click('right');assert.equal(await page.locator('#autoTradeR1').isVisible(),false);
 await click('right');assert.equal(await page.locator('#autoTradeR1').isVisible(),true);
 const rail=page.locator('[data-pc-rail="right"]');const center=page.locator('#main07R1Results');const before=(await center.boundingBox()).width;
 await rail.click();assert.equal(await page.locator('#autoTradeR1').isVisible(),false);assert.equal(await rail.getAttribute('aria-expanded'),'false');assert((await center.boundingBox()).width>before+100);
 await rail.click();assert.equal(await page.locator('#autoTradeR1').isVisible(),true);
 await click('focus');assert.equal(await root.getAttribute('data-pc-left'),'0');assert.equal(await root.getAttribute('data-pc-right'),'0');
 await page.locator('[data-pc-rail="left"]').click();await rail.click();assert.equal(await root.getAttribute('data-pc-left'),'1');assert.equal(await root.getAttribute('data-pc-right'),'1');
 await click('main');assert.equal(await root.getAttribute('data-pc-view'),'main');assert.equal(await chart.isVisible(),true);
 await click('aux');assert.equal(await root.getAttribute('data-pc-view'),'aux');assert.equal(await chart.isVisible(),true);
 await page.locator('#vrPcToolbarR112 select').selectOption('chart');assert.equal(await root.getAttribute('data-pc-width'),'chart');
 const nav=page.locator('#vrPcBotNavR14');await nav.waitFor({state:'visible'});assert.equal(await nav.locator('[data-pc-bot]').count(),8);
 for(const id of ['01','02','03','04','05','06','07','08']){
  const button=nav.locator('[data-pc-bot="'+id+'"]');await button.click();assert.equal(await button.getAttribute('aria-expanded'),'true');
  assert.equal(await page.locator('#vr249controls').getAttribute('data-pc-selected-bot'),id);
  if(id==='08')assert.equal(await page.locator('#vrPcTradeControlR14').isVisible(),true);
  else assert.equal(await page.locator('#vr249controls [data-pc-card-visible="1"]').count(),1);
  assert.equal(await nav.locator('[data-pc-bot]').count(),8);
 }
 await nav.locator('[data-pc-bot="01"]').click();
 const fold=page.locator('#vr1321fold'),oldFold=await page.locator('#vr249controls').getAttribute('data-fold1321');
 await fold.click();assert.notEqual(await page.locator('#vr249controls').getAttribute('data-fold1321'),oldFold);await fold.click();
 const frame=page.locator('#autoTradeR1 [data-trade-frame="1m"]');const oldFrame=await frame.getAttribute('aria-pressed');await frame.click();assert.notEqual(await frame.getAttribute('aria-pressed'),oldFrame);await frame.click();
 await page.locator('#vrGlobalLockBarR6 [data-lock]').click();
 const dialog=page.locator('#vrGlobalLockDialogR6');await dialog.waitFor({state:'visible'});
 assert.equal(await dialog.evaluate(el=>el.open),true);
 await dialog.locator('input').fill('synthetic-test-only');
 await dialog.locator('button[type=submit]').click();
 await dialog.waitFor({state:'hidden'});
 await click('main');assert.equal(await root.getAttribute('data-pc-view'),'main');
 await click('chart');await page.locator('#master07entry:not([hidden]):not(.b07hidden19)').waitFor({state:'visible'});
 await click('main');assert.equal(await chart.isVisible(),true);await click('results07');assert.equal(await chart.isVisible(),true);await click('chart');await click('hide');assert.equal(await root.getAttribute('data-pc-view'),'main');assert.equal(await chart.isVisible(),false);
 await click('results07');assert.equal(await root.getAttribute('data-pc-view'),'results07');await page.locator('#bot07Outside18').waitFor({state:'visible'});
 console.log('PASS: actual desktop pointer clicks, width select, original controls, lock/unlock, V190 view, BOT07 results; external network blocked; no live orders or Telegram.');
}catch(e){
 console.error('PC browser smoke failure',e.message,JSON.stringify(errors));
 try{console.error('DOM diagnostics',await page.evaluate(()=>({bodyClass:document.body.className,ancestors:[...document.querySelectorAll('#vr1,#vrPcToolbarR112,#radarStandalone20')].map(x=>({id:x.id,rect:x.getBoundingClientRect().toJSON(),display:getComputedStyle(x).display,visible:getComputedStyle(x).visibility,attrs:[...x.attributes].map(a=>[a.name,a.value])})),modal:[...document.querySelectorAll('dialog[open]')].map(x=>({id:x.id,display:getComputedStyle(x).display})),root:document.getElementById('vr1')?.dataset.pcView,hit:document.elementFromPoint(150,110)?.outerHTML.slice(0,300)})))}catch{}
 throw e;
}finally{await browser.close();await new Promise(resolve=>server.close(resolve))}
