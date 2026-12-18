// Public Binance Futures M5. Close boundary = first millisecond of next bar.
const at=Date.now(),step=300000
async function collect(sym){
 for(let i=0;i<2;i++){
  try{
   const r=await fetch('https://fapi.binance.com/fapi/v1/klines?symbol='+sym+'&interval=5m&limit=500',{redirect:'error',signal:AbortSignal.timeout(14000)})
   if(!r.ok)continue
   const bars=(await r.json()).filter(b=>b[6]<at).map(b=>[b[6]+1,+b[4]])
   if(bars.length&&at-bars.at(-1)[0]<2*step)return [sym,bars]
  }catch{}
 }
 return [sym,[]]
}
const bars=Object.fromEntries(await Promise.all(['BTCUSDT','ETHUSDT','SOLUSDT'].map(collect)))
console.log(JSON.stringify({at,bars}))
