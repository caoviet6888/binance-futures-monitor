import { chromium } from 'playwright';
import { randomBytes } from 'node:crypto';
import { mkdir, readFile, writeFile, rename } from 'node:fs/promises';
import { join } from 'node:path';
const PAGE='https://caoviet6888.github.io/binance-futures-monitor/viet-robot-master-pro-v390-v235-alert.html';
const ORIGIN=new URL(PAGE).origin;
const RELAY='https://v236-internal.invalid.workers.dev';
const TOKEN=process.env.TELEGRAM_BOT_TOKEN||'';
const CHAT=process.env.TELEGRAM_CHAT_ID||'';
const GROUPS=(process.env.SCAN_GROUPS||'large').split(',').map(x=>x.trim()).filter(Boolean);
const FRAMES=(process.env.SCAN_FRAMES||'3m,5m,15m,1h,4h,6h,8h,12h,1d').split(',').map(x=>x.trim()).filter(Boolean);
const DIR=process.env.STATE_DIR||'/tmp/v236-state';
const FILE=join(DIR,'sent.json');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const log=(...a)=>console.log(new Date().toISOString(),...a);
const fail=(m)=>{throw new Error(m)};
if(!/^\d+:[A-Za-z0-9_-]+$/.test(TOKEN))fail('Set TELEGRAM_BOT_TOKEN as a private environment variable');
if(CHAT&&!/^-?\d+$/.test(CHAT))fail('Invalid TELEGRAM_CHAT_ID');
await mkdir(DIR,{recursive:true});
const sent=new Map();try{for(const [id,t] of JSON.parse(await readFile(FILE,'utf8')))if(Date.now()-t<7*86400000)sent.set(id,t)}catch{}
async function telegram(method,body){
  try{
    const r=await fetch('https://api.telegram.org/bot'+TOKEN+'/'+method,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(12000),redirect:'error'});
    const data=await r.json();
    if(!r.ok||!data.ok)throw new Error('Telegram HTTP '+r.status);
    return data.result;
  }catch(e){throw Error(/^Telegram HTTP \d+$/.test(e.message)?e.message:'Telegram connection failed')}
}
if(!CHAT){
  log('DISCOVERY MODE ONLY. Send /start to your private bot. No scan or alerts until TELEGRAM_CHAT_ID is set.');
  while(true){
    try{
      const updates=await telegram('getUpdates',{limit:100,timeout:0,allowed_updates:['message']});
      const ids=[...new Set(updates.filter(u=>u.message?.chat?.type==='private').map(u=>String(u.message.chat.id)))];
      log(ids.length?'Private Chat ID(s): '+ids.join(', ')+' — choose your own ID in dashboard.':'Waiting for /start.');
    }catch(e){log(e.message)}
    await sleep(30000);
  }
}
let context,stopping=false;
process.on('SIGTERM',()=>{stopping=true;context?.close().catch(()=>{})});
process.on('SIGINT',()=>{stopping=true;context?.close().catch(()=>{})});
const key=randomBytes(32).toString('hex');
const cors={'Access-Control-Allow-Origin':ORIGIN,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type, X-Relay-Key','Cache-Control':'no-store'};
let queue=Promise.resolve(),lastSend=0;
async function dispatch(route){
  const req=route.request(), url=new URL(req.url()), headers=await req.allHeaders();
  const reply=(status,obj)=>route.fulfill({status,headers:{...cors,'Content-Type':'application/json'},body:JSON.stringify(obj)});
  if(url.origin!==RELAY||url.pathname!=='/alert')return reply(404,{ok:false,error:'Invalid relay path'});
  if(req.method()==='OPTIONS')return route.fulfill({status:204,headers:cors,body:''});
  if(req.method()!=='POST'||headers['origin']!==ORIGIN||headers['x-relay-key']!==key)return reply(403,{ok:false,error:'Unauthorized'});
  let data;try{data=req.postDataJSON()}catch{return reply(400,{ok:false,error:'Bad JSON'})}
  if(typeof data?.id!=='string'||!data.id||data.id.length>250||typeof data.text!=='string'||!data.text.trim()||data.text.length>3500)return reply(400,{ok:false,error:'Bad payload'});
  const job=queue.then(async()=>{
    if(sent.has(data.id))return reply(200,{ok:true,duplicate:true});
    if(Date.now()-lastSend<1200)await sleep(1200-(Date.now()-lastSend));
    try{
      lastSend=Date.now();
      const r=await telegram('sendMessage',{chat_id:CHAT,text:data.text,link_preview_options:{is_disabled:true}});
      sent.set(data.id,Date.now());
      for(const [id,t] of sent)if(Date.now()-t>7*86400000)sent.delete(id);
      while(sent.size>10000)sent.delete(sent.keys().next().value);
      try{await writeFile(FILE+'.tmp',JSON.stringify([...sent]),{mode:0o600});await rename(FILE+'.tmp',FILE)}catch{log('WARN: dedupe persistence failed; in-memory dedupe remains')}
      log('Telegram sent:',data.id);
      return reply(200,{ok:true,message_id:r.message_id});
    }catch(e){log(e.message);return reply(502,{ok:false,error:e.message})}
  });
  queue=job.catch(()=>{});return job;
}
async function run(){
  context=await chromium.launchPersistentContext(join(DIR,'browser'),{headless:true,serviceWorkers:'block',viewport:{width:1440,height:1000},args:['--disable-dev-shm-usage','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
  await context.route(RELAY+'/**',dispatch);
  const page=context.pages()[0]||await context.newPage();
  await page.goto(PAGE,{waitUntil:'domcontentloaded',timeout:90000});
  await page.waitForFunction(()=>document.querySelector('#vr30status')&&document.querySelector('#vr235url')&&document.querySelector('#vrtf')?.multiple,null,{timeout:90000});
  const cfg=await page.evaluate(({groups,frames,relay,key})=>{
    const q=id=>document.getElementById(id);
    const bs=[...document.querySelectorAll('#vr229groups button[data-group]')];
    const options=[...q('vrtf').options].filter(o=>!o.disabled);
    const badG=groups.filter(g=>!bs.some(b=>b.dataset.group===g));
    const badF=frames.filter(f=>!options.some(o=>o.value===f));
    if(!groups.length||!frames.length||badG.length||badF.length||groups.includes('list'))throw Error('Unsupported groups/frames or custom list');
    for(const b of bs)if((b.getAttribute('aria-pressed')==='true')!==groups.includes(b.dataset.group))b.click();
    for(const o of options)o.selected=frames.includes(o.value);
    q('vrtf').dispatchEvent(new Event('change',{bubbles:true}));
    q('vr235url').value=relay;q('vr235url').dispatchEvent(new Event('change'));
    q('vr234key').value=key;q('vr234key').dispatchEvent(new Event('change'));
    q('vr234tg').checked=true;q('vr234tg').dispatchEvent(new Event('change'));
    if(!q('vr234tg').checked)throw Error('Telegram relay configuration rejected');
    window.__v236Heartbeat=Date.now();
    new MutationObserver(()=>window.__v236Heartbeat=Date.now()).observe(q('vr30status'),{childList:true,characterData:true,subtree:true});
    q('vrgo').click();
    return {groups:bs.filter(b=>b.getAttribute('aria-pressed')==='true').map(b=>b.dataset.group),frames:[...q('vrtf').selectedOptions].map(o=>o.value)};
  },{groups:GROUPS,frames:FRAMES,relay:RELAY,key});
  log('Scanner started',JSON.stringify(cfg));
  let lastStatus='', lastCheck=Date.now(), reported=false;
  while(!stopping){
    const {status,alert,heartbeat}=await page.evaluate(()=>({status:document.querySelector('#vr30status')?.textContent||'',alert:document.querySelector('#vr234status')?.textContent||'',heartbeat:window.__v236Heartbeat||0}));
    if(status!==lastStatus||Date.now()-lastCheck>60000){log(status,'|',alert);lastStatus=status;lastCheck=Date.now()}
    if(!reported&&/vòng tiếp theo sau 60 giây/.test(status)&&/lỗi 0/.test(status)){
      reported=true;try{await telegram('sendMessage',{chat_id:CHAT,text:'VIET ROBOT CLOUD V236 · Hoàn tất vòng quét đầu tiên. '+status.slice(0,500)})}catch(e){log(e.message)}
    }
    if(Date.now()-heartbeat>12*60000)throw Error('Scanner heartbeat stale; restarting');
    await sleep(15000);
  }
}
while(!stopping){
  try{await run()}catch(e){if(!stopping)log('Restarting scanner:',String(e.message).slice(0,180))}
  finally{await context?.close().catch(()=>{});context=null}
  if(!stopping)await sleep(30000);
}
