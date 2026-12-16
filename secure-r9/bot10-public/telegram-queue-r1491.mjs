// Confirmed and optional provisional alerts; queue survives authentication delays within this page.
export function telegramQueueR1491({send,now=Date.now,changed=()=>{},limit=120}){
 const pending=new Map(),done=new Map(),seen=new Map();let busy=false,blockedUntil=0,epoch=0,counts={sent:0,duplicate:0,error:0,expired:0,dropped:0},last='';
 const key=(sym,p,early=false)=>[sym,p.tf,p.side,p.pivot,early?'EARLY':'CONF',early?'':p.previousPivot].join('|');
 function trim(m,n){while(m.size>n)m.delete(m.keys().next().value)}
 function state(sym,p,early=false){const k=key(sym,p,early);return done.get(k)?.label||pending.get(k)?.label||'Chưa xếp hàng';}
 function stats(){return {...counts,pending:pending.size,busy,last};}
 function report(){changed(stats())}
 function end(k,label,kind){pending.delete(k);done.set(k,{label,at:now()});trim(done,1500);counts[kind]++;last=label;report();}
 function offer(sym,p,early,at){
  if(!p||!Number.isFinite(at)||at>now()+1000||now()-at>15000||(!early&&p.state!=='WAIT')||(early&&(!p.provisional||p.expired)))return;
  const k=key(sym,p,early);seen.set(k,at);trim(seen,2000);if(done.has(k))return;
  const existing=pending.get(k);if(existing){existing.at=at;return;}
  if(pending.size>=limit){counts.dropped++;last='Hàng đợi đầy';report();return;}
  pending.set(k,{sym,p:{...p,types:[...(p.types||[])]},early,at,first:now(),tries:0,next:0,label:'Chờ gửi Telegram'});report();
 }
 function reconcile(sym,tf,plans,watch,at){
  if(!Number.isFinite(at)||now()-at>15000||at>now()+1000)return;
  const active=new Set([...plans.filter(p=>p.state==='WAIT').map(p=>key(sym,p)),...watch.filter(p=>p.provisional&&!p.expired).map(p=>key(sym,p,true))]);
  for(const [k,z] of pending)if(z.sym===sym&&z.p.tf===tf&&!active.has(k)&&z.at<=at&&z.label!=='Đang gửi')end(k,'Hết hiệu lực trước khi gửi','expired');
 }
 function reset(){epoch++;pending.clear();report()}
 async function drain(enabled,earlyEnabled){
  if(busy)return;const t=now();
  for(const [k,z] of pending)if(t-z.first>180000||t-z.at>90000||(z.early&&!earlyEnabled))end(k,'Hết hạn chờ gửi','expired');
  if(!enabled||t<blockedUntil)return;
  const item=[...pending].find(([,z])=>z.next<=t&&(!z.early||earlyEnabled));if(!item)return;
  const [k,z]=item,g=epoch;busy=true;z.label='Đang gửi';report();
  try{
   const p=z.p,result=await send({phase:z.early?'PROVISIONAL':p.method==='FAST'?'FAST':'CONFIRMED',evidence:p.evidence,sym:z.sym,tf:p.tf,side:p.side,pivot:p.pivot,previousPivot:p.previousPivot,entry:p.entry,sl:p.sl,tp1:p.tp1,tp2:p.tp2,tp3:p.tp3,rr:p.rr,types:p.types,ema:p.ema,created:p.created});
   if(g===epoch)end(k,result.duplicate?'Trùng · máy chủ đã xử lý':'Đã gửi Telegram',result.duplicate?'duplicate':'sent');
  }catch(e){if(g===epoch){const status=e.http||0;z.tries++;counts.error++;last=String(e.message||'Lỗi gửi');if(status===429){blockedUntil=now()+Math.max(15000,e.retryAfter||0);z.next=blockedUntil;z.label='Giới hạn gửi · chờ thử lại';}else if(status===401||status===403){z.next=now()+30000;z.label='Chờ xác thực Key/phiên';}else if(status===400||status===422||z.tries>=3){pending.delete(k);done.set(k,{label:'Lỗi: '+last,at:now()});trim(done,1500);}else{z.next=now()+15000;z.label='Lỗi tạm thời · chờ thử lại';}report();}}
  finally{busy=false;report();}
 }
 return {offer,reconcile,drain,reset,state,stats};
}
export async function queueSelfTestR1491(){
 let t=1800000000000,calls=0,fail=false;const q=telegramQueueR1491({now:()=>t,send:async p=>{calls++;if(fail){const e=Error('rate');e.http=429;throw e;}return {ok:true}}});
 const p={tf:'5m',side:1,pivot:t-60000,previousPivot:t-120000,state:'WAIT',created:t,entry:100,sl:99,tp1:103,rr:2,types:['RSI'],ema:20};
 q.offer('BTCUSDT',p,false,t);await q.drain(false,false);if(calls||q.stats().pending!==1)throw Error('auth queue');
 q.offer('ETHUSDT',p,false,t);q.offer('SOLUSDT',p,false,t);await q.drain(true,false);await q.drain(true,false);await q.drain(true,false);if(calls!==3||q.stats().sent!==3)throw Error('burst');
 q.offer('BTCUSDT',p,false,t);await q.drain(true,false);if(calls!==3)throw Error('dedupe');
 q.offer('XAUUSDT',p,false,t);fail=true;await q.drain(true,false);if(q.stats().pending!==1)throw Error('429 retained');fail=false;t+=16000;await q.drain(true,false);if(q.stats().sent!==4)throw Error('429 recovery');
 q.offer('BNBUSDT',p,false,t);q.reconcile('BNBUSDT','5m',[],[],t);await q.drain(true,false);if(q.stats().expired!==1||calls!==5)throw Error('invalidated');
 return true;
}
