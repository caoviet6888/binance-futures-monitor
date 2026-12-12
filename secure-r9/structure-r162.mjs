function structure162(w,r,all,p,now,s,sym,heat,memory){
 const x=w.raw162||{},a=x.atr||w.atr,finite=Number.isFinite,good=v=>finite(v)&&v>0,f=v=>good(v)?Number(v.toPrecision(8)).toString():'—',label=s===1?'LONG':'SHORT';
 const key=sym+'|'+w.tf+'|'+s,old=memory.get(key),ctx=x.context08||{},phase=r?.phase||w.mode;
 const sr=x.srR113||[],read=(i,far)=>{const z=sr[i];return z&&good(z.price)&&z.touches>=2&&(!far||z.struct>=1)?{v:z.price,touches:z.touches,src:i<2?(far?'HT XA V190':'HT GẦN V190'):(far?'KC XA V190':'KC GẦN V190'),tf:w.tf}:null};
 const support=read(1,true),resistance=read(3,true),nearS=read(0,false),nearR=read(2,false);
 const low=good(ctx.majorLow)?ctx.majorLow:w.l?.v,high=good(ctx.majorHigh)?ctx.majorHigh:w.h?.v;
 const range=['NARROW','RANGE'].includes(phase),dir=w.trend||ctx.major||0;
 const levels=[support,resistance,nearS,nearR].filter(Boolean);
 const profile=(x.profile15||[]).filter(z=>good(z.v)&&['POC','VAH','VAL'].includes(z.name));
 const freshHeat=heat?.latest&&now-heat.latest.at<=25000&&now>=heat.latest.at;
 const peaks=freshHeat?(heat.peaks||[]).filter(z=>z.n>=3&&z.hits/z.n>=.67&&good(z.v)&&good(z.lo)&&good(z.hi)&&z.hi>=z.lo):[];
 const show=z=>z?f(z.v)+' · '+z.touches+'C':'Chưa có nguồn đủ điều kiện';
 const analysis={method:'HT/KC XA → THANH KHOẢN → TRENDLINE → DÒNG TIỀN',view:(range?'SIDEWAY':dir===1?'TĂNG':dir===-1?'GIẢM':'CHUYỂN PHA')+' · '+label,farS:show(support),farR:show(resistance),extremes:f(low)+' / '+f(high),liquidity:peaks.length?peaks.map(z=>(z.k==='b'?'Mua ':'Bán ')+f(z.lo)+'–'+f(z.hi)+' '+z.hits+'/'+z.n+' mẫu').join(' | '):freshHeat?'Chưa có cụm lệnh duy trì':'Heatmap thiếu hoặc quá hạn',profile:profile.length?profile.map(z=>z.name+' '+f(z.v)).join(' · '):'Thiếu VPVR',fx:x.fxR125?.at===w.at?x.fxR125.evidence?.slice(0,8)||[]:[],trend:'Chưa đọc Trendline trước khi xác định vùng',flow:'Chưa xác nhận tại vùng',zone:null,trigger:'Chờ dữ liệu cấu trúc',invalid:'—',checks:[],stage:'CHỜ DỮ LIỆU'};
 const finish=(why,candidate=null)=>({why,analysis,candidate});
 if(!(a>0&&p>0))return finish('Thiếu ATR hoặc LIVE');
 // Far horizontal structure is the primary anchor. The wave/range boundary is a labelled fallback, never a trendline.
 let pool=[s===1?support:resistance].filter(Boolean);
 const extreme=s===1?low:high,edge=s===1?r?.lo:r?.hi;
 if(range&&good(edge))pool.push({v:edge,src:'BIÊN SIDEWAY (đối chứng)',tf:w.tf,touches:null});
 if(good(extreme)&&!ctx[s===1?'brokenSupport':'brokenResistance'])pool.push({v:extreme,src:'ĐỈNH/ĐÁY CẤU TRÚC',tf:w.tf,touches:null});
 for(const z of (x.pivots12||[]).filter(z=>z.side===s&&good(z.v)).sort((u,v)=>s*(v.v-u.v)))if((x.pivots12||[]).filter(q=>q.side===s&&Math.abs(q.v-z.v)<=.25*a).length>=2)pool.push({v:z.v,src:'PIVOT LẶP (đối chứng)',tf:w.tf,touches:null});
 const last=w.bars.at(-1);
 const valid=z=>good(z.v)&&s*(p-z.v)>=-.2*a&&s*(last.c-z.v)>=-.25*a;
 let anchor=pool.find(valid);
 if(old&&old.anchor&&last.at>old.closed&&s*(last.c-old.anchor.v)<-.25*a){analysis.checks.push('Vùng trước bị nến đóng xuyên: '+f(old.anchor.v)+'; đọc lại cấu trúc');pool=pool.filter(z=>s*(old.anchor.v-z.v)>.2*a);anchor=pool.find(valid)}
 else if(old?.anchor&&valid(old.anchor)&&old.closed===w.at)anchor=old.anchor;
 if(!anchor){analysis.stage='TÌM VÙNG MỚI';analysis.trigger='Chờ hỗ trợ/kháng cự hoặc đỉnh đáy hợp lệ; không tự đổi vai';memory.delete(key);return finish('Không có vùng cấu trúc hợp lệ ở đúng phía LIVE')}
 memory.set(key,{anchor,closed:w.at});
 const pad=.15*a,zone={lo:anchor.v-pad,hi:anchor.v+pad};if(zone.lo<=0)return finish('Vùng không hợp lệ');
 analysis.zone=zone;analysis.source=anchor.src+' · '+w.tf.toUpperCase()+(anchor.touches?' · '+anchor.touches+'C':'');analysis.invalid='Nến đóng '+(s===1?'dưới ':'trên ')+f(anchor.v-s*.25*a)+' → đọc vùng kế tiếp';
 const overlap=peaks.filter(z=>z.k===(s===1?'b':'s')&&z.lo<=zone.hi&&z.hi>=zone.lo);
 analysis.checks.push(overlap.length?'Heatmap có cụm lệnh chờ cùng phía tại vùng':'Heatmap không xác minh được thanh khoản tại vùng; không coi là lực đã khớp');
 const confluence=profile.filter(z=>Math.abs(z.v-anchor.v)<=.5*a);if(confluence.length)analysis.checks.push('VPVR hội tụ '+confluence.map(z=>z.name).join('/'));
 if(!range&&dir===-s)analysis.checks.push('Ngược cấu trúc khung chọn; cần phản ứng đảo chiều thực tế');
 // Targets are observed opposing levels, including intervening near levels. No extrapolated targets.
 const walls=[s===1?nearR:nearS,s===1?resistance:support,good(s===1?high:low)?{v:s===1?high:low,src:'ĐỈNH/ĐÁY',tf:w.tf}:null,range&&good(s===1?r?.hi:r?.lo)?{v:s===1?r.hi:r.lo,src:'BIÊN SIDEWAY',tf:w.tf}:null].filter(Boolean);
 for(const z of profile)if(z.name==='POC'||z.name===(s===1?'VAH':'VAL'))walls.push({v:z.v,tf:w.tf,src:'VPVR '+z.name});
 const piv=(x.pivots12||[]).filter(z=>z.side===-s&&good(z.v));
 for(const z of piv)if(piv.filter(q=>Math.abs(q.v-z.v)<=.25*a).length>=2)walls.push({v:z.v,tf:w.tf,src:'PIVOT LẶP'});
 const targets=[],sources=[],targetLabels=[];
 for(const z of walls.filter(z=>s*(z.v-anchor.v)>.2*a).sort((u,v)=>s*(u.v-v.v))){const v=z.v-s*.08*a;if(!good(v)||targets.length&&Math.abs(v-targets.at(-1))<.2*a)continue;targets.push(v);sources.push(z.tf);targetLabels.push(z.src);if(targets.length===3)break}
 const entryRef=anchor.v+s*.15*a,slRef=anchor.v-s*.5*a;
 analysis.preliminary={entry:entryRef,sl:slRef,targets,targetLabels};
 const pay=(entry,sl)=>{const risk=s*(entry-sl),cost=entry*.0014;if(!(risk>0&&sl>0)||!targets.length||s*(targets[0]-entry)<=cost)return null;const rrs=targets.map(v=>(s*(v-entry)-cost)/(risk+cost)),weights=targets.length===3?[.5,.3,.2]:targets.length===2?[.6,.4]:[1],basket=rrs.reduce((v,x,i)=>v+x*weights[i],0);return {rrs,basket,ok:rrs[0]>0&&basket>=1}};
 const prelim=pay(entryRef,slRef);analysis.preliminary.rr=prelim?.basket??null;
 analysis.trigger='Giá tiếp cận vùng '+f(zone.lo)+'–'+f(zone.hi)+'; kiểm tra Trendline, nến và dòng tiền tại vùng';
 const dist=Math.max(0,s*(p-entryRef));analysis.stage=dist>.5*a?'CHỜ GIÁ':'CHỜ PHẢN ỨNG';
 if(!prelim?.ok)analysis.checks.push('Kế hoạch tham chiếu chưa đạt RR/chi phí; không gửi Entry');
 // Trendline only after the horizontal anchor exists; evaluate the original chart line at the snapshot clock.
 const local=all.filter(q=>q.span<=w.span&&q.span>=w.span/60&&q.bars?.length>=5);
 const lines=[];
 for(const q of local){const raw=q.raw162||{},t=raw.liveOpen;if(!finite(t))continue;for(const l of raw.lines10||[]){if(l.touches<2||![l.t,l.until,l.v,l.slope].every(finite)||t<l.t||t>l.until)continue;const v=l.v+(t-l.t)*l.slope;if(good(v)&&Math.abs(v-anchor.v)<=.6*a)lines.push({v,tf:q.tf,side:l.side,touches:l.touches})}}
 analysis.trend=lines.length?lines.slice(0,4).map(l=>l.tf.toUpperCase()+' '+f(l.v)+' · '+l.touches+'C').join(' | '):'Không có Trendline hội tụ tại vùng; dùng phản ứng nến';
 if(dist>1.5*a||s*(p-slRef)<=0){analysis.stage=s*(p-slRef)<=0?'VÔ HIỆU / ĐỌC LẠI':'CHỜ GIÁ';return finish('Theo dõi vùng cấu trúc; không đuổi giá')}
 const proofs=[];
 for(const q of local){
  const k=q.bars.at(-1),age=now-k.at,prev=q.bars.slice(-4,-1);
  if(age<0||age>Math.min(2*q.span,1800000)||prev.length<3||!(q.atr>0))continue;
  const touched=q.bars.slice(-5).filter(b=>b.l<=zone.hi&&b.h>=zone.lo);if(!touched.length)continue;
  const structure=s*(k.c-(s===1?Math.max(...prev.map(b=>b.h)):Math.min(...prev.map(b=>b.l))))>0;
  const trendBreak=lines.some(l=>l.tf===q.tf&&l.side===-s&&s*(prev.at(-1).c-l.v)<=0&&s*(k.c-l.v)>0);
  const react=s*(k.c-k.o)>0&&s*(k.c-anchor.v)>0&&(structure||trendBreak);
  const delta=finite(k.d)&&s*k.d>0,cv=finite(q.flow)&&s*q.flow>0;
  if(react)analysis.flow=q.tf.toUpperCase()+' · CVD '+(finite(q.flow)?q.flow.toFixed(2)+'%':'—')+' · delta '+(delta?'thuận':'chưa thuận');
  if(react&&delta&&cv&&Math.abs(p-k.c)<=Math.max(.5*q.atr,.15*a)&&s*(p-anchor.v)>0){
   const extreme=s===1?Math.min(...touched.map(b=>b.l),k.l):Math.max(...touched.map(b=>b.h),k.h);proofs.push({q,k,extreme,trendBreak})
  }
 }
 proofs.sort((u,v)=>v.k.at-u.k.at||u.q.span-v.q.span);
 const proof=proofs[0];
 if(!proof){if(dist<=.5*a)analysis.stage='CHỜ DÒNG TIỀN / NẾN';return finish('Có vùng chờ; chưa xác nhận phản ứng và CVD cùng chiều')}
 const entry=p,sl=s===1?Math.min(slRef,proof.extreme-.15*proof.q.atr):Math.max(slRef,proof.extreme+.15*proof.q.atr),result=pay(entry,sl);
 if(!result?.ok){analysis.stage='CHỜ / RR CHƯA ĐẠT';return finish('Phản ứng có nhưng cản đầu hoặc RR ròng không đủ')}
 const kind=range||dir!==s?'SCALP':w.span>=3600000&&Math.abs(targets[0]-entry)>=2*a?'SWING':'SCALP';
 analysis.stage='XÁC NHẬN NGHIÊN CỨU';analysis.flow=proof.q.tf.toUpperCase()+' · CVD '+proof.q.flow.toFixed(2)+'% · delta thuận';analysis.invalid='SL tham chiếu '+f(sl)+'; mất cấu trúc thì đọc lại';
 const why='Vùng '+anchor.src+' · '+(proof.trendBreak?'phá Trendline + phản ứng':'phản ứng cấu trúc nến')+' · CVD và delta cùng chiều';
 return finish(why,{kind,side:s,name:range?'STRUCTURE-RANGE':'STRUCTURE-REACTION',tf:w.tf,tradeTF:w.tf,confirmTF:proof.q.tf,closed:w.at,confirmClosed:proof.k.at,flow:proof.q.flow,flowTF:proof.q.tf,eligible:true,watch:false,unit:a,near:dist/a,score:10,regime:phase,reason:why,z:{feasible:true,entry,sl,low:Math.min(zone.lo,entry),high:Math.max(zone.hi,entry),targets,rrs:result.rrs,basket:result.basket},anchor:anchor.v,sourceTargets:sources});
}
export function applyR162(html){
 const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error('R162 marker '+a.slice(0,130));return s.replace(a,()=>b)};
 html=one(html,'function plan160(w,r,all,p,now,s,sym){',structure162.toString()+'\nfunction plan160(w,r,all,p,now,s,sym){');
 html=one(html,'fx:x.fxR125}]:[]','fx:x.fxR125,raw162:x}]:[]');
 html=one(html,'const {candidate:c,why,analysis}=reason161(w,r,all,p,now,side,sym,planner(w,r,all,p,now,side,sym));','const {candidate:c,why,analysis}=structure162(w,r,all,p,now,side,sym,heat,memory);');
 html=one(html,"status:c?.eligible?'XÁC NHẬN NGHIÊN CỨU':c?.watch?'CHỜ PHẢN ỨNG':'CHỜ'","status:c?.eligible?'XÁC NHẬN NGHIÊN CỨU':analysis?.stage||'CHỜ'");
 html=one(html,"line('Cách phân tích',r.analysis.method);","line('Cách phân tích',r.analysis.method);line('HT xa V190',r.analysis.farS,'#22c55e');line('KC xa V190',r.analysis.farR,'#ef4444');line('Đáy / đỉnh',r.analysis.extremes);line('Heatmap',r.analysis.liquidity);line('VPVR',r.analysis.profile);line('Nguồn vùng',r.analysis.source||'—');line('Trendline',r.analysis.trend);line('Dòng tiền vùng',r.analysis.flow);if(r.analysis.preliminary&&!c){const p=r.analysis.preliminary;line('Entry kế hoạch (chưa xác nhận)',f(p.entry),'#eab308');p.targets.forEach((v,i)=>line('TP'+(i+1)+' tham chiếu',f(v)+' · '+p.targetLabels[i],'#22c55e'));line('SL tham chiếu',f(p.sl),'#ef4444');line('RR giả định',Number.isFinite(p.rr)?p.rr.toFixed(2):'Chưa đạt');}if(r.analysis.fx?.length)add(d,'small','AUTO FX: '+r.analysis.fx.join(' | '));");
 html=one(html,"cell(tr,'td',r.status+(c?' · '+c.kind:''))","cell(tr,'td',r.status+(c?' · '+c.kind:r.analysis?.zone?' · '+f(r.analysis.zone.lo)+'–'+f(r.analysis.zone.hi):''))");
 // Explicit missing-frame diagnostic; all original data freshness guards remain.
 html=one(html,"return {...base,rows,expected:frames.length,focus:","return {...base,rows,missing162:frames.filter(t=>!byTF.has(t)),expected:frames.length,focus:");
 html=one(html,"if(!rows.length)add(root,'div','Chọn khung LONG/SHORT riêng từng mã để giao dịch.');","if(s?.missing162?.length)add(root,'small','Khung thiếu/cũ: '+s.missing162.map(t=>t.toUpperCase()).join(', '));if(!rows.length)add(root,'div','Chọn khung LONG/SHORT riêng từng mã để giao dịch.');");
 // Preserve user selection settings; isolate alert lifecycle and version.
 html=html.replaceAll('R16.1 HUMAN REASONING','R16.2 STRUCTURE FIRST').replaceAll('R16.1 · HUMAN REASONING','R16.2 · STRUCTURE FIRST').replaceAll('R16.1 ·','R16.2 ·').replaceAll('R16.1:','R16.2:').replaceAll('cảnh báo R16.1','cảnh báo R16.2').replaceAll('research161','research162').replaceAll('regime161','regime162').replaceAll('b07Research161:','b07Research162:').replaceAll('b07Regime161:','b07Regime162:').replaceAll("body=e.text.replace('R15.1','R16.1')","body=e.text.replace('R15.1','R16.2')");
 return html;
}
export {structure162};
