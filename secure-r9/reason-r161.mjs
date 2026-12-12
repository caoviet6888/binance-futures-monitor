function reason161(w,r,all,p,now,s,sym,prior){
 const a=w.atr,fee=p*.0014,finite=Number.isFinite;
 const lo=r?.lo??w.l?.v,hi=r?.hi??w.h?.v;
 const usable=finite(lo)&&finite(hi)&&lo>0&&hi>lo&&a>0;
 const label=s===1?'LONG':'SHORT',failed=r?.phase==='FALSE_BREAK'&&[1,-1].includes(r.side);
 const phase=r?.phase||w.mode,edge=failed?r.edge:s===1?lo:hi;
 const opposing=failed&&s===r.side,reverse=failed&&s===-r.side;
 const range=['NARROW','RANGE'].includes(phase);
 const nearFrames=all.filter(q=>q.span<=w.span&&q.span>=w.span/15&&q.bars?.length>=8);
 const reasons=[],checks=[];
 if(!usable)return {...prior,analysis:{method:'ĐỌC CẤU TRÚC',view:'Chưa đủ hai biên đáng tin cậy',trigger:'Chờ dữ liệu đỉnh đáy xác nhận',invalid:'—',checks:['Không nội suy giá từ dữ liệu thiếu']}};
 const f=v=>finite(v)?Number(v.toPrecision(8)).toString():'—';
 const width=hi-lo,position=(p-lo)/width;
 let method=range?'ĐỌC BIÊN VÀ SÓNG TRONG BIÊN':failed?'ĐỌC PHÁ GIẢ / ĐỔI VAI':'ĐỌC CẤU TRÚC / NHỊP HỒI';
 let view=failed?'Phá giả '+(r.side===1?'PHÍA TRÊN':'PHÍA DƯỚI')+(reverse?' · hướng chọn có thể hưởng lợi từ phản ứng ngược':' · hướng chọn cần lấy lại biên'):range?'Giá '+(position<0?'dưới biên':position>1?'trên biên':position<.25?'gần biên dưới':position>.75?'gần biên trên':'trong lòng biên')+' · rộng '+f(width)+' ('+(100*width/p).toFixed(2)+'%)':'Giá so với cấu trúc '+(position<0?'dưới đáy':position>1?'trên đỉnh':'trong sóng');
 let anchor=failed&&finite(edge)?edge:s===1?lo:hi;
 if(!range&&!failed&&['BREAKOUT','EXPANSION','RETEST'].includes(phase)&&r.side===s&&finite(r.edge)){anchor=r.edge;method='ĐỌC PHÁ BIÊN / RETEST'}
 if(!range&&!failed&&!['BREAKOUT','EXPANSION','RETEST'].includes(phase)&&prior.candidate)anchor=prior.candidate.anchor??prior.candidate.z.entry;
 const pad=Math.min(.35*a,.18*width),zone={lo:anchor-pad,hi:anchor+pad};
 const trigger=opposing?'Nến đóng lấy lại '+f(anchor)+' theo hướng '+label+', retest giữ biên và đọc lại cấu trúc':reverse?'Giữ lại phía trong biên '+f(anchor)+', nến phá cấu trúc nhỏ theo '+label:range?'Chạm vùng '+f(zone.lo)+'–'+f(zone.hi)+', phản ứng '+label+' và phá cấu trúc nhỏ':'Chờ phản ứng tại '+f(zone.lo)+'–'+f(zone.hi)+'; xác nhận cấu trúc và lực giao dịch';
 let invalid='Đóng '+(s===1?'dưới ':'trên ')+f(anchor-s*.5*a)+'; đọc lại vùng';
 const analysis={method,view,zone,trigger,invalid,checks,opposite:failed?(r.side===1?'Phá biên tăng thất bại':'Phá biên giảm thất bại'):null};
 if(prior.candidate){checks.push('Bộ đọc sóng gốc có phương án; kiểm tra cản và chi phí đã qua');return {...prior,analysis}}
 if(!range&&!reverse){checks.push('Chưa có phản ứng phù hợp; không tự đổi vai');return {...prior,analysis}}
 if(range&&width<=fee){checks.push('Toàn biên không đủ bù phí giả định');return {candidate:null,why:checks.join(' · '),analysis}}
 if(reverse&&(!finite(r.triggerAt)||!finite(r.edge))){checks.push('Thiếu thời điểm hoặc biên phá giả');return {candidate:null,why:checks.join(' · '),analysis}}
 // Each reaction is evaluated against the selected frame's observed boundary. No manufactured fill.
 const proofs=[];
 for(const q of nearFrames){
  const k=q.bars.at(-1),prev=q.bars.slice(-4,-1),recent=q.bars.slice(-6);
  if(!k||prev.length!==3||now-k.at<0||now-k.at>Math.min(2*q.span,1800000)||!finite(q.atr)||q.atr<=0)continue;
  const touched=recent.filter(b=>(!reverse||b.at>=r.triggerAt)&&b.l<=zone.hi&&b.h>=zone.lo);
  if(!touched.length||reverse&&k.at<r.triggerAt)continue;
  const localEdge=s===1?Math.max(...prev.map(b=>b.h)):Math.min(...prev.map(b=>b.l));
  const structure=s*(k.c-localEdge)>0&&s*(k.c-k.o)>0&&s*(k.c-anchor)>0;
  const delta=finite(k.d)&&s*k.d>0,cv=finite(q.flow)&&s*q.flow>0;
  const vols=q.bars.slice(-21,-1).map(b=>b.v).filter(v=>finite(v)&&v>0).sort((a,b)=>a-b),median=vols[Math.floor(vols.length/2)],rv=median>0?k.v/median:null;
  const volume=finite(rv)&&rv>=1.35;
  if(structure)checks.push(q.tf.toUpperCase()+': phá cấu trúc nhỏ; '+(cv?'CVD thuận':'CVD chưa thuận')+'; RVOL '+(finite(rv)?rv.toFixed(2):'—'));
  // Alternative proof when aggregate CVD disagrees: recent active delta + elevated volume + a closed structure break.
  if(structure&&delta&&(cv||volume)&&Math.abs(p-k.c)<=Math.max(.5*q.atr,.15*a)&&s*(p-anchor)>0){
   const extreme=s===1?Math.min(...touched.map(b=>b.l),k.l):Math.max(...touched.map(b=>b.h),k.h);
   proofs.push({q,k,extreme,cv,rv});
  }
 }
 proofs.sort((u,v)=>v.k.at-u.k.at||Number(v.cv)-Number(u.cv)||u.q.span-v.q.span);
 const proof=proofs[0];
 if(!proof){checks.push('Chưa có nến đóng phá cấu trúc nhỏ kèm bằng chứng dòng tiền/volume');return {candidate:null,why:checks.at(-1),analysis}}
 if(Math.abs(p-anchor)>Math.max(1.5*a,.25*width)){checks.push('Giá rời vùng phản ứng quá xa');return {candidate:null,why:checks.at(-1),analysis}}
 const entry=p,sl=proof.extreme-s*Math.max(.25*proof.q.atr,.08*a),risk=s*(entry-sl);
 const walls=[{v:s===1?hi:lo,tf:w.tf}];
 for(const q of nearFrames)for(const z of q.piv||[])if(z.type===s&&s*(z.v-anchor)>0&&z.at<proof.k.at)walls.push({v:z.v,tf:q.tf});
 // Do not skip a first barrier already crossed by the reference price. Never target outside the range in this fallback.
 const targets=[],sources=[];
 for(const wall of walls.filter(v=>s*(v.v-anchor)>0&&v.v>=lo&&v.v<=hi).sort((u,v)=>s*(u.v-v.v))){
  const v=wall.v-s*.08*a;if(targets.length&&Math.abs(v-targets.at(-1))<.15*a)continue;
  targets.push(v);sources.push(wall.tf);if(targets.length===3)break;
 }
 if(!(risk>0&&sl>0)||!targets.length||s*(targets[0]-entry)<=fee){checks.push('Cản đầu đã qua hoặc không đủ lợi nhuận sau phí');return {candidate:null,why:checks.at(-1),analysis}}
 const rrs=targets.map(v=>(s*(v-entry)-fee)/(risk+fee)),weights=targets.length===3?[.5,.3,.2]:targets.length===2?[.6,.4]:[1],basket=rrs.reduce((z,v,i)=>z+v*weights[i],0);
 if(rrs[0]<=0||basket<1){checks.push('RR ròng không đạt ngưỡng thử nghiệm');return {candidate:null,why:checks.at(-1),analysis}}
 const why='Nến đóng xác nhận '+(reverse?'phản ứng sau phá giả':'phản ứng biên')+' · '+(proof.cv?'CVD thuận':'delta thuận và RVOL cao, CVD tổng chưa thuận');
 analysis.invalid='Mất cực trị phản ứng '+f(sl)+'; kịch bản vô hiệu';
 return {analysis,why,candidate:{kind:'SCALP',side:s,name:reverse?'FAILED-BREAK-REACTION':'RANGE-REACTION',tf:w.tf,tradeTF:w.tf,confirmTF:proof.q.tf,closed:w.at,confirmClosed:proof.k.at,flow:proof.q.flow,flowTF:proof.q.tf,eligible:true,watch:false,unit:a,near:Math.abs(p-anchor)/a,score:10,regime:phase,reason:why,z:{feasible:true,entry,sl,low:Math.min(zone.lo,entry),high:Math.max(zone.hi,entry),targets,rrs,basket},anchor,sourceTargets:sources}};
}
export function applyR161(html){
 const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error('R161 marker '+a.slice(0,120));return s.replace(a,()=>b)};
 html=one(html,'function plan160(w,r,all,p,now,s,sym){',reason161.toString()+'\nfunction plan160(w,r,all,p,now,s,sym){');
 html=one(html,'const {candidate:c,why}=planner(w,r,all,p,now,side,sym);','const {candidate:c,why,analysis}=reason161(w,r,all,p,now,side,sym,planner(w,r,all,p,now,side,sym));');
 html=one(html,'range,flow:w.flow,phase:r,why,candidate:c||null','range,flow:w.flow,phase:r,why,analysis,candidate:c||null');
 html=one(html,"line('Cấu trúc',r.context||'—');","line('Cấu trúc',r.context||'—');if(r.analysis){line('Cách phân tích',r.analysis.method);line('Nhận định',r.analysis.view);line('Vùng quan sát',r.analysis.zone?f(r.analysis.zone.lo)+'–'+f(r.analysis.zone.hi):'—');line('Điều kiện kích hoạt',r.analysis.trigger);line('Vô hiệu tham chiếu',r.analysis.invalid);for(const q of r.analysis.checks||[])add(d,'small',q).style.display='block'}");
 // Fix the shared base geometry for confirmed LIVE references, without changing watch-band validation.
 html=one(html,'!bot07Base142(c.z,c.side,p)','!bot07Base142(c.eligible?{...c.z,low:Math.min(c.z.low,c.z.entry),high:Math.max(c.z.high,c.z.entry)}:c.z,c.side,p)');
 // A false break opposite the selected direction is relevant to that selected frame as a state alert.
 html=one(html,'rg.side&&rg.side!==r.side||fresh.get(r.tf)','rg.side&&rg.side!==r.side&&rg.phase!==\'FALSE_BREAK\'||fresh.get(r.tf)');
 html=html.replaceAll('R16.0 HUMAN TRADING BRAIN','R16.1 HUMAN REASONING').replaceAll('R16.0 · HUMAN TRADING BRAIN','R16.1 · HUMAN REASONING').replaceAll('R16.0 ·','R16.1 ·').replaceAll('R16.0:','R16.1:').replaceAll('cảnh báo R16.0','cảnh báo R16.1').replaceAll('research160','research161').replaceAll('regime160','regime161').replaceAll('b07Research160:','b07Research161:').replaceAll('b07Regime160:','b07Regime161:').replaceAll("body=e.text.replace('R15.1','R16.0')","body=e.text.replace('R15.1','R16.1')");
 return html;
}
export {reason161};
