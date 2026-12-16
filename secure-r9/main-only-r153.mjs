// R154 MAIN ONLY: frozen independent source copies.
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
export function applyMainR153(html){
 mainSelfTestR153();
 const start=html.indexOf('function mainStableR120(st,entries,now,ok){'),end=html.indexOf('async function job(st,id){',start);
 if(start<0||end<=start||html.indexOf('function mainStableR120(st,entries,now,ok){',start+1)>=0)throw Error('R153 MAIN scope');
 let main=html.slice(start,end);
 const one=(a,b)=>{if(main.split(a).length!==2)throw Error('R153 MAIN marker '+a.slice(0,100)+' count '+(main.split(a).length-1));main=main.replace(a,()=>b)};
 const lock=lockedPlanR18.toString().replace('function lockedPlanR18(','function mainLockR153(');
 const inject=frozenStructureR154+'\n'+lock+'\nconst mainBrainR153=('+brainEngine.toString()+')(),mainDecisionR153=('+decisionEngine.toString()+')(),mainCacheR153=new WeakMap();\n'+mainQualityR153.toString()+`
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
function mainFilterR153(st,e,price,now){
 const brain=mainBrainSnapshotR153(st,e.tf,now),flow=window.vietOrderFlowR139?.snapshot(st.sym,now),fp=window.vietLiveFootprintR150?.snapshot(st.sym,now)?.['30s'];
 return mainQualityR153(mainDecisionR153,st.sym,e,price,now,brain,fp?.complete?{...flow,flow:fp}:flow);
}
`;
 one('function mainStableR120(st,entries,now,ok){',inject+'\nfunction mainStableR120(st,entries,now,ok){');
 one('let r=bot07StepR119(mem.get(key),e,x,st.priceLive?.price,liveOK,now,side===1?x?.whyR115?.long:x?.whyR115?.short);','const q=st.priceLive,quoteOK=!!(ok&&q?.sym===st.sym&&Number.isFinite(q.at)&&now-q.at<=20000&&q.at<=now+1000);let r=mainLockR153(mem.get(key),e,x,q?.price,liveOK,now,side===1?x?.whyR115?.long:x?.whyR115?.short,bot07StepR119,quoteOK);');
 one("if(r){r=tgLifeR9.sync07(st.sym,tf,side,r,e,x,now,'main07');mem.set(key,r);out.push({tf,side,r})}","if(r){mem.set(key,r);out.push({tf,side,r})}");
 one('activeEntriesR120=entries.filter(e=>bot07EligibleSyncR119(stableRowsR120,e,st.zones.get(e.tf)))',`activeEntriesR120=stableRowsR120.flatMap(({tf,side,r})=>{
  const x=st.zones.get(tf),p=r.planR18;if(!ok||!p||r.state!=='ĐANG ĐƯỢC BỘ LỌC XÁC NHẬN'||!bot07Fresh13(x,tf,now,st.sym))return [];
  let v;try{v=mainFilterR153(st,p,live.price,now)}catch(err){v={ok:false,status:'WAIT',why:'AI tạm thiếu dữ liệu · '+String(err?.message||err).slice(0,80)};}(x.whyR115||(x.whyR115={}))[side===1?'long':'short']=v.why;
  // AI is advisory on the results board; unapproved plans cannot send trade alerts.
  const e=entries.find(z=>z.tf===tf&&z.side===side),same=e&&['entry','tp1','sl'].every(k=>e[k]===p[k]);let status=same?e.status:'CHỜ ENTRY · giữ kế hoạch đã khóa';
  if(!same&&p.from)try{status=bot07React12(p,x,live,st.prevLive12,now,true)}catch{}
  return [{...p,status,lifeR18:r.lifeR18,aiR153:v}];
 })`);
 one("msg=bot07MsgR119(st.sym,e,x,live.price);","msg=bot07MsgR119(st.sym,e,x,live.price).replace(\"\\nChỉ tham chiếu\",\"\\nAI \"+(e.aiR153.ok?'DUYỆT':e.aiR153.status==='REJECT'?'CẢNH BÁO':'CHỜ DUYỆT')+\" · \"+(Number.isFinite(e.aiR153.score)?e.aiR153.score+'/100':'chưa đủ điểm')+\" · điểm hội tụ, không phải xác suất thắng\\nChỉ tham chiếu\");");
 // Gate only alert emission, not the independent scan or visible candidate board.
 one('if(!ready&&planEligibleR4(e,x,live.price,now,st.sym))','if(e.aiR153.ok&&!ready&&planEligibleR4(e,x,live.price,now,st.sym))');
 one("if(k&&ui?.querySelector('[data-tg]')?.checked){","if(e.aiR153.ok&&k&&ui?.querySelector('[data-tg]')?.checked){");
 // Use frozen, namespaced copies in MAIN calculation and lifecycle, leaving BOT07 untouched.
 main=main.replace(/\bbot07(BandR116|PlanR116|TP3R119|StepR119)\b/g,'mainCopy$1');
 // MAIN calculations remain separate; prior BOT07 functions outside this scope are byte-identical.
 const out=html.slice(0,start)+main+html.slice(end);
 if(!out.includes('mainLockR153')||!out.includes('mainFilterR153'))throw Error('R153 injection missing');
 return out;
}
