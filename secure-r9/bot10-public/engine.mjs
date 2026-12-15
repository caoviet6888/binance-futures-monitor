// BOT10 R1: standalone USD-M divergence scanner. Confirmed pivots only; no orders.
export const FRAMES=['1m','3m','5m','15m','30m','1h','2h','4h','6h','8h','12h','1d'];
export const span=tf=>Number(tf.slice(0,-1))*({m:60000,h:3600000,d:86400000}[tf.slice(-1)]||0);
// Accept only active Binance USDT perpetual contracts, including both TradFi classifications.
export function eligibleContracts(info){return (Array.isArray(info?.symbols)?info.symbols:[]).filter(s=>s?.status==='TRADING'&&s.quoteAsset==='USDT'&&['PERPETUAL','TRADIFI_PERPETUAL','TRADFI_PERPETUAL'].includes(String(s.contractType||'').toUpperCase())&&/^[A-Z0-9_]{2,30}USDT$/.test(s.symbol))}
export function symbolSuggestions(input,allowed,used=[],limit=12){const q=String(input||'').trim().toUpperCase(),skip=new Set(used);return [...allowed].filter(x=>!skip.has(x)&&(!q||x.includes(q))).sort((a,b)=>Number(!a.startsWith(q))-Number(!b.startsWith(q))||a.localeCompare(b)).slice(0,limit)}
export function resolveSymbol(input,allowed){const v=String(input).trim().toUpperCase();if(!v)return '';const full=v.endsWith('USDT')?v:v+'USDT';return /^[A-Z0-9_]{2,30}USDT$/.test(full)&&(!allowed||allowed.has(full))?full:null}
export function normalizeSymbols(input,allowed){return [...new Set(input.map(s=>resolveSymbol(s,allowed)).filter(Boolean))].slice(0,5)}
export function ema(a,n){let v=a[0];return a.map(x=>v+=(x-v)*2/(n+1))}
export function rsi(a,n=14){let g=0,l=0;return a.map((v,i)=>{if(!i)return null;const d=v-a[i-1];if(i<=n){g+=Math.max(d,0)/n;l+=Math.max(-d,0)/n;if(i<n)return null}else{g=(g*(n-1)+Math.max(d,0))/n;l=(l*(n-1)+Math.max(-d,0))/n}return g===0&&l===0?50:l===0?100:100-100/(1+g/l)})}
export function pivots(a,side){const p=[];for(let i=2;i<a.length-2;i++)if([i-2,i-1,i+1,i+2].every(j=>side*(a[j]-a[i])>0))p.push(i);return p}
export function parse(raw,tf,now){
 const dt=span(tf);if(!FRAMES.includes(tf)||!Array.isArray(raw))return null;
 const rows=raw.map(r=>({t:+r[0],o:+r[1],h:+r[2],l:+r[3],c:+r[4],end:+r[6],q:+r[7],buy:+r[10]}));
 if(rows.length<82||rows.some((r,i)=>!Object.values(r).every(Number.isFinite)||r.o<=0||r.c<=0||r.l<=0||r.h<Math.max(r.o,r.c)||r.l>Math.min(r.o,r.c)||r.q<0||r.buy<0||r.buy>r.q||r.end!==r.t+dt-1||(i&&r.t!==rows[i-1].t+dt)))return null;
 const closed=rows.filter(r=>r.end<now),live=rows.at(-1);if(closed.length<80||now-closed.at(-1).end>dt+15000||live.t>now+5000)return null;return {closed,live};
}
export function divergence(a,b,side,priceDiff,rs,macdFast,macdStd,cvd,atr,avgVol){
 const r=Number.isFinite(rs[a])&&Number.isFinite(rs[b])&&side*(rs[b]-rs[a])>=2;
 const m=side*(macdFast[b]-macdFast[a])>.015*atr||side*(macdStd[b]-macdStd[a])>.015*atr;
 const c=side*(cvd[b]-cvd[a])>.1*avgVol;
 return side*priceDiff<-.05*atr?{RSI:r,MACD:m,CVD:c}:{RSI:false,MACD:false,CVD:false}
}
export function candidateChecks(side,price,entry,sl,tp1,minRR=1.5){
 const risk=side*(entry-sl),reward=side*(tp1-entry),rr=risk>0?(reward-.0014*entry)/(risk+.0014*entry):null,issues=[];
 if(side*(price-sl)<=0)issues.push('Giá đã chạm / vượt SL');
 if(side*(tp1-price)<=0)issues.push('Giá đã chạm / vượt TP1');
 if(!Number.isFinite(rr)||rr<minRR)issues.push('RR ròng không đạt 1:1,5');
 return {rr,issues};
}
export function targetConfluence(side,entry,atr,barriers,targets){
 const levels=[...barriers].sort((u,v)=>side*(u-v)),nearest=levels[0];
 if(!Number.isFinite(nearest))return {nearest:null,em:null,next:null};
 const em=targets.find(z=>Math.abs(z.v-nearest)<=.8*atr)||null;
 let next=null;for(const level of levels){if(side*(level-nearest)<=.2*atr)continue;const z=targets.find(z=>Math.abs(z.v-level)<=.8*atr);if(z){next={barrier:level,ema:z.k,emaLevel:z.v};break}}
 return {nearest,em,next};
}
export function analyze(raw,tf,now,settings={}){
 const d=parse(raw,tf,now);if(!d)return {error:'Nến thiếu / sai / cũ',plans:[],watch:[]};
 const {closed:c,live}=d,cl=c.map(r=>r.c),lo=c.map(r=>r.l),hi=c.map(r=>r.h),n=c.length,last=c.at(-1),price=live.c;
 const tr=c.map((r,i)=>Math.max(r.h-r.l,i?Math.abs(r.h-c[i-1].c):0,i?Math.abs(r.l-c[i-1].c):0)),atr=tr.slice(-14).reduce((a,b)=>a+b,0)/14;
 if(!(atr>0))return {error:'ATR không hợp lệ',plans:[],watch:[]};
 const avg=c.slice(-20).reduce((a,r)=>a+r.q,0)/20,rs=rsi(cl),diff=(a,b)=>{const x=ema(cl,a),y=ema(cl,b);return x.map((v,i)=>v-y[i])},mf=diff(8,17),ms=diff(12,26);
 let running=0;const cv=c.map(r=>running+=2*r.buy-r.q),emas=[7,20,50,100,200].filter(k=>n>=k).map(k=>({k,v:ema(cl,k).at(-1)})),bbMean=cl.slice(-20).reduce((a,b)=>a+b,0)/20,bbStd=Math.sqrt(cl.slice(-20).reduce((a,b)=>a+(b-bbMean)**2,0)/20);
 const enabled=(settings.filters||['RSI','MACD','CVD']).filter(x=>['RSI','MACD','CVD'].includes(x)),min=Math.max(1,Math.min(3,Number(settings.min)||2)),plans=[],watch=[];
 for(const side of [1,-1]){
  const values=side===1?lo:hi,opposite=side===1?hi:lo,p=pivots(values,side),other=pivots(opposite,-side),b=p.at(-1);
  if(b==null||n-1-b>12)continue;
  let best=null;for(const a of p.slice(0,-1).reverse()){
   if(b-a<5||b-a>60)continue;
   const flags=divergence(a,b,side,values[b]-values[a],rs,mf,ms,cv,atr,avg),types=enabled.filter(k=>flags[k]);
   if(!types.length)continue;
   if(!best||types.length>best.types.length)best={a,b,types,flags};
  }
  if(!best)continue;
  const {a,types}=best,level=values[b],old=p.filter(i=>i<b-3&&Math.abs(values[i]-level)<=.65*atr),support=old.length?values[old.at(-1)]:null;
  const zone=support===null?null:{low:Math.min(support,level)-.1*atr,high:Math.max(support,level)+.1*atr,touches:old.length+1};
  const base={side,tf,types,pivot:c[b].t,previousPivot:c[a].t,price,atr,rsi:rs[b],cvdPct:avg>0?100*(cv[b]-cv[a])/(avg*(b-a)):null,volumeRatio:avg>0?last.q/avg:null,bbWidth:bbMean>0?400*bbStd/bbMean:null,zone};
  const note=(reason,extra={})=>watch.push({...base,...extra,reason});
  if(types.length<min){note('Chưa đủ loại phân kỳ');continue}if(!zone){note('Chưa có hỗ trợ/kháng cự cũ hợp lưu');continue}
  if(side===1?last.c<zone.low:last.c>zone.high){note('Nến đóng phá vùng');continue}
  const entry=(level+support)/2,sl=side===1?zone.low-.25*atr:zone.high+.25*atr;
  const barriers=other.map(i=>opposite[i]).filter(v=>side*(v-entry)>.2*atr).sort((u,v)=>side*(u-v));
  const targets=emas.filter(z=>side*(z.v-entry)>0).sort((u,v)=>side*(u.v-v.v));
  if(!targets.length||!barriers.length){note('Chưa có EMA và cản đối diện',{entry,sl});continue}
  const {nearest,em,next}=targetConfluence(side,entry,atr,barriers,targets);
  if(!em){note('EMA chưa hợp lưu cản gần nhất',{entry,sl,barrier:nearest,next});continue}
  const tp1=side===1?Math.min(em.v,nearest):Math.max(em.v,nearest),{rr,issues}=candidateChecks(side,price,entry,sl,tp1);
  if(issues.length){note(issues.join(' · '),{entry,sl,tp1,rr,ema:em.k,barrier:nearest,next});continue}
  const later=[...targets.map(z=>z.v),...barriers].filter(v=>side*(v-tp1)>.3*atr).sort((u,v)=>side*(u-v)),tp2=later[0]??null,tp3=later.find(v=>tp2!==null&&side*(v-tp2)>.3*atr)??null;
  // Trendline slope from the same two confirmed price pivots, diagnostic, no invented levels.
  const slope=(level-values[a])/(b-a),trend=values[b]+slope*(n-1-b);
  const id=[tf,side,c[a].t,c[b].t].join(':');
  plans.push({...base,id,entry,sl,tp1,tp2,tp3,rr,ema:em.k,emaLevel:em.v,barrier:nearest,trend,created:now});
 }
 return {price,atr,plans,watch,live:{price:live.c,delta:2*live.buy-live.q,open:live.o,at:now},closedAt:last.end,candles:c.length};
}
// A setup is immutable for its pivot pair. Distinct pivot pairs are examined even while old ones remain valid.
export function mergePlans(old,plans,price,now,closedPrice){
 const m=new Map(old.map(p=>[p.id,{...p}]));for(const p of m.values())if(p.state==='WAIT'&&((p.side*(price-p.sl)<=0)||(p.side*(p.tp1-price)<=0)||(Number.isFinite(closedPrice)&&(p.side===1?closedPrice<p.zone.low:closedPrice>p.zone.high)))){p.state='END';p.ended=now;p.endReason=p.side*(price-p.sl)<=0?'Giá chạm / vượt SL':p.side*(p.tp1-price)<=0?'Giá chạm / vượt TP1':'Nến đóng phá vùng'}
 for(const p of plans){if(m.has(p.id))continue;const same=[...m.values()].some(z=>z.state==='WAIT'&&z.side===p.side&&Math.abs(z.entry-p.entry)<=.15*Math.max(z.atr,p.atr)&&Math.abs(z.tp1-p.tp1)<=.15*Math.max(z.atr,p.atr));if(!same)m.set(p.id,{...p,state:'WAIT'})}
 return [...m.values()].sort((a,b)=>b.created-a.created).slice(0,12)
}
