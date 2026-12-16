// R154 MAIN ONLY: frozen independent source copies.
import {mainAlertQualityR161,mainAlertCandidateR161,mainMessageR161,mainAlertSelfTestR161} from './main-alert-r161.mjs';
import {adaptivePriorityR158,adaptiveSelfTestR160} from './adaptive-r160.mjs';
import {lockedPlanR18,brainEngine,decisionEngine,frozenStructureR154} from './main-engine-copy-r154.mjs';

export function mainQualityR153(engine,sym,p,price,now,brain,flow){
 const a=engine.normalize('BOT01',sym,p,price,now);
 if(!a||!brain||!Number.isFinite(brain.at)||now-brain.at>120000||brain.at>now+1000)return {ok:false,status:'WAIT',why:'CHỜ AI · thiếu dữ liệu mới'};
 const r=engine.evaluate(a,brain,flow);
 const ok=['KEEP','ADJUST'].includes(r.status)&&r.score>=60&&r.coverage>=75&&r.originalRR>=1.5&&r.distance<=3&&r.stopAtr>=.35;
 return {ok,status:r.status,why:'AI '+r.status+' · '+(Number.isFinite(r.score)?r.score+'/100':'chưa đủ điểm')+' · '+(r.notes||[]).slice(0,3).join(' / '),score:r.score,coverage:r.coverage};
}
export function mainSelfTestR153(){
 const E=decisionEngine(),n=1800000000000,p={tf:'3m',side:1,entry:100,sl:98,tp1:106};
 const x={at:n,price:101,atr:2,longScore:80,mtf:75,mtfCount:2,regime:'TREND_UP'};
 if(!mainQualityR153(E,'BTCUSDT',p,101,n,x,null).ok)throw Error('R153 valid main candidate');
 for(const bad of [null,{...x,mtf:null},{...x,longScore:20},{...x,at:n-120001},{...x,regime:'VOLATILE'}])if(mainQualityR153(E,'BTCUSDT',p,101,n,bad,null).ok)throw Error('R153 fail closed');
 if(mainQualityR153(E,'BTCUSDT',p,107,n,x,null).ok)throw Error('R153 invalid price');
 const q={...p,side:-1,sl:102,tp1:94};if(!mainQualityR153(E,'BTCUSDT',q,99,n,{...x,price:99,longScore:20,mtf:25,regime:'TREND_DOWN'},null).ok)throw Error('R153 short');
 const S=new Function(frozenStructureR154+';return {band:mainCopyBandR116,plan:mainCopyPlanR116,step:mainCopyStepR119}')();
 const a={atr:2,lines10:[{side:1,v:100,t:n,slope:0,until:n+60000,touches:3,kind:'CHÍNH'},{side:-1,v:110,t:n,slope:0,until:n+60000,touches:3,kind:'CHÍNH'}],price:104,closedAt:n-1,span12:60000};
 const q0=S.band(a,104,n);if(!q0?.inside||!S.plan(q0,1,2,104,a).plan)throw Error('R154 copied structure');
 return true;
}

// AI-first opportunity ranking: no Entry/SL/TP dependency, no trade veto.
export function mainOpportunityR156(brain,flow,side,now){
 const unavailable={score:null,tier:1,label:'CHƯA ĐỦ DỮ LIỆU AI',coverage:0};
 if(![1,-1].includes(side)||!brain||!Number.isFinite(brain.at)||brain.at>now+1000||now-brain.at>120000||!Number.isFinite(brain.longScore))return unavailable;
 const clamp=x=>Math.max(0,Math.min(100,x)),direction=x=>side===1?clamp(x):100-clamp(x);
 let weight=50,total=50*direction(brain.longScore);
 if(Number.isFinite(brain.mtf)){weight+=25;total+=25*direction(brain.mtf);}
 if(Number.isFinite(flow?.ofi)&&flow.events>=3){weight+=15;total+=15*clamp(50+side*flow.ofi/2);}
 const fp=flow?.flow;
 if(fp?.complete&&Number.isFinite(fp.delta)&&Number.isFinite(fp.last)&&fp.last<=now&&now-fp.last<=5000){weight+=10;total+=10*clamp(50+side*fp.delta/2);}
 const score=Math.round(clamp(total/weight)),tier=score>=75?3:score>=55?2:0;
 return {score,tier,label:tier===3?'ƯU TIÊN CAO':tier===2?'THEO DÕI':'QUÉT ĐỊNH KỲ',coverage:weight};
}
export function mainConfirmR156(p,price,x){
 if(!p||!x||x.invalidated||![1,-1].includes(p.side)||![p.entry,p.sl,p.tp1,p.netRR,price].every(v=>Number.isFinite(v)&&v>0))return false;
 return p.netRR>=1.5&&p.side*(p.entry-p.sl)>0&&p.side*(p.tp1-p.entry)>0&&p.side*(price-p.sl)>0&&p.side*(p.tp1-price)>0;
}
export function mainFirstSelfTestR156(){
 const n=1800000000000,b={at:n,longScore:85,mtf:80};
 if(mainOpportunityR156(b,null,1,n).tier!==3||mainOpportunityR156(b,null,-1,n).tier!==0)throw Error('R156 side ranking');
 if(mainOpportunityR156(null,null,1,n).score!==null||mainOpportunityR156({...b,at:n-120001},null,1,n).tier!==1)throw Error('R156 missing or stale');
 if(mainOpportunityR156({...b,longScore:60,mtf:60},null,1,n).tier!==2)throw Error('R156 mid tier');
 const p={side:1,entry:100,sl:98,tp1:106,netRR:2};
 if(!mainConfirmR156(p,101,{})||mainConfirmR156(p,97,{})||mainConfirmR156(p,101,{invalidated:true})||mainConfirmR156({...p,netRR:1.2},101,{}))throw Error('R156 final structural guard');
 if(!mainConfirmR156({...p,side:-1,sl:102,tp1:94},99,{}))throw Error('R156 short confirmation');
 return true;
}

export function applyMainR153(html){
 mainSelfTestR153();mainFirstSelfTestR156();adaptiveSelfTestR160();mainAlertSelfTestR161();
 const start=html.indexOf('function mainStableR120(st,entries,now,ok){'),end=html.indexOf('async function job(st,id){',start);
 if(start<0||end<=start||html.indexOf('function mainStableR120(st,entries,now,ok){',start+1)>=0)throw Error('R153 MAIN scope');
 let main=html.slice(start,end);
 const one=(a,b)=>{if(main.split(a).length!==2)throw Error('R153 MAIN marker '+a.slice(0,100)+' count '+(main.split(a).length-1));main=main.replace(a,()=>b)};
 const lock=lockedPlanR18.toString().replace('function lockedPlanR18(','function mainLockR153(');
 const inject=frozenStructureR154+'\n'+lock+'\nconst mainBrainR153=('+brainEngine.toString()+')(),mainCacheR153=new WeakMap();\n'+mainOpportunityR156.toString()+'\n'+adaptivePriorityR158.toString()+'\n'+mainConfirmR156.toString()+'\n'+mainAlertQualityR161.toString()+'\n'+mainAlertCandidateR161.toString()+'\n'+mainMessageR161.toString()+`
function mainBrainSnapshotR153(st,tf,now){
 let cache=mainCacheR153.get(st);if(!cache){cache=new Map();mainCacheR153.set(st,cache);}
 const read=t=>{
  const c=st.cache?.get(t);if(!c||!Array.isArray(c.rows)||!Number.isFinite(c.at)||now-c.at>Math.min(mainBrainR153.spans[t]||0,120000)||c.at>now+1000)return null;
  const last=c.rows.at(-1),sig=[c.at,last?.[0],last?.[4],last?.[7],last?.[10]].join('|'),old=cache.get(t);
  if(old?.sig===sig)return old.v;
  const v=mainBrainR153.analyze(c.rows,t,now);cache.set(t,{sig,v});return v;
 };
 const x=read(tf);if(!x)return null;
 const higher=['15m','1h','4h','1d'].filter(t=>mainBrainR153.spans[t]>mainBrainR153.spans[tf]).map(read).filter(Boolean);
 return {...x,mtf:higher.length?Math.round(higher.reduce((s,z)=>s+z.longScore,0)/higher.length):null,mtfCount:higher.length};
}
function mainPreScanR156(st,now){
 const result=new Map(),flow=window.vietOrderFlowR139?.snapshot(st.sym,now),fp=window.vietLiveFootprintR150?.snapshot(st.sym,now)?.['30s'];
 const evidence=fp?.complete?{...flow,flow:fp}:flow;
 for(const tf of st.selected){let b=null;try{b=mainBrainSnapshotR153(st,tf,now)}catch{}for(const side of [1,-1])if(configAllowed(side,tf))result.set(tf+'|'+side,{...adaptivePriorityR158(mainOpportunityR156(b,evidence,side,now),b,side),brainAt:b?.at,chartAt:b?.chart?.at,chartEvent:b?.chart?.event});}
 try{window.vietPerformanceR157?.priority(st.sym,result,now)}catch{}st.aiFirstR156=result;st.aiPriorityR156=Math.max(0,...[...result.values()].map(v=>v.tier));return result;
}
function mainRankFramesR156(st,prior){
 const tier=tf=>Math.max(-1,...[1,-1].map(side=>prior.get(tf+'|'+side)?.tier??-1));
 return [...st.selected].sort((a,b)=>tier(b)-tier(a));
}
function mainRankSidesR156(prior,tf){
 return [1,-1].sort((a,b)=>(prior.get(tf+'|'+b)?.tier??-1)-(prior.get(tf+'|'+a)?.tier??-1));
}
`;
 one('function mainStableR120(st,entries,now,ok){',inject+'\nfunction mainStableR120(st,entries,now,ok){');
 one('let r=bot07StepR119(mem.get(key),e,x,st.priceLive?.price,liveOK,now,side===1?x?.whyR115?.long:x?.whyR115?.short);','const q=st.priceLive,quoteOK=!!(ok&&q?.sym===st.sym&&Number.isFinite(q.at)&&now-q.at<=20000&&q.at<=now+1000);let r=mainLockR153(mem.get(key),e,x,q?.price,liveOK,now,side===1?x?.whyR115?.long:x?.whyR115?.short,bot07StepR119,quoteOK);');
 one("if(r){r=tgLifeR9.sync07(st.sym,tf,side,r,e,x,now,'main07');mem.set(key,r);out.push({tf,side,r})}","if(r){mem.set(key,r);out.push({tf,side,r})}");
 one('activeEntriesR120=entries.filter(e=>bot07EligibleSyncR119(stableRowsR120,e,st.zones.get(e.tf)))',`activeEntriesR120=stableRowsR120.flatMap(({tf,side,r})=>{
  const x=st.zones.get(tf),p=r.planR18;if(!ok||!p||r.state!=='ĐANG ĐƯỢC BỘ LỌC XÁC NHẬN'||!bot07Fresh13(x,tf,now,st.sym))return [];
  const v=aiFirstR156.get(tf+'|'+side)||mainOpportunityR156(null,null,side,now);
  // AI ranking occurs before chart construction; final confirmation belongs to MAIN only.
  const e=entries.find(z=>z.tf===tf&&z.side===side),same=e&&['entry','tp1','sl'].every(k=>e[k]===p[k]);let status=same?e.status:'CHỜ ENTRY · giữ kế hoạch đã khóa';
  if(!same&&p.from)try{status=bot07React12(p,x,live,st.prevLive12,now,true)}catch{}
  const row={...p,status,lifeR18:r.lifeR18,aiR156:v,mainOKR156:mainConfirmR156(p,live.price,x),regimeR157:v.regime,priceR157:live.price};row.qualityR161=mainAlertQualityR161(row,x,v,now);return [row];
 })`);
 one("msg=bot07MsgR119(st.sym,e,x,live.price);","msg=bot07MsgR119(st.sym,e,x,live.price).replace(\"\\nChỉ tham chiếu\",\"\\nAI FIRST \"+e.aiR156.label+\" · \"+(Number.isFinite(e.aiR156.score)?e.aiR156.score+'/100':'chưa đủ điểm')+\" · MAIN \"+(e.mainOKR156?'CẤU TRÚC HỢP LỆ':'CHỜ XÁC MINH')+\"\\nChỉ tham chiếu\");");
 // Gate only alert emission, not the independent scan or visible candidate board.
 one('if(!ready&&planEligibleR4(e,x,live.price,now,st.sym))','if(e.qualityR161.ok&&!ready&&planEligibleR4(e,x,live.price,now,st.sym))');
 one("if(k&&ui?.querySelector('[data-tg]')?.checked){","if(e.qualityR161.ok&&k&&ui?.querySelector('[data-tg]')?.checked){");
 // AI ranking is computed once before chart construction; all tiers remain eligible for scans.
 one('valid=new Set();for(const tf of st.selected){const x=st.zones.get(tf);','valid=new Set(),aiFirstR156=mainPreScanR156(st,now);for(const tf of mainRankFramesR156(st,aiFirstR156)){const x=st.zones.get(tf);');
 one('for(const side of [1,-1]){if(!configAllowed(side,tf)||pending)continue;','for(const side of mainRankSidesR156(aiFirstR156,tf)){if(!configAllowed(side,tf)||pending)continue;');
 one("if(!es.length)lines.push(tf.toUpperCase()+' · '+(frameStates[tf]||'CHƯA ĐỌC')+' · CHỜ KỊCH BẢN HỢP LỆ');","if(!es.length)lines.push(tf.toUpperCase()+' · '+(frameStates[tf]||'CHƯA ĐỌC')+' · CHỜ KỊCH BẢN HỢP LỆ');for(const side of [1,-1]){const v=aiFirstR156.get(tf+'|'+side);if(v)lines.push('AI FIRST '+tf.toUpperCase()+' '+(side===1?'LONG':'SHORT')+' · '+v.label+' · '+(v.score??'—')+'/100 · '+(v.strategy||'CHỜ DỮ LIỆU'));}");
 one('st.plansR4=activeEntriesR120.length;','try{window.vietPerformanceR157?.main(st.sym,activeEntriesR120,st.cache,now)}catch{}st.plansR4=activeEntriesR120.length;');
 one("lines.push((ready?'✓ XÁC NHẬN · ':'')+msg.split('\\n').slice(0,-1).join('\\n'));","lines.push((ready?'✓ XÁC NHẬN · ':'')+msg.split('\\n').slice(0,-1).join('\\n')+'\\nTELEGRAM R161 · '+e.qualityR161.reason);");
 one("candidatesR4.push({tf,side:e.side,e,x,msg,distance:","candidatesR4.push({tf,side:e.side,e,x,msg:mainMessageR161(msg,e),distance:");
 one("tgLifeR9.candidate('main07',st.sym,e,x,'entry',now)","mainAlertCandidateR161(st.sym,e,'entry')");
 one("offer(st,c.id,msg.replace(","offer(st,c.id,mainMessageR161(msg,e).replace(");
 // Use frozen, namespaced copies in MAIN calculation and lifecycle, leaving BOT07 untouched.
 main=main.replace(/\bbot07(BandR116|PlanR116|TP3R119|StepR119)\b/g,'mainCopy$1');
 // MAIN calculations remain separate; prior BOT07 functions outside this scope are byte-identical.
 let out=html.slice(0,start)+main+html.slice(end);
 const offerStart=out.lastIndexOf('function offerPlanR4(st,candidates,valid,now){',start),offerEnd=out.indexOf('function tgStatusR3()',offerStart);
 if(offerStart<0||offerEnd<=offerStart)throw Error('R161 MAIN plan scope');
 let plan=out.slice(offerStart,offerEnd);
 const oldCandidate="tgLifeR9.candidate('main07',st.sym,p.e,p.x,'plan',now)";
 if(plan.split(oldCandidate).length!==2)throw Error('R161 plan identity anchor');
 plan=plan.replace(oldCandidate,()=> "mainAlertCandidateR161(st.sym,p.e,'plan')");
 out=out.slice(0,offerStart)+plan+out.slice(offerEnd);
 const flushStart=out.lastIndexOf('async function flush(st,valid,now,id){',start),flushEnd=out.indexOf('function dispatchR3(now,id)',flushStart);
 if(flushStart<0||flushEnd<=flushStart)throw Error('R161 MAIN queue scope');
 let flush=out.slice(flushStart,flushEnd),ack='tgLifeR9.ack(first[0]);';
 if(flush.split(ack).length!==2)throw Error('R161 MAIN ACK anchor');
 flush=flush.replace(ack,()=> "if(!first[0].startsWith('main07:'))tgLifeR9.ack(first[0]);");
 out=out.slice(0,flushStart)+flush+out.slice(flushEnd);
 const tick=out.indexOf('function tick(id){if(!running||session!==id)return;',end),stop=tick<0?-1:out.indexOf('async function start(config){',tick);
 if(tick<0||stop<=tick)throw Error('R157 MAIN scheduler scope');
 let scheduler=out.slice(tick,stop),sort='.sort((a,b)=>a.nextAt-b.nextAt)';
 if(scheduler.split(sort).length!==2)throw Error('R157 MAIN scheduler sort');
 scheduler=scheduler.replace(sort,()=>'.sort((a,b)=>(a.nextAt-Math.min(3,a.aiPriorityR156||0)*500)-(b.nextAt-Math.min(3,b.aiPriorityR156||0)*500))');
 out=out.slice(0,tick)+scheduler+out.slice(stop);
 if(!out.includes('mainLockR153')||!out.includes('aiFirstR156=mainPreScanR156'))throw Error('R156 injection missing');
 return out;
}
