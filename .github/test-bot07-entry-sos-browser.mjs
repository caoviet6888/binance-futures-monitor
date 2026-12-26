import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import {createRequire} from 'node:module';
import * as sos from '../secure-r9/bot07-entry-sos.mjs';
let require=createRequire(import.meta.url),chromium;
try {({chromium}=require('playwright'))} catch {({chromium}=createRequire('/tmp/vr-pc-smoke/package.json')('playwright'))}
const fixture='<html><body><section id="fixture"><div class="r45switch"><button id="oldTrade">ENTRY</button><button id="oldSOS">SOS</button></div></section></body></html>';
const html=fs.readFileSync('secure-r9/dist/index.html');
const server=http.createServer((req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname;
  res.setHeader('Content-Type',path.endsWith('.js')?'text/javascript':'text/html; charset=utf-8');
  if(path==='/fixture')return res.end(fixture);
  if(path==='/top10-v2.0.29-price-cursor.js')return res.end(fs.readFileSync('secure-r9/dist/top10-v2.0.29-price-cursor.js'));
  if(['/session/status','/session/renew','/verify'].includes(path)){res.setHeader('Content-Type','application/json');return res.end('{"ok":true}')}
  res.end(html);
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({executablePath:process.env.PC_CHROME||undefined,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const page=await browser.newPage({viewport:{width:430,height:932},isMobile:true,hasTouch:true});
const alerts=[];let checks=0,failNext=false,holdStatus=false,heldStatus;
const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.routeWebSocket('**/*',()=>{});
await page.route('**/*',async route=>{
  const u=new URL(route.request().url());
  if(u.pathname==='/relay07/status'){
    checks++; if(holdStatus){heldStatus=route;return}
    return route.fulfill({json:{ok:true,route:'BOT07_PRIVATE'}});
  }
  if(u.pathname==='/relay07/alert'){
    alerts.push(route.request().postDataJSON());
    if(failNext){failNext=false;return route.fulfill({status:429,headers:{'Retry-After':'15'},json:{ok:false,error:'Rate limited fixture'}})}
    return route.fulfill({json:{ok:true,message_id:alerts.length}});
  }
  if(u.origin===base)return route.continue();
  if(u.hostname==='fapi.binance.com'&&u.pathname==='/fapi/v1/exchangeInfo')return route.fulfill({json:{symbols:['BTCUSDT','ETHUSDT','XAUUSDT'].map(symbol=>({symbol,status:'TRADING',quoteAsset:'USDT',contractType:'PERPETUAL'}))}});
  if(u.hostname==='fapi.binance.com'&&u.pathname==='/fapi/v1/klines'){
    const tf=u.searchParams.get('interval')||'15m',span=Number(tf.slice(0,-1))*({m:60000,h:3600000,d:86400000,w:604800000,M:2592000000}[tf.slice(-1)]||60000),now=Math.floor(Date.now()/span)*span;
    return route.fulfill({json:Array.from({length:300},(_,i)=>{const t=now-(299-i)*span,c=100+Math.sin(i/3);return [t,String(c),String(c+.3),String(c-.3),String(c),'100',t+span-1,'10000',100,'55','5500','0']})});
  }
  return route.abort();
});
const install=async()=>{
  await page.addScriptTag({content:[sos.entrySOS07Plan,sos.entrySOS07Event,sos.entrySOS07Id,sos.entrySOS07Message,sos.createEntrySOS07].map(fn=>fn.toString()).join('\n')});
  await page.evaluate(()=>{
    window.testNow=Date.now();Date.now=()=>window.testNow;
    window.testRow=Object.freeze({tf:'15m',side:1,lifeR18:'1799999900000-1799999099999',entry:100,tp1:110,sl:90,atr:2,state:'ĐANG ĐƯỢC BỘ LỌC XÁC NHẬN',firstAt:Date.now(),confirmedAtR1473:Date.now()});
    window.testSt={p:{symbol:{value:'BTCUSDT'}},selected:['15m'],phase:'reading',stableR117:new Map([['BTCUSDT|15m|1',testRow]]),priceLive:{sym:'BTCUSDT',price:101,at:Date.now()}};
    window.testKey='a'.repeat(64);window.testSelected=true;window.testAllowed=true;window.oldClicks=0;
    document.querySelector('#oldTrade').onclick=()=>window.oldClicks++;
    window.sosAPI=createEntrySOS07(document.querySelector('#fixture'),{key:()=>testKey,states:()=>[testSt],active:st=>st.phase==='reading',selected:()=>testSelected,allowed:()=>testAllowed,log:()=>{}});
  });
};
const sample=async(price,extra={})=>page.evaluate(async({price,extra})=>{
  testNow+=2000;testSt.priceLive={sym:'BTCUSDT',price,at:Date.now(),...extra};sosAPI.observe(testSt,Date.now());await sosAPI.flush(Date.now());
},{price,extra});
try {
  await page.goto(base+'/fixture');await install();
  const button=page.locator('[data-entry-sos07]');
  assert.equal(await button.getAttribute('aria-pressed'),'false');
  await sample(100);assert.equal(alerts.length,0);assert.equal(checks,0);
  await button.click();await page.waitForFunction(()=>document.querySelector('[data-entry-sos07]').textContent.endsWith('BẬT'));
  assert.equal(checks,1);await sample(100);assert.equal(alerts.length,1);assert.match(alerts[0].text,/CHẠM ENTRY/);
  await sample(100.01);assert.equal(alerts.length,1);
  await sample(99.9);assert.equal(alerts.length,2);assert.match(alerts[1].text,/XUYÊN ENTRY/);
  await sample(101);await sample(100);await sample(99);assert.equal(alerts.length,2,'No repeated alerts when oscillating');
  assert.equal(await page.evaluate(()=>testSt.stableR117.get('BTCUSDT|15m|1')===testRow),true);
  await page.evaluate(()=>{
    testRow=Object.freeze({...testRow,side:-1,tp1:90,sl:110});testSt.stableR117=new Map([['BTCUSDT|15m|-1',testRow]]);
  });
  await sample(99);assert.equal(alerts.length,2);await sample(100);await sample(100.1);assert.equal(alerts.length,4);
  assert.match(alerts[3].text,/SHORT/);
  // A new scenario is independent; stale / foreign-symbol prices must not alert.
  await page.evaluate(()=>{testRow=Object.freeze({...testRow,lifeR18:'1800000000000-1799999999999'});testSt.stableR117.set('BTCUSDT|15m|-1',testRow)});
  await sample(100,{sym:'ETHUSDT'});await sample(100,{at:1});assert.equal(alerts.length,4);
  await page.evaluate(()=>testSt.phase='paused');await sample(100);assert.equal(alerts.length,4);
  await page.evaluate(()=>{testSt.phase='reading';testSelected=false});await sample(100);assert.equal(alerts.length,4);
  await page.evaluate(()=>{testSelected=true;testAllowed=false});await sample(100);assert.equal(alerts.length,4);
  await page.evaluate(()=>testAllowed=true);
  // Superseded and expired plans cannot dispatch queued observations.
  await page.evaluate(async()=>{
    testSt.priceLive={sym:'BTCUSDT',price:100,at:Date.now()};sosAPI.observe(testSt,Date.now());
    testSt.stableR117.set('BTCUSDT|15m|-1',{...testRow,state:'HẾT HIỆU LỰC'});await sosAPI.flush(Date.now());
  });assert.equal(alerts.length,4);
  await page.evaluate(()=>testSt.stableR117.set('BTCUSDT|15m|-1',testRow));
  failNext=true;await sample(100);assert.equal(alerts.length,5);assert.match(await page.locator('[data-entry-sos-status07]').textContent(),/Rate limited/);
  await page.evaluate(()=>testNow+=16000);await sample(100);assert.equal(alerts.length,6);assert.equal(alerts[4].id,alerts[5].id,'Retry preserves server dedup ID');
  await button.click();await sample(100.1);assert.equal(alerts.length,6);
  assert.equal(await page.locator('#oldSOS').textContent(),'SOS');await page.locator('#oldTrade').click();assert.equal(await page.evaluate(()=>oldClicks),1);
  holdStatus=true;await button.click();await page.waitForFunction(()=>document.querySelector('[data-entry-sos07]').textContent.includes('ĐANG KIỂM TRA'));
  await button.click();holdStatus=false;await heldStatus?.fulfill({json:{ok:true}}).catch(()=>{});
  await sample(100.1);assert.equal(alerts.length,6);assert.equal(await button.getAttribute('aria-pressed'),'false');
  await button.click();await page.waitForFunction(()=>document.querySelector('[data-entry-sos07]').textContent.endsWith('BẬT'));
  await page.reload();await install();await page.waitForFunction(()=>document.querySelector('[data-entry-sos07]').textContent.endsWith('BẬT'));
  await sample(100);assert.equal(alerts.length,6,'Acknowledged original scenario stays deduplicated after reload');
  await page.evaluate(()=>sosAPI.stop());await sample(99);assert.equal(alerts.length,6);assert.equal(await button.isDisabled(),true);
  console.log('PASS SOS Entry browser: separate toggle, LONG/SHORT, duplicate suppression, refresh, freshness, selection, replaced plans, retry and cancellation');
  // Real assembled application: verify lazy mounting on an iPhone-size viewport.
  await page.evaluate(()=>localStorage.removeItem('vrBot07EntrySOS.v1'));
  await page.goto(base+'/',{waitUntil:'domcontentloaded'});
  await page.waitForSelector('#bot07OpenDock',{state:'attached'});
  await page.evaluate(()=>document.getElementById('bot07OpenDock').click());
  await page.waitForSelector('#bot07Outside18 [data-entry-sos07]',{state:'attached'});
  assert.equal(await page.locator('#bot07Outside18 [data-entry-sos07]').count(),1);
  assert.equal(await page.locator('#bot07Outside18 [data-sos-on45]').count(),1);
  assert.equal(await page.locator('#bot07Outside18 [data-sos-off45]').count(),1);
  assert.equal(await page.locator('#bot07Outside18 [data-enable07r5]').count(),1);
  await page.locator('#bot07Outside18 [data-entry-sos07]').scrollIntoViewIfNeeded();
  const box=await page.locator('#bot07Outside18 [data-entry-sos07]').boundingBox();
  assert(box&&box.width>50&&box.width<430);assert.equal(alerts.length,6);
  assert.deepEqual(errors,[]);
  console.log('PASS assembled BOT07 mobile UI: one new SOS Entry button, original Telegram/SOS controls preserved, zero page errors');
} finally {await browser.close();await new Promise(resolve=>server.close(resolve))}
