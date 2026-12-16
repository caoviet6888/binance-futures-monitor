// BOT07 transport only. Never bypass confirmed life, live price, direction or relay dedup.
export function queueReasonR1511({kind,age,selected,allowed,phaseOK,fresh,valid,priceOK,terminal=false}){
 if(!selected||!allowed)return 'DROP_OFF';
 if(age>(kind==='plan'?600000:120000))return 'DROP_EXPIRED';
 if(terminal)return 'DROP_INVALID';
 if(!phaseOK)return 'WAIT_SCAN';
 if(kind==='sos')return 'READY';
 if(!fresh||!valid)return 'WAIT_SNAPSHOT';
 if(!priceOK)return 'WAIT_PRICE';
 return 'READY';
}
export function queueTestR1511(){
 const a={kind:'plan',age:150000,selected:true,allowed:true,phaseOK:true,fresh:true,valid:true,priceOK:true};
 for(const [patch,want] of [[{},'READY'],[{valid:false},'WAIT_SNAPSHOT'],[{fresh:false},'WAIT_SNAPSHOT'],[{phaseOK:false},'WAIT_SCAN'],[{priceOK:false},'WAIT_PRICE'],[{terminal:true},'DROP_INVALID'],[{selected:false},'DROP_OFF'],[{allowed:false},'DROP_OFF'],[{age:600001},'DROP_EXPIRED'],[{kind:'entry'},'DROP_EXPIRED'],[{kind:'sos',age:1000,valid:false,fresh:false,priceOK:false},'READY']])if(queueReasonR1511({...a,...patch})!==want)throw Error('R151.1 queue '+want);
 return true;
}
export function applyTelegram07QueueR1511(html){
 queueTestR1511();
 const start=html.indexOf('function pickR124(st,now){'),end=html.indexOf('function outsidePaint18(',start);
 // outsidePaint18 follows the dispatcher; helper lives inside the original BOT07 scope.
 if(start<0||end<=start)throw Error('R151.1 BOT07 dispatch markers');
 let part=html.slice(start,end);
 const one=(a,b)=>{if(part.split(a).length!==2)throw Error('R151.1 anchor '+a.slice(0,120));part=part.replace(a,()=>b)};
 const helper=queueReasonR1511.toString()+'\n'+String.raw`function tgQueueStateR1511(st,id,a,now){
 const [scope,kind,sym,tf,side,life]=String(id).split(':'),current=st.p.symbol.value,isSOS=a.kind==='sos';
 const row=!isSOS?st.stableR117?.get(current+'|'+tf+'|'+side):null;
 const terminal=!!(row&&row.lifeR18===life&&row.state==='HẾT HIỆU LỰC'||row?.lifeR18&&life&&row.lifeR18!==life);
 const selected=tgSelected07(st,isSOS?'sos':'trade');
 const allowed=isSOS||sym===current&&(!window.b07Allowed1320||window.b07Allowed1320(Number(side),tf,current))&&(a.kind!=='plan'||planToggle07.checked);
 return queueReasonR1511({kind:a.kind,age:now-a.at,selected,allowed,phaseOK:isSOS?sosMonitorR123(st):['loading','reading'].includes(st.phase),fresh:now-(st.validAtR124||0)<=20000,valid:!!st.validR124?.has(id)&&(isSOS||!!row&&row.lifeR18===life&&row.state==='ĐANG ĐƯỢC BỘ LỌC XÁC NHẬN'),priceOK:isSOS||tgPriceOK4911(a.body,st.priceLive,current,now),terminal});
 }
 function tgQueueLogR1511(st,id,state){if(!st.tgReasons1511)st.tgReasons1511=new Map();if(st.tgReasons1511.get(id)!==state){st.tgReasons1511.set(id,state);if(st.tgReasons1511.size>32)st.tgReasons1511.delete(st.tgReasons1511.keys().next().value);}}
 function tgQueuePruneR1511(st,id,a,now){const state=tgQueueStateR1511(st,id,a,now);tgQueueLogR1511(st,id,state);if(state.startsWith('DROP_')){st.alerts18.delete(id);st.drop4911=(st.drop4911||0)+1;}return state;}
 `+'\n';
 one("function pickR124(st,now){",helper+"function pickR124(st,now){");
 one("if(now-a.at>120000||!tgSelected07(st,a.kind==='sos'?'sos':'trade')){st.alerts18.delete(id);st.drop4911=(st.drop4911||0)+1;continue}","if(tgQueuePruneR1511(st,id,a,now)!=='READY')continue;");
 // The old prune deleted on one missing valid snapshot. Replace only this deletion loop.
 const prune=part.split('\n').filter(l=>l.includes('for(const [id,a] of st.alerts18)')&&l.includes('!sosOnly||a.kind')&&l.includes('!valid.has(id)'));
 if(prune.length!==1)throw Error('R151.1 prune marker '+prune.length);
 one(prune[0],"  for(const [id,a] of st.alerts18)if(!sosOnly||a.kind==='sos')tgQueuePruneR1511(st,id,a,now);");
 one("filter(([id,a])=>a.kind==='sos'||!sosOnly&&now-(st.validAtR124||0)<=20000&&valid.has(id)&&tgPriceOK4911(a.body,st.priceLive,st.p.symbol.value,now))","filter(([id,a])=>(!sosOnly||a.kind==='sos')&&tgQueueStateR1511(st,id,a,now)==='READY')");
 one("st.lastTgR124={id,at:Date.now(),result};","st.lastTgR124={id,at:Date.now(),result};tgQueueLogR1511(st,id,result);");
 html=html.slice(0,start)+part+html.slice(end);
 const diag="+' · bỏ '+(st.drop4911||0)+' · lỗi '";
 if(html.split(diag).length!==2)throw Error('R151.1 diag marker');
 html=html.replace(diag,()=>"+' · bỏ '+(st.drop4911||0)+' · nhật ký '+[...(st.tgReasons1511||new Map())].slice(-4).map(([id,r])=>id.split(':').slice(3,5).join('/')+' '+({WAIT_SNAPSHOT:'chờ snapshot',WAIT_PRICE:'chờ giá mới/hợp lệ',WAIT_SCAN:'chờ quét',DROP_OFF:'tắt lọc',DROP_EXPIRED:'quá hạn',DROP_INVALID:'hết hiệu lực',READY:'sẵn sàng',SENT:'đã gửi',DUP:'đã gửi trước'}[r]||r)).join(', ')+' · lỗi '");
 return html;
}
