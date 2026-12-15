// VIET SUPER BRAIN V1.0 — read-only shadow intelligence; no orders, no Telegram, no additional API.
export function brainEngine(){
 const spans={'1m':60000,'3m':180000,'5m':300000,'15m':900000,'30m':1800000,'1h':3600000,'2h':7200000,'4h':14400000,'6h':21600000,'8h':28800000,'12h':43200000,'1d':86400000,'1w':604800000};
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),avg=a=>a.reduce((s,x)=>s+x,0)/a.length;
 const ema=(a,n)=>a.reduce((x,v)=>x+(v-x)*2/(n+1),a[0]);
 function windowSafeProfileR143(rows){if(!Array.isArray(rows)||rows.length<20)return null;const low=Math.min(...rows.map(r=>r[3])),high=Math.max(...rows.map(r=>r[2])),width=(high-low)/32;if(!(width>0))return null;const bins=Array(32).fill(0);for(const r of rows){const l=r[3],h=r[2],v=r[6];if(![l,h,v].every(Number.isFinite)||h<l||v<0)return null;const idx=x=>Math.min(31,Math.max(0,Math.floor((x-low)/width)));if(h===l){bins[idx(l)]+=v;continue;}for(let j=idx(l);j<=idx(h);j++){const overlap=Math.max(0,Math.min(h,low+(j+1)*width)-Math.max(l,low+j*width));bins[j]+=v*overlap/(h-l);}}const total=bins.reduce((s,x)=>s+x,0);if(!(total>0))return null;const p=bins.indexOf(Math.max(...bins));let l=p,h=p,sum=bins[p];while(sum<.7*total&&(l>0||h<31)){if(h<31&&(l===0||bins[h+1]>bins[l-1]))sum+=bins[++h];else sum+=bins[--l];}return {poc:low+(p+.5)*width,val:low+l*width,vah:low+(h+1)*width,bars:rows.length};}
function chartEvidenceR147(rows,atr){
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

 function analyze(rows,tf,now){
  const span=spans[tf];if(!span||!Array.isArray(rows)||rows.length<21||!Number.isFinite(now))return null;
  const k=rows.slice(-100).map(r=>Array.isArray(r)?[0,1,2,3,4,6,7,10].map(i=>r[i]==null?NaN:Number(r[i])):[]);
  if(k.some((r,i)=>r.length!==8||!r.every(Number.isFinite)||r[1]<=0||r[3]<=0||r[2]<Math.max(r[1],r[4])||r[3]>Math.min(r[1],r[4])||r[5]!==r[0]+span-1||r[6]<0||r[7]<0||r[7]>r[6]||(i&&r[0]-k[i-1][0]!==span)))return null;
  const last=k.at(-1);if(last[0]>now+5000||now-last[5]>span)return null;
  const closed=k.filter(r=>r[5]<now);if(closed.length<20)return null;
  const c=closed.map(r=>r[4]),p=last[4],e9=ema(c,9),e20=ema(c,20);
  const tr=closed.slice(1).map((r,i)=>Math.max(r[2]-r[3],Math.abs(r[2]-closed[i][4]),Math.abs(r[3]-closed[i][4])));
  const atr=avg(tr.slice(-14));if(!(atr>0))return null;
  const atrHistory=[];for(let i=14;i<=tr.length;i++)atrHistory.push(avg(tr.slice(i-14,i)));
  const percentile=atrHistory.length>=20?Math.round(100*atrHistory.filter(x=>x<=atr).length/atrHistory.length):null;
  const tail=closed.slice(-20),high=Math.max(...tail.map(r=>r[2])),low=Math.min(...tail.map(r=>r[3]));
  const anchor=closed.slice(-60);let lo=0,hi=0;for(let i=1;i<anchor.length;i++){if(anchor[i][3]<=anchor[lo][3])lo=i;if(anchor[i][2]>=anchor[hi][2])hi=i;}
  // Binance quote volume / base volume is exact bar VWAP; reconstruct base volume from original rows.
  const byTime=new Map(rows.slice(-100).filter(Array.isArray).map(r=>[+r[0],r]));
  function vwap(start){let q=0,v=0;for(const r of k.filter(x=>x[0]>=start)){const b=Number(byTime.get(r[0])?.[5]);if(!Number.isFinite(b)||b<0||(b===0&&r[6]>0))return null;q+=r[6];v+=b;}return v>0?q/v:null;}
  const avwapLow=vwap(anchor[lo][0]),avwapHigh=vwap(anchor[hi][0]);
  const live=last[5]>=now;const flowRows=live?[...closed.slice(-19),last]:tail;const volume=flowRows.reduce((s,r)=>s+r[6],0),delta=flowRows.reduce((s,r)=>s+2*r[7]-r[6],0);
  const taker=volume>0?100*delta/volume:null;
  const efficiencyDen=c.slice(-20).slice(1).reduce((s,v,i)=>s+Math.abs(v-c.slice(-20)[i]),0);
  const efficiency=efficiencyDen>0?Math.abs(c.at(-1)-c.at(-20))/efficiencyDen:0;
  const trend=clamp((e9-e20)/atr,-2,2),state=percentile!==null&&percentile>=90?'VOLATILE':Math.abs(trend)>=.35&&efficiency>=.30?(trend>0?'TREND_UP':'TREND_DOWN'):'RANGE';
  const reference=live?tail:closed.slice(-21,-1);const rh=Math.max(...reference.map(r=>r[2])),rl=Math.min(...reference.map(r=>r[3]));
  const up=last[3]<rl&&p>rl,down=last[2]>rh&&p<rh;
  const sweep=up&&down?'BOTH':up?'LOW':down?'HIGH':null;
  const breakout=p>rh?'UP':p<rl?'DOWN':null;
  const rawScore=50+12*trend+(taker===null?0:clamp(taker/5,-12,12))+(sweep==='LOW'?12:sweep==='HIGH'?-12:0)+(breakout==='UP'?8:breakout==='DOWN'?-8:0)+(avwapLow!==null&&avwapHigh!==null?(p>Math.max(avwapLow,avwapHigh)?6:p<Math.min(avwapLow,avwapHigh)?-6:0):0);
  const profile=windowSafeProfileR143(closed.slice(-80)),futures60=tf==='5m'?closed.slice(-12):null;let futuresCvd=null;if(futures60?.length===12){const q=futures60.reduce((s,r)=>s+r[6],0);if(q>0)futuresCvd={at:futures60.at(-1)[5],pct:100*futures60.reduce((s,r)=>s+2*r[7]-r[6],0)/q};}
  return {chart:chartEvidenceR147(closed,atr),profile,futuresCvd,returns:tf==='5m'?closed.slice(-49).slice(1).map((r,i)=>[r[0],Math.log(r[4]/closed.slice(-49)[i][4])]):null,tf,at:now,bar:last[0],live,price:p,atr,atrPercentile:percentile,regime:state,takerDeltaPct:taker,avwapLow,avwapHigh,support:low,resistance:high,sweep,breakout,longScore:Math.round(clamp(rawScore,0,100)),shortScore:100-Math.round(clamp(rawScore,0,100))};
 }
 return {analyze,spans};
}
export function brainBrowser(make){
 const E=make(),cache=new Map(),pending=new Map(),last=new Map(),paper=new Map();let job=0,paintJob=0,panel=null;
 const max=180;
 function bounded(m,key,value){m.delete(key);m.set(key,value);if(m.size>max)m.delete(m.keys().next().value);}
 function accept(source,sym,tf,rows,now=Date.now()){
  try{if(!/^[A-Z0-9_]{2,40}USDT$/.test(sym)||!E.spans[tf]||!Array.isArray(rows)||rows.length<21)return;
   const key=sym+'|'+tf,prev=last.get(key);if(prev&&now-prev<3000)return;
   bounded(last,key,now);bounded(pending,key,{source,sym,tf,rows:rows.slice(-100).map(r=>Array.isArray(r)?r.slice(0,11):null),now});
   if(!job)job=setTimeout(drain,0);
  }catch{}
 }
 function drain(){job=0;for(let n=0;n<8&&pending.size;n++){const [key,x]=pending.entries().next().value;pending.delete(key);try{const v=E.analyze(x.rows,x.tf,x.now);if(v){bounded(cache,key,{...v,sym:x.sym,source:x.source});try{window.vietOutcomeR145?.bars(x.sym,x.tf,x.rows,x.now)}catch{}}}catch{}}
  if(pending.size)job=setTimeout(drain,16);schedulePaint();
 }
 function paperSeen(sym,plans,now,active){try{if(!active||!Array.isArray(plans)||!plans.length||!/^[A-Z0-9_]{2,40}USDT$/.test(sym))return;if(now-(paper.get(sym)||0)<3000)return;bounded(paper,sym,now);schedulePaint();}catch{}}
 function snapshot(sym,tf,now=Date.now()){const v=cache.get(sym+'|'+tf);if(!v||now-v.at>Math.min(E.spans[tf],120000))return null;const higher=['15m','1h','4h','1d'].filter(t=>E.spans[t]>E.spans[tf]).map(t=>cache.get(sym+'|'+t)).filter(z=>z&&now-z.at<=120000);return {...v,mtf:higher.length?Math.round(higher.reduce((s,z)=>s+z.longScore,0)/higher.length):null,mtfCount:higher.length};}
 function schedulePaint(){if(panel?.open&&!paintJob)paintJob=setTimeout(()=>{paintJob=0;paint()},1500);}
 const fmt=(n,d=2)=>Number.isFinite(n)?Number(n.toPrecision(d===2?6:3)).toString():'—';
 function paint(){if(!panel?.open||document.hidden)return;const out=panel.querySelector('pre'),now=Date.now();const rows=[...cache.values()].reverse().map(v=>snapshot(v.sym,v.tf,now)).filter(Boolean).slice(0,12);
  const lines=['SHADOW · Chỉ quan sát, không sửa Entry/TP/SL hoặc gửi Telegram.','Điểm hội tụ kỹ thuật, không phải xác suất thắng.','Nguồn: '+new Set(rows.map(r=>r.source)).size+' nhóm dữ liệu · '+rows.length+' dòng còn mới · PAPER '+[...paper.values()].filter(t=>now-t<120000).length+' mã'];
  for(const r of rows)lines.push(r.sym+' '+r.tf+' · '+r.regime+' · L '+r.longScore+' / S '+r.shortScore+' · MTF '+(r.mtf===null?'—':r.mtf+' ('+r.mtfCount+')')+'\n  Taker Δ '+fmt(r.takerDeltaPct,1)+'% · ATR percentile '+fmt(r.atrPercentile,1)+' · Sweep '+(r.sweep||'—')+' · BOS quan sát '+(r.breakout||'—')+'\n  AVWAP đáy/đỉnh '+fmt(r.avwapLow)+' / '+fmt(r.avwapHigh)+' · HT/KC '+fmt(r.support)+' / '+fmt(r.resistance)+' · '+(r.live?'LIVE':'CLOSED'));
  const text=lines.join('\n');if(out.textContent!==text)out.textContent=text;
 }
 function mount(){const host=document.getElementById('vr1')||document.getElementById('vr249controls')||document.body;if(!host)return;if(panel){if(!panel.isConnected)host.append(panel);return;}panel=document.createElement('details');panel.id='vietSuperBrainR138';panel.style.cssText='border:1px solid #43566b;border-radius:6px;padding:5px;min-width:0;max-width:100%;box-sizing:border-box';const title=document.createElement('summary');title.textContent='SUPER BRAIN V1.0 · SHADOW';const out=document.createElement('pre');out.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;max-height:280px;overflow:auto;font-size:11px';panel.append(title,out);host.append(panel);panel.addEventListener('toggle',()=>{if(panel.open)paint()});}
 window.vietSuperBrainR138=Object.freeze({accept,paperSeen,snapshot});
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
 setInterval(mount,3000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&panel?.open)paint()});
}
export function brainSelfTest(){
 const E=brainEngine(),span=60000,base=1700000040000,now=base+61*span+1000;
 const rows=Array.from({length:62},(_,i)=>{const p=100+i*.2;return [base+i*span,p,p+.5,p-.5,p+.2,10,base+(i+1)*span-1,1000+i,10,7,700]});
 const v=E.analyze(rows,'1m',now);
 if(!v||!v.live||v.longScore<=v.shortScore||v.atrPercentile===null||v.takerDeltaPct<=0||!Number.isFinite(v.avwapLow))throw Error('SUPER BRAIN rising fixture');
 const broken=rows.slice();broken.splice(30,1);if(E.analyze(broken,'1m',now)!==null)throw Error('SUPER BRAIN gap guard');
 if(E.analyze(rows,'1m',now+3*span)!==null)throw Error('SUPER BRAIN stale guard');
 const invalid=rows.map(r=>r.slice());invalid[60][10]=2000;if(E.analyze(invalid,'1m',now)!==null)throw Error('SUPER BRAIN taker guard');
 const low=rows.map(r=>r.slice());low[61][3]=90;const s=E.analyze(low,'1m',now);if(s?.sweep!=='LOW'&&s?.sweep!=='BOTH')throw Error('SUPER BRAIN sweep');
 return true;
}
export function applySuperBrainR138(html){
 brainSelfTest();
 const one=(a,b)=>{const n=html.split(a).length-1;if(n!==1)throw Error('SUPER BRAIN integration marker count '+n+': '+a.slice(0,100));html=html.replace(a,()=>b);};
 one('function bot07SnapshotR7(st,now,ms,f,dir){','function bot07SnapshotR7(st,now,ms,f,dir){\n try{window.vietSuperBrainR138?.accept(st.sym?"BOT01":"BOT07",st.p.symbol.value,st.p.tf.value,st.p.data,now)}catch{}');
 one('return await window.vr23candles(sym,tf,child.signal)','const r=await window.vr23candles(sym,tf,child.signal);try{window.vietSuperBrainR138?.accept("BOT02–06",sym,tf,r)}catch{}return r');
 one('function feed(source,sym,plans,live,now,meta){','function feed(source,sym,plans,live,now,meta){\n try{window.vietSuperBrainR138?.paperSeen(sym,plans,now,meta?.active)}catch{}');
 const get="const j=await r.json();if(j?.code<0)throw Error('Binance '+j.code);return j";
 one(get,"const j=await r.json();if(j?.code<0)throw Error('Binance '+j.code);try{if(path==='/fapi/v1/klines')window.vietSuperBrainR138?.accept('BOT09',params.symbol,params.interval,j)}catch{}return j");
 const js='('+brainBrowser.toString()+')('+brainEngine.toString()+');';new Function(js);
 return html+'<script id="vietSuperBrainR138Script">'+js+'</script>';
}
