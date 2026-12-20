const fs=require('fs'),assert=require('assert'),html=fs.readFileSync('secure-r9/dist/index.html','utf8'),mod=fs.readFileSync('secure-r9/live-priority-r176.mjs','utf8')
function fn(name,s=html){let i=s.indexOf('function '+name+'('),j=s.indexOf('{',i),n=1;if(i<0)throw Error(name);while(n&&++j<s.length){if(s[j]==='{')n++;if(s[j]==='}')n--}return s.slice(i,j+1)}
const window={},cache=new Map(),dirTFAllowedR44=()=>true,route274=()=>true,span239=()=>300000,ema=(a,k)=>{let x=a[0];return a.map(y=>(x+=(y-x)*2/(k+1)))},count256=()=>{},active=true,quotes=new Map(),crossHits248=new Map(),crossRetired248=new Set(),crossIdentity248=()=>1,triQuoteR176=(_,n,q)=>q,freshQuoteR178=(_,q)=>q,localStorage={getItem:()=>null},setInterval=()=>{}
eval(html.split('<script id="vietWaveR164Script">')[1].split('</script>')[0])
eval(html.slice(html.indexOf('const funnelLimits254='),html.indexOf('});',html.indexOf('const funnelLimits254='))+3).replace('const ','var ')+html.slice(html.indexOf('const crossBand257='),html.indexOf('function previousDepth261')).replaceAll('const ','var ')+['previousDepth261','band257','probe256','emaPreProbe265b','liveBar252','candidate252','candidate253','indicators253','emaPreSignal265b','waveCrossR164','buildLocked251','crossRowsR165','scanPaperSourcesR182'].map(n=>fn(n)).join('\n')+fn('pivots',html.slice(html.indexOf('id="vr30engine"')))+fn('paperFleetR182',mod))
assert.equal(window.vietWaveR164.scan,undefined)
assert.equal(window.vietWaveR164.list().length,0)
assert(!fn('scanPaperSourcesR182').includes('vietWaveR164'))
assert(fn('splitLoopR165').includes('waveCrossR164(item,z,now)'))
assert(fn('evalEma265b').includes('waveCrossR164(item,z,now)'))
let now=Date.now(),sym='BTCUSDT',tf='5m',span=300000,t=Math.floor(now/span)*span
for(let d of [1,-1])for(let id of ['macd','ema']){
window.vietLiveFootprintR150={snapshot:()=>({'30s':{complete:true,last:now,delta:100*d}})};let fleet=paperFleetR182({});window.autoTradeR1={fleet};crossHits248.clear()
let found=false,native=0
outer:for(let len=4;len<=23;len++)for(let j=1;j<=280;j++){
let prices=Array.from({length:120},(_,i)=>100+d*(i<120-len?0:-(i-119+len)*.6))
let k=prices.map((p,i)=>[t+(i-120)*span,p,p+(d===1?2.8:.9),p-(d===1?.9:2.8),p,1,t+(i-119)*span-1,100,0,0,d>0?90:10])
k[90][d===1?3:2]=100-d*(.6*len+.4);let p=prices.at(-1)+d*j*.02,q={at:now,p},snap={at:now,bar:[t,prices.at(-1),Math.max(p,prices.at(-1)),Math.min(p,prices.at(-1)),p,1,t+span-1]}
const item={closed252:k,value:{sym,tf},selected252:true}
const z=(id==='macd'?indicators253(k,q,now,tf,1.8,false,true,false):emaPreSignal265b(k,snap,now,1.8)).out.find(z=>z.side===d)
if(!z)continue
native++;window.vietThresholdR173=()=>75
if(!waveCrossR164(item,z,now))continue
assert(!waveCrossR164(item,{...z,close:now-6000},now))
assert(!waveCrossR164(item,{...z,currentGap255:.0001},now))
assert(!waveCrossR164(item,{...z,remaining255:.59},now))
window.vietThresholdR173=()=>100;assert(!waveCrossR164(item,{...z},now));window.vietThresholdR173=()=>75
quotes.set(sym,q);const v=buildLocked251({...z,sym,tf,detectedAt:now},q,now)
crossHits248.set(1,{...v,wideAI:null});scanPaperSourcesR182();assert.equal(fleet.report(id==='macd'?'02':'03').open,0)
crossHits248.set(1,v);scanPaperSourcesR182();scanPaperSourcesR182()
let rows=crossRowsR165([v],[],id,d,now,()=>true);assert.equal(rows.length,1);assert(rows[0].source.includes('VÒNG LỚN'));assert.equal(fleet.enabled(),false);assert.equal(fleet.report(id==='macd'?'02':'03').open,0)
console.log(id,d,'PASS',z.wideAI.score,len,j);found=true;break outer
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
for(const kind of ['MACD','EMA']){
 const probe=(fraction,side=1)=>{
  const fast=[1,1,1,0,-2,-4,-5,-5+6*fraction],slow=[0,0,0,1,0,-1,-2,-2.01]
  return kind==='MACD'?probe256(fast,slow,100,kind,side):emaPreProbe265b(fast.map(v=>v+99),slow.map(v=>v+99),100,side)
 }
 assert.match(probe(.00000499).state,/^Dưới/)
 assert.match(probe(.000005).state,/^Đạt .*0,0005/)
 assert.match(probe(.000006).state,/^Đạt/)
 assert.match(probe(.031).state,/^Quá/)
 assert.match(probe(.000005,-1).state,/^Dưới/)
 assert.match(probe(kind==='MACD'?.0005:.005,-1).state,/^Đạt/)
 console.log(kind,'LONG 0.0005% boundary and SHORT thresholds PASS')
}
