function pair163(w,ctx){
 const ok=(l,h)=>Number.isFinite(l)&&Number.isFinite(h)&&l>0&&h>l;
 if(ctx.valid&&ok(ctx.majorLow,ctx.majorHigh))return {low:ctx.majorLow,high:ctx.majorHigh,source:'V190: cặp pivot hợp lệ về giá',bad:false};
 const bad=Number.isFinite(ctx.majorLow)&&Number.isFinite(ctx.majorHigh)&&!ok(ctx.majorLow,ctx.majorHigh);
 if(ok(w.l?.v,w.h?.v)&&w.l.type===-1&&w.h.type===1&&Number.isFinite(w.l.at)&&Number.isFinite(w.h.at)&&w.l.at!==w.h.at)return {low:w.l.v,high:w.h.v,source:'Cặp pivot sóng đã xác nhận',bad};
 return {low:null,high:null,source:'Thiếu cặp đỉnh/đáy hợp lệ',bad};
}
function choose163(w,r,p,s,a,far,near,extreme,pivots,old){
 const good=v=>Number.isFinite(v)&&v>0,range=['NARROW','RANGE'].includes(r?.phase)&&good(r.lo)&&good(r.hi)&&r.hi>r.lo,last=w.bars.at(-1),edge=range?(s===1?r.lo:r.hi):null;
 const tolerance=range?Math.min(.5*a,.2*(r.hi-r.lo)):.5*a;
 const valid=z=>z&&good(z.v)&&s*(p-z.v)>=-.2*a&&s*(last.c-z.v)>=-.25*a;
 const edgeZone=range?{v:edge,src:'BIÊN ĐANG HOẠT ĐỘNG',tf:w.tf,touches:null}:null;
 let pool=[far,near,extreme,...pivots].filter(Boolean);
 const lost=old?.anchor&&last.at>old.closed&&s*(last.c-old.anchor.v)<-.25*a;
 const rangeLost=range&&s*(last.c-edge)<-.25*a;
 if(lost)pool=pool.filter(z=>s*(old.anchor.v-z.v)>.2*a);
 const reserves=pool.filter(z=>valid(z)&&(!range||s*(edge-z.v)>tolerance)).sort((u,v)=>s*(v.v-u.v));
 let anchor=null,mode='ACTIVE';
 if(range&&!rangeLost){
  const active=[far,near,extreme].filter(z=>valid(z)&&Math.abs(z.v-edge)<=tolerance&&(!lost||s*(old.anchor.v-z.v)>.2*a));
  if(!lost||s*(old.anchor.v-edge)>.2*a)anchor=active[0]||(valid(edgeZone)?edgeZone:null);
  // An old macro anchor cannot displace the current range edge.
  if(anchor&&old?.anchor&&old.closed===w.at&&valid(old.anchor)&&Math.abs(old.anchor.v-edge)<=tolerance&&Math.abs(old.anchor.v-anchor.v)<=.15*a)anchor=old.anchor;
 }else if(!range){
  const credible=pool.filter(valid).sort((u,v)=>s*(v.v-u.v)),nearest=credible[0];
  anchor=far&&credible.includes(far)&&nearest&&Math.abs(far.v-nearest.v)<=.5*a?far:nearest||null;
  if(old?.anchor&&old.closed===w.at&&valid(old.anchor)&&anchor&&Math.abs(old.anchor.v-anchor.v)<=.15*a)anchor=old.anchor;
 }else{
  // Closed break invalidates the range. Next level is observation only until new structure is read.
  anchor=reserves[0]||null;mode='RESERVE';
 }
 if(lost&&anchor&&s*(old.anchor.v-anchor.v)<=.2*a)anchor=null;
 return {anchor,mode,range,rangeLost,lost,edge,tolerance,reserves:reserves.filter(z=>!anchor||Math.abs(z.v-anchor.v)>.15*a).slice(0,4)};
}
function flow163(snap,zone,now,sym,s){
 if(!snap||snap.sym!==sym||!zone||!Number.isFinite(snap.now)||snap.now>now||now-snap.now>15000)return null;
 let b=0,v=0,n=0,full=0;const names=[];
 for(const q of snap.venues||[]){
  if(!Number.isFinite(q.at)||q.at>now||now-q.at>15000||!Array.isArray(q.trades))continue;
  let buy=0,sell=0;
  for(const t of q.trades){if(!(t.p>=zone.lo&&t.p<=zone.hi&&t.t<=now&&t.t>=now-60000&&Number.isFinite(t.b)&&Number.isFinite(t.s)&&t.b>=0&&t.s>=0))continue;buy+=t.b;sell+=t.s}
  if(buy+sell>0){b+=buy;v+=sell;n++;if(!q.partial)full++;names.push(q.name)}
 }
 if(!(b+v>0))return null;
 const diff=100*(b-v)/(b+v);
 return {b,s:v,diff,n,full,total:(snap.venues||[]).length,names,opposed:full>=2&&full===n&&s*diff<=-20};
}
function dp163(w,s,zone,dp){
 if(!dp||!zone)return {label:'Chưa có DP/hội tụ hợp lệ',aligned:[]};
 const aligned=(dp.con||[]).filter(z=>z.side===s&&z.low<=zone.hi&&z.high>=zone.lo);
 const pr=dp.projections?.[w.tf]?.[s];
 const f=v=>Number.isFinite(v)?Number(v.toPrecision(8)).toString():'—';
 const txt=aligned.map(z=>f(z.low)+'–'+f(z.high)+' · '+z.tfs.map(t=>t.toUpperCase()).join('/'));
 const projection=pr?.targets?.length?' | Dự phóng phá biên (không phải TP hiện tại): '+pr.targets.slice(0,3).map((z,i)=>'DP'+(i+1)+' '+f(z.v)).join(' · '):'';
 return {aligned,label:(txt.length?'Hội tụ '+txt.join(' | '):'Không có hội tụ tại vùng')+projection};
}
function structure163(w,r,all,p,now,s,sym,heat,memory,extras={}){
 const x=w.raw162||{},a=x.atr||w.atr,finite=Number.isFinite,good=v=>finite(v)&&v>0,f=v=>good(v)?Number(v.toPrecision(8)).toString():'—',label=s===1?'LONG':'SHORT';
 const key=sym+'|'+w.tf+'|'+s,old=memory.get(key),ctx=x.context08||{},phase=r?.phase||w.mode;
 const sr=x.srR113||[],read=(i,far)=>{const z=sr[i];return z&&good(z.price)&&z.touches>=2&&(!far||z.struct>=1)?{v:z.price,touches:z.touches,src:i<2?(far?'HT XA V190':'HT GẦN V190'):(far?'KC XA V190':'KC GẦN V190'),tf:w.tf}:null};
 const support=read(1,true),resistance=read(3,true),nearS=read(0,false),nearR=read(2,false);
 const pair=pair163(w,ctx),low=pair.low,high=pair.high;
 const range=['NARROW','RANGE'].includes(phase)&&good(r?.lo)&&good(r?.hi)&&r.hi>r.lo,dir=w.trend||(!pair.bad&&ctx.valid?ctx.major:0)||0;
 const levels=[support,resistance,nearS,nearR].filter(Boolean);
 const profile=(x.profile15||[]).filter(z=>good(z.v)&&['POC','VAH','VAL'].includes(z.name));
 const freshHeat=heat?.latest&&now-heat.latest.at<=25000&&now>=heat.latest.at;
 const peaks=freshHeat?(heat.peaks||[]).filter(z=>z.n>=3&&z.hits/z.n>=.67&&good(z.v)&&good(z.lo)&&good(z.hi)&&z.hi>=z.lo):[];
 const show=z=>z?f(z.v)+' · '+z.touches+'C':'Chưa có nguồn đủ điều kiện';
 const analysis={method:'CẤU TRÚC ĐANG HOẠT ĐỘNG → HT/KC XA → THANH KHOẢN → PHẢN ỨNG',view:(range?'SIDEWAY':dir===1?'TĂNG':dir===-1?'GIẢM':'CHUYỂN PHA')+' · '+label,farS:show(support),farR:show(resistance),extremes:f(low)+' / '+f(high),liquidity:peaks.length?peaks.map(z=>(z.k==='b'?'Mua ':'Bán ')+f(z.lo)+'–'+f(z.hi)+' '+z.hits+'/'+z.n+' mẫu').join(' | '):freshHeat?'Chưa có cụm lệnh duy trì':'Heatmap thiếu hoặc quá hạn',profile:profile.length?profile.map(z=>z.name+' '+f(z.v)).join(' · '):'Thiếu VPVR',fx:x.fxR125?.at===w.at?x.fxR125.evidence?.slice(0,8)||[]:[],trend:'Chưa đọc Trendline trước khi xác định vùng',flow:'Chưa xác nhận tại vùng',zone:null,trigger:'Chờ dữ liệu cấu trúc',invalid:'—',checks:[],stage:'CHỜ DỮ LIỆU'};
 const finish=(why,candidate=null)=>({why,analysis,candidate});
 if(!(a>0&&p>0))return finish('Thiếu ATR hoặc LIVE');
 const extreme=s===1?low:high;
 analysis.pairSource=pair.source;
 if(pair.bad)analysis.checks.push('Cặp pivot V190 đảo thứ tự giá; loại khỏi cặp cấu trúc, không hoán đổi giá');
 const ep=good(extreme)&&(pair.bad||!ctx[s===1?'brokenSupport':'brokenResistance'])?{v:extreme,src:'ĐỈNH/ĐÁY CẤU TRÚC',tf:w.tf,touches:null}:null;
 const pv=(x.pivots12||[]).filter(z=>z.side===s&&good(z.v));
 const pivots=pv.filter(z=>pv.filter(q=>Math.abs(q.v-z.v)<=.25*a).length>=2).map(z=>({v:z.v,src:'PIVOT LẶP (đối chứng)',tf:w.tf,touches:null}));
 const sel=choose163(w,r,p,s,a,s===1?support:resistance,s===1?nearS:nearR,ep,pivots,old),anchor=sel.anchor;
 analysis.activeEdge=sel.edge;analysis.reserve=sel.reserves.map(z=>f(z.v)+' · '+z.src).join(' | ')||'—';
 if(sel.lost)analysis.checks.push('Vùng trước bị nến đóng xuyên: '+f(old.anchor.v)+'; đọc lại cấu trúc');
 if(sel.rangeLost)analysis.checks.push('Biên đang hoạt động đã bị nến đóng xuyên; chỉ quan sát dự phòng');
 if(!anchor){analysis.stage='TÌM VÙNG MỚI';analysis.trigger='Chờ cấu trúc hợp lệ; không tự đổi vai';memory.delete(key);return finish('Không có vùng hoạt động hợp lệ ở đúng phía LIVE')}
 memory.set(key,{anchor,closed:w.at});
 const pad=.15*a,zone={lo:anchor.v-pad,hi:anchor.v+pad};if(zone.lo<=0)return finish('Vùng không hợp lệ');
 analysis.zone=zone;analysis.source=anchor.src+' · '+w.tf.toUpperCase()+(anchor.touches?' · '+anchor.touches+'C':'');analysis.invalid='Nến đóng '+(s===1?'dưới ':'trên ')+f(anchor.v-s*.25*a)+' → đọc vùng kế tiếp';
 const dp=dp163(w,s,zone,extras.dp);analysis.dp=dp.label;
 if(dp.aligned.length)analysis.checks.push('Hội tụ đa khung tại vùng từ bộ đọc V190');
 const fl=flow163(extras.flow,zone,now,sym,s);analysis.exchange=fl?'Mua '+fl.b.toFixed(0)+' / Bán '+fl.s.toFixed(0)+' USDT · Δ '+fl.diff.toFixed(2)+'% · '+fl.n+'/'+fl.total+' nguồn'+(fl.full<fl.n?' · mẫu thiếu':''):'Chưa có giao dịch khớp mới tại vùng';
 const overlap=peaks.filter(z=>z.k===(s===1?'b':'s')&&z.lo<=zone.hi&&z.hi>=zone.lo);
 analysis.checks.push(overlap.length?'Heatmap có cụm lệnh chờ cùng phía tại vùng':'Heatmap không xác minh được thanh khoản tại vùng; không coi là lực đã khớp');
 const confluence=profile.filter(z=>Math.abs(z.v-anchor.v)<=.5*a);if(confluence.length)analysis.checks.push('VPVR hội tụ '+confluence.map(z=>z.name).join('/'));
 if(!range&&dir===-s)analysis.checks.push('Ngược cấu trúc khung chọn; cần phản ứng đảo chiều thực tế');
 // Targets are observed opposing levels, including intervening near levels. No extrapolated targets.
 const walls=[s===1?nearR:nearS,s===1?resistance:support,good(s===1?high:low)?{v:s===1?high:low,src:'ĐỈNH/ĐÁY',tf:w.tf}:null,range&&good(s===1?r?.hi:r?.lo)?{v:s===1?r.hi:r.lo,src:'BIÊN SIDEWAY',tf:w.tf}:null].filter(Boolean);
 for(const z of profile)if(z.name==='POC'||z.name===(s===1?'VAH':'VAL'))walls.push({v:z.v,tf:w.tf,src:'VPVR '+z.name});
 const piv=(x.pivots12||[]).filter(z=>z.side===-s&&good(z.v));
 for(const z of piv)if(piv.filter(q=>Math.abs(q.v-z.v)<=.25*a).length>=2)walls.push({v:z.v,tf:w.tf,src:'PIVOT LẶP · CẢN PHỤ'});
 const targets=[],sources=[],targetLabels=[];analysis.barriers=[];
 for(const z of walls.filter(z=>s*(z.v-anchor.v)>0&&(!range||sel.rangeLost||s*((s===1?r.hi:r.lo)-z.v)>=0)).sort((u,v)=>s*(u.v-v.v))){const v=z.v-s*.08*a;if(!good(v))continue;analysis.barriers.push(f(z.v)+' · '+z.src);if(targets.length&&Math.abs(v-targets.at(-1))<.2*a)continue;targets.push(v);sources.push(z.tf);targetLabels.push(z.src);if(targets.length===3)break}
 const entryRef=anchor.v+s*.15*a,slRef=anchor.v-s*.5*a;
 analysis.preliminary={entry:entryRef,sl:slRef,targets,targetLabels};
 const pay=(entry,sl)=>{const risk=s*(entry-sl),cost=entry*.0014;if(!(risk>0&&sl>0)||!targets.length||s*(targets[0]-entry)<=cost)return null;const rrs=targets.map(v=>(s*(v-entry)-cost)/(risk+cost)),weights=targets.length===3?[.5,.3,.2]:targets.length===2?[.6,.4]:[1],basket=rrs.reduce((v,x,i)=>v+x*weights[i],0);return {rrs,basket,ok:rrs[0]>0&&basket>=1}};
 const prelim=pay(entryRef,slRef);analysis.preliminary.rr=prelim?.ok?prelim.basket:null;analysis.preliminary.valid=!!prelim?.ok;
 analysis.trigger='Giá tiếp cận vùng '+f(zone.lo)+'–'+f(zone.hi)+'; kiểm tra Trendline, nến và dòng tiền tại vùng';
 const dist=Math.max(0,s*(p-entryRef));analysis.stage=dist>.5*a?'CHỜ GIÁ':'CHỜ PHẢN ỨNG';
 if(!prelim?.ok)analysis.checks.push('Kế hoạch tham chiếu chưa đạt RR/chi phí; không gửi Entry');if(sel.mode==='RESERVE'){analysis.stage='DỰ PHÒNG · CHỜ CẤU TRÚC MỚI';return finish('Biên hiện tại đã mất; vùng dự phòng không được kích hoạt từ cấu trúc cũ')}
 // Trendline only after the horizontal anchor exists; evaluate the original chart line at the snapshot clock.
 const local=all.filter(q=>q.span<=w.span&&q.span>=w.span/60&&q.bars?.length>=5);
 const lines=[];
 for(const q of local){const raw=q.raw162||{},t=raw.liveOpen;if(!finite(t))continue;for(const l of raw.lines10||[]){if(l.touches<2||![l.t,l.until,l.v,l.slope].every(finite)||t<l.t||t>l.until)continue;const v=l.v+(t-l.t)*l.slope;if(good(v)&&Math.abs(v-anchor.v)<=.6*a)lines.push({v,tf:q.tf,side:l.side,touches:l.touches,t:l.t,origin:l.v,slope:l.slope,until:l.until})}}
 analysis.trend=lines.length?lines.slice(0,4).map(l=>l.tf.toUpperCase()+' '+f(l.v)+' · '+l.touches+'C').join(' | '):'Không có Trendline hội tụ tại vùng; dùng phản ứng nến';
 if(dist>1.5*a||s*(p-slRef)<=0){analysis.stage=s*(p-slRef)<=0?'VÔ HIỆU / ĐỌC LẠI':'CHỜ GIÁ';return finish('Theo dõi vùng cấu trúc; không đuổi giá')}
 const proofs=[];
 for(const q of local){
  const k=q.bars.at(-1),age=now-k.at,prev=q.bars.slice(-4,-1);
  if(age<0||age>Math.min(2*q.span,1800000)||prev.length<3||!(q.atr>0))continue;
  const recent=q.bars.slice(-5),touched=recent.filter(b=>b.l<=zone.hi&&b.h>=zone.lo);if(!touched.length||recent.some(b=>b.at>=touched[0].at&&s*(b.c-anchor.v)<-.25*a))continue;
  const structure=s*(k.c-(s===1?Math.max(...prev.map(b=>b.h)):Math.min(...prev.map(b=>b.l))))>0;
  const trendBreak=lines.some(l=>{const t0=prev.at(-1).at-q.span+1,t1=k.at-q.span+1;return l.tf===q.tf&&l.side===-s&&t0>=l.t&&t1<=l.until&&s*(prev.at(-1).c-(l.origin+(t0-l.t)*l.slope))<=0&&s*(k.c-(l.origin+(t1-l.t)*l.slope))>0});
  const react=s*(k.c-k.o)>0&&s*(k.c-anchor.v)>0&&(structure||trendBreak);
  const delta=finite(k.d)&&s*k.d>0,cv=finite(q.flow)&&s*q.flow>0;
  if(react)analysis.flow=q.tf.toUpperCase()+' · CVD '+(finite(q.flow)?q.flow.toFixed(2)+'%':'—')+' · delta '+(delta?'thuận':'chưa thuận');
  if(react&&delta&&cv&&Math.abs(p-k.c)<=Math.max(.5*q.atr,.15*a)&&s*(p-anchor.v)>0){
   const extreme=s===1?Math.min(...touched.map(b=>b.l),k.l):Math.max(...touched.map(b=>b.h),k.h);proofs.push({q,k,extreme,trendBreak})
  }
 }
 proofs.sort((u,v)=>v.k.at-u.k.at||u.q.span-v.q.span);
 const proof=proofs[0];
 if(fl?.opposed){analysis.stage='CHỜ DÒNG TIỀN / XUNG ĐỘT';return finish('Dòng tiền khớp tại vùng trái chiều trên các nguồn đủ mẫu; cần đọc lại')}if(!proof){if(dist<=.5*a)analysis.stage='CHỜ DÒNG TIỀN / NẾN';return finish('Có vùng chờ; chưa xác nhận phản ứng và CVD cùng chiều')}
 const entry=p,sl=s===1?Math.min(slRef,proof.extreme-.15*proof.q.atr):Math.max(slRef,proof.extreme+.15*proof.q.atr),result=pay(entry,sl);
 if(!result?.ok){analysis.stage='CHỜ / RR CHƯA ĐẠT';return finish('Phản ứng có nhưng cản đầu hoặc RR ròng không đủ')}
 const kind=range||dir!==s?'SCALP':w.span>=3600000&&Math.abs(targets[0]-entry)>=2*a?'SWING':'SCALP';
 analysis.stage='XÁC NHẬN NGHIÊN CỨU';analysis.flow=proof.q.tf.toUpperCase()+' · CVD '+proof.q.flow.toFixed(2)+'% · delta thuận';analysis.invalid='SL tham chiếu '+f(sl)+'; mất cấu trúc thì đọc lại';
 const why='Vùng '+anchor.src+' · '+(proof.trendBreak?'phá Trendline + phản ứng':'phản ứng cấu trúc nến')+' · CVD và delta cùng chiều';
 return finish(why,{kind,side:s,name:range?'STRUCTURE-RANGE':'STRUCTURE-REACTION',tf:w.tf,tradeTF:w.tf,confirmTF:proof.q.tf,closed:w.at,confirmClosed:proof.k.at,flow:proof.q.flow,flowTF:proof.q.tf,eligible:true,watch:false,unit:a,near:dist/a,score:10,regime:phase,reason:why,z:{feasible:true,entry,sl,low:Math.min(zone.lo,entry),high:Math.max(zone.hi,entry),targets,rrs:result.rrs,basket:result.basket},anchor:anchor.v,sourceTargets:sources});
}

const runtime163="function pair163(w,ctx){\n const ok=(l,h)=>Number.isFinite(l)&&Number.isFinite(h)&&l>0&&h>l;\n if(ctx.valid&&ok(ctx.majorLow,ctx.majorHigh))return {low:ctx.majorLow,high:ctx.majorHigh,source:'V190: cặp pivot hợp lệ về giá',bad:false};\n const bad=Number.isFinite(ctx.majorLow)&&Number.isFinite(ctx.majorHigh)&&!ok(ctx.majorLow,ctx.majorHigh);\n if(ok(w.l?.v,w.h?.v)&&w.l.type===-1&&w.h.type===1&&Number.isFinite(w.l.at)&&Number.isFinite(w.h.at)&&w.l.at!==w.h.at)return {low:w.l.v,high:w.h.v,source:'Cặp pivot sóng đã xác nhận',bad};\n return {low:null,high:null,source:'Thiếu cặp đỉnh/đáy hợp lệ',bad};\n}\nfunction choose163(w,r,p,s,a,far,near,extreme,pivots,old){\n const good=v=>Number.isFinite(v)&&v>0,range=['NARROW','RANGE'].includes(r?.phase)&&good(r.lo)&&good(r.hi)&&r.hi>r.lo,last=w.bars.at(-1),edge=range?(s===1?r.lo:r.hi):null;\n const tolerance=range?Math.min(.5*a,.2*(r.hi-r.lo)):.5*a;\n const valid=z=>z&&good(z.v)&&s*(p-z.v)>=-.2*a&&s*(last.c-z.v)>=-.25*a;\n const edgeZone=range?{v:edge,src:'BIÊN ĐANG HOẠT ĐỘNG',tf:w.tf,touches:null}:null;\n let pool=[far,near,extreme,...pivots].filter(Boolean);\n const lost=old?.anchor&&last.at>old.closed&&s*(last.c-old.anchor.v)<-.25*a;\n const rangeLost=range&&s*(last.c-edge)<-.25*a;\n if(lost)pool=pool.filter(z=>s*(old.anchor.v-z.v)>.2*a);\n const reserves=pool.filter(z=>valid(z)&&(!range||s*(edge-z.v)>tolerance)).sort((u,v)=>s*(v.v-u.v));\n let anchor=null,mode='ACTIVE';\n if(range&&!rangeLost){\n  const active=[far,near,extreme].filter(z=>valid(z)&&Math.abs(z.v-edge)<=tolerance&&(!lost||s*(old.anchor.v-z.v)>.2*a));\n  if(!lost||s*(old.anchor.v-edge)>.2*a)anchor=active[0]||(valid(edgeZone)?edgeZone:null);\n  // An old macro anchor cannot displace the current range edge.\n  if(anchor&&old?.anchor&&old.closed===w.at&&valid(old.anchor)&&Math.abs(old.anchor.v-edge)<=tolerance&&Math.abs(old.anchor.v-anchor.v)<=.15*a)anchor=old.anchor;\n }else if(!range){\n  const credible=pool.filter(valid).sort((u,v)=>s*(v.v-u.v)),nearest=credible[0];\n  anchor=far&&credible.includes(far)&&nearest&&Math.abs(far.v-nearest.v)<=.5*a?far:nearest||null;\n  if(old?.anchor&&old.closed===w.at&&valid(old.anchor)&&anchor&&Math.abs(old.anchor.v-anchor.v)<=.15*a)anchor=old.anchor;\n }else{\n  // Closed break invalidates the range. Next level is observation only until new structure is read.\n  anchor=reserves[0]||null;mode='RESERVE';\n }\n if(lost&&anchor&&s*(old.anchor.v-anchor.v)<=.2*a)anchor=null;\n return {anchor,mode,range,rangeLost,lost,edge,tolerance,reserves:reserves.filter(z=>!anchor||Math.abs(z.v-anchor.v)>.15*a).slice(0,4)};\n}\nfunction flow163(snap,zone,now,sym,s){\n if(!snap||snap.sym!==sym||!zone||!Number.isFinite(snap.now)||snap.now>now||now-snap.now>15000)return null;\n let b=0,v=0,n=0,full=0;const names=[];\n for(const q of snap.venues||[]){\n  if(!Number.isFinite(q.at)||q.at>now||now-q.at>15000||!Array.isArray(q.trades))continue;\n  let buy=0,sell=0;\n  for(const t of q.trades){if(!(t.p>=zone.lo&&t.p<=zone.hi&&t.t<=now&&t.t>=now-60000&&Number.isFinite(t.b)&&Number.isFinite(t.s)&&t.b>=0&&t.s>=0))continue;buy+=t.b;sell+=t.s}\n  if(buy+sell>0){b+=buy;v+=sell;n++;if(!q.partial)full++;names.push(q.name)}\n }\n if(!(b+v>0))return null;\n const diff=100*(b-v)/(b+v);\n return {b,s:v,diff,n,full,total:(snap.venues||[]).length,names,opposed:full>=2&&full===n&&s*diff<=-20};\n}\nfunction dp163(w,s,zone,dp){\n if(!dp||!zone)return {label:'Chưa có DP/hội tụ hợp lệ',aligned:[]};\n const aligned=(dp.con||[]).filter(z=>z.side===s&&z.low<=zone.hi&&z.high>=zone.lo);\n const pr=dp.projections?.[w.tf]?.[s];\n const f=v=>Number.isFinite(v)?Number(v.toPrecision(8)).toString():'—';\n const txt=aligned.map(z=>f(z.low)+'–'+f(z.high)+' · '+z.tfs.map(t=>t.toUpperCase()).join('/'));\n const projection=pr?.targets?.length?' | Dự phóng phá biên (không phải TP hiện tại): '+pr.targets.slice(0,3).map((z,i)=>'DP'+(i+1)+' '+f(z.v)).join(' · '):'';\n return {aligned,label:(txt.length?'Hội tụ '+txt.join(' | '):'Không có hội tụ tại vùng')+projection};\n}\nfunction structure163(w,r,all,p,now,s,sym,heat,memory,extras={}){\n const x=w.raw162||{},a=x.atr||w.atr,finite=Number.isFinite,good=v=>finite(v)&&v>0,f=v=>good(v)?Number(v.toPrecision(8)).toString():'—',label=s===1?'LONG':'SHORT';\n const key=sym+'|'+w.tf+'|'+s,old=memory.get(key),ctx=x.context08||{},phase=r?.phase||w.mode;\n const sr=x.srR113||[],read=(i,far)=>{const z=sr[i];return z&&good(z.price)&&z.touches>=2&&(!far||z.struct>=1)?{v:z.price,touches:z.touches,src:i<2?(far?'HT XA V190':'HT GẦN V190'):(far?'KC XA V190':'KC GẦN V190'),tf:w.tf}:null};\n const support=read(1,true),resistance=read(3,true),nearS=read(0,false),nearR=read(2,false);\n const pair=pair163(w,ctx),low=pair.low,high=pair.high;\n const range=['NARROW','RANGE'].includes(phase)&&good(r?.lo)&&good(r?.hi)&&r.hi>r.lo,dir=w.trend||(!pair.bad&&ctx.valid?ctx.major:0)||0;\n const levels=[support,resistance,nearS,nearR].filter(Boolean);\n const profile=(x.profile15||[]).filter(z=>good(z.v)&&['POC','VAH','VAL'].includes(z.name));\n const freshHeat=heat?.latest&&now-heat.latest.at<=25000&&now>=heat.latest.at;\n const peaks=freshHeat?(heat.peaks||[]).filter(z=>z.n>=3&&z.hits/z.n>=.67&&good(z.v)&&good(z.lo)&&good(z.hi)&&z.hi>=z.lo):[];\n const show=z=>z?f(z.v)+' · '+z.touches+'C':'Chưa có nguồn đủ điều kiện';\n const analysis={method:'CẤU TRÚC ĐANG HOẠT ĐỘNG → HT/KC XA → THANH KHOẢN → PHẢN ỨNG',view:(range?'SIDEWAY':dir===1?'TĂNG':dir===-1?'GIẢM':'CHUYỂN PHA')+' · '+label,farS:show(support),farR:show(resistance),extremes:f(low)+' / '+f(high),liquidity:peaks.length?peaks.map(z=>(z.k==='b'?'Mua ':'Bán ')+f(z.lo)+'–'+f(z.hi)+' '+z.hits+'/'+z.n+' mẫu').join(' | '):freshHeat?'Chưa có cụm lệnh duy trì':'Heatmap thiếu hoặc quá hạn',profile:profile.length?profile.map(z=>z.name+' '+f(z.v)).join(' · '):'Thiếu VPVR',fx:x.fxR125?.at===w.at?x.fxR125.evidence?.slice(0,8)||[]:[],trend:'Chưa đọc Trendline trước khi xác định vùng',flow:'Chưa xác nhận tại vùng',zone:null,trigger:'Chờ dữ liệu cấu trúc',invalid:'—',checks:[],stage:'CHỜ DỮ LIỆU'};\n const finish=(why,candidate=null)=>({why,analysis,candidate});\n if(!(a>0&&p>0))return finish('Thiếu ATR hoặc LIVE');\n const extreme=s===1?low:high;\n analysis.pairSource=pair.source;\n if(pair.bad)analysis.checks.push('Cặp pivot V190 đảo thứ tự giá; loại khỏi cặp cấu trúc, không hoán đổi giá');\n const ep=good(extreme)&&(pair.bad||!ctx[s===1?'brokenSupport':'brokenResistance'])?{v:extreme,src:'ĐỈNH/ĐÁY CẤU TRÚC',tf:w.tf,touches:null}:null;\n const pv=(x.pivots12||[]).filter(z=>z.side===s&&good(z.v));\n const pivots=pv.filter(z=>pv.filter(q=>Math.abs(q.v-z.v)<=.25*a).length>=2).map(z=>({v:z.v,src:'PIVOT LẶP (đối chứng)',tf:w.tf,touches:null}));\n const sel=choose163(w,r,p,s,a,s===1?support:resistance,s===1?nearS:nearR,ep,pivots,old),anchor=sel.anchor;\n analysis.activeEdge=sel.edge;analysis.reserve=sel.reserves.map(z=>f(z.v)+' · '+z.src).join(' | ')||'—';\n if(sel.lost)analysis.checks.push('Vùng trước bị nến đóng xuyên: '+f(old.anchor.v)+'; đọc lại cấu trúc');\n if(sel.rangeLost)analysis.checks.push('Biên đang hoạt động đã bị nến đóng xuyên; chỉ quan sát dự phòng');\n if(!anchor){analysis.stage='TÌM VÙNG MỚI';analysis.trigger='Chờ cấu trúc hợp lệ; không tự đổi vai';memory.delete(key);return finish('Không có vùng hoạt động hợp lệ ở đúng phía LIVE')}\n memory.set(key,{anchor,closed:w.at});\n const pad=.15*a,zone={lo:anchor.v-pad,hi:anchor.v+pad};if(zone.lo<=0)return finish('Vùng không hợp lệ');\n analysis.zone=zone;analysis.source=anchor.src+' · '+w.tf.toUpperCase()+(anchor.touches?' · '+anchor.touches+'C':'');analysis.invalid='Nến đóng '+(s===1?'dưới ':'trên ')+f(anchor.v-s*.25*a)+' → đọc vùng kế tiếp';\n const dp=dp163(w,s,zone,extras.dp);analysis.dp=dp.label;\n if(dp.aligned.length)analysis.checks.push('Hội tụ đa khung tại vùng từ bộ đọc V190');\n const fl=flow163(extras.flow,zone,now,sym,s);analysis.exchange=fl?'Mua '+fl.b.toFixed(0)+' / Bán '+fl.s.toFixed(0)+' USDT · Δ '+fl.diff.toFixed(2)+'% · '+fl.n+'/'+fl.total+' nguồn'+(fl.full<fl.n?' · mẫu thiếu':''):'Chưa có giao dịch khớp mới tại vùng';\n const overlap=peaks.filter(z=>z.k===(s===1?'b':'s')&&z.lo<=zone.hi&&z.hi>=zone.lo);\n analysis.checks.push(overlap.length?'Heatmap có cụm lệnh chờ cùng phía tại vùng':'Heatmap không xác minh được thanh khoản tại vùng; không coi là lực đã khớp');\n const confluence=profile.filter(z=>Math.abs(z.v-anchor.v)<=.5*a);if(confluence.length)analysis.checks.push('VPVR hội tụ '+confluence.map(z=>z.name).join('/'));\n if(!range&&dir===-s)analysis.checks.push('Ngược cấu trúc khung chọn; cần phản ứng đảo chiều thực tế');\n // Targets are observed opposing levels, including intervening near levels. No extrapolated targets.\n const walls=[s===1?nearR:nearS,s===1?resistance:support,good(s===1?high:low)?{v:s===1?high:low,src:'ĐỈNH/ĐÁY',tf:w.tf}:null,range&&good(s===1?r?.hi:r?.lo)?{v:s===1?r.hi:r.lo,src:'BIÊN SIDEWAY',tf:w.tf}:null].filter(Boolean);\n for(const z of profile)if(z.name==='POC'||z.name===(s===1?'VAH':'VAL'))walls.push({v:z.v,tf:w.tf,src:'VPVR '+z.name});\n const piv=(x.pivots12||[]).filter(z=>z.side===-s&&good(z.v));\n for(const z of piv)if(piv.filter(q=>Math.abs(q.v-z.v)<=.25*a).length>=2)walls.push({v:z.v,tf:w.tf,src:'PIVOT LẶP · CẢN PHỤ'});\n const targets=[],sources=[],targetLabels=[];analysis.barriers=[];\n for(const z of walls.filter(z=>s*(z.v-anchor.v)>0&&(!range||sel.rangeLost||s*((s===1?r.hi:r.lo)-z.v)>=0)).sort((u,v)=>s*(u.v-v.v))){const v=z.v-s*.08*a;if(!good(v))continue;analysis.barriers.push(f(z.v)+' · '+z.src);if(targets.length&&Math.abs(v-targets.at(-1))<.2*a)continue;targets.push(v);sources.push(z.tf);targetLabels.push(z.src);if(targets.length===3)break}\n const entryRef=anchor.v+s*.15*a,slRef=anchor.v-s*.5*a;\n analysis.preliminary={entry:entryRef,sl:slRef,targets,targetLabels};\n const pay=(entry,sl)=>{const risk=s*(entry-sl),cost=entry*.0014;if(!(risk>0&&sl>0)||!targets.length||s*(targets[0]-entry)<=cost)return null;const rrs=targets.map(v=>(s*(v-entry)-cost)/(risk+cost)),weights=targets.length===3?[.5,.3,.2]:targets.length===2?[.6,.4]:[1],basket=rrs.reduce((v,x,i)=>v+x*weights[i],0);return {rrs,basket,ok:rrs[0]>0&&basket>=1}};\n const prelim=pay(entryRef,slRef);analysis.preliminary.rr=prelim?.ok?prelim.basket:null;analysis.preliminary.valid=!!prelim?.ok;\n analysis.trigger='Giá tiếp cận vùng '+f(zone.lo)+'–'+f(zone.hi)+'; kiểm tra Trendline, nến và dòng tiền tại vùng';\n const dist=Math.max(0,s*(p-entryRef));analysis.stage=dist>.5*a?'CHỜ GIÁ':'CHỜ PHẢN ỨNG';\n if(!prelim?.ok)analysis.checks.push('Kế hoạch tham chiếu chưa đạt RR/chi phí; không gửi Entry');if(sel.mode==='RESERVE'){analysis.stage='DỰ PHÒNG · CHỜ CẤU TRÚC MỚI';return finish('Biên hiện tại đã mất; vùng dự phòng không được kích hoạt từ cấu trúc cũ')}\n // Trendline only after the horizontal anchor exists; evaluate the original chart line at the snapshot clock.\n const local=all.filter(q=>q.span<=w.span&&q.span>=w.span/60&&q.bars?.length>=5);\n const lines=[];\n for(const q of local){const raw=q.raw162||{},t=raw.liveOpen;if(!finite(t))continue;for(const l of raw.lines10||[]){if(l.touches<2||![l.t,l.until,l.v,l.slope].every(finite)||t<l.t||t>l.until)continue;const v=l.v+(t-l.t)*l.slope;if(good(v)&&Math.abs(v-anchor.v)<=.6*a)lines.push({v,tf:q.tf,side:l.side,touches:l.touches,t:l.t,origin:l.v,slope:l.slope,until:l.until})}}\n analysis.trend=lines.length?lines.slice(0,4).map(l=>l.tf.toUpperCase()+' '+f(l.v)+' · '+l.touches+'C').join(' | '):'Không có Trendline hội tụ tại vùng; dùng phản ứng nến';\n if(dist>1.5*a||s*(p-slRef)<=0){analysis.stage=s*(p-slRef)<=0?'VÔ HIỆU / ĐỌC LẠI':'CHỜ GIÁ';return finish('Theo dõi vùng cấu trúc; không đuổi giá')}\n const proofs=[];\n for(const q of local){\n  const k=q.bars.at(-1),age=now-k.at,prev=q.bars.slice(-4,-1);\n  if(age<0||age>Math.min(2*q.span,1800000)||prev.length<3||!(q.atr>0))continue;\n  const recent=q.bars.slice(-5),touched=recent.filter(b=>b.l<=zone.hi&&b.h>=zone.lo);if(!touched.length||recent.some(b=>b.at>=touched[0].at&&s*(b.c-anchor.v)<-.25*a))continue;\n  const structure=s*(k.c-(s===1?Math.max(...prev.map(b=>b.h)):Math.min(...prev.map(b=>b.l))))>0;\n  const trendBreak=lines.some(l=>{const t0=prev.at(-1).at-q.span+1,t1=k.at-q.span+1;return l.tf===q.tf&&l.side===-s&&t0>=l.t&&t1<=l.until&&s*(prev.at(-1).c-(l.origin+(t0-l.t)*l.slope))<=0&&s*(k.c-(l.origin+(t1-l.t)*l.slope))>0});\n  const react=s*(k.c-k.o)>0&&s*(k.c-anchor.v)>0&&(structure||trendBreak);\n  const delta=finite(k.d)&&s*k.d>0,cv=finite(q.flow)&&s*q.flow>0;\n  if(react)analysis.flow=q.tf.toUpperCase()+' · CVD '+(finite(q.flow)?q.flow.toFixed(2)+'%':'—')+' · delta '+(delta?'thuận':'chưa thuận');\n  if(react&&delta&&cv&&Math.abs(p-k.c)<=Math.max(.5*q.atr,.15*a)&&s*(p-anchor.v)>0){\n   const extreme=s===1?Math.min(...touched.map(b=>b.l),k.l):Math.max(...touched.map(b=>b.h),k.h);proofs.push({q,k,extreme,trendBreak})\n  }\n }\n proofs.sort((u,v)=>v.k.at-u.k.at||u.q.span-v.q.span);\n const proof=proofs[0];\n if(fl?.opposed){analysis.stage='CHỜ DÒNG TIỀN / XUNG ĐỘT';return finish('Dòng tiền khớp tại vùng trái chiều trên các nguồn đủ mẫu; cần đọc lại')}if(!proof){if(dist<=.5*a)analysis.stage='CHỜ DÒNG TIỀN / NẾN';return finish('Có vùng chờ; chưa xác nhận phản ứng và CVD cùng chiều')}\n const entry=p,sl=s===1?Math.min(slRef,proof.extreme-.15*proof.q.atr):Math.max(slRef,proof.extreme+.15*proof.q.atr),result=pay(entry,sl);\n if(!result?.ok){analysis.stage='CHỜ / RR CHƯA ĐẠT';return finish('Phản ứng có nhưng cản đầu hoặc RR ròng không đủ')}\n const kind=range||dir!==s?'SCALP':w.span>=3600000&&Math.abs(targets[0]-entry)>=2*a?'SWING':'SCALP';\n analysis.stage='XÁC NHẬN NGHIÊN CỨU';analysis.flow=proof.q.tf.toUpperCase()+' · CVD '+proof.q.flow.toFixed(2)+'% · delta thuận';analysis.invalid='SL tham chiếu '+f(sl)+'; mất cấu trúc thì đọc lại';\n const why='Vùng '+anchor.src+' · '+(proof.trendBreak?'phá Trendline + phản ứng':'phản ứng cấu trúc nến')+' · CVD và delta cùng chiều';\n return finish(why,{kind,side:s,name:range?'STRUCTURE-RANGE':'STRUCTURE-REACTION',tf:w.tf,tradeTF:w.tf,confirmTF:proof.q.tf,closed:w.at,confirmClosed:proof.k.at,flow:proof.q.flow,flowTF:proof.q.tf,eligible:true,watch:false,unit:a,near:dist/a,score:10,regime:phase,reason:why,z:{feasible:true,entry,sl,low:Math.min(zone.lo,entry),high:Math.max(zone.hi,entry),targets,rrs:result.rrs,basket:result.basket},anchor:anchor.v,sourceTargets:sources});\n}\n";
export function applyR163(html){
 const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error('R163 marker '+a.slice(0,150));return s.replace(a,()=>b)};
 html=one(html,'function plan160(w,r,all,p,now,s,sym){',runtime163+'\nfunction plan160(w,r,all,p,now,s,sym){');
 html=one(html,'const {candidate:c,why,analysis}=structure162(w,r,all,p,now,side,sym,heat,memory);','const {candidate:c,why,analysis}=structure163(w,r,all,p,now,side,sym,heat,memory,extras163);');
 html=one(html,'memory,planner=plan160){','memory,planner=plan160,extras163={}){');
 // Reuse chart projection/confluence functions, preserving their conditional nature; read actual matched trades only.
 html=one(html,'try{s=brain160(sym,live.price,now,fresh,',`const extras163={};try{
 if(st.flowEnabled16){const q=st.flow16?.read(now);if(q?.sym===sym)extras163.flow=q}
 const map=new Map(fresh),items=[];
 for(const [tf,x] of fresh){const t=Math.floor(now/x.span12)*x.span12,q=bot07BandR116(x,live.price,t);if(q)items.push({tf,q,pending:!!x.invalidated||bot07Breach11(x.anchorBand,live.price,t,x.atr)})}
 const con=bot07Rank13(bot07Confluence11(items)),projections={};
 for(const {tf,q,pending} of items){if(pending)continue;const x=map.get(tf);for(const side of [1,-1]){if(!window.b07Allowed1320(side,tf,sym))continue;const z=bot07Project15(q,x,map,con,now,sym,side,live.price,pending);if(z)(projections[tf]||={})[side]=z}}
 extras163.dp={con,projections};
 }catch{}
 try{s=brain160(sym,live.price,now,fresh,`);
 html=one(html,'st.phaseMem160=new Map())));','st.phaseMem160=new Map())),plan160,extras163);');
 html=one(html,"line('Đáy / đỉnh',r.analysis.extremes);","line('Đáy / đỉnh',r.analysis.extremes);line('Nguồn cặp đỉnh đáy',r.analysis.pairSource||'—');line('Biên hoạt động',f(r.analysis.activeEdge));line('Vùng dự phòng',r.analysis.reserve||'—');line('DP / hội tụ',r.analysis.dp||'—');line('Exchange Flow',r.analysis.exchange||'—');if(r.analysis.barriers?.length)line('Cản theo thứ tự',r.analysis.barriers.slice(0,8).join(' | '));");
 html=one(html,"line('Entry kế hoạch (chưa xác nhận)',f(p.entry),'#eab308');","line(p.valid?'Entry kế hoạch (chưa xác nhận)':'Giá tham chiếu (chưa đủ RR)',f(p.entry),'#eab308');");
 html=html.replaceAll('R16.2 STRUCTURE FIRST','R16.3 ADAPTIVE STRUCTURE').replaceAll('R16.2 · STRUCTURE FIRST','R16.3 · ADAPTIVE STRUCTURE').replaceAll('R16.2 ·','R16.3 ·').replaceAll('R16.2:','R16.3:').replaceAll('cảnh báo R16.2','cảnh báo R16.3').replaceAll('research162','research163').replaceAll('regime162','regime163').replaceAll('b07Research162:','b07Research163:').replaceAll('b07Regime162:','b07Regime163:').replaceAll("body=e.text.replace('R15.1','R16.2')","body=e.text.replace('R15.1','R16.3')");
 return html;
}
export {structure163,pair163,choose163,flow163};
