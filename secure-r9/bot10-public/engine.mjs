// BOT10 R1.5: provisional scenario, separate M1 reaction, confirmed plans only. No orders.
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
// One right closed candle is an early swing only after a directional rejection.
export function swingCandidates(rows,side,atr,confirmed){
 const vals=rows.map(r=>side===1?r.l:r.h),n=rows.length,early=n-2,items=confirmed.slice(-3).map(i=>({i,stage:'CONFIRMED'}));
 if(early>=2&&[early-2,early-1,early+1].every(j=>side*(vals[j]-vals[early])>0)&&side*(rows[early+1].c-vals[early])>=.35*atr&&side*(rows[early+1].c-rows[early+1].o)>0)items.push({i:early,stage:'EARLY'});
 return items.sort((a,b)=>b.i-a.i);
}
export function structureZone(rows,side,b,atr,p,other){
 const v=i=>side===1?rows[i].l:rows[i].h,opp=i=>side===1?rows[i].h:rows[i].l,level=v(b),prior=p.filter(i=>i<b-3&&b-i<=120),width=.65*atr;
 const horizontal=prior.filter(i=>Math.abs(v(i)-level)<=width);
 if(horizontal.length){const near=horizontal.reduce((x,i)=>Math.abs(v(i)-level)<Math.abs(v(x)-level)?i:x);return {low:Math.min(v(near),level)-.1*atr,high:Math.max(v(near),level)+.1*atr,touches:horizontal.length+1,anchor:v(near),kind:'VÙNG NGANG'}}
 // Independently established trendline: two earlier pivots, no intervening closing break.
 for(let j=prior.length-1;j>=1;j--){const y=prior[j];if(b-y>45)continue;for(let k=j-1;k>=0;k--){const x=prior[k],gap=y-x;if(gap<5||gap>70)continue;const slope=(v(y)-v(x))/gap;if(Math.abs(slope)>.3*atr)continue;const line=i=>v(x)+slope*(i-x),anchor=line(b);if(anchor<=0||Math.abs(anchor-level)>.5*atr)continue;if(rows.slice(x+1,b).some((r,i)=>side*(r.c-line(x+1+i))<-.25*atr))continue;return {low:Math.min(anchor,level)-.1*atr,high:Math.max(anchor,level)+.1*atr,touches:3,anchor,kind:'TRENDLINE',trend:anchor}}}
 // Role reversal: opposing pivot already broken on two closed bars before current swing.
 for(const i of other.filter(i=>i<b-4&&b-i<=100).reverse()){const anchor=opp(i);if(Math.abs(anchor-level)>.5*atr)continue;const seq=rows.slice(i+1,b);const cross=seq.findIndex((r,j)=>j>0&&side*(r.c-anchor)>.15*atr&&side*(seq[j-1].c-anchor)>.15*atr);if(cross<0||seq.slice(cross+1).some(r=>side*(r.c-anchor)<-.25*atr))continue;return {low:Math.min(anchor,level)-.1*atr,high:Math.max(anchor,level)+.1*atr,touches:2,anchor,kind:'RETEST CẤU TRÚC'}}
 return null;
}
export function structureBarriers(rows,side,entry,atr,other,b){
 const values=rows.map(r=>side===1?r.h:r.l),levels=[];
 // Keep all opposing pivots including minor ones: nearest barrier remains binding.
 for(const i of other){const v=values[i];if(side*(v-entry)<=.2*atr)continue;const major=i>=5&&i+5<rows.length&&values.slice(i-5,i+6).every((x,j)=>j===5||side*(v-x)>=0);
 const existing=levels.find(z=>Math.abs(z.value-v)<=.25*atr);if(existing){existing.value=side===1?Math.min(existing.value,v):Math.max(existing.value,v);existing.touches++;existing.major||=major}else levels.push({value:v,touches:1,major})}
 return levels.sort((x,y)=>side*(x.value-y.value)).map(z=>({...z,kind:z.major||z.touches>=2?'CẢN CẤU TRÚC':'CẢN GẦN',previouslyCrossed:rows.slice(0,b).some((r,i,arr)=>i>0&&side*(r.c-z.value)>.15*atr&&side*(arr[i-1].c-z.value)>.15*atr)}));
}
export function expiredCandidate(rows,b,side,zone,tp1,livePrice){
 if(!zone)return null;
 if(rows.slice(b+1).some(r=>side===1?r.c<zone.low:r.c>zone.high))return 'Nến đóng phá vùng sau swing';
 if(Number.isFinite(tp1)&&(side*(livePrice-tp1)>=0||rows.slice(b+1).some(r=>side*( (side===1?r.h:r.l)-tp1)>=0)))return 'Giá đã đi qua TP1 sau swing · bỏ lỡ cơ hội';
 return null;
}
export function opportunityClass({stage,types,min,em,rr,invalid,passed}){
 const qualified=types.length>=min&&!!em&&Number.isFinite(rr)&&rr>=1.5;
 if(invalid)return {expired:true,missed:false,reason:invalid};
 if(passed)return {expired:true,missed:stage!=='LIVE'&&qualified,reason:qualified&&stage!=='LIVE'?'Đã qua TP1 · ứng viên đủ lọc hiện tại, chưa xác nhận khớp':'Đã qua mục tiêu · không ghi nhận lệnh bỏ lỡ'};
 if(stage==='LIVE'&&qualified)return {provisional:true,reason:'Kịch bản dự kiến · nến chưa đóng, có thể thay đổi'};
 return {qualified};
}
export function m1Reaction(p,live,atr,at,observedAt){
 if(!p?.zone||!live||!Number.isFinite(observedAt)||at-observedAt>150000||at<observedAt||live.end<at||live.t>at||live.q<=0||!Number.isFinite(atr)||atr<=0)return false;
 if(p.side*(live.price-p.sl)<=0||p.side*(p.tp1-live.price)<=0)return false;
 const touch=live.low<=p.zone.high&&live.high>=p.zone.low,near=Math.abs(live.price-p.entry)<=Math.max(p.atr*.25,atr*.5);
 return touch&&near&&p.side*(live.price-live.open)>0&&p.side*live.delta>0;
}
export function analyze(raw,tf,now,settings={}){
 const d=parse(raw,tf,now);if(!d)return {error:'Nến thiếu / sai / cũ',plans:[],watch:[]};
 const {closed:c,live}=d,cl=c.map(r=>r.c),lo=c.map(r=>r.l),hi=c.map(r=>r.h),n=c.length,last=c.at(-1),price=live.c;
 const tr=c.map((r,i)=>Math.max(r.h-r.l,i?Math.abs(r.h-c[i-1].c):0,i?Math.abs(r.l-c[i-1].c):0)),atr=tr.slice(-14).reduce((a,b)=>a+b,0)/14;
 if(!(atr>0))return {error:'ATR không hợp lệ',plans:[],watch:[]};
 const avg=c.slice(-20).reduce((a,r)=>a+r.q,0)/20,rs=rsi(cl),diff=(a,b)=>{const x=ema(cl,a),y=ema(cl,b);return x.map((v,i)=>v-y[i])},mf=diff(8,17),ms=diff(12,26);
 let running=0;const cv=c.map(r=>running+=2*r.buy-r.q),emas=[7,20,50,100,200].filter(k=>n>=k).map(k=>({k,v:ema(cl,k).at(-1)})),bbMean=cl.slice(-20).reduce((a,b)=>a+b,0)/20,bbStd=Math.sqrt(cl.slice(-20).reduce((a,b)=>a+(b-bbMean)**2,0)/20);
 const enabled=(settings.filters||['RSI','MACD','CVD']).filter(x=>['RSI','MACD','CVD'].includes(x)),min=Math.max(1,Math.min(3,Number(settings.min)||2)),plans=[],watch=[];
 const maxAge=Math.min(6,Math.max(2,Math.floor(86400000/span(tf))));
 const forming=live.end>=now&&live.t>last.t;
 const lc=forming?[...c,live]:c,lcl=lc.map(r=>r.c),lrs=forming?rsi(lcl):rs,ldiff=(x,y)=>{const m=ema(lcl,x),n=ema(lcl,y);return m.map((v,i)=>v-n[i])},lmf=forming?ldiff(8,17):mf,lms=forming?ldiff(12,26):ms,lcv=forming?[...cv,cv.at(-1)+2*live.buy-live.q]:cv;
 for(const side of [1,-1]){
  const values=side===1?lo:hi,opposite=side===1?hi:lo,p=pivots(values,side),other=pivots(opposite,-side);
  const candidates=swingCandidates(c,side,atr,p).filter(z=>n-1-z.i<=maxAge);
  if(forming&&live.q>0&&n>=2&&side*((side===1?c[n-1].l:c[n-1].h)-(side===1?live.l:live.h))>0&&side*((side===1?c[n-2].l:c[n-2].h)-(side===1?live.l:live.h))>0)candidates.unshift({i:n,stage:'LIVE'});
  for(const {i:b,stage} of candidates){
   const row=lc[b],level=side===1?row.l:row.h,isLive=stage==='LIVE';
   let best=null;for(const a of p.filter(i=>i<b).reverse()){
    if(b-a<5||b-a>60)continue;
    const flags=divergence(a,b,side,level-values[a],isLive?lrs:rs,isLive?lmf:mf,isLive?lms:ms,isLive?lcv:cv,atr,avg),types=enabled.filter(k=>flags[k]);
    if(!types.length)continue;if(!best||types.length>best.types.length)best={a,types};
   }
   if(!best)continue;
   const {a,types}=best,zone=structureZone(lc,side,b,atr,p,other),id=[tf,side,c[a].t,row.t].join(':');
   const base={id,side,tf,stage,types,pivot:row.t,previousPivot:c[a].t,price,atr,rsi:(isLive?lrs:rs)[b],cvdPct:avg>0?100*((isLive?lcv:cv)[b]-cv[a])/(avg*(b-a)):null,volumeRatio:avg>0?last.q/avg:null,bbWidth:bbMean>0?400*bbStd/bbMean:null,zone};
   const note=(reason,extra={})=>watch.push({...base,...extra,reason});
   if(!zone){note((isLive?'Phân kỳ sớm · ':'')+'Chưa có vùng ngang / Trendline / retest hợp lưu');continue}
   const entry=(level+zone.anchor)/2,sl=side===1?zone.low-.25*atr:zone.high+.25*atr;
   const invalid=expiredCandidate(c,b,side,zone,null,price)||(side*(price-sl)<=0?'Giá đã chạm / vượt SL':null);if(invalid){note(invalid,{entry,sl,expired:!isLive,missed:false});continue}
   const info=structureBarriers(c,side,entry,atr,other,b),barriers=info.map(z=>z.value);
   const targets=emas.filter(z=>side*(z.v-entry)>0).sort((u,v)=>side*(u.v-v.v));
   if(!targets.length||!barriers.length){note((isLive?'Phân kỳ sớm · ':'')+'Chưa có EMA và cản đối diện',{entry,sl});continue}
   const {nearest,em,next}=targetConfluence(side,entry,atr,barriers,targets);
   const barrierKind=info[0]?.kind,barrierCrossed=info[0]?.previouslyCrossed;
   const tp1=em?(side===1?Math.min(em.v,nearest):Math.max(em.v,nearest)):nearest;
   const {rr,issues}=candidateChecks(side,price,entry,sl,tp1);
   const later=[...targets.map(z=>z.v),...barriers].filter(v=>side*(v-tp1)>.3*atr).sort((u,v)=>side*(u-v)),tp2=later[0]??null,tp3=later.find(v=>tp2!==null&&side*(v-tp2)>.3*atr)??null;
   const levels={entry,sl,tp1,tp2,tp3,rr:em?rr:null,ema:em?.k??null,emaLevel:em?.v??null,barrier:nearest,barrierKind,barrierCrossed,next,trend:zone.trend??null};
   const passed=expiredCandidate(c,b,side,zone,tp1,price),cls=opportunityClass({stage,types,min,em,rr,passed});
   if(passed){note(cls.reason,{...levels,expired:!isLive,missed:cls.missed});continue}
   if(types.length<min){note((isLive?'Phân kỳ sớm · ':'')+'Chưa đủ loại phân kỳ',levels);continue}
   if(!em){note((isLive?'Phân kỳ sớm · ':'')+'EMA chưa hợp lưu cản gần nhất',levels);continue}
   if(issues.length){note(issues.join(' · '),levels);continue}
   if(isLive){note(cls.reason,{...levels,provisional:true,created:now});continue}
   plans.push({...base,...levels,created:now});
   // Multiple different recent pivots can coexist; mergePlans suppresses equivalent levels.
  }
 }

 return {price,atr,plans,watch,live:{price:live.c,delta:2*live.buy-live.q,open:live.o,low:live.l,high:live.h,t:live.t,end:live.end,q:live.q,at:now},closedAt:last.end,candles:c.length};
}
// A setup is immutable for its pivot pair. Distinct pivot pairs are examined even while old ones remain valid.
export function mergePlans(old,plans,price,now,closedPrice,bars=[]){
 const m=new Map(old.map(p=>[p.id,{...p}]));for(const p of m.values())if(p.state==='WAIT'){
  const after=bars.filter(r=>r.t>=p.created&&r.end<now),hitSL=after.some(r=>p.side*((p.side===1?r.l:r.h)-p.sl)<=0),hitTP=after.some(r=>p.side*((p.side===1?r.h:r.l)-p.tp1)>=0),broken=after.some(r=>p.side===1?r.c<p.zone.low:r.c>p.zone.high);
  const reason=p.side*(price-p.sl)<=0||hitSL?'Giá chạm / vượt SL':p.side*(p.tp1-price)<=0||hitTP?'Giá chạm / vượt TP1':broken||(Number.isFinite(closedPrice)&&(p.side===1?closedPrice<p.zone.low:closedPrice>p.zone.high))?'Nến đóng phá vùng':null;
  if(reason){p.state='END';p.ended=now;p.endReason=reason+' · không xác nhận khớp lệnh'}
 }
 for(const p of plans){if(m.has(p.id))continue;const same=[...m.values()].some(z=>z.state==='WAIT'&&z.side===p.side&&Math.abs(z.entry-p.entry)<=.15*Math.max(z.atr,p.atr)&&Math.abs(z.tp1-p.tp1)<=.15*Math.max(z.atr,p.atr));if(!same)m.set(p.id,{...p,state:'WAIT'})}
 return [...m.values()].sort((a,b)=>Number(b.state==='WAIT')-Number(a.state==='WAIT')||b.created-a.created).slice(0,24)
}

// Freeze a missed opportunity within a scanner session. Only new swings may create new scenarios.
export function filterLifecycle(old,analysis,terminal,now,tf){
 const key=p=>p.side+'|'+p.pivot,known=new Set(old.map(key)),ttl=Math.max(48*3600000,span(tf)*8);
 for(const [k,v] of terminal)if(now-v.at>ttl)terminal.delete(k);
 for(const p of old)if(p.state!=='WAIT'&&Number.isFinite(p.pivot)&&!terminal.has(key(p)))terminal.set(key(p),{at:now,reason:p.endReason||'Kịch bản hết hiệu lực'});
 for(const p of analysis.watch)if(p.expired&&!known.has(key(p))&&!terminal.has(key(p)))terminal.set(key(p),{at:now,reason:p.reason,missed:p.missed===true});
 const plans=analysis.plans.filter(p=>!terminal.has(key(p))&&!known.has(key(p)));
 const watch=analysis.watch.filter(p=>!known.has(key(p))).map(p=>terminal.has(key(p))?{...p,expired:true,provisional:false,missed:terminal.get(key(p)).missed===true,reason:terminal.get(key(p)).reason}:p);
 return {plans,watch};
}

// R1.6: fixed prospective levels and causal evidence from independent lower-frame closed candles.
export const swingKey=p=>p.side+'|'+p.pivot;
export function stableDraft(previous,p,at){
 const old=previous?.plan,ok=old&&old.id===p.id&&at-previous.at<=150000&&['entry','sl','tp1'].every(k=>Math.abs(old[k]-p[k])<=.1*Math.min(old.atr,p.atr));
 return {plan:ok?old:{...p,firstDetected:at,provisional:true},at,first:ok?previous.first:at};
}
export function fastProof(draft,current,series,at){
 const p=draft?.plan;if(!p||!current||!current.provisional||current.expired||at-draft.at>150000||span(p.tf)<300000||at-draft.first>Math.min(span(p.tf),1800000)||at>=p.pivot+span(p.tf))return null;
 const m1=series.get('1m'),slow=['3m','5m'].filter(tf=>span(tf)<span(p.tf));
 if(!m1||at-m1.at>45000||m1.at<draft.at-150000)return null;
 if(m1.live&&m1.live.t>=draft.first&&(p.side*((p.side===1?m1.live.low:m1.live.high)-p.sl)<=0||p.side*((p.side===1?m1.live.high:m1.live.low)-p.tp1)>=0))return null;
 const price=m1.price;if(candidateChecks(p.side,price,p.entry,p.sl,p.tp1).issues.length||Math.abs(price-p.entry)>.5*p.atr)return null;
 const rows=m1.rows.filter(b=>b.t>=draft.first&&b.end<at);
 if(!rows.length||rows[0].t>draft.first+60000||rows.some(b=>p.side*((p.side===1?b.l:b.h)-p.sl)<=0||p.side*((p.side===1?b.h:b.l)-p.tp1)>=0))return null;
 const reaction=b=>b.q>0&&b.l<=p.zone.high&&b.h>=p.zone.low&&p.side*(b.c-b.o)>0&&p.side*(2*b.buy-b.q)>0&&Math.abs(b.c-p.entry)<=.5*p.atr;
 const one=rows.filter(reaction).at(-1);if(!one||at-one.end>180000)return null;
 for(const tf of slow){const x=series.get(tf);if(!x||at-x.at>150000)continue;const bar=x.rows.filter(b=>b.t>=draft.first&&b.end<at).at(-1);if(!bar||at-bar.end>span(tf)+60000||bar.end<one.t||!reaction(bar))continue;
 return {...p,provisional:false,stage:'FAST',method:'FAST',evidence:'M1 + '+tf.toUpperCase(),firstDetected:draft.first,confirmedAt:at,created:at}}
 return null;
}
// Paper statistics: next full M1 after confirmation, no inferred intrabar order.
export function paperStep(p,b){
 if(!['PENDING','OPEN'].includes(p.status)||b.t<p.next)return p;
 if(b.t!==p.next)return {...p,status:'UNKNOWN'};
 if(b.t>=p.deadline)return {...p,status:'TIMEOUT'};
 const hitEntry=p.side===1?b.l<=p.entry:b.h>=p.entry,hitSL=p.side===1?b.l<=p.sl:b.h>=p.sl,hitTP=p.side===1?b.h>=p.tp1:b.l<=p.tp1;
 let status=p.status;
 if(status==='PENDING'){
   if(!hitEntry){if(hitTP)status='MISSED';}
   else if(hitSL||hitTP)status='UNKNOWN';
   else status='OPEN';
 }else if(hitSL&&hitTP)status='UNKNOWN';
 else if(hitSL)status='LOSS';else if(hitTP)status='WIN';
 return {...p,status,next:b.t+60000};
}
export function paperStart(p,method){return {...p,method,status:'PENDING',next:Math.ceil(p.created/60000)*60000,deadline:p.created+Math.max(86400000,Math.min(604800000,span(p.tf)*8))}}
export function paperSummary(records){const out={FAST:{},SWING:{}};for(const v of Object.values(out))for(const k of ['PENDING','OPEN','WIN','LOSS','UNKNOWN','MISSED','TIMEOUT'])v[k]=0;for(const p of records)if(out[p.method]&&p.status in out[p.method])out[p.method][p.status]++;return out}
