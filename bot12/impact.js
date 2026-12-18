const m5=300000
function measureEvent(at,maps,stamp){
 // Never mix the candle straddling the announcement with either window.
 const before=Math.floor(at/m5)*m5,after=Math.ceil(at/m5)*m5
 const readings={}
 for(const k of coins){
  const prices=maps[k]
  const change=(a,b)=>prices.has(a)&&prices.has(b)?100*(prices.get(b)/prices.get(a)-1):null
  const pre=change(before-hour,before),short=change(after,after+3*m5),post=change(after,after+hour),long=change(after,after+4*hour)
  const past=[]
  for(let i=1;i<=12;i++){
   const v=change(before-(i+1)*hour,before-i*hour)
   if(finite(v))past.push(Math.abs(v))
  }
  past.sort((a,b)=>a-b)
  const normal=past.length===12?(past[5]+past[6])/2:null
  const multiple=normal>0&&finite(post)?Math.abs(post)/normal:null
  const sequence=!finite(pre)||!finite(post)?'':Math.abs(pre)<.005?'Trước tin gần như đi ngang':Math.abs(post)<.005?'Sau tin gần như đi ngang':pre*post<0?'Đảo chiều':Math.abs(post)>Math.abs(pre)?'Cùng chiều, mạnh hơn':'Cùng chiều, không mạnh hơn'
  readings[k]={pre,short,post,long,normal,multiple,sequence}
 }
 const returns=coins.map(k=>readings[k].post)
 const broad=returns.every(v=>finite(v)&&v>=.005)?'Cả ba mã cùng tăng':returns.every(v=>finite(v)&&v<=-.005)?'Cả ba mã cùng giảm':returns.every(finite)?'Ba mã chưa đồng thuận':'Chưa đủ dữ liệu 1 giờ'
 return {at,before,after,stamp,readings,broad}
}
function impactValid(data,now){
 return Number.isSafeInteger(data?.at)&&data.at<=now+30000&&now-data.at<600000&&coins.every(k=>{
  const a=data.bars?.[k]
  return Array.isArray(a)&&a.length>=2&&a.length<=500&&data.at-a.at(-1)?.[0]<2*m5&&a.every((b,i)=>Array.isArray(b)&&b.length===2&&Number.isSafeInteger(b[0])&&b[0]%m5===0&&b[0]<=data.at&&b[0]>data.at-501*m5&&(!i||b[0]>a[i-1][0])&&finite(b[1])&&b[1]>0)
 })
}
async function impactApi(req,db){
 const now=Date.now()
 if(req.method==='POST'){
  if(req.headers.get('X-Bot12')!=='scan'||req.headers.has('origin')||req.headers.has('oai-authenticated-user-id'))return reply({},403)
  const b=await req.json()
  if(!impactValid(b,now))return reply({error:'Thiếu nến M5 hoặc dữ liệu cũ'},400)
  const feed=await news().catch(()=>({items:[]}))
  const times=Object.fromEntries(feed.items.filter(x=>x.at<=b.at&&b.at-x.at<=42*hour).map(x=>[x.url,x.at]))
  const body=JSON.stringify({times,bars:Object.fromEntries(coins.map(k=>[k,b.bars[k]]))})
  const r=await db.prepare('INSERT INTO impact(id,stamp,body) VALUES(1,?,?) ON CONFLICT(id) DO UPDATE SET stamp=excluded.stamp,body=excluded.body WHERE excluded.stamp>impact.stamp').bind(b.at,body).run()
  return reply({saved:!!r.meta.changes,at:b.at})
 }
 if(req.method!=='GET')return reply({},405)
 const row=await db.prepare('SELECT stamp,body FROM impact WHERE id=1').first()
 if(!row)return reply({stamp:null,events:[]})
 const {times,bars}=JSON.parse(row.body)
 const maps=Object.fromEntries(coins.map(k=>[k,new Map(bars[k])]))
 const query=new URL(req.url).searchParams.get('at')
 if(query!==null){const at=Number(query);if(!Number.isSafeInteger(at)||at>now||at<row.stamp-42*hour)return reply({},400);return reply(measureEvent(at,maps,row.stamp))}
 const reports=(await db.prepare('SELECT body FROM briefs ORDER BY slot DESC LIMIT 24').all()).results
 const seen=new Set(),events=[]
 for(const r of reports)for(const e of JSON.parse(r.body).events){
  if(seen.has(e.url))continue
  seen.add(e.url)
  const at=e.publishedAt??times[e.url]
  const source=e.publishedAt?'Bài gốc':'RSS'
  if(!Number.isSafeInteger(at)||at>now||Math.abs(at-Date.parse(e.date))>38*hour){events.push({url:e.url,at:null});continue}
  events.push({url:e.url,source,...measureEvent(at,maps,row.stamp)})
 }
 for(const e of events)if(e.at)e.nearby=events.filter(o=>o.at&&o.url!==e.url&&Math.abs(o.at-e.at)<=hour).length
 return reply({stamp:row.stamp,events})
}
