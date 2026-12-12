import {waveRead150,wavePlan150,waveBrain150} from './wave-r150.mjs';
function regime151(w,p){
 const b=w.bars,a=w.atr,n=b.length;if(n<40||!(a>0))return null;
 const cost=p*.0014,med=x=>x.slice().sort((u,v)=>u-v)[Math.floor(x.length/2)]||0;
 const tr=(q,i)=>Math.max(q.h-q.l,i?Math.abs(q.h-b[i-1].c):0,i?Math.abs(q.l-b[i-1].c):0);
 const rr=b.map(tr);
 function box(end,len){
  if(end<len+12)return null;const x=b.slice(end-len,end),hi=Math.max(...x.map(q=>q.h)),lo=Math.min(...x.map(q=>q.l)),width=hi-lo;
  const travel=x.slice(1).reduce((s,q,i)=>s+Math.abs(q.c-x[i].c),0),er=travel?Math.abs(x.at(-1).c-x[0].c)/travel:0;
  const prev=med(rr.slice(Math.max(0,end-len-24),end-len)),unit=med(rr.slice(end-len,end));
  const touch=(side)=>x.filter(q=>side===1?q.h>=hi-.2*width:q.l<=lo+.2*width).length;
  const range=width>0&&er<=.38&&touch(1)>=2&&touch(-1)>=2&&width<=Math.max(9*unit,3*cost);
  return {hi,lo,width,er,unit,prev,range,narrow:range&&(width<=3*cost||prev>0&&unit<=.78*prev),at:x[0].at,endAt:x.at(-1).at,len};
 }
 const current=[16,24,32].map(k=>box(n,k)).filter(Boolean).filter(q=>q.range).sort((u,v)=>Number(v.narrow)-Number(u.narrow)||u.width-v.width)[0];
 // The first candle outside a frozen prior box is the event identity. No future candles used.
 let events=[];
 for(let j=Math.max(32,n-9);j<n;j++){
  const k=b[j];for(const len of [16,24,32]){
   const q=box(j,len);if(!q?.range)continue;
   for(const s of [1,-1]){
    const edge=s===1?q.hi:q.lo,buffer=Math.max(.12*q.unit,.00003*p),exc=s*(k.c-edge),wick=s*((s===1?k.h:k.l)-edge);
    if(wick<=buffer||exc<=buffer)continue; // wick-only sweep is not a failed closed breakout
    // Avoid relabelling a continuation candle as a new break of the same range.
    if(s*(b[j-1].c-edge)>0)continue;
    const vol=med(b.slice(j-len,j).map(v=>v.v).filter(Number.isFinite)),rv=vol>0?k.v/vol:null;
    const impulse=exc>buffer&&s*(k.c-k.o)>0&&k.h-k.l>=1.2*q.unit;
    const flow=Number.isFinite(k.d)&&s*k.d>0,follow=b.slice(j+1),failure=follow.find(v=>s*(v.c-edge)<-buffer),failed=!!failure;
    const retest=!failed&&impulse&&follow.find(v=>(s===1?v.l:v.h)*s<=edge*s+.25*q.unit&&s*(v.c-edge)>buffer&&s*(v.c-v.o)>0&&Number.isFinite(v.d)&&s*v.d>0);
    const phase=failed?'FALSE_BREAK':retest&&flow&&rv>=1.1?'RETEST':impulse&&flow&&rv>=1.1?'BREAKOUT':'EXPANSION';
    events.push({...q,phase,side:s,edge,eventAt:k.at,closed:w.at,triggerAt:failure?.at||retest?.at||k.at,rv,flow,tf:w.tf,span:w.span,cv:w.flow,atr:a});
   }
  }
 }
 events.sort((u,v)=>v.eventAt-u.eventAt||({FALSE_BREAK:4,RETEST:3,BREAKOUT:2,EXPANSION:1}[v.phase]-{FALSE_BREAK:4,RETEST:3,BREAKOUT:2,EXPANSION:1}[u.phase])||v.len-u.len);
 const e=events[0];
 if(e&&n-1-b.findIndex(k=>k.at===e.triggerAt)<= (e.phase==='FALSE_BREAK'||e.phase==='RETEST'?2:5))return e;
 if(current)return {...current,phase:current.narrow?'NARROW':'RANGE',side:0,eventAt:current.at,closed:w.at,tf:w.tf,span:w.span,cv:w.flow,atr:a};
 return {phase:w.trend?'TREND':'TRANSITION',side:w.trend||0,tf:w.tf,span:w.span,closed:w.at,eventAt:w.at,cv:w.flow,atr:a};
}

function earlyPlan151(r,w,all,p,enabled,sym){
 if(r.phase!=='RETEST'||!enabled(r.side,sym)||r.triggerAt!==w.at||!Number.isFinite(w.flow)||r.side*w.flow<=0)return null;
 const s=r.side,a=r.unit,edge=r.edge,k=w.bars.at(-1),low=edge-.25*a,high=edge+.25*a;
 if(!(a>0)||s*(p-edge)<=0||Math.abs(p-k.c)>.5*a||Math.abs(p-edge)>1.5*a)return null;
 const entry=p,sl=s===1?Math.min(low,k.l)-.25*a:Math.max(high,k.h)+.25*a,cost=entry*.0014,risk=s*(entry-sl);
 if(!(risk>0&&sl>0))return null;
 const walls=[];
 for(const q of all)for(const z of q.piv.slice(-12))if(z.type===s&&s*(z.v-edge)>0&&z.at<r.eventAt)walls.push({v:z.v,tf:q.tf});
 const targets=[],sources=[];
 for(const q of walls.sort((u,v)=>s*(u.v-v.v))){const v=q.v-s*.1*a;if(targets.length&&Math.abs(v-targets.at(-1))<.3*a)continue;targets.push(v);sources.push(q.tf);if(targets.length===3)break}
 if(!targets.length||s*(targets[0]-entry)<=cost)return null;
 const rrs=targets.map(v=>(s*(v-entry)-cost)/(risk+cost)),weights=targets.length===3?[.5,.3,.2]:targets.length===2?[.6,.4]:[1],basket=rrs.reduce((z,v,i)=>z+v*weights[i],0);
 if(rrs[0]<=0||basket<1)return null;
 const parent=all.find(q=>q.width>r.width*2&&q.trend===s&&q.l?.v<=p&&p<=q.h?.v),kind=parent&&Math.abs(targets.at(-1)-entry)>=.3*parent.width?'SWING':'SCALP';
 return {kind,side:s,name:'BREAKOUT-RETEST',tf:w.tf,confirmTF:w.tf,closed:w.at,confirmClosed:w.at,flow:w.flow,flowTF:w.tf,eligible:true,watch:false,unit:a,near:Math.abs(p-edge)/a,score:12,regime:r.phase,reason:'Phá vùng tích lũy, retest và CVD cùng chiều; giá tham chiếu LIVE',z:{feasible:true,entry,sl,low,high,targets,rrs,basket},anchor:edge,sourceTargets:sources};
}

function brain151(sym,p,now,fresh,expected,enabled,heat){
 const base=waveBrain150(sym,p,now,fresh,expected,enabled,heat);
 const all=fresh.flatMap(([tf,x])=>{const w=waveRead150(x.wave150||[],x.span12,now);return w&&w.at===x.closedAt?[{...w,tf,flow:x.ind18?.cvPct}]:[]});
 const ordered=all.slice().sort((a,b)=>a.span-b.span),rs=ordered.map(w=>regime151(w,p)).filter(Boolean);
 const local=rs.filter(r=>r.span<=Math.max(ordered[0]?.span||0,(ordered[2]||ordered.at(-1))?.span||0));
 const active=local.filter(r=>['EXPANSION','BREAKOUT','RETEST','FALSE_BREAK'].includes(r.phase)&&now-r.triggerAt<=Math.min((r.phase==='FALSE_BREAK'||r.phase==='RETEST'?3:6)*r.span,1800000)).sort((a,b)=>b.eventAt-a.eventAt||a.span-b.span)[0];
 const narrow=local.filter(r=>r.phase==='NARROW').sort((a,b)=>a.width-b.width)[0];
 const focus=active||narrow||local.find(r=>r.phase==='RANGE')||local[0]||rs[0];
 const valid=all.filter(w=>w.h&&w.l&&w.width>0),outer=valid.slice().sort((a,b)=>b.width-a.width)[0];
 const nearUnit=ordered.slice(0,3).map(w=>w.atr).sort((a,b)=>a-b),u=nearUnit[Math.floor(nearUnit.length/2)]||0;
 let candidates=[];
 for(const r of rs)if(r.phase==='RETEST'&&now-r.closed<=Math.min(r.span,1800000)){const w=all.find(q=>q.tf===r.tf),c=earlyPlan151(r,w,valid,p,enabled,sym);if(c)candidates.push(c)}
 if(!active&&!narrow&&u>0){
  for(const w of valid){
   const r=rs.find(q=>q.tf===w.tf);
   if(!r||!['TREND','RANGE'].includes(r.phase)||r.phase==='RANGE'&&r.width<=3*p*.0014)continue;
   for(const c of wavePlan150(w,valid,p,now,enabled,sym)){
    if(Math.abs(c.z.entry-p)>Math.max(2*u,p*.0014)||c.side*(c.z.targets[0]-p)<=p*.0014)continue;
    // A genuine intermediate swing must not disappear just because the parent has a larger amplitude.
    const nearer=valid.flatMap(q=>q.piv.slice(-6).filter(z=>z.type===c.side&&c.side*(z.v-c.z.entry)>0&&c.side*(c.z.targets[0]-z.v)>0).map(z=>({v:z.v,tf:q.tf}))).sort((a,b)=>c.side*(a.v-b.v))[0];
    if(nearer){
     const t=nearer.v-c.side*.1*u,cost=c.z.entry*.0014,risk=c.side*(c.z.entry-c.z.sl),r1=(c.side*(t-c.z.entry)-cost)/(risk+cost);
     if(r1<=0||c.side*(t-p)<=cost)continue;
     const tps=[t,...c.z.targets].slice(0,3),rrs=tps.map(v=>(c.side*(v-c.z.entry)-cost)/(risk+cost)),weights=tps.length===3?[.5,.3,.2]:tps.length===2?[.6,.4]:[1],basket=rrs.reduce((s,v,i)=>s+v*weights[i],0);
     if(basket<1)continue;c.z={...c.z,targets:tps,rrs,basket};c.sourceTargets=[nearer.tf,...c.sourceTargets].slice(0,3);
    }
    c.maxWatchDistance=Math.max(2*u,p*.0014);candidates.push(c);
   }
  }
 }
 if(active&&active.phase!=='RETEST')candidates=[];
 if(active?.phase==='RETEST')candidates=candidates.filter(c=>c.side===active.side&&c.name==='BREAKOUT-RETEST');
 if(narrow&&!active)candidates=[];
 candidates.sort((a,b)=>Number(b.eligible)-Number(a.eligible)||Math.abs(a.z.entry-p)-Math.abs(b.z.entry-p)||b.score-a.score);
 const top=candidates[0],opp=top&&candidates.find(c=>c.side!==top.side&&c.eligible===top.eligible),best=opp&&Math.abs(top.score-opp.score)<2?null:top;
 const labels={NARROW:'SIDEWAY HẸP / NÉN BIÊN',RANGE:'SIDEWAY',EXPANSION:'MỞ RỘNG BIÊN · CHƯA XÁC NHẬN',BREAKOUT:'PHÁ BIÊN · CHỜ RETEST',RETEST:'RETEST GIỮ BIÊN',FALSE_BREAK:'PHÁ GIẢ / QUAY VÀO BIÊN',TREND:'XU HƯỚNG',TRANSITION:'CHUYỂN PHA / CHƯA RÕ'};
 const f=v=>Number.isFinite(v)?Number(v.toPrecision(8)).toString():'—';
 const phase=focus?labels[focus.phase]:'CHỜ DỮ LIỆU';
 const why=best?best.reason:focus?.phase==='NARROW'?'Biên hẹp hoặc nén biến động; quan sát hai biên, không ép Entry':focus?.phase==='FALSE_BREAK'?'Phá biên thất bại; không đuổi giá hoặc tự đảo chiều':active?'Theo dõi chuyển pha, chưa đủ Entry/TP sau phí':'Không có sóng gần LIVE đủ lợi thế sau phí';
 const path=focus?.hi?`Biên ${f(focus.lo)}–${f(focus.hi)}. Đóng vượt biên, kiểm tra dòng tiền và retest; trở lại biên thì vô hiệu.`:base.path;
 return {...base,regime:focus?{...focus,label:phase}:null,regimes:rs.map(r=>({...r,label:labels[r.phase]})),context:phase+(focus?' · '+focus.tf.toUpperCase():'')+' | '+base.context,position:focus?.hi?(p<focus.lo?'Dưới biên':p>focus.hi?'Trên biên':'Trong biên'):base.position,path,why,focus:[...new Set([focus?.tf,best?.tf,outer?.tf,...base.focus].filter(Boolean))].slice(0,6),rows:best?[{kind:best.kind,candidate:best,status:best.eligible?'XÁC NHẬN NGHIÊN CỨU':'CHỜ PHẢN ỨNG'}]:[],macroWatch:base.rows[0]?.candidate&&!best?{tf:base.rows[0].candidate.tf,entry:base.rows[0].candidate.z.entry}:null};
}

function alert151(sym,r,prev){
 if(!r||!['NARROW','EXPANSION','BREAKOUT','RETEST','FALSE_BREAK'].includes(r.phase))return null;
 const state=r.phase+'|'+r.side,identity=r.phase==='NARROW'?state:state+'|'+r.eventAt;
 if(prev?.identity===identity||prev?.state===state&&(r.phase==='NARROW'||r.closed-prev.closed<120000)||prev&&r.closed<=prev.closed)return null;
 const f=v=>Number.isFinite(v)?Number(v.toPrecision(8)).toString():'—',dir=r.side===1?'TĂNG':r.side===-1?'GIẢM':'TRUNG TÍNH';
 return {identity,state,closed:r.closed,id:['bot07','regime151',sym,r.phase,r.side,r.phase==='NARROW'?r.closed:r.eventAt].join(':'),text:sym+'\nR15.1 · '+r.phase+' · '+r.tf.toUpperCase()+' · '+dir+'\nBiên '+f(r.lo)+'–'+f(r.hi)+'\nCVD '+(Number.isFinite(r.cv)?r.cv.toFixed(2)+'%':'—')+'\nCảnh báo trạng thái · không phải tín hiệu Entry.'};
}

function validCandidate151(c,p){
 if(!c?.z||!(p>0&&c.unit>0))return false;
 const z=c.z,s=c.side,limit=c.eligible?Math.max(.6*c.unit,z.high-z.low):(c.maxWatchDistance||Math.max(.6*c.unit,z.high-z.low));
 return s*(p-z.sl)>0&&s*(z.targets[0]-p)>p*.0014&&Math.abs(p-z.entry)<=limit;
}
function fixtures151(){
 const span=60000;function series(side=1){let bars=[];const add=(o,c,h,l,v=100,d=0)=>bars.push({o,c,h,l,v,d,at:(bars.length+1)*span-1});for(let i=0;i<48;i++){const c=1000+Math.sin(i*Math.PI/2)*.8;add(c,c,c+.3,c-.3)}return {bars,add}}
 const read=b=>regime151({bars:b,atr:1,tf:'1m',span,at:b.at(-1).at,flow:4,trend:0},b.at(-1).c);
 const x=series(),r=read(x.bars);if(r?.phase!=='NARROW')throw Error('R151 narrow '+JSON.stringify(r));
 x.add(1000,1003.5,1003.8,999.9,200,80);let a=read(x.bars);if(a.phase!=='BREAKOUT'||a.side!==1)throw Error('R151 up break '+JSON.stringify(a));
 const ev=a.eventAt;x.add(1002,1002.6,1003,1001,160,60);a=read(x.bars);if(a.phase!=='RETEST'||a.eventAt!==ev)throw Error('R151 retest '+JSON.stringify(a));
 x.add(1002,999.8,1002.2,999.4,200,-80);a=read(x.bars);if(a.phase!=='FALSE_BREAK')throw Error('R151 false '+JSON.stringify(a));
 const wickOnly=series();wickOnly.add(1000,1000,1004,999.7,200,0);if(read(wickOnly.bars).phase==='FALSE_BREAK')throw Error('R151 wick-only false classification');
 const y=series();y.add(1000,996.5,1000.1,996.2,200,-80);a=read(y.bars);if(a.phase!=='BREAKOUT'||a.side!==-1)throw Error('R151 down break');
 const msg=alert151('BTCUSDT',r,null);if(!msg||alert151('BTCUSDT',{...r,closed:r.closed+span},msg))throw Error('R151 dedupe');
 return 'R15.1 narrow range, mirrored breakout, retest, false breakout and alert dedupe fixtures passed';
}

export function applyR151(html){
 const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error('R151 marker '+a.slice(0,120));return s.replace(a,()=>b)};
 const runtime=[regime151,earlyPlan151,brain151,alert151,validCandidate151].map(f=>f.toString()).join('\n');
 html=one(html,'function waveSnapshot150(c){',runtime+'\nfunction waveSnapshot150(c){');
 html=one(html,'s=waveBrain150(sym,live.price,now,fresh,','s=brain151(sym,live.price,now,fresh,');
 html=one(html,"s?.why,r,s?.waves]","s?.why,r,s?.waves,s?.regime,s?.macroWatch]");
 html=one(html,"line('Nhận định',s?.context||'CHỜ DỮ LIỆU');","line('Trạng thái',s?.regime?.label||'CHỜ DỮ LIỆU');line('Biên theo dõi',s?.regime?.hi?f(s.regime.lo)+'–'+f(s.regime.hi)+' · '+s.regime.tf.toUpperCase():'—');line('Nhận định',s?.context||'CHỜ DỮ LIỆU');");
 html=one(html,"for(const w of s?.waves||[])add(d,'div',sw(w)+' · '+w.mode+' · '+w.phase);","for(const w of s?.waves||[])add(d,'div',sw(w)+' · '+w.mode+' · '+w.phase);for(const q of s?.regimes||[])add(d,'div',q.tf.toUpperCase()+' · '+q.label);if(s?.macroWatch)add(d,'div','VÙNG XA (chỉ đối chứng): '+f(s.macroWatch.entry)+' · '+s.macroWatch.tf.toUpperCase());");
 html=one(html,"research141.append(researchStatus141);outside18.append(research141);",`research141.append(researchStatus141);const early151=document.createElement('input'),earlyLabel151=document.createElement('label');early151.type='checkbox';early151.id='b07Regime151';try{early151.checked=localStorage.getItem(early151.id)==='on'}catch{}early151.onchange=()=>{try{localStorage.setItem(early151.id,early151.checked?'on':'off')}catch{}};earlyLabel151.append(early151,document.createTextNode(' Cảnh báo chuyển pha (không Entry)'));research141.append(earlyLabel151);outside18.append(research141);`);
 const marker="const cache=st.summary142,valid=cache?.sym===sym&&now-cache.at<=8000;";
 html=one(html,marker,marker+`
 const rg=valid?cache.regime:null;
 if(early151.checked&&rg&&fresh.get(rg.tf)?.closedAt===rg.closed&&now-rg.closed<=Math.min(2*rg.span,1800000)){
  const key='b07Regime151:'+sym;let old=null;try{old=JSON.parse(localStorage.getItem(key)||'null')}catch{}
  if(!['NARROW','EXPANSION','BREAKOUT','RETEST','FALSE_BREAK'].includes(rg.phase)){try{localStorage.removeItem(key)}catch{}}
  else if(!rg.side||window.b07Direction142?.(rg.side,sym)){
   const e=alert151(sym,rg,old);
   if(e){busy141=true;cursor141=(idx+1)%states.length;try{const result=await window.bot07Relay18.send(e.id,e.text);if(result==='SENT'||result==='DUP'){try{localStorage.setItem(key,JSON.stringify({identity:e.identity,state:e.state,closed:e.closed}))}catch{}researchStatus141.textContent='R15.1 · '+sym+' '+rg.label+' · '+result;after141=Date.now()+2000}}catch(err){after141=Date.now()+15000;researchStatus141.textContent='R15.1 · lỗi gửi trạng thái'}finally{busy141=false}return;}
  }
 }
 `);
 // An actual confirmed LIVE reference can be outside the retest band; the band is not the execution price.
 html=one(html,'!validWave150(c,live.price)','!validCandidate151(c,live.price)');
 html=one(html,'!bot07Base142(c.z,c.side,p)','!bot07Base142(c.eligible?{...c.z,low:Math.min(c.z.low,c.z.entry),high:Math.max(c.z.high,c.z.entry)}:c.z,c.side,p)');
 html=html.replaceAll('R15.0 WAVE INTELLIGENCE','R15.1 REGIME & NESTED WAVE').replaceAll('R15.0 · WAVE INTELLIGENCE','R15.1 · REGIME & NESTED WAVE').replaceAll('R15.0 · Bật','R15.1 · Bật').replaceAll('R15.0 tự đọc','R15.1 tự đọc').replaceAll('cảnh báo R15.0','cảnh báo R15.1').replaceAll('R15.0 · lỗi gửi','R15.1 · lỗi gửi').replaceAll("R15.0 · '+sym","R15.1 · '+sym").replaceAll("R15.0 · '+p.kind","R15.1 · '+p.kind").replaceAll("R15.0 '+kind","R15.1 '+kind").replaceAll("'research150',sym","'research151',sym").replaceAll("'b07Research150:'","'b07Research151:'");
 console.log(fixtures151());return html;
}
export {brain151,regime151,earlyPlan151};
