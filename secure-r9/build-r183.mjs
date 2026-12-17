import fs from 'node:fs';
import {testBatch} from '../bot11-backtest/batch.mjs';
const cfg=JSON.parse(fs.readFileSync('secure-r9/wrangler.jsonc','utf8'));
if(cfg.name!=='viet-robot-r183-backtest'||cfg.services?.length||cfg.ratelimits[0].namespace_id!=='901883')throw Error('Unsafe target');
console.log(testBatch());
await import('./build.mjs');
const path='secure-r9/dist/index.html';
let html=fs.readFileSync(path,'utf8');
html=html.replaceAll('R182.2 MOBILE DEV','R183 BACKTEST LAB');
const panel='<section id="r183Bot11Panel" style="margin:8px;padding:12px;border:1px solid #52786e;border-radius:8px;background:#182a2b;color:#c1f8e3"><details><summary style="cursor:pointer;font-weight:700">BOT 11 · BACKTEST &amp; VALIDATION</summary><p>LAB độc lập · không giao dịch thật · Telegram tạm khóa trên nhánh R183.</p><a href="/bot11/" target="_blank" rel="noopener" style="color:#a3d6ff">MỞ BẢNG BOT 11</a></details></section>';
// Browser creates document.body even when the source omits an explicit body tag.
// Mount only after DOM readiness, without altering inherited scripts or markup.
function mountBot11(panelHTML){
  function mount(){
    if(!document.body || document.getElementById('r183Bot11Panel'))return;
    const template=document.createElement('template');
    template.innerHTML=panelHTML;
    document.body.prepend(template.content);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});
  else mount();
}
const mountCode='('+mountBot11.toString()+')('+JSON.stringify(panel)+');';
new Function(mountCode);
html+='<script id="r183Bot11Mount">'+mountCode+'</script>';
fs.writeFileSync(path,html);
fs.cpSync('bot11-backtest','secure-r9/dist/bot11',{recursive:true});
console.log('R183 isolated build complete');
