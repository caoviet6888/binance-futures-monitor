import {brainEngine} from './super-brain-r138.mjs';
import {outcomeEngineR145} from './outcome-r145.mjs';
export function waveAnalyzeR164(raw,tf,now,higher,foot,owners){
 const span=Number(tf.slice(0,-1))*({m:60000,h:3600000,d:86400000}[tf.slice(-1)]||0);
 if(!span||!Array.isArray(raw))return [];
 const a=raw.filter(r=>Array.isArray(r)&&r.length>=7&&[0,1,2,3,4,6].every(i=>r[i]!=null&&r[i]!==''&&Number.isFinite(+r[i]))&&+r[3]>0&&+r[2]>=Math.max(+r[1],+r[4])&&+r[3]<=Math.min(+r[1],+r[4])&&+r[6]===+r[0]+span-1&&+r[6]<now).slice(-120);
 if(a.length<80||now-+a.at(-1)[6]>span*2||a.some((r,i)=>i&&+r[0]-+a[i-1][0]!==span))return [];
 const n=a.length-1,p=a.map(r=>+r[4]),ema=(v,k)=>{let x=v[0];return v.map(y=>(x+=(y-x)*2/(k+1)))},f=ema(p,12),s=ema(p,26),dif=f.map((v,i)=>v-s[i]),dea=ema(dif,9),e9=ema(p,9),e20=ema(p,20);
 const atr=a.slice(-14).reduce((sum,r,i)=>sum+Math.max(+r[2]-+r[3],Math.abs(+r[2]-p[n-14+i]),Math.abs(+r[3]-p[n-14+i])),0)/14;
 if(!(atr>0))return [];
 const clamp=v=>Math.max(0,Math.min(100,v)),out=[];
 for(const side of [1,-1]){
  const extreme=i=>side===1?+a[i][3]:+a[i][2];
  let j=n-1;for(let i=n-11;i<n;i++)if(side*(extreme(i)-extreme(j))<=0)j=i;
  if(n-j>8||side*(p[n]-extreme(j))<=0||side*(p[n]-extreme(j))>2.2*atr||side*(extreme(n)-extreme(j))<0)continue;
  let old=n-39;for(let i=n-38;i<n-11;i++)if(side*(extreme(i)-extreme(old))<0)old=i;
  const sweep=side*(extreme(j)-extreme(old))<0&&side*(p[n]-extreme(old))>0,div=side*(extreme(j)-extreme(old))<0&&side*(dif[j]-dif[old])>0;
  const recent=a.slice(Math.max(j+1,n-4),n),barrier=recent.length?(side===1?Math.max(...recent.map(r=>+r[2])):Math.min(...recent.map(r=>+r[3]))):null;
  const reclaim=barrier!==null&&side*(p[n]-barrier)>0,candle=side*(p[n]-p[n-1])>0&&side*(p[n]-+a[n][1])>0,active=[];
  for(const [kind,fast,slow] of [['MACD',dif,dea],['EMA',e9,e20]]){
   if(!owners.includes(kind))continue;
   const h=fast.map((v,i)=>side*(v-slow[i])),turn=side*(fast[n]-fast[n-1])>0;
   const crossed=h[n]>0&&h[n-1]<=0,confirmed=h[n]>0&&h[n-1]>0&&h.slice(n-4,n-1).some(v=>v<=0);
   const depth=Math.max(0,...h.slice(n-12,n).map(v=>-v));
   const contracting=h[n]<0&&h[n]>h[n-1]&&h[n-1]>h[n-2]&&depth>atr*(kind==='MACD'?.04:.12)&&1+h[n]/depth>=.15;
   if(turn&&(contracting||crossed||confirmed))active.push({kind,stage:confirmed?4:crossed?3:candle?2:1});
  }
  if(!active.length)continue;
  const stage=Math.max(...active.map(x=>x.stage));let points=0,coverage=0;const parts=[];
  const add=(name,w,v)=>{if(Number.isFinite(v)){coverage+=w;points+=w*clamp(v)/100;parts.push(name+' '+Math.round(v));}else parts.push(name+' N/A')};
  add('Cấu trúc',25,clamp(30+(candle?25:0)+(reclaim?25:0)+(side*(p[n]-extreme(j))<=atr?20:0)));
  add('Động lượng',20,stage>=3?90:stage===2?78:55);
  add('Phân kỳ MACD',15,div?100:50);
  const vv=a.slice(-20),known=vv.every(r=>r[7]!=null&&r[10]!=null&&Number.isFinite(+r[7])&&+r[7]>0&&Number.isFinite(+r[10])&&+r[10]>=0&&+r[10]<=+r[7]),vol=known?vv.reduce((u,r)=>u+ +r[7],0):0,delta=known?vv.reduce((u,r)=>u+2*+r[10]- +r[7],0)/vol:null;
  add('Volume/CVD nến',15,known?clamp(50+side*delta*200):null);add('Quét thanh khoản',10,sweep?100:50);
  add('Đa khung',10,Number.isFinite(higher)?side===1?higher:100-higher:null);
  add('Footprint',5,foot?.complete&&Number.isFinite(foot.delta)&&Number.isFinite(foot.last)&&foot.last<=now&&now-foot.last<=5000?clamp(50+side*foot.delta/2):null);
  const targets=[];for(let i=2;i<n-2;i++){const level=side===1?+a[i][2]:+a[i][3];if([i-2,i-1,i+1,i+2].every(k=>side*(level- +(side===1?a[k][2]:a[k][3]))>=0)&&side*(level-p[n])>0)targets.push(level);}
  targets.sort((u,v)=>side*(u-v));
  const levels=[];for(const v of targets)if(!levels.some(x=>Math.abs(v-x)<atr*.15)&&levels.length<3)levels.push(v);
  out.push({side,stage,owners:active.map(x=>x.kind),ownerStages:active,score:Math.round(points/coverage*100),coverage,parts,anchor:+a[j][0],wick:extreme(j),atr,bar:+a[n][0],span,targets:levels,regime:Math.abs(p[n]-p[n-20])>2*atr?(p[n]>p[n-20]?'TREND_UP':'TREND_DOWN'):'RANGE'});
 }
 return out;
}

export function wavePlanR164(c,q,now){
 if(!c||!q||!Number.isFinite(q.p)||!Number.isFinite(q.at)||q.at>now+1000||now-q.at>5000||q.p<=0)return null;
 const entry=q.p,sl=c.wick,risk=c.side*(entry-sl);if(!(sl>0&&risk>0&&risk<=2*c.atr))return null;
 const targets=c.targets.filter(v=>c.side*(v-entry)>0);if(!targets.length)return null;
 const rr=(c.side*(targets[0]-entry)-entry*.0014)/(risk+entry*.0014);
 return rr>=1.5?{entry,sl,targets,rr}:null;
}

export function waveStepR164(old,c,q,now){
 const fresh=q&&Number.isFinite(q.p)&&Number.isFinite(q.at)&&now-q.at<=5000&&q.at<=now+1000&&q.p>0;
 if(old&&old.state==='ACTIVE'){
  if(now>=old.expires||fresh&&(old.side*(q.p-old.wick)<=0||old.plan&&old.side*(q.p-old.plan.targets[0])>=0))return {...old,state:'ENDED',ended:now};
  if(c&&c.side===old.side&&Math.abs(c.anchor-old.anchor)<=3*c.span&&Math.abs(c.wick-old.wick)<=.35*old.atr){
   return {...old,stage:Math.max(old.stage,c.stage),owners:[...new Set([...old.owners,...c.owners])],score:c.score,coverage:c.coverage,parts:c.parts,bar:c.bar,seen:now,plan:old.plan||wavePlanR164({...c,wick:old.wick},q,now)};
  }
  return old;
 }
 if(!c||!fresh||old&&c.anchor<=old.anchor)return old||null;
 return {...c,id:String(c.anchor),seen:now,created:now,expires:now+8*c.span,state:'ACTIVE',plan:wavePlanR164(c,q,now)};
}

export function waveAlertR164(w,q,now,threshold=65){
 if(!w||w.state!=='ACTIVE'||!w.plan||w.score<threshold||w.coverage<65||w.stage<2||now-w.seen>15000||now>=w.expires||!q||!Number.isFinite(q.at)||!Number.isFinite(q.p)||q.at>now+1000||now-q.at>5000)return false;
 return Math.abs(q.p-w.plan.entry)<=.65*w.atr&&w.side*(q.p-w.plan.sl)>0&&w.side*(w.plan.targets[0]-q.p)>0;
}

export function waveSelfTestR164(){
 const now=1800000000000,c={side:1,stage:2,owners:['MACD'],score:78,coverage:80,anchor:now-60000,bar:now-60000,span:60000,wick:98,atr:2,targets:[105,108],parts:[]},q={p:100,at:now};
 let w=waveStepR164(null,c,q,now);
 if(!waveAlertR164(w,q,now)||w.plan.entry!==100)throw Error('R164 early wave');
 w=waveStepR164(w,{...c,stage:3,owners:['EMA'],wick:98.2},{p:101,at:now+1000},now+1000);
 if(w.owners.length!==2||w.stage!==3||w.plan.entry!==100||w.plan.sl!==98)throw Error('R164 merge/lock');
 if(waveAlertR164({...w,coverage:50},q,now)||waveAlertR164({...w,stage:1},q,now)||waveAlertR164(w,{p:104,at:now},now))throw Error('R164 filter');
 if(waveStepR164(w,c,{p:97,at:now+2000},now+2000).state!=='ENDED'||wavePlanR164({...c,side:-1,wick:102,targets:[95]},q,now)?.sl!==102)throw Error('R164 stop/short');
 if(waveAnalyzeR164([], '1m',now,null,null,['MACD']).length)throw Error('R164 empty');
 return true;
}

export function waveBrowserR164(makeBrain,makeStudy){
 const B=makeBrain(),waves=new Map(),memo=new Map(),brainMemo=new WeakMap(),key='vietWaveStudyR164.v1';let saved=[];try{saved=JSON.parse(localStorage.getItem(key)||'[]')}catch{}const E=makeStudy(saved);let panel=null;
 function scan(sym,tf,raw,q,now,owners,higher,foot,allowed){
  if(!owners.length)return;
  const k=sym+'|'+tf,last=raw?.at(-1),sig=[last?.[0],last?.[4],owners.join(','),Math.floor(now/5000)].join('|');let cache=memo.get(k);
  if(cache?.sig!==sig){cache={sig,rows:waveAnalyzeR164(raw,tf,now,higher,foot,owners)};memo.set(k,cache);if(memo.size>2000)memo.delete(memo.keys().next().value);E.bars(sym,tf,raw,now)}
  for(const side of [1,-1]){
   const lane=k+'|'+side,old=waves.get(lane),candidate=cache.rows.find(x=>x.side===side);let c=null;
   if(candidate){const ownerStages=(candidate.ownerStages||[]).filter(x=>allowed(x.kind,side));if(ownerStages.length)c={...candidate,ownerStages,owners:ownerStages.map(x=>x.kind),stage:Math.max(...ownerStages.map(x=>x.stage))};}
   const w=waveStepR164(old,c,q,now);if(!w)continue;w.sym=sym;w.tf=tf;w.lane=lane;waves.set(lane,w);
   if(waveAlertR164(w,q,now)&&!w.studyRegistered){const source=w.owners.includes('MACD')?'BOT02':'BOT03',p={source,sym,tf,side,entry:w.plan.entry,sl:w.plan.sl,targets:w.plan.targets,price:q.p,id:'WAVE:'+w.id};w.studyRegistered=E.register(p,p,{regime:w.regime},w.score,'AI',now);}
  }
  if(waves.size>2500)for(const [k,v] of waves){if(v.state==='ENDED'||now-v.seen>86400000)waves.delete(k);if(waves.size<=2000)break}
 }
 function higher(raw,tf,now){try{const old=brainMemo.get(raw);if(old&&now-old.at<10000)return old.score;const score=B.analyze(raw,tf,now)?.longScore??null;brainMemo.set(raw,{at:now,score});return score}catch{return null}}
 function rows(sym,tf){return [1,-1].map(s=>waves.get(sym+'|'+tf+'|'+s)).filter(Boolean)}
 function alertId(w,stage){return ['wave164',w.sym,w.tf,w.side,w.id,stage].join(':')}
 function valid(id,kind,q,now,owner){const [,sym,tf,side]=id.split(':'),w=waves.get(sym+'|'+tf+'|'+side);return !!w&&alertId(w,kind)===id&&(!owner||w.owners.includes(owner.toUpperCase()))&&waveAlertR164(w,q,now,window.vietThresholdR173?.(owner)??65)&&kind===(w.stage>=3?'confirmed':'early')}
 function reset(){waves.clear();memo.clear()}
 function paint(){
  const host=document.getElementById('vr256audit')||document.getElementById('vr249controls');if(!host)return;
  if(!panel||!panel.isConnected){panel=document.createElement('details');panel.id='vietWaveR164';panel.open=true;const h=document.createElement('summary');h.textContent='R164 · AI EARLY WAVE · MACD / EMA CROSS';const pre=document.createElement('pre');pre.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;font:12px/1.5 system-ui;max-height:360px;overflow:auto';panel.append(h,pre);host.after(panel)}
  if(!panel.open||document.hidden)return;const now=Date.now(),a=[...waves.values()].filter(w=>w.state==='ACTIVE'&&now<w.expires&&now-w.seen<=15000).sort((a,b)=>b.score-a.score),stat=E.stats(),lines=['Ứng viên LIVE: '+a.length+' · nghiên cứu OHLC '+stat.total+' mẫu (không phải AUTO TRADE)','GĐ 1 hội tụ; 2 chân sóng; 3 giao cắt nến đóng; 4 duy trì. AI ≥65, dữ liệu ≥65%, RR ròng ≥1.5 mới thông báo.'];
  for(const w of a.slice(0,30))lines.push(w.sym+' '+w.tf+' '+(w.side===1?'LONG':'SHORT')+' · '+w.owners.join('+')+' · GĐ '+w.stage+' · AI '+w.score+'/100 · dữ liệu '+w.coverage+'%\n'+(w.plan?'Entry '+w.plan.entry+' · SL '+w.plan.sl+' · TP '+w.plan.targets.join(' / ')+' · RR '+w.plan.rr.toFixed(2):'Chờ Entry/SL/TP hợp lệ')+'\n'+w.parts.join(' | '));
  const text=lines.join('\n');if(panel.lastElementChild.textContent!==text)panel.lastElementChild.textContent=text;
 }
 function save(){E.expire(Date.now());if(E.dirty())try{localStorage.setItem(key,JSON.stringify(E.serialize()));E.clean()}catch{}}
 window.vietWaveR164=Object.freeze({scan,higher,rows,valid,alertId,reset,list:()=>[...waves.values()],eligible:waveAlertR164});setInterval(()=>{save();paint()},3000);window.addEventListener('pagehide',save);
}

export function waveCrossR164(item,qv,now,mask){
 const api=window.vietWaveR164;if(!api||!item.selected252)return;
 const {sym,tf}=item.value,owners=['MACD','EMA'].filter(k=>mask.has(k.toLowerCase())&&botMask249.has(k.toLowerCase()));
 if(!owners.length)return;
 const hs=['15m','1h','4h','1d'].filter(t=>span239(t)>span239(tf)).map(t=>{const a=cache.get(sym+' '+t)?.closed252;return Array.isArray(a)&&a.length>80&&now- +a.at(-1)[6]<=2*span239(t)?api.higher(a,t,now):null}).filter(Number.isFinite);
 const fp=window.vietLiveFootprintR150?.snapshot(sym,now)?.['30s'];
 api.scan(sym,tf,item.closed252,qv,now,owners,hs.length?hs.reduce((a,b)=>a+b,0)/hs.length:null,fp,(k,s)=>dirTFAllowedR44(k.toLowerCase(),s,tf));
 for(const w of api.rows(sym,tf)){
  const owner=w.owners.find(k=>owners.includes(k)&&dirTFAllowedR44(k.toLowerCase(),w.side,tf)&&alertPrefs249.has(k.toLowerCase())&&api.eligible(w,qv,now,window.vietThresholdR173?.(k.toLowerCase())??65));if(!owner)continue;
  const phase=w.stage>=3?'confirmed':'early',type='cross-'+owner.toLowerCase()+'-wave-'+phase;
  const z={sym,tf,side:w.side,kind:owner,cross253:true,pivot:w.anchor,waveId164:api.alertId(w,phase)};
  offerAlert(z,type,'R164 · '+w.owners.join('+')+' · '+(w.side===1?'LONG':'SHORT')+' · '+(phase==='early'?'ỨNG VIÊN CHÂN SÓNG · CHƯA GIAO CẮT':'GIAO CẮT NẾN ĐÓNG · XÁC NHẬN CHỈ BÁO'),'AI '+w.score+'/100 · dữ liệu '+w.coverage+'%\nEntry tham chiếu '+fmt(w.plan.entry)+' · SL '+fmt(w.plan.sl)+'\n'+w.plan.targets.map((v,i)=>'TP'+(i+1)+': '+fmt(v)).join('\n')+'\nRR ròng 1:'+w.plan.rr.toFixed(2));
 }
}

export function applyWaveR164(html){
 waveSelfTestR164();
 const one=(a,b)=>{if(html.split(a).length!==2)throw Error('R164 anchor '+a.slice(0,90)+' count '+(html.split(a).length-1));html=html.replace(a,()=>b)};
 one('function evaluateLive252(key,item,id){',waveCrossR164.toString()+'\nfunction evaluateLive252(key,item,id){');
 one("const {sym,tf,atr,trend}=item.value,qv=quotes.get(sym),now=Date.now(),mask273=mask274(sym,tf);","const {sym,tf,atr,trend}=item.value,qv=quotes.get(sym),now=Date.now(),mask273=mask274(sym,tf);try{waveCrossR164(item,qv,now,mask273)}catch(e){}");
 one('function alertId(z,type){return','function alertId(z,type){if(z.waveId164)return z.waveId164;return');
 one("if(item.type.startsWith('cross-')){const kind=","if(item.type.includes('-wave-')){if(!window.vietWaveR164?.valid(id,item.type.endsWith('-confirmed')?'confirmed':'early',quote,now,botForType249(item.type)))return void pending.delete(id)}else if(item.type.startsWith('cross-')){const kind=");
 one('for(const z of crossHits248.values()){const type=crossAlertType249(z,botMask249,alertPrefs249);','for(const z of crossHits248.values()){if(window.vietWaveR164&&z.cross253&&!z.crossing262&&!z.boll266&&["MACD","EMA"].includes(z.kind))continue;const type=crossAlertType249(z,botMask249,alertPrefs249);');
 one('function halt(){active=false;flowGeneration285++;','function halt(){window.vietWaveR164?.reset();active=false;flowGeneration285++;');
 const script='(()=>{'+[waveAnalyzeR164,wavePlanR164,waveStepR164,waveAlertR164,waveBrowserR164].map(f=>f.toString()).join('\n')+'\nwaveBrowserR164('+brainEngine.toString()+','+outcomeEngineR145.toString()+');})();';new Function(script);
 return html+'<script id="vietWaveR164Script">'+script+'</script>';
}
