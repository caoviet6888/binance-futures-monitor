function plan164(row,x,p,confirmed){
 const a=x?.atr,s=row?.side,an=row?.analysis,c=row?.candidate;
 if(![1,-1].includes(s)||!(a>0&&p>0)||!Number.isFinite(x.closedAt))return null;
 const z=confirmed?c?.z:an?.preliminary,zone=an?.zone;
 if(!z||!zone||!confirmed&&(!z.valid||/DỰ PHÒNG|VÔ HIỆU|TÌM VÙNG/.test(an.stage||'')))return null;
 const {entry,sl,targets}=z,lo=zone.lo,hi=zone.hi;
 if(![entry,sl,lo,hi].every(v=>Number.isFinite(v)&&v>0)||hi<lo||!Array.isArray(targets)||!targets.length||targets.length>3||targets.some((v,i)=>!Number.isFinite(v)||v<=0||s*(v-(i?targets[i-1]:entry))<=0)||s*(entry-sl)<=0||s*(p-sl)<=0)return null;
 const risk=s*(entry-sl),fee=entry*.0014,rrs=targets.map(v=>(s*(v-entry)-fee)/(risk+fee)),weights=targets.length===3?[.5,.3,.2]:targets.length===2?[.6,.4]:[1],basket=rrs.reduce((n,v,i)=>n+v*weights[i],0);
 if(rrs[0]<=0||basket<1-1e-9)return null;
 const anchor=(lo+hi)/2,invalid=anchor-s*.25*a;
 const kind=confirmed?c.kind:/SIDEWAY|CHUYỂN PHA/.test(an.view||'')?'SCALP':row.tf.endsWith('h')||row.tf==='1d'?'SWING':'SCALP';
 return {tf:row.tf,side:s,kind,entry,sl,targets:targets.slice(),rrs,basket,atr:a,lo,hi,anchor,invalid,source:an.source||'Cấu trúc',flow:Number.isFinite(confirmed?c.flow:row.flow)?(confirmed?c.flow:row.flow):null,confirmTF:confirmed?c.confirmTF:null,closed:Math.max(x.closedAt,confirmed?c.confirmClosed||0:0),stage:confirmed?'CONFIRMED':'WATCH'};
}
function hash164(p){
 const str=[p.tf,p.side,p.closed,p.lo,p.hi,p.entry,p.sl,...p.targets].map(v=>typeof v==='number'?Number(v.toPrecision(9)):v).join('|');let h=2166136261;for(let i=0;i<str.length;i++)h=Math.imul(h^str.charCodeAt(i),16777619);return (h>>>0).toString(16).padStart(8,'0');
}
function changed164(old,p){
 const d=.25*Math.max(old.atr,p.atr);
 return old.targets.length!==p.targets.length||Math.abs(old.anchor-p.anchor)>=d||Math.abs(old.entry-p.entry)>=d||Math.abs(old.sl-p.sl)>=d||p.targets.some((v,i)=>Math.abs(v-old.targets[i])>=d);
}
function event164(prev,plan,confirmed,x,p,opts){
 if(!x||!Number.isFinite(x.closedAt)||!(p>0))return null;
 const prior=prev?.plan,active=prior&&!prev.ended;
 const mk=(type,pl,id,next,why)=>({type,plan:pl,id,next,why,live:p});
 const start=(pl,type,why)=>{const id=hash164(pl);return mk(type,pl,id,{plan:pl,id,ended:false,near:false,touched:false},why)};
 const k=x.candles12?.at(-1);
 const freshClose=k?.closeAt===x.closedAt&&Number.isFinite(k.c);
 if(active){
  const closeBreach=freshClose&&x.closedAt>prior.closed&&prior.side*(k.c-(prior.stage==='WATCH'?prior.invalid:prior.sl))<0;
  const liveBreach=prior.side*(p-prior.sl)<=0;
  const targetPassed=prior.stage==='CONFIRMED'&&freshClose&&x.closedAt>prior.closed&&prior.side*(k.c-prior.targets[0])>=0;
  if(closeBreach||liveBreach||targetPassed){
   const type=liveBreach&&opts.sos?'SOS':'CANCEL';
   // A crossed stop before entry is invalidation, never a loss or a fill claim.
   return mk(type,prior,prev.id,{...prev,ended:true,endedAt:x.closedAt},targetPassed?'Nến đã qua TP1 tham chiếu; dừng theo dõi, không xác nhận khớp lệnh':'Giá vượt mức vô hiệu/SL tham chiếu; hủy kịch bản và đọc lại cấu trúc');
  }
  if(confirmed&&opts.confirm&&(prior.stage==='WATCH'||changed164(prior,confirmed))){
   const id=prior.stage==='WATCH'&&!changed164(prior,confirmed)?prev.id:hash164(confirmed);
   return mk('CONFIRMED',confirmed,id,{plan:confirmed,id,ended:false,near:true,touched:true},'Phản ứng tại vùng và dòng tiền đã xác nhận theo bộ đọc R16.3');
  }
  if(plan&&opts.watch&&prior.stage==='WATCH'&&changed164(prior,plan))return start(plan,'NEW','Vùng/Entry/TP/SL thay đổi đáng kể; thay thế kế hoạch trước');
  if(plan&&opts.watch&&prior.stage==='CONFIRMED'&&Math.abs(plan.anchor-prior.anchor)>=.25*Math.max(plan.atr,prior.atr)&&plan.closed>prior.closed)return start(plan,'NEW','Đã xuất hiện vùng cấu trúc mới; kế hoạch mới chưa xác nhận');
  if(prior.stage==='WATCH'&&opts.watch){
   const distance=Math.max(0,prior.lo-p,p-prior.hi);
   if(distance===0&&!prev.touched)return mk('TOUCH',prior,prev.id,{...prev,touched:true,near:true},'LIVE chạm vùng chờ; tiếp tục kiểm tra nến và dòng tiền');
   if(distance<=.5*prior.atr&&!prev.near)return mk('NEAR',prior,prev.id,{...prev,near:true},'LIVE tiến gần vùng chờ (trong 0,5 ATR); chưa xác nhận Entry');
  }
  return null;
 }
 const next=opts.watch&&plan?plan:opts.confirm&&confirmed?confirmed:null;
 if(!next)return null;
 if(prev?.ended&&prior&&!changed164(prior,next))return null;
 if(prev?.ended&&next.closed<(prev.endedAt||0))return null;
 return start(next,next.stage==='CONFIRMED'?'CONFIRMED':prev?'NEW':'WATCH',next.stage==='CONFIRMED'?'Đã có phản ứng và dòng tiền xác nhận':'Đã có kế hoạch Entry hợp lệ sau phí; không cần đợi dòng tiền xác nhận mới thông báo');
}
function id164(sym,key,e){return ['bot07','research164',sym,key,e.type,e.id].join(':')}
function text164(sym,e){
 const q=e.plan,f=v=>Number.isFinite(v)?Number(v.toPrecision(8)).toString():'—',names={WATCH:'KẾ HOẠCH CHỜ ENTRY',NEW:'KỊCH BẢN MỚI · THAY THẾ',NEAR:'GIÁ TIẾN GẦN',TOUCH:'GIÁ CHẠM VÙNG',CONFIRMED:'ENTRY XÁC NHẬN NGHIÊN CỨU',CANCEL:'HỦY KỊCH BẢN',SOS:'SOS · VÔ HIỆU'};
 return sym+'\nR16.4 · '+q.tf.toUpperCase()+' · '+(q.side===1?'🟢 LONG':'🔴 SHORT')+' · '+e.type+'\n'+names[e.type]+'\n'+(q.stage==='WATCH'?'CHƯA XÁC NHẬN ENTRY':'Đã xác nhận theo thuật toán, không phải lệnh khớp')+'\nLIVE '+f(e.live)+'\nVùng '+f(q.lo)+'–'+f(q.hi)+'\n🟡 Entry '+f(q.entry)+'\n'+q.targets.map((v,i)=>'🟢 TP'+(i+1)+' '+f(v)).join('\n')+'\n🔴 SL '+f(q.sl)+'\nRR giả định '+q.basket.toFixed(2)+' · CVD '+(Number.isFinite(q.flow)?q.flow.toFixed(2)+'%':'—')+'\nNguồn '+q.source+'\n'+e.why+'\nMã '+e.id+'\nCảnh báo nghiên cứu · không xác nhận khớp lệnh.';
}
function load164(store,sym){
 try{const o=JSON.parse(store.getItem('b07Lifecycle164:'+sym)||'{}');return new Map(Object.entries(o).filter(([key,x])=>/^(1m|3m|5m|15m|30m|1h|2h|4h|6h|8h|12h|1d):(-?1)$/.test(key)&&/^[a-f0-9]{8}$/.test(x?.id||'')&&x.plan?.tf===key.split(':')[0]&&x.plan?.side===+key.split(':')[1]&&x.plan.atr>0&&[x.plan.entry,x.plan.sl,x.plan.lo,x.plan.hi,x.plan.anchor,x.plan.invalid,x.plan.closed,x.plan.basket].every(Number.isFinite)&&Array.isArray(x.plan.targets)&&x.plan.targets.length&&x.plan.targets.every(Number.isFinite)))}catch{return new Map()}
}
const runtime164="function plan164(row,x,p,confirmed){\n const a=x?.atr,s=row?.side,an=row?.analysis,c=row?.candidate;\n if(![1,-1].includes(s)||!(a>0&&p>0)||!Number.isFinite(x.closedAt))return null;\n const z=confirmed?c?.z:an?.preliminary,zone=an?.zone;\n if(!z||!zone||!confirmed&&(!z.valid||/DỰ PHÒNG|VÔ HIỆU|TÌM VÙNG/.test(an.stage||'')))return null;\n const {entry,sl,targets}=z,lo=zone.lo,hi=zone.hi;\n if(![entry,sl,lo,hi].every(v=>Number.isFinite(v)&&v>0)||hi<lo||!Array.isArray(targets)||!targets.length||targets.length>3||targets.some((v,i)=>!Number.isFinite(v)||v<=0||s*(v-(i?targets[i-1]:entry))<=0)||s*(entry-sl)<=0||s*(p-sl)<=0)return null;\n const risk=s*(entry-sl),fee=entry*.0014,rrs=targets.map(v=>(s*(v-entry)-fee)/(risk+fee)),weights=targets.length===3?[.5,.3,.2]:targets.length===2?[.6,.4]:[1],basket=rrs.reduce((n,v,i)=>n+v*weights[i],0);\n if(rrs[0]<=0||basket<1-1e-9)return null;\n const anchor=(lo+hi)/2,invalid=anchor-s*.25*a;\n const kind=confirmed?c.kind:/SIDEWAY|CHUYỂN PHA/.test(an.view||'')?'SCALP':row.tf.endsWith('h')||row.tf==='1d'?'SWING':'SCALP';\n return {tf:row.tf,side:s,kind,entry,sl,targets:targets.slice(),rrs,basket,atr:a,lo,hi,anchor,invalid,source:an.source||'Cấu trúc',flow:Number.isFinite(confirmed?c.flow:row.flow)?(confirmed?c.flow:row.flow):null,confirmTF:confirmed?c.confirmTF:null,closed:Math.max(x.closedAt,confirmed?c.confirmClosed||0:0),stage:confirmed?'CONFIRMED':'WATCH'};\n}\nfunction hash164(p){\n const str=[p.tf,p.side,p.closed,p.lo,p.hi,p.entry,p.sl,...p.targets].map(v=>typeof v==='number'?Number(v.toPrecision(9)):v).join('|');let h=2166136261;for(let i=0;i<str.length;i++)h=Math.imul(h^str.charCodeAt(i),16777619);return (h>>>0).toString(16).padStart(8,'0');\n}\nfunction changed164(old,p){\n const d=.25*Math.max(old.atr,p.atr);\n return old.targets.length!==p.targets.length||Math.abs(old.anchor-p.anchor)>=d||Math.abs(old.entry-p.entry)>=d||Math.abs(old.sl-p.sl)>=d||p.targets.some((v,i)=>Math.abs(v-old.targets[i])>=d);\n}\nfunction event164(prev,plan,confirmed,x,p,opts){\n if(!x||!Number.isFinite(x.closedAt)||!(p>0))return null;\n const prior=prev?.plan,active=prior&&!prev.ended;\n const mk=(type,pl,id,next,why)=>({type,plan:pl,id,next,why,live:p});\n const start=(pl,type,why)=>{const id=hash164(pl);return mk(type,pl,id,{plan:pl,id,ended:false,near:false,touched:false},why)};\n const k=x.candles12?.at(-1);\n const freshClose=k?.closeAt===x.closedAt&&Number.isFinite(k.c);\n if(active){\n  const closeBreach=freshClose&&x.closedAt>prior.closed&&prior.side*(k.c-(prior.stage==='WATCH'?prior.invalid:prior.sl))<0;\n  const liveBreach=prior.side*(p-prior.sl)<=0;\n  const targetPassed=prior.stage==='CONFIRMED'&&freshClose&&x.closedAt>prior.closed&&prior.side*(k.c-prior.targets[0])>=0;\n  if(closeBreach||liveBreach||targetPassed){\n   const type=liveBreach&&opts.sos?'SOS':'CANCEL';\n   // A crossed stop before entry is invalidation, never a loss or a fill claim.\n   return mk(type,prior,prev.id,{...prev,ended:true,endedAt:x.closedAt},targetPassed?'Nến đã qua TP1 tham chiếu; dừng theo dõi, không xác nhận khớp lệnh':'Giá vượt mức vô hiệu/SL tham chiếu; hủy kịch bản và đọc lại cấu trúc');\n  }\n  if(confirmed&&opts.confirm&&(prior.stage==='WATCH'||changed164(prior,confirmed))){\n   const id=prior.stage==='WATCH'&&!changed164(prior,confirmed)?prev.id:hash164(confirmed);\n   return mk('CONFIRMED',confirmed,id,{plan:confirmed,id,ended:false,near:true,touched:true},'Phản ứng tại vùng và dòng tiền đã xác nhận theo bộ đọc R16.3');\n  }\n  if(plan&&opts.watch&&prior.stage==='WATCH'&&changed164(prior,plan))return start(plan,'NEW','Vùng/Entry/TP/SL thay đổi đáng kể; thay thế kế hoạch trước');\n  if(plan&&opts.watch&&prior.stage==='CONFIRMED'&&Math.abs(plan.anchor-prior.anchor)>=.25*Math.max(plan.atr,prior.atr)&&plan.closed>prior.closed)return start(plan,'NEW','Đã xuất hiện vùng cấu trúc mới; kế hoạch mới chưa xác nhận');\n  if(prior.stage==='WATCH'&&opts.watch){\n   const distance=Math.max(0,prior.lo-p,p-prior.hi);\n   if(distance===0&&!prev.touched)return mk('TOUCH',prior,prev.id,{...prev,touched:true,near:true},'LIVE chạm vùng chờ; tiếp tục kiểm tra nến và dòng tiền');\n   if(distance<=.5*prior.atr&&!prev.near)return mk('NEAR',prior,prev.id,{...prev,near:true},'LIVE tiến gần vùng chờ (trong 0,5 ATR); chưa xác nhận Entry');\n  }\n  return null;\n }\n const next=opts.watch&&plan?plan:opts.confirm&&confirmed?confirmed:null;\n if(!next)return null;\n if(prev?.ended&&prior&&!changed164(prior,next))return null;\n if(prev?.ended&&next.closed<(prev.endedAt||0))return null;\n return start(next,next.stage==='CONFIRMED'?'CONFIRMED':prev?'NEW':'WATCH',next.stage==='CONFIRMED'?'Đã có phản ứng và dòng tiền xác nhận':'Đã có kế hoạch Entry hợp lệ sau phí; không cần đợi dòng tiền xác nhận mới thông báo');\n}\nfunction id164(sym,key,e){return ['bot07','research164',sym,key,e.type,e.id].join(':')}\nfunction text164(sym,e){\n const q=e.plan,f=v=>Number.isFinite(v)?Number(v.toPrecision(8)).toString():'—',names={WATCH:'KẾ HOẠCH CHỜ ENTRY',NEW:'KỊCH BẢN MỚI · THAY THẾ',NEAR:'GIÁ TIẾN GẦN',TOUCH:'GIÁ CHẠM VÙNG',CONFIRMED:'ENTRY XÁC NHẬN NGHIÊN CỨU',CANCEL:'HỦY KỊCH BẢN',SOS:'SOS · VÔ HIỆU'};\n return sym+'\\nR16.4 · '+q.tf.toUpperCase()+' · '+(q.side===1?'🟢 LONG':'🔴 SHORT')+' · '+e.type+'\\n'+names[e.type]+'\\n'+(q.stage==='WATCH'?'CHƯA XÁC NHẬN ENTRY':'Đã xác nhận theo thuật toán, không phải lệnh khớp')+'\\nLIVE '+f(e.live)+'\\nVùng '+f(q.lo)+'–'+f(q.hi)+'\\n🟡 Entry '+f(q.entry)+'\\n'+q.targets.map((v,i)=>'🟢 TP'+(i+1)+' '+f(v)).join('\\n')+'\\n🔴 SL '+f(q.sl)+'\\nRR giả định '+q.basket.toFixed(2)+' · CVD '+(Number.isFinite(q.flow)?q.flow.toFixed(2)+'%':'—')+'\\nNguồn '+q.source+'\\n'+e.why+'\\nMã '+e.id+'\\nCảnh báo nghiên cứu · không xác nhận khớp lệnh.';\n}\nfunction load164(store,sym){\n try{const o=JSON.parse(store.getItem('b07Lifecycle164:'+sym)||'{}');return new Map(Object.entries(o).filter(([key,x])=>/^(1m|3m|5m|15m|30m|1h|2h|4h|6h|8h|12h|1d):(-?1)$/.test(key)&&/^[a-f0-9]{8}$/.test(x?.id||'')&&x.plan?.tf===key.split(':')[0]&&x.plan?.side===+key.split(':')[1]&&x.plan.atr>0&&[x.plan.entry,x.plan.sl,x.plan.lo,x.plan.hi,x.plan.anchor,x.plan.invalid,x.plan.closed,x.plan.basket].every(Number.isFinite)&&Array.isArray(x.plan.targets)&&x.plan.targets.length&&x.plan.targets.every(Number.isFinite)))}catch{return new Map()}\n}";
export function applyR164(html){
 const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error('R164 marker '+a.slice(0,100));return s.replace(a,()=>b)};
 html=one(html,'function plan160(w,r,all,p,now,s,sym){',runtime164+'\nfunction plan160(w,r,all,p,now,s,sym){');
 const a=html.indexOf('  if(st.researchSym160!==sym)'),b=html.indexOf('  // Optional transition alerts',a);
 if(a<0||b<a)throw Error('R164 dispatch marker');
 html=html.slice(0,a)+`  if(st.lifecycleSym164!==sym){let store=null;try{store=localStorage}catch{}st.lifecycle164=load164(store,sym);st.lifecycleSym164=sym}
  const mem=st.lifecycle164,save=()=>{try{localStorage.setItem('b07Lifecycle164:'+sym,JSON.stringify(Object.fromEntries(mem)))}catch{}};
  const fresh=contextRows13(st);for(const [tf,x] of st.zones)if(bot07Fresh13(x,tf,now,sym))fresh.set(tf,x);for(const [tf,x] of fresh)if(!bot07Fresh13(x,tf,now,sym))fresh.delete(tf);
  const cache=st.summary142,valid=cache?.sym===sym&&now-cache.at<=8000,rows=valid?cache.rows:[];
  for(const [key,v] of mem)if(!window.b07Allowed1320?.(v.plan.side,v.plan.tf,sym)){mem.delete(key);save()}
  const keys=[...new Set([...rows.map(r=>r.key),...mem.keys()])],offset=(st.cursor160||0)%Math.max(1,keys.length);
  for(let i=0;i<keys.length;i++){
   const ki=(offset+i)%keys.length,key=keys[ki],prev=mem.get(key),row=rows.find(r=>r.key===key),c=row?.candidate,tf=key.split(':')[0],side=+key.split(':')[1],x=fresh.get(tf);
   if(!x||!window.b07Allowed1320?.(side,tf,sym))continue;
   const same=valid&&row&&row.phase?.closed===x.closedAt;
   const plan=same?plan164(row,x,live.price,false):null;
   const ok=same&&c?.eligible&&on141(c.kind)&&c.closed===x.closedAt&&(!c.confirmTF||fresh.get(c.confirmTF)?.closedAt===c.confirmClosed)&&validCandidate151(c,live.price);
   const confirmed=ok?plan164(row,x,live.price,true):null;
   const e=event164(prev,plan,confirmed,x,live.price,{watch:planToggle07.checked,confirm:!!ok,sos:on141('SOS')});
   if(!e)continue;
   busy141=true;cursor141=(idx+1)%states.length;st.cursor160=ki+1;
   try{const id=id164(sym,key,e),result=await window.bot07Relay18.send(id,text164(sym,e));if(result==='SENT'||result==='DUP'){mem.set(key,e.next);save();if(result==='SENT')st.sent07=(st.sent07||0)+1;else st.dup07=(st.dup07||0)+1;st.lastTgR124={id,at:Date.now(),result};researchStatus141.textContent='R16.4 · '+sym+' '+key+' '+e.type+' · '+result;after141=Date.now()+2000}else{after141=Date.now()+10000;researchStatus141.textContent='R16.4 · Relay '+result}}catch{after141=Date.now()+15000;researchStatus141.textContent='R16.4 · lỗi gửi; thử lại'}finally{busy141=false}return;
  }
`+html.slice(b);
 // Include snapshot closed time even if the regime reader has no state.
 html=one(html,'range,flow:w.flow,phase:r,why,analysis,candidate:c||null','range,flow:w.flow,phase:r,closed164:w.at,why,analysis,candidate:c||null');
 html=one(html,'row.phase?.closed===x.closedAt','row.closed164===x.closedAt');
 html=one(html,"line('Vùng quan sát',r.analysis.zone?f(r.analysis.zone.lo)+'–'+f(r.analysis.zone.hi):'—');","line('Vùng quan sát',r.analysis.zone?f(r.analysis.zone.lo)+'–'+f(r.analysis.zone.hi):'—');if(r.analysis.zone&&Number.isFinite(s.price)){const z=r.analysis.zone,dist=Math.max(0,z.lo-s.price,s.price-z.hi);line('Khoảng cách LIVE',f(dist)+' · '+(dist/s.price*100).toFixed(2)+'%'+(dist===0?' · ĐANG TRONG VÙNG':''));}");
 html=html.replaceAll('R16.3 ADAPTIVE STRUCTURE','R16.4 LIVE REACTION').replaceAll('R16.3 · ADAPTIVE STRUCTURE','R16.4 · LIVE REACTION').replaceAll('R16.3 ·','R16.4 ·').replaceAll('R16.3:','R16.4:').replaceAll('cảnh báo R16.3','cảnh báo R16.4').replaceAll('regime163','regime164').replaceAll('b07Regime163:','b07Regime164:').replaceAll("body=e.text.replace('R15.1','R16.3')","body=e.text.replace('R15.1','R16.4')");
 return html;
}
export {plan164,event164,id164,text164,load164};
