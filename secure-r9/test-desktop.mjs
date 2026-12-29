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
 console.log('LAYOUT',await page.evaluate(()=>JSON.stringify(Array.from(document.querySelectorAll('body>*,#vr249controls>*')).filter(e=>e.offsetHeight).map(e=>[e.tagName,e.id,e.className,e.offsetWidth,e.offsetHeight,e.innerText.slice(0,24)]))))
 console.log('TARGETS',await page.evaluate(()=>JSON.stringify([...document.querySelectorAll('[data-bot-r46],#vietBot14,#vr249controls,#master07entry,#bot07Outside18,#vietBot13,[data-results-r171]')].map(e=>[e.id,e.dataset.botR46,e.parentNode.id,e.offsetWidth,e.offsetHeight,e.getBoundingClientRect().y]))))
}finally{await browser.close();server.close()}