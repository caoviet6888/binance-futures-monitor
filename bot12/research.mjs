// Public market context for the private AI brief. No credentials.
const origin='https://fapi.binance.com/fapi/v1/'
async function get(path){
 try{const r=await fetch(origin+path,{signal:AbortSignal.timeout(14000),redirect:'error'});return r.ok?await r.json():null}catch{return null}
}
const tick=await get('ticker/24hr'),now=Date.now()
const symbols=['BTCUSDT','ETHUSDT','SOLUSDT','XAUUSDT','CLUSDT','BZUSDT','SPYUSDT','QQQUSDT','USDJPYUSDC','EURUSDUSDC']
const ok=(Array.isArray(tick)?tick:[]).filter(x=>Math.abs(now-x.closeTime)<300000&&+x.lastPrice>0&&Number.isFinite(+x.priceChangePercent)&&+x.quoteVolume>0)
const pool=ok.filter(x=>/^[A-Z0-9]+USDT$/.test(x.symbol)&&+x.quoteVolume>=50000000).sort((a,b)=>b.priceChangePercent-a.priceChangePercent)
const movers=pool.length>=6?[...pool.slice(0,3),...pool.slice(-3)]:[]
const simple=x=>({symbol:x.symbol,last:+x.lastPrice,pct24:+x.priceChangePercent,volume:+x.quoteVolume,at:x.closeTime})
const history={}
const context=await Promise.all(symbols.map(async s=>{
 const arr=await get('klines?symbol='+s+'&interval=1h&limit=50')
 const bars=Array.isArray(arr)?arr.filter(b=>b[6]<now).map(b=>[+b[4],b[6]]):[]
 history[s]=bars.map(([price,t])=>[t,price])
 const last=bars.at(-1)
 const diff=n=>last&&now-last[1]<3900000&&last[1]-bars.at(-n-1)?.[1]===n*3600000?+(100*(last[0]/bars.at(-n-1)[0]-1)).toFixed(3):null
 const t=ok.find(x=>x.symbol===s)
 return {symbol:s,ticker:t?simple(t):null,lastClosed:last||null,pct1h:diff(1),pct4h:diff(4)}
}))
function relation(series,benchmark,step){
 const ref=new Map(benchmark),pairs=[]
 for(let i=1;i<series.length;i++){
  const [a,x]=series[i-1],[b,y]=series[i]
  if((step===3600000&&b-a!==step)||b<=a||b-a>step*7)continue
  const p=ref.get(a),q=ref.get(b)
  if(![x,y,p,q].every(v=>Number.isFinite(v)&&v>0))continue
  pairs.push([Math.log(y/x),Math.log(q/p),b])
 }
 const latest=pairs.pop(),sample=pairs.slice(-36),n=sample.length
 if(n<20||latest?.[2]!==series.at(-1)[0])return {n,r:null}
 const mean=i=>sample.reduce((s,p)=>s+p[i],0)/n,m=mean(0),k=mean(1)
 let xx=0,yy=0,xy=0
 for(const [x,y] of sample){xx+=(x-m)**2;yy+=(y-k)**2;xy+=(x-m)*(y-k)}
 if(xx<1e-14||yy<1e-14)return {n,r:null}
 const r=Math.min(1,Math.max(-1,xy/Math.sqrt(xx*yy)))
 return {n,r,move:latest[0],btc:latest[1],time:latest[2]}
}

const links={}
for(const k of symbols.slice(3)){
 const a=relation(history[k],history.BTCUSDT,3600000)
 links[k]={r:now-a.time<3900000?a.r:null,n:a.n}
}
console.log(JSON.stringify({now,context,links,usdt50m:{count:pool.length,up:pool.filter(x=>x.priceChangePercent>0).length,down:pool.filter(x=>x.priceChangePercent<0).length,movers:movers.map(simple)}}))
