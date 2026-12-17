// R185 independent forward-test ledger: virtual cash only. No private API or real orders.
export function forwardEngineR185(saved={}){
 const sources=['bot01','bot02','bot03','bot04','bot05','bot06','bot07','bot09','bot10','brain'],frames=['1m','3m','5m','15m','30m','1h','2h','4h','6h','8h','12h','1d'];
 const s={initial:1000000,notional:1000,rr:2,feeBps:5,slipBps:2,records:[],...saved,enabled:false};
 const ids=new Map(s.records.map(r=>[r.id,r])),active=r=>r.state==='WAIT'||r.state==='OPEN';
 function configure(v){if(s.enabled||s.records.some(active))return false;for(const [k,min,max] of [['initial',10000,100000000],['notional',10,100000],['rr',1,5],['feeBps',0,100],['slipBps',0,100]]){if(!Number.isFinite(v[k])||v[k]<min||v[k]>max)return false;}Object.assign(s,v);return true}
 function account(source){const rows=s.records.filter(r=>r.source===source),net=rows.reduce((n,r)=>n+(r.net||0),0),used=rows.filter(active).reduce((n,r)=>n+r.notional*(1+2*r.feeBps/10000),0);return {net,used,available:s.initial+net-used}}
 function record(source,sym,p,q,now){
  if(!s.enabled||!sources.includes(source)||!p||!frames.includes(p.tf)||![1,-1].includes(p.side)||!/^[A-Z0-9_]{2,30}USDT$/.test(sym)||!q||q.sym!==sym||!Number.isFinite(q.price)||q.price<=0||!Number.isFinite(q.at)||q.at>now+1000||now-q.at>5000||!Number.isFinite(p.entry)||p.entry<=0||!Number.isFinite(p.sl)||p.sl<=0||p.side*(p.entry-p.sl)<=0||typeof p.id!=='string'||!p.id||p.id.length>250)return false;
  const id=[source,sym,p.tf,p.side,p.id].join('|');if(ids.has(id))return false;
  if(s.records.length>=3000){s.enabled=false;s.error='Đã đạt 3000 bản ghi. Xuất báo cáo trước khi bắt đầu phiên mới.';return true}
  const isRef=['bot04','bot05','bot06','bot09'].includes(source)||(['bot02','bot03'].includes(source)&&p.tp1==null),tp=isRef?p.entry+p.side*s.rr*Math.abs(p.entry-p.sl):p.tp1;
  const r={id,source,sym,tf:p.tf,side:p.side,entry:p.entry,sl:p.sl,tp:Number.isFinite(tp)?tp:null,method:p.methodLabel||(isRef?'RR_TEST':'SOURCE_TP1'),signalAt:Number.isFinite(p.signalAt)?p.signalAt:now,created:now,expires:Number.isFinite(p.expires)?Math.min(p.expires,now+1800000):now+1800000,notional:s.notional,feeBps:s.feeBps,slipBps:s.slipBps,score:p.score??null,parentSource:p.parentSource??null,parentId:p.parentId??null,state:'WAIT',net:0,mfe:0,mae:0,mode:p.side*(q.price-p.entry)>=0?'LIMIT':'STOP'};
  if(!Number.isFinite(tp)||tp<=0||p.side*(tp-p.entry)<=0){r.state='OBS_ONLY';r.reason='Không có TP hợp lệ';}
  else if(now>=r.expires||p.side*(q.price-p.sl)<=0||p.side*(tp-q.price)<=0){r.state='CANCEL';r.reason='Tín hiệu hết hạn / giá ngoài biên khi nhận';}
  else if(account(source).available<r.notional*(1+2*r.feeBps/10000)){r.state='NO_CAPITAL';r.reason='Thiếu vốn ảo; đã ghi nhận tín hiệu';}
  s.records.push(r);ids.set(id,r);return true;
 }
 function tick(sym,price,at,now){
  if(!Number.isFinite(price)||price<=0||!Number.isFinite(at)||now-at>15000||at>now+1000)return false;
  let changed=false;
  for(const r of s.records){
   if(r.sym!==sym||!active(r)||at<=r.created||at<(r.lastTick||0))continue;
   const d=r.side,slip=r.slipBps/10000,fee=r.feeBps/10000;
   r.lastTick=at;r.mark=price;
   if(r.state==='WAIT'){
    if(now>=r.expires||d*(price-r.sl)<=0||d*(r.tp-price)<=0){r.state='CANCEL';r.reason=now>=r.expires?'EXPIRED':'SL/TP BEFORE FILL';r.closedAt=now;changed=true;continue;}
    const hit=r.mode==='LIMIT'?d*(price-r.entry)<=0:d*(price-r.entry)>=0;if(!hit)continue;
    if(r.mode==='STOP'&&Math.abs(price-r.entry)>Math.min(.1*Math.abs(r.entry-r.sl),.0005*r.entry)){r.state='CANCEL';r.reason='NO CHASE';r.closedAt=now;changed=true;continue;}
    const px=price*(1+d*slip),fill=r.mode==='LIMIT'?(d===1?Math.min(px,r.entry):Math.max(px,r.entry)):px;
    if(d*(fill-r.sl)<=0||d*(r.tp-fill)<=0){r.state='CANCEL';r.reason='INVALID FILL';r.closedAt=now;changed=true;continue}
    r.fill=fill;r.qty=r.notional/fill;r.filledAt=at;r.state='OPEN';r.net=-r.notional*fee;changed=true;
   }
   if(r.state==='OPEN'){
    const move=d*(price-r.fill)/r.fill;r.mfe=Math.max(r.mfe,move);r.mae=Math.min(r.mae,move);
    const why=d*(price-r.sl)<=0?'SL':d*(price-r.tp)>=0?'TP':null;if(!why)continue;
    const px=(why==='TP'?r.tp:price)*(1-d*slip);r.net+=d*(px-r.fill)*r.qty-px*r.qty*fee;r.exit=px;r.closedAt=at;r.reason=why;r.state='CLOSED';changed=true;
   }
  }return changed;
 }
 function expire(now){let changed=false;for(const r of s.records)if(r.state==='WAIT'&&now>=r.expires){r.state='CANCEL';r.reason='EXPIRED';r.closedAt=now;changed=true}return changed}
 function cancelSource(source,now){let changed=false;for(const r of s.records)if(r.source===source&&r.state==='WAIT'){r.state='CANCEL';r.reason='SOURCE PAUSE';r.closedAt=now;changed=true}return changed}
 function stats(){return sources.map(source=>{const a=s.records.filter(r=>r.source===source),c=a.filter(r=>r.state==='CLOSED'),wins=c.filter(r=>r.net>0).length;return {source,signals:a.length,wait:a.filter(r=>r.state==='WAIT').length,open:a.filter(r=>r.state==='OPEN').length,closed:c.length,wins,net:c.reduce((n,r)=>n+r.net,0),other:a.filter(r=>!active(r)&&r.state!=='CLOSED').length,...account(source),net:c.reduce((n,r)=>n+r.net,0)}})}
 return {s,record,tick,expire,cancelSource,stats,configure,active};
}
export function forwardTestsR185(){
 const a=(x,m)=>{if(!x)throw Error(m)},e=forwardEngineR185(),now=1800000000000,q={sym:'BTCUSDT',price:100,at:now},p={id:'a',tf:'1m',side:1,entry:100,sl:98,signalAt:now};
 e.s.enabled=true;a(e.record('bot04',q.sym,p,q,now),'04');a(e.record('bot05',q.sym,p,q,now),'05');a(e.record('bot04',q.sym,{...p,id:'b'},q,now),'same lane distinct');a(!e.record('bot04',q.sym,p,q,now),'dedupe');
 a(e.s.records.length===3&&e.s.records[0].tp===104,'RR and all');
 a(!e.tick(q.sym,100,now,now),'no same instant');a(e.tick(q.sym,100,now+1,now+1),'fill');
 a(e.tick(q.sym,104,now+2,now+2)&&e.s.records.every(r=>r.state==='CLOSED'&&r.net>0),'close');
 a(e.record('bot07',q.sym,{...p,id:'c',tp1:103},q,now+3)&&e.s.records.at(-1).tp===103,'original target');
 a(e.record('bot06',q.sym,{...p,id:'d',expires:now},q,now+3)&&e.s.records.at(-1).state==='CANCEL','record expired');
 a(e.stats().find(r=>r.source==='bot04').closed===2,'stats');return '11 forward paper checks passed';
}

export function sourceTestsR186(){const e=forwardEngineR185(),n=1800000000000,q={sym:'BTCUSDT',price:100,at:n};e.s.enabled=true;for(const src of ['bot01','bot02','bot03','bot09','brain']){if(!e.record(src,q.sym,{id:'same',tf:'5m',side:1,entry:100,sl:99,tp1:103,parentSource:src==='brain'?'BOT01':null},q,n))throw Error('source '+src)}if(e.s.records.length!==5||e.s.records.find(r=>r.source==='bot09').tp!==102||e.s.records.find(r=>r.source==='brain').parentSource!=='BOT01')throw Error('source attribution');if(e.stats().length!==10)throw Error('accounts');return 'R186 source account checks passed';}
