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
const context=await Promise.all(symbols.map(async s=>{
 const arr=await get('klines?symbol='+s+'&interval=1h&limit=50')
 const bars=Array.isArray(arr)?arr.filter(b=>b[6]<now).map(b=>[+b[4],b[6]]):[]
 const last=bars.at(-1)
 const diff=n=>last&&now-last[1]<3900000&&last[1]-bars.at(-n-1)?.[1]===n*3600000?+(100*(last[0]/bars.at(-n-1)[0]-1)).toFixed(3):null
 const t=ok.find(x=>x.symbol===s)
 return {symbol:s,ticker:t?simple(t):null,lastClosed:last||null,pct1h:diff(1),pct4h:diff(4)}
}))
console.log(JSON.stringify({now,context,usdt50m:{count:pool.length,up:pool.filter(x=>x.priceChangePercent>0).length,down:pool.filter(x=>x.priceChangePercent<0).length,movers:movers.map(simple)}}))
