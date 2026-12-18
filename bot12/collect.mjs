// Public data only. Write one batch to stdout. No account access.
const base='https://fapi.binance.com/',symbols=['BTCUSDT','ETHUSDT','SOLUSDT']
const frames=['1m','5m','15m','1h','4h','1d','1w']
async function read(p){
 for(let i=0;i<2;i++){
  try{const r=await fetch(base+p,{signal:AbortSignal.timeout(11000),redirect:'error'})
   if(r.ok)return await r.json()
   if(r.status<500)return null
  }catch{}
 }
 return null
}
const data={}
for(const symbol of symbols){
 const [trades,oi,funding,...bars]=await Promise.all([
  'fapi/v1/aggTrades?symbol='+symbol+'&limit=1000',
  'futures/data/openInterestHist?symbol='+symbol+'&period=5m&limit=13',
  'fapi/v1/premiumIndex?symbol='+symbol,...frames.map((tf,i)=>'fapi/v1/klines?symbol='+symbol+'&interval='+tf+'&limit='+(i?100:500))].map(read))
 data[symbol]={trades:Array.isArray(trades)?trades.map(({p,q,m,T})=>({p,q,m,T})):[],oi,funding,bars:bars.map(list=>Array.isArray(list)?list.map(r=>[+r[4],r[6]]):[])}
}
console.log(JSON.stringify({at:Date.now(),data}))
