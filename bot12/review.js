// Paired comparisons only. CHIEF is a snapshot, not a horizon-specific forecast.
function review8(rows,scans,briefs,now){
 const idx=new Map()
 for(const row of scans){
  if(!idx.has(row.slot))idx.set(row.slot,{})
  idx.get(row.slot)[row.sym]=row.score
 }
 const published=new Set(briefs.map(b=>b.slot)),plans=new Set(rows.map(r=>r.slot))
 const last=Math.floor(now/hour)-1
 const start=Math.max(last-23,Math.min(...idx.keys(),last+1))
 const gaps=[]
 for(let slot=start;slot<=last;slot++){
  const scan=idx.get(slot)||{}
  const missing=coins.filter(k=>!(k in scan)).map(k=>k.slice(0,-4))
  if(!published.has(slot))missing.push('tin')
  if(!plans.has(slot))missing.push('dự báo')
  if(missing.length)gaps.push({slot,missing})
 }
 const metric=()=>({n:0,ai:0,chief:0,flat:0,disagree:0,aiOnly:0,chiefOnly:0,trialN:0,trialHits:0,originalHits:0})
 const paired=Object.fromEntries(['ALL',...coins].map(k=>[k,horizons.map(metric)]))
 const misses=[]
 for(const row of rows){
  const prices=JSON.parse(row.prices),plan=JSON.parse(row.predictions)
  for(const k of coins){
   const s=idx.get(row.slot)?.[k],a=prices[k],p=plan[k]
   if(!finite(s)||!a?.[0]||!p)continue
   const chief=s>=60?1:s<=40?-1:0
   horizons.forEach((h,i)=>{
    if(!a[h]||row.anchor+h*hour>now)return
    const pct=100*(a[h]/a[0]-1),truth=Math.abs(pct)<=bands[i]+1e-10?0:Math.sign(pct)
    const ai=p.d[i]
    for(const m of [paired.ALL[i],paired[k][i]]){
     m.n++;if(ai===truth)m.ai++;if(chief===truth)m.chief++;if(!truth)m.flat++
     if(ai!==chief){m.disagree++;if(ai===truth)m.aiOnly++;if(chief===truth)m.chiefOnly++}
     if(i===0&&finite(p.trial?.score)){
      m.trialN++;if(chief===truth)m.originalHits++
      const v=p.trial.score
      if((v>=60?1:v<=40?-1:0)===truth)m.trialHits++
     }
    }
    if(ai!==truth)misses.push({sym:k,h,ai,truth,pct,chief,at:row.anchor+h*hour})
   })
  }
 }
 return {paired,gaps,expected:last-start+1,misses:misses.sort((a,b)=>b.at-a.at).slice(0,5)}
}
function trial8(parts,weights){
 if(parts.length!==6||weights.every((w,i)=>w===rates[i]))return null
 const a=parts.map((v,i)=>({key:['t','n','w','m','f','f'][i],v,w:weights[i]}))
 const score=evaluate(a).score
 return finite(score)?{score,weights}:null
}
