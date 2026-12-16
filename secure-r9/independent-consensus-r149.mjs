// R149 shadow study. Two blind directional engines, one raw-market cache, no execution adapter.
import {outcomeEngineR145} from './outcome-r145.mjs';
import {plannerR151,plannerSelfTestR151} from './planner-r151.mjs';
export function consensusEngineR149(makePlanner){
 const P=makePlanner?makePlanner():null;
 const spans={'1m':60000,'3m':180000,'5m':300000,'15m':900000,'30m':1800000,'1h':3600000,'2h':7200000,'4h':14400000,'6h':21600000,'8h':28800000,'12h':43200000,'1d':86400000,'1w':604800000};
 const fin=Number.isFinite,mean=a=>a.reduce((s,x)=>s+x,0)/a.length,ema=(a,n)=>a.reduce((v,x)=>v+(x-v)*2/(n+1),a[0]);
 function market(raw,tf,at){
  const span=spans[tf];if(!span||!fin(at)||!Array.isArray(raw))return null;
  const a=raw.slice(-100).map(r=>Array.isArray(r)&&r.length>=11?[0,1,2,3,4,5,6,9].map(i=>Number(r[i])):[]);
  if(a.length<35||a.some((r,i)=>r.length!==8||!r.every(fin)||r[1]<=0||r[3]<=0||r[2]<Math.max(r[1],r[4])||r[3]>Math.min(r[1],r[4])||r[5]<0||r[7]<0||r[7]>r[5]||r[6]!==r[0]+span-1||(i&&r[0]-a[i-1][0]!==span)||r[0]>at))return null;
  const last=a.at(-1),closed=a.filter(r=>r[6]<at);if(closed.length<34||at-last[0]>=2*span)return null;
  const tr=closed.slice(1).map((r,i)=>Math.max(r[2]-r[3],Math.abs(r[2]-closed[i][4]),Math.abs(r[3]-closed[i][4]))),atr=mean(tr.slice(-14));
  if(!(atr>0))return null;return {tf,at,price:last[4],closed,atr};
 }
 function flowRaw(flow,now){const f=flow?.flow,fp=f?.footprint;return f?.complete&&fin(f.delta)&&Math.abs(f.delta)<=100&&fin(f.last)&&now>=f.last&&now-f.last<=8000&&fp?{delta:f.delta,buyStack:fp.buyStack,sellStack:fp.sellStack,absorption:f.absorption}:null;}
 function plan(m,side,mode){
  const a=m.closed,p=m.price,k=mode==='trend'?6:10,near=a.slice(-k),past=a.slice(-34,-k),lo=Math.min(...near.map(r=>r[3])),hi=Math.max(...near.map(r=>r[2]));
  const e=side===1?Math.min(p,Math.max(lo,p-.35*m.atr)):Math.max(p,Math.min(hi,p+.35*m.atr));
  const s=side===1?lo-.15*m.atr:hi+.15*m.atr,risk=side*(e-s),cost=e*.0014;
  if(!(e>0&&s>0&&risk>=.35*m.atr&&risk<=3*m.atr&&Math.abs(p-e)<=m.atr))return null;
  const targets=[...new Set(past.map(r=>side===1?r[2]:r[3]))].filter(t=>side*(t-p)>0&&side*(t-e)-cost>=1.5*(risk+cost)).sort((x,y)=>side*(x-y));
  if(!targets.length)return null;const t=targets[0];return {entry:e,sl:s,targets:[t],rr:(side*(t-e)-cost)/(risk+cost)};
 }
 // AI: trend/momentum + taker volume. Never receives the original plan or reviewer result.
 function ai(m,flow,higher=[]){
  if(!m)return {side:0,reason:'Thiếu nến hợp lệ',plan:null};
  const a=m.closed,c=a.map(r=>r[4]),fast=ema(c.slice(-35),9),slow=ema(c.slice(-50),21),gap=(fast-slow)/m.atr,mom=(c.at(-1)-c.at(-6))/m.atr;
  const q=a.slice(-10),vol=q.reduce((s,r)=>s+r[5],0),delta=vol?100*q.reduce((s,r)=>s+2*r[7]-r[5],0)/vol:null;
  let side=gap>.18&&mom>.35?1:gap<-.18&&mom<-.35?-1:0;
  let why=side?'Xu hướng và động lượng đồng thuận':'EMA/động lượng chưa đồng thuận';
  if(side&&fin(delta)&&side*delta<-15){side=0;why='Taker Volume ngược hướng';}
  if(side&&flow&&(side*flow.delta<-35||side===1&&flow.absorption==='SELL_ABSORPTION_CANDIDATE'||side===-1&&flow.absorption==='BUY_ABSORPTION_CANDIDATE')){side=0;why='Footprint ngược hướng hoặc nghi hấp thụ';}
  const setup=side?(P?P.build(m,side,'trend',higher):plan(m,side,'trend')):null;if(side&&!setup)why+='; thiếu mốc RR hợp lệ';
  return {side,plan:setup,why,reason:'EMA9/21 '+gap.toFixed(2)+' ATR · Momentum '+mom.toFixed(2)+' ATR · Taker '+(delta===null?'—':delta.toFixed(1)+'%')};
 }
 // Reviewer: price structure and auction rejection/breakout, no AI indicators, side or plan passed in.
 function review(m,flow,higher=[]){
  if(!m)return {side:0,reason:'Thiếu nến hợp lệ',plan:null};
  const a=m.closed,last=a.at(-1),past=a.slice(-21,-1),h=Math.max(...past.map(r=>r[2])),l=Math.min(...past.map(r=>r[3])),span=last[2]-last[3],v=mean(past.map(r=>r[5])),rvol=v>0?last[5]/v:0,close=last[4],upper=last[2]-Math.max(last[1],close),lower=Math.min(last[1],close)-last[3];
  const up=close>h&&rvol>=1.15,down=close<l&&rvol>=1.15;
  const rejectLow=span>0&&last[3]<l&&close>l&&lower/span>=.45,rejectHigh=span>0&&last[2]>h&&close<h&&upper/span>=.45;
  let side=(up||rejectLow)&&!(down||rejectHigh)?1:(down||rejectHigh)&&!(up||rejectLow)?-1:0;
  let why=side?'Phá biên hoặc quét thanh khoản hợp lệ':'Chưa có phá biên/quét thanh khoản đạt chuẩn';
  if(side&&flow&&(side*flow.delta<-25||side===1&&flow.sellStack>=3||side===-1&&flow.buyStack>=3)){side=0;why='Delta/Stacked Imbalance ngược hướng';}
  const setup=side?(P?P.build(m,side,'structure',higher):plan(m,side,'structure')):null;if(side&&!setup)why+='; thiếu mốc RR hợp lệ';
  return {side,plan:setup,why,reason:'Biên 20 nến · '+(rejectLow?'quét đáy':rejectHigh?'quét đỉnh':up?'phá đỉnh':down?'phá đáy':'chưa phá biên')+' · RVOL '+rvol.toFixed(2)+'x'};
 }
 function compare(original,a,b){
  const s=original.side,valid=x=>x&&[1,-1].includes(x.side);
  if((valid(a)&&a.side!==s)||(valid(b)&&b.side!==s))return 'MÂU THUẪN · không ép đồng thuận';
  if(!valid(a)||!valid(b))return 'CHỜ · thiếu đồng thuận hướng';
  if(!a.plan||!b.plan)return 'CÙNG HƯỚNG · chưa đủ mốc giá độc lập';
  return '3/3 CÙNG HƯỚNG · 3 kịch bản riêng';
 }
 function summarize(records){
  const done=records.filter(x=>x.state==='WIN'||x.state==='LOSS').sort((a,b)=>a.ended-b.ended);let net=0,peak=0,dd=0,w=0,l=0;
  for(const x of done){const risk=Math.abs(x.entry-x.sl)+x.entry*.0014,reward=Math.max(0,Math.abs(x.tp-x.entry)-x.entry*.0014);if(!(risk>0))continue;const r=x.state==='WIN'?reward/risk:-1;net+=r;peak=Math.max(peak,net);dd=Math.max(dd,peak-net);if(r>0)w++;else l++;}
  return {w,l,n:w+l,net,dd,excluded:records.filter(x=>!['WIN','LOSS','WAIT','OPEN'].includes(x.state)).length,active:records.filter(x=>['WAIT','OPEN'].includes(x.state)).length};
 }
 return {market,flowRaw,ai,review,compare,summarize};
}
export function consensusBrowserR149(make,makeStudy,makePlanner){
 const E=make(makePlanner),P=makePlanner(),cache=new Map(),latest=new Map(),names=['GOC','AI','REVIEW'],studies={},locks=new Map();let storage=true,panel=null,timer=0;
 try{for(const [key,value] of JSON.parse(localStorage.getItem('vietPlannerR151.locks')||'[]'))if(typeof key==='string'&&value?.plan&&Number.isFinite(value.created)&&Date.now()-value.created<7*86400000)locks.set(key,value);}catch{}
 for(const name of names){let data=[];try{data=JSON.parse(localStorage.getItem('vietConsensusR149.'+name)||'[]')}catch{storage=false}studies[name]=makeStudy(data);}
 function persist(){try{localStorage.setItem('vietPlannerR151.locks',JSON.stringify([...locks].slice(-180)));}catch{storage=false;}for(const name of names){const s=studies[name];if(s.dirty())try{localStorage.setItem('vietConsensusR149.'+name,JSON.stringify(s.serialize()));s.clean();}catch{storage=false;}}}
 function publish(sym,tf,raw,now){
  const m=E.market(raw,tf,now);if(!m||!/^[A-Z0-9_]{2,30}USDT$/.test(sym))return;
  const k=sym+'|'+tf;if(cache.get(k)?.at>now)return;cache.delete(k);cache.set(k,m);if(cache.size>80)cache.delete(cache.keys().next().value);
  for(const s of Object.values(studies))s.bars(sym,tf,raw,now);
 }
 const direction=x=>x?.side===1?'LONG':x?.side===-1?'SHORT':'CHỜ',fmt=x=>Number.isFinite(x)?Number(x.toPrecision(7)).toString():'—',line=(name,x)=>name+' '+direction(x)+(x?.plan?' · CHỜ ENTRY '+fmt(x.plan.entry)+' · SL '+fmt(x.plan.sl)+' · '+x.plan.targets.map((t,i)=>'TP'+(i+1)+' '+fmt(t)).join(' / ')+(Number.isFinite(x.plan.rr)?' · RR '+x.plan.rr.toFixed(2):'')+(x.held?' · giữ kế hoạch':''):' · không có kế hoạch riêng');
 function health(sym,tf,price,now){const m=cache.get(sym+'|'+tf);if(!m)return 'thiếu nến thô';if(now<m.at||now-m.at>60000)return 'nến thô quá hạn';if(!Number.isFinite(price)||Math.abs(m.price-price)>Math.max(m.atr*.5,price*.002))return 'giá snapshot lệch';return null;}
 function observe(p,flow,now,study=true){
  const m=cache.get(p.sym+'|'+p.tf);
  if(health(p.sym,p.tf,p.price,now))return null;
  const f=E.flowRaw(flow,now);
  // Blind analysis first; both engines receive only raw market and raw flow.
  const frames=['1m','3m','5m','15m','30m','1h','2h','4h','6h','8h','12h','1d','1w'],span=Number(p.tf.slice(0,-1))*({m:60000,h:3600000,d:86400000,w:604800000}[p.tf.slice(-1)]||0),higher=frames.slice(frames.indexOf(p.tf)+1).map(tf=>cache.get(p.sym+'|'+tf)).filter(v=>v&&now>=v.at&&now-v.at<=120000).slice(0,2);
  const a=E.ai(m,f,higher),b=E.review(m,f,higher),fresh={};for(const [name,x] of [['AI',a],['REVIEW',b]]){const key=[name,p.sym,p.tf].join('|'),old=locks.get(key),life=P.lifecycle(old,x.plan,x.side,m,now,span);if(life.record){locks.delete(key);locks.set(key,life.record);if(locks.size>180)locks.delete(locks.keys().next().value);}if(life.record&&!life.record.ended){const r=life.record;if(x.side===r.side){x.plan=r.plan;x.held=!life.fresh;fresh[name]=life.fresh;x.why+=(x.held?' · giữ mốc đã khóa':'');}else{x.plan=null;x.why+=' · kế hoạch cũ còn theo dõi, chưa phát mới';}}else{x.plan=null;}}
  const verdict=E.compare(p,a,b),id=JSON.stringify([p.source,p.sym,p.tf,p.side,p.entry,p.sl,p.targets?.[0]]);
  const row={at:now,source:p.source,sym:p.sym,tf:p.tf,original:p,ai:a,review:b,verdict,flow:f};
  const key=[p.source,p.sym,p.tf,p.side].join('|');latest.delete(key);latest.set(key,row);if(latest.size>100)latest.delete(latest.keys().next().value);
  // Same observation clock, same execution assumptions; no pre-signal bars, no order engine.
  const regime={regime:'RANGE'},score=50; // constant study label, not a prediction or probability.
  const register=(name,x,plan)=>{if(!plan||!x.side)return;const q={...p,side:x.side,id:name==='GOC'?id:JSON.stringify(['R151',name,p.sym,p.tf,x.side,plan.entry,plan.sl,plan.targets]),price:m.price};studies[name].register(q,plan,regime,score,'GOC',now);};
  if(study)register('GOC',p,p);if(fresh.AI)register('AI',a,a.plan);if(fresh.REVIEW)register('REVIEW',b,b.plan);
  schedule();
  return {brief:[line('AI',a)+' · '+(a.plan?a.plan.basis:a.why||a.reason),line('PB',b)+' · '+(b.plan?b.plan.basis:b.why||b.reason),'Tổng hợp: '+verdict].join('\n'),verdict,planKeys:[P.key(a),P.key(b)]};
 }
 function stats(){return Object.fromEntries(names.map(n=>{const records=studies[n].serialize(),sources=[...new Set(records.map(x=>x.source))].sort();return [n,{...E.summarize(records),bySource:Object.fromEntries(sources.map(source=>[source,E.summarize(records.filter(x=>x.source===source))]))}];}));}
 function schedule(){if(panel?.open&&!timer)timer=setTimeout(()=>{timer=0;paint()},1000);}
 function paint(){if(!panel?.open||document.hidden)return;const s=stats(),out=panel.querySelector('pre');const lines=['R151 · 3 phương pháp độc lập về logic · dữ liệu thị trường dùng chung','Ghi nhận TP1/SL tương lai · PnL chuẩn hóa R (1R = rủi ro mỗi lệnh), không phải PnL USDT.','Giả định phí/trượt 0,14%; chưa gồm funding. Mẫu thiếu/không rõ không tính thắng thua.',...names.map(n=>{const x=s[n];return n+' · '+x.w+' thắng / '+x.l+' thua · '+(x.n?(100*x.w/x.n).toFixed(1)+'% ('+x.n+' mẫu)':'chưa có mẫu')+' · PnL '+x.net.toFixed(2)+'R · DD '+x.dd.toFixed(2)+'R · theo dõi '+x.active+' · loại '+x.excluded;}),'Lưu '+(storage?'trên thiết bị':'lỗi bộ nhớ')];
  for(const n of names){for(const [source,x] of Object.entries(s[n].bySource))lines.push(n+' / '+source+' · '+x.w+'W/'+x.l+'L · '+x.net.toFixed(2)+'R · '+x.n+' mẫu rõ');}for(const r of [...latest.values()].reverse().slice(0,10))lines.push('────────',r.sym+' '+r.tf+' · '+r.source+' · '+new Date(r.at).toLocaleTimeString(),line('GỐC',{side:r.original.side,plan:r.original}),line('AI',r.ai),r.ai.reason,line('PHẢN BIỆN',r.review),r.review.reason,r.flow?'Footprint Δ '+r.flow.delta.toFixed(1)+'% · stack '+r.flow.buyStack+'/'+r.flow.sellStack:'Footprint thiếu mẫu mới',r.verdict);
  const text=lines.join('\n');if(out.textContent!==text)out.textContent=text;
 }
 function mount(){const host=document.getElementById('vietBrainDockR140')?.querySelector('[data-brain-panels]')||document.getElementById('vr1');if(!host)return;if(panel){if(panel.parentNode!==host)host.append(panel);return;}panel=document.createElement('details');panel.id='vietConsensusR149';const title=document.createElement('summary');title.textContent='R151 · KẾ HOẠCH AI / PHẢN BIỆN / TỔNG HỢP';const out=document.createElement('pre');out.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;max-height:380px;overflow:auto;font-size:11px';panel.append(title,out);host.append(panel);panel.addEventListener('toggle',()=>{if(panel.open)paint()});}
 function watch(){return [...new Map(Object.values(studies).flatMap(s=>s.serialize().filter(x=>x.state==='WAIT'||x.state==='OPEN').map(x=>[x.sym+'|'+x.tf,{sym:x.sym,tf:x.tf}]))).values()].slice(0,60);}
 window.vietConsensusR149=Object.freeze({publish,observe,watch,stats,health});
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
 setInterval(()=>{mount();for(const s of Object.values(studies))s.expire(Date.now());persist();schedule()},5000);window.addEventListener('pagehide',persist);
}
export function consensusSelfTestR149(){
 const E=consensusEngineR149(),t=1800000000000,span=60000;
 const raw=Array.from({length:60},(_,i)=>{const p=100+i*.15,at=t-(59-i)*span;return [at,p,p+.3,p-.3,p+.1,100,at+span-1,0,100,60,0]});
 const m=E.market(raw,'1m',t+1000);if(!m||E.ai(m,null).side!==1)throw Error('R149 independent AI rising');
 const pb=E.review(m,null);if(pb.side!==0||E.compare({side:1},E.ai(m,null),pb)!=='CHỜ · thiếu đồng thuận hướng')throw Error('R149 blind disagreement');
 const broken=raw.slice();broken.splice(30,1);if(E.market(broken,'1m',t+1000)!==null)throw Error('R149 gap guard');
 if(E.flowRaw({flow:{complete:true,last:t-9000,delta:40,footprint:{}}},t)!==null)throw Error('R149 stale flow');
 const p={entry:100,sl:99,tp:102,state:'WIN',ended:1},s=E.summarize([p,{...p,state:'LOSS',ended:2},{...p,state:'AMBIGUOUS',ended:3}]);if(s.w!==1||s.l!==1||s.excluded!==1||Math.abs(s.dd-1)>1e-9)throw Error('R149 R stats');
 if(E.compare({side:1},{side:1,plan:{}},{side:-1,plan:{}})!=='MÂU THUẪN · không ép đồng thuận')throw Error('R149 opposite');
 return true;
}
export function applyConsensusR149(html){consensusSelfTestR149();plannerSelfTestR151();const js='('+consensusBrowserR149.toString()+')('+consensusEngineR149.toString()+','+outcomeEngineR145.toString()+','+plannerR151.toString()+');';new Function(js);return html+'<script id="vietConsensusR149Script">'+js+'</script>';}
