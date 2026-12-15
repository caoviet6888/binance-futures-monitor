// R145 forward-only observational study. Not an order simulator or an execution record.
export function outcomeEngineR145(saved=[]){
 const spans={'1m':60000,'3m':180000,'5m':300000,'15m':900000,'30m':1800000,'1h':3600000,'2h':7200000,'4h':14400000,'6h':21600000,'8h':28800000,'12h':43200000,'1d':86400000};
 const terminal=new Set(['WIN','LOSS','NO_ENTRY','TIMEOUT','AMBIGUOUS','GAP','SUPERSEDED']);
 const records=new Map(),lanes=new Map(),index=new Map();let dirty=false;
 const fin=Number.isFinite,validPos=x=>fin(x)&&x>0,regimes=['RANGE','TREND_UP','TREND_DOWN','VOLATILE'];
 const lane=x=>[x.source,x.sym,x.tf,x.side,x.kind].join('|'),pair=x=>x.sym+'|'+x.tf;
 const cohort=x=>[lane(x),x.regime,x.mode,x.scoreBand,x.rrBand].join('|');
 function insert(x){records.set(x.id,x);if(!terminal.has(x.state)){lanes.set(lane(x),x.id);const k=pair(x),s=index.get(k)||new Set();s.add(x.id);index.set(k,s);}}
 function finish(x,state,at){x.state=state;x.ended=at;const k=lane(x),p=pair(x);if(lanes.get(k)===x.id)lanes.delete(k);index.get(p)?.delete(x.id);if(!index.get(p)?.size)index.delete(p);dirty=true;}
 for(const x of (Array.isArray(saved)?saved:[]).slice(-2400)){if(x&&typeof x.id==='string'&&typeof x.source==='string'&&typeof x.sym==='string'&&spans[x.tf]&&[1,-1].includes(x.side)&&['GOC','AI'].includes(x.kind)&&['WAIT','OPEN',...terminal].includes(x.state)&&validPos(x.entry)&&validPos(x.sl)&&validPos(x.tp)&&fin(x.next)&&fin(x.created)&&fin(x.waitEnd)&&fin(x.openEnd||0)&&regimes.includes(x.regime)&&['LIMIT','STOP'].includes(x.mode)&&typeof x.scoreBand==='string'&&typeof x.rrBand==='string')insert({...x});}
 function shape(p,plan,b,score,kind,now){
  const span=spans[p?.tf],side=p?.side,e=plan?.entry,s=plan?.sl,t=plan?.targets?.[0],price=p?.price;
  if(!span||!['GOC','AI'].includes(kind)||!/^(?:BOT0[1-9]|BOT10)$/.test(p.source)||!(/^[A-Z0-9_]{2,30}USDT$/.test(p.sym))||![1,-1].includes(side)||![e,s,t,price].every(validPos)||side*(e-s)<=0||side*(t-e)<=0||side*(price-s)<=0||side*(t-price)<=0||!regimes.includes(b?.regime)||!fin(score)||!fin(now))return null;
  const rr=Math.max(0,side*(t-e)-e*.0014)/(side*(e-s)+e*.0014);
  if(!(rr>0))return null;
  const mode=side*(price-e)>=0?'LIMIT':'STOP',scoreBand=String(Math.min(4,Math.max(0,Math.floor(score/20)))),rrBand=rr<1.5?'LOW':rr<3?'MID':'HIGH';
  return {source:p.source,sym:p.sym,tf:p.tf,side,kind,regime:b.regime,mode,scoreBand,rrBand,entry:e,sl:s,tp:t,id:JSON.stringify([p.source,p.sym,p.tf,side,kind,p.id]),created:now,next:Math.ceil((now+1)/span)*span,waitEnd:Math.ceil((now+1)/span)*span+12*span,openEnd:0,state:'WAIT'};
 }
 function register(p,plan,b,score,kind,now){
  const x=shape(p,plan,b,score,kind,now);if(!x||records.has(x.id))return false;
  const old=records.get(lanes.get(lane(x)));if(old){if(old.state==='OPEN')return false;if(old.entry===x.entry&&old.sl===x.sl&&old.tp===x.tp)return false;finish(old,'SUPERSEDED',now);}
  if(lanes.size>=180)return false;
  if(records.size>=2400){const oldDone=[...records.values()].find(y=>terminal.has(y.state));if(!oldDone)return false;records.delete(oldDone.id);}
  insert(x);dirty=true;return true;
 }
 function bars(sym,tf,raw,now){
  const span=spans[tf],ids=index.get(sym+'|'+tf);if(!span||!ids?.size||!Array.isArray(raw)||!fin(now))return;
  const a=raw.filter(r=>Array.isArray(r)&&r.length>=7).map(r=>[0,1,2,3,4,6].map(i=>r[i]===null||r[i]===''?NaN:Number(r[i]))).filter(r=>r.every(fin)&&r[0]>=0&&r[1]>0&&r[3]>0&&r[2]>=Math.max(r[1],r[4])&&r[3]<=Math.min(r[1],r[4])&&r[5]===r[0]+span-1&&r[5]<now).sort((a,b)=>a[0]-b[0]);
  if(!a.length)return;
  for(const id of [...ids]){
   const x=records.get(id);if(!x||terminal.has(x.state))continue;
   for(const r of a){
    if(r[0]<x.next)continue;
    if(r[0]!==x.next){finish(x,'GAP',r[0]);break;}
    const expiry=x.state==='WAIT'?x.waitEnd:x.openEnd;
    if(r[0]>=expiry){finish(x,x.state==='WAIT'?'NO_ENTRY':'TIMEOUT',r[0]);break;}
    const [,o,h,l,,end]=r,d=x.side,win=d===1?h>=x.tp:l<=x.tp,loss=d===1?l<=x.sl:h>=x.sl;
    if(x.state==='WAIT'){
     const hit=l<=x.entry&&h>=x.entry;
     const skipped=d===1?(x.mode==='LIMIT'?o<x.entry:o>x.entry):(x.mode==='LIMIT'?o>x.entry:o<x.entry);
     if(skipped&&!hit){finish(x,'AMBIGUOUS',end);break;}
     if(hit){if(win||loss||skipped){finish(x,'AMBIGUOUS',end);break;}x.state='OPEN';x.opened=end;x.openEnd=r[0]+25*span;dirty=true;}
     else if(win||loss){finish(x,'SUPERSEDED',end);break;}
    }else if(win||loss){finish(x,win&&loss?'AMBIGUOUS':win?'WIN':'LOSS',end);break;}
    x.next=r[0]+span;dirty=true;
    if(x.next>=(x.state==='WAIT'?x.waitEnd:x.openEnd)){finish(x,x.state==='WAIT'?'NO_ENTRY':'TIMEOUT',end);break;}
   }
  }
 }
 function expire(now){for(const id of [...lanes.values()]){const x=records.get(id),span=spans[x.tf],end=x.state==='WAIT'?x.waitEnd:x.openEnd;if(now>end+100*span)finish(x,'GAP',now);}}
 function estimate(p,plan,b,score,kind,now){
  const x=shape(p,plan,b,score,kind,now);if(!x)return {n:0,reason:'Thiếu dữ liệu nhóm so sánh'};
  const key=cohort(x),a=[...records.values()].filter(y=>cohort(y)===key&&terminal.has(y.state)&&y.ended<now&&now-y.ended<=180*86400000);
  const w=a.filter(y=>y.state==='WIN').length,l=a.filter(y=>y.state==='LOSS').length,n=w+l,amb=a.filter(y=>['AMBIGUOUS','GAP','TIMEOUT'].includes(y.state)).length;
  const excluded=a.length-n;
  if(n<50||amb>n/2)return {n,w,l,excluded,reason:n<50?'Chưa đủ 50 mẫu rõ kết quả':'Nhiều mẫu không xác định'};
  const pHat=w/n,z=1.96,den=1+z*z/n,mid=(pHat+z*z/(2*n))/den,half=z*Math.sqrt(pHat*(1-pHat)/n+z*z/(4*n*n))/den;
  return {n,w,l,excluded,win:Math.round(pHat*100),loss:100-Math.round(pHat*100),lo:Math.max(0,Math.round((mid-half)*100)),hi:Math.min(100,Math.round((mid+half)*100))};
 }
 function stats(){const count={};for(const x of records.values())count[x.kind+'_'+x.state]=(count[x.kind+'_'+x.state]||0)+1;return {total:records.size,active:lanes.size,count};}
 return {register,bars,expire,estimate,stats,serialize:()=>[...records.values()],dirty:()=>dirty,clean:()=>{dirty=false}};
}
export function outcomeBrowserR145(make){
 const key='vietBrainStudyR145.v1';let data=[],storage=true;try{data=JSON.parse(localStorage.getItem(key)||'[]');}catch{storage=false;}
 const E=make(data);
 function persist(){if(!E.dirty())return;try{localStorage.setItem(key,JSON.stringify(E.serialize()));E.clean();storage=true;}catch{storage=false;}}
 function observe(p,r,b,now){const orig=E.estimate(p,p,b,r.score,'GOC',now);E.register(p,p,b,r.score,'GOC',now);let ai=null;if(r.revised){ai=E.estimate(p,r.revised,b,r.score,'AI',now);E.register(p,r.revised,b,r.score,'AI',now);}return {orig,ai};}
 window.vietOutcomeR145=Object.freeze({observe,bars:E.bars,watch:()=>[...new Map(E.serialize().filter(x=>x.state==='WAIT'||x.state==='OPEN').map(x=>[x.sym+'|'+x.tf,{sym:x.sym,tf:x.tf}])).values()].slice(0,60),stats:()=>({...E.stats(),storage})});
 setInterval(()=>{E.expire(Date.now());persist()},5000);document.addEventListener('visibilitychange',()=>{if(document.hidden)persist()});window.addEventListener('pagehide',persist);
}
export function outcomeSelfTestR145(){
 const E=outcomeEngineR145(),t=1700000040000,span=60000,b={regime:'RANGE'},p={source:'BOT07',sym:'BTCUSDT',tf:'1m',side:1,entry:100,sl:98,targets:[104],price:101,id:'a'},bar=(at,o,h,l,c)=>[at,o,h,l,c,1,at+span-1];
 const start=t+span;
 if(!E.register(p,p,b,65,'GOC',t)||E.register(p,p,b,65,'GOC',t))throw Error('R145 register dedup');
 E.bars(p.sym,p.tf,[bar(t,101,105,97,100),bar(start,101,102,99,101),bar(start+span,101,105,100,104)],start+2*span);
 if(E.stats().count.GOC_WIN!==1)throw Error('R145 no lookahead / win');
 const q={...p,id:'b'};E.register(q,q,b,65,'GOC',start+2*span);const s=start+3*span;
 E.bars(q.sym,q.tf,[bar(s,101,105,97,100)],s+span);if(E.stats().count.GOC_AMBIGUOUS!==1)throw Error('R145 ambiguous fill');
 const z={...p,id:'c',side:-1,entry:100,sl:102,targets:[96],price:99};E.register(z,z,b,65,'AI',s+span);const u=s+2*span;
 E.bars(z.sym,z.tf,[bar(u,99,101,98,100),bar(u+span,100,103,99,102)],u+2*span);if(E.stats().count.AI_LOSS!==1)throw Error('R145 short loss');
 if(E.estimate(p,p,b,65,'GOC',u+3*span).win!==undefined)throw Error('R145 no invented probability');
 const sample=E.serialize()[0],hist=Array.from({length:50},(_,i)=>({...sample,id:'h'+i,state:i<30?'WIN':'LOSS',ended:t-1000-i})),H=outcomeEngineR145(hist),est=H.estimate(p,p,b,65,'GOC',t);if(est.win!==60||est.loss!==40||est.n!==50||est.lo>=60||est.hi<=60)throw Error('R145 rate fixture');
 return true;
}
export function applyOutcomeR145(html){outcomeSelfTestR145();const js='('+outcomeBrowserR145.toString()+')('+outcomeEngineR145.toString()+');';new Function(js);return html+'<script id="vietOutcomeR145Script">'+js+'</script>';}
