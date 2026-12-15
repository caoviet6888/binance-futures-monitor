// R147: chart evidence from confirmed candles; no future pivots.
export function chartEvidenceR147(rows,atr){
 if(!Array.isArray(rows)||rows.length<21||!(atr>0))return null;
 const a=rows.slice(-100),hs=[],ls=[],n=a.length,last=a[n-1],prev=a[n-2];
 for(let i=2;i<n-2;i++){const r=a[i],w=[a[i-2],a[i-1],a[i+1],a[i+2]];if(w.every(x=>r[2]>x[2]))hs.push({i,p:r[2]});if(w.every(x=>r[3]<x[3]))ls.push({i,p:r[3]});}
 const h=hs.at(-1),l=ls.at(-1),h0=hs.at(-2),l0=ls.at(-2);
 const trend=h&&l&&h0&&l0?h.p>h0.p&&l.p>l0.p?'UP':h.p<h0.p&&l.p<l0.p?'DOWN':'MIXED':'UNKNOWN';
 let event=null;
 if(h&&prev[4]<=h.p&&last[4]>h.p)event={dir:1,type:trend==='DOWN'?'CHoCH':trend==='UP'?'BOS':'BREAK',level:h.p};
 if(l&&prev[4]>=l.p&&last[4]<l.p)event={dir:-1,type:trend==='UP'?'CHoCH':trend==='DOWN'?'BOS':'BREAK',level:l.p};
 const project=(x,y)=>{if(!x||!y||y.i-x.i<3||n-1-y.i>40)return null;const slope=(y.p-x.p)/(y.i-x.i),p=y.p+slope*(n-1-y.i);return p>0&&Number.isFinite(p)?{p,slope}:null;};
 const fvg=[];for(let i=Math.max(2,n-35);i<n;i++){const x=a[i-2],y=a[i];if(y[3]-x[2]>.1*atr){const low=x[2],high=Math.min(y[3],...a.slice(i+1).map(z=>z[3]));if(high>low)fvg.push({dir:1,low,high});}if(x[3]-y[2]>.1*atr){const high=x[3],low=Math.max(y[2],...a.slice(i+1).map(z=>z[2]));if(high>low)fvg.push({dir:-1,low,high});}}
 const span=last[2]-last[3],upper=last[2]-Math.max(last[1],last[4]),lower=Math.min(last[1],last[4])-last[3],wick=span>0&&lower/span>=.55?'LOW':span>0&&upper/span>=.55?'HIGH':null;
 const q=a.slice(-21,-1).reduce((s,r)=>s+r[6],0)/20,volume=q>0?last[6]/q:null;
 return {trend,event,swingH:h?.p??null,swingL:l?.p??null,upperLine:project(h0,h),lowerLine:project(l0,l),fvg:fvg.slice(-6),wick,volume,at:last[5]};
}
export function chartBrowserR147(){
 const jobs=new Map(),last=new Map();let running=false,next=0,paused=0;
 const valid=(sym,tf)=>/^[A-Z0-9_]{2,30}USDT$/.test(sym)&&/^(1m|3m|5m|15m|30m|1h|2h|4h|6h|8h|12h|1d|1w)$/.test(tf);
 function ensure(sym,tf,now=Date.now()){
  if(!valid(sym,tf)||window.vietSuperBrainR138?.snapshot(sym,tf,now))return false;
  const k=sym+'|'+tf;if(jobs.has(k))return true;if(now-(last.get(k)||0)<60000||jobs.size>=12||now<paused)return false;
  jobs.set(k,{sym,tf,at:now});void drain();return true;
 }
 async function drain(){if(running||Date.now()<next||Date.now()<paused||!jobs.size)return;const [k,x]=jobs.entries().next().value;if(Date.now()-x.at>25000){jobs.delete(k);return;}running=true;next=Date.now()+5000;last.set(k,Date.now());if(last.size>120)last.delete(last.keys().next().value);
  try{const r=await fetch('https://fapi.binance.com/fapi/v1/klines?symbol='+encodeURIComponent(x.sym)+'&interval='+x.tf+'&limit=100',{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(4500)});if(r.status===418||r.status===429){paused=Date.now()+120000;jobs.clear();return;}if(!r.ok)return;const a=await r.json();if(Array.isArray(a))window.vietSuperBrainR138?.accept('BRAIN147',x.sym,x.tf,a,Date.now());}catch{}finally{jobs.delete(k);running=false;}}
 window.vietChartR147=Object.freeze({ensure,pending:(s,t)=>jobs.has(s+'|'+t)});setInterval(()=>{void drain()},1000);
}
export function chartSelfTestR147(){
 const rows=Array.from({length:25},(_,i)=>[i,100,101,99,100,i,100,50]);rows[18]=[18,100,105,99,100,18,100,50];rows[24]=[24,100,107,100,106,24,200,100];const c=chartEvidenceR147(rows,2);if(c.event?.dir!==1||c.event.level!==105||c.volume!==2||c.swingH!==105)throw Error('R147 confirmed swing');if(chartEvidenceR147(rows.slice(0,10),2)!==null)throw Error('R147 insufficient chart');return true;
}
export function applyChartR147(html){chartSelfTestR147();const js='('+chartBrowserR147.toString()+')();';new Function(js);return html+'<script id="vietChartR147Script">'+js+'</script>';}
