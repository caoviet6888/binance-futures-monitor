import {chromium} from 'playwright-core';
const browser=await chromium.launch({channel:'chrome',args:['--no-sandbox']});
const page=await browser.newPage({viewport:{width:1920,height:945}});
page.on('pageerror',e=>console.log('PCLOG error',e.stack?.slice(0,300).replaceAll('\n',' ')));
await page.route('**/*',r=>r.request().url()==='https://pc.test/'?r.fulfill({path:'secure-r9/dist/index.html',contentType:'text/html'}):r.request().url().includes('/klines?')?r.fulfill({json:Array.from({length:250},(_,i)=>[Date.now()+i*60000,10,12,9,11,100])}):r.abort());
await page.goto('https://pc.test/');
await page.waitForTimeout(2500);

const inspect=async s=>page.evaluate(sel=>{const e=document.querySelector(sel);if(!e)return 'missing';const r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.x+12,Math.min(r.y+10,innerHeight-5));return [e.id||sel,r.width,r.height,r.y,hit?.id||hit?.className,e.contains(hit)]},s)
let fail=[];
for(const w of [1920,1366]){
 await page.setViewportSize({width:w,height:w===1920?945:680});
 await page.waitForTimeout(300);
 const v=await page.evaluate(()=>{const q=s=>document.querySelector('#pcDesk').shadowRoot.querySelector(s);return [q('canvas').offsetWidth,q('canvas').offsetHeight,q('#price').textContent,q('main').scrollWidth-q('main').clientWidth,q('.stats').textContent.slice(0,80)]});
 console.log('PCLOG chart',w,JSON.stringify(v));if(v[0]<500||v[1]<160||v[2]!=='11'||v[3]>2)fail.push('chart');
}
const targets={config:'#vrConfigSaveR6','07':'#bot07LaunchDock','08':'#autoTradeR1','09':'#vrBot09TradFi52','10':'#vietBot10R148',ai:'#vietBrainDockR140',brain:'#vietBrainDockR140',radar:'#main07R1Results'};
for(const id of ['01','02','03','04','05','06','07','08','09','10','ai','brain','radar','config']){
 await page.locator('aside [data-tab="'+id+'"]').click({timeout:5000});
 const info=await inspect(targets[id]||'[data-bot-r46="'+id+'"]');
 console.log('PCLOG tab',id,JSON.stringify(info));if(!info[1]||!info[5])fail.push(id);
}
await page.locator('aside [data-tab="home"]').click({timeout:5000});
for(const sel of ['[data-tf="1h"]','#bb','#ema','#zoom','#zoom','[data-side="-1"]','[data-list="PNL"]','[data-list="DONE"]','[data-list="WAIT"]','#advanced']){
 await page.locator('#pcDesk '+sel).click({timeout:4500});
}
await page.waitForTimeout(400);
console.log('PCLOG viewer',await page.evaluate(()=>JSON.stringify([document.querySelector('#r148ChartOpen')?.title,document.querySelector('#pcDesk').shadowRoot.querySelector('#error').textContent,document.querySelector('#r148IndependentChart')?.open,typeof window.r148IndependentViewer?.open,document.documentElement.className])));
await page.locator('#r148IndependentChart[open]').waitFor({timeout:4000});
await page.keyboard.press('Escape');
await page.locator('#r148IndependentChart[open]').waitFor({state:'hidden',timeout:4000});
await page.locator('#pcDesk #lock').click({timeout:5000});
if(!await page.locator('#vrGlobalLockDialogR6').isVisible())fail.push('lock');
await browser.close();if(fail.length)throw Error('failed '+fail.join(','));
