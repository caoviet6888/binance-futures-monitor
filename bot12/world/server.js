
const globalCache=new Map()
async function globalFeed(url){
 const k=url.searchParams.get('id')
 if(!instruments.some(x=>x[0]===k))return reply({},400)
 const mem=globalCache.get(k)
 if(mem&&Date.now()-mem.at<(contract(k)?120000:3600000))return reply(mem.rows)
 try{
 const r=await fetch(contract(k)?api+'klines?symbol='+k+'&interval=1h&limit=100':'https://fred.stlouisfed.org/graph/fredgraph.csv?id='+k,{signal:AbortSignal.timeout(18000)})
 if(!r.ok)throw Error()
 const rows=contract(k)?parseHourly(await r.json(),Date.now()):parseDaily(await r.text())
 globalCache.set(k,{at:Date.now(),rows});return reply(rows)
 }catch{return reply({},503)}
}
