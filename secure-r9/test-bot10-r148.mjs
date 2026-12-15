import assert from 'node:assert/strict';import {filterLifecycle,swingCandidates,structureZone,structureBarriers,expiredCandidate,candidateChecks,targetConfluence,eligibleContracts,symbolSuggestions,resolveSymbol,normalizeSymbols,rsi,ema,pivots,divergence,mergePlans,parse,analyze} from './bot10-public/engine.mjs';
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

// R148 UI FIX 3: active crypto and TradFi contracts, case-insensitive searchable choices.
const row148=(symbol,contractType='PERPETUAL',status='TRADING',quoteAsset='USDT')=>({symbol,contractType,status,quoteAsset});
const uni148=eligibleContracts({symbols:[row148('BTCUSDT'),row148('ETHUSDT'),row148('HYPEUSDT'),row148('XAUUSDT','TRADIFI_PERPETUAL'),row148('CLUSDT','TRADFI_PERPETUAL'),row148('OLDUSDT','CURRENT_QUARTER'),row148('STOPUSDT','PERPETUAL','SETTLING'),row148('USDCUSDT','PERPETUAL','TRADING','USDC')]});
const allowed148=new Set(uni148.map(r=>r.symbol));assert.equal(uni148.length,5);assert.deepEqual(normalizeSymbols(['BTC','ETH','XAU','CL','HYPE'],allowed148),['BTCUSDT','ETHUSDT','XAUUSDT','CLUSDT','HYPEUSDT']);assert.equal(resolveSymbol('OLD',allowed148),null);assert.deepEqual(eligibleContracts(null),[]);assert.deepEqual(symbolSuggestions('x',allowed148),['XAUUSDT']);assert.deepEqual(symbolSuggestions('cl',allowed148),['CLUSDT']);assert.deepEqual(symbolSuggestions('x',allowed148,['XAUUSDT']),[]);assert.deepEqual(symbolSuggestions('',allowed148,[],2),['BTCUSDT','CLUSDT']);console.log('R148 UI FIX 3: verified TradFi and alphabetical search PASS');

// R1.3 diagnostics preserve the RR threshold and never skip the nearest opposing barrier.
assert.deepEqual(candidateChecks(1,100,100,98,110).issues,[]);assert.match(candidateChecks(1,100,100,98,102).issues.join(' '),/RR/);assert.match(candidateChecks(1,97,100,98,110).issues.join(' '),/SL/);assert.match(candidateChecks(-1,89,100,102,90).issues.join(' '),/TP1/);const target148=targetConfluence(1,100,2,[104,110],[{k:50,v:110}]);assert.equal(target148.nearest,104);assert.equal(target148.em,null);assert.equal(target148.next.barrier,110);assert.equal(targetConfluence(-1,100,2,[95,90],[{k:20,v:95}]).em.k,20);console.log('R1.3 explicit RR/SL/TP rejection and nearest-barrier safety PASS');
const ui148=fs.readFileSync('secure-r9/dist/bot10/index.html','utf8'),app148=fs.readFileSync('secure-r9/dist/bot10/app.mjs','utf8');for(const id of ['viewActive','viewWatch','viewEnded','viewLog','scanMetrics','symbolConfig','filterConfig'])assert(ui148.includes('id="'+id+'"'));assert(!app148.includes("$('results').replaceChildren"));assert(app148.includes('schedulePaint'));console.log('R1.3 grouped results and incremental render build PASS');

// R1.3.1: hiding results does not destroy the scanner or prevent alert dispatch.
assert(ui148.includes('id="toggleResults"'));assert(ui148.includes('id="resultBody"'));assert(app148.includes('vietBot10PilotR1.resultsHidden'));
const countsFn=app148.slice(app148.indexOf('function countResults('),app148.indexOf('function updateSummary('));const countFn=new Function(countsFn+';return countResults')();assert.deepEqual(countFn(new Map([['BTC|1h',{watch:[{}],plans:[{state:'WAIT'},{state:'END'}]}],['ETH|5m',{watch:[{},{}],plans:[]}]])),{active:1,watch:3,ended:1,log:2});
const paintFn=app148.slice(app148.indexOf('function paint(){'),app148.indexOf('worker.onmessage='));
for(const [hidden,outer] of [[true,false],[false,true]]){let summary=null;new Function('resultsHidden','dockHidden','rows','countResults','updateSummary','let lastPaint=0;'+paintFn+';paint()')(hidden,outer,new Map([['BTC|1h',{watch:[{}],plans:[{state:'WAIT'}]}]]),countFn,v=>summary=v);assert.deepEqual(summary,{active:1,watch:1,ended:0,log:1})}
assert(app148.includes('for(const p of x.plans)void notify(x.sym,p);forwardBrain(x);schedulePaint()'));assert(h.includes('VIET_BOT10_VISIBILITY_R148'));console.log('R1.3.1 hidden render gate, live counts and independent alerts PASS');

assert(ui148.includes('id="saveKey"'));assert(ui148.includes('id="tgBadge"'));assert(app148.includes('restoreTelegram();'));assert(app148.includes("localStorage.setItem(keyKey,key)"));assert(app148.includes("relay('test',{})"));console.log('BOT10 Telegram persistent Key and automatic restore wiring PASS');

// R1.4 deterministic structure fixtures; no live market or backtest claim.
const sr=Array.from({length:25},(_,i)=>({l:100+i*.1,h:103+i*.1,o:101+i*.1,c:102+i*.1}));
sr[3].l=100;sr[9].l=101;sr[15].l=102;const tz=structureZone(sr,1,15,1,[3,9,15],[]);assert.equal(tz.kind,'TRENDLINE');assert.ok(Math.abs(tz.anchor-102)<1e-9);
const z1=structureZone(sr,1,15,2,[3,9,15],[]);assert.equal(z1.kind,'VÙNG NGANG');
const earlyRows=[{l:5,o:6,c:6},{l:4,o:5,c:5},{l:3,o:4,c:4},{l:2,o:3,c:3},{l:3,o:3,c:4}];assert.deepEqual(swingCandidates(earlyRows,1,1,[]),[{i:3,stage:'EARLY'}]);earlyRows[4].c=2.1;assert.deepEqual(swingCandidates(earlyRows,1,1,[]),[]);
assert.match(expiredCandidate([{c:100,h:101,l:99},{c:103,h:105,l:100}],0,1,{low:98,high:101},104,102),/TP1/);assert.match(expiredCandidate([{c:100,h:101,l:99},{c:97,h:101,l:96}],0,1,{low:98,high:101},110,100),/phá vùng/);assert.equal(expiredCandidate([{c:100,h:101,l:99},{c:102,h:103,l:99}],0,1,{low:98,high:101},110,102),null);
const br=structureBarriers(sr,1,99,1,[3,9,15],15);assert.ok(br.length>=2);assert.ok(br[0].value<=br[1].value);assert(ui148.includes('R1.4 SMART'));assert(app148.includes("p.expired?'ended':'watch'"));console.log('R1.4 early swing, independent trendline, nearest barrier, expired opportunity PASS');

// Fixed levels cannot be resurrected by a recalculated EMA or a different prior pivot.
{const terminal=new Map(),p={side:1,pivot:123,previousPivot:100,id:'a',entry:100,sl:98,tp1:110},at=1700000000000;
assert.equal(filterLifecycle([],{plans:[],watch:[{...p,expired:true,reason:'Bỏ lỡ'}]},terminal,at,'1h').watch[0].expired,true);
assert.equal(filterLifecycle([],{plans:[{...p,id:'b',previousPivot:90}],watch:[]},terminal,at+1000,'1h').plans.length,0);
assert.equal(filterLifecycle([],{plans:[{...p,pivot:124}],watch:[]},terminal,at+1000,'1h').plans.length,1);
assert.equal(filterLifecycle([{...p,state:'WAIT'}],{plans:[],watch:[{...p,expired:true}]},new Map(),at,'1h').watch.length,0);
const fixed={...p,state:'WAIT',zone:{low:98,high:102},created:at,atr:2};const end=mergePlans([fixed],[],104,at+60000,104,[{t:at,end:at+30000,c:104,h:111,l:99}]);assert.equal(end[0].state,'END');assert.match(end[0].endReason,/TP1/)}
console.log('R1.4 terminal opportunity memory and fixed plan historical range PASS');
