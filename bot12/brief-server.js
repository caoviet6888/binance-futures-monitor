const evidenceKinds=['Chính thức','Báo chí','Đề xuất','Chưa xác minh']
function safeReport(b,now){
 const str=(v,n=900)=>typeof v==='string'&&v.trim().length>=3&&v.length<=n
 if(!b||!Number.isInteger(b.slot)||!Number.isInteger(b.observed)||b.observed>now+60000||now-b.observed>hour||!str(b.title,160)||!str(b.summary)||!str(b.global)||!str(b.counter)||!str(b.watch)||!str(b.discovery)||!Array.isArray(b.events)||b.events.length>5||!str(b.limits))return false
 if(!coins.every(k=>str(b.assets?.[k],500)))return false
 const urls=new Set()
 for(const item of b.events){
  if(item?.publishedAt!==undefined&&(!Number.isSafeInteger(item.publishedAt)||item.publishedAt>now||Math.abs(item.publishedAt-Date.parse(item.date))>38*hour))return false
  if(!str(item?.fact,450)||!str(item.impact,380)||!str(item.source,80)||!str(item.url,550)||!evidenceKinds.includes(item.kind)||!/^\d{4}-\d\d-\d\d$/.test(item.date)||!Number.isFinite(Date.parse(item.date))||Date.parse(item.date)>now+86400000)return false
  let u
  try{u=new URL(item.url)}catch{return false}
  if(u.protocol!=='https:'||u.username||u.password||!u.hostname.includes('.')||urls.has(u.href))return false
  urls.add(u.href)
 }
 return JSON.stringify(b).length<15000
}
async function handleBrief(req,env){
 const db=env?.DB
 if(!db)return reply({error:'Chưa có kho bản tin'},503)
 if(req.method==='GET'){
 const list=await db.prepare('SELECT slot,created,body FROM briefs ORDER BY slot DESC LIMIT 24').all()
 return reply({reports:list.results.map(x=>({...JSON.parse(x.body),created:x.created}))})}
 if(req.method!=='POST'||req.headers.get('X-Bot12')!=='scan'||req.headers.has('origin')||req.headers.has('oai-authenticated-user-id'))return reply({error:'Chỉ tác vụ nền được ghi'},403)
 const now=Date.now(),b=await req.json()
 if(!safeReport(b,now))return reply({error:'Bản tin sai định dạng hoặc dữ liệu đã cũ'},400)
 const scans=(await db.prepare('SELECT sym,stamp,score,weight FROM scans WHERE slot=? ORDER BY sym').bind(b.slot).all()).results
 if(!coins.every(k=>scans.some(x=>x.sym===k&&Math.abs(now-x.stamp)<hour*1.6)))return reply({error:'Chưa có đủ ba mã cho kỳ gần nhất'},409)
 const latest=await db.prepare('SELECT MAX(slot) AS slot FROM scans').first()
 if(latest.slot!==b.slot)return reply({error:'Đã có kỳ mới hơn'},409)
 const body=JSON.stringify({...b,scans})
 await db.batch([db.prepare('INSERT OR IGNORE INTO briefs(slot,created,body) VALUES(?,?,?)').bind(b.slot,now,body),db.prepare('DELETE FROM briefs WHERE created<?').bind(now-hour*24*30)])
 return reply(await db.prepare('SELECT slot,created FROM briefs WHERE slot=?').bind(b.slot).first())
}
