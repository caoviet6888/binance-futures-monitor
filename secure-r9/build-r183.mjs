import fs from 'node:fs';
import {testBatch} from '../bot11-backtest/batch.mjs';
import {historyTests} from '../bot11-backtest/history.mjs';
import {archiveTests} from '../bot11-backtest/archive.mjs';
import {applyForwardR185,applyForwardSourcesR186} from './forward-ui-r185.mjs';
import {forwardTestsR185,sourceTestsR186,marketTestsR187} from './forward-paper-r185.mjs';
const cfg=JSON.parse(fs.readFileSync('secure-r9/wrangler.jsonc','utf8'));
if(cfg.name!=='viet-robot-r183-backtest'||cfg.services?.length||cfg.ratelimits[0].namespace_id!=='901883')throw Error('Unsafe target');
console.log(testBatch());
console.log(historyTests());
console.log(archiveTests());
console.log(forwardTestsR185());
console.log(sourceTestsR186());
console.log(marketTestsR187());
await import('./test-forward-ui-r1861.mjs');
await import('./test-public-fetch-r1842.mjs');
await import('./build.mjs');
const path='secure-r9/dist/index.html';
let html=applyForwardSourcesR186(applyForwardR185(fs.readFileSync(path,'utf8')));
html=html.replaceAll('R182.2 MOBILE DEV','R187 FORWARD PAPER LAB');
// Mount inside the visible AI dock, with a root fallback; never touch inherited bot state.
function mountBot11(){
 let panel=null,observer=null,scheduled=false;
 function place(){
  scheduled=false;
  const dock=document.getElementById('vietBrainDockR140');
  const controls=dock?.querySelector('[data-brain-controls]');
  const root=document.getElementById('vr1');
  if(!document.body)return;
  if(!panel){
   panel=document.createElement('section');panel.id='r183Bot11Panel';
   panel.innerHTML='<a id="r183Bot11Open" href="/bot11/" target="_blank" rel="noopener">BOT 11 · MỞ BACKTEST &amp; VALIDATION</a><small>Tự tải nến Binance · REF nến đóng · không giao dịch thật</small>';
  }
  if(controls){if(controls.nextElementSibling!==panel)controls.after(panel);}
  else if(root){if(panel.parentNode!==root)root.prepend(panel);}
  else if(panel.parentNode!==document.body)document.body.prepend(panel);
 }
 function init(){
  place();
  observer=new MutationObserver(()=>{if(!scheduled){scheduled=true;requestAnimationFrame(place)}});
  observer.observe(document.body,{childList:true,subtree:true});
  // Stop observing once the visible dock owns the shortcut. The link itself is independent.
  const check=()=>{if(panel?.closest('#vietBrainDockR140')){observer.disconnect();clearInterval(timer)}};
  const timer=setInterval(check,500);check();
  setTimeout(()=>{observer.disconnect();clearInterval(timer)},30000);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
}
const mountCode='('+mountBot11.toString()+')();';
new Function(mountCode);
html+='<style id="r183Bot11Style">html body #r183Bot11Panel{display:block!important;visibility:visible!important;position:relative!important;grid-column:1/-1!important;width:100%;box-sizing:border-box;margin:6px 0;padding:7px;border:1px solid #5aa99c;border-radius:7px;background:#172d32;color:#c1f8e3}#r183Bot11Open{display:flex!important;align-items:center;justify-content:center;min-height:44px;padding:5px;border-radius:5px;background:#24654f;color:#fff!important;font:700 13px system-ui;text-align:center;text-decoration:none;touch-action:manipulation}#r183Bot11Panel small{display:block;font:11px system-ui;margin-top:4px}</style><script id="r183Bot11Mount">'+mountCode+'</script>';
// Secondary shortcut in the established brain dock source, regardless of mount timing.
html=html.replaceAll('VIET MONITOR PRO R176 MOBILE DEV · AI / PHẢN BIỆN + TRADE PAPER','VIET MONITOR PRO R187 FORWARD PAPER LAB · AI / PHẢN BIỆN + TRADE PAPER');
html=html.replaceAll('AUTO TRADE R1.13 · BOT07 + BOT10 · x100 PAPER','BOT TRADE · PAPER x1 KIỂM CHỨNG / x100 CŨ');
fs.writeFileSync(path,html);
fs.cpSync('bot11-backtest','secure-r9/dist/bot11',{recursive:true});
console.log('R183 isolated build complete');
