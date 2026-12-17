// R157 read-only evaluation. Paper PnL and OHLC observations are different populations.
import {calibrationR159,adaptiveSelfTestR160} from './adaptive-r160.mjs';
import {outcomeEngineR145} from './outcome-r145.mjs';
export function performanceR157(orders,totals,study,mainStudy){
 const by=new Map(),n=v=>Number.isFinite(v)?v:0;
 const row=(source,tf)=>{const key=source+'|'+tf;if(!by.has(key))by.set(key,{source,tf,planned:0,filled:0,closed:0,wins:0,losses:0,flat:0,cancel:0,net:0,tp:[0,0,0],sl:0,liq:0});return by.get(key)};
 const closed=(Array.isArray(orders)?orders:[]).filter(o=>o&&o.state==='CLOSED'&&Number.isFinite(o.pnl)).sort((a,b)=>n(a.updated)-n(b.updated));
 let cumulative=0,peak=0,dd=0;
 for(const o of closed){cumulative+=o.pnl;peak=Math.max(peak,cumulative);dd=Math.max(dd,peak-cumulative)}
 for(const o of Array.isArray(orders)?orders:[]){if(!o||!['WAIT','OPEN','CLOSED','CANCEL'].includes(o.state))continue;const r=row(o.source||'legacy',o.tf||'—');r.planned++;if(o.state==='OPEN'||o.state==='CLOSED')r.filled++;if(o.state==='CANCEL')r.cancel++;if(o.state!=='CLOSED'||!Number.isFinite(o.pnl))continue;r.closed++;r.net+=o.pnl;r[o.pnl>0?'wins':o.pnl<0?'losses':'flat']++;for(let i=0;i<3;i++)if((o.log||[]).some(e=>e.kind==='TP'+(i+1)))r.tp[i]++;if(o.reason==='SL')r.sl++;if(o.reason==='LIQ EST')r.liq++;}
 const paper=[...by.values()].sort((a,b)=>a.source.localeCompare(b.source)||a.tf.localeCompare(b.tf)).map(r=>({...r,win:r.closed?100*r.wins/r.closed:null,fill:r.planned?100*r.filled/r.planned:null}));
 const obs=new Map();
 for(const x of [...(Array.isArray(study)?study:[]),...(Array.isArray(mainStudy)?mainStudy:[])]){if(!x?.source||!x.tf)continue;const source=x.studyR157?String(x.studyR157):x.source+' / '+x.kind,key=source+'|'+x.tf+'|'+x.regime;if(!obs.has(key))obs.set(key,{source,tf:x.tf,regime:x.regime,w:0,l:0,pending:0,excluded:0});const r=obs.get(key);if(x.state==='WIN')r.w++;else if(x.state==='LOSS')r.l++;else if(['WAIT','OPEN'].includes(x.state))r.pending++;else r.excluded++;}
 const observations=[...obs.values()].map(r=>({...r,n:r.w+r.l,win:r.w+r.l?100*r.w/(r.w+r.l):null})).sort((a,b)=>b.n-a.n);
 return {paper,observations,totals:totals||{},closed:closed.length,dd};
}
export function performanceSelfTestR157(){
 const p=performanceR157([{source:'bot07',tf:'3m',state:'CLOSED',pnl:2,updated:1,log:[{kind:'TP1'}]},{source:'bot07',tf:'3m',state:'CLOSED',pnl:-3,updated:2,reason:'SL'},{source:'bot10',tf:'5m',state:'CANCEL'}],{},[{source:'BOT07',tf:'3m',regime:'RANGE',kind:'AI',state:'WIN'}],[]);
 if(p.paper[0].closed!==2||p.paper[0].win!==50||p.paper[0].net!==-1||p.dd!==3||p.paper[0].tp[0]!==1||p.paper[1].win!==null||p.observations[0].n!==1)throw Error('R157 metrics');
 if(performanceR157([],{},[],[]).paper.length)throw Error('R157 empty data');
 return true;
}
export function performanceBrowserR157(calc,make,calibrate){
 const storageKey='vietMainStudyR158.v1',read=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}};
 const E=make(read(storageKey)||[]);let last=0,panel=null,storage=true;const throttle=new Map(),priorities=new Map();
 function priority(sym,result,now){if(!(result instanceof Map))return;priorities.set(sym,{at:now,rows:[...result].map(([key,v])=>({key,score:v.score,tier:v.tier,strategy:v.strategy,coverage:v.coverage}))});if(priorities.size>512)priorities.delete(priorities.keys().next().value);}
 function main(sym,plans,rows,now){
  const prev=throttle.get(sym)||0;if(now-prev<4000)return;throttle.set(sym,now);if(throttle.size>512)throttle.delete(throttle.keys().next().value);
  if(rows instanceof Map)for(const [tf,v] of rows)if(Array.isArray(v?.rows))E.bars(sym,tf,v.rows,now);
  for(const e of plans||[]){if(!e.mainOKR156||!Number.isFinite(e.aiR156?.score)||!e.regimeR157||!e.lifeR18)continue;const price=e.priceR157,targets=[e.tp1,e.tp2,e.tp3].filter(Number.isFinite),p={source:'BOT01',sym,tf:e.tf,side:e.side,entry:e.entry,sl:e.sl,targets,price,id:'R158:'+e.lifeR18};E.register(p,p,{regime:e.regimeR157},e.aiR156.score,'GOC',now);}
 }
 function save(){E.expire(Date.now());if(E.dirty())try{localStorage.setItem(storageKey,JSON.stringify(E.serialize()));E.clean();storage=true}catch{storage=false}}
 const pct=v=>Number.isFinite(v)?v.toFixed(1)+'%':'—',num=v=>Number.isFinite(v)?v.toFixed(2):'—';
 function render(){
  const host=document.getElementById('autoTradeR1');if(!host)return;
  if(!panel||!panel.isConnected){panel=document.createElement('details');panel.id='vietPerformanceR157';const title=document.createElement('summary');title.textContent='R160 DEV · HIỆU SUẤT / AI THÍCH ỨNG / KIỂM CHỨNG';const body=document.createElement('div');body.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;font:12px/1.5 system-ui';panel.append(title,body);(host.querySelector('[data-trade-panel-r182]')||host).append(panel);panel.addEventListener('toggle',()=>{if(panel.open)render()})}
  if(!panel.open||document.hidden||panel.closest('[hidden]'))return;
  const paper=window.autoTradeR1?.performanceR157?.(),p=calc(paper?.orders,paper?.totals,read('vietBrainStudyR145.v1'),[...(read('vietMainStudyR157.v1')||[]).map(x=>({...x,studyR157:'MAIN R157'})),...E.serialize().map(x=>({...x,studyR157:'MAIN R158+'}))]);
  const out=['PAPER · Lệnh đóng trên thiết bị này, PnL sau phí mô phỏng.','Mẫu lệnh chi tiết được giữ giới hạn 300 lệnh không hoạt động; số liệu theo khung chỉ trong mẫu còn lưu.','Drawdown PnL lệnh đóng (không phải drawdown equity): '+num(p.dd)+' USDT · '+p.closed+' lệnh đóng.'];
  for(const [k,v] of Object.entries(p.totals))out.push(k.toUpperCase()+' · tích lũy: '+(v.closed??0)+' đóng · '+num(v.net)+' USDT (gồm PnL đã thực hiện của lệnh mở nếu có)');
  for(const r of p.paper)out.push(r.source.toUpperCase()+' '+r.tf.toUpperCase()+' | '+r.closed+' đóng · thắng '+pct(r.win)+' · khớp '+pct(r.fill)+' · PnL '+num(r.net)+' | TP1/2/3 '+r.tp.join('/')+' · SL '+r.sl+' · LIQ '+r.liq);
  if(!p.paper.length)out.push('Chưa có nhật ký PAPER đủ dữ liệu.');
  out.push('','NGHIÊN CỨU OHLC · KHÔNG PHẢI LỆNH PAPER · TP1/SL theo nến đóng; bỏ mẫu mơ hồ/thiếu dữ liệu.');
  for(const r of p.observations.slice(0,60))out.push(r.source+' '+r.tf.toUpperCase()+' '+r.regime+' · '+r.n+' mẫu rõ · '+(r.n>=50?pct(r.win)+' quan sát':'chưa đủ 50 mẫu')+' · '+r.pending+' chờ · '+r.excluded+' loại');
  if(!p.observations.length)out.push('Chưa có mẫu nghiên cứu.');
  const now=Date.now(),cal=calibrate(E.serialize(),now);out.push('','R159 · TỶ LỆ TP1/SL QUAN SÁT (180 ngày; chỉ R158+; CI Wilson 95%)');for(const r of cal.slice(0,40))out.push(r.tf.toUpperCase()+' '+r.regime+' '+(r.side===1?'LONG':'SHORT')+' · điểm '+r.band*20+'–'+(r.band===4?100:r.band*20+19)+' · '+r.n+' mẫu · '+(r.win===null?r.reason:r.win+'% ('+r.lo+'–'+r.hi+'%)')+' · mơ hồ '+r.uncertain+' · ngoài mẫu '+r.other);if(!cal.length)out.push('Chưa có dữ liệu kết thúc hợp lệ.');
  const live=[...priorities].filter(([,v])=>now-v.at<=30000&&v.at<=now).flatMap(([sym,v])=>v.rows.map(r=>({...r,sym}))).sort((a,b)=>(b.score??-1)-(a.score??-1));out.push('','R160 · ƯU TIÊN QUÉT LIVE · '+live.length+' hướng/khung còn mới');for(const r of live.slice(0,20))out.push(r.sym+' '+r.key+' · '+(r.score??'—')+'/100 · '+r.strategy+' · dữ liệu '+r.coverage+'%');if(!live.length)out.push('Chờ BOT chính quét.');
  out.push('Không tự chỉnh trọng số AI. Dữ liệu lưu riêng theo trình duyệt/Worker.'+(!storage?' LỖI LƯU NGHIÊN CỨU.':''));
  const body=panel.lastElementChild,txt=out.join('\n');if(body.textContent!==txt)body.textContent=txt;
 }
 window.vietPerformanceR157=Object.freeze({main,priority});
 setInterval(()=>{save();if(!document.hidden&&!window.vrUiScrollingR110?.())render()},5000);window.addEventListener('pagehide',save);
}
export function applyPerformanceR157(html){
 performanceSelfTestR157();adaptiveSelfTestR160();
 const a='window.autoTradeR1={feed,feed10,pauseSource10,priceTick:';if(html.split(a).length!==2)throw Error('R157 paper read hook');
 html=html.replace(a,()=> 'window.autoTradeR1={performanceR157:()=>({orders:s.orders.map(o=>({source:o.source,tf:o.tf,state:o.state,pnl:o.pnl,updated:o.updated,reason:o.reason,log:(o.log||[]).map(e=>({kind:e.kind}))})),totals:JSON.parse(JSON.stringify(s.sourceTotalsR148||{}))}),feed,feed10,pauseSource10,priceTick:');
 const js='('+performanceBrowserR157.toString()+')('+performanceR157.toString()+','+outcomeEngineR145.toString()+','+calibrationR159.toString()+');';new Function(js);
 return html+'<script id="vietPerformanceR157Script">'+js+'</script>';
}
