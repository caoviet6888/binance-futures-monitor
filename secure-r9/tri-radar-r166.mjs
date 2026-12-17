import {marketRadarR162,radarSocketR162} from './market-radar-r162.mjs';
import {brainEngine} from './super-brain-r138.mjs';
export function triPlanR166(z){
 const e=z.entry,s=z.sl,side=z.side,atr=z.atr,targets=(z.targets239||[]).map(x=>x.p);
 const valid=[1,-1].includes(side)&&[e,s,atr].every(Number.isFinite)&&e>0&&s>0&&atr>0&&side*(e-s)>0&&targets.every((p,i)=>Number.isFinite(p)&&p>0&&side*(p-e)>0&&(!i||side*(p-targets[i-1])>0));
 const rr=valid&&targets.length?(side*(targets[0]-e)-e*.0014)/(side*(e-s)+e*.0014):null;
 return {valid:valid&&targets.length===3&&rr>=1.5&&side*(e-s)<=2*atr,rr,reason:!valid?'ENTRY/SL/TP không hợp lệ':targets.length<3?'Thiếu TP cấu trúc '+targets.length+'/3':rr<1.5?'RR ròng dưới 1.5':side*(e-s)>2*atr?'SL >2 ATR':'Đủ 3 TP cấu trúc'};
}

export function triScoreR166(b,higher,side,plan){
 const known=b&&Number.isFinite(b.longScore)&&Number.isFinite(b.shortScore);
 const local=known?(side===1?b.longScore:b.shortScore):null,mtf=Number.isFinite(higher)?side===1?higher:100-higher:null;
 const coverage=(known?80:0)+(mtf===null?0:20);
 const score=known?Math.round((80*local+(mtf===null?0:20*mtf))/coverage):null;
 const ok=plan.valid&&known&&coverage>=80&&score>=65;
 return {score,coverage,rr:plan.rr,ok,reason:!plan.valid?plan.reason:!known?'CHỜ DỮ LIỆU AI':score<65?'AI DƯỚI 65':'AI ĐẠT LỌC'};
}

export function triBrainR166(sym,tf,now){
 const item=cache.get(sym+' '+tf),raw=item?.closed252;
 if(!Array.isArray(raw)||!raw.length)return null;
 const old=triMemoR166.get(raw);
 if(old&&now-old.at<5000)return old.b;
 let b=null;try{b=triEngineR166.analyze(raw,tf,now)}catch{}
 triMemoR166.set(raw,{at:now,b});return b;
}

export function triReviewR166(z,now){
 if(!z||!z.owners251?.some(id=>['smartmacd','smartema','boll'].includes(id)))return null;
 const b=triBrainR166(z.sym,z.tf,now),hs=['15m','1h','4h','1d'].filter(tf=>span239(tf)>span239(z.tf)).map(tf=>triBrainR166(z.sym,tf,now)?.longScore).filter(Number.isFinite);
 return triScoreR166(b,hs.length?hs.reduce((a,b)=>a+b,0)/hs.length:null,z.side,triPlanR166(z));
}

export function triRadarStopR166(){triRadarSocketR166?.stop();triRadarSocketR166=null;triRadarEngineR166=null;triRadarSigR166='';}

export function triRadarTickR166(now){
 const ids=['smartmacd','smartema','boll'].filter(id=>active&&requested274.has(id)&&botMask249.has(id)&&botDirs267[id]);
 const syms=[...new Set(ids.flatMap(id=>[...(botUniverse274.get(id)||[])]))].sort(),sig=syms.join(',');
 if(!syms.length){triRadarStopR166();return}
 if(sig!==triRadarSigR166){triRadarStopR166();triRadarSigR166=sig;triRadarEngineR166=marketRadarR162(syms);const generation=epoch;triRadarSocketR166=radarSocketR162(triRadarEngineR166,()=>active&&epoch===generation);}
 triRadarSocketR166?.tick(now);
}

export function triRadarPinsR166(now){
 triRadarTickR166(now);if(!triRadarEngineR166)return [];
 const info=triRadarEngineR166.info(now,true,true),lanes=[];
 for(const id of ['smartmacd','smartema','boll'])for(const side of [1,-1])if(active&&requested274.has(id)&&botMask249.has(id)&&dirAllowed267(id,side)&&activeSideFramesR44[id]?.[side===1?'long':'short']?.length)lanes.push(info.shortlist.filter(x=>x.side===side&&botUniverse274.get(id)?.has(x.sym)));
 const out=[];for(let n=0;n<100&&out.length<12;n++){for(const lane of lanes){const s=lane[n]?.sym;if(s&&!out.includes(s)&&out.length<12)out.push(s)}}
 return out;
}

export function triRadarPaintR166(){
 if(!triRadarEngineR166)return;
 const info=triRadarEngineR166.info(Date.now(),true,true);
 for(const id of ['smartmacd','smartema','boll']){
  const cell=botButtons249.get(id)?.parentElement;if(!cell)continue;
  let el=cell.querySelector('[data-tri-radar]');if(!el){el=document.createElement('small');el.setAttribute('data-tri-radar','');el.style.cssText='display:block;overflow-wrap:anywhere';cell.append(el)}
  const rows=info.shortlist.filter(x=>botUniverse274.get(id)?.has(x.sym));
  const label='RADAR '+triRadarSocketR166.status()+' · ticker mới '+info.fresh+'/'+info.total+' (nhóm gộp) · ưu tiên LONG '+(dirAllowed267(id,1)&&activeSideFramesR44[id]?.long?.length?rows.filter(x=>x.side===1).length:0)+' / SHORT '+(dirAllowed267(id,-1)&&activeSideFramesR44[id]?.short?.length?rows.filter(x=>x.side===-1).length:0);
  if(el.textContent!==label)el.textContent=label;
 }
}

export function triSelfTestR166(){
 const z={entry:100,sl:98,atr:2,side:1,targets239:[{p:105},{p:108},{p:110}]},p=triPlanR166(z),b={longScore:78,shortScore:22};
 if(!p.valid||!triScoreR166(b,70,1,p).ok||triScoreR166(null,70,1,p).ok||triScoreR166(b,70,-1,p).ok)throw Error('R166 AI');
 if(triPlanR166({...z,targets239:z.targets239.slice(0,2)}).valid||triPlanR166({...z,sl:102}).valid||!triPlanR166({...z,side:-1,sl:102,targets239:[{p:95},{p:92},{p:90}]}).valid)throw Error('R166 levels');
 return true;
}

export function applyTriR166(html){
 triSelfTestR166();
 const one=(a,b)=>{if(html.split(a).length!==2)throw Error('R166 anchor '+a.slice(0,90)+' '+(html.split(a).length-1));html=html.replace(a,()=>b)};
 const js=[marketRadarR162,radarSocketR162,triPlanR166,triScoreR166,triBrainR166,triReviewR166,triRadarStopR166,triRadarTickR166,triRadarPinsR166,triRadarPaintR166].map(f=>f.toString()).join('\n')+'\nconst triEngineR166=('+brainEngine.toString()+')(),triMemoR166=new WeakMap();let triRadarEngineR166=null,triRadarSocketR166=null,triRadarSigR166="";';
 one('function crossLaneR165(prefix,key,side){',js+'\nfunction crossLaneR165(prefix,key,side){');
 one('const syms=chooseBatch(universe,[...top298,...custom298,...pins],attempted,covered)','const radarPinsR166=triRadarPinsR166(Date.now());const syms=chooseBatch(universe,radarPinsR166.length?[...pins.slice(0,6),...radarPinsR166,...top298,...custom298]:[...top298,...custom298,...pins],attempted,covered)');
 one("function paint249(){try{crossPanelR165()}","function paint249(){try{crossPanelR165()}catch(e){console.warn('R172 results',e)}try{triRadarTickR166(Date.now());triRadarPaintR166()}");
 one('function halt(){window.vietWaveR164?.reset();','function halt(){triRadarStopR166();window.vietWaveR164?.reset();');
 one('function crossEligible249(z,qv,now,span){','function crossEligible249(z,qv,now,span){const review=triReviewR166(z,now);if(review&&!review.ok)return false;');
 // Existing alert protocol is retained, add AI and missing target filtering only to these three bots.
 one('function offerAlert(z,type,title,detail){','function offerAlert(z,type,title,detail){const review=triReviewR166(z,Date.now());if(review){if(!review.ok)return;title="R166 · "+title;detail+="\\nAI "+review.score+"/100 · dữ liệu "+review.coverage+"% · RR ròng 1:"+review.rr.toFixed(2);}');
 return html;
}
