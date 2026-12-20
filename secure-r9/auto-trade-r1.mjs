// AUTO TRADE R1. Paper simulation only; no exchange credentials or order endpoints.
export function paperMetricsR13(s,available,now){
 const open=s.orders.filter(o=>o.state==='OPEN'),wait=s.orders.filter(o=>o.state==='WAIT');
 const known=open.filter(o=>Number.isFinite(o.mark)&&o.mark>0),unknown=open.length-known.length;
 const stale=known.filter(o=>!Number.isFinite(o.lastTick)||now-o.lastTick>15000).length;
 const unreal=known.reduce((n,o)=>n+o.side*(o.mark-o.fill)*o.remaining,0);
 const used=open.reduce((n,o)=>n+o.margin*o.remaining/o.qty,0),pending=wait.reduce((n,o)=>n+o.margin,0);
 const notional=open.reduce((n,o)=>n+o.remaining*(Number.isFinite(o.mark)&&o.mark>0?o.mark:o.fill),0);
 return {open:open.length,wait:wait.length,closed:s.totalsR13.closed,used,pending,notional,available,balance:s.balance,unreal,equity:s.balance+unreal,unknown,stale,profit:s.totalsR13.profit,loss:s.totalsR13.loss,net:s.balance-s.initial,day:s.dayPnl,initial:s.initial,unreconciled:s.totalsR13.unreconciled};
}
export function tradeTelegramEventR14(s,o,kind,price,now){
 if(!s.tradeTG?.enabled||!['OPEN','CLOSE'].includes(kind))return;
 const cfg=s.tradeTG,id=['trade',kind.toLowerCase(),cfg.install,o.sym,o.id,o.created].join(':');
 if(cfg.queue.some(x=>x.id===id))return;
 const num=v=>Number.isFinite(v)?Number(v.toPrecision(8)).toString():'—',cash=v=>(v<0?'−':'+')+Math.abs(v).toFixed(2);
 const pnl=o.pnl,roi=o.margin>0?pnl/o.margin*100:0;
 const lines=[o.sym,'AUTO TRADE · PAPER · '+(kind==='OPEN'?'🟢 ĐÃ MỞ LỆNH':'🏁 ĐÃ ĐÓNG LỆNH'),'NGUỒN: '+(o.source==='bot10'?'BOT10 · '+(o.method||'—'):o.source==='bot07'?'BOT07':'CHƯA XÁC ĐỊNH'),(o.side===1?'🟢 LONG':'🔴 SHORT')+' · '+o.tf.toUpperCase()+' · x'+o.leverage+' · #'+o.id,'ENTRY: 🟡 '+num(o.fill),'SL: 🔴 '+num(o.sl),...o.targets.map((v,i)=>'TP'+(i+1)+': 🟢 '+num(v)),'Ký quỹ: '+num(o.margin)+' USDT','Khối lượng: '+num(o.qty)];
 if(kind==='CLOSE')lines.push('Giá đóng: '+num(price)+' · '+o.reason,(pnl>=0?'🟢':'🔴')+' PNL ròng: '+cash(pnl)+' USDT','ROI: '+cash(roi)+'%');
 else lines.push('Phí mở: '+cash(pnl)+' USDT');
 lines.push('Số dư ví: '+s.balance.toFixed(2)+' USDT','PNL ngày UTC: '+cash(s.dayPnl)+' USDT','Thời gian: '+new Date(now).toISOString(),'Mô phỏng · không phải giao dịch tiền thật.');
 cfg.queue.push({id,text:lines.join('\n'),at:now,attempt:0,next:now});
}
export function lockedPlanR18(prev,e,x,price,ok,now,why,step,quoteOK=ok){
 const A='ĐANG ĐƯỢC BỘ LỌC XÁC NHẬN',Z='HẾT HIỆU LỰC';
 const tf=prev?.tf||e?.tf||'',span=Number(tf.slice(0,-1))*({m:60000,h:3600000,d:86400000}[tf.slice(-1)]||0);
 const pendingOK=p=>p&&Number.isFinite(p.readAt)&&now>=p.readAt&&span>0&&now-p.readAt<=2*span+30000;
 const observeEntry=r=>{if(!r||r.state===Z||!quoteOK||!Number.isFinite(price)||price<=0)return r;const distance=r.side*(price-r.entry),tol=Math.max(r.entry*1e-8,.02*r.atr),phase=distance < -tol?'XUYÊN ENTRY':Math.abs(distance)<=tol?'CHẠM ENTRY':r.entrySeenR1513?'HỒI QUA ENTRY':'CHỜ ENTRY';const seen=r.entrySeenR1513||((phase==='XUYÊN ENTRY'||phase==='CHẠM ENTRY')?now:0);return {...r,entrySeenR1513:seen,entryPhaseR1513:phase,entryThroughR1513:r.entryThroughR1513||(phase==='XUYÊN ENTRY'?now:0),touched:r.touched||!!seen};};
 const retire=(r)=>{if(!r||r.state===Z)return r;r=observeEntry(r);const crossed=quoteOK&&Number.isFinite(price)&&price>0&&(r.side*(price-r.sl)<=0?'SL':r.side*(r.tp1-price)<=0?'TP1':null);const expired=span>0&&Number.isFinite(r.confirmedAtR1473||r.firstAt)&&now-(r.confirmedAtR1473||r.firstAt)>=5*span;return crossed||expired?{...r,state:Z,why:crossed?(r.touched?'Đã quan sát tới/xuyên Entry rồi tới/vượt '+crossed+' (không xác nhận khớp lệnh)':'Giá vượt '+crossed+' trước khi xác minh chạm Entry'):'Quá 5 nến chưa tái xác nhận',invalidAtR18:now,invalidClosedR18:x?.closedAt,pending:null}:r;};
 const valid=!!(ok&&e&&x&&[e.entry,e.tp1,e.sl,e.netRR,x.atr,price].every(v=>Number.isFinite(v)&&v>0)&&[1,-1].includes(e.side)&&e.netRR>=1.5&&e.side*(e.tp1-e.entry)>0&&e.side*(e.entry-e.sl)>0&&e.side*(e.tp1-price)>0&&e.side*(price-e.sl)>0);
 const sameZone=(old,cur)=>{
  const tol=.15*Math.max(old.atr||0,x?.atr||0);
  if(Math.abs(cur.entry-old.entry)<=tol)return true;
  const a=[old.fromLow,old.fromHigh],b=[cur.from?.low,cur.from?.high];
  if(![...a,...b].every(Number.isFinite)||a[0]>a[1]||b[0]>b[1])return false;
  return Math.max(a[0],b[0])-Math.min(a[1],b[1])<=tol;
 };
 const sameCandidate=(old,cur)=>!!(old&&cur&&old.side===cur.side&&['entry','sl'].every(k=>Number.isFinite(old[k])&&Number.isFinite(cur[k])&&Math.abs(old[k]-cur[k])<=.35*Math.max(old.atr||0,x.atr)));
 const pendingOf=(cur,extra={})=>({entry:cur.entry,tp1:cur.tp1,sl:cur.sl,side:cur.side,source:cur.sourceR115||'—',atr:x.atr,readAt:x.at,closedAt:x.closedAt,...extra});
 const confirmed=p=>p&&sameCandidate(p,e)&&Number.isFinite(x.at)&&x.at>p.readAt&&Number.isFinite(x.closedAt)&&Number.isFinite(p.closedAt)&&x.closedAt>p.closedAt;
 // Old snapshots are never sent as additional paper orders. Keep a bounded observation history.
 const archive=(prev?.archiveR1473||[]).slice(0,4).map(z=>{
  const checked=retire(z);if(!ok||checked.state===Z)return checked;
  const v=step(checked,null,x,price,ok,now,why);
  return v?.state===Z?{...z,state:Z,why:v.why,endedAt:now,touched:v.touched}:{...z,touched:v?.touched||z.touched,lastAt:now};
 });
 const make=(next,prior,extra)=>({...observeEntry(next),lifeR18:String(now)+'-'+String(x.closedAt),planR18:{...e,entry:next.entry,sl:next.sl,tp1:next.tp1,tp2:next.tp2,tp3:next.tp3},invalidAtR18:0,invalidClosedR18:null,zoneHeldR19:false,lockedReadAtR1473:x.at,confirmedAtR1473:now,confirmedClosedR152:x.closedAt,archiveR1473:extra,prior});
 if(!prev){const first=step(null,e,x,price,ok,now,why);return first?make(first,null,[]):null;}
 const checked=retire(prev);
 let r=step(checked,null,x,price,ok,now,why)||checked;
 r={...r,archiveR1473:archive};
 if(r.state!==Z){
  if(!ok)return {...r,state:'CHỜ DỮ LIỆU MỚI',pending:pendingOK(prev.pending)?prev.pending:null};
  const base={...r,state:A,lastAt:now,confirmedAtR1473:valid&&sameZone(r,e)&&x.closedAt>(prev.confirmedClosedR152??prev.closedAt)?now:(prev.confirmedAtR1473||prev.firstAt),confirmedClosedR152:valid&&sameZone(r,e)&&x.closedAt>(prev.confirmedClosedR152??prev.closedAt)?x.closedAt:(prev.confirmedClosedR152??prev.closedAt),why:'',pending:null};
  if(!valid)return {...base,pending:pendingOK(prev.pending)?prev.pending:null,why:'Kịch bản cũ còn trong biên · tiếp tục quét ứng viên'};
  if(sameZone(r,e))return {...base,pending:pendingOK(prev.pending)?prev.pending:null,why:'Cùng vùng Entry · giữ mốc đã khóa'};
  // A genuinely distinct zone may replace a still-valid primary; never require its TP/SL to be hit.
  // A return to a still-valid archived zone is not a new scenario.
  if(archive.some(z=>z.state!==Z&&sameZone(z,e)))return {...base,why:'Vùng đã ghi nhận trong lịch sử · không phát trùng'};
  const oldPending=pendingOK(prev.pending)?prev.pending:null,readAt=Number(x.at),newRead=Number.isFinite(readAt)&&readAt>(prev.lockedReadAtR1473||prev.firstAt||0);
  if(!newRead)return {...base,pending:oldPending,why:'Vùng khác · chờ biểu đồ mới'};
  if(confirmed(oldPending)){
   const next=step(null,e,x,price,ok,now,why);
   if(next&&next.state===A){
    const prior={entry:r.entry,tp1:r.tp1,tp2:r.tp2,tp3:r.tp3,sl:r.sl,netRR:r.netRR,side:r.side,tf:r.tf,source:r.source,atr:r.atr,fromLow:r.fromLow,fromHigh:r.fromHigh,closedAt:r.closedAt,firstAt:r.firstAt,lastAt:r.lastAt,touched:r.touched,state:'ĐÃ THAY THẾ',why:'Vùng mới qua hai nến đóng khác nhau · vùng cũ còn trong biên',lifeR18:r.lifeR18};
    return make(next,prior,[{...prior,state:'THEO DÕI VÙNG CŨ',why:'Không còn là kịch bản chính',lastAt:now},...archive].slice(0,4));
   }
  }
  const pending=oldPending&&sameCandidate(oldPending,e)&&Number.isFinite(oldPending.closedAt)?oldPending:pendingOf(e);
  return {...base,pending,why:'Có cấu trúc mới · chờ nến đóng khác; giữ Entry cũ'};
 }
 if(!r.invalidAtR18)r={...r,invalidAtR18:now,invalidClosedR18:x?.closedAt};
 // An ended plan is immutable, not a permanent ban on a price area. A genuinely new pivot must postdate retirement.
 const pivot=e?.from?.t,oldPivot=r.planR18?.from?.t,retiredAt=r.invalidClosedR18;
 const newStructure=valid&&Number.isFinite(pivot)&&Number.isFinite(retiredAt)&&pivot>retiredAt&&(!Number.isFinite(oldPivot)||pivot>oldPivot)&&Number.isFinite(x.closedAt)&&x.closedAt>=pivot;
 if(e&&sameZone(r,e)&&!newStructure)return {...r,pending:null,zoneHeldR19:true};
 if(newStructure&&sameZone(r,e)){
  const p=pendingOK(prev.pending)?prev.pending:null;
  if(p?.rearmR1513===pivot&&sameCandidate(p,e)&&x.closedAt>p.closedAt&&x.at>p.readAt){const next=step(null,e,x,price,ok,now,why);if(next?.state===A)return make(next,{...r,why:'Cấu trúc mới sau khi kịch bản cũ hết hiệu lực · hai nến đóng'},archive);}
  return {...r,zoneHeldR19:false,pending:p?.rearmR1513===pivot&&sameCandidate(p,e)?p:{entry:e.entry,sl:e.sl,tp1:e.tp1,side:e.side,source:e.sourceR115||'—',atr:x.atr,readAt:x.at,closedAt:x.closedAt,rearmR1513:pivot}};
 }
 // Preserve a distinct candidate through missing reads, but never publish from stale data.
 const p=pendingOK(prev.pending)?prev.pending:null;
 if(!valid)return {...r,pending:p};
 if(confirmed(p)){
  const next=step(null,e,x,price,ok,now,why);
  if(next?.state===A)return make(next,{...r,pending:null},[{...r,pending:null,archiveR1473:undefined,prior:undefined},...archive].slice(0,4));
 }
 return {...r,pending:p&&sameCandidate(p,e)?p:pendingOf(e),zoneHeldR19:false};
}
export function paperEngineR1(saved={},notify=tradeTelegramEventR14){
 const sources=['bot07','bot10'],frames=['1m','3m','5m','15m','30m','1h','2h','4h','6h','8h','12h','1d'];
 const s={balance:1000,initial:1000,maxNotional:100,riskPct:1,lossPct:20,fee:.0005,enabled:false,selected:sources.slice(),orders:[],seen:{},seq:0,day:'',dayStart:1000,dayPnl:0,blocked:'',...saved,enabled:false,selected:Array.isArray(saved.selected)&&saved.sourceSchemaR148===1?sources.filter(x=>saved.selected.includes(x)):sources.slice(),sourceSchemaR148:1,leverage:100,mmr:.004,lossPct:20};
 delete s.maxOpen;
 s.tradeFrames=Array.isArray(s.tradeFrames)?frames.filter(tf=>s.tradeFrames.includes(tf)):frames.slice();
 for(const o of s.orders){if(!o.leverage){o.leverage=1;o.margin=o.qty*o.entry;o.mode='LIMIT'}if(o.state==='WAIT'){o.scanRequired=true;o.scanOK=false}}
 if(!s.totalsR13){const events=s.orders.flatMap(o=>o.log||[]),profit=events.reduce((n,e)=>n+Math.max(0,Number(e.pnl)||0),0),loss=events.reduce((n,e)=>n+Math.max(0,-(Number(e.pnl)||0)),0);s.totalsR13={profit,loss,closed:s.orders.filter(o=>o.state==='CLOSED').length,unreconciled:s.balance-s.initial-(profit-loss)}}
 const sourceLabel=o=>sources.includes(o.source)?o.source:'legacy';
 const empty=()=>({fills:0,closed:0,wins:0,losses:0,flat:0,net:0});
 if(!s.sourceTotalsR148){s.sourceTotalsR148={bot07:empty(),bot10:empty(),legacy:empty()};for(const o of s.orders){const v=s.sourceTotalsR148[sourceLabel(o)];v.net+=Number(o.pnl)||0;if(o.state==='OPEN'||o.state==='CLOSED')v.fills++;if(o.state==='CLOSED'){v.closed++;v[o.pnl>0?'wins':o.pnl<0?'losses':'flat']++}}s.sourceBaselineR148=s.balance-s.initial-Object.values(s.sourceTotalsR148).reduce((n,v)=>n+v.net,0)}
 const totalsFor=o=>s.sourceTotalsR148[sourceLabel(o)]||(s.sourceTotalsR148[sourceLabel(o)]=empty());
 if(!s.tradeTG)s.tradeTG={enabled:false,install:'',queue:[],sent:0,failed:0,last:''};
 const active=o=>o.state==='WAIT'||o.state==='OPEN';
 const day=t=>new Date(t).toISOString().slice(0,10);
 const roll=t=>{if(s.day!==day(t)){s.day=day(t);s.dayStart=s.balance;s.dayPnl=0;s.blocked=''}};
 const fresh=(q,sym,now)=>q&&q.sym===sym&&Number.isFinite(q.at)&&q.at<=now+1000&&now-q.at<=15000&&Number.isFinite(q.price)&&q.price>0;
 const lifeId=e=>typeof e.lifeR18==='string'&&/^\d+-\d+$/.test(e.lifeR18)?e.lifeR18:null;
 const key=(source,sym,e)=>[source,sym,e.tf,e.side,...(lifeId(e)?['life',lifeId(e)]:[e.entry,e.sl,e.tp1,e.tp2,e.tp3].map(v=>Number.isFinite(v)?Number(v.toPrecision(7)):'-'))].join('|');
 const validLane=e=>!!(e&&[1,-1].includes(e.side)&&typeof e.tf==='string'&&/^\d+[mhd]$/.test(e.tf));
 const laneKey=(sym,e,source=e.source||'bot07')=>[source,sym,e.tf,e.side].join('|');
 function planError(e){
  if(!validLane(e))return 'Hướng / khung không hợp lệ';
  for(const k of ['entry','sl','tp1'])if(!Number.isFinite(e[k])||e[k]<=0)return k.toUpperCase()+' không hợp lệ';
  if(e.side*(e.entry-e.sl)<=0)return 'SL sai hướng';
  if(e.side*(e.tp1-e.entry)<=0)return 'TP1 sai hướng';
  if(e.tp2!=null&&(!Number.isFinite(e.tp2)||e.tp2<=0||e.side*(e.tp2-e.tp1)<=0))return 'TP2 sai giá / thứ tự';
  if(e.tp3!=null&&(e.tp2==null||!Number.isFinite(e.tp3)||e.tp3<=0||e.side*(e.tp3-e.tp2)<=0))return 'TP3 sai giá / thứ tự hoặc thiếu TP2';
  return '';
 }
 const targetsOf=e=>[e.tp1,...(e.tp2==null?[]:[e.tp2]),...(e.tp3==null?[]:[e.tp3])];
 const samePrices=(o,e)=>!planError(e)&&o.entry===e.entry&&o.sl===e.sl&&o.targets.length===targetsOf(e).length&&o.targets.every((v,i)=>v===targetsOf(e)[i]);
 const gapAllowance=e=>Math.min(Math.abs(e.entry-e.sl)*.1,e.entry*.0005);
 const unitRisk=(entry,sl,opening=true)=>Math.abs(entry-sl)+(sl+(opening?entry:0))*s.fee;
 const riskOf=o=>{if(!active(o))return 0;const entry=o.state==='OPEN'?o.fill:o.entry+o.side*gapAllowance(o);const qty=o.state==='OPEN'?o.remaining:o.qty;return Math.max(0,qty*unitRisk(entry,o.sl,o.state==='WAIT'))};
 const dailyCap=()=>Math.max(0,s.dayStart*.2);
 const usedRisk=()=>s.orders.reduce((n,o)=>n+riskOf(o),0);
 const riskRemaining=()=>Math.max(0,dailyCap()-Math.max(0,-s.dayPnl)-usedRisk());
 const cashRemaining=()=>Math.max(0,available()-Math.max(0,s.balance*.1));
 const allocation=()=>({cap:dailyCap(),used:usedRisk(),remaining:riskRemaining(),reserve:Math.max(0,s.balance*.1),cash:cashRemaining()});
 const invalidFor=(meta,e)=>Array.isArray(meta.invalid)&&meta.invalid.some(x=>x.tf===e.tf&&x.side===e.side&&(!x.lifeR18||!e.lifeR18||x.lifeR18===e.lifeR18));
 const reserved=o=>o.state==='WAIT'?o.margin+o.qty*o.entry*s.fee*2:o.state==='OPEN'?o.margin*o.remaining/o.qty+o.remaining*o.fill*s.fee:0;
 const available=()=>Math.max(0,s.balance-s.orders.reduce((n,o)=>n+reserved(o),0));
 const trim=now=>{for(const k of Object.keys(s.seen))if(now-s.seen[k]>86400000)delete s.seen[k];const closed=s.orders.filter(o=>!active(o));if(closed.length>300)s.orders=s.orders.filter(active).concat(closed.slice(-300))};
 const event=(o,t,kind,price,qty,pnl)=>{o.log.push({t,kind,price,qty,pnl});o.updated=t;totalsFor(o).net+=pnl;if(kind==='FILL')totalsFor(o).fills++;if(pnl>0)s.totalsR13.profit+=pnl;else if(pnl<0)s.totalsR13.loss-=pnl};
 const halt=()=>!!(s.day&&s.haltDay===s.day)||s.dayPnl<=-dailyCap()||s.balance<=0;
 const trip=()=>{s.haltDay=s.day;s.blocked='Chạm giới hạn lỗ ngày UTC 20%';};
 function realize(o,price,qty,t,kind){
  qty=Math.min(o.remaining,qty);if(!(qty>0))return;
  const gross=o.side*(price-o.fill)*qty-price*qty*s.fee;const net=o.leverage===100?Math.max(gross,-o.margin*qty/o.qty):gross;
  o.remaining=Math.max(0,o.remaining-qty);o.pnl+=net;s.balance+=net;s.dayPnl+=net;
  event(o,t,kind,price,qty,net);
  if(o.remaining<=o.qty*1e-8){o.remaining=0;o.state='CLOSED';o.reason=kind;s.seen[o.key]=t;s.totalsR13.closed++;const total=totalsFor(o);total.closed++;total[o.pnl>0?'wins':o.pnl<0?'losses':'flat']++;notify(s,o,'CLOSE',price,t)}
 }
 function cancel(o,t,why){o.state='CANCEL';o.reason=why;s.seen[o.key]=t;event(o,t,why,null,0,0)}
 function stop(t){s.enabled=false;for(const o of s.orders.filter(o=>o.state==='WAIT'))cancel(o,t,'PAUSE');return true}
 function start(t){roll(t);if(halt()){trip();return false}s.enabled=true;s.blocked='';return true}
 function setFrames(values,now){
  if(!Array.isArray(values))return false;
  s.tradeFrames=frames.filter(tf=>values.includes(tf));
  for(const o of s.orders.filter(o=>o.state==='WAIT'&&!s.tradeFrames.includes(o.tf)))cancel(o,now,'TRADE FRAME OFF');
  return true
 }
 function ingest(source,sym,candidates,q,now){
  if(!s.enabled||!s.selected.includes(source)||!sources.includes(source)||!fresh(q,sym,now)||!/^[A-Z0-9_]{2,30}USDT$/.test(sym))return 0;
  roll(now);trim(now);if(halt()){stop(now);trip();return 0}
  const eligible=[],batchKeys=new Set();
  for(const e of candidates){
   if(planError(e)||!s.tradeFrames.includes(e.tf)||e.side*(q.price-e.sl)<=0||e.side*(e.tp1-q.price)<=0)continue;
   const k=key(source,sym,e),existing=s.orders.find(o=>active(o)&&o.key===k);
   if(existing){if(existing.state==='WAIT'&&samePrices(existing,e))existing.lastSignal=now;continue}
   const unresolved=s.orders.some(o=>active(o)&&laneKey(o.sym,o)===laneKey(sym,e,source)&&(!lifeId(e)||!o.lifeR18||o.state==='WAIT'));
   if(unresolved||s.seen[k]||batchKeys.has(k))continue;
   batchKeys.add(k);eligible.push(e);
  }
  let count=0;
  for(let i=0;i<eligible.length;i++){
   const e=eligible[i],side=e.side,entry=e.entry,sl=e.sl,k=key(source,sym,e);
   if(s.orders.some(o=>o.state==='WAIT'&&laneKey(o.sym,o)===laneKey(sym,e,source)))continue;
   // Reserve capital and risk for unoccupied BOT07 lanes, not a fixed number of orders.
   const occupied=new Set(s.orders.filter(active).map(o=>laneKey(o.sym,o))).size;
   const slots=Math.max(1,eligible.length-i,(s.selected.includes('bot10')?8:3)*s.tradeFrames.length*2-occupied);
   const budget=Math.min(s.maxNotional,cashRemaining()/slots),riskBudget=Math.min(s.balance*s.riskPct/100,riskRemaining()/slots);
   const worstEntry=entry+side*gapAllowance(e),cashPrice=Math.max(entry,worstEntry);
   const qty=Math.min(budget/(cashPrice*(1/s.leverage+2*s.fee)),riskBudget/unitRisk(worstEntry,sl));
   if(!Number.isFinite(qty)||qty<=0||qty*entry/s.leverage<.01)continue;
   const targets=targetsOf(e),weights=targets.length===3?[.5,.3,.2]:targets.length===2?[.6,.4]:[1];
   const o={id:++s.seq,key:k,lifeR18:lifeId(e),source,method:source==='bot10'?e.method:null,sym,tf:e.tf,side,entry,sl,targets,weights,qty,remaining:qty,state:'WAIT',created:now,lastSignal:now,updated:now,fill:null,pnl:0,next:0,log:[],lastTick:0,leverage:s.leverage,margin:qty*entry/s.leverage,mode:side*(q.price-entry)>=0?'LIMIT':'STOP',scanRequired:false,scanOK:false};
   event(o,now,'PLAN',entry,qty,0);s.orders.push(o);s.seen[k]=now;count++;
  }
  return count;
 }
 function snapshot07(sym,plans,q,now,meta={}){
  const list=(Array.isArray(plans)?plans:[]).filter(validLane),live=meta.active===true&&fresh(q,sym,now);
  const accepted=live?list.filter(e=>!planError(e)&&!invalidFor(meta,e)&&s.tradeFrames.includes(e.tf)&&e.side*(q.price-e.sl)>0&&e.side*(e.tp1-q.price)>0):[];
  const keys=new Set(accepted.map(e=>key('bot07',sym,e)));
  let changed=false;
  for(const o of s.orders.filter(o=>o.source==='bot07'&&o.sym===sym&&o.state==='WAIT')){
   const before=o.scanOK;o.scanRequired=true;
   const lane=accepted.find(e=>e.tf===o.tf&&e.side===o.side);
   if(live&&lane&&lifeId(lane)&&!o.lifeR18&&samePrices(o,lane)){o.lifeR18=lifeId(lane);o.key=key('bot07',sym,lane);s.seen[o.key]=now;changed=true}
   const exact=live&&accepted.some(e=>key('bot07',sym,e)===o.key&&samePrices(o,e));
   const conflict=live&&list.some(e=>e.tf===o.tf&&e.side===o.side&&(!o.lifeR18||lifeId(e)===o.lifeR18)&&!samePrices(o,e));
   if(meta.active===false||invalidFor(meta,o)||(live&&lane&&lifeId(lane)&&o.lifeR18&&lifeId(lane)!==o.lifeR18&&!exact)){
    const why=meta.invalid?.find(x=>x.tf===o.tf&&x.side===o.side&&(!x.lifeR18||!o.lifeR18||x.lifeR18===o.lifeR18))?.why;cancel(o,now,meta.active===false?'BOT07 PAUSE':why&&/TP1/.test(why)?'MISSED ENTRY / TP1':'BOT07 INVALID / REPLACED');changed=true
   }else if(exact){o.scanOK=true;o.lastSignal=now}
   else {o.scanOK=false;o.waitWhy=conflict?'BOT07 lệch thông số đã khóa · chờ xác nhận đúng':'BOT07 chờ snapshot xác nhận mới'}
   if(before!==o.scanOK)changed=true
  }
  const n=live?ingest('bot07',sym,accepted,q,now):0;
  for(const o of s.orders.filter(o=>o.source==='bot07'&&o.sym===sym&&o.state==='WAIT'&&accepted.some(e=>key('bot07',sym,e)===o.key&&samePrices(o,e)))){o.scanRequired=true;o.scanOK=true;o.lastSignal=now}
  const rows=list.map(e=>{
   const k=key('bot07',sym,e),o=s.orders.find(x=>x.key===k&&active(x)),same=s.orders.find(x=>active(x)&&laneKey(x.sym,x)===laneKey(sym,e,'bot07')&&(!x.lifeR18||!lifeId(e)||x.lifeR18===lifeId(e)));
   const err=planError(e),conflict=same&&!samePrices(same,e);
   const status=err?'TỪ CHỐI · '+err:conflict?'TỪ CHỐI · lệch Entry/TP/SL đã khóa':!s.tradeFrames.includes(e.tf)?'KHUNG TRADE TẮT':!live?'CHỜ DỮ LIỆU':invalidFor(meta,e)?'BOT07 HẾT HIỆU LỰC':!keys.has(k)?'GIÁ NGOÀI KỊCH BẢN':o?(o.state==='OPEN'?'ĐÃ KHỚP':o.mode==='STOP'?'CHỜ STOP ENTRY':'CHỜ LIMIT ENTRY'):same?'CHỜ XÁC NHẬN ĐỊNH DANH':!s.enabled?'AUTO TẮT':s.seen[k]?'ĐÃ XỬ LÝ':'CHỜ VỐN / NGÂN SÁCH RỦI RO';
   return {tf:e.tf,side:e.side,entry:e.entry,tp1:e.tp1,tp2:e.tp2,tp3:e.tp3,sl:e.sl,rr:e.netRR,status}
  });
  return {n,changed:changed||n>0,rows,live,frames:Array.isArray(meta.frames)?frames.filter(tf=>meta.frames.includes(tf)):null}
 }
 function snapshot10(sym,tf,plans,q,now){
  if(!frames.includes(tf)||!/^[A-Z0-9_]{2,30}USDT$/.test(sym)||!fresh(q,sym,now))return {n:0,changed:false,rows:[],live:false};
  const list=(Array.isArray(plans)?plans:[]).filter(e=>e&&e.tf===tf&&['FAST','SWING'].includes(e.method)&&!e.provisional&&Number.isSafeInteger(e.pivot)&&Number.isSafeInteger(e.previousPivot)&&e.pivot>e.previousPivot&&e.previousPivot>0&&Number.isFinite(e.netRR)&&e.netRR>=1.5).map(e=>({...e,lifeR18:e.pivot+'-'+e.previousPivot}));
  const accepted=list.filter(e=>!planError(e)&&s.tradeFrames.includes(tf)&&e.side*(q.price-e.sl)>0&&e.side*(e.tp1-q.price)>0);
  let changed=false;
  for(const o of s.orders.filter(o=>o.source==='bot10'&&o.sym===sym&&o.tf===tf&&o.state==='WAIT')){
   const exact=accepted.some(e=>key('bot10',sym,e)===o.key&&samePrices(o,e));
   if(!exact){cancel(o,now,'BOT10 INVALID / NO FRESH CONFIRMATION');changed=true}
   else{o.lastSignal=now;o.scanRequired=true;o.scanOK=true}
  }
  const n=ingest('bot10',sym,accepted,q,now);
  for(const o of s.orders.filter(o=>o.source==='bot10'&&o.sym===sym&&o.tf===tf&&o.state==='WAIT'&&accepted.some(e=>key('bot10',sym,e)===o.key&&samePrices(o,e)))){o.scanRequired=true;o.scanOK=true;o.lastSignal=now}
  return {n,changed:changed||n>0,live:true,rows:list.map(e=>{const o=s.orders.find(o=>o.key===key('bot10',sym,e)&&active(o));return {...e,status:o?o.state==='OPEN'?'ĐÃ KHỚP':'CHỜ ENTRY':!s.tradeFrames.includes(tf)?'KHUNG TRADE TẮT':!s.enabled||!s.selected.includes('bot10')?'NGUỒN / AUTO TẮT':'CHỜ VỐN / ĐÃ XỬ LÝ / GIÁ NGOÀI BIÊN'}})};
 }
 function pauseSource10(now){let n=0;for(const o of s.orders.filter(o=>o.source==='bot10'&&o.state==='WAIT')){cancel(o,now,'BOT10 PAUSE');n++}return n}
 function tick(sym,price,at,now,aggId){
  if(!fresh({sym,price,at},sym,now))return false;
  roll(now);let changed=false;
  for(const o of s.orders.filter(o=>active(o)&&o.sym===sym)){
   const seq=Number(aggId),hasSeq=aggId!=null&&Number.isSafeInteger(seq)&&seq>=0;
   if(at<o.lastTick||at<o.created||(hasSeq&&Number.isSafeInteger(o.lastAggId)&&seq<=o.lastAggId)||(!hasSeq&&at===o.lastTick&&price===o.mark))continue;
   if(hasSeq)o.lastAggId=seq;o.lastTick=at;o.mark=price;
   if(o.state==='WAIT'){
    if(!s.tradeFrames.includes(o.tf)){cancel(o,now,'TRADE FRAME OFF');changed=true;continue}
    if(!s.enabled||halt()||now-o.lastSignal>(o.source==='bot10'?150000:120000)||now-o.created>1800000){cancel(o,now,'EXPIRED / PAUSE');changed=true;continue}
    if(o.side*(price-o.sl)<=0||o.side*(o.targets[0]-price)<=0){cancel(o,now,o.side*(price-o.sl)<=0?'SL BEFORE FILL':'MISSED ENTRY / TP1');changed=true;continue}
    if(o.scanRequired&&!o.scanOK){o.waitWhy=o.waitWhy?.startsWith('BOT07 lệch')?o.waitWhy:'CHỜ XÁC NHẬN SAU KHÔI PHỤC';continue}
    const hit=o.mode==='STOP'?o.side*(price-o.entry)>=0:o.side*(price-o.entry)<=0;
    o.waitWhy=hit?'ENTRY ĐÃ CHẠM':'CHỜ GIÁ CHẠM ENTRY';
    if(hit){
     if(o.mode==='STOP'&&Math.abs(price-o.entry)>Math.min(Math.abs(o.entry-o.sl)*.1,o.entry*.0005)){cancel(o,now,'ENTRY GAP / NO CHASE');changed=true;continue}
     const fill=o.mode==='STOP'?price:o.entry,fee=fill*o.qty*s.fee;
     const required=fill*o.qty*(1/o.leverage+2*s.fee);
     if(required>available()+reserved(o)+1e-8||Math.max(0,-s.dayPnl)+usedRisk()-riskOf(o)+o.qty*unitRisk(fill,o.sl)>dailyCap()+1e-8){cancel(o,now,'RISK / CASH AT FILL');changed=true;continue}
     o.margin=fill*o.qty/o.leverage;
     o.state='OPEN';o.fill=fill;o.pnl=-fee;s.balance-=fee;s.dayPnl-=fee;event(o,now,'FILL',fill,o.qty,-fee);notify(s,o,'OPEN',fill,now);changed=true;
    }
   }
   if(o.state==='OPEN'){
    if(o.leverage===100){const liq=o.fill*(1-o.side*(1/o.leverage-s.mmr-s.fee));const slFirst=o.side*(o.sl-liq)>0;if(slFirst&&o.side*(price-o.sl)<=0){realize(o,price,o.remaining,now,'SL');changed=true;continue}if(o.side*(price-liq)<=0){realize(o,price,o.remaining,now,'LIQ EST');changed=true;continue}}
    if(o.side*(price-o.sl)<=0){realize(o,price,o.remaining,now,'SL');changed=true;continue}
    while(o.next<o.targets.length&&o.side*(price-o.targets[o.next])>=0){const i=o.next++,amount=i===o.targets.length-1?o.remaining:o.qty*o.weights[i];realize(o,o.targets[i],amount,now,'TP'+(i+1));changed=true}
   }
  }
  if(halt()&&s.enabled){stop(now);trip();changed=true}
  return changed;
 }
 function expire(now){let n=0;for(const o of s.orders.filter(o=>o.state==='WAIT'))if(!s.enabled||now-o.lastSignal>(o.source==='bot10'?150000:120000)||now-o.created>1800000){cancel(o,now,'EXPIRED / PAUSE');n++}return n}
 function configure(v){
  if(s.orders.some(active)||s.enabled)return false;
  for(const [k,min,max] of [['maxNotional',1,100000],['riskPct',.1,5]])if(Number.isFinite(v[k]))s[k]=Math.min(max,Math.max(min,v[k]));
  if(Array.isArray(v.selected))s.selected=sources.filter(x=>v.selected.includes(x));return true;
 }
 return {s,start,stop,ingest,snapshot07,snapshot10,pauseSource10,tick,expire,configure,active,available,frames,setFrames,allocation,riskOf};
}
export function paperUIR1(make,metrics,notify){
 const key='viet-auto-paper-r1';let saved={};try{saved=JSON.parse(localStorage.getItem(key)||'{}')}catch{}
 const engine=make(saved,notify),s=engine.s,tg=s.tradeTG;if(!/^[a-f0-9]{32}$/.test(tg.install||'')){tg.install=Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('')}let tgBusy=false,tgNote='';let note='',lastPaint=0,host=null,launch=null,storageOK=true;let tradePanelOpenR182=true;try{tradePanelOpenR182=localStorage.getItem('vietTradePanelOpenR182')!=='0'}catch{}const sockets=new Map(),inbox=new Map(),tradeQuotes=new Map(),retryAt=new Map(),sharedAt=new Map();
 function save(){try{localStorage.setItem(key,JSON.stringify(s));storageOK=true}catch{storageOK=false;note='Không lưu được nhật ký; dừng mở lệnh mới';engine.stop(Date.now())}}
 const f=v=>Number.isFinite(v)?Number(v.toPrecision(8)).toString():'—',money=v=>Number(v).toFixed(2),names={main:'01 Chính',macd:'02 MACD',ema:'03 EMA',smartmacd:'04 Smart MACD',smartema:'05 Smart EMA',boll:'06 BOLL',bot07:'07 BTC / ETH / XAU',bot10:'10 RSI / MACD / CVD'};
 function feed(source,sym,plans,live,now,meta){
  if(source!=='bot07')return 0;const r=engine.snapshot07(sym,plans,live,now,meta);inbox.set(sym,{at:now,...r});if(r.changed){save();syncSockets();paint(true)}else paint(false);return r.n
 }
 function feed10(sym,tf,plans,live,now){const r=engine.snapshot10(sym,tf,plans,live,now);inbox.set('BOT10 '+sym+' '+tf,{at:now,sym,source:'bot10',...r});if(r.changed){save();syncSockets();paint(true)}else paint(false);return r.n}
 function pauseSource10(){for(const v of inbox.values())if(v.source==='bot10')v.live=false;if(engine.pauseSource10(Date.now())){save();syncSockets();paint(true)}}
 function tradeKey(){try{return localStorage.getItem('vrPrivateRelay07.v4')||''}catch{return ''}}
 async function tradeRequest(path,data){
  const key=tradeKey();if(!/^[a-f0-9]{64}$/i.test(key))throw Error('Thiếu Relay Key BOT07; nhập tại Telegram 07');
  const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),16000);
  try{const r=await fetch('/relaytrade/'+path,{method:'POST',headers:{'Content-Type':'application/json','X-Relay-Key':key},body:JSON.stringify(data),credentials:'same-origin',redirect:'error',cache:'no-store',signal:ctl.signal});let x;try{x=await r.json()}catch{throw Error('Relay Trade không trả JSON')};return {status:r.status,...x}}
  finally{clearTimeout(timer)}
 }
 async function tradeFlush(){
  if(!tg.enabled||tgBusy||!storageOK||!tg.queue.length)return;
  const item=tg.queue[0],now=Date.now();
  if(now-item.at>23*3600000){tg.queue.shift();tg.failed++;tg.last='Hết hạn tin '+item.id;save();return}
  if(item.next>now)return;tgBusy=true;
  try{
   if(!/^[a-f0-9]{64}$/i.test(tradeKey())){tgNote='Thiếu Relay Key BOT07';item.next=now+15000;return}
   item.attempt++;item.next=now+15000;save();if(!storageOK)return;
   const r=await tradeRequest('alert',{id:item.id,text:item.text});
   if(r.status===200&&r.ok===true){if(tg.queue[0]?.id===item.id)tg.queue.shift();tg.sent++;tg.last=(r.duplicate?'Đã gửi trước đó':'Đã gửi')+' · '+new Date().toLocaleTimeString();tgNote=''}
   else if(r.code==='TRADE_UNKNOWN'){if(tg.queue[0]?.id===item.id)tg.queue.shift();tg.failed++;tg.last='Không xác định đã gửi: '+item.id;tgNote='Không tự gửi lại để tránh trùng'}
   else if(r.status===400||r.status===413){if(tg.queue[0]?.id===item.id)tg.queue.shift();tg.failed++;tg.last='Tin không hợp lệ: '+item.id;tgNote=r.error||'Lỗi dữ liệu'}
   else{item.next=Date.now()+(r.status===429?60000:15000);tgNote=r.error||'HTTP '+r.status}
  }catch(e){item.next=Date.now()+15000;tgNote=String(e?.message||e)}finally{tgBusy=false;save();paint(true)}
 }
 let tradeRev146=0;async function autoTradeTelegram146(){const rev=++tradeRev146,k=tradeKey();if(!/^[a-f0-9]{64}$/i.test(k)||tgBusy)return;tgBusy=true;tg.enabled=false;try{const r=await tradeRequest('status',{});if(rev===tradeRev146&&tradeKey()===k){tg.enabled=r.ok===true;tgNote=tg.enabled?'Đã tự xác thực Relay Trade':r.error||'HTTP '+r.status;}}catch(e){tgNote=String(e?.message||e)}finally{tgBusy=false;save();paint(true)}}
 async function tradeTest(){if(tgBusy)return;tgBusy=true;try{const r=await tradeRequest('status',{});tgNote=r.ok?'Đã xác minh Relay Trade · chưa gửi tin thử':r.error||'HTTP '+r.status}catch(e){tgNote=String(e?.message||e)}finally{tgBusy=false;paint(true)}}
 function onTradeQuote(sym,price,at,now,aggId,source){
  if(!/^[A-Z0-9_]{2,30}USDT$/.test(sym)||(!['BTCUSDT','ETHUSDT','XAUUSDT'].includes(sym)&&!s.orders.some(o=>engine.active(o)&&o.sym===sym))||!Number.isFinite(price)||price<=0||!Number.isFinite(at)||now-at>15000||at>now+1000)return;
  if(source==='BOT07')sharedAt.set(sym,now);
  const prev=tradeQuotes.get(sym);if(!prev||at>=prev.at)tradeQuotes.set(sym,{price,at,source});
  if(engine.tick(sym,price,at,now,aggId)){save();paint(true)}else paint(false)
 }
 function syncSockets(){
  const wanted=new Set(s.orders.filter(engine.active).map(o=>o.sym)),now=Date.now();
  for(const [sym,ws] of sockets)if(!wanted.has(sym)||now-(sharedAt.get(sym)||0)<5000){sockets.delete(sym);ws.close()}
  for(const sym of wanted){
   if(now-(sharedAt.get(sym)||0)<5000||now<(retryAt.get(sym)||0))continue;
   const old=sockets.get(sym);if(old&&(old.readyState===0||old.readyState===1))continue;
   try{const ws=new WebSocket('wss://fstream.binance.com/market/ws/'+sym.toLowerCase()+'@aggTrade');sockets.set(sym,ws);
    ws.onmessage=e=>{if(sockets.get(sym)!==ws)return;try{const d=JSON.parse(e.data);if(d.s!==sym||d.e!=='aggTrade')return;onTradeQuote(sym,Number(d.p),Number(d.T),Date.now(),d.a,'WS DỰ PHÒNG')}catch{}};
    ws.onerror=()=>{if(sockets.get(sym)!==ws)return;retryAt.set(sym,Date.now()+5000);try{ws.close()}catch{}};
    ws.onclose=()=>{if(sockets.get(sym)===ws){sockets.delete(sym);retryAt.set(sym,Date.now()+5000)}};
   }catch{retryAt.set(sym,now+5000)}
  }
 }

 function setTradePanelR182(open,remember=true){
  tradePanelOpenR182=!!open;if(remember)try{localStorage.setItem('vietTradePanelOpenR182',tradePanelOpenR182?'1':'0')}catch{}
  if(!host)return;const panel=host.querySelector('[data-trade-panel-r182]'),toggle=host.querySelector('[data-trade-toggle-r182]');if(!panel||!toggle)return;
  panel.hidden=!tradePanelOpenR182;toggle.setAttribute('aria-expanded',String(tradePanelOpenR182));toggle.textContent=tradePanelOpenR182?'▼ ĐÓNG BẢNG':'▶ MỞ BẢNG';if(launch)launch.setAttribute('aria-expanded',String(tradePanelOpenR182));
 }
 function mount(){
  const root=document.getElementById('vr1');if(host){if(root&&host.parentNode!==root)root.prepend(host);else if(!host.isConnected)document.body.prepend(host);if(launch){const target=document.getElementById('radarStandalone20')||document.body;if(launch.parentNode!==target)target.append(launch)}return}host=document.createElement('section');host.id='autoTradeR1';host.style.cssText='margin:8px 0;padding:10px;border:1px solid #52708a;border-radius:8px;background:#15212d;color:#dbe9f5;font:13px system-ui;overflow:auto';
  // Keep the paper engine and its saved preferences mounted without displaying trade controls.
  host.style.setProperty('display','none','important');host.inert=true;
  host.innerHTML='<h3 style="margin:0 0 5px">AUTO TRADE R1.13 · BOT07 + BOT10 · x100 PAPER</h3><small>USDT mô phỏng · không lệnh thật · trình duyệt phải hoạt động.</small><div class="atr15-switch"><strong>AUTO TRADE <small data-auto-status></small></strong><div><button data-start>▶ BẬT</button><button data-stop>■ TẮT MỞ LỆNH</button></div></div><div class="atr15-switch"><strong>TELEGRAM TRADE · độc lập <small data-tg-mode></small></strong><div><button data-tg-on>BẬT</button><button data-tg-off>TẮT</button></div><small data-tg-state></small></div><details open class="atr16-frames"><summary>KHUNG GIAO DỊCH TRADE <small data-frame-count></small></summary><div data-frame-presets><button type="button" data-short-frames>NGẮN M1–M5</button><button type="button" data-scalp-frames>SCALP M1–M15</button><button type="button" data-all-frames>TẤT CẢ</button></div><div data-frame-grid></div><small data-frame-coverage></small><small>Chỉ lọc lệnh Trade. Khung phải được bot nguồn quét. Bỏ chọn sẽ hủy lệnh chờ khung đó, không đóng vị thế đã khớp.</small></details><div data-overview></div><details open><summary>PNL THEO BOT · USDT PAPER</summary><div data-source-pnl></div><small data-source-note></small></details><small data-stats style="white-space:pre-wrap;display:block;margin:4px 0"></small><small data-trade-feed style="white-space:pre-wrap;display:block;margin:4px 0"></small><h4 data-wait-title>LỆNH ĐANG CHỜ</h4><div data-wait></div><h4 data-open-title>VỊ THẾ ĐÃ KHỚP</h4><div data-open></div><details><summary>Chi tiết tài khoản và mã giám sát</summary><div data-account></div><div data-market></div></details><details><summary>Kết quả lọc BOT07 / BOT10 → TRADE</summary><pre data-inbox style="white-space:pre-wrap;max-height:260px;overflow:auto"></pre></details><details><summary>Cài đặt và kiểm tra Telegram</summary><div data-settings style="display:flex;flex-wrap:wrap;gap:8px;margin-top:6px"><label>Trần ký quỹ/lệnh USDT <input data-n type="number" min="1" max="100000" style="width:75px"></label><label>Rủi ro/lệnh % <input data-r type="number" min=".1" max="5" step=".1" style="width:60px"></label><small>Tự phân bổ · nhiều lệnh độc lập · dự phòng tiền mặt 10% · lỗ ngày UTC tối đa theo cấu hình 20%</small><button data-save>LƯU CẤU HÌNH</button></div><button data-tg-check>KIỂM TRA KẾT NỐI</button><small style="display:block">Dùng Relay Key BOT07 hiện có; không đổi Telegram tín hiệu 01–07. Phí 0,05%/lượt, thanh lý ước tính MMR 0,4%, chưa gồm funding.</small><div data-sources><label><input type="checkbox" data-source07> BOT07</label> <label><input type="checkbox" data-source10> BOT10 FAST/SWING</label></div></details><details><summary data-history-title>Lịch sử lệnh</summary><div data-history></div></details><details><summary>Nhật ký lệnh gần nhất</summary><pre data-log style="white-space:pre-wrap;max-height:240px;overflow:auto"></pre></details>';

  const title=host.firstElementChild,head=document.createElement('div'),toggle=document.createElement('button'),panel=document.createElement('div'),summary=document.createElement('small');head.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap';title.style.flex='1 1 150px';toggle.type='button';toggle.dataset.tradeToggleR182='1';toggle.setAttribute('aria-controls','autoTradePanelR182');toggle.style.cssText='min-height:36px;padding:6px 10px;color:#eaf5ff;background:#284258;border:1px solid #52708a;border-radius:6px;font-weight:700';summary.dataset.tradeSummaryR182='1';summary.style.cssText='display:block;margin:4px 0;color:#c7dbea';panel.id='autoTradePanelR182';panel.dataset.tradePanelR182='1';while(host.firstChild)panel.append(host.firstChild);head.append(title,toggle);host.append(head,summary,panel);toggle.onclick=()=>{setTradePanelR182(!tradePanelOpenR182);if(tradePanelOpenR182)paint(true)};setTradePanelR182(tradePanelOpenR182,false);
  const q=x=>host.querySelector(x);
  q('[data-tg-on]').onclick=()=>{void autoTradeTelegram146()};q('[data-tg-off]').onclick=()=>{tradeRev146++;tg.enabled=false;tgNote='Đã tắt gửi Trade; tin chờ được giữ lại';save();paint(true)};q('[data-tg-check]').onclick=()=>void tradeTest();
  const changeFrames=values=>{engine.setFrames(values,Date.now());note='Đã lưu khung Trade · giữ vị thế đang mở';save();syncSockets();paint(true)};
  for(const tf of engine.frames){const b=document.createElement('button');b.type='button';b.dataset.tradeFrame=tf;b.textContent=tf.endsWith('m')?'M'+tf.slice(0,-1):tf.slice(-1).toUpperCase()+tf.slice(0,-1);b.onclick=()=>changeFrames(s.tradeFrames.includes(tf)?s.tradeFrames.filter(x=>x!==tf):[...s.tradeFrames,tf]);q('[data-frame-grid]').append(b)}
  q('[data-short-frames]').onclick=()=>changeFrames(['1m','3m','5m']);q('[data-scalp-frames]').onclick=()=>changeFrames(['1m','3m','5m','15m']);q('[data-all-frames]').onclick=()=>changeFrames(engine.frames);
  /* R1.2 source locked to BOT07 */
  q('[data-n]').value=s.maxNotional;q('[data-r]').value=s.riskPct;q('[data-source07]').checked=s.selected.includes('bot07');q('[data-source10]').checked=s.selected.includes('bot10');
  q('[data-save]').onclick=()=>{const ok=engine.configure({maxNotional:+q('[data-n]').value,riskPct:+q('[data-r]').value,selected:[...(q('[data-source07]').checked?['bot07']:[]),...(q('[data-source10]').checked?['bot10']:[])]});note=ok?'Đã lưu cấu hình PAPER':'Dừng và hoàn tất vị thế trước khi đổi cấu hình';save();paint(true)};
  q('[data-start]').onclick=()=>{if(!storageOK){note='Không thể lưu trạng thái';paint(true);return}engine.start(Date.now());save();paint(true)};
  q('[data-stop]').onclick=()=>{engine.stop(Date.now());note='Không nhận lệnh mới · tiếp tục theo dõi TP/SL của vị thế mở';save();paint(true)};
  if(root)root.prepend(host);else document.body.prepend(host);
  launch=document.createElement('button');launch.type='button';launch.id='autoTradeLaunchR11';launch.style.setProperty('display','none','important');launch.inert=true;launch.textContent='AUTO TRADE';launch.setAttribute('aria-controls','autoTradePanelR182');launch.setAttribute('aria-expanded',String(tradePanelOpenR182));launch.onclick=()=>{if(document.documentElement.classList.contains('vrPasswordModalR6'))return;mount();setTradePanelR182(true);paint(true);host.scrollIntoView({block:'start',behavior:'smooth'});host.style.outline='2px solid #e8bf67';setTimeout(()=>{if(host)host.style.outline=''},1300)};(document.getElementById('radarStandalone20')||document.body).append(launch);
 }
 function paint(force){
  const now=Date.now();if(!force&&(document.hidden||window.vrUiScrollingR110?.()||now-lastPaint<1500))return;lastPaint=now;if(!document.body)return;mount();
  const q=x=>host.querySelector(x),open=s.orders.filter(o=>o.state==='OPEN'),wait=s.orders.filter(o=>o.state==='WAIT'),done=s.orders.filter(o=>o.state==='CLOSED'),unreal=open.reduce((v,o)=>v+(Number.isFinite(o.mark)?o.side*(o.mark-o.fill)*o.remaining:0),0);
  const collapsedSummary=(s.enabled?'● PAPER ĐANG BẬT':'● PAPER ĐÃ TẮT MỞ LỆNH')+' · TG '+(tg.enabled?'BẬT':'TẮT')+' · Chờ '+wait.length+' · Đang mở '+open.length;const summary=q('[data-trade-summary-r182]');if(summary.textContent!==collapsedSummary)summary.textContent=collapsedSummary;if(launch){launch.dataset.running=String(s.enabled);const label='TRADE '+(s.enabled?'● ON':'○ OFF')+' · '+(open.length+wait.length);if(launch.textContent!==label)launch.textContent=label}if(!tradePanelOpenR182)return;
  const ib=[...inbox].map(([sym,v])=>sym+' · '+new Date(v.at).toLocaleTimeString()+' · '+(now-v.at>20000?'DỮ LIỆU CŨ':v.live?'LIVE':'CHỜ / DỪNG')+' · '+v.rows.length+' kịch bản\n'+v.rows.map(r=>r.tf.toUpperCase()+' '+(r.side===1?'LONG':'SHORT')+' · E '+f(r.entry)+' · TP '+[r.tp1,r.tp2,r.tp3].filter(Number.isFinite).map(f).join('/')+' · SL '+f(r.sl)+' · '+r.status).join('\n')).join('\n\n')||'Chờ BOT07 / BOT10 quét; bật nguồn và AUTO PAPER để mô phỏng.';if(q('[data-inbox]').textContent!==ib)q('[data-inbox]').textContent=ib;
  const tfLabel=tf=>tf.slice(-1).toUpperCase()+tf.slice(0,-1);
  for(const b of host.querySelectorAll('[data-trade-frame]')){const on=s.tradeFrames.includes(b.dataset.tradeFrame);b.dataset.atrState=on?'on':'idle';b.setAttribute('aria-pressed',String(on))}
  q('[data-frame-count]').textContent='('+s.tradeFrames.length+'/'+engine.frames.length+')';
  const coverage=['BTCUSDT','ETHUSDT','XAUUSDT'].map(sym=>{const v=inbox.get(sym);if(!v?.live||now-v.at>20000||!Array.isArray(v.frames))return sym.replace('USDT','')+': chờ BOT07';const a=s.tradeFrames.filter(tf=>v.frames.includes(tf));return sym.replace('USDT','')+': '+(a.length?a.map(tfLabel).join(' '):'không trùng khung')}).join(' · ');
  q('[data-frame-coverage]').textContent=coverage+(s.tradeFrames.length?'':' · Không tạo lệnh mới');
  const m=metrics(s,engine.available(),now),signed=v=>(v>=0?'+':'−')+money(Math.abs(v)),tone=v=>v>0?'#6fe0aa':v<0?'#ff8796':'#dbe9f5';
  function cards(el,items){const sig=JSON.stringify(items);if(el.dataset.sig===sig)return;el.dataset.sig=sig;
   if(!el.dataset.gridR110){el.dataset.gridR110='1';el.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:8px 0'}
   while(el.children.length>items.length)el.lastElementChild.remove();
   items.forEach(([name,value,color,wide],i)=>{let d=el.children[i];if(!d){d=document.createElement('div');d.style.cssText='border:1px solid #405368;border-radius:7px;padding:8px;min-width:0;overflow-wrap:anywhere';const l=document.createElement('small'),v=document.createElement('strong');l.style.cssText='display:block;color:#aabccb;font:11px system-ui';v.style.cssText='display:block;font:700 17px system-ui;font-variant-numeric:tabular-nums';d.append(l,v);el.append(d)}const [l,v]=d.children;const span=wide?'1 / -1':'';if(d.style.gridColumn!==span)d.style.gridColumn=span;if(l.textContent!==name)l.textContent=name;if(v.textContent!==String(value))v.textContent=value;const shade=color||'#dbe9f5';if(v.dataset.shade!==shade){v.dataset.shade=shade;v.style.color=shade}});
  }
  const estimate=m.stale||m.unknown?' (ước tính)':'',alloc=engine.allocation();
  cards(q('[data-overview]'),[['TỔNG TÀI SẢN'+estimate,money(m.equity)+' USDT',tone(m.equity-m.initial),true],['Vốn khả dụng',money(m.available)],['PNL ròng sau phí',signed(m.net),tone(m.net)],['PNL đang chạy'+estimate,signed(m.unreal),tone(m.unreal)],['Lệnh chờ / Đã khớp',m.wait+' / '+m.open],['Rủi ro đang giữ',money(alloc.used)+' USDT'],['Ngân sách rủi ro còn lại',money(alloc.remaining)+' USDT'],['Dự phòng tiền mặt',money(alloc.reserve)+' USDT'],['Trần lỗ ngày UTC 20%',money(alloc.cap)+' USDT']]);
  const bySource=[];for(const src of ['bot07','bot10','legacy']){const v=s.sourceTotalsR148[src];if(!v||src==='legacy'&&!v.fills&&!v.net)continue;const label=src==='legacy'?'Không rõ nguồn':src.toUpperCase(),oo=open.filter(o=>(['bot07','bot10'].includes(o.source)?o.source:'legacy')===src),ww=wait.filter(o=>o.source===src),u=oo.filter(o=>Number.isFinite(o.mark)&&now-o.lastTick<=15000).reduce((n,o)=>n+o.side*(o.mark-o.fill)*o.remaining,0),missing=oo.some(o=>!Number.isFinite(o.mark)||now-o.lastTick>15000);bySource.push([label+' · đã khớp / đã đóng',v.fills+' / '+v.closed,null,true],[label+' · PNL thực hiện',signed(v.net),tone(v.net)],[label+' · PNL đang mở',missing?'Thiếu giá mới':signed(u),missing?null:tone(u)],[label+' · thắng / thua / hòa',v.wins+' / '+v.losses+' / '+v.flat],[label+' · tỷ lệ thắng',v.closed?(100*v.wins/v.closed).toFixed(1)+'% ('+v.closed+' lệnh)':'Chưa có mẫu'],[label+' · chờ / mở',ww.length+' / '+oo.length])}cards(q('[data-source-pnl]'),bySource);q('[data-source-note]').textContent='PNL thực hiện gồm phí và TP từng phần; lịch sử trước bản này chỉ khôi phục từ lệnh còn lưu. '+(Math.abs(s.sourceBaselineR148||0)>.005?'Chênh lệch cũ chưa phân nguồn: '+signed(s.sourceBaselineR148)+' USDT. ':'')+'Chung tài khoản mô phỏng, không phải so sánh vốn độc lập.';
  cards(q('[data-account]'),[['TỔNG TÀI SẢN'+estimate,money(m.equity)+' USDT',tone(m.equity-m.initial),true],['Vốn gốc',money(m.initial)],['Số dư ví',money(m.balance)],['Vốn khả dụng',money(m.available)],['Ký quỹ vị thế',money(m.used)],['Ký quỹ lệnh chờ',money(m.pending)],['Giá trị vị thế',money(m.notional)],['Lãi đã thực hiện',signed(m.profit),'#6fe0aa'],['Lỗ và phí đã thực hiện','−'+money(m.loss),'#ff8796'],['PNL ròng sau phí',signed(m.net),tone(m.net)],['PNL chưa thực hiện'+estimate,signed(m.unreal),tone(m.unreal)],['PNL ngày UTC',signed(m.day),tone(m.day)],['ROI tài khoản',signed((m.equity-m.initial)/m.initial*100)+'%',tone(m.equity-m.initial)]]);
  const syms=[...new Set(['BTCUSDT','ETHUSDT','XAUUSDT',...s.orders.filter(engine.active).map(o=>o.sym)])],liveN=syms.filter(sym=>{const v=inbox.get(sym);return v?.live&&now-v.at<=20000}).length;
  const market=q('[data-market]'),marketRows=[['BOT07 LIVE',liveN+'/3'],['Lệnh chờ',String(m.wait)],['Vị thế mở',String(m.open)],['Đã đóng',String(m.closed)]];
  for(const sym of syms){const v=inbox.get(sym),v10=[...inbox.values()].filter(z=>z.source==='bot10'&&z.sym===sym),o=open.find(o=>o.sym===sym),w=wait.find(o=>o.sym===sym),status=[v?.live&&now-v.at<=20000?'07 LIVE':'',v10.some(z=>z.live&&now-z.at<=150000)?'10 LIVE':''].filter(Boolean).join(' / ')||(v||v10.length?'DỮ LIỆU CŨ / DỪNG':'CHƯA NHẬN');marketRows.push([sym.replace('USDT',''),status+(o?' · ĐÃ KHỚP':w?' · CHỜ ENTRY':'')])}
  cards(market,marketRows);
  const stats='AUTO '+(s.enabled?'BẬT':'TẮT')+' · x100 · USDT mô phỏng\n'+(s.blocked||note||'Chờ tín hiệu BOT07 / BOT10')+(m.stale||m.unknown?'\nCảnh báo: '+(m.stale+m.unknown)+' vị thế thiếu giá mới, equity chỉ là ước tính.':'')+(Math.abs(m.unreconciled)>.005?'\nLịch sử cũ không đầy đủ: chênh lệch '+signed(m.unreconciled)+' USDT.':'');
  if(q('[data-stats]').textContent!==stats)q('[data-stats]').textContent=stats;
  const feedStatus=syms.map(sym=>{const v=tradeQuotes.get(sym),label=sym.replace('USDT','');return label+': '+(v&&now-v.at<=15000?f(v.price)+' · '+v.source+' · '+Math.max(0,Math.floor((now-v.at)/1000))+'s':s.orders.some(o=>engine.active(o)&&o.sym===sym)?'CHỜ GIÁ MỚI':'CHƯA THEO DÕI')}).join(' | ');
  if(q('[data-trade-feed]').textContent!==feedStatus)q('[data-trade-feed]').textContent=feedStatus;
  const ts=q('[data-tg-state]'),tt=(tg.enabled?'BẬT':'TẮT')+' · Chờ '+tg.queue.length+' · Gửi '+tg.sent+' · Lỗi / chưa rõ '+tg.failed+' · '+(tgNote||tg.last||'Chưa có sự kiện');if(ts.textContent!==tt)ts.textContent=tt;q('[data-tg-on]').disabled=tg.enabled;q('[data-tg-off]').disabled=!tg.enabled;q('[data-tg-check]').disabled=tgBusy;
  function switchPaint(on,off,flag,label){const a=q(on),b=q(off);a.dataset.atrState=flag?'on':'idle';b.dataset.atrState=flag?'idle':'off';a.setAttribute('aria-pressed',String(flag));b.setAttribute('aria-pressed',String(!flag));const t=q(label);t.textContent=flag?'● ĐANG BẬT':'● ĐÃ TẮT';t.style.color=flag?'#6fe0aa':'#ff8796'}switchPaint('[data-start]','[data-stop]',s.enabled,'[data-auto-status]');switchPaint('[data-tg-on]','[data-tg-off]',tg.enabled,'[data-tg-mode]');q('[data-tg-check]').dataset.atrState=tgBusy?'busy':'idle';
  q('[data-start]').disabled=s.enabled;q('[data-stop]').disabled=!s.enabled&&!wait.length;if(launch){const label='TRADE '+(s.enabled?'● ON':'○ OFF')+' · '+(open.length+wait.length);if(launch.textContent!==label)launch.textContent=label;launch.dataset.running=String(s.enabled)}
  for(const x of host.querySelectorAll('[data-settings] input,[data-settings] button,[data-sources] input'))x.disabled=s.enabled||open.length+wait.length>0;
  function orderCards(el,rows,empty){
   const data=rows.map(o=>{const hasMark=Number.isFinite(o.mark)&&o.mark>0,live=hasMark&&Number.isFinite(o.lastTick)&&now-o.lastTick<=15000,u=o.state==='OPEN'&&hasMark?o.side*(o.mark-o.fill)*o.remaining:null;
    return {id:o.id,source:o.source,method:o.method,sym:o.sym,tf:o.tf,side:o.side,state:o.state,mode:o.mode,lev:o.leverage,entry:o.entry,fill:o.fill,sl:o.sl,targets:o.targets,next:o.next,created:o.created,updated:o.updated,margin:o.state==='OPEN'?o.margin*o.remaining/o.qty:o.margin,notional:o.state==='OPEN'?o.remaining*(hasMark?o.mark:o.fill):o.qty*o.entry,mark:o.mark,live,pnl:o.pnl,u,risk:engine.riskOf(o),reason:o.reason||'',waitWhy:o.waitWhy||'',signalAge:Math.max(0,Math.floor((now-o.lastSignal)/1000))}});
   const sig=JSON.stringify(data);if(el.dataset.sig===sig)return;el.dataset.sig=sig;
   if(!data.length){if(el.children.length!==1||el.firstElementChild.dataset.emptyR110!=='1'){const p=document.createElement('small');p.dataset.emptyR110='1';p.textContent=empty;el.replaceChildren(p)}return}
   const wanted=new Set(data.map(o=>String(o.id)));for(const node of [...el.children])if(!wanted.has(node.dataset.orderR110))node.remove();
   for(const [index,o] of data.entries()){let box=[...el.children].find(node=>node.dataset.orderR110===String(o.id));if(!box){box=document.createElement('div');box.dataset.orderR110=String(o.id);box.style.cssText='border:1px solid #405368;border-radius:8px;padding:9px;margin:6px 0;overflow-wrap:anywhere';box.append(document.createElement('strong'),document.createElement('small'),document.createElement('div'),document.createElement('small'));el.append(box)}if(el.children[index]!==box)el.insertBefore(box,el.children[index]||null);const [head,status,grid,foot]=box.children;head.textContent=(o.source==='bot10'?'BOT10 '+(o.method||''):o.source==='bot07'?'BOT07':'KHÔNG RÕ NGUỒN')+' · '+o.sym+' · '+o.tf.toUpperCase()+' · '+(o.side===1?'LONG':'SHORT')+' · x'+o.lev;head.style.color=o.side===1?'#6fe0aa':'#ff8796';status.style.color=o.state==='WAIT'?'#e8bf67':o.state==='OPEN'?'#6fe0aa':'#aabccb';status.textContent=' · '+(o.state==='WAIT'?'CHỜ '+o.mode:o.state==='OPEN'?'ĐÃ KHỚP':o.state==='CLOSED'?'ĐÃ ĐÓNG':'ĐÃ HỦY');const items=[['Entry',f(o.entry),'#e8bf67'],['Giá khớp',f(o.fill)],['SL',f(o.sl),'#ff8796'],['TP1 / TP2 / TP3',o.targets.map((v,i)=>(i<o.next?'✓ ':'')+f(v)).join(' / '),'#6fe0aa'],['Ký quỹ',money(o.margin)],['Rủi ro dự kiến',money(o.risk)],['Giá trị lệnh / vị thế',money(o.notional)],['Giá gần nhất'+(o.live?'':' (cũ/chưa có)'),f(o.mark)],['PNL thực hiện',signed(o.pnl),tone(o.pnl)]];
    if(o.state==='OPEN')items.push(['PNL tạm tính',o.u===null?'—':signed(o.u)+(o.live?'':' (giá cũ)'),tone(o.u||0)],['ROI vị thế (ký quỹ còn lại)',o.u===null||!o.margin?'—':signed(o.u/o.margin*100)+'%',tone(o.u||0)]);
    cards(grid,items);const footText='Tạo '+new Date(o.created).toLocaleString()+(o.updated?' · Cập nhật '+new Date(o.updated).toLocaleTimeString():'')+(o.reason?' · '+o.reason:'')+(o.state==='WAIT'?' · '+(o.waitWhy||'CHỜ TICK GIÁ')+' · lọc '+o.signalAge+'s':'');if(foot.textContent!==footText)foot.textContent=footText}
  }
  q('[data-open-title]').textContent='VỊ THẾ ĐÃ KHỚP ('+open.length+')';q('[data-wait-title]').textContent='LỆNH ĐANG CHỜ ('+wait.length+')';q('[data-history-title]').textContent='Lịch sử lệnh · '+m.closed+' đã đóng';
  orderCards(q('[data-open]'),open,'Chưa có vị thế đã khớp');orderCards(q('[data-wait]'),wait,'Chưa có lệnh chờ');if(q('[data-history]').closest('details').open)orderCards(q('[data-history]'),s.orders.filter(o=>!engine.active(o)).slice(-20).reverse(),'Chưa có lịch sử');
  const logs=s.orders.slice(-20).flatMap(o=>o.log.map(l=>({o,l}))).sort((a,b)=>b.l.t-a.l.t).slice(0,60).map(({o,l})=>new Date(l.t).toLocaleTimeString()+' '+(o.source||'legacy').toUpperCase()+' '+o.sym+' '+l.kind+' '+f(l.price)+' PnL '+money(l.pnl)).join('\n');if(q('[data-log]').textContent!==logs)q('[data-log]').textContent=logs;
 }
 tg.enabled=false;setTimeout(()=>{if(!tradeRev146)void autoTradeTelegram146()},2600);
 window.autoTradeR1={feed,feed10,pauseSource10,priceTick:(sym,p,t,n,id)=>onTradeQuote(sym,p,t,n,id,'BOT07'),enabled:()=>s.enabled};
 setInterval(()=>{if(engine.expire(Date.now()))save();syncSockets();paint(false);void tradeFlush()},1000);
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>paint(true),{once:true});else paint(true);
}
export function applyAutoTradeR1(html){
 const one=(a,b)=>{if(html.split(a).length!==2)throw Error('AUTO R1 marker '+a.slice(0,100));html=html.replace(a,()=>b)};
 one('let lifeBlocked4911=0;if(active&&planToggle07.checked&&tgSelected07(st))','try{window.autoTradeR1?.feed("bot07",sym,candidates07.slice().sort((a,b)=>a.distance-b.distance||b.rr-a.rr).map(p=>p.e),st.priceLive,now,{active,frames:st.selected,invalid:stableRowsR117.filter(z=>z.r?.state==="HẾT HIỆU LỰC").map(z=>({tf:z.tf,side:z.side}))})}catch(err){console.warn("PAPER BOT07",err)}\n  let lifeBlocked4911=0;if(active&&planToggle07.checked&&tgSelected07(st))');
 one('onTradeR11(scope,p,t,now,q,side)','onTradeR11(scope,p,t,now,q,side,id)');
 one('st.flow16=bot07Flow16(sym,(code,p,t,n,q,side)=>{const radar=','st.flow16=bot07Flow16(sym,(code,p,t,n,q,side,id)=>{try{window.autoTradeR1?.priceTick(code,p,t,n,id)}catch(e){console.warn("TRADE PRICE",e?.message)}const radar=');
 // LAB only: immutable canonical BOT07 plan, used by analysis dispatch, Telegram and Trade.
 one('function bot07StableMemoryR117(st,entries,now){',lockedPlanR18.toString().replace(/^function /,'function ')+
 '\nconst bot07LocksR18=(()=>{try{return new Map(JSON.parse(localStorage.getItem("vrBot07LockedR18.v1")||"[]"))}catch{return new Map()}})();\nwindow.vietBot07LifeR1512=(sym,tf,side,id,now=Date.now())=>{const r=bot07LocksR18.get(sym+"|"+tf+"|"+side);return !!(r&&r.lifeR18===id&&r.state==="ĐANG ĐƯỢC BỘ LỌC XÁC NHẬN"&&now>=r.lastAt&&now-r.lastAt<=20000&&window.b07Allowed1320?.(side,tf,sym));};\nfunction bot07StableMemoryR117(st,entries,now){');
 one('let r=bot07StepR119(mem.get(key),e,x,st.priceLive?.price,liveOK,now,side===1?x?.whyR115?.long:x?.whyR115?.short);if(r)r=tgLifeR9.sync07(sym,tf,side,r,e,x,now);',
 'const old=mem.get(key)||bot07LocksR18.get(key);const q=st.priceLive,quoteOK=!!(q?.sym===sym&&Number.isFinite(q.price)&&q.price>0&&Number.isFinite(q.at)&&q.at<=now+1000&&now-q.at<=20000);let r=lockedPlanR18(old,e,x,q?.price,liveOK&&quoteOK,now,side===1?x?.whyR115?.long:x?.whyR115?.short,bot07StepR119,quoteOK);if(r){if(r.state==="HẾT HIỆU LỰC")tgLifeR9.retire07(sym,tf,side,r,now);bot07LocksR18.set(key,r);const sig=z=>JSON.stringify(z&&[z.lifeR18,z.state,z.touched,z.invalidAtR18,z.pending?.readAt,z.pending?.closedAt,z.entrySeenR1513,z.entryPhaseR1513,z.entryThroughR1513,Math.floor((z.confirmedAtR1473||0)/60000),z.confirmedClosedR152,z.zoneHeldR19,z.archiveR1473?.map(a=>[a.lifeR18,a.state])]);if(sig(old)!==sig(r))try{localStorage.setItem("vrBot07LockedR18.v1",JSON.stringify([...bot07LocksR18].slice(-150)))}catch{}}');
 one('activeEntriesR119=entries.filter(e=>bot07EligibleSyncR119(stableRowsR119,e,st.zones.get(e.tf)))',
 'activeEntriesR119=stableRowsR119.flatMap(({tf,side,r})=>{const x=st.zones.get(tf),p=r.planR18;if(!p||r.state!=="ĐANG ĐƯỢC BỘ LỌC XÁC NHẬN"||!bot07Fresh13(x,tf,now,st.p.symbol.value))return [];const e=entries.find(z=>z.tf===tf&&z.side===side),same=e&&["entry","tp1","sl"].every(k=>e[k]===p[k]);let status=same?e.status:"CHỜ ENTRY · giữ kế hoạch đã khóa";if(!same&&p.from&&st.priceLive)try{status=bot07React12(p,x,st.priceLive,st.prevLive12,now,true)}catch{}if(r.entrySeenR1513&&!status.startsWith("PHẢN ỨNG NẾN ĐÓNG"))status=(r.entryPhaseR1513||"CHẠM ENTRY")+" · chờ phản ứng nến / VOL / CVD · không xác nhận khớp";return [{...p,status,lifeR18:r.lifeR18,priorWhyR19:r.prior?.why||""}]})');
 // R147.3: expose creation, validation and a distinct candidate without changing the price engine.
 one("return 'Ghi nhớ '+(side===1?'LONG':'SHORT')+' · '+r.state","return 'Ghi nhớ '+(side===1?'LONG':'SHORT')+' · '+r.state+(Number.isFinite(r.firstAt)?' · tạo '+new Date(r.firstAt).toLocaleString():'')+(Number.isFinite(r.lastAt)?' · kiểm tra '+new Date(r.lastAt).toLocaleTimeString():'')+(r.pending?' · ứng viên mới '+f(r.pending.entry)+' (chờ đọc lại)':'')"); 
 one("return rows.filter(z=>z.r.prior).map(({tf,side,r})=>{const p=r.prior;","return rows.flatMap(z=>{const a=z.r.archiveR1473||[];return [...(z.r.state==='HẾT HIỆU LỰC'?[{...z,r:{prior:z.r}}]:[]),...(a.length?a.map(p=>({...z,r:{prior:p}})):z.r.prior?[z]:[])]}).map(({tf,side,r})=>{const p=r.prior;");
 // Only BOT07 uses the new identity. MAIN07 and other destinations retain the original lifecycle.
 one('const broke=side*(price-level(r.from,r.entry))<-.15*r.atr;',
 'const broke=scope!=="bot07"&&side*(price-level(r.from,r.entry))<-.15*r.atr;if(scope==="bot07"&&r.id&&/^\\d+-\\d+$/.test(r.id))continue;');
 one('if(r?.invalid&&same(r,e,x))return null;\n  if(r&&!r.invalid&&!same(r,e,x))return null; // old lifecycle still valid; do not chase moving levels.',
 'if(scope==="bot07"&&e.lifeR18){if(r?.id===e.lifeR18&&r.invalid)return null;if(r?.id!==e.lifeR18){const old=r,exact=old&&!old.invalid&&["entry","tp1","sl"].every(k=>Number(old[k].toPrecision(7))===Number(e[k].toPrecision(7)));r={entry:e.entry,tp1:e.tp1,sl:e.sl,atr:x.atr,id:e.lifeR18,at:now,previous:old&&!exact&&(e.priorWhyR19||old.invalid)?{entry:old.entry,why:e.priorWhyR19||old.invalid}:null,done:exact?{...old.done}:{}};records.set(k,r);save()}}else{if(r?.invalid&&same(r,e,x))return null;if(r&&!r.invalid&&!same(r,e,x))return null;}');
 one('return {sweep,candidate,ack,sync07};','function retire07(sym,tf,side,r,now){const old=records.get(keyFor("bot07",sym,tf,side));if(!old||old.id!==r.lifeR18)return;const reason=r.why||"Vùng Entry mất hiệu lực";if(old.invalid!==reason){old.invalid=reason;old.invalidAt=now;save()}}\n return {sweep,candidate,ack,sync07,retire07};');
 one('invalid:stableRowsR117.filter(z=>z.r?.state==="HẾT HIỆU LỰC").map(z=>({tf:z.tf,side:z.side}))','invalid:stableRowsR117.filter(z=>z.r?.state==="HẾT HIỆU LỰC").map(z=>({tf:z.tf,side:z.side,lifeR18:z.r.lifeR18,why:z.r.why}))');
 // R1.10 UI only. Do not gate scanning, signal evaluation, Telegram or price ticks.
 one("function bot07PaintPricesR5(el,t){if(el.textContent===t)return;","function bot07PaintPricesR5(el,t){if(window.vrUiScrollingR110?.()||el.textContent===t)return;");
 one("function paint(){const p=panel();if(!p)return;","let lastMainResultPaintR110=0;function paint(){const p=panel();if(!p)return;");
 one("const host=p.querySelector('[data-results]'),wanted=new Set();","if(window.vrUiScrollingR110?.()||Date.now()-lastMainResultPaintR110<1500)return;lastMainResultPaintR110=Date.now();const host=p.querySelector('[data-results]'),wanted=new Set();");
 one("if(!radarPanelR11.isConnected||document.hidden||now-lastRadarPaintR4<1000)return;","if(!radarPanelR11.isConnected||document.hidden||window.vrUiScrollingR110?.()||now-lastRadarPaintR4<1500)return;");
 one("if(now-(st.lastOutsidePaint19||0)>=3000||st.forceOutside19){","if(now-(st.lastOutsidePaint19||0)>=3000||st.forceOutside19){");
 one("function uiStable265(work){","function uiStable265(work){");
 html=html.replaceAll('LAB R0','AUTO TRADE R1.13 · BOT07 + BOT10 x100 PAPER');
 html+='<style id="stableScrollR110">#autoTradeR1,#main07R1Results,#bot07Outside18,#vr32results{font-variant-numeric:tabular-nums}html body #bot07Outside18 [data-out18]{max-height:70vh!important;max-height:70svh!important;overflow-y:auto!important;overflow-x:hidden!important;overscroll-behavior:contain!important;overflow-anchor:auto!important;-webkit-overflow-scrolling:touch}html body #main07R1Results [data-results]{max-height:65vh;max-height:65svh;overflow:auto;overscroll-behavior:contain;overflow-anchor:auto;-webkit-overflow-scrolling:touch}html body #b07RadarMonitorR11{max-height:52vh;max-height:52svh;overflow:auto;overscroll-behavior:contain}#autoTradeR1 [data-wait],#autoTradeR1 [data-open]{max-height:60vh;max-height:60svh;overflow:auto;overscroll-behavior:contain}#autoTradeR1 [data-trade-feed]{min-height:2.8em}#bot07Outside18 [data-tg-diag-r124]{max-height:12em;overflow:auto}#vr32results{overscroll-behavior:contain!important}</style><script id="stableScrollR110Script">(()=>{let until=0;const touch=()=>{until=Date.now()+350};window.vrUiScrollingR110=()=>Date.now()<until;for(const name of ["touchmove","wheel","scroll"])window.addEventListener(name,touch,{passive:true,capture:true})})();</script>';
 // LAB UI only: reserve exactly one line for each scan/startup status; keep the existing status nodes, text and folded behavior.
 if(!html.includes('id="vr249state"')||!html.includes("diag495.id='vr495diagnostic'"))throw Error('LAB scan status markers missing');
 html+="<style id=\"labFixedScanLogR111\">html body #vr249controls>#vr249state,html body #vr249controls>#vr495diagnostic{box-sizing:border-box!important;width:100%!important;min-width:0!important;max-width:100%!important;height:1.5em!important;min-height:1.5em!important;max-height:1.5em!important;line-height:1.5!important;padding:0!important;white-space:nowrap!important;overflow-wrap:normal!important;word-break:normal!important;overflow:hidden!important;text-overflow:ellipsis!important;flex:0 0 auto!important;overflow-anchor:none;transition:none!important;animation:none!important;font-variant-numeric:tabular-nums}</style>";
 return html+'<style id="autoTradeFoldR182">#autoTradeR1 [data-trade-panel-r182][hidden]{display:none!important}#autoTradeR1 [data-trade-toggle-r182]{cursor:pointer;touch-action:manipulation}html:not(.vrPasswordModalR6) body.radarOnly20 > #autoTradeLaunchR11#autoTradeLaunchR11{display:block!important;visibility:visible!important}</style><style id="autoTradeFramesR16">#autoTradeR1 [data-frame-grid]{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:4px;margin:5px 0}#autoTradeR1 [data-frame-grid] button{padding:4px 1px!important;min-width:0!important}#autoTradeR1 [data-frame-presets]{display:flex;gap:4px;flex-wrap:wrap;margin:5px 0}#autoTradeR1 [data-frame-presets] button{font-size:10px!important;padding:4px 6px!important}#autoTradeR1 .atr16-frames small{display:block;font-size:10px;line-height:1.4}#autoTradeR1 .atr16-frames summary small{display:inline}</style><style id="autoTradeCompactR15">#autoTradeR1 .atr15-switch{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:4px;margin:6px 0}#autoTradeR1 .atr15-switch>div{display:flex;gap:4px}#autoTradeR1 .atr15-switch>small{grid-column:1/-1;font-size:10px}#autoTradeR1 .atr15-switch strong small{display:block;font-size:10px}#autoTradeR1 button[data-atr-state]{opacity:1!important;min-height:32px!important;padding:5px 9px!important;font-size:11px!important;color:#fff!important;background:#29323e!important;border:1px solid #52606d!important}#autoTradeR1 button[data-atr-state=on]{background:#167345!important;border-color:#52b991!important}#autoTradeR1 button[data-atr-state=off]{background:#a62929!important;border-color:#ed7272!important}#autoTradeR1 button[data-atr-state=busy]{background:#245fa8!important}#autoTradeR1 h4{margin:9px 0 4px!important;font-size:13px!important}#autoTradeR1 [data-wait-title]{color:#e8bf67!important}#autoTradeR1 [data-open-title]{color:#6fe0aa!important}#autoTradeR1 details{margin:5px 0;padding:6px;border:1px solid #405368;border-radius:6px}#autoTradeR1 summary{cursor:pointer;font-weight:600}#autoTradeR1 [data-overview]>div{padding:5px!important}#autoTradeR1 [data-overview]>div strong{font-size:15px!important}#autoTradeR1 [data-overview]>div:first-child strong{font-size:20px!important}</style><style id="autoTradeVisibleR11">html body #autoTradeR1{display:block!important;visibility:visible!important;position:relative!important;grid-column:1/-1!important;min-width:0!important;width:auto!important;max-width:100%!important;box-sizing:border-box!important;scroll-margin-top:12px!important}html body #autoTradeLaunchR11{display:block!important;visibility:visible!important;position:fixed!important;right:10px!important;bottom:calc(12px + env(safe-area-inset-bottom,0px))!important;z-index:2147482000!important;background:#e8bf67!important;color:#17202a!important;border:1px solid #f5dc9e!important;border-radius:9px!important;font:700 12px system-ui!important;padding:9px 12px!important;box-shadow:0 2px 10px #0008!important;min-height:40px!important}html body #autoTradeLaunchR11[data-running=true]{background:#1c7654!important;color:white!important}html.vrPasswordModalR6 body #autoTradeLaunchR11{display:none!important}</style><script id="autoTradeR1Core">('+paperUIR1.toString()+')('+paperEngineR1.toString()+','+paperMetricsR13.toString()+','+tradeTelegramEventR14.toString()+');</script>';
}
