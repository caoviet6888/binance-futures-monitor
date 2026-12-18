const horizons=[1,4,12,24],bands=[.15,.30,.55,.8],rates=[25,25,20,15,10,5]
async function settle(db,data,now){
 const pending=(await db.prepare('SELECT slot,anchor,prices FROM outlook WHERE anchor BETWEEN ? AND ?').bind(now-32*hour,now).all()).results
 const bars=coins.map(k=>new Map((data?.[k]?.bars?.[0]||[]).filter(x=>Array.isArray(x)&&finite(x[0])&&x[0]>0&&x[1]<=now).map(([p,t])=>[t,p])))
 const updates=[]
 for(const row of pending){
  const prices=JSON.parse(row.prices)
  for(const [i,map] of bars.entries())for(const h of [0,...horizons]){
   const p=map.get(row.anchor+h*hour)
   if(p)(prices[coins[i]]??={})[h]??=p
  }
  const json=JSON.stringify(prices)
  if(json!==row.prices)updates.push(db.prepare('UPDATE outlook SET prices=? WHERE slot=? AND prices=?').bind(json,row.slot,row.prices))
 }
 updates.push(db.prepare('DELETE FROM outlook WHERE created<?').bind(now-720*hour))
 await db.batch(updates)
}
function scoreOutlook(rows,now){
 const stats=()=>({n:0,hit:0,missing:0,waiting:0})
 const tally=Object.fromEntries(coins.map(k=>[k,horizons.map(stats)])),factors=rates.map(stats),recent=[]
 for(const row of rows){
  const prices=JSON.parse(row.prices),plan=JSON.parse(row.predictions)
  const detail={}
  for(const k of coins){
   const a=prices[k]||{},p=plan[k]
   const results=horizons.map((h,i)=>{
    const t=tally[k][i],due=row.anchor+h*hour
    if(!a[0]||!a[h]){
     const status=now-(a[0]?due:row.anchor)>8*hour?'missing':'waiting'
     t[status]++
     return {status}
    }
    const pct=100*(a[h]/a[0]-1),dir=Math.abs(pct)<=bands[i]+1e-10?0:Math.sign(pct)
    t.n++;if(dir===p.d[i])t.hit++
    if(i===0)p.parts.forEach((v,j)=>{
     if(finite(v)&&Math.abs(v)>=.2){factors[j].n++;if(Math.sign(v)===dir)factors[j].hit++}
    })
    return {status:dir===p.d[i]?'hit':'miss',pct,price:a[h],dir}
   })
   detail[k]={...p,base:a[0]||null,results}
  }
  if(recent.length<48)recent.push({slot:row.slot,created:row.created,anchor:row.anchor,detail})
 }
 // Limit deviations to two percentage points. Preserve the total and all insufficient factors.
 const shift=factors.map(s=>s.n<60?0:s.hit/s.n>=.6?1:s.hit/s.n<=.4?-1:0)
 const plus=shift.filter(x=>x>0).length,minus=shift.filter(x=>x<0).length
 const suggested=rates.map((w,i)=>w+(shift[i]===1?2*Math.min(1,minus/plus):shift[i]===-1?-2*Math.min(1,plus/minus):0))
 return {horizons,bands,tally,factors,rates,suggested,recent,now}
}
async function outlook(req,db){
 const now=Date.now()
 if(req.method==='GET'){
  const rows=(await db.prepare('SELECT * FROM outlook WHERE created>=? ORDER BY slot DESC LIMIT 721').bind(now-hour*720).all()).results
  const report=scoreOutlook(rows,now)
  const scans=(await db.prepare('SELECT sym,slot,score FROM scans WHERE stamp>=?').bind(now-721*hour).all()).results
  const briefs=(await db.prepare('SELECT slot FROM briefs ORDER BY slot DESC LIMIT 26').all()).results
  report.review=review8(rows,scans,briefs,now)
  report.memory=(await db.prepare('SELECT o.slot,b.body FROM outlook o JOIN briefs b ON o.slot=b.slot ORDER BY o.slot DESC LIMIT 48').all()).results.map(({slot,body})=>{
   const b=JSON.parse(body)
   return {slot,title:b.title,events:b.events.map(x=>({fact:x.fact,url:x.url}))}
  })
  return reply(report)
 }
 if(req.method!=='POST'||req.headers.get('X-Bot12')!=='scan'||req.headers.has('origin')||req.headers.has('oai-authenticated-user-id'))return reply({},403)
 const b=await req.json()
 if(!Number.isInteger(b?.slot))return reply({},400)
 const brief=await db.prepare('SELECT slot,created FROM briefs WHERE slot=(SELECT MAX(slot) FROM scans)').first()
 if(!brief||brief.slot!==b.slot||now-brief.created>hour)return reply({error:'Cần bản tin mới nhất'},409)
 const scans=(await db.prepare('SELECT sym,info,stamp FROM scans WHERE slot=?').bind(b.slot).all()).results
 const past=(await db.prepare('SELECT * FROM outlook WHERE created>=? AND slot<? ORDER BY slot DESC LIMIT 721').bind(now-720*hour,b.slot).all()).results
 const weights=scoreOutlook(past,now).suggested
 const predictions={}
 for(const k of coins){
  const s=scans.find(x=>x.sym===k),p=b[k]
  if(!s||now-s.stamp>hour*1.6)return reply({},409)
  if(!Array.isArray(p?.d)||p.d.length!==4||!p.d.every(x=>[-1,0,1].includes(x))||typeof p.why!=='string'||p.why.trim().length<10||p.why.length>400)return reply({error:k},400)
  const parts=JSON.parse(s.info).parts??[]
  predictions[k]={d:p.d,why:p.why,parts,trial:trial8(parts,weights)}
 }
 const anchor=(Math.floor(now/60000)+2)*60000-1
 const saved=await db.prepare('INSERT OR IGNORE INTO outlook(slot,created,anchor,predictions) VALUES(?,?,?,?)').bind(b.slot,now,anchor,JSON.stringify(predictions)).run()
 return reply({slot:b.slot,inserted:!!saved.meta.changes})
}
