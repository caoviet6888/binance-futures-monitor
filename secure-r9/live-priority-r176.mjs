import {hollowSideR183} from './turn-window.mjs';
export {hollowSideR183};
export function applyLiveR176(html){
 const one=(a,b)=>{if(html.split(a).length!==2)throw Error('R176 anchor '+a.slice(0,100)+' '+(html.split(a).length-1));html=html.replace(a,()=>b)};
 // The normal market quote is always preferred, fallback only for the three strategy lanes.
 one("qv=quotes.get(sym),now=Date.now(),mask273=mask274(sym,tf);","now=Date.now(),mask273=mask274(sym,tf),nativeQ176=quotes.get(sym),qv=['smartmacd','smartema','boll'].some(k=>mask273.has(k))?triQuoteR176(sym,now,nativeQ176):nativeQ176;");
 one("const c=out.find(z=>z.kind===kind&&z.cross253&&z.side===side);","const c=out.find(z=>z.kind===kind&&z.cross253&&z.side===side&&waveCrossR164(item,z,now));");
 one("const candidate=result.out.find(z=>z.side===side);","const candidate=result.out.find(z=>z.side===side&&waveCrossR164(item,z,now));");
 one("source:z.ai166?'AI '","source:z.wideAI?'VÒNG LỚN · '+(z.side===1?'ĐÁY LONG':'ĐỈNH SHORT')+' · AI '+(z.wideAI.score??'—'):z.ai166?'AI '");
 one("const score=isWave?w.score:n?.ai166?.score;","const score=n?.wideAI?.score??(isWave?w.score:n?.ai166?.score);");
 one("row.blocked=true;row.status+=' · TÍN HIỆU GỐC CHƯA QUA AI';","row.blocked=!(n?.valid252&&n.hist183&&n.wideAI);row.status+=row.blocked?' · HẾT HIỆU LỰC':' · AI THAM KHẢO';");
 one("quote=quotes.get(item.sym);","quote=triRouteR169(item.type)?triQuoteR176(item.sym,now,quotes.get(item.sym)):quotes.get(item.sym);");
 one("const syms=chooseBatch(universe,radarPinsR166.length?[...pins.slice(0,6),...radarPinsR166,...top298,...custom298]:[...top298,...custom298,...pins],attempted,covered)","const triOnlyR176=botMask249.size>0&&[...botMask249].every(k=>['smartmacd','smartema','boll'].includes(k)),capR176=batchLimitR176(frameUnion273(botMask249,botFrames273).length,scanLastR176,triOnlyR176);const syms=chooseBatch(universe,radarPinsR166.length?[...radarPinsR166,...pins.slice(0,6),...top298,...custom298]:[...top298,...custom298,...pins],attempted,covered,capR176)");
 one("await Promise.all([worker(),worker(),worker()]);if(id!==epoch)return;","await Promise.all([worker(),worker(),worker()]);if(id!==epoch)return;scanLastR176={ms:Date.now()-cycleStart237,error:errors,limited};");
 // Capture actual BOLL gates without changing any detector threshold.
 const start=html.indexOf('function bollSignal266(closed,snap,now,atr){'),end=html.indexOf('function bollLabel266(',start);
 if(start<0||end<=start)throw Error('R176 boll scope');
 let s=html.slice(start,end);const replace=(a,b)=>{if(s.split(a).length!==2)throw Error('R176 boll '+a.slice(0,80));s=s.replace(a,()=>b)};
 replace('function bollSignal266(closed,snap,now,atr){','function bollSignal266(closed,snap,now,atr,diag=()=>{}){');
 replace('closed.length<130||!(atr>0))return null;',"closed.length<130||!(atr>0)){diag('THIẾU NẾN LIVE / ATR');return null}");
 replace("qv<0)return null;","qv<0){diag('NẾN LIVE KHÔNG HỢP LỆ');return null}");
 replace("if(!b||!live||!(b.w>0)||h<=l)return null;","if(!b||!live||!(b.w>0)||h<=l){diag('THIẾU BIÊN / THÂN NẾN');return null}");
 replace("if(widths.length!==100)return null;","if(widths.length!==100){diag('THIẾU MẪU BOLL');return null}");
 replace("if(!neck)return null;","if(!neck){diag('CHƯA ĐỦ CO THẮT');return null}");
 replace("!(live.w>b.w&&bollOpening269(b,live)))return null;","!(live.w>b.w&&bollOpening269(b,live))){diag('CO THẮT · CHỜ MỞ BIÊN');return null}");
 replace("if(!(half>0))return null;","if(!(half>0)){diag('BIÊN KHÔNG HỢP LỆ');return null}");
 replace("if(body<.45*range||body<.08*(neck.u-neck.l))return null;","if(body<.45*range||body<.08*(neck.u-neck.l)){diag('MỞ BIÊN · THÂN NẾN YẾU');return null}");
 replace("if(!long&&!short)return null;","if(!long&&!short){diag('MỞ BIÊN · CHƯA RÕ HƯỚNG');return null}");
 replace("if(!(stop>0&&side*(p-stop)>0))return null;","if(!(stop>0&&side*(p-stop)>0)){diag('SL KHÔNG HỢP LỆ',side);return null}");
 replace("if(!volume)return null;const rv=volume.rv;","if(!volume){diag('MỞ BIÊN · VOLUME CHƯA ĐẠT',side);return null}const rv=volume.rv;diag('TÍN HIỆU KỸ THUẬT',side);");
 html=html.slice(0,start)+s+html.slice(end);
 one("const snap=emaLive265b.get(key);if(!snap||item.lastBoll266===snap.at)return;item.lastBoll266=snap.at;","const snap=emaLive265b.get(key);if(!snap){bollAuditR176(key,'CHỜ WS NẾN LIVE',Date.now());return}if(item.lastBoll266===snap.at)return;item.lastBoll266=snap.at;");
 one("candidate=bollSignal266(item.closed252,snap,now,atr);","candidate=bollSignal266(item.closed252,snap,now,atr,(reason,side)=>bollAuditR176(key,reason,now,side));");
 return install06B(applyQualityR182(applyQualityR181(applyBudgetR180(applyCoreR179(applyRecoveryR178(applyEarlyR177(html)))))));
}


/* R177: real exchange kline, first impulse, no mandatory BOLL squeeze.
   Keep legacy engine, relay routes, risk filters and BOT07 unchanged. */
export function impulseR177(closed,snap,now,atr){
 if(!Array.isArray(closed)||closed.length<100||!snap||!Number.isFinite(snap.at)||now-snap.at>5000||snap.at>now+1000||!(atr>0))return null;
 const x=snap.bar;if(!Array.isArray(x)||[0,1,2,3,4,6,7,10].some(i=>x[i]==null||x[i]===''||!Number.isFinite(+x[i])))return null;
 const [t,o,h,l,p,,,q]=x.map(Number),end=+x[6],buy=+x[10],span=end-t+1,progress=Math.min(1,(snap.at-t)/span);if(snap.closed&&+closed.at(-1)[0]===t)closed=closed.slice(0,-1);
 if(t!==+closed.at(-1)[6]+1||span!==+closed.at(-1)[6]- +closed.at(-1)[0]+1||progress<.03||progress>1||(!snap.closed&&now>end+1000)||snap.at>end+1000||l<=0||h<Math.max(o,p)||l>Math.min(o,p)||q<=0||buy<0||buy>q)return null;
 const prev=closed.slice(-20),vol=prev.map(r=>+r[7]);if(vol.some(v=>!Number.isFinite(v)||v<0))return null;
 const avg=vol.reduce((a,b)=>a+b,0)/20,rv=q/(avg*progress),delta=100*(2*buy/q-1),side=Math.sign(p-o),body=Math.abs(p-o);
 if(!(avg>0)||q<avg*.08||rv<1.5||!side||side*delta<10||body<.15*atr||body<.4*(h-l)||side*(p- +closed.at(-1)[4])<=0)return null;
 const prior=prev.slice(-3),run=prior.every(r=>side*(+r[4]- +r[1])>0)&&side*(p- +prior[0][1])>1.8*atr;
 if(run||body>2.2*atr)return null;
 const values=closed.map(r=>+r[4]);if(values.some(v=>!Number.isFinite(v)||v<=0))return null;
 const ema=(a,k)=>{let v=a[0];return a.map(p=>(v+=(p-v)*2/(k+1)))},a=[...values,p],slow=ema(a,26),dif=ema(a,12).map((v,i)=>v-slow[i]),signal=ema(dif,9),n=a.length-1;
 const phase=(fast,slow,limit)=>{const d=i=>side*(fast[i]-slow[i]),v=d(n),prev=d(n-1),older=d(n-2),turn=side*(fast[n]-fast[n-1])>0;if(!turn)return null;
 if(v>0&&prev<=0)return 'crossed';
 if(v<=0&&prev<0&&v>prev&&Math.abs(v)<=atr*limit&&(v-prev)>=Math.max(atr*.0005,Math.abs(prev)*.12))return 'near';
 if(v>0&&prev>0&&older<=0&&v>prev)return 'first-confirmed';
 return null;};
 const band=a=>{const m=a.reduce((s,v)=>s+v,0)/a.length,sd=Math.sqrt(a.reduce((s,v)=>s+(v-m)**2,0)/a.length);return {m,w:4.4*sd,half:2.2*sd}};
 const b=band(values.slice(-20)),live=band(a.slice(-20)),before=band(values.slice(-21,-1)),exp=b.w>0?live.w/b.w-1:null,previous=before.w>0?b.w/before.w-1:0;
 const band180=bandR180(values,p,side,atr),wave180=waveR180(closed,p,side,atr,ema(a,20).at(-1),band180?.age??0);const boll=band180?.open?'open':null;
 const priorQ=prior.reduce((s,r)=>s+ +r[7],0),priorBuy=prior.reduce((s,r)=>s+ +r[10],0),priorDelta=priorQ>0&&Number.isFinite(priorBuy)&&priorBuy>=0&&priorBuy<=priorQ?100*(2*priorBuy/priorQ-1):null;
 return {side,t,o,h,l,p,rv,delta,progress,band180,wave180,closed:!!snap.closed,priorDelta,phases:{MACD:phase(dif,signal,.15),EMA:phase(ema(a,9),ema(a,20),.4),BOLL:boll},exp,prevWidth:b.w,liveWidth:live.w,position:wave180?.score??Math.max(0,100-30*body/atr),at:snap.at};
}
export function lowerEntryR177(raw,start,span,side,now,price,atr){
 if(!Array.isArray(raw)||!span||!(atr>0))return {ready:false,entries:[],stops:[]};
 const a=raw.filter(r=>Array.isArray(r)&&+r[6]<now&&+r[0]>=start).slice(-30);
 if(a.length<2||now- +a.at(-1)[6]>2*span||a.some((r,i)=>[0,1,2,3,4,6].some(k=>!Number.isFinite(+r[k]))||+r[3]<=0||+r[2]<Math.max(+r[1],+r[4])||+r[3]>Math.min(+r[1],+r[4])||+r[6]- +r[0]+1!==span||i&&+r[0]-+a[i-1][0]!==span))return {ready:false,entries:[],stops:[]};
 const last=a.at(-1),prev=a.at(-2),ix=side===1?3:2,ready=side*(+last[4]- +last[1])>0&&side*(+last[4]- +(side===1?prev[2]:prev[3]))>0&&side*(price- +last[4])>=-.15*atr;
 const entries=[],stops=[];
 for(let i=1;i<a.length-1;i++){const v=+a[i][ix];if(side*(+a[i-1][ix]-v)>0&&a.slice(i+1).every(r=>side*(+r[ix]-v)>0)&&side*(price-v)>.15*atr){stops.push(v);entries.push(+a[i][4]);}}
 if(ready)entries.push(side===1?+prev[2]:+prev[3]);
 return {ready,entries,stops};
}
export function qualityR177(z,b,higher,f,side,plan,threshold){
 if(!z.early177)return moneyQualityR168(b,higher,f,z.side,plan,threshold);
 const e=z.early177,d=z.side,clamp=x=>Math.max(0,Math.min(100,x)),finite=Number.isFinite;
 const local=finite(b?.longScore)?(d===1?b.longScore:100-b.longScore):null;
 const parts=partsR180(z,b,f);
 let coverage=0,total=0;for(const [w,v] of parts)if(finite(v)){coverage+=w;total+=w*clamp(v)/100;}
 const score=Math.round(total),conflict=[f.live,f.book].some(v=>finite(v)&&d*v<-35)||d*e.delta<10;
 const stale=!z.valid252||(!e.closed&&Date.now()-e.at>5000);const late=e.wave180?.stage==='LATE'||(z.kind==='BOLL'&&e.wave180?.stage==='MID');const ok=!!plan&&coverage>=65&&score>=threshold&&!conflict&&!stale&&!late;
 return {score,coverage,rr:plan?.rr??null,ok,reason:stale?'CHỜ XÁC NHẬN NẾN LIVE':late?'SÓNG TIẾP DIỄN / CUỐI SÓNG · CHỈ NGHIÊN CỨU':conflict?'DÒNG TIỀN NGƯỢC':!plan?'CHÂN SÓNG · CHỜ ENTRY/3 TP/SL':coverage<65?'THIẾU DỮ LIỆU AI':score<threshold?'AI DƯỚI '+threshold:'AI ĐẠT LỌC',flow:{...f,side:d,bar:e.delta},plan};
}
export function earlyCandidateR177(kind,k,snap,now,atr,sym,tf){
 const e=impulseR177(k,snap,now,atr),phase=e?.phases[kind];if(!phase)return null;
 const q={p:e.p,at:e.at},n=k.length,side=e.side,owner=kind==='BOLL'?'boll':crossingOwner262(kind);
 const z=candidate252([...k,snap.bar],{kind,j:n-1,event:n,c:n,stage:kind==='BOLL'?'open':phase==='near'?'near':'crossed'},atr,side,q);
 const wick=side===1?Math.min(e.l,+k.at(-1)[3]):Math.max(e.h,+k.at(-1)[2]);
 const v=buildLocked251({...z,sym,tf,pivot:e.t,wick,detectedAt:now,cross253:kind==='BOLL',crossing262:kind!=='BOLL',boll266:kind==='BOLL',owners251:[owner],early177:{...e,phase},stopSource252:'R177 râu nến dòng tiền / nến trước'},q,now);
 return {...v,bollQuote266:kind==='BOLL'?q:undefined,bollExpansion268:e.exp,bollRv266:e.rv,bollLiveWidth266:e.liveWidth,bollWidth266:e.prevWidth};
}
export function lowerForR177(z,now,price){
 const frames={'3m':'1m','5m':'1m','15m':'3m','30m':'5m','1h':'5m','2h':'15m','4h':'15m','6h':'30m','8h':'30m','12h':'1h','1d':'1h','1w':'4h','1M':'1d'},tf=frames[z.tf];
 if(!tf)return {ready:false,entries:[],stops:[]};
 const key=z.sym+' '+tf,span=span239(tf),native=cache.get(key)?.closed252,old=lowerCacheR177.get(key),raw=native?.length&&now- +native.at(-1)[6]<=2*span?native:old?.raw;
 if((!raw?.length||now- +raw.at(-1)[6]>span+5000)&&active&&now>=apiPause&&lowerPendingR177.size<2&&now-lowerLastR177>=2000&&now-(old?.attempt||0)>=30000&&!lowerPendingR177.has(key)){
  const controller=new AbortController(),gen=epoch;lowerPendingR177.set(key,controller);lowerLastR177=now;lowerCacheR177.set(key,{raw:old?.raw,attempt:now});
  candles237(z.sym,tf,controller.signal).then(rows=>{if(active&&gen===epoch&&Array.isArray(rows)){lowerCacheR177.set(key,{raw:rows.filter(r=>+r[6]<Date.now()),attempt:now});if(lowerCacheR177.size>120)lowerCacheR177.delete(lowerCacheR177.keys().next().value)}}).catch(()=>{}).finally(()=>{if(lowerPendingR177.get(key)===controller)lowerPendingR177.delete(key)});
 }
 return {...lowerEntryR177(raw,z.pivot,span,z.side,now,price,z.atr),tf};
}
export function selfTestR177(){
 const span=60000,t=1800000000000,now=t+12000,closed=Array.from({length:110},(_,i)=>{const p=100+Math.sin(i*.7)*.08;return [t-(110-i)*span,p,p+.1,p-.1,p,10,t-(109-i)*span-1,100,0,0,50]});
 const snap={at:now,closed:false,bar:[t,100,100.7,99.95,100.6,1,t+span-1,80,0,0,64]};
 const e=impulseR177(closed,snap,now,1);if(!e||e.side!==1||e.rv!==4||!e.phases.BOLL)throw Error('R177 first impulse no squeeze');
 if(impulseR177(closed,{...snap,at:now-6000},now,1)||impulseR177(closed,{...snap,bar:[...snap.bar.slice(0,10),20]},now,1))throw Error('R177 stale/conflicting delta');
 const short={...snap,bar:[t,100,100.05,99.3,99.4,1,t+span-1,80,0,0,16]};if(impulseR177(closed,short,now,1)?.side!==-1)throw Error('R177 short');
 const raw=[[t,100,101,99,100.5,1,t+span-1],[t+span,100.5,102,100.4,101.8,1,t+2*span-1]];
 if(!lowerEntryR177(raw,t,span,1,t+2*span,102,1).ready||lowerEntryR177(raw,t,span,1,t+span,102,1).ready)throw Error('R177 lower no lookahead');
 return true;
}
export function applyEarlyR177(html){
 selfTestR177();selfTestR180();
 const one=(a,b)=>{if(html.split(a).length!==2)throw Error('R177 anchor '+a.slice(0,100)+' count '+(html.split(a).length-1));html=html.replace(a,()=>b)};
 const helpers=[waveR180,bandR180,partsR180,apiDelayR180,weightR180,impulseR177,lowerEntryR177,qualityR177,earlyCandidateR177,lowerForR177].map(f=>f.toString()).join('\n')+'\nconst lowerCacheR177=new Map(),lowerPendingR177=new Map();let lowerLastR177=0;\n';
 one('function crossingSignals262(k,q,now,tf,atr,sym,mask){',helpers+'function crossingSignals262(k,q,now,tf,atr,sym,mask){const snap=emaLive265b.get(sym+" "+tf),out=[];for(const kind of ["MACD","EMA"]){const id=crossingOwner262(kind);if(!mask.has(id))continue;const z=earlyCandidateR177(kind,k,snap,now,atr,sym,tf);if(z&&dirTFAllowedR44(id,z.side,tf))out.push(z)}return out;}\nfunction crossingSignalsLegacyR177(k,q,now,tf,atr,sym,mask){');
 one("const wanted=(botMask249.has('ema')||botMask249.has('boll'))?", "const wanted=['ema','boll','smartmacd','smartema'].some(id=>botMask249.has(id))?");
 one("['ema','boll'].some(id=>botMask249.has(id)&&route274(id,j.sym,j.tf))","['ema','boll','smartmacd','smartema'].some(id=>botMask249.has(id)&&route274(id,j.sym,j.tf))");
 one("candidate=bollSignal266(item.closed252,snap,now,atr,(reason,side)=>bollAuditR176(key,reason,now,side));","candidate=earlyCandidateR177('BOLL',item.closed252,snap,now,atr,sym,tf);bollAuditR176(key,candidate?'MỞ BIÊN '+(candidate.early177.band180?.phase||'OPEN')+' · '+(candidate.early177.wave180?.stage||'EARLY'):'CHỜ DÒNG TIỀN / MỞ BIÊN SỚM',now,candidate?.side||0);");
 // Update same-bar evidence, but never move the first observed entry or stop.
 one("const fresh={...z,trend};if(!crossRetired248.has(crossIdentity248(fresh)))","const prior=crossHits248.get(sk),fresh=prior?.early177&&prior.pivot===z.pivot?{...prior,early177:{...z.early177,o:prior.early177.o,h:Math.max(prior.early177.h,z.early177.h),l:Math.min(prior.early177.l,z.early177.l)},valid252:true}: {...z,trend};if(!crossRetired248.has(crossIdentity248(fresh)))");
 one("const locked=crossHits248.get(sk);if(locked&&crossStatus248", "const locked=crossHits248.get(sk);if(locked?.early177&&!z){const snap=emaLive265b.get(key);if(snap&&now-snap.at<=5000&&(+snap.bar[0]===locked.pivot||+snap.bar[0]>locked.pivot&&!locked.early177.closed))locked.valid252=false;}if(locked&&crossStatus248");
 one("if(old&&snap.at>=old.quoteAt", "if(old?.early177&&+snap.bar[0]>old.pivot&&!old.early177.closed)old.valid252=false;if(old?.early177&&+snap.bar[0]===old.pivot){old.valid252=!!candidate&&candidate.side===side;if(old.valid252)old.early177={...candidate.early177,o:old.early177.o,h:Math.max(old.early177.h,candidate.early177.h),l:Math.min(old.early177.l,candidate.early177.l)};}if(old&&snap.at>=old.quoteAt");
 one("const candidates=[{e:origin,source:'LIVE gốc'}];","const candidates=!z.early177||z.lower177?.ready?[{e:origin,source:z.early177?'Khung nhỏ xác nhận':'LIVE gốc'}]:[];if(z.early177){const w=z.early177;for(const f of [.382,.5,.618])candidates.push({e:d===1?w.h-(w.h-w.l)*f:w.l+(w.h-w.l)*f,source:'Hồi nến dòng tiền '+(f*100).toFixed(1)+'%'});for(const e of z.lower177?.entries||[])candidates.push({e,source:'Retest '+z.lower177.tf});}");
 one("const plans=[],stops=[{v:stop,source:'Cực trị nhịp gốc'}];","const plans=[],stops=[{v:stop,source:'Cực trị nhịp gốc'}];for(const v of z.lower177?.stops||[])if(d*(v-stop)>.15*a)stops.push({v,source:'Swing đã đóng '+z.lower177.tf});");
 one("const p=moneyPlanR168(z,raw,b,q.p,diag);","const p=moneyPlanR168(z.early177?{...z,lower177:lowerForR177(z,now,q.p)}:z,raw,b,q.p,diag);");
 one("const quality=moneyQualityR168(b,hs.length?","const quality=qualityR177(z,b,hs.length?");
 one("const review=moneyQualityR168(b,hs.length?","const review=qualityR177(z,b,hs.length?");
 one("function crossStatus248(z,quote,now,span){","function crossStatus248(z,quote,now,span){if(z.early177&&(now-z.detectedAt>=Math.min(2*span,1800000)||(!z.valid252&&now>=z.pivot+span)))return {done:true,label:'R177 · CHÂN SÓNG HẾT HIỆU LỰC'};");
 one("function crossingLabel262(z){","function crossingLabel262(z){if(z.early177)return (z.side===1?'LONG ':'SHORT ')+z.kind+' · CHÂN SÓNG '+(z.early177.phase==='near'?'SẮP GIAO CẮT':'GIAO CẮT LIVE');");
 one("function bollLabel266(z){","function bollLabel266(z){if(z.early177)return (z.side===1?'LONG ':'SHORT ')+'BOLL · MỞ BIÊN '+(z.early177.band180?.phase||'OPEN')+' · '+(z.early177.wave180?.stage||'EARLY')+' · RVOL '+z.early177.rv.toFixed(2)+'x';");
 html=html.replaceAll("life.label+(ai?' · '+ai.reason:'')","(z.early177?'R177 · '+(z.valid252?'NẾN DÒNG TIỀN':'MẤT XÁC NHẬN LIVE')+' · RVOL '+z.early177.rv.toFixed(2)+'x · Delta '+z.early177.delta.toFixed(1)+'%':life.label)+(ai?' · '+ai.reason:'')");
 one("moneyPlansR168.clear();","moneyPlansR168.clear();for(const c of lowerPendingR177.values())c.abort();lowerPendingR177.clear();lowerCacheR177.clear();lowerLastR177=0;");
 return html.replaceAll('R176 · AI DÒNG TIỀN','R177 · AI DÒNG TIỀN');
}


export function freshQuoteR178(now,...sources){
 return sources.filter(q=>q&&Number.isFinite(q.p)&&q.p>0&&Number.isFinite(q.at)&&q.at<=now+1000&&now-q.at<=5000).sort((a,b)=>b.at-a.at)[0]||null;
}
export function previewR178(z,price){
 const w=z?.early177,d=z?.side;if(!w||![1,-1].includes(d)||![w.h,w.l,price,z.wick,z.atr].every(Number.isFinite)||w.h<=w.l||z.atr<=0||z.wick<=0||price<=0||d*(price-z.wick)<=0)return null;
 const vals=[.382,.5,.618].map(f=>d===1?w.h-(w.h-w.l)*f:w.l+(w.h-w.l)*f).filter(e=>d*(e-z.wick)>0);
 if(!vals.length)return null;
 const entry=vals[Math.floor(vals.length/2)],targets=[];
 for(const v of [...(z.resistance||[]),...(z.targets239||[]).map(x=>x.p)].filter(v=>Number.isFinite(v)&&v>0&&d*(v-price)>0&&d*(v-entry)>0).sort((a,b)=>d*(a-b))){if(!targets.some(t=>Math.abs(t-v)<.15*z.atr))targets.push(v);if(targets.length===3)break}
 const rr=targets.length?(d*(targets[0]-entry)-entry*.0014)/(d*(entry-z.wick)+entry*.0014):null;
 return {zone:[Math.min(...vals),Math.max(...vals)],entry,sl:z.wick,targets,rr,at:w.at,reference:price};
}
export function lowerFramesR178(tf){return ({'3m':['1m'],'5m':['3m','1m'],'15m':['5m','3m','1m'],'30m':['15m','5m','3m'],'1h':['15m','5m','3m'],'2h':['30m','15m','5m'],'4h':['1h','15m','5m'],'6h':['1h','30m','15m'],'8h':['2h','30m','15m'],'12h':['4h','1h','15m'],'1d':['4h','1h'],'1w':['1d','4h'],'1M':['1w','1d']})[tf]||[]}
export function lowerMultiR178(z,now,price){
 const frames=lowerFramesR178(z.tf),out=[],entries=[],stops=[];
 for(const tf of frames){
  const key=z.sym+' '+tf,span=span239(tf),native=cache.get(key)?.closed252,old=lowerCacheR177.get(key),raw=native?.length&&now- +native.at(-1)[6]<=span+5000?native:old?.raw;
  if((!raw?.length||now- +raw.at(-1)[6]>span+5000)&&active&&now>=apiPause&&lowerPendingR177.size<2&&now-lowerLastR177>=2000&&now-(old?.attempt||0)>=30000&&!lowerPendingR177.has(key)){
   const controller=new AbortController(),gen=epoch;lowerPendingR177.set(key,controller);lowerLastR177=now;lowerCacheR177.set(key,{raw:old?.raw,attempt:now});
   candles237(z.sym,tf,controller.signal).then(rows=>{if(active&&gen===epoch&&Array.isArray(rows)){lowerCacheR177.set(key,{raw:rows.filter(r=>+r[6]<Date.now()),attempt:now});if(lowerCacheR177.size>180)lowerCacheR177.delete(lowerCacheR177.keys().next().value)}}).catch(()=>{}).finally(()=>{if(lowerPendingR177.get(key)===controller)lowerPendingR177.delete(key)});
  }
  const result=lowerEntryR177(raw,z.pivot,span,z.side,now,price,z.atr);
  const loaded=!!(raw?.length&&now- +raw.at(-1)[6]<=2*span);
  out.push({tf,ready:result.ready,loaded});entries.push(...result.entries);stops.push(...result.stops);
 }
 return {ready:out.some(x=>x.ready),entries:[...new Set(entries)],stops:[...new Set(stops)],tf:out.filter(x=>x.loaded).map(x=>x.tf).join('/')||frames.join('/'),frames:out};
}
export function reviewEarlyR178(z,now){
 const b=triBrainR166(z.sym,z.tf,now),f=moneySnapshotR168(z.sym,now,b),threshold=window.vietThresholdR173?.(z.boll266?'boll':crossingOwner262(z.kind))??65;
 const id=crossIdentity248(z),q=freshQuoteR178(now,triQuoteR176(z.sym,now,quotes.get(z.sym)),z.bollQuote266),raw=cache.get(z.sym+' '+z.tf)?.closed252,expiry=z.detectedAt+Math.min(2*span239(z.tf),1800000);
 const price=q?.p??z.early177.p;
 let record=moneyPlansR168.get(id),diag={reason:'THIẾU DỮ LIỆU CẤU TRÚC'},plan=null;
 const lower=now<expiry&&!record?.ended&&z.valid252&&z.early177.wave180?.stage!=='LATE'&&(z.kind!=='BOLL'||z.early177.wave180?.stage!=='MID')?lowerMultiR178(z,now,price):{frames:[],entries:[],stops:[],ready:false,tf:''};
 const preview=previewR178(z,price);
 if(!record&&now<expiry&&preview){plan=moneyPlanR168({...z,lower177:lower},raw,b,price,diag);
  const v=qualityR177(z,b,null,f,z.side,plan,threshold);
  if(q&&plan&&v.ok&&moneyLifeR168(plan,z.side,z.atr,q,now,expiry)!=='TOUCHED'){record={plan,expires:expiry,ended:false};moneyPlansR168.set(id,record);if(moneyPlansR168.size>2000)moneyPlansR168.delete(moneyPlansR168.keys().next().value);}
 }
 const v=qualityR177(z,b,null,f,z.side,record?.plan||plan,threshold);
 const life=record?moneyLifeR168(record.plan,z.side,z.atr,q,now,record.expires):'NONE';
 if(record&&life==='ENDED')record.ended=true;
 const ended=now>=expiry||!!record?.ended||!!(q&&z.side*(q.p-z.wick)<=0);
 const ok=!ended&&!!record&&!!q&&v.ok&&['NEAR','WAIT_ENTRY'].includes(life);
 const reason=ended?'KỊCH BẢN HẾT HIỆU LỰC':!q?'GIÁ LIVE CŨ · CHỈ NGHIÊN CỨU':!z.valid252?'MẤT XÁC NHẬN LIVE':!record&&!plan?diag.reason:!v.ok?v.reason:life==='WAIT_FAR'?'CHỜ GIÁ GẦN ENTRY':life==='TOUCHED'?'ĐÃ QUA ENTRY · CHỜ XÁC NHẬN':ok?(life==='WAIT_ENTRY'?'ĐẠT AI · CHỜ ENTRY':'ĐẠT AI · GẦN ENTRY'):'CHƯA KHÓA KỊCH BẢN';
 return {...v,ok,life:ended?'ENDED':life,reason,plan:record?.plan||plan,preview,locked:!!record,lower:lower.frames,quoteSource:q?.source|| (q?'NATIVE':'NẾN THAM CHIẾU'),quoteAge:q?Math.max(0,now-q.at):null};
}
export function earlyWarningR178(now){
 if(!active||!q('vr234tg').checked||!validRelayKey()||alertBusy||bot07RelayBusy18||pending.size||now<earlyAfterR178||now<alertAfter)return;
 const rows=[];
 for(const z of crossHits248.values()){
  if(!z.early177||!z.valid252||z.early177.wave180?.stage==='LATE'||(z.kind==='BOLL'&&z.early177.wave180?.stage==='MID')||now-z.detectedAt>90000||now-z.early177.at>5000)continue;
  const id=z.boll266?'boll':crossingOwner262(z.kind);
  if(!alertPrefs249.has(id)||!botMask249.has(id)||!dirTFAllowedR44(id,z.side,z.tf)||!route274(id,z.sym,z.tf))continue;
  try{if(localStorage.getItem('vietEarlyTG178:'+id)==='0')continue}catch{}
  const key=['early178',id,z.sym,z.tf,z.side,z.pivot].join(':');if(wasSent237(key)||earlySeenR178.has(key))continue;
  const r=reviewEarlyR178(z,now);if(r.ok||r.life==='ENDED'||r.flow?.side!==z.side||r.coverage<50||r.score<45)continue;
  rows.push({z,id,key,r});
 }
 rows.sort((a,b)=>b.r.score-a.r.score||b.z.early177.rv-a.z.early177.rv);
 if(!rows.length)return;
 const {z,id,key,r}=rows[0],e=z.early177,p=r.preview,fmt178=v=>Number.isFinite(v)?String(Number(v.toPrecision(7))):'—';
 const msg='R180 · CẢNH BÁO SỚM · CHỈ THEO DÕI\nBOT '+({smartmacd:'04',smartema:'05',boll:'06'}[id])+' · '+z.sym+' '+z.tf+' '+(z.side===1?'LONG':'SHORT')+' · '+(e.wave180?.stage||'EARLY')+(e.band180&&id==='boll'?'\nBOLL mở '+e.band180.speed.toFixed(2)+'% · nến '+e.band180.age:'')+'\nRVOL '+e.rv.toFixed(2)+'x · Delta '+e.delta.toFixed(1)+'% · AI '+r.score+'/100 · DL '+r.coverage+'%\n'+(p?'Vùng hồi tham khảo '+p.zone.map(fmt178).join(' – ')+'\n':'')+r.reason+'\nCHƯA DUYỆT GIAO DỊCH · KHÔNG GỬI BOT TRADE';
 earlyAfterR178=now+20000;alertBusy=true;earlySeenR178.add(key);if(earlySeenR178.size>1500)earlySeenR178.delete(earlySeenR178.values().next().value);
 sendRelay(key,msg).then(()=>{rememberAlert(key);const s=earlyStatsR178.get(id)||{sent:0,error:0};s.sent++;earlyStatsR178.set(id,s)}).catch(()=>{const s=earlyStatsR178.get(id)||{sent:0,error:0};s.error++;earlyStatsR178.set(id,s);earlyAfterR178=Date.now()+60000}).finally(()=>{alertBusy=false});
}
export function selfTestR178(){
 const now=1800000000000,q={p:100,at:now-100},k={p:101,at:now-20,source:'KLINE_WS'};
 if(freshQuoteR178(now,q,k)!==k||freshQuoteR178(now,{p:100,at:now-6000})!==null||freshQuoteR178(now,{p:100,at:now+2000})!==null)throw Error('R178 quote');
 const z={early177:{h:110,l:100,at:now},side:1,wick:99,atr:5,resistance:[115,120]};
 const p=previewR178(z,110);if(!p||p.entry!==105||p.targets.length!==2||p.zone[0]>=p.zone[1]||previewR178(z,98))throw Error('R178 preview');
 const sh=previewR178({...z,side:-1,wick:111,resistance:[95,90]},100);if(sh.entry!==105||sh.targets[0]!==95)throw Error('R178 short');
 if(lowerFramesR178('15m').join(',')!=='5m,3m,1m')throw Error('R178 frames');return true;
}
export function applyRecoveryR178(html){
 selfTestR178();
 const one=(a,b)=>{if(html.split(a).length!==2)throw Error('R178 anchor '+a.slice(0,100)+' count '+(html.split(a).length-1));html=html.replace(a,()=>b)};
 const js=[freshQuoteR178,previewR178,lowerFramesR178,lowerMultiR178,reviewEarlyR178,earlyWarningR178].map(f=>f.toString()).join('\n')+'\nconst klineQuotesR178=new Map(),earlySeenR178=new Set(),earlyStatsR178=new Map();let earlyAfterR178=0;\n';
 one('function impulseR177(closed,snap,now,atr){',js+'function impulseR177(closed,snap,now,atr){');
 one('return quoteChooseR176(native,triRadarEngineR166?.quote?.(sym,now),now);','return freshQuoteR178(now,native,triRadarEngineR166?.quote?.(sym,now),klineQuotesR178.get(sym));');
 one('const item=cache.get(key);if(item&&Date.now()-(item.emaEval265b||0)>=1000){item.emaEval265b=Date.now();evalEma265b(key,item,id);evalBoll266(key,item,id)}','const t=+data.E,p=+k.c,oldQuote=klineQuotesR178.get(k.s);if(Number.isFinite(p)&&p>0&&t<=Date.now()+1000&&Date.now()-t<=5000&&(!oldQuote||t>=oldQuote.at)){klineQuotesR178.set(k.s,{p,at:t,source:"KLINE_WS"});if(klineQuotesR178.size>1000)klineQuotesR178.delete(klineQuotesR178.keys().next().value)}const item=cache.get(key);if(item&&Date.now()-(item.emaEval265b||0)>=1000){item.emaEval265b=Date.now();evaluateLive252(key,item,id)}');
 one('if(item.lastQuote252===qv.at&&item.lastPrice252===qv.p)return;','if(item.lastQuote252===qv.at&&item.lastPrice252===qv.p&&item.lastKlineR178===emaLive265b.get(key)?.at)return;item.lastKlineR178=emaLive265b.get(key)?.at;');
 one('function moneyReviewR168(z,now){','function moneyReviewR168(z,now){if(z?.early177)return reviewEarlyR178(z,now);');
 one('moneyPlansR168.clear();','moneyPlansR168.clear();klineQuotesR178.clear();');
 // Preserve current technical candidates in pins and show actual accumulated coverage.
 one('function collectAlerts(){','function collectAlerts(){try{earlyWarningR178(Date.now())}catch(e){console.warn("R178 early warning",e)}');
 return html.replaceAll('R177 · AI DÒNG TIỀN','R178 · AI DÒNG TIỀN');
}


export function keepCandidateR179(z,now,span){
 return !!(z?.early177&&z.valid252&&Number.isFinite(z.detectedAt)&&Number.isFinite(span)&&span>0&&now-z.detectedAt<Math.min(span*2,1800000)&&now>=z.detectedAt);
}
export function scanDelayR179(limited,last,onlyTri){
 return limited?300000:onlyTri&&last&&!last.error&&!last.limited&&last.ms<=45000?20000:60000;
}
export function coreFaultR179(where,e){
 const k=String(where),v=coreDiagR179.get(k)||{count:0,last:'',at:0};v.count++;v.last=String(e?.message||e).slice(0,180);v.at=Date.now();coreDiagR179.set(k,v);
 if(coreDiagR179.size>50)coreDiagR179.delete(coreDiagR179.keys().next().value);
}
export function coreSnapshotR179(id){
 const now=Date.now(),name=id==='smartmacd'?'MACD':id==='smartema'?'EMA':id==='boll'?'BOLL':null;
 const stages={};if(name)for(const [k,v] of stageAuditR179){if(k.startsWith(name+'|')&&now-v.at<=120000){stages[v.stage]=(stages[v.stage]||0)+1}}
 return {stages,errors:[...coreDiagR179].map(([where,x])=>({where,...x})).sort((a,b)=>b.at-a.at).slice(0,5),scan:scanLastR176,bridge:!!coreBridgeR179.fetch,lowerPending:lowerPendingR177.size,retained:[...crossHits248.values()].filter(z=>z.owners251?.includes(id)&&keepCandidateR179(z,now,span239(z.tf))).length};
}
export function selfTestR179(){
 const n=1800000000000,z={early177:{},valid252:true,detectedAt:n};
 if(!keepCandidateR179(z,n+1000,60000)||keepCandidateR179({...z,valid252:false},n+1000,60000)||keepCandidateR179(z,n+120000,60000))throw Error('R179 retention');
 if(scanDelayR179(true,{},true)!==300000||scanDelayR179(false,{ms:30000,error:0},true)!==20000||scanDelayR179(false,{ms:50000},true)!==60000||scanDelayR179(false,{ms:1000},false)!==60000)throw Error('R179 throttle');
 return true;
}
export function applyCoreR179(html){
 selfTestR179();
 const one=(a,b)=>{if(html.split(a).length!==2)throw Error('R179 anchor '+a.slice(0,100)+' count '+(html.split(a).length-1));html=html.replace(a,()=>b)};
 const js=[keepCandidateR179,scanDelayR179,coreFaultR179,coreSnapshotR179].map(f=>f.toString()).join('\n')+'\nconst coreBridgeR179={snap:()=>null,fetch:null},coreDiagR179=new Map(),stageAuditR179=new Map();\n';
 one('function freshQuoteR178(now,...sources){',js+'function freshQuoteR178(now,...sources){');
 // Explicit closure bridge: outer strategies cannot directly see init-local WS and REST functions.
 one('const snap=emaLive265b.get(sym+" "+tf),out=[];','const snap=coreBridgeR179.snap(sym+" "+tf),out=[];');
 one('if(locked?.early177&&!z){const snap=emaLive265b.get(key);','if(locked?.early177&&!z){const snap=coreBridgeR179.snap(key);');
 one('const z=earlyCandidateR177(kind,k,snap,now,atr,sym,tf);if(z&&dirTFAllowedR44(id,z.side,tf))out.push(z)','try{const z=earlyCandidateR177(kind,k,snap,now,atr,sym,tf),stage=!snap?"CHỜ WS":now-snap.at>5000?"WS CŨ":z?"CHÂN SÓNG "+(z.side===1?"LONG":"SHORT"):"CHƯA ĐẠT NẾN DÒNG TIỀN / GIAO CẮT";stageAuditR179.set(kind+"|"+sym+" "+tf,{stage,at:now});if(stageAuditR179.size>3000)stageAuditR179.delete(stageAuditR179.keys().next().value);if(z&&dirTFAllowedR44(id,z.side,tf))out.push(z)}catch(e){coreFaultR179(kind,e)}');
 // Route both lower-frame loaders through the same authenticated-in-app public market-data function.
 const needle='candles237(z.sym,tf,controller.signal)';
 if(html.split(needle).length!==3)throw Error('R179 two lower calls');
 html=html.replaceAll(needle,'Promise.resolve().then(()=>{if(!coreBridgeR179.fetch)throw Error("CẦU NẾN CHƯA SẴN SÀNG");return coreBridgeR179.fetch(z.sym,tf,controller.signal)})');
 const swallow='.catch(()=>{}).finally(()=>{if(lowerPendingR177.get(key)===controller)lowerPendingR177.delete(key)})';
 if(html.split(swallow).length!==3)throw Error('R179 lower error hooks');
 html=html.replaceAll(swallow,'.catch(e=>{if(!controller.signal.aborted){coreFaultR179("NẾN NHỎ "+tf,e);if(/HTTP (429|418)/.test(String(e?.message||e)))apiPause=Math.max(apiPause,Date.now()+300000)}}).finally(()=>{if(lowerPendingR177.get(key)===controller)lowerPendingR177.delete(key)})');
 // Keep early Telegram in the real relay lexical scope rather than global credentials.
 const start=html.indexOf('<script id="vr30engine">'),end=html.indexOf('</script>',start);
 if(start<0||end<=start)throw Error('R179 engine');
 let part=html.slice(start,end),i=part.indexOf('function earlyWarningR178(now){'),j=part.indexOf('const klineQuotesR178=',i);
 if(i<0||j<=i)throw Error('R179 warning scope');
 let warning=part.slice(i,j);
 warning=warning.replace('now-z.early177.at>5000','now-z.early177.at>30000').replace('||pending.size||','||').replace("earlySeenR178.add(key);if(earlySeenR178.size>1500)earlySeenR178.delete(earlySeenR178.values().next().value);","");
 warning=warning.replace('sendRelay(key,msg).then(()=>{rememberAlert(key);','Promise.resolve().then(()=>sendRelay(key,msg)).then(()=>{earlySeenR178.add(key);if(earlySeenR178.size>1500)earlySeenR178.delete(earlySeenR178.values().next().value);rememberAlert(key);');
 warning=warning.replace('.catch(()=>{const s=earlyStatsR178','.catch(e=>{coreFaultR179("TG CẢNH BÁO "+id,e);const s=earlyStatsR178');
 warning=warning.replace("e.delta.toFixed(1)+'% · AI '","e.delta.toFixed(1)+'% · mẫu '+Math.max(0,Math.round((now-e.at)/1000))+'s trước · AI '");
 part=part.slice(0,i)+part.slice(j);
 const hook='paint249();restore277();',h=part.lastIndexOf(hook),init=part.indexOf("function init(){if(!q('vr200grid')");
 if(init<0||h<=init||part.split(hook).length!==2||i>=init)throw Error('R179 init placement');
 part=part.slice(0,h)+warning+'\ncoreBridgeR179.snap=key=>emaLive265b.get(key)||null;coreBridgeR179.fetch=(sym,tf,signal)=>candles237(sym,tf,signal);\n'+part.slice(h);
 // Syntax + structural scope assertions: the previous syntax-only tests missed these bugs.
 if(part.indexOf('function earlyWarningR178(now){')<part.indexOf("function init(){if(!q('vr200grid')")||!part.includes('coreBridgeR179.fetch=(sym,tf,signal)=>candles237'))throw Error('R179 lexical bridge');
 html=html.slice(0,start)+part+html.slice(end);
 one('console.warn("R178 early warning",e)','coreFaultR179("TG CẢNH BÁO",e)');
 one('function paint249(){','function paint249(){try{if(active)earlyWarningR178(Date.now())}catch(e){coreFaultR179("TG NHỊP KIỂM TRA",e)}');
 // New kline snapshots are kept for overlapping subscriptions rather than wiped on every batch.
 one("if(signature===emaSignature265b)return;stopEma265b();emaSignature265b=signature;","if(signature===emaSignature265b)return;const keep=new Map(emaLive265b);stopEma265b();const wantedSet=new Set(wanted);for(const [k,v] of keep){const [sym,tf]=k.split(' ');if(wantedSet.has(sym.toLowerCase()+'@kline_'+tf)&&Date.now()-v.at<=5000)emaLive265b.set(k,v)}emaSignature265b=signature;");
 // Candidate retention: bounded extra jobs, even if their symbol leaves the current market batch.
 one('const jobs=jobs274(syms,botMask249,botFrames273,botUniverse274),expected274=','const jobs=jobs274(syms,botMask249,botFrames273,botUniverse274),keepJobsR179=new Set(jobs.map(j=>j.sym+" "+j.tf));let extraR179=0;for(const z of crossHits248.values()){const k=z.sym+" "+z.tf;if(extraR179>=24)break;if(!keepJobsR179.has(k)&&owner251(z)&&keepCandidateR179(z,Date.now(),span239(z.tf))){jobs.push({sym:z.sym,tf:z.tf});keepJobsR179.add(k);extraR179++}}const expected274=');
 one('const delay=limited?300000:60000;next249=','const delay=scanDelayR179(limited,scanLastR176,botMask249.size>0&&[...botMask249].every(k=>["smartmacd","smartema","boll"].includes(k)));next249=');
 one("limited?'giới hạn API, nghỉ 5 phút':'vòng tiếp theo sau 60 giây'","limited?'giới hạn API, nghỉ 5 phút':'vòng tiếp theo sau '+scanDelayR179(false,scanLastR176,botMask249.size>0&&[...botMask249].every(k=>['smartmacd','smartema','boll'].includes(k)))/1000+' giây'");
 one('scanLastR176={ms:Date.now()-cycleStart237,error:errors,limited};','scanLastR176={ms:Date.now()-cycleStart237,error:errors,limited,cap:syms.length,jobs:jobs.length,extra:extraR179};');
 one('evaluateLive252(key,item,id);if(++n%12===0)','try{evaluateLive252(key,item,id)}catch(e){coreFaultR179("QUÉT LIVE "+key,e)}if(++n%12===0)');
 one("console.warn('EMA05 live',e)","coreFaultR179('WS NẾN LIVE',e)");
 // Keep source, never turn old quote into fresh data; show errors instead of suppressing them.
 one('z.bollQuote266),raw=cache.get(z.sym','z.bollQuote266,(()=>{const s=coreBridgeR179.snap(z.sym+" "+z.tf);return s?{p:+s.bar[4],at:s.at,source:"KLINE_WS"}:null})()),raw=cache.get(z.sym');
 one('moneyPlansR168.clear();klineQuotesR178.clear();','moneyPlansR168.clear();klineQuotesR178.clear();stageAuditR179.clear();');
 const p=html.indexOf('<script id="vr30engine">'),e=html.indexOf('</script>',p);new Function(html.slice(html.indexOf('>',p)+1,e));
 return html.replaceAll('R178 · AI DÒNG TIỀN','R180 · AI DÒNG TIỀN').replaceAll('R170 · ', 'R180 · ').replaceAll('R177 · NẾN DÒNG TIỀN','R179 · NẾN DÒNG TIỀN');
}

export function waveR180(k,p,side,atr,ema20,age){
 const r=k.slice(-20),ix=side===1?3:2;if(r.length<20||!(atr>0))return null;
 const v=r.map(x=>+x[ix]);if(v.some(x=>!Number.isFinite(x)||x<=0))return null;
 let i=0;for(let j=1;j<v.length;j++)if(side*(v[j]-v[i])<=0)i=j;
 const origin=v[i],bars=r.length-i,dist=Math.max(0,side*(p-origin)/atr),gap=Math.max(0,side*(p-ema20)/atr);
 const stage=dist>=4.5||gap>=2.7||age>=6?'LATE':(dist>=2.8&&bars>=5)||age>=3?'MID':dist<=1.5&&bars<=6&&age<=1?'ORIGIN':'EARLY';
 return {stage,score:{ORIGIN:100,EARLY:85,MID:35,LATE:10}[stage],origin,bars,dist,gap,pct:Math.abs(p-origin)/origin*100};
}
export function bandR180(values,p,side,atr){
 if(values.length<35||!(atr>0))return null;
 const a=[...values,p],n=a.length-1,band=i=>{const x=a.slice(i-19,i+1),m=x.reduce((s,v)=>s+v,0)/20,sd=Math.sqrt(x.reduce((s,v)=>s+(v-m)**2,0)/20);return m>0?{m,u:m+2.2*sd,l:m-2.2*sd,w:4.4*sd/m*100}:null};
 const bs=Array.from({length:12},(_,i)=>band(n-11+i));if(bs.some(x=>!x||!Number.isFinite(x.w)))return null;
 const c=bs.at(-1),prev=bs.at(-2),growth=(x,y)=>y.w>1e-9?100*(x.w/y.w-1):x.w>1e-9?100:0;
 const rates=bs.slice(1).map((x,i)=>growth(x,bs[i])),speed=rates.at(-1),prior=rates.at(-2),accel=speed-prior;
 let age=0;for(let i=rates.length-1;i>=0&&rates[i]>=.5;i--)age++;
 const comp=Object.fromEntries([1,2,3,5,10].map(i=>[i,growth(c,bs.at(-1-i))]));
 const aligned=(side===1?c.u-prev.u:prev.l-c.l)>0&&side*(p-c.m)>=.2*(c.u-c.l)/2;
 const reopen=aligned&&speed>=.5&&age<=2&&rates.slice(-5,-1).some(v=>v<-.5);
 const open=aligned&&speed>=.5&&age<=2&&(accel>0||prior<=.5||reopen);
 const phase=speed<-.5?'CONTRACT':!aligned?'WAIT':speed<.5?'PREPARE':open?(reopen?'REOPEN':'OPEN'):age>=3?'EXPANDING':'ACCEL';
 return {phase,open,width:c.w,speed,accel,age,comp,score:open?Math.min(100,70+Math.max(0,speed)*3+Math.max(0,accel)*2):phase==='ACCEL'?65:phase==='EXPANDING'?35:15};
}
export function partsR180(z,b,f){
 const e=z.early177,d=z.side,clamp=x=>Math.max(0,Math.min(100,x)),finite=Number.isFinite;
 const local=finite(b?.longScore)?(d===1?b.longScore:100-b.longScore):null,origin=e.wave180?.score??e.position,delta=50+d*e.delta/2,fp=finite(f.live)?50+d*f.live/2:null,ofi=finite(f.book)?50+d*f.book/2:null,rv=Math.min(100,e.rv*40);
 const tech=local===null?null:(local+(e.phase==='near'?65:90))/2,acc=finite(e.priorDelta)?clamp(50+d*(e.delta-e.priorDelta)):null,oi=finite(f.oi)?clamp(50+Math.max(0,f.oi)*10):null;
 return z.kind==='BOLL'?[[30,e.band180?.score??null],[25,origin],[10,delta],[7,fp],[3,ofi],[15,rv],[5,tech],[5,oi]]:[[30,origin],[15,delta],[7,fp],[3,ofi],[15,rv],[15,tech],[10,acc],[5,oi]];
}
export function apiDelayR180(now,events,weight,next,cooldown){
 const xs=events.filter(e=>now-e.at<60000),used=xs.reduce((s,e)=>s+e.weight,0);
 return Math.max(0,cooldown-now,next-now,used+weight>850?(xs[0]?.at??now)+60000-now:0);
}
export function weightR180(tf){
 const m={'18h':3,'2d':2,'3d':3,'5d':5,'2w':2,'3w':3,'2M':2,'3M':3,'6M':6,'12M':12};return m[tf]?5*Math.ceil(201*m[tf]/1000):2;
}
export function selfTestR180(){
 const a=Array.from({length:45},(_,i)=>100+Math.sin(i*.7)*.08),x=bandR180(a,100.6,1,1);
 if(!x?.open||x.age>2||!Number.isFinite(x.comp[10]))throw Error('R180 first expansion');
 const sh=bandR180(a,99.4,-1,1);if(!sh?.open)throw Error('R180 short expansion');
 const r=Array.from({length:50},(_,i)=>100+i*.5),late=waveR180(r.map(p=>[0,p,p+.1,p-.1,p]),125,1,1,121,7);
 if(late?.stage!=='LATE')throw Error('R180 late wave');
 if(apiDelayR180(100000,[{at:99000,weight:850}],2,0,0)!==59000||weightR180('15m')!==2)throw Error('R180 REST');
 return true;
}

export function applyBudgetR180(html){
 const one=(a,b)=>{if(html.split(a).length!==2)throw Error('R180 anchor '+a+' '+(html.split(a).length-1));html=html.replace(a,()=>b)};
 const js='const restEventsR180=[],restCacheR180=new Map(),restPendingR180=new Map();let restNextR180=0,restBlockedR180=0;\n'+(function budgetLoaderR180(sym,tf,parent){
 const key=sym+' '+tf,now=Date.now(),old=restCacheR180.get(key);
 if(parent.aborted)throw Error('Đã dừng');
 if(old&&now-old.at<15000)return Promise.resolve(old.rows);
 if(restPendingR180.has(key))return restPendingR180.get(key);
 const job=(async()=>{const weight=weightR180(tf);
  while(true){if(parent.aborted)throw Error('Đã dừng');const t=Date.now();if(t<apiPause||t<restBlockedR180)throw Error('API đang nghỉ');while(restEventsR180.length&&t-restEventsR180[0].at>=60000)restEventsR180.shift();
   const delay=apiDelayR180(t,restEventsR180,weight,restNextR180,0);if(!delay){restEventsR180.push({at:t,weight});restNextR180=t+150;break}await new Promise(r=>setTimeout(r,Math.min(delay,500)));
  }
  try{const rows=await candlesRawR180(sym,tf,parent);if(Array.isArray(rows)&&rows.length){restCacheR180.set(key,{rows,at:Date.now()});if(restCacheR180.size>600)restCacheR180.delete(restCacheR180.keys().next().value)}return rows}
  catch(e){if(/HTTP (429|418)/.test(String(e?.message||e))){restBlockedR180=Date.now()+300000;apiPause=Math.max(apiPause,restBlockedR180)}throw e}
 })();restPendingR180.set(key,job);job.then(()=>{if(restPendingR180.get(key)===job)restPendingR180.delete(key)},()=>{if(restPendingR180.get(key)===job)restPendingR180.delete(key)});return job;
}).toString().replace('function budgetLoaderR180','function candles237')+'\n';
 one('async function candles237(sym,tf,parent){',js+'async function candlesRawR180(sym,tf,parent){');
 return html;
}

/* R181: large opposite indicator lobe, higher-frame context, reference-only Entry. */
export function arcR181(fast,slow,side,atr,kind){
 if(!Array.isArray(fast)||fast.length!==slow.length||fast.length<30||!(atr>0)||![1,-1].includes(side))return null;
 const g=fast.map((v,i)=>side*(v-slow[i])/atr),n=g.length-1;if(g.slice(-42).some(v=>!Number.isFinite(v)))return null;
 const floor=kind==='EMA'?.35:.12,eps=floor*.08;
 let j=n-1;while(j>=n-2&&g[j]>=0)j--;
 if(g[j]>=0)return null;
 let start=j;while(start>Math.max(0,n-40)&&g[start-1]<0)start--;
 const lobe=g.slice(start,j+1),depth=-Math.min(...lobe),peak=start+lobe.indexOf(-depth),bars=lobe.length;
 const history=g.slice(-25,-1).filter(v=>Math.abs(v)>eps),crosses=history.slice(1).filter((v,i)=>v*history[i]<0).length;
 const typical=g.slice(Math.max(0,start-40),start).map(Math.abs).filter(Number.isFinite).sort((a,b)=>a-b);
 const baseline=typical.length>=12?typical[Math.floor(typical.length*.65)]:0,need=Math.max(floor,baseline*.75);
 const recovery=depth>0?1+Math.min(0,g[n])/depth:0,turns=g.slice(peak+1).filter((v,i)=>v>g[peak+i]+eps*.25).length;
 const ok=bars>=5&&depth>=need&&n-peak>=2&&turns>=2&&recovery>=.60&&crosses<=3&&side*(fast[n]-fast[n-1])>0;
 const score=ok?Math.min(100,65+20*Math.min(1,depth/(need*2))+15*Math.min(1,recovery)):0;
 return {ok,bars,depth,need,recovery,crosses,turns,score};
}
export function higherFramesR181(tf){return ({'1m':['5m','15m'],'3m':['15m','1h'],'5m':['15m','1h'],'15m':['1h','4h'],'30m':['1h','4h'],'1h':['4h','1d'],'2h':['4h','1d'],'4h':['1d'],'6h':['1d'],'8h':['1d'],'12h':['1d'],'1d':['1w'],'1w':['1M']})[tf]||[]}
export function contextFrameR181(raw,side,now,span){
 if(!Array.isArray(raw)||raw.length<30||!(span>0))return null;
 const r=raw.filter(x=>+x[6]<now).slice(-30);if(r.length<30||now- +r.at(-1)[6]>span+10000)return null;
 if(r.some((x,i)=>[0,1,2,3,4,6].some(j=>!Number.isFinite(+x[j]))||+x[3]<=0||+x[2]<Math.max(+x[1],+x[4])||+x[3]>Math.min(+x[1],+x[4])||i&&+x[0]!==+r[i-1][6]+1))return null;
 const a=r.slice(-14).reduce((sum,x,i)=>{const p=+r[r.length-15+i][4];return sum+Math.max(+x[2]- +x[3],Math.abs(+x[2]-p),Math.abs(+x[3]-p))},0)/14;if(!(a>0))return null;
 const w=r.slice(-20),hi=Math.max(...w.map(x=>+x[2])),lo=Math.min(...w.map(x=>+x[3])),p=+r.at(-1)[4],pos=hi>lo?(side===1?(p-lo)/(hi-lo):(hi-p)/(hi-lo)):.5;
 const net=side*(p- +r.at(-7)[4])/a,turn=side*(p- +r.at(-3)[4])/a,room=(hi-lo)/a;
 const conflict=net<-1.5&&turn<-.20;
 const quality=conflict?0:Math.max(0,Math.min(100,58+Math.min(20,Math.max(-15,net*9))+Math.min(12,Math.max(-10,turn*8))+(pos<=.65?10:-10)));
 return {conflict,score:quality,net,turn,pos,room,ok:!conflict&&room>=2};
}
export function contextR181(z,now){
 const frames=higherFramesR181(z.tf),out=[];
 for(const tf of frames){
  const key=z.sym+' '+tf,span=span239(tf),native=cache.get(key)?.closed252,old=lowerCacheR177.get(key),raw=native?.length&&now- +native.at(-1)[6]<=span+10000?native:old?.raw,ctx=contextFrameR181(raw,z.side,now,span);
  out.push({tf,...(ctx||{}),loaded:!!ctx});
  if(!ctx&&active&&now>=apiPause&&lowerPendingR177.size<2&&now-lowerLastR177>=2500&&now-(old?.attempt||0)>=60000&&!lowerPendingR177.has(key)&&coreBridgeR179.fetch){
   const controller=new AbortController(),gen=epoch;lowerPendingR177.set(key,controller);lowerLastR177=now;lowerCacheR177.set(key,{raw:old?.raw,attempt:now});
   Promise.resolve().then(()=>coreBridgeR179.fetch(z.sym,tf,controller.signal)).then(rows=>{if(active&&gen===epoch&&Array.isArray(rows)){lowerCacheR177.set(key,{raw:rows.filter(r=>+r[6]<Date.now()),attempt:now});if(lowerCacheR177.size>180)lowerCacheR177.delete(lowerCacheR177.keys().next().value)}}).catch(e=>{if(!controller.signal.aborted)coreFaultR179("KHUNG LỚN "+tf,e)}).finally(()=>{if(lowerPendingR177.get(key)===controller)lowerPendingR177.delete(key)});
  }
 }
 const loaded=out.filter(x=>x.loaded),conflict=loaded.some(x=>x.conflict);
 return {frames:out,ok:!!out[0]?.ok&&!conflict,conflict,score:loaded.length?loaded.reduce((a,x)=>a+x.score,0)/loaded.length*(loaded.length===out.length?1:.85):null};
}
export function entryPlanR181(z,lower,price){
 const d=z.side,a=z.atr,w=z.early177,stop=z.wick;if(!w||!lower?.ready||![1,-1].includes(d)||![a,stop,price,w.h,w.l,w.p].every(Number.isFinite)||a<=0||stop<=0||price<=0||d*(price-stop)<=0||w.h<=w.l)return null;
 const confirmed=lower.confirmed||[],plans=[];
 for(const frame of confirmed){
  for(const e of frame.entries){
   if(!Number.isFinite(e)||e<=0||d*(price-e)<0||Math.abs(price-e)>1.5*a||Math.abs(w.p-e)>1.5*a)continue;
   // No unvalidated tighter stop; only intact same-frame swing, or original wick.
   const stops=[stop,...frame.stops.filter(v=>Number.isFinite(v)&&d*(v-stop)>.15*a&&d*(price-v)>=.35*a)];
   for(const sl of stops){const risk=d*(e-sl);if(risk<.35*a||risk>2*a||d*(price-sl)<=0)continue;
    const zoneLo=w.l+(w.h-w.l)*.382,zoneHi=w.l+(w.h-w.l)*.618,dist=e<zoneLo?zoneLo-e:e>zoneHi?e-zoneHi:0;
    const quality=Math.max(0,Math.min(100,90-20*dist/a-15*Math.abs(price-e)/a));
    plans.push({entry:e,sl,targets:[],rr:null,referenceOnly:true,quality,source:'Retest '+frame.tf+' · nến đã đóng',stopSource:sl===stop?'Râu nến dòng tiền':'Swing cùng khung đã xác nhận',mode:Math.abs(price-e)<=.05*a?'ENTRY THAM CHIẾU':'CHỜ HỒI'});
   }
  }
 }
 return plans.sort((x,y)=>y.quality-x.quality||Math.abs(price-x.entry)-Math.abs(price-y.entry))[0]||null;
}
export function entryLifeR181(plan,side,atr,q,now,expiry){
 if(now>=expiry)return 'ENDED';
 if(!q||!Number.isFinite(q.at)||!Number.isFinite(q.p)||q.p<=0||now-q.at>5000||q.at>now+1000)return 'STALE';
 if(side*(q.p-plan.sl)<=0)return 'ENDED';
 if(side*(q.p-plan.entry)<-.05*atr)return 'TOUCHED';
 if(Math.abs(q.p-plan.entry)>1.5*atr)return 'WAIT_FAR';
 return Math.abs(q.p-plan.entry)>.05*atr?'WAIT_ENTRY':'NEAR';
}
export function entryQualityR181(z,b,f,ctx,plan,threshold,now){
 const e=z.early177,d=z.side,finite=Number.isFinite,clamp=x=>Math.max(0,Math.min(100,x));
 const parts=z.kind==='BOLL'?partsR180(z,b,f):[[35,e.arc181?.score??null],[25,ctx.score],[10,50+d*e.delta/2],[5,Math.min(100,e.rv*40)],[5,finite(f.live)?50+d*f.live/2:null],[15,plan?.quality??null],[5,finite(b?.longScore)?(d===1?b.longScore:100-b.longScore):null]];
 let coverage=0,total=0;for(const [w,v] of parts)if(finite(v)){coverage+=w;total+=w*clamp(v)/100}
 const score=Math.round(total),stale=!z.valid252||(!e.closed&&now-e.at>5000),conflict=d*e.delta<10||[f.live,f.book].some(v=>finite(v)&&d*v<-35);
 const late=e.wave180?.stage==='LATE'||(z.kind==='BOLL'&&(e.wave180?.stage==='MID'||e.band180?.phase==='REOPEN'&&e.wave180?.bars>8));
 const arc=z.kind==='BOLL'||!!e.arc181?.ok,contextOK=z.kind==='BOLL'||ctx.ok;
 const ready=!!plan&&coverage>=65&&score>=threshold&&!stale&&!conflict&&!late&&arc&&contextOK;
 const reason=!arc?'VÒNG NHỎ / NHIỄU':late?'SÓNG TIẾP DIỄN / CUỐI SÓNG':!contextOK?(ctx.conflict?'KHUNG LỚN NGƯỢC CHIỀU':'CHỜ KHUNG LỚN'):conflict?'DÒNG TIỀN NGƯỢC':stale?'MẤT XÁC NHẬN LIVE':!plan?'CHỜ NẾN NHỎ XÁC NHẬN ENTRY':coverage<65?'THIẾU DỮ LIỆU':score<threshold?'AI DƯỚI '+threshold:'ENTRY ĐẠT LỌC';
 return {score,coverage,rr:null,ready,reason,flow:{...f,side:d,bar:e.delta}};
}
export function selfTestR181(){
 const pre=Array(30).fill(.02),large=pre.concat([-.05,-.2,-.4,-.6,-.5,-.3,-.1,.02]),small=pre.concat([-.01,-.02,-.04,-.06,-.05,-.03,-.01,.002]),zeros=a=>a.map(()=>0);
 if(!arcR181(large,zeros(large),1,1,'EMA')?.ok||arcR181(small,zeros(small),1,1,'EMA')?.ok||!arcR181(large.map(v=>-v),zeros(large),-1,1,'MACD')?.ok)throw Error('R181 large/small lobe');
 const z={side:1,atr:1,wick:98.9,early177:{h:101,l:99,p:100}},lower={ready:true,confirmed:[{tf:'3m',entries:[100],stops:[]}]},p=entryPlanR181(z,lower,100.2);
 if(!p||p.targets.length||p.rr!==null||!p.referenceOnly||entryPlanR181(z,{...lower,ready:false},100.2))throw Error('R181 entry without TP');
 if(entryLifeR181(p,1,1,{p:100.2,at:1000},1000,2000)!=='WAIT_ENTRY'||entryLifeR181(p,1,1,{p:98.8,at:1000},1000,2000)!=='ENDED')throw Error('R181 lifecycle');
 return true;
}
export function reviewR181(z,now){
 const b=triBrainR166(z.sym,z.tf,now),f=moneySnapshotR168(z.sym,now,b),threshold=window.vietThresholdR173?.(z.boll266?'boll':crossingOwner262(z.kind))??65;
 const id=crossIdentity248(z),snap=coreBridgeR179.snap(z.sym+' '+z.tf),q=freshQuoteR178(now,triQuoteR176(z.sym,now,quotes.get(z.sym)),z.bollQuote266,snap?{p:+snap.bar[4],at:snap.at,source:'KLINE_WS'}:null),expiry=z.detectedAt+Math.min(2*span239(z.tf),1800000),price=q?.p??z.early177.p;
 const e=z.early177,eligible=now<expiry&&z.valid252&&e.wave180?.stage!=='LATE'&&!(z.kind==='BOLL'&&(e.wave180?.stage==='MID'||e.band180?.phase==='REOPEN'&&e.wave180?.bars>8));
 const ctx=z.kind==='BOLL'?{ok:true,score:null,frames:[]}:eligible?contextR181(z,now):{ok:false,score:null,frames:[]};
 let record=moneyPlansR168.get(id),plan=null;
 const lower=eligible&&ctx.ok&&!record?.ended?lowerMultiR178(z,now,price):{frames:[],entries:[],stops:[],confirmed:[],ready:false,tf:''};
 const preview=previewR178(z,price);
 if(!record&&eligible&&q&&ctx.ok){plan=entryPlanR181(z,lower,price);const v=entryQualityR181(z,b,f,ctx,plan,threshold,now);if(v.ready&&['NEAR','WAIT_ENTRY'].includes(entryLifeR181(plan,z.side,z.atr,q,now,expiry))){record={plan,expires:expiry,ended:false};moneyPlansR168.set(id,record);if(moneyPlansR168.size>2000)moneyPlansR168.delete(moneyPlansR168.keys().next().value)}}
 const v=entryQualityR181(z,b,f,ctx,record?.plan||plan,threshold,now),life=record?entryLifeR181(record.plan,z.side,z.atr,q,now,record.expires):'NONE';
 if(record&&life==='ENDED')record.ended=true;
 const ended=now>=expiry||!!record?.ended||!!(q&&z.side*(q.p-z.wick)<=0);
 const entryReady=!ended&&!!record&&!!q&&v.ready&&['NEAR','WAIT_ENTRY'].includes(life);
 const reason=ended?'HẾT HIỆU LỰC':!q?'GIÁ LIVE CŨ':!z.valid252?'MẤT XÁC NHẬN LIVE':entryReady?(life==='NEAR'?'ENTRY XÁC NHẬN · THAM CHIẾU':'ENTRY XÁC NHẬN · CHỜ GIÁ HỒI'):life==='TOUCHED'?'GIÁ ĐÃ QUA ENTRY · KHÔNG ĐUỔI':life==='WAIT_FAR'?'GIÁ XA ENTRY':v.reason;
 // Deliberately do not expose ok=true to legacy trade / full-plan alert paths.
 return {...v,ok:false,entryReady,referenceOnly:true,life:ended?'ENDED':life,reason,plan:record?.plan||plan,preview,locked:!!record,lower:lower.frames,context:ctx.frames,quoteSource:q?.source||(q?'NATIVE':'NẾN THAM CHIẾU'),quoteAge:q?Math.max(0,now-q.at):null};
}
export function applyQualityR181(html){
 selfTestR181();
 const one=(a,b)=>{if(html.split(a).length!==2)throw Error('R181 anchor '+a.slice(0,100)+' '+(html.split(a).length-1));html=html.replace(a,()=>b)};
 const js=[arcR181,higherFramesR181,contextFrameR181,contextR181,entryPlanR181,entryLifeR181,entryQualityR181,reviewR181].map(f=>f.toString()).join('\n')+'\n';
 one('function impulseR177(closed,snap,now,atr){',js+'function impulseR177(closed,snap,now,atr){');
 one('const band180=bandR180(values,p,side,atr),wave180=',"const arcs181={MACD:arcR181(dif,signal,side,atr,'MACD'),EMA:arcR181(ema(a,9),ema(a,20),side,atr,'EMA')};const band180=bandR180(values,p,side,atr),wave180=");
 one('progress,band180,wave180,closed:','progress,band180,wave180,arcs181,closed:');
 one('phase=e?.phases[kind];if(!phase)return null;','phase=e?.phases[kind];if(!phase)return null;if(kind!==\'BOLL\'&&!e.arcs181?.[kind]?.ok){stageAuditR179.set(kind+"|"+sym+" "+tf,{stage:"VÒNG NHỎ / NHIỄU",at:now});return null;}');
 one('early177:{...e,phase},','early177:{...e,phase,arc181:e.arcs181?.[kind]??null},');
 one('stageAuditR179.set(kind+"|"+sym+" "+tf,{stage,at:now});','if(stageAuditR179.get(kind+"|"+sym+" "+tf)?.at!==now||z)stageAuditR179.set(kind+"|"+sym+" "+tf,{stage,at:now});');
 one('function moneyReviewR168(z,now){if(z?.early177)return reviewEarlyR178(z,now);','function moneyReviewR168(z,now){if(z?.early177)return reviewR181(z,now);');
 one('const frames=lowerFramesR178(z.tf),out=[],entries=[],stops=[];','const frames=lowerFramesR178(z.tf),out=[],entries=[],stops=[],confirmed=[];');
 one('out.push({tf,ready:result.ready,loaded});entries.push','out.push({tf,ready:result.ready,loaded});if(result.ready&&loaded)confirmed.push({tf,entries:result.entries,stops:result.stops});entries.push');
 one('return {ready:out.some(x=>x.ready),entries:','return {ready:out.some(x=>x.ready),confirmed,entries:');
 // For early candidates the original TP1 must no longer retire the candidate.
 one('function crossStatus248(z,quote,now,span){if(z.early177&&(now-z.detectedAt>=Math.min(2*span,1800000)||(!z.valid252&&now>=z.pivot+span)))return {done:true,label:\'R177 · CHÂN SÓNG HẾT HIỆU LỰC\'};','function crossStatus248(z,quote,now,span){if(z.early177){const fresh=freshQuoteR178(now,triQuoteR176(z.sym,now,quote),z.bollQuote266);const done=crossRetired248.has(crossIdentity248(z))||now-z.detectedAt>=Math.min(2*span,1800000)||!!(fresh&&z.side*(fresh.p-z.wick)<=0);return {done,label:done?"R181 · HẾT HIỆU LỰC":z.valid252?"R181 · THEO DÕI ENTRY":"R181 · CHỜ XÁC NHẬN LẠI"}}');
 // A separate Telegram path. Reference-only Entry has its own dedupe and no automatic trade dispatch.
 one("try{if(localStorage.getItem('vietEarlyTG178:'+id)==='0')continue}catch{}\n  const key=['early178',id,z.sym,z.tf,z.side,z.pivot].join(':');if(wasSent237(key)||earlySeenR178.has(key))continue;\n  const r=reviewEarlyR178(z,now);if(r.ok||r.life==='ENDED'||r.flow?.side!==z.side||r.coverage<50||r.score<45)continue;\n  rows.push({z,id,key,r});",
 "const r=reviewR181(z,now),ready=r.entryReady;if(!ready){try{if(localStorage.getItem('vietEarlyTG178:'+id)==='0')continue}catch{}if(z.kind!=='BOLL'&&(!z.early177.arc181?.ok||!r.context?.[0]?.ok||r.context.some(x=>x.conflict)))continue;if(r.life==='ENDED'||r.flow?.side!==z.side||r.coverage<65||r.score<(window.vietThresholdR173?.(id)??65))continue;}\n  const key=[ready?'entry-reference181':'early181',id,z.sym,z.tf,z.side,z.pivot].join(':');if(wasSent237(key)||earlySeenR178.has(key))continue;rows.push({z,id,key,r,ready});");
 one('rows.sort((a,b)=>b.r.score-a.r.score||b.z.early177.rv-a.z.early177.rv);','rows.sort((a,b)=>Number(b.ready)-Number(a.ready)||b.r.score-a.r.score||b.z.early177.rv-a.z.early177.rv);');
 one('const {z,id,key,r}=rows[0],e=z.early177,p=r.preview,','const {z,id,key,r,ready}=rows[0],e=z.early177,p=r.preview,');
 one("const msg='R180 · CẢNH BÁO SỚM · CHỈ THEO DÕI\\nBOT '","const msg=(ready?'R181 · ENTRY XÁC NHẬN · THAM CHIẾU':'R181 · CẢNH BÁO SỚM · CHỈ THEO DÕI')+'\\nBOT '");
 one("+(p?'Vùng hồi tham khảo '+p.zone.map(fmt178).join(' – ')+'\\n':'')+r.reason+'\\nCHƯA DUYỆT GIAO DỊCH · KHÔNG GỬI BOT TRADE'","+(ready?'ENTRY '+fmt178(r.plan.entry)+' | SL '+fmt178(r.plan.sl)+'\\n'+r.plan.source+'\\n':p?'Vùng hồi tham khảo '+p.zone.map(fmt178).join(' – ')+'\\n':'')+(e.arc181?'Vòng '+e.arc181.depth.toFixed(2)+' ATR · '+e.arc181.bars+' nến\\n':'')+r.reason+'\\nKHÔNG TP/RR · KHÔNG GỬI BOT TRADE'");
 one('s.sent++;earlyStatsR178.set(id,s)','if(ready)s.entry=(s.entry||0)+1;else s.sent++;earlyStatsR178.set(id,s)');
 // Avoid early-warning age cap blocking later verified Entry. Freshness is checked in review.
 one('now-z.detectedAt>90000||now-z.early177.at>30000','now-z.detectedAt>=Math.min(2*span239(z.tf),1800000)');
 return html.replaceAll('R180 · AI DÒNG TIỀN','R181 · AI DÒNG TIỀN').replaceAll('R179 cầu nến','R181 cầu nến').replaceAll('R177 · NẾN DÒNG TIỀN','R181 · NẾN DÒNG TIỀN').replaceAll("R177 · '","R181 · '");
}

/* R182 quality-first, reference-only. No invented targets or automated trade. */
export function arcR182(fast,slow,side,atr,kind,widthOnly=false){
 if(!Array.isArray(fast)||!Array.isArray(slow)||fast.length!==slow.length||!(atr>0)||!Number.isFinite(atr)||![1,-1].includes(side))return null;
 if(kind==='EMA'||kind==='MACD_TOUCH'){
  const macd=kind==='MACD_TOUCH',scale=macd?.5:1;
  // Geometry only. A renewed opening after a near-touch retires the previous peak.
  const n=fast.length-1,gap=i=>side*(slow[i]-fast[i])/atr;
  if(!(gap(n-1)>0)||!Number.isFinite(gap(n)))return null;
  let start=n-1;
  while(start>0&&gap(start-1)>0)start--;
  let peak=start,trough=null;
  for(let i=start+1;i<n;i++){
   const w=gap(i);
   if(w<=.4*scale&&w<gap(i-1)&&(trough===null||w<trough))trough=w;
   if(trough!==null&&w-trough>=.04*scale-1e-10){start=i;peak=i;trough=null}
   if(w>gap(peak))peak=i;
  }
  const depth=gap(peak),need=macd?.5:Math.max(1,.003*slow[peak]/atr),peakPct=macd?null:100*depth*atr/slow[peak];
  const recovery=1-Math.max(0,gap(n))/depth;
  const ok=(macd||slow[peak]>0)&&Number.isFinite(depth)&&depth>=need&&
   (widthOnly||(side*(fast[n]-fast[n-1])>0&&gap(n)<gap(n-1)));
  return {ok,depth,need,peakPct,recovery,peak,start,score:ok?Math.min(100,65+15*Math.min(1,depth/(need*2))+20*recovery):0};
 }
 if(kind!=='MACD'||fast.length<80)return null;
 const g=fast.map((v,i)=>side*(v-slow[i])/atr),n=g.length-1,min=.50,eps=.0144;
 if(g.slice(-101).some(v=>!Number.isFinite(v)))return null;
 let j=n-1;while(j>=n-2&&g[j]>=0)j--;if(j<0||g[j]>=0)return null;
 let start=j;while(start>Math.max(0,n-100)&&g[start-1]<0)start--;
 const clipped=start===Math.max(0,n-100)&&start>0&&g[start-1]<0;
 const lobe=g.slice(start,j+1),depth=-Math.min(...lobe),peak=start+lobe.indexOf(-depth),bars=lobe.length;
 const prior=g.slice(Math.max(0,start-60),start).map(Math.abs).sort((a,b)=>a-b);let need=Math.max(min,prior.length>=15?prior[Math.floor(prior.length*.7)]*.85:0);
 const signs=g.slice(-41,-1).filter(v=>Math.abs(v)>eps),crosses=signs.slice(1).filter((v,i)=>v*signs[i]<0).length;
 const tail=g.slice(peak),turns=tail.slice(1).filter((v,i)=>v-tail[i]>eps*.25).length,ratio=turns/Math.max(1,tail.length-1);
 const recovery=depth>0?1+Math.min(0,g[n])/depth:0,area=lobe.reduce((a,v)=>a-v,0),sustain=lobe.filter(v=>-v>=need*.5).length;
 const trend=side*(fast[n]-fast[n-1])>0&&side*(fast[n]-fast[Math.max(0,n-2)])>0;
 let wide=true,peakPct=null;
 if(kind==='MACD'){
  // The immediately preceding negative lobe must end in a fresh cross.
  if(start===0||j!==n-1||!(g[n]>0&&g[n-1]<0)||depth<min)return null;
  const refs=[];
  for(let i=start-1;i>0&&refs.length<3;){
   if(g[i]>=0){i--;continue}
   const last=i;let peakGap=0;
   while(i>=0&&g[i]<0){peakGap=Math.max(peakGap,-g[i]);i--}
   if(i>=0&&last-i>=7)refs.push(peakGap);
  }
  refs.sort((a,b)=>a-b);
  if(refs.length)need=Math.max(need,(refs[Math.floor((refs.length-1)/2)]+refs[Math.floor(refs.length/2)])/2);
  let opening=0,closing=0,run=0,best=0,bend=start;
  for(let i=start;i<=j;i++){
   const change=g[i]-g[i-1];
   if(i<=peak&&change<-.025*depth)opening++;
   if(i>peak&&change>.025*depth)closing++;
   run=-g[i]>=depth*.60?run+1:0;best=Math.max(best,run);
   if(side*(fast[i]-fast[bend])<0)bend=i;
  }
  wide=opening>=3&&closing>=2&&best>=3&&area>=bars*depth*.40&&
       side*(fast[start-1]-fast[bend])>=.5*depth&&side*(fast[n]-fast[bend])>=.25*depth;
 }
 const ok=wide&&!clipped&&bars>=7&&depth>=need&&sustain>=3&&area>=need*3&&n-peak>=3&&turns>=3&&ratio>=.55&&recovery>=.70&&crosses<=3&&trend;
 const score=ok?Math.min(100,65+15*Math.min(1,depth/(need*2))+10*Math.min(1,recovery)+10*ratio):0;
 return {ok,bars,depth,need,recovery,crosses,turns,score,area,sustain,clipped,peakPct};
}
export function waveGateR182(e,kind){
 return !!e&&['ORIGIN','EARLY'].includes(e.wave180?.stage)&&!(kind==='BOLL'&&(e.band180?.age>2||!e.band180?.open||e.band180?.phase==='REOPEN'&&e.wave180?.bars>8));
}
export function retestR182(raw,start,span,side,now,price,atr){
 const empty={ready:false,entries:[],stops:[],pairs:[],noise:null};
 if(!Array.isArray(raw)||!Number.isFinite(span)||span<=0||!(atr>0)||![1,-1].includes(side))return empty;
 const r=raw.filter(x=>Array.isArray(x)&&+x[6]<now).slice(-40);
 if(r.length<14||now- +r.at(-1)[6]>span+5000||r.some((x,i)=>[0,1,2,3,4,6].some(j=>!Number.isFinite(+x[j]))||+x[3]<=0||+x[2]<Math.max(+x[1],+x[4])||+x[3]>Math.min(+x[1],+x[4])||+x[6]- +x[0]+1!==span||i&&+x[0]!==+r[i-1][6]+1))return empty;
 const ranges=r.slice(-12).map((x,i)=>{const p=+r[r.length-13+i][4];return Math.max(+x[2]- +x[3],Math.abs(+x[2]-p),Math.abs(+x[3]-p))}).sort((a,b)=>a-b);
 const noise=ranges[6],tol=Math.max(.12*atr,.35*noise),ix=side===1?3:2,opp=side===1?2:3,pairs=[];
 if(!(noise>0))return empty;
 for(let i=Math.max(3,r.length-10);i<r.length-1;i++){
  if(+r[i][0]<start)continue;
  const base=r.slice(i-3,i).map(x=>+x[opp]),level=side===1?Math.max(...base):Math.min(...base);
  if(side*(+r[i][4]-level)<.10*noise||side*(+r[i][4]- +r[i][1])<=0)continue;
  for(let j=i+1;j<r.length;j++){
   const x=r[j],wick=+x[ix];if(Math.abs(wick-level)>tol||side*(+x[4]-level)<.15*noise||side*(+x[4]- +x[1])<=0)continue;
   if(r.slice(i+1,j).some(y=>side*(+y[4]-level)<-tol)||r.slice(j+1).some(y=>side*(+y[ix]-wick)<0)||side*(price-wick)<=0)continue;
   pairs.push({entry:level,swing:wick,at:+x[6],noise});
  }
 }
 return {ready:pairs.length>0,entries:pairs.map(x=>x.entry),stops:pairs.map(x=>x.swing),pairs,noise};
}
export function entryPlanR182(z,lower,price){
 const d=z.side,a=z.atr,w=z.early177;if(!w||!lower?.ready||![1,-1].includes(d)||![a,z.wick,price,w.h,w.l,w.p].every(Number.isFinite)||a<=0||price<=0||w.h<=w.l||d*(price-z.wick)<=0)return null;
 const plans=[];
 for(const frame of lower.confirmed||[])for(const p of frame.pairs||[]){
  const e=p.entry;if(![e,p.swing,p.noise].every(Number.isFinite)||p.noise<=0||e<=0||d*(price-e)<0||Math.abs(price-e)>a||Math.abs(w.p-e)>1.5*a)continue;
  const buffer=Math.max(.10*a,.25*p.noise),minRisk=Math.max(.50*a,1.5*p.noise,.0025*e);
  const stops=[{v:p.swing-d*buffer,src:'Swing retest + đệm nhiễu'},{v:z.wick-d*buffer,src:'Râu nến gốc + đệm nhiễu'}];
  for(const stop of stops){
   const sl=stop.v,risk=d*(e-sl);if(sl<=0||risk<minRisk||risk>2.5*a||d*(price-sl)<=0)continue;
   const zoneLo=w.l+(w.h-w.l)*.382,zoneHi=w.l+(w.h-w.l)*.618,dist=e<zoneLo?zoneLo-e:e>zoneHi?e-zoneHi:0;
   const quality=Math.max(0,Math.min(100,98-18*dist/a-15*Math.abs(price-e)/a-8*Math.max(0,risk/a-1.5)));
   plans.push({entry:e,sl,targets:[],rr:null,referenceOnly:true,quality,noise:p.noise,minRisk,source:'Break + retest '+frame.tf+' · nến đóng',stopSource:stop.src,mode:Math.abs(price-e)<=.05*a?'ENTRY THAM CHIẾU':'CHỜ HỒI'});
  }
 }
 return plans.sort((x,y)=>y.quality-x.quality||Math.abs(price-x.entry)-Math.abs(price-y.entry))[0]||null;
}
export function cancelReasonR182(rec,q,now,review){
 if(q&&Number.isFinite(q.p)&&now-q.at<=5000&&q.at<=now+1000&&rec.side*(q.p-rec.sl)<=0)return 'GIÁ ĐÃ VƯỢT SL THAM CHIẾU';
 if(now>=rec.expires)return 'HẾT THỜI HẠN THEO DÕI';
 if(review?.conflict182)return 'DÒNG TIỀN / KHUNG LỚN NGƯỢC CHIỀU';
 if(review?.life==='ENDED')return 'CẤU TRÚC GỐC KHÔNG CÒN HỢP LỆ';
 if(review?.life==='TOUCHED')return 'GIÁ ĐÃ QUA ENTRY · KHÔNG ĐUỔI GIÁ';
 return null;
}
export function selfTestR182(){
 const pre=Array(85).fill(.03),g=pre.concat([-.05,-.2,-.4,-.65,-.8,-.7,-.55,-.35,-.15,.03]),zero=g.map(()=>0);
 for(const d of [1,-1]){
  const macd=(v,prior=[])=>{
   const dif=[...Array(90).fill(.01),...prior,...v].map(x=>x*d);
   return !!arcR182(dif,dif.map(()=>0),d,1,'MACD')?.ok;
  };
  const arc=[-.08,-.25,-.42,-.58,-.65,-.56,-.45,-.24,-.08,.02];
  if(!macd(arc)||macd(arc.map(x=>x*.7))||macd([...arc,.06])||macd([...arc.slice(0,-1),-.01])||
     macd([...Array(47).fill(-.02),...arc])||macd(arc,[...arc.map(x=>x*1.6),.03])||
     macd([-.02,-.04,-.08,-.77,-.09,-.06,-.04,-.02,.01]))throw Error('BOT04 MACD geometry '+d);
  const pass=(v,base=100)=>arcR182(v.map(x=>base+d*x),v.map(()=>base),d,1,'EMA')?.ok;
  const big=g.map(x=>x*1.6);
  if(!pass(big)||pass(g)||pass(big,1000)||!pass(big.slice(0,-10).concat([-.05,-.2,-.4,-.65,-1.5,-.69,-.55,-.35,-.15,.03])))throw Error('BOT05 wide EMA arc '+d);
  if(pass(big.slice(0,-4).concat([.01,-.1,-.05,.02])))throw Error('BOT05 reused old arc');
 }
 if(waveGateR182({wave180:{stage:'MID'}},'EMA')||!waveGateR182({wave180:{stage:'EARLY'}},'EMA'))throw Error('R182 stage');
 const z={side:1,atr:1,wick:98.9,early177:{h:101,l:99,p:100}},lower={ready:true,confirmed:[{tf:'3m',pairs:[{entry:100,swing:99.5,noise:.3}]}]},p=entryPlanR182(z,lower,100.2);
 if(!p||p.targets.length||p.rr!==null||!p.referenceOnly||p.entry-p.sl<.5||entryPlanR182(z,{ready:true,confirmed:[{tf:'3m',pairs:[]}]},100.2))throw Error('R182 protected retest');
 if(cancelReasonR182({side:1,sl:99,expires:2000},{p:98,at:1000},1000,null)!=='GIÁ ĐÃ VƯỢT SL THAM CHIẾU'||cancelReasonR182({side:1,sl:99,expires:2000},null,1500,null)!==null)throw Error('R182 cancel');
 return true;
}
// Only a fresh, confirmed crossover can leave the watch list.
// Recheck the latest candle because the Telegram queue and paper scanner run independently.
export function macdDispatchR182(z,r,now){
 const e=z.early177,key=z.sym+' '+z.tf;
 if(z.kind!=='MACD'||!z.valid252||e?.phase!=='crossed'||!e.arc181?.ok||!r?.entryReady||!r.plan||r.conflict182||
    !['NEAR','WAIT_ENTRY'].includes(r.life)||!Number.isFinite(r.score)||r.score<(window.vietThresholdR173?.('smartmacd')??75)||
    !(r.coverage>=65)||!r.context?.length||!r.context.every(x=>x.loaded&&x.ok)||!(Number.isFinite(r.quoteAge)&&r.quoteAge<=5000))return null;
 const snap=coreBridgeR179.snap(key);
 if(snap?.closed||!snap?.bar||+snap.bar[0]!==z.pivot||now>+snap.bar[6]||snap.at<e.at||now-e.at>5000)return null;
 const live=impulseR177(cache.get(key)?.closed252,snap,now,z.atr);
 return live?.side===z.side&&live.phases.MACD==='crossed'&&live.arcs181?.MACD?.ok&&waveGateR182(live,'MACD')?live:null;
}
export function emaDispatchR182(z,r,now){
 const e=z.early177,key=z.sym+' '+z.tf;
 if(z.kind!=='EMA'||!z.valid252||e?.phase!=='crossed'||!e.arc181?.ok||!r?.entryReady||!r.plan||r.conflict182||
    !['NEAR','WAIT_ENTRY'].includes(r.life)||!Number.isFinite(r.score)||r.score<(window.vietThresholdR173?.('smartema')??75)||
    !(r.coverage>=65)||!r.context?.length||!r.context.every(x=>x.loaded&&x.ok)||!(Number.isFinite(r.quoteAge)&&r.quoteAge<=5000))return null;
 const snap=coreBridgeR179.snap(key);
 if(!snap?.bar||+snap.bar[0]!==z.pivot||now>+snap.bar[6]||snap.at<e.at||now-e.at>5000)return null;
 const live=impulseR177(cache.get(key)?.closed252,snap,now,z.atr);
 return live?.side===z.side&&live.phases.EMA==='crossed'&&live.arcs181?.EMA?.ok&&waveGateR182(live,'EMA')?live:null;
}
// Observe the price on the first live tick across the lines. No entry or trade side effects.
export function tickCrossR182(state,closed,snap,atr,now){
 if(!snap||snap.closed||!Array.isArray(snap.bar)||!Number.isFinite(atr)||atr<=0||!Array.isArray(closed)||closed.length<100)return [];
 const {at,bar}=snap,t=+bar[0],end=+bar[6],price=+bar[4],last=closed.at(-1);
 if(![at,t,end,price].every(Number.isFinite)||price<=0||at<t||at>end||now>end||now-at>5000||at>now+1000||
    t!==+last[6]+1||end-t!==+last[6]- +last[0]||at<=state.at)return [];
 const before=state.t===t&&at-state.at<=5000?state.price:at-t<=5000?+last[4]:null;
 if(state.t!==t||state.closed!==closed){
  const values=closed.map(b=>+b[4]);
  if(values.some(v=>!(v>0&&Number.isFinite(v))))return [];
  const ema=(a,k)=>{let v=a[0];return a.map(p=>(v+=(p-v)*2/(k+1)))};
  const a=ema(values,12),b=ema(values,26),dif=a.map((v,i)=>v-b[i]),signal=ema(dif,9),fast=ema(values,9),slow=ema(values,20);
  const step=(line,k,p)=>line.at(-1)+(p-line.at(-1))*2/(k+1);
  state.ema20=p=>step(slow,20,p);
  state.lines=[
   ['MACD',dif,signal,p=>{const v=step(a,12,p)-step(b,26,p);return [v,step(signal,9,v)]}],
   ['EMA',fast,slow,p=>[step(fast,9,p),step(slow,20,p)]]
  ];
  state.t=t;state.closed=closed;
 }
 state.at=at;state.price=price;
 if(before===null||before===price)return [];
 const hits=[];
 for(const [kind,f,s,next] of state.lines){
  const side=Math.sign(s.at(-1)-f.at(-1)),[u,v]=next(price),[x,y]=next(before);
  if(!side)continue;
  if(kind==='EMA'){
   // Only the price must cross. arcR182 checks EMA9 direction and narrowing without a proximity gate.
   if(side*(before-y)>0||side*(price-v)<=0||side*(y-x)<=0||side*(v-u)<=0)continue;
  }else{
   // A directional touch includes a jump across the live EMA20. No DIF crossover required.
   if(side*(before-state.ema20(before))>=0||side*(price-state.ema20(price))<0)continue;
  }
  const arc=arcR182([...f,u],[...s,v],side,atr,kind==='MACD'?'MACD_TOUCH':kind);
  if(arc?.ok)hits.push({kind,side,price,t,at,arc,ema20:state.ema20(price)});
 }
 return hits;
}
export function notifyCrossR182(key,snap){
 const item=cache.get(key),now=Date.now();
 if(!active||!item?.selected252||!item.value||!q('vr234tg').checked||!validRelayKey())return;
 const {sym,tf,atr}=item.value;
 if(!['smartmacd','smartema'].some(id=>alertPrefs249.has(id)&&route274(id,sym,tf)))return;
 const state=liveCrossStatesR182.get(key)||{};
 liveCrossStatesR182.set(key,state);
 for(const {kind,side,price,t,at,arc,ema20} of tickCrossR182(state,item.closed252,snap,atr,now)){
  const macd=kind==='MACD',id=macd?'smartmacd':'smartema';
  if(!alertPrefs249.has(id)||!route274(id,sym,tf)||!dirTFAllowedR44(id,side,tf))continue;
  const token=[macd?'macd-wide04-v2':'ema-wide05-v1',id,sym,tf,side,t].join(':');
  if(wasSent237(token)||earlySeenR178.has(token)||crossSendingR182.has(token))continue;
  const msg='R182 · '+kind+' VÒNG LỚN · '+(macd?'GIÁ CHẠM EMA20':'GIÁ CẮT EMA20')+'\nBOT '+(macd?'04':'05')+' · '+sym+' '+tf+' '+(side===1?'LONG':'SHORT')+' · LIVE\n'+
   (macd?'Giá chạm EMA20 từ '+(side===1?'dưới':'trên'):'Giá cắt '+(side===1?'lên':'xuống')+' EMA20')+' · LIVE · '+new Date(at).toISOString()+
   (macd?'\nEMA20 '+ema20.toPrecision(10):'\nEMA9 đang quay về EMA20 · chưa giao cắt')+'\nGiá nến LIVE '+price+
   '\nVòng gần nhất '+arc.depth.toFixed(2)+' ATR · '+(macd?'DIF quay đầu '+(side===1?'lên':'xuống'):'Độ tách cực đại '+arc.peakPct.toFixed(3)+'%')+
   '\nNến chưa đóng · Tín hiệu có thể thay đổi.';
  crossSendingR182.add(token);
  Promise.resolve().then(()=>sendRelay(token,msg)).then(()=>{
   earlySeenR178.add(token);if(earlySeenR178.size>1500)earlySeenR178.delete(earlySeenR178.values().next().value);
   rememberAlert(token);
   const st=earlyStatsR178.get(id)||{sent:0,error:0};st.sent++;earlyStatsR178.set(id,st);
  }).catch(err=>{coreFaultR179('TG LIVE '+id,err);const st=earlyStatsR178.get(id)||{sent:0,error:0};st.error++;earlyStatsR178.set(id,st)}).finally(()=>crossSendingR182.delete(token));
 }
}
// Two history references, two completed hollow bars, then the forming bar.
// Reject an already running sequence so bar 4 cannot masquerade as bar 3.
export function hollowTurnR183(k,atr,kind,q,diag){
 const reject=reason=>{if(diag)diag.reason=reason;return null};
 if(!k||k.length<4||!(atr>0))return null;
 const prices=k.map(b=>+b[4]),n=k.length-1;
 if(prices.some(v=>!Number.isFinite(v)||v<=0))return null;
 const e26=ema(prices,26),dif=ema(prices,12).map((v,i)=>v-e26[i]),signal=ema(dif,9);
 const h=dif.map((v,i)=>v-signal[i]),side=-Math.sign(h[n]);
 if(!side)return reject('Histogram bằng 0');
 if(diag)diag.side=side;
 const e9=ema(prices,9),e20=ema(prices,20);
 const m=arcR182(dif,signal,side,atr,'MACD_TOUCH',true),e=arcR182(e9,e20,side,atr,'EMA',true);
 const macd=kind==='MACD',arc=macd?m:e;
 if(diag)Object.assign(diag,{depth:arc?.depth,pct:macd?null:arc?.peakPct});
 if(!arc?.ok)return reject(macd?'MACD chưa đạt 0,5 ATR':'EMA chưa đạt 1 ATR và 0,3%');
 // The other arc must not determine eligibility or reset this bot.
 let start=arc.start;
 if(!macd){
  let signStart=n;
  while(signStart>0&&side*h[signStart-1]<0)signStart--;
  start=Math.max(start,signStart);
 }
 // Never carry an armed pair across an EMA/MACD reset. Keep the first
 // eligible candle as the relay key even when the line turns much later.
 let first=-1,last=-1;
 for(let j=Math.max(2,start);j<=n-2;j++){
  if(h[j-1]<h[j]&&h[j]<h[j+1]&&side*h[j]<0&&side*h[j+1]<0){
   if(first<0)first=j;
   last=j;
  }
 }
 if(first<0)return reject('Chưa có 2 cột rỗng liên tiếp');
 const hist=h.slice(last-2);
 if(hollowSideR183(hist)!==side)return reject('Chờ cột xanh đặc thấp hơn');
 const waveAt=+k[arc.start][0];
 const gap=side*(macd?-h[n]:e20[n]-e9[n]);
 // Histogram contraction alone cannot establish a turn of DIF or EMA9.
 // Compare the forming bar with the last closed bar, never with another live tick.
 const line=macd?dif:e9,turn185=[line[n-1],line[n]];
 if(!(side*(turn185[1]-turn185[0])>0))return reject(macd?'DIF chưa quay đầu':'EMA9 chưa quay đầu');
 const width=arc.depth*atr;
 const st={kind,j:n-1,event:n,c:-1,stage:'turn',start253:arc.start,turning:true,funnel254:true,
  gap:width,currentGap255:gap,remaining255:gap/width,shrink:arc.recovery,ratio:arc.recovery,eta:null,
  turn185,macd184:m?.depth??null,ema184:e?.depth??null,pct184:e?.peakPct??null,hist183:hist,waveAt,bar183:+k[n][0],depth183:arc.depth};
 return candidate253(k,st,atr,side,q);
}
export function indicators253(closed,q,now,tf,atr,smart,macdOn,emaOn){
 const diag={};
 const k=macdOn&&liveBar252(closed,q,now,tf),z=k&&hollowTurnR183(k,atr,'MACD',q,diag);
 if(macdOn)count256('MACD',z?'MACD · từ cột 3':'Chờ MACD và Histogram');
 return {out:z?[z]:[],late:[],diag};
}
export function applyQualityR182(html){
 selfTestR182();
 const one=(a,b)=>{if(html.split(a).length!==2)throw Error('R182 anchor '+a.slice(0,100)+' '+(html.split(a).length-1));html=html.replace(a,()=>b)};
 // Remove the former percentage probes and both legacy signal generators from the build.
 const swap=(from,to,body)=>{const i=html.indexOf(from),j=html.indexOf(to,i+1);if(i<0||j<=i)throw Error('H183 '+from);html=html.slice(0,i)+body+'\n'+html.slice(j)};
 swap('function band257(', 'function emaPreSignal265b(',[hollowSideR183,hollowTurnR183].map(f=>f.toString()).join('\n'));
 swap('const k=[...closed,x],prices=k.map','function resetAudit256()',`const k=[...closed,x],q={p:+x[4],at:snap.at},diag={},z=hollowTurnR183(k,atr,'EMA',q,diag);
 if(z)out.push({...z,emaPre265b:true,entryQuote265b:q});
 return {out,audit:[z?'EMA · từ cột 3':'Chờ EMA và Histogram'],q,diag};
}`);
 swap('function indicators253(', 'const crossState262=',indicators253.toString());
 one('function label253(z){',"function label253(z){if(z.hist183)return (z.side===1?'LONG ':'SHORT ')+z.kind+' · 2 cột rỗng + cột LIVE';");
 one("phase=e?.phases[kind];if(!phase)return null;","phase=e?.phases[kind];if(!phase||kind==='MACD'&&phase!=='crossed'||kind==='EMA'&&phase==='first-confirmed')return null;");
 one("prior?.early177&&prior.pivot===z.pivot?", "prior?.early177&&prior.pivot===z.pivot&&!(z.kind==='EMA'&&prior.early177.phase==='near'&&z.early177.phase==='crossed')?");
 const js=[macdDispatchR182,emaDispatchR182,arcR182,waveGateR182,retestR182,entryPlanR182,cancelReasonR182].map(f=>f.toString()).join('\n')+'\nconst sentEntryR182=new Map();\n';
 one('function impulseR177(closed,snap,now,atr){',js+'function impulseR177(closed,snap,now,atr){');
 one("const arcs181={MACD:arcR181(dif,signal,side,atr,'MACD'),EMA:arcR181(ema(a,9),ema(a,20),side,atr,'EMA')}","const arcs181={MACD:arcR182(dif,signal,side,atr,'MACD'),EMA:arcR182(ema(a,9),ema(a,20),side,atr,'EMA')}");
 one('const result=lowerEntryR177(raw,z.pivot,span,z.side,now,price,z.atr);','const result=retestR182(raw,z.pivot,span,z.side,now,price,z.atr);');
 one('confirmed.push({tf,entries:result.entries,stops:result.stops})','confirmed.push({tf,entries:result.entries,stops:result.stops,pairs:result.pairs,noise:result.noise})');
 one('plan=entryPlanR181(z,lower,price);','plan=entryPlanR182(z,lower,price);');
 one("const parts=z.kind==='BOLL'?partsR180(z,b,f):[[35,e.arc181?.score??null],[25,ctx.score],[10,50+d*e.delta/2],[5,Math.min(100,e.rv*40)],[5,finite(f.live)?50+d*f.live/2:null],[15,plan?.quality??null],[5,finite(b?.longScore)?(d===1?b.longScore:100-b.longScore):null]];","const parts=z.kind==='BOLL'?[[25,e.band180?.score??null],[20,e.wave180?.score??null],[15,ctx.score],[10,50+d*e.delta/2],[5,finite(f.live)?50+d*f.live/2:null],[5,finite(f.book)?50+d*f.book/2:null],[10,Math.min(100,e.rv*40)],[10,plan?.quality??null]]:[[40,e.arc181?.score??null],[20,e.wave180?.score??null],[15,ctx.score],[8,50+d*e.delta/2],[4,finite(f.live)?50+d*f.live/2:null],[3,finite(f.book)?50+d*f.book/2:null],[10,plan?.quality??null]];");
 one("const late=e.wave180?.stage==='LATE'||(z.kind==='BOLL'&&(e.wave180?.stage==='MID'||e.band180?.phase==='REOPEN'&&e.wave180?.bars>8));","const late=!waveGateR182(e,z.kind);");
 one("contextOK=z.kind==='BOLL'||ctx.ok;","contextOK=ctx.ok;");
 one('return {score,coverage,rr:null,ready,reason,flow:{...f,side:d,bar:e.delta}};','return {score,coverage,rr:null,ready,reason,conflict182:conflict||ctx.conflict,flow:{...f,side:d,bar:e.delta}};');
 one("const e=z.early177,eligible=now<expiry&&z.valid252&&e.wave180?.stage!=='LATE'&&!(z.kind==='BOLL'&&(e.wave180?.stage==='MID'||e.band180?.phase==='REOPEN'&&e.wave180?.bars>8));","const e=z.early177,eligible=now<expiry&&z.valid252&&waveGateR182(e,z.kind)&&(z.kind!=='EMA'||e.phase==='crossed');");
 one("const ctx=z.kind==='BOLL'?{ok:true,score:null,frames:[]}:eligible?contextR181(z,now):{ok:false,score:null,frames:[]};","const ctx=eligible?contextR181(z,now):{ok:false,score:null,frames:[]};");
 one("return {frames:out,ok:!!out[0]?.ok&&!conflict,conflict,score:","return {frames:out,ok:out.length>0&&out.every(x=>x.loaded&&x.ok)&&!conflict,conflict,score:");
 one("const lower=eligible&&ctx.ok&&!record?.ended?lowerMultiR178(z,now,price)","const lower=eligible&&ctx.ok&&!record?.ended?lowerMultiR178(z,now,price)");
 one("referenceOnly:true,life:ended?'ENDED':life,reason,plan:record?.plan||plan,preview,locked:!!record","referenceOnly:true,life:ended?'ENDED':life,reason,plan:record?.plan||plan,preview:record?null:preview,locked:!!record");
 // Replace the reference-alert function inside the relay closure, preserving existing relay and preferences.
 one("const t=+data.E,p=+k.c,oldQuote=klineQuotesR178.get(k.s);","try{notifyCrossR182(key,emaLive265b.get(key))}catch(err){coreFaultR179('LIVE 04/05',err)}const t=+data.E,p=+k.c,oldQuote=klineQuotesR178.get(k.s);");
 one("function stopEma265b(){","function stopEma265b(){liveCrossStatesR182.clear();");
 const liveCode=[tickCrossR182,notifyCrossR182].map(f=>f.toString()).join('\n')+'\nconst liveCrossStatesR182=new Map(),crossSendingR182=new Set();\n';
 const start=html.indexOf('function earlyWarningR178(now){'),end=html.indexOf('coreBridgeR179.snap=key=>',start);
 if(start<0||end<=start||end-start>15000)throw Error("R182 relay placement");
 const warning=(function earlyWarningR178(now){
  if(!active||!q('vr234tg').checked||!validRelayKey()||alertBusy||bot07RelayBusy18||now<alertAfter||now<earlyWarningR178.retryUntil)return;
  const turnsOnly=now<earlyAfterR178;
  const candidates=[...crossHits248.values()].filter(z=>z.early177&&z.boll266),rows=[];
  if(!turnsOnly)for(const [key,rec] of sentEntryR182){
   if(!alertPrefs249.has(rec.id))continue;
   const z=candidates.find(x=>crossIdentity248(x)===rec.identity),snap=coreBridgeR179.snap(rec.sym+' '+rec.tf),quote=freshQuoteR178(now,triQuoteR176(rec.sym,now,quotes.get(rec.sym)),snap?{p:+snap.bar[4],at:snap.at}:null);
   let r=null;try{if(z&&quote)r=reviewR181(z,now)}catch(e){coreFaultR179('R182 theo dõi',e)}
   const reason=cancelReasonR182(rec,quote,now,r);
   if(reason)rows.push({cancel:true,id:rec.id,key:'cancel:'+key,original:key,rec,reason});
  }
  // Native turns are already scored by R164. Never scan the old wave list here.
  for(const z of crossHits248.values()){
   if(!z.wideAI||!z.cross253||!z.valid252||z.early177||!z.funnel254||!z.turning)continue;
   const id=z.kind.toLowerCase(),a=z.wideAI;
   if(!['macd','ema'].includes(id)||a.kind!==z.kind||a.side!==z.side||a.pivot!==z.pivot||!z.owners251?.includes(id))continue;
   if(!alertPrefs249.has(id)||!botMask249.has(id)||!dirTFAllowedR44(id,z.side,z.tf)||!route274(id,z.sym,z.tf))continue;
   if(hollowSideR183(z.hist183)!==z.side)continue;
   const quote=quotes.get(z.sym),span=span239(z.tf);
   if(now>=z.bar183+span)continue;
   const key=['dual-h3-v3',id,z.sym,z.tf,z.side,z.waveAt].join(':');
   if(wasSent237(key)||earlySeenR178.has(key))continue;
   const item=cache.get(z.sym+' '+z.tf);if(!item?.selected252)continue;
   const current=id==='ema'?emaPreSignal265b(item.closed252,coreBridgeR179.snap(z.sym+' '+z.tf),now,item.value.atr).out[0]:
    hollowTurnR183(liveBar252(item.closed252,quote,now,z.tf),item.value.atr,'MACD',quote);
   if(!current||current.side!==z.side||current.bar183!==z.bar183||current.waveAt!==z.waveAt||current.pivot!==z.pivot||!waveCrossR164(item,current,now))continue;
   rows.push({z:{...z,...current,sym:z.sym,tf:z.tf,entry:current.price,sl:current.wick},id,key,r:current.wideAI,turn:true});
  }
  if(!turnsOnly&&!rows.some(x=>x.cancel))for(const z of candidates){
   if(!z.valid252||!waveGateR182(z.early177,z.kind)||now-z.early177.at>5000&&!z.early177.closed||now-z.detectedAt>=Math.min(2*span239(z.tf),1800000))continue;
   const id=z.boll266?'boll':crossingOwner262(z.kind);
   if(!alertPrefs249.has(id)||!botMask249.has(id)||!dirTFAllowedR44(id,z.side,z.tf)||!route274(id,z.sym,z.tf))continue;
   let r;try{r=reviewR181(z,now)}catch(e){coreFaultR179('R182 xác nhận',e);continue}
   const ready=r.entryReady,threshold=window.vietThresholdR173?.(id)??75;
   if(r.conflict182||r.life==='ENDED'||r.life==='TOUCHED'||r.coverage<65||r.score<threshold||!r.context?.length||!r.context.every(x=>x.loaded&&x.ok)||!Number.isFinite(r.quoteAge)||r.quoteAge>5000)continue;
   if(!ready){try{if(localStorage.getItem('vietEarlyTG178:'+id)==='0')continue}catch{}}
   const key=[ready?'entry-reference182':'early182',id,z.sym,z.tf,z.side,z.pivot].join(':');
   if(wasSent237(key)||earlySeenR178.has(key))continue;rows.push({z,id,key,r,ready});
  }
  rows.sort((a,b)=>Number(!!b.cancel)-Number(!!a.cancel)||Number(!!b.ready)-Number(!!a.ready)||(b.r?.score||0)-(a.r?.score||0));if(!rows.length)return;
  const x=rows[0],{id,key}=x,fmt=v=>Number.isFinite(v)?String(Number(v.toPrecision(8))):'—',num=({macd:'02',ema:'03',smartmacd:'04',smartema:'05',boll:'06'}[id]);
  let msg;if(x.cancel){msg='R182 · HỦY ENTRY THAM CHIẾU\nBOT '+num+' · '+x.rec.sym+' '+x.rec.tf+' '+(x.rec.side===1?'LONG':'SHORT')+'\nENTRY '+fmt(x.rec.entry)+' | SL '+fmt(x.rec.sl)+'\n'+x.reason+'\nKhông xác nhận khớp/đóng lệnh.';}
  else if(x.turn){
   const {z,r}=x;
   msg='BOT '+num+' · '+(z.side===1?'ĐÁY LONG':'ĐỈNH SHORT')+' · '+z.sym+' '+z.tf+
    '\n'+(z.side===1?'2 đỏ rỗng · từ cột 3 đỏ LIVE':'2 xanh rỗng · từ cột 3 xanh đặc LIVE')+
    '\nHistogram '+z.hist183.map(String).join(' → ')+
    '\nMACD '+(z.macd184?.toFixed(3)??'—')+' ATR · EMA '+(z.ema184?.toFixed(3)??'—')+' ATR · '+(z.pct184?.toFixed(3)??'—')+'%'+
    '\n'+(id==='macd'?'DIF':'EMA9')+' '+z.turn185.join(' → ')+
    '\nEntry tham chiếu '+fmt(z.entry)+' · AI tham khảo '+(r.score==null?'chưa có điểm':r.score+'/100 · DL '+r.coverage+'%')+
    '\nNến chưa đóng · Chưa xác nhận khớp lệnh.';
  }
  else{const {z,r,ready}=x,e=z.early177;msg='R182 · BOLL · '+(ready?'ENTRY XÁC NHẬN · THAM CHIẾU':'CẢNH BÁO SỚM · THEO DÕI')+'\nBOT '+num+' · '+z.sym+' '+z.tf+' '+(z.side===1?'LONG':'SHORT')+' · '+e.wave180.stage+'\nAI '+r.score+'/100 · DL '+r.coverage+'% · RVOL '+e.rv.toFixed(2)+'x · Delta '+e.delta.toFixed(1)+'%'+(e.band180?'\nBOLL mở '+e.band180.speed.toFixed(2)+'% · nến '+e.band180.age:'')+'\nKhung lớn: '+r.context.map(k=>k.tf).join('/')+'\n'+(ready?'ENTRY '+fmt(r.plan.entry)+' | SL '+fmt(r.plan.sl)+'\n'+r.plan.source:r.preview?'Vùng hồi '+r.preview.zone.map(fmt).join(' – '):'Chờ retest')+'\n'+r.reason+'\nTín hiệu tham chiếu · Chưa xác nhận khớp lệnh.';}
  if(!x.turn)earlyAfterR178=now+20000;alertBusy=true;
  Promise.resolve().then(()=>sendRelay(key,msg)).then(()=>{
   earlySeenR178.add(key);if(earlySeenR178.size>1500)earlySeenR178.delete(earlySeenR178.values().next().value);rememberAlert(key);
   const st=earlyStatsR178.get(id)||{sent:0,error:0};
   if(x.cancel){sentEntryR182.delete(x.original);st.cancel=(st.cancel||0)+1;}
   else if(x.ready){st.entry=(st.entry||0)+1;const z=x.z,p=x.r.plan;sentEntryR182.set(key,{id,identity:crossIdentity248(z),sym:z.sym,tf:z.tf,side:z.side,entry:p.entry,sl:p.sl,expires:z.detectedAt+Math.min(2*span239(z.tf),1800000)});}
   else st.sent++;earlyStatsR178.set(id,st);
   if(rows.some(y=>y!==x&&y.turn))setTimeout(()=>earlyWarningR178(Date.now()),1000);
  }).catch(e=>{earlyWarningR178.retryUntil=Date.now()+60000;coreFaultR179('TG R182 '+id,e);const st=earlyStatsR178.get(id)||{sent:0,error:0};st.error++;earlyStatsR178.set(id,st);earlyAfterR178=Date.now()+60000}).finally(()=>{alertBusy=false});
 }).toString();
 html=html.slice(0,start)+liveCode+warning+'\n'+html.slice(end);
 const p=html.indexOf('<script id="vr30engine">'),e=html.indexOf('</script>',p);new Function(html.slice(html.indexOf('>',p)+1,e));
 return html.replaceAll('R181 · AI DÒNG TIỀN','R182 · AI DÒNG TIỀN').replaceAll('R181 · NẾN DÒNG TIỀN','R182 · NẾN DÒNG TIỀN').replaceAll('R181 · THEO DÕI ENTRY','R182 · THEO DÕI ENTRY').replaceAll('R181 · HẾT HIỆU LỰC','R182 · HẾT HIỆU LỰC');
}

// Independent 06B market data and local paper ledger. Telegram requires opt-in.
function install06B(html){
 const anchor='paint249();restore277();}init();';
 if(html.split(anchor).length!==2)throw Error('06B mount anchor');
 const code='\n;try{('+mount06B.toString()+')(key=>cache.get(key)?.closed252,sym=>quotes.get(sym),()=>q("vr234tg")?.checked&&validRelayKey(),(id,text)=>relayRequest("/alert",{id,text}));}catch(err){console.warn("06B",err)}\n';
 new Function(code);
 const bridge=' window.autoTradeR1={performanceR157:';
 if(html.split(bridge).length!==2)throw Error('BOT TRADE 06B bridge');
 html=html.replace(bridge,()=> ' const desk06=('+paperDesk06.toString()+')();\n window.autoTradeR1={desk06,feed06B:desk06.feed,performanceR157:');
 const caption="const label='TRADE '+(s.enabled?'● ON':'○ OFF')+' · '+(open.length+wait.length)";
 html=html.replaceAll(caption,caption+"+desk06.badge()");
 return installFleetR182(html.replace(anchor,()=>code+anchor));
}
function mount06B(historyOf,quote,relayOK,relay){
 const id='viet06B',key='viet.1822.06b.v1';
 if(document.getElementById(id))return;
 const box=document.createElement('div');
 box.id=id;
 box.innerHTML=`<style>
 #vr249controls #viet06B{display:block!important;grid-column:1/-1!important;min-width:0;width:100%;box-sizing:border-box;background:#16252f;color:#e4ecf4;border:1px solid #55d9da;border-left:4px solid #55d9da;border-radius:10px;margin:0;padding:8px;font:13px/1.55 system-ui;overflow-wrap:anywhere}
 #vr249controls #viet06B .head06b{display:grid!important;grid-template-columns:minmax(0,1fr) 112px;align-items:stretch;gap:6px;margin-bottom:6px}
 #viet06B .name06b{background:#1c494e;color:#cef9ff;border:1px solid #56c9d0;border-radius:7px;padding:7px;font-weight:800}
 #viet06B .name06b span{display:block;font-size:12px;color:#bde1e6}
 #vr249controls #viet06B summary{display:list-item!important;cursor:pointer;font-weight:800;color:#deeffa;padding:10px;background:#243f50;border-radius:6px;text-align:center}
 #vr249controls #viet06B .head06b button{width:100%!important;height:auto!important;min-height:46px!important;font:bold 13px system-ui!important;background:#143c31!important;color:#74f1bc!important;border:1px solid #397866!important}
 #vr249controls #viet06B .head06b button[aria-pressed=true]{background:#5d3037!important;color:#ffd5d9!important}
 #viet06B .status06b{margin:6px 0;color:#bed2df}
 #viet06B form{display:flex;flex-wrap:wrap;align-items:end;gap:9px;margin:10px 0}
 #viet06B input,#viet06B button{display:block;width:84px;height:36px;border:1px solid #496277;border-radius:6px;background:#192f42;color:white;font:15px system-ui;padding:4px;box-sizing:border-box}
 #viet06B button{background:#126556;cursor:pointer}
 #viet06B article{padding:8px 0;border-top:1px solid #345366;white-space:pre-line}
 #viet06B small{display:block;color:#b5c9d9;font-size:12px;margin:6px 0}
 #vr249controls #viet06B input[type=checkbox]{display:inline-block!important;width:17px!important;height:17px!important;vertical-align:middle;accent-color:#40bd99}
 #viet06B .picks06{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0;width:100%}
 #viet06B .picks06 label{white-space:nowrap;padding:3px;background:#233c4b;border-radius:4px}
 #vr249controls #viet06B .groupbox06{display:block!important;width:100%;min-width:0}
 #vr249controls #viet06B .groups06{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;margin:6px 0}
 #viet06B .groups06 label{display:flex;align-items:center;gap:4px;min-height:36px;padding:4px;border-radius:6px;background:#203747;overflow-wrap:anywhere}
 #viet06B .groups06 input{flex-shrink:0}
 #viet06B .groups06 label:has(:checked){background:#165243;color:#a4ffdd}
 #viet06B .manual06{width:100%;box-sizing:border-box;font-size:16px;background:#102331;color:white}
 #viet06B .manual06[hidden]{display:none!important}
 #viet06B .stats06b{white-space:pre-line}
 </style><div class="head06b"><div class="name06b">BOT 06B · BOLL SQUEEZE<span></span></div><button type="button">Bật 06B</button></div>
 <div class="status06b"></div>
 <details><summary>CÀI ĐẶT VÀ KẾT QUẢ · 06B</summary>
 <small>Quét độc lập · Binance USDⓈ-M · Chọn phạm vi rồi nhấn Lưu</small>
 <form><select class="scope06" style="max-width:100%;height:38px;background:#183748;color:white"><option value="all">Tất cả hợp đồng USDⓈ-M</option><option value="usdt">Vĩnh cửu USDT</option></select>
 <details class="groupbox06"><summary class="summary06">NHÓM MÃ</summary>
 <small>Chọn một hoặc nhiều nhóm. Mã trùng chỉ quét một lần. Các nhóm có sẵn dùng danh mục R182.2.</small>
 <div class="groups06"></div><textarea class="manual06" placeholder="BTC, ETH, SOLUSDT" aria-label="Danh sách mã riêng 06B"></textarea></details>
 <small class="groupReport06"></small><div class="picks06" data-lane06="0">LONG</div><div class="picks06" data-lane06="1">SHORT</div><label>Volume ×<input type="number" min="1" max="20" step=".1" required></label>
 <label>BBW thấp %<input type="number" min="1" max="50" required></label>
 <label>Điểm tối thiểu<input type="number" min="70" max="100" required></label>
 <button type="submit">Lưu</button></form>
 <div class="picks06"><label><input class="tg06" type="checkbox"> Telegram tổng</label><label hidden style="display:none!important"><input class="trade06" type="checkbox"> BOT TRADE · 06B liên tục</label></div>
 <small class="health06"></small>
 <small>BB 20/2 · RSI 14 · MACD 12/26/9. Đối chiếu nến đã đóng M1/M15/H1/H4 riêng. AI dùng 20 mẫu tương tự cùng khung, chỉ tham khảo. SL 1 ATR(14), TP 1/2/3 ATR.</small>
 <small class="stats06b"></small><section></section>
 <small>Điểm theo quy tắc. Tín hiệu LIVE có thể đổi trước khi đóng nến. Mô phỏng 60 phút từ giá phát hiện, mỗi mã và khung chỉ giữ một lệnh. PnL % theo giá, chưa tính phí, trượt giá hay đòn bẩy. Tắt 06B sẽ ngừng theo dõi. Quá hạn 60 giây mà thiếu giá thì bỏ kết quả.</small></details>`;
 // The dashboard can rebuild its grid. Reuse this node to retain settings and open panels.
 function place06B(){
  const cell=document.querySelector('#vr249controls .vr267botCell[data-bot-r46="06"]');
  if(cell&&cell.nextElementSibling!==box)cell.after(box);
 }
 place06B();
 setInterval(place06B,2000);
 const el=s=>box.querySelector(s),inputs=[...box.querySelectorAll('input[type=number]')],toggle=el('button[type=button]');
 let state={on:false,cfg:[1.5,20,80],log:[]},warning='';
 try{
  const saved=JSON.parse(localStorage.getItem(key));
  if(saved?.cfg?.length===3&&Array.isArray(saved.log)&&saved.cfg.every(Number.isFinite))state=saved;
 }catch{}
 // Only the explicit toggle can grant a run. Old snapshots cannot undo a stop.
 const runKey=key+'.run',requests=new Set();
 function running(){
  try{return !!state.on&&!!state.run&&localStorage.getItem(runKey)===state.run}catch{return false}
 }
 function deactivate(){
  state.on=false;delete state.run;
  for(const x of state.log)if(x.notify==='wait')delete x.notify;
 }
 if(!running())deactivate();
 function save(){if(state.on&&!running())return;try{localStorage.setItem(key,JSON.stringify(state))}catch{warning=' · Lỗi lưu trên máy'}}
 inputs.forEach((x,i)=>x.value=state.cfg[i]);
 function settings(){
  const lanes=options.map(e=>Array.from(e.querySelectorAll('input:checked'),x=>x.value));
  if(!lanes.flat().length){el('.health06').textContent='Hãy chọn ít nhất một khung';return false}
  if(!draft.size||draft.has('list')&&!manual.value.trim()){report.textContent='Chọn nhóm và nhập mã nếu dùng danh sách riêng';return false}
  state.groups=[...draft];state.manual=manual.value.trim();report.textContent='Đã lưu nhóm';
  state.scope=el('.scope06').value;state.lanes=lanes;state.cfg=inputs.map(x=>+x.value);save();return true;
 }
 el('form').onsubmit=e=>{e.preventDefault();if(settings())schedule()};
 toggle.onclick=()=>{
  if(!state.on&&(!el('form').reportValidity()||!settings()))return;
  if(state.on){
   deactivate();
   try{localStorage.removeItem(runKey)}catch{warning=' · Không lưu được lệnh tắt liên tab'}
  }else{
   try{
    state.run=crypto.randomUUID();localStorage.setItem(runKey,state.run);state.on=true;
   }catch{deactivate();warning=' · Không thể lưu phiên quét'}
  }
  schedule();save();
 };
 function bands(c,end){
  let m=0,v=0;
  for(let j=end-20;j<end;j++)m+=c[j]/20;
  for(let j=end-20;j<end;j++)v+=(c[j]-m)**2/20;
  const d=2*Math.sqrt(v);
  return {hi:m+d,lo:m-d,w:200*d/m};
 }
 function momentum(c){
  let fast=c[0],slow=fast,sig=0,h=0,r=50,u=0,d=0,prev;
  for(let i=1;i<c.length;i++){
   prev={h,r};
   fast+=(c[i]-fast)*2/13;slow+=(c[i]-slow)*2/27;
   sig+=(fast-slow-sig)/5;h=fast-slow-sig;
   const x=c[i]-c[i-1],n=Math.min(14,i);
   u+=(Math.max(x,0)-u)/n;d+=(Math.max(-x,0)-d)/n;
   r=u+d?100*u/(u+d):50;
  }
  return {r,dr:r-prev.r,dh:h-prev.h};
 }
 function assess(raw,b,cfg){
  const vol=raw.slice(-20).reduce((s,x)=>s+ +x[5],0)/20;
  if(!(vol>0&&+b[5]>=vol*cfg[0]))return;
  const c=raw.map(x=>+x[4]),n=c.length,p=+b[4],prior=bands(c,n);
  if(c[n-1]>prior.hi||c[n-1]<prior.lo)return;
  c.push(p);
  const cur=bands(c,n+1),side=p>cur.hi?1:p<cur.lo?-1:0;
  if(!side||!(cur.w>prior.w))return;
  const widths=Array.from({length:120},(_,i)=>bands(c,n-i).w).sort((a,b)=>a-b);
  if(prior.w>widths[Math.ceil(1.2*cfg[1])-1])return;
  const {r,dr,dh}=momentum(c);
  if(!Number.isFinite(r+dr+dh)||(r-50)*side<0||dr*side<0||dh*side<0)return;
  const delta=+b[7]>0&&+b[10]>=0&&+b[10]<=+b[7]?2*b[10]-b[7]:null;
  const score=70+(dr*side>0?10:0)+(dh*side>0?10:0)+(delta*side>0?10:0);
  if(score>=cfg[2])return {side,score,p,r,w:prior.w,v:b[5]/vol,delta};
 }
 const activeKeys=new Set(),draft=new Set(state.groups?.length?state.groups:['*']);
 const groupHost=el('.groups06'),report=el('.groupReport06'),manual=el('.manual06');
 manual.value=state.manual||'';
 let signature='',names=new Map();
 function describe(){
  el('.summary06').textContent='NHÓM MÃ · '+[...draft].map(k=>names.get(k)||'Nhóm không còn lưu').join(' + ');
  manual.hidden=!draft.has('list');
 }
 function drawGroups(){
  const options=[['*','Tất cả trong phạm vi'],...availableGroups274().filter(([k])=>k!=='all')];
  const sig=JSON.stringify(options);if(signature===sig)return;
  signature=sig;names=new Map(options);
  for(const k of draft)if(!names.has(k))names.set(k,'Nhóm không còn lưu');
  groupHost.replaceChildren();
  const checks=new Map();
  for(const [k,title] of names){
   const label=document.createElement('label'),input=document.createElement('input');
   input.type='checkbox';input.value=k;input.checked=draft.has(k);checks.set(k,input);
   input.onchange=()=>{
    if(input.checked){if(k==='*')draft.clear();else draft.delete('*');draft.add(k)}
    else draft.delete(k);
    for(const [key,c] of checks)c.checked=draft.has(key);
    describe();report.textContent='Nhấn Lưu để áp dụng nhóm mới';
   };
   label.append(input,title);groupHost.append(label);
  }
  describe();
 }
 drawGroups();setInterval(drawGroups,3000);
 async function resolve06(k){
  if(k==='list')return state.manual.toUpperCase().split(/[\s,;]+/).filter(Boolean);
  if(k==='btceth')return ['BTC','ETH'];
  if(k.startsWith('custom272:')){
   const rec=customGroups272.find(r=>customKey272(r.id)===k);
   if(!rec)throw Error('nhóm đã xóa');
   return rec.syms;
  }
  if(k==='micro'){
   if(micro280.list?.length)return micro280.list.map(x=>x.sym);
   const data=await window.vrMicroCatalog280(true);
   return data.eligible.slice().sort((a,b)=>b.vol-a.vol).slice(0,30).map(x=>x.sym);
  }
  const [scope,sector='']=k.split(':');
  return window.vrResolve225(scope,sector,'',25);
 }
 async function filter06(rows,g){
  const keys=state.groups||['*'];
  if(keys.includes('*'))return rows;
  for(let i=0;i<100&&g===gen&&(!ready277||typeof window.vrResolve225!=='function');i++)await new Promise(r=>setTimeout(r,100));
  if(g!==gen)return [];
  drawGroups();
  const allowed=new Set(),notes=[];
  for(const k of keys){
   if(g!==gen)return [];
   const title=names.get(k)||k;
   try{
    const codes=new Set(await deadlineR495(()=>resolve06(k),12000));
    const matches=rows.filter(x=>codes.has(x.symbol)||((k==='list'||k==='btceth')&&codes.has(x.baseAsset)));
    for(const x of matches)allowed.add(x.symbol);
    notes.push(title+' '+matches.length);
   }catch(e){notes.push(title+' · lỗi '+e.message)}
  }
  if(g===gen)report.textContent=notes.join(' | ')+(allowed.size?'':' · Không có mã phù hợp, kiểm tra nhóm hoặc nguồn dữ liệu');
  return rows.filter(x=>allowed.has(x.symbol));
 }
 const frames=['1m','3m','5m','15m','30m','1h','4h'],cx=['1m','15m','1h','4h'];
 const ms=tf=>parseInt(tf)*(tf.endsWith('h')?3600000:60000);
 const bars=new Map(),live=new Map(),prices=new Map(),cool=new Map(),pending=new Set(),tasks=[],extra=[],sockets=new Set(),sent=new Map();
 let gen=0,pump,refresh,blocked=0,problem='',total=0,universe=0,ready=0,infos=[],tgMsg='',tgAfter=0,tgBusy=false;
 const ledger=document.createElement('details');
 ledger.innerHTML='<summary>BOT 06B · PAPER riêng</summary><pre style="white-space:pre-wrap;overflow-wrap:anywhere;font:13px system-ui"></pre>';
 function desk(){return window.autoTradeR1?.desk06}
 function tradeOn(){return !!desk()&&!!state.on&&!!state.trade&&window.autoTradeR1?.fleet?.enabled?.()!==false}
 function syncTrade(){desk()?.enable(tradeOn())}
 function tradePanel(){
  const parent=document.getElementById('autoTradePanelR182');
  if(parent&&ledger.parentNode!==parent){parent.prepend(ledger);ledger.open=true}
  const title=document.querySelector('#autoTradeR1 h3');
  if(title&&!title.dataset.has06b){title.dataset.has06b='1';title.textContent='BOT TRADE · 07/10 ×100 · 06B ×1 PAPER'}
 }
 const options=Array.from(box.querySelectorAll('[data-lane06]'));
 el('.scope06').value=state.scope||'all';
 state.lanes??=[['3m','5m'],['3m','5m']];
 for(const e of options){
  const n=+e.dataset.lane06;
  for(const f of frames){
   const label=document.createElement('label'),input=document.createElement('input');
   input.type='checkbox';input.value=f;input.checked=state.lanes[n].includes(f);
   label.append(input,f);e.append(label);
  }
 }
 const tg=el('.tg06'),trade=el('.trade06');
 tg.checked=!!state.tg;trade.checked=!!state.trade;
 tg.onchange=()=>{state.tg=tg.checked;if(!state.tg)for(const x of state.log)if(x.notify==='wait')delete x.notify;save();health()};
 trade.onchange=()=>{state.trade=trade.checked;syncTrade();save();health();showPaper()};
 ledger.querySelector('pre').style.maxHeight='360px';
 ledger.querySelector('pre').style.overflowY='auto';
 const pause=document.createElement('button');pause.type='button';pause.onclick=()=>{trade.checked=!state.trade;trade.onchange()};
 ledger.querySelector('pre').before(pause);
 function health(){
  const text=!state.on?'Đã dừng quét và gửi tín hiệu 06B':'Telegram '+(!state.tg?'tắt':!relayOK()?'chờ bật tổng và key':tgMsg||'sẵn sàng')+' · '+(problem||'');
  if(el('.health06').textContent!==text)el('.health06').textContent=text;
 }
 function rest(path,g){
  if(g!==gen||!running())return Promise.reject(Error('Đã dừng'));
  const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),12000);
  requests.add(ctl);
  return fetch('https://fapi.binance.com/fapi/v1/'+path,{signal:ctl.signal,cache:'no-store'}).then(r=>{
   if(!r.ok){
    if(g===gen&&(r.status===429||r.status===418))blocked=Date.now()+Math.max(r.status===418?600000:60000,(+r.headers.get('retry-after')||0)*1000);
    throw Error('HTTP '+r.status);
   }
   return r.json();
  }).finally(()=>{clearTimeout(t);requests.delete(ctl)});
 }
 function clean(a,span){
  return a.length>=139&&a.every((v,i)=>+v[4]>0&&+v[5]>=0&&+v[6]-v[0]+1===span&&(!i||+v[0]===+a[i-1][6]+1));
 }
 function enqueue(k){
  if(pending.has(k)||cool.get(k)>Date.now())return;
  pending.add(k);tasks.push(k);
 }
 function ingest(k,s){
  const b=s.bar,old=live.get(k);
  if(old&&old.at>=s.at)return;
  live.set(k,s);
  const [sym,tf]=k.split(' '),span=ms(tf);
  if(!prices.has(sym)||prices.get(sym).at<s.at)prices.set(sym,{p:+b[4],at:s.at});
  if(!activeKeys.has(k))return;
  let a=bars.get(k);
  if(!a){
   const native=historyOf(k);
   if(native?.length>=139&&+native.at(-1)[6]+1===+b[0]&&clean(native,span)){a=native.slice(-180);bars.set(k,a)}
  }
  if(!a||+a.at(-1)[6]+1<+b[0]){enqueue(k);return}
  if(s.closed&&+a.at(-1)[6]+1===+b[0]){a.push(b);if(a.length>180)a.shift()}
 }
 function connect(group,g,attempt=0){
  if(g!==gen||!running())return;
  let ws,last=Date.now(),watch;
  function retry(){if(g===gen)setTimeout(()=>connect(group,g,attempt+1),Math.min(60000,2000*2**Math.min(attempt,5))+Math.random()*1000)}
  try{ws=new WebSocket('wss://fstream.binance.com/market/stream?streams='+group.map(k=>encodeURIComponent(k.split(' ')[0].toLowerCase())+'@kline_'+k.split(' ')[1]).join('/'))}
  catch{problem='Không mở được WS';retry();return}
  sockets.add(ws);
  watch=setInterval(()=>{if(g!==gen||Date.now()-last>45000){clearInterval(watch);ws.close()}},15000);
  ws.onclose=()=>{sockets.delete(ws);clearInterval(watch);retry()};
  ws.onmessage=e=>{
   if(g!==gen)return;
   try{
    const d=JSON.parse(e.data).data,b=d.k;
    if(!b||!(+b.c>0)||!Number.isFinite(+d.E))return;
    last=Date.now();attempt=0;
    const key=b.s+' '+b.i;
    if(!wanted.has(key))return;
    ingest(key,{at:+d.E,closed:b.x,bar:[+b.t,+b.o,+b.h,+b.l,+b.c,+b.v,+b.T,+b.q,+b.n,+b.V,+b.Q]});
   }catch{}
  };
 }
 const wanted=new Set();
 function stopScan(){
  gen++;clearInterval(pump);clearTimeout(refresh);
  for(const ctl of requests)ctl.abort();
  requests.clear();problem='';tgMsg='';status='';
  for(const ws of sockets)ws.close();sockets.clear();
  live.clear();prices.clear();pending.clear();tasks.length=extra.length=0;wanted.clear();activeKeys.clear();total=universe=ready=0;
 }
 async function startScan(){
  stopScan();if(!running())return;const g=gen;problem='Đang tải danh sách';sent.clear();
  for(const x of state.log)if(x.result===undefined)wanted.add(x.k);
  const tracking=[...wanted];
  for(let i=0;i<tracking.length;i+=100)connect(tracking.slice(i,i+100),g);
  try{
   if(blocked>Date.now())throw Error('Tạm nghỉ API');
   const data=await rest('exchangeInfo',g);if(g!==gen)return;
   infos=data.symbols.filter(x=>x.status==='TRADING'&&(state.scope!=='usdt'||x.quoteAsset==='USDT'&&x.contractType?.startsWith('PERPETUAL')));
   if(!infos.length)throw Error('Danh sách trống');
   report.textContent='Đang lọc nhóm…';
   const filtered=await filter06(infos,g);if(g!==gen)return;
   infos=filtered;
   if((state.groups||['*']).includes('*'))report.textContent='Tất cả trong phạm vi · '+infos.length+' mã';
   universe=infos.length;problem='';
   const selected=[...new Set(state.lanes.flat())];
   for(const x of infos)for(const tf of selected){const k=x.symbol+' '+tf;activeKeys.add(k)}
   for(const x of state.log)if(x.notify==='wait'&&!activeKeys.has(x.k))delete x.notify;
   const keys=[...activeKeys].filter(k=>!wanted.has(k));total=activeKeys.size;for(const k of keys)wanted.add(k);
   for(const k of bars.keys())if(!wanted.has(k))bars.delete(k);
   for(const k of activeKeys){
    const [sym,tf]=k.split(' '),native=historyOf(k),a=bars.get(k);
    if(a&&Date.now()-a.at(-1)[6]<=ms(tf))continue;
    if(native&&Date.now()-native.at(-1)[6]<=ms(tf)&&clean(native,ms(tf)))bars.set(k,native.slice(-180));
    else enqueue(k);
   }
   for(let i=0;i<keys.length;i+=100)setTimeout(()=>connect(keys.slice(i,i+100),g),i*3);
   let inFlight=0,turn=0;
   pump=setInterval(async()=>{
    if(g!==gen||!running()||inFlight>=3||Date.now()<blocked)return;
    const job=extra.length&&(!tasks.length||++turn%2===0)?extra.shift():null;
    const k=job?job.k:tasks.shift();if(!k)return;
    const [sym,tf]=k.split(' '),span=ms(tf);
    inFlight++;
    try{
     const a=await rest('klines?symbol='+encodeURIComponent(sym)+'&interval='+tf+'&limit='+(job?24:181)+(job?'&endTime='+job.end:''),g);
     if(g!==gen)return;
     if(job){job.done(a);return}
     const rows=a.filter(b=>+b[6]<Date.now());
     if(clean(rows,span)){bars.set(k,rows.slice(-180));cool.delete(k)}
     else cool.set(k,Date.now()+300000);
     problem='';
    }catch(e){if(g===gen){problem='Lỗi tải nến '+e.message;cool.set(k,Date.now()+30000)}}
    finally{inFlight--;if(!job&&g===gen)pending.delete(k)}
   },320);
   refresh=setTimeout(startScan,universe?1800000:60000);
  }catch(e){if(g===gen){problem=e.message+' · thử lại sau';refresh=setTimeout(startScan,Math.max(30000,blocked-Date.now()))}}
 }
 function contextualize(x){
  x.mtf=[null,null,null,null];
  cx.forEach((tf,i)=>{
   const k=x.sym+' '+tf,span=ms(tf),end=Math.floor(x.at/span)*span-1;
   function read(a){
    if(!a)return false;
    const rows=a.filter(b=>+b[6]<=end).slice(-20);
    if(rows.length!==20||+rows.at(-1)[6]!==end)return false;
    const v=rows.at(-1);
    if(!i&&!(+v[7]>0&&+v[10]>=0&&+v[10]<=+v[7]))return false;
    x.mtf[i]=i?Math.sign(+v[4]-rows.reduce((s,b)=>s+ +b[4],0)/20):Math.round(200*v[10]/v[7]-100);
    return true;
   }
   if(!read(bars.get(k))&&!read(historyOf(k)))extra.push({k,end,done:a=>{if(read(a)){save();render()}}});
  });
 }
 function explain(x){
  if(!x.mtf)return x.ctx||'';
  const values=x.mtf,known=values.filter(v=>v!==null),agree=known.filter(v=>v*x.side>0).length;
  const result=cx.map((tf,i)=>tf+' '+(values[i]===null?'—':i?values[i]>0?'↑':values[i]<0?'↓':'→':'Δ '+values[i]+'%')).join(' · ');
  if(known.length<4)return result+' · Còn thiếu '+(4-known.length)+' khung';
  const samples=state.log.filter(y=>Number.isFinite(y.result)&&y.at+3660000<x.at&&y.mtf?.every(v=>v!==null)&&y.k.split(' ')[1]===x.k.split(' ')[1]);
  const distance=y=>values.reduce((s,v,i)=>s+Math.abs(Math.sign(v)*x.side-Math.sign(y.mtf[i])*y.side),0)+Math.abs(x.r-y.r)/20+Math.abs(x.v-y.v)/3;
  const near=samples.sort((a,b)=>distance(a)-distance(b)).slice(0,20);
  return result+' · Đồng thuận '+agree+'/4 · '+(near.length<20?'AI chờ mẫu '+near.length+'/20':'AI KNN · '+near.filter(y=>y.result>0).length+'/20 mẫu gần nhất có lãi');
 }
 function levels(x,a){
  let atr=0;
  for(let i=a.length-14;i<a.length;i++){
   const b=a[i],prev=+a[i-1][4];atr+=(Math.max(+b[2],prev)-Math.min(+b[3],prev))/14;
  }
  if(!(atr>0&&atr*3<x.p))return;
  x.sl=x.p-x.side*atr;x.tp=[1,2,3].map(n=>x.p+x.side*atr*n);

 }
 function plan(x){return x.tp?'SL '+fmt(x.sl)+' · TP1/2/3 '+x.tp.map(fmt).join(' / '):'Chưa có TP/SL'}
 function settle(x,p,now){
  const o=x.paper;if(!o||o.end)return false;
  if(now-o.at>60000){o.end='Thiếu dữ liệu';return true}
  o.at=now;let changed=false;
  function close(n,reason){o.pnl+=n*x.side*(p/x.p-1)*100/3;o.left-=n;changed=true;if(!o.left)o.end=reason}
  if((p-x.sl)*x.side<=0)close(o.left,'SL');
  else while(o.left&&(p-x.tp[3-o.left])*x.side>=0)close(1,'TP3');
  if(o.left&&now>=x.at+3600000)close(o.left,'60 phút');
  return changed;
 }
 function paperText(x){
  const o=x.paper;
  return o?'PAPER '+(o.no?'06B #'+o.no+' ':'cũ ')+(o.end||'mở '+o.left+'/3')+' · '+o.pnl.toFixed(3)+'%':x.reason||'';
 }
 function showPaper(){
  tradePanel();
  const d=desk()?.summary();if(!d)return;
  pause.textContent=state.trade?'Dừng nhận lệnh mới 06B':'Nhận lệnh liên tục 06B';
  const head='06B · '+(d.online?'ON':'OFF')+' · Khớp '+d.total+' · Mở '+d.open.length+' · Đóng '+d.closed;
  const title=ledger.querySelector('summary');if(title.textContent!==head)title.textContent=head;
  const text=(d.error||'BOT TRADE · 06B · PAPER độc lập 1×')+'\n100 USDT/lệnh · phí giả định 0,05% mỗi chiều · không tính trượt giá, funding. Nút VÍ ĐỘC LẬP điều khiển cả 06B.\nThắng '+d.wins+'/'+d.closed+' · PnL đã đóng '+d.net.toFixed(3)+' USDT · Thiếu giá '+d.missing+'\n'+d.rows.slice(0,60).map(o=>'#'+o.no+' '+o.sym+' '+o.tf+' '+(o.side>0?'LONG':'SHORT')+' '+new Date(o.at).toLocaleTimeString()+'\nKhớp '+fmt(o.entry)+' · '+plan(o)+'\n'+(o.end||'Mở '+o.left+'/3')+' · '+(o.end?'Giá cuối ':'Giá ')+fmt(o.exit&&o.end?o.exit:o.mark)+' · PnL '+(o.pnl+(o.end?0:o.left/3*100*o.side*(o.mark/o.entry-1))).toFixed(3)+' USDT').join('\n\n');
  const pre=ledger.querySelector('pre');if(pre.textContent!==text)pre.textContent=text;
 }
 function notify06(now){
  if(!running()||!state.tg||tgBusy||!relayOK()||now<tgAfter)return;
  for(const x of state.log)if(x.notify==='wait'&&now-x.at>=60000){x.notify='expired';tgMsg='quá hạn '+x.sym}
  const x=state.log.find(y=>activeKeys.has(y.k)&&y.notify==='wait'&&now-y.at<60000&&(now-y.at>=10000||y.mtf.every(v=>v!==null)));
  if(!x)return;
  tgBusy=true;tgAfter=now+5000;x.notify='sending';save();
  const msg='BOT 06B · '+x.k+' '+(x.side>0?'LONG':'SHORT')+' · '+x.score+'/100\nEntry '+fmt(x.p)+' · '+plan(x)+'\n'+explain(x)+'\nLIVE · mô phỏng';
  const run=state.run;
  Promise.resolve().then(()=>{
   if(!running()||run!==state.run||!state.tg||!relayOK())return false;
   return Promise.resolve(relay('boll06b:'+x.sym+':'+x.k.split(' ')[1]+':'+x.at,msg)).then(()=>true);
  }).then(ok=>{if(!ok){delete x.notify;return}x.notify='ok';tgMsg='đã gửi '+x.sym}).catch(()=>{x.notify='error';tgMsg='lỗi gửi '+x.sym}).finally(()=>{tgBusy=false;if(run===state.run&&running()){save();render()}});
 }
 const open=x=>x.result===undefined,fmt=x=>Number(x.toPrecision(8));
 let status='',timer,last='';
 function render(){
  const liveOrders=state.log.filter(open),done=state.log.filter(x=>Number.isFinite(x.result));
  toggle.setAttribute('aria-pressed',String(state.on));
  toggle.textContent=state.on?'■ TẮT 06B':'▶ BẬT 06B';
  el('span').textContent=state.on?'· BẬT · '+liveOrders.length+' mở':'· TẮT';
  el('.status06b').textContent=(state.on?status:'Đã tắt')+warning;
  const stats=[...new Set(done.map(x=>x.k.split(' ')[1]))].map(tf=>{
   const a=done.filter(x=>x.k.endsWith(' '+tf)),w=a.filter(x=>x.result>0).length;
   return tf+' · thắng '+w+'/'+a.length+' ('+(100*w/a.length).toFixed(1)+'%) · TB '+(a.reduce((s,x)=>s+x.result,0)/a.length).toFixed(3)+'%';
  });
  el('.stats06b').textContent='Kết quả 60 phút · '+done.length+' đóng · '+state.log.filter(x=>x.result===null).length+' thiếu giá\n'+stats.join('\n');
  const list=el('section');list.replaceChildren();
  for(const x of [...liveOrders,...state.log.filter(x=>!open(x))].slice(0,40)){
   const line=document.createElement('article');
   line.textContent=x.k+' · '+(x.side===1?'LONG':'SHORT')+' · '+x.score+'/100 · '+new Date(x.at).toLocaleString('vi-VN')+'\nEntry '+fmt(x.p)+' · '+(open(x)?'Đang mở':x.result===null?'Thiếu giá':'Thoát '+fmt(x.exit)+' · '+x.result.toFixed(3)+'%')+'\n'+plan(x)+'\nBBW '+x.w.toFixed(2)+'% · Vol ×'+x.v.toFixed(2)+' · RSI '+x.r.toFixed(1)+' · MACD '+(x.side>0?'↑':'↓')+' · Δ '+(x.delta===null?'—':fmt(x.delta))+'\n'+explain(x)+(x.notify?' · TG '+x.notify:'');
   list.append(line);
  }
  showPaper();health();
 }
 function reconcile(){
  if(state.on&&!running()){deactivate();schedule()}
 }
 window.addEventListener('storage',e=>{if(e.key===runKey||e.key===null)reconcile()});
 window.addEventListener('pageshow',reconcile);
 document.addEventListener('visibilitychange',reconcile);
 function tick(){
  reconcile();if(!running())return;
  const now=Date.now(),busy=new Set();
  syncTrade();
  const changed=desk()?.mark(sym=>{
   const a=prices.get(sym),b=quote(sym);
   return b?.p>0&&(!a||b.at>a.at)?b:a;
  },now);
  let dirty=!!changed,count=0;
  for(const x of state.log.filter(open)){
   if(x.orderId)x.paper=desk()?.get(x.orderId)||x.paper;
   const due=x.at+3600000;
   if(now>due+60000){x.result=null;if(x.paper&&!x.paper.end)x.paper.end='Thiếu dữ liệu';dirty=true;continue}
   const p=[prices.get(x.sym),quote(x.sym)].find(q=>q&&q.at<=now&&now-q.at<=5000&&+q.p>0&&(now<due||q.at>=due));
   if(p){
    if(!x.orderId&&settle(x,+p.p,now))dirty=true;
    if(now>=due){x.exit=+p.p;x.result=x.side*(x.exit/x.p-1)*100;dirty=true;continue}
   }
   if(!tradeOn())busy.add(x.k);
   else{
    const span=ms(x.k.split(' ')[1]);
    busy.add(x.k+'|'+(x.candle||Math.floor(x.at/span)*span)+'|'+x.side);
   }
  }
  ready=0;
  for(const k of activeKeys){
   const a=bars.get(k),s=live.get(k),[sym,tf]=k.split(' '),span=ms(tf);
   if(!a||now-a.at(-1)[6]>span+5000){enqueue(k);continue}
   ready++;
   if(!s||s.closed||!(Math.abs(now-s.at)<=5000))continue;
   const b=s.bar;
   if(!(+a.at(-1)[6]+1===+b[0]&&+b[0]<=now&&now<=+b[6]&&+b[6]-b[0]+1===span&&+b[4]>0))continue;
   count++;
   if(busy.has(k)||sent.get(k)===s.at)continue;
   sent.set(k,s.at);
   const hit=assess(a,b,state.cfg);
   if(hit&&running()&&!busy.has(k+'|'+b[0]+'|'+hit.side)&&state.lanes[hit.side>0?0:1].includes(tf)){
    const x={...hit,k,sym,at:now};
    x.candle=+b[0];levels(x,a);
    if(state.trade&&!tradeOn())x.reason='Ví độc lập đang tắt';
    if(tradeOn()){
     const id=[sym,tf,x.candle,x.side].join('|');
     const ack=window.autoTradeR1?.feed06B?.({id,sym,tf,side:x.side,entry:x.p,sl:x.sl,tp:x.tp,at:now,stamp:s.at});
     if(ack?.order){x.orderId=id;x.paper=ack.order}
     else x.reason='Chưa khớp · '+(ack?.reason||'BOT TRADE chưa sẵn sàng');
    }
    contextualize(x);
    if(state.tg&&relayOK())x.notify='wait';
    state.log.unshift(x);dirty=true;
   }
  }
  notify06(now);
  status=universe+' mã · Lịch sử '+ready+'/'+total+' · LIVE '+count+' cặp mã/khung'+(blocked>now?' · Tạm nghỉ API':'');
  if(dirty){state.log=state.log.filter((x,i)=>i<500||open(x));save();render()}
  if(status!==last){last=status;el('.status06b').textContent=status+warning}
  health();if(!dirty&&ledger.open)showPaper();else tradePanel();
 }
 function schedule(){
  clearInterval(timer);last='';
  if(!running()){deactivate();stopScan()}
  syncTrade();render();
  if(state.on){
   startScan();
   timer=setInterval(()=>{try{tick()}catch(e){el('.status06b').textContent='Lỗi 06B · '+e.message}},2000);
  }
 }
 setInterval(()=>{if(desk()&&!ledger.isConnected){syncTrade();showPaper()}},3000);
 schedule();
}

// Mounted inside the BOT TRADE closure. Separate paper exposure from the shared leveraged wallet.
function paperDesk06(){
 const storage='viet.trade.06b.fills.v1';
 let book={seq:0,orders:[],closed:0,wins:0,missing:0,net:0},online=false,error='',lastSave=0;
 try{const a=JSON.parse(localStorage.getItem(storage));if(a&&Array.isArray(a.orders))book=a}catch{error='Không đọc được sổ 06B'}
 const orders=new Map(book.orders.map(o=>[o.id,o]));
 function persist(){
  try{
   const kept=[];let closed=0;
   for(const o of book.orders)if(!o.end||closed++<500)kept.push(o);else orders.delete(o.id);
   book.orders=kept;localStorage.setItem(storage,JSON.stringify(book));lastSave=Date.now();error='';
  }catch{error='Lỗi lưu PAPER 06B'}
 }
 function feed(x){
  if(!online||error)return {reason:error||'Đang tắt'};
  const {id,sym,tf,side,entry,sl,tp,at,stamp}=x,now=Date.now();
  if(orders.has(id))return {reason:'Trùng nến'};
  if(!Number.isFinite(stamp)||!Number.isFinite(at)||now-stamp>5000||stamp>now+1500||Math.abs(now-at)>5000)return {reason:'Giá cũ'};
  if(![1,-1].includes(side)||!Array.isArray(tp)||tp.length!==3||![sl,entry,...tp].every(n=>Number.isFinite(n)&&n>0)||side*(entry-sl)<=0||tp.some((p,i)=>side*(p-(i?tp[i-1]:entry))<=0))return {reason:'Lỗi TP/SL'};
  const o={source:'bot06b',id,no:++book.seq,sym,tf,side,entry,sl,tp:tp.slice(),at,stamp,last:at,left:3,pnl:-.05,mark:entry};
  orders.set(id,o);book.orders.unshift(o);persist();
  return {order:o};
 }
 function mark(getQuote,now){
  let changed=false;
  for(const o of book.orders){
   if(o.end)continue;
   const q=getQuote(o.sym);
   if(now-o.last>60000){o.end='Thiếu giá';book.missing++;o.exitTime=now;changed=true;continue}
   if(!(q?.p>0&&Number.isFinite(q.p)&&q.at>o.stamp&&q.at<=now+1500&&now-q.at<=5000))continue;
   o.last=now;o.stamp=q.at;o.mark=q.p;
   function close(n,p,reason){
    o.pnl+=n/3*(100*o.side*(p/o.entry-1)-.05*p/o.entry);o.left-=n;o.exit=p;changed=true;
    if(!o.left){o.end=reason;o.exitTime=now;book.closed++;book.net+=o.pnl;if(o.pnl>0)book.wins++;else if(!o.pnl)book.flat=(book.flat||0)+1}
   }
   if(o.side*(q.p-o.sl)<=0)close(o.left,q.p,'SL');
   else while(o.left&&o.side*(q.p-o.tp[3-o.left])>=0)close(1,o.tp[3-o.left],'TP3');
   if(o.left&&q.at>=o.at+3600000)close(o.left,q.p,'60 phút');
  }
  if(changed||now-lastSave>=15000&&book.orders.some(o=>!o.end))persist();
  return changed;
 }
 function summary(){
  const open=book.orders.filter(o=>!o.end);
  return {online,error,open,total:book.seq,closed:book.closed,wins:book.wins,flat:book.flat||0,net:book.net,missing:book.missing,rows:book.orders};
 }
 return {feed,mark,summary,get:id=>orders.get(id),enable:()=>{online=false},badge:()=>online?' · 06B ON '+book.orders.filter(o=>!o.end).length:''};
}

function installFleetR182(html){
 const add=(anchor,code)=>{
  if(html.split(anchor).length!==2)throw Error('Fleet anchor '+anchor.slice(0,60));
  html=html.replace(anchor,()=>code+anchor);
 };
 const api='window.autoTradeR1?.fleet';
 const safe=body=>'try{'+body+'}catch(err){console.warn("PAPER R182",err)}';
 add(' window.autoTradeR1={desk06,feed06B:', ' const fleetR182=('+paperFleetR182.toString()+')(desk06);\n');
 html=html.replace(' window.autoTradeR1={desk06,feed06B:', ' window.autoTradeR1={fleet:fleetR182,desk06,feed06B:');
 add('try{if(ok)window.vietDecisionR141?.batch("BOT01"',safe("if(ok)for(const e of activeEntriesR120)"+api+"?.take('01',st.sym,e,live.price,live.at)"));
 add('try{window.autoTradeR1?.feed("bot07"',safe("if(active&&st.priceLive?.sym===sym)for(const {e} of candidates07)"+api+"?.take('07',sym,e,st.priceLive.price,st.priceLive.at)"));
 add('if(ready){confirmed07++;',safe("if(ready&&active&&st.priceLive?.sym===sym)"+api+"?.take('07',sym,e,st.priceLive.price,st.priceLive.at)"));
 add("try{if(typeof window!=='undefined')window.vietDecisionR141?.ingest('BOT09'",safe("if(typeof window!=='undefined')"+api+"?.take('09',r.sym,{tf,side:dir},r.price,r.quoteAt,[event,level,Math.floor(now/ms)].join('|'))"));
 add('const r=engine.snapshot10(sym,tf,plans,live,now);',safe("for(const e of plans)if(e&&e.tf===tf&&!e.provisional)"+api+"?.take('10',sym,e,live.price,live.at,[e.method,e.pivot??e.entry,e.previousPivot].join('|'))"));
 add("notify(s,o,'OPEN',fill,now);",safe("if(typeof window!=='undefined')"+api+"?.take('08',o.sym,o,fill,now,o.id+'|'+o.created)"));
 add('window.vietAuxResultsR173=Object.freeze(', 'setInterval('+scanPaperSourcesR182.toString()+',1500);\n');
 html=html.replaceAll('+desk06.badge()', '+fleetR182.badge()+desk06.badge()');
 return html;
}
function scanPaperSourcesR182(){
 const fleet=window.autoTradeR1?.fleet;if(!fleet?.enabled()||!active)return;
 const now=Date.now(),map={macd:'02',ema:'03',smartmacd:'04',smartema:'05',boll:'06'};
 const allowed=(id,z)=>map[id]&&route274(id,z.sym,z.tf)&&dirTFAllowedR44(id,z.side,z.tf);
 for(const z of crossHits248.values()){
  if(!z.valid252||crossRetired248.has(crossIdentity248(z))||now-(z.detectedAt||z.lockedAt||0)>=Math.min(1800000,2*span239(z.tf)))continue;
  const q=freshQuoteR178(now,triQuoteR176(z.sym,now,quotes.get(z.sym)),z.bollQuote266);
  if(!q||z.early177&&z.side*(q.p-z.wick)<=0)continue;
  for(const id of z.owners251||[])if(allowed(id,z)){
   if(id==='macd'||id==='ema'){
    const ai=z.wideAI;
    if(!ai||ai.kind!==id.toUpperCase()||ai.side!==z.side||ai.pivot!==z.pivot||!(ai.coverage>=65&&ai.score>=(window.vietThresholdR173?.(id)??65)))continue;
   }
   if(id==='smartmacd'){
    if(z.early177?.phase!=='crossed')continue;
    try{if(!macdDispatchR182(z,reviewR181(z,now),now))continue}catch(err){coreFaultR179('BOT 04 MACD',err);continue}
   }
   if(id==='smartema'){
    if(z.early177?.phase!=='crossed')continue;
    try{if(!emaDispatchR182(z,reviewR181(z,now),now))continue}catch(err){coreFaultR179('BOT 05 EMA',err);continue}
   }
   fleet.take(map[id],z.sym,{side:z.side,tf:z.tf,sl:z.sl??z.wick,targets:z.targets239},q.p,q.at,z.pivot??z.detectedAt);
  }
 }

}

// Benchmark accounts never send exchange orders or change the original 07/10 wallet.
function paperFleetR182(desk){
 const ids=['01','02','03','04','05','06','06B','07','08','09','10'],key='viet.fleet.paper.v1',wallets={},quotes=new Map(),streams=new Map(),seen=new Map();
 const names=['Chính','MACD','EMA','MACD giao cắt','EMA giao cắt','BOLL','Squeeze','Kịch bản','Đối chiếu khớp TRADE','TradFi','Phân kỳ'];
 // Pause all private paper entries, even when a previous browser session saved ON.
 const enabled=false;
 let capital=10000,dirty=false,warning='',lastStore=0,host,summary,table,select,history,button,amount,info;
 let saved={};try{saved=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{warning='Không đọc được dữ liệu cũ'}
 // Restore balances and positions only. Existing positions still settle in step().
 if(Number.isFinite(saved.capital)&&saved.capital>=10000)capital=saved.capital;
 for(const id of ids){
  const w=wallets[id]={added:0,n:0,w:0,l:0,flat:0,net:0,missing:0,orders:[],...saved.wallets?.[id]};
  for(const x of w.orders)seen.set(x.id,x.at);
 }
 function save(now){
  try{localStorage.setItem(key,JSON.stringify({enabled,capital,wallets}));lastStore=now;dirty=false;warning=''}
  catch{warning='Lỗi lưu sổ mô phỏng · kiểm tra dung lượng máy'}
 }
 function fund(w,open){
  const gap=open*100-capital-w.added-w.net;
  if(gap>0){w.added+=Math.ceil(gap/10000)*10000;dirty=true}
 }
 function take(id,sym,e,p,stamp,token){
  try{
   const now=Date.now(),w=wallets[id],side=e?.side,tf=e?.tf;
   if(!enabled||!w||id==='06B'||!sym||!tf||![1,-1].includes(side)||!Number.isFinite(p)||p<=0||!Number.isFinite(stamp)||stamp>now+1500||now-stamp>15000)return false;
   const identity=[id,sym,tf,side,token??e.lifeR18??e.pivot??e.id??e.entry??Math.floor(now/60000)].join('|');
   if(seen.has(identity))return false;
   // Incoming snapshots may repeat while the same setup remains active.
   if(w.orders.some(o=>o.id===identity))return false;
   const sl=Number.isFinite(e.sl)&&e.sl>0&&side*(p-e.sl)>0?e.sl:null;
   const targets=[...new Set((Array.isArray(e.targets)?e.targets:[e.tp1,e.tp2,e.tp3]).map(t=>t?.p??t).filter(t=>Number.isFinite(t)&&t>0&&side*(t-p)>0))].sort((a,b)=>side*(a-b)).slice(0,3);
   const o={id:identity,no:++w.n,sym,tf,side,at:now,entry:p,sl,targets,stamp,last:now,mark:p,pnl:-.05,left:1,next:0};
   seen.set(identity,now);w.orders.unshift(o);fund(w,w.orders.filter(v=>!v.end).length);dirty=true;
   record(sym,p,stamp);return true;
  }catch{return false}
 }
 function record(sym,p,at){
  if(Number.isFinite(at)&&p>0&&Number.isFinite(p)&&at>(quotes.get(sym)?.at||0))quotes.set(sym,{p,at});
 }
 function settle(w,o,now){
  if(o.end)return;
  if(now-o.last>60000){o.end='Thiếu giá';o.closed=now;w.missing++;dirty=true;return}
  const q=quotes.get(o.sym);
  if(!q||q.at<=o.stamp||q.at>now+1500||now-q.at>10000)return;
  o.last=now;o.mark=q.p;o.stamp=q.at;
  function exit(n,price,why){
   o.pnl+=n*(o.side*100*(price/o.entry-1)-.05*price/o.entry);o.left-=n;o.lastExit=price;dirty=true;
   if(o.left<1e-8){
    o.left=0;o.end=why;o.closed=now;w.net+=o.pnl;
    if(o.pnl>0)w.w++;else if(o.pnl<0)w.l++;else w.flat++;
   }
  }
  if(o.sl&&o.side*(q.p-o.sl)<=0)exit(o.left,q.p,'SL');
  while(o.left&&o.next<o.targets.length&&o.side*(q.p-o.targets[o.next])>=0){
   const t=o.targets[o.next++];exit(o.next===o.targets.length?o.left:1/o.targets.length,t,'TP'+o.next);
  }
  if(o.left&&q.at>=o.at+3600000)exit(o.left,q.p,'60 phút');
 }
 function sync(markets,now){
  for(const [k,v] of streams){
   if(!v.syms.some(s=>markets.has(s))||now-v.last>45000){streams.delete(k);v.ws.close()}
   else for(const s of v.syms)markets.delete(s);
  }
  const symbols=[...markets];
  for(let i=0;i<symbols.length;i+=80){
   const syms=symbols.slice(i,i+80),k=syms.join('/');
   try{
    const ws=new WebSocket('wss://fstream.binance.com/market/stream?streams='+syms.map(s=>encodeURIComponent(s.toLowerCase())+'@kline_1m').join('/'));
    const v={ws,syms,last:now};streams.set(k,v);
    ws.onmessage=event=>{try{const d=JSON.parse(event.data).data;v.last=Date.now();record(d.k.s,+d.k.c,+d.E)}catch{}};
    ws.onclose=()=>{if(streams.get(k)===v)streams.delete(k)};
   }catch{}
  }
 }
 const money=n=>n.toLocaleString('en-US',{maximumFractionDigits:2,minimumFractionDigits:2});
 function report(id){
  const w=wallets[id],b=id==='06B'?desk.summary():null;
  if(b&&w.n!==b.total)dirty=true;
  if(b)Object.assign(w,{n:b.total,w:b.wins,l:b.closed-b.wins-(b.flat||0),flat:b.flat||0,net:b.net,missing:b.missing});
  const list=b?b.rows:w.orders,open=list.filter(x=>!x.end),committed=open.length*100;
  fund(w,open.length);
  const free=capital+w.added+w.net-committed;
  const floating=open.reduce((s,x)=>s+x.pnl+100*x.side*(x.mark/x.entry-1)*x.left/(b?3:1),0);
  return {list,open:open.length,free,floating,committed,equity:free+committed+floating,closed:w.w+w.l+w.flat,...w};
 }
 let bar,statusLabel;
 function mount(){
  const panel=document.getElementById('autoTradePanelR182');if(!panel)return;
  if(!bar){
   bar=document.createElement('div');bar.id='fleetPower182';
   bar.innerHTML='<strong></strong><button type="button" aria-controls="paperFleet182"></button><small>BOT 01–10 và 06B · Tắt chỉ dừng nhận lệnh mới. Ví gốc 07/10 có nút riêng.</small>';
   statusLabel=bar.querySelector('strong');button=bar.querySelector('button');
   button.disabled=true;
  }
  if(bar.parentNode!==panel.parentNode||panel.previousElementSibling!==bar)panel.before(bar);

  if(host){if(panel.firstElementChild!==host)panel.prepend(host);return}
  host=document.createElement('details');host.open=true;host.id='paperFleet182';
  host.innerHTML=`<style>
  #autoTradeR1 #fleetPower182{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(118px,42%);align-items:center;gap:6px;padding:9px;margin:8px 0;border-radius:9px;border:1px solid #459c94;background:#10272f;color:#88efd1;font:700 13px system-ui}
  #autoTradeR1 #fleetPower182 small{grid-column:1/-1;font:12px/1.4 system-ui;color:#c1d5e1}
  #autoTradeR1 #fleetPower182 button{display:block!important;width:100%!important;min-height:46px!important;white-space:normal!important;font:800 13px system-ui!important;border-radius:7px!important;background:#126548!important;border:1px solid #59ce9e!important;color:white!important}
  #autoTradeR1 #fleetPower182 button[aria-pressed=true]{background:#7c303c!important;border-color:#ed8391!important}
  #paperFleet182{background:#11222c;color:#e6f3ff;padding:9px;border:1px solid #4ea893;border-radius:9px;margin:8px 0;min-width:0}
  #paperFleet182 summary{font-weight:800;color:#83ebc8;cursor:pointer}
  #paperFleet182 table{width:100%;font-size:12px;border-collapse:collapse;white-space:nowrap}
  #paperFleet182 td,#paperFleet182 th{padding:7px 5px;text-align:right;border-bottom:1px solid #365063}
  #paperFleet182 td:first-child,#paperFleet182 th:first-child{position:sticky;left:0;background:#15313c}
  #paperFleet182 pre{white-space:pre-wrap;font:12px/1.6 system-ui;max-height:320px;overflow:auto}
  #paperFleet182 button,#paperFleet182 input,#paperFleet182 select{max-width:100%;width:auto;min-height:36px;background:#204356;color:white;border-radius:6px;margin:4px 0}
  </style><summary></summary>
  <small>Ví kiểm nghiệm riêng · 100 USDT/lệnh ×1 · phí giả định 0,05% mỗi chiều. Khớp giá LIVE khi nhận, chia đều các TP còn hợp lệ, tối đa 60 phút. Không tính funding và trượt giá. Không đặt lệnh thật.</small>

  <label>Vốn gốc mỗi bot (USDT) <input type="number" min="10000" step="1000" style="width:115px"></label> <button type="button">Tăng vốn</button>
  <div style="overflow:auto"><table><thead><tr><th>BOT</th><th>Khớp</th><th>Mở</th><th>Thắng</th><th>Thua</th><th>% thắng</th><th>PnL đóng</th><th>PnL mở</th><th>Vốn rảnh</th><th>Cấp thêm</th><th>Tài sản</th><th>Thiếu giá</th></tr></thead><tbody></tbody></table></div>
  <small>Thiếu vốn tự cấp 10.000 USDT/lần. Mỗi ví độc lập. 08 đối chiếu lần khớp của TRADE gốc. 06B cần bật thêm công tắc PAPER tại BOT 06B. Bật các bot nguồn và giữ trang chạy. Vuốt ngang bảng để xem vốn. Ví gốc 07/10 có công tắc riêng bên dưới.</small>
  <div><select aria-label="Nhật ký theo bot"></select></div><div data-info></div><pre></pre>`;
  panel.prepend(host);const find=q=>host.querySelector(q);
  summary=find('summary');amount=find('input');amount.value=capital;
  select=find('select');table=find('tbody');history=find('pre');info=find('[data-info]');
  ids.forEach((id,i)=>{const opt=document.createElement('option');opt.value=id;opt.textContent='BOT '+id+' · '+names[i];select.append(opt)});
  host.ontoggle=paint;
  find('button').onclick=()=>{
   const n=Number(amount.value);
   if(!Number.isSafeInteger(n)||n<=capital||n>1e10){info.textContent='Nhập vốn lớn hơn '+capital+' USDT';return}
   capital=n;save(Date.now());paint();
  };
  select.onchange=paint;
 }
 function write(el,t){if(el.textContent!==t)el.textContent=t}
 function paint(){
  mount();if(!host)return;
  const r=ids.map(report);
  write(summary,'TRADE · VÍ RIÊNG '+(enabled?'ON':'OFF')+' · '+capital+' USDT/bot · '+r.reduce((n,w)=>n+w.open,0)+' mở');
  write(statusLabel,'VÍ ĐỘC LẬP · '+(enabled?'ĐANG BẬT':'ĐÃ TẮT')+(warning?' · '+warning:''));
  write(button,'ĐÃ DỪNG NHẬN LỆNH');
  button.setAttribute('aria-pressed',String(enabled));
  if(!host.open)return;
  r.forEach((w,i)=>{
   const tr=table.rows[i]||table.insertRow();
   [ids[i],w.n,w.open,w.w,w.l,w.closed?(100*w.w/w.closed).toFixed(1):'—',money(w.net),money(w.floating),money(w.free),money(w.added),money(w.equity),w.missing].forEach((v,j)=>{
    const td=tr.cells[j]||tr.insertCell();write(td,String(v));if(j===6||j===7)td.style.color=(j===6?w.net:w.floating)<0?'#ff9999':'#72efc5';
   });
  });
  const w=r[ids.indexOf(select.value)]||r[0];
  write(info,warning||'Đã đóng '+w.closed+' · Hòa '+w.flat+' · Đang dùng '+money(w.committed)+' USDT');
  write(history,w.list.slice(0,60).map(x=>'#'+x.no+' '+x.sym+' '+x.tf+' '+(x.side===1?'LONG':'SHORT')+' · '+new Date(x.at).toLocaleString('vi-VN')+'\nKhớp '+x.entry+' · SL '+(x.sl||'—')+' · TP '+((x.targets||x.tp).join(' / ')||'—')+'\n'+(x.end||'Mở')+' · '+(x.end==='Thiếu giá'?'Bỏ mẫu':money(x.pnl+(x.end?0:x.side*100*(x.mark/x.entry-1)*x.left/(x.tp?3:1)))+' USDT')).join('\n\n')||'Chưa có lệnh');
 }
 function step(){
  const now=Date.now(),markets=new Set();
  for(const id of ids){
   if(id==='06B')continue;
   const w=wallets[id];let n=0;
   w.orders=w.orders.filter(o=>{
    settle(w,o,now);if(!o.end){markets.add(o.sym);return true}
    return ++n<=300;
   });
  }
  report('06B');
  if(now-lastSocket>=5000){sync(markets,now);lastSocket=now}
  if(now-lastPrune>60000){for(const [sym,q] of quotes)if(now-q.at>60000)quotes.delete(sym);for(const [id,t] of seen)if(now-t>86400000)seen.delete(id);lastPrune=now}
  if(dirty||markets.size&&now-lastStore>=15000)save(now);
  if(!document.hidden&&now-lastPaint>=2000){paint();lastPaint=now}
 }
 let lastSocket=0,lastPaint=0,lastPrune=0;
 setInterval(step,1000);
 return {take,record,report,enabled:()=>enabled,badge:()=>enabled?' · VÍ ON':' · VÍ OFF'};
}
