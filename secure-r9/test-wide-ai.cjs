const fs=require('fs'),assert=require('assert'),html=fs.readFileSync('secure-r9/dist/index.html','utf8'),mod=fs.readFileSync('secure-r9/live-priority-r176.mjs','utf8')
function fn(name,s=html){let i=s.indexOf('function '+name+'('),j=s.indexOf('{',i),n=1;if(i<0)throw Error(name);while(n&&++j<s.length){if(s[j]==='{')n++;if(s[j]==='}')n--}return s.slice(i,j+1)}
const window={},cache=new Map(),dirTFAllowedR44=()=>true,route274=()=>true,span239=()=>300000,ema=(a,k)=>{let x=a[0];return a.map(y=>(x+=(y-x)*2/(k+1)))},count256=()=>{},active=true,quotes=new Map(),crossHits248=new Map(),crossRetired248=new Set(),crossIdentity248=()=>1,triQuoteR176=(_,n,q)=>q,freshQuoteR178=(_,q)=>q,localStorage={getItem:()=>null},setInterval=()=>{}
eval(html.split('<script id="vietWaveR164Script">')[1].split('</script>')[0])
eval(['arcR182','hollowSideR183','hollowTurnR183','liveBar252','candidate252','candidate253','indicators253','emaPreSignal265b','waveCrossR164','buildLocked251','crossRowsR165','scanPaperSourcesR182'].map(n=>fn(n)).join('\n')+fn('pivots',html.slice(html.indexOf('id="vr30engine"')))+fn('paperFleetR182',mod))
assert.equal(window.vietWaveR164.scan,undefined)
assert.equal(window.vietWaveR164.list().length,0)
assert(!fn('scanPaperSourcesR182').includes('vietWaveR164'))
assert(fn('splitLoopR165').includes('waveCrossR164(item,z,now)'))
assert(fn('evalEma265b').includes('waveCrossR164(item,z,now)'))
const examples=[];
let now=Date.now(),sym='BTCUSDT',tf='5m',span=300000,t=Math.floor(now/span)*span
for(let d of [1,-1])for(let id of ['macd','ema']){
window.vietLiveFootprintR150={snapshot:()=>({'30s':{complete:true,last:now,delta:100*d}})};let fleet=paperFleetR182({});window.autoTradeR1={fleet};crossHits248.clear()
let found=false,native=0
outer:for(let len=4;len<=35;len++)for(let j=1;j<=280;j++){
let prices=Array.from({length:120},(_,i)=>100+d*(i<120-len?0:-Math.min(i-119+len,len-(d===1?2:0))*1.1))
if(d===-1){prices[117]=prices[116];prices[118]=prices[117]+2;prices[119]=prices[118]+2}
let k=prices.map((p,i)=>[t+(i-120)*span,p,p+(d===1?2.8:.9),p-(d===1?.9:2.8),p,1,t+(i-119)*span-1,100,0,0,d>0?90:10])
k[90][d===1?3:2]=100-d*(1.1*(len-(d===1?2:0))+.4);let p=prices.at(-1)+d*j*.02,q={at:now,p},snap={at:now,bar:[t,prices.at(-1),Math.max(p,prices.at(-1)),Math.min(p,prices.at(-1)),p,1,t+span-1]}
const item={closed252:k,value:{sym,tf},selected252:true}
const z=(id==='macd'?indicators253(k,q,now,tf,1.0,false,true,false):emaPreSignal265b(k,snap,now,1.0)).out.find(z=>z.side===d)
if(!z)continue
native++;window.vietThresholdR173=()=>75
if(!waveCrossR164(item,z,now))continue
assert(!waveCrossR164(item,{...z,close:now-6000},now))
assert(!waveCrossR164(item,{...z,hist183:null},now))
for(const fail of id==='macd'?[{macd184:.49}]:[{ema184:.99},{pct184:.29}])assert(!waveCrossR164(item,{...z,...fail},now))
assert(waveCrossR164(item,{...z,...(id==='macd'?{ema184:null,pct184:null}:{macd184:null})},now))
const savedApi=window.vietWaveR164;
for(const [api,expected] of [[null,null],[{review:()=>{throw Error('offline')}},null],[{review:()=>({score:1,coverage:5,side:d,owners:[z.kind]})},1]]){
 window.vietWaveR164=api;const copy={...z};assert(waveCrossR164(item,copy,now));assert.equal(copy.wideAI.score,expected)
}
window.vietWaveR164=savedApi;
assert(!waveCrossR164(item,{...z,hist183:[-4,-3,-3,-1]},now))
window.vietThresholdR173=()=>100;assert(waveCrossR164(item,{...z},now));window.vietThresholdR173=()=>75
quotes.set(sym,q);const v=buildLocked251({...z,sym,tf,detectedAt:now},q,now)
crossHits248.set(1,{...v,wideAI:null});scanPaperSourcesR182();assert.equal(fleet.report(id==='macd'?'02':'03').open,0)
crossHits248.set(1,v);scanPaperSourcesR182();scanPaperSourcesR182()
let rows=crossRowsR165([v],[],id,d,now,()=>true);assert.equal(rows.length,1);assert(rows[0].source.includes('VÒNG LỚN'));assert.equal(fleet.enabled(),false);assert.equal(fleet.report(id==='macd'?'02':'03').open,0)
examples.push({v,item,snap,quote:q,id});console.log(id,d,'PASS',z.wideAI.score,len,j);found=true;break outer
}
assert(found,id+' '+d+' no native signal approved')
}

{
 const at=Date.now(),old={id:'prior',sym,at:at-2000,last:at-2000,stamp:at-2000,side:1,entry:100,mark:100,left:1,sl:99,targets:[101],next:0,pnl:0};
 const saved={enabled:true,wallets:{'03':{orders:[old],n:1}}};
 const timers=[],storage={getItem:key=>key==='viet.fleet.paper.v1'?JSON.stringify(saved):null,setItem(){}};
 const create=Function('localStorage','setInterval','document','return '+fn('paperFleetR182',mod))(storage,f=>timers.push(f),{hidden:true});
 const desk=Function('localStorage','return '+fn('paperDesk06',mod))(storage)();
 const fleet=create(desk);
 assert.equal(fleet.enabled(),false);
 for(let i=1;i<=10;i++)assert.strictEqual(fleet.take(String(i).padStart(2,'0'),sym,{side:1,tf},100,at,'new'),false);
 desk.enable(true);assert(!desk.summary().online);
 assert(!desk.feed({sym,id:'new',tf,side:1,entry:100,tp:[101,102,103],sl:99,at,stamp:at}).order);
 assert.equal(fleet.report('03').open,1);
 fleet.record(sym,102,at);timers[0]();
 assert.equal(fleet.report('03').list[0].end,'TP1');
 console.log('Private wallets OFF after saved ON, 01-10 and 06B reject new entries, existing TP retained');
}
for(const live of [-1,-2,-4])assert.equal(hollowSideR183([-3,-4,-3,-2,live]),1);
assert.equal(hollowSideR183([2,1,3,4,2]),-1);
for(const v of [/* broken sequences */[-2,-4,-4,-1,-2],[-3,-4,-3,-2,0],[-3,-4,-3,-2,1],[2,1,3,4,4],[2,1,3,4,5],[2,1,3,4,-1],[2,1,3,4,NaN]])assert.equal(hollowSideR183(v),0);
assert(!html.includes('function probe256(')&&!html.includes('function emaPreProbe265b('));
console.log('Two hollow bars and continuing live window PASS');

;(async()=>{
 const {signalIdentity}=await import('./worker.mjs');
 const q=()=>({checked:true}),validRelayKey=()=>true,bot07RelayBusy18=false,alertAfter=0,
 earlyAfterR178=now+20000,alertPrefs249=new Set(['ema','macd']),botMask249=alertPrefs249,
 earlySeenR178=new Set(),earlyStatsR178=new Map(),sentEntryR182=new Map(),
 crossStatus248=()=>({done:false}),wasSent237=()=>false,rememberAlert=()=>{},msgs=[],
 sendRelay=(id,text)=>msgs.push({id,text}),coreFaultR179=(_,e)=>{throw e};
 let alertBusy=false,live;
 const coreBridgeR179={snap:()=>live};
 eval(fn('earlyWarningR178'));
 for(const {v,item,snap,quote,id} of examples){
  item.value.atr=1;cache.set(sym+' '+tf,item);crossHits248.set(1,v);msgs.length=0;
  window.vietLiveFootprintR150={snapshot:()=>({'30s':{complete:true,last:now,delta:100*v.side}})};
  const wrong=quote.p+100;
  live={...snap,bar:[t,wrong,wrong,wrong,wrong,1,t+span-1]};quotes.set(sym,{at:now,p:wrong});
  earlyWarningR178(now);await new Promise(setImmediate);assert.equal(msgs.length,0);
  window.vietWaveR164=id==='ema'?null:{review:()=>({side:v.side,owners:[v.kind],score:1,coverage:5})};
  live=snap;quotes.set(sym,quote);earlyWarningR178(now);await new Promise(setImmediate);
  assert.equal(msgs.length,1);assert.equal(signalIdentity(msgs[0])?.key,msgs[0].id);assert(msgs[0].text.includes(id==='ema'?'chưa có điểm':'1/100'));
  earlyWarningR178(now);await new Promise(setImmediate);assert.equal(msgs.length,1);
  assert.equal(msgs[0].id.split(':').at(-1),String(v.waveAt))
  const widths=(m,e,p)=>signalIdentity({...msgs[0],text:msgs[0].text.replace(/\nMACD .* ATR .*%/,'\nMACD '+m+' ATR · EMA '+e+' ATR · '+p+'%')})
  assert(widths(...(id==='macd'?[.5,'—','—']:['—',1,.3])))
  assert(!widths(...(id==='macd'?[.49,2,1]:[1,.99,1])))
  if(id==='ema')assert(!widths(1,2,.29))
  const proof=h=>signalIdentity({...msgs[0],text:msgs[0].text.replace(/Histogram [^\n]+/,'Histogram '+h.join(' → '))})
  assert(proof(v.side===1?[-5,-4,-3,-2,-1]:[1,2,3,4,3,2]))
  assert(!proof(v.side===1?[-5,-4,-3,-2,1,-1]:[1,2,3,4,-1,2,1]))
 }
 console.log('02/03 Telegram mock: LIVE reversal, accepted messages and dedupe PASS');
})().catch(e=>{console.error(e);process.exitCode=1});

// All fixtures pass the same candle pattern and both width filters.
// Only the selected line's direction should decide which bot emits.
for(const side of [1,-1]){
 const len=side===1?10:11;
 const prices=Array.from({length:120},(_,i)=>100-side*Math.max(0,Math.min(i-119+len,len-(side===1?2:0)))*1.1);
 if(side<0){prices[117]=prices[116];prices[118]=prices[117]+2;prices[119]=prices[118]+2}
 const verify=(values,expected)=>{
  const slow=ema(values,26),dif=ema(values,12).map((v,i)=>v-slow[i]),sig=ema(dif,9);
  assert.equal(hollowSideR183(dif.map((v,i)=>v-sig[i]).slice(-5)),side);
  assert(arcR182(dif,sig,side,1,'MACD_TOUCH',true).ok);
  assert(arcR182(ema(values,9),ema(values,20),side,1,'EMA',true).ok);
  const bars=values.map((p,i)=>[t+(i-values.length+1)*span,p,p,p,p,1,t+(i-values.length+2)*span-1]);
  const actual=['MACD','EMA'].filter(kind=>hollowTurnR183(bars,1,kind,{p:values.at(-1),at:now}));
  assert.deepEqual(actual,expected);
 };
 verify(prices.concat(prices.at(-1)),[]);
 verify(prices.concat(prices.at(-1)+(side>0?1.5:-3.7)),['MACD']);
 verify(prices.concat(prices.at(-1)+(side>0?2.6:-5)),['MACD','EMA']);
 verify(Array(100).fill(100).concat(side===1?
 [103,105,108,109,112,113,113,115,116,112,113,112,108,108,108,103,100,101,103,103,104.69]:
 [100,98,96,93,97,96,95,93,90,87,91,90,95,94,97,102,101,99,100,104,98.91]),['EMA']);
}
console.log('Independent DIF and EMA9 turn checks for LONG/SHORT PASS');
assert.equal(hollowSideR183([-5,-4,-3,-2,-1]),1)
assert.equal(hollowSideR183([1,2,3,4,2]),-1)
assert.equal(hollowSideR183([2,1,3,4,2,1]),-1)
assert.equal(hollowSideR183([-3,-4,-3,-2,-3,-1]),1)
assert.equal(hollowSideR183([-3,-4,-3,-2,1,-1]),0)
assert.equal(hollowSideR183([2,1,3,4,0,2,1]),0)
for(const side of [1,-1]){
 const prices=Array.from({length:120},(_,i)=>100-side*Math.min(Math.max(i-104,0),13)*1.1)
 if(side<0){prices[117]=prices[116];prices[118]=prices[117]+2;prices[119]=prices[118]+2}
 const hits={MACD:[],EMA:[]}
 for(let j=0;j<9;j++){
  const p=prices.at(-1)+side*(j<4?-.1:2.0)
  prices.push(p)
  const bars=prices.map((v,i)=>[t+(i-120)*span,v,v,v,v,1,t+(i-119)*span-1])
  for(const kind of Object.keys(hits)){
   const z=hollowTurnR183(bars,1,kind,{p,at:bars.at(-1)[0]+1})
   if(z)hits[kind].push([j,z.waveAt,z.bar183])
  }
 }
 for(const rows of Object.values(hits)){
  assert(rows.length&&rows.every(([,start,bar])=>bar>start))
  assert.equal(new Set(rows.map(r=>r[1])).size,1)
 }
 assert(hits.MACD.length>=2)
 assert(hits.EMA[0][0]>hits.MACD[0][0])
 console.log('Delayed line turn and stable wave ID',side,'PASS')
}
// Exercise the actual scanner with one narrow indicator, not just the relay.
for(const target of ['MACD','EMA']){
 let found=false
 outer:for(const len of [8,12,18,30,45,65])for(const bump of [1,2,3,5,8,10])for(const atr of [.25,.5,1,1.5,2,3,4,5,6]){
  const prices=Array.from({length:120},(_,i)=>1000-Math.min(len-2,Math.max(0,i-119+len))*1.1)
  prices.push(prices.at(-1)+bump)
  const bars=prices.map((p,i)=>[t+(i-120)*span,p,p,p,p,1,t+(i-119)*span-1])
  const q={at:now,p:prices.at(-1)}
  const z=hollowTurnR183(bars,atr,target,q)
  if(!z)continue
  if(target==='MACD'?z.ema184>=1&&z.pct184>=.3:z.macd184>=.5)continue
  const diag={}
  assert.equal(hollowTurnR183(bars,atr,target==='MACD'?'EMA':'MACD',q,diag),null)
  assert.match(diag.reason,/chưa đạt/)
  console.log('Independent scanner PASS',target,z.macd184,z.ema184,z.pct184)
  found=true;break outer
 }
 assert(found,target)
}
