export const instruments=[
 ['XAUUSDT','Vàng','Vàng','USDT'],['CLUSDT','Dầu WTI','Dầu','USDT'],['BZUSDT','Dầu Brent','Dầu','USDT'],
 ['SP500','S&P 500','CK Mỹ','điểm'],['NASDAQCOM','Nasdaq Composite','CK Mỹ','điểm'],['DJIA','Dow Jones','CK Mỹ','điểm'],
 ['DTWEXBGS','USD diện rộng','USD','điểm'],['DEXKOUS','USD / KRW','USD','KRW'],
 ['DCOILWTICO','WTI giao ngay','Dầu','USD/thùng'],['DCOILBRENTEU','Brent giao ngay','Dầu','USD/thùng'],
 ['SPYUSDT','SPY','CK Mỹ','USDT'],['QQQUSDT','QQQ','CK Mỹ','USDT'],['NVDAUSDT','Nvidia','CK Mỹ','USDT'],['AAPLUSDT','Apple','CK Mỹ','USDT'],['TSLAUSDT','Tesla','CK Mỹ','USDT'],
 ['USDJPYUSDC','USD / JPY','USD','JPY/USD'],['EURUSDUSDC','EUR / USD','USD','USD/EUR']
]
export const contract=k=>/USD[TC]$/.test(k)
export function parseDaily(csv){
 const rows=csv.trim().split(/\r?\n/).slice(-90).map(l=>l.split(',')).filter(([d,v])=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&Number.isFinite(+v)&&+v>0).map(([d,v])=>[Date.parse(d),+v])
 if(rows.length<2||rows.some(([d],i)=>i&&d<=rows[i-1][0]))throw Error('CSV')
 return rows.slice(-45)
}
export function parseHourly(bars,now){
 const points=bars.filter(x=>Array.isArray(x)&&+x[6]<now).map(x=>[+x[6],+x[4]])
 if(points.length<2||points.some(([t,v],i)=>!Number.isFinite(t+v)||v<=0||i&&t<=points[i-1][0]))throw Error('H1')
 return points.slice(-49)
}
export function movement(rows,period,isHour){
 const [t,p]=rows.at(-1),old=rows[rows.length-1-period]
 if(!old||isHour&&t-old[0]!==period*3600000)return null
 return 100*(p/old[1]-1)
}
export function relation(series,benchmark,step){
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
