import assert from 'node:assert/strict';import {resolveSymbol,normalizeSymbols,rsi,ema,pivots,divergence,mergePlans,parse,analyze} from './bot10-public/engine.mjs';
assert.deepEqual(normalizeSymbols(['btcusdt','BTCUSDT','ETHUSDT','XAUUSDT','SOLUSDT','BNBUSDT','DOGEUSDT']),['BTCUSDT','ETHUSDT','XAUUSDT','SOLUSDT','BNBUSDT']);
assert.deepEqual(normalizeSymbols(['BTCUSDT','BADUSDT'],new Set(['BTCUSDT'])),['BTCUSDT']);
assert.equal(rsi(Array.from({length:30},(_,i)=>i+1)).at(-1),100);assert.equal(rsi(Array(30).fill(10)).at(-1),50);assert.equal(ema([10,10,10],7).at(-1),10);assert.deepEqual(pivots([5,4,1,4,5],1),[2]);
assert.deepEqual(divergence(0,1,1,-2,[20,30],[-2,-1],[-3,-2],[0,20],10,100),{RSI:true,MACD:true,CVD:true});
assert.deepEqual(divergence(0,1,-1,2,[80,70],[2,1],[3,2],[20,0],10,100),{RSI:true,MACD:true,CVD:true});
const now=1700000000000,p={id:'1h:1:1:2',side:1,entry:100,sl:98,tp1:108,atr:2,zone:{low:99,high:101},created:now};let a=mergePlans([], [p],102,now,102);a=mergePlans(a,[{...p,entry:101}],102,now+1,102);assert.equal(a[0].entry,100);a=mergePlans(a,[{...p,id:'new',entry:103,sl:101,tp1:112,zone:{low:102,high:104},created:now+2}],105,now+2,105);assert.equal(a.length,2);a=mergePlans(a,[],109,now+3,109);assert.equal(a.find(x=>x.id===p.id).state,'END');assert.equal(a.find(x=>x.id==='new').state,'WAIT');
assert.equal(parse([],'1h',now),null);assert.equal(analyze([],'1h',now).plans.length,0);
console.log('BOT10 limit, RSI, EMA, LONG/SHORT divergence, fixed entry, independent new plan, lifecycle and stale data PASS');

assert.equal(resolveSymbol('Xau',new Set(['XAUUSDT'])),'XAUUSDT');assert.equal(resolveSymbol('Hype',new Set(['HYPEUSDT'])),'HYPEUSDT');assert.equal(resolveSymbol('CL',new Set(['BTCUSDT'])),null);assert.deepEqual(normalizeSymbols(['btc','BTCUSDT','eth','xau','hype','sol','bnb']),['BTCUSDT','ETHUSDT','XAUUSDT','HYPEUSDT','SOLUSDT']);

import fs from 'node:fs';const h=fs.readFileSync('secure-r9/dist/index.html','utf8');assert(h.includes('VIET ROBOT R148 · BOT10 DIVERGENCE PILOT'));assert(h.includes('VIET_BOT10_SCENARIOS_R148'));assert(h.includes('BOT10 · RSI / MACD / CVD PHÂN KỲ'));assert(fs.existsSync('secure-r9/dist/bot10/scanner.mjs'));console.log('R148 dock and isolated asset build PASS');

// Minimal DOM integration fixture: mount BOT10 directly after the native BOT09 control, not in the chart host.
import {bot10DockBrowser} from './bot10-dock-r148.mjs';
let inserted=null,sourceHost=null;const control={querySelector:()=>null},buttons={},parts={'[data-frame]':{},'[data-status]':{},'[data-open]':{},'[data-stop]':{},'.r148buttons':buttons};const anchor={isConnected:true,parentElement:control,nextElementSibling:null,after(d){inserted=d;this.nextElementSibling=d;d.parentNode=control;d.isConnected=true}};const doc={readyState:'complete',getElementById:id=>id==='vrBot09TradFi52'?anchor:null,querySelector:()=>control,createElement:()=>({querySelector:k=>parts[k]})};const win={addEventListener(){},vietDecisionR141:{attachSource:(id,host)=>{assert.equal(id,'BOT10');sourceHost=host}}};new Function('document','window','setInterval','('+bot10DockBrowser.toString()+')()')(doc,win,()=>0);assert.equal(inserted.id,'vietBot10R148');assert.equal(anchor.nextElementSibling,inserted);assert.equal(sourceHost,buttons);console.log('R148.1 BOT10 visible adjacent to BOT09 PASS');
