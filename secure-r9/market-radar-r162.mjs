// R162 MAIN market-wide radar. No signals, orders or extra REST requests.
export function marketRadarR162(symbols){
 const allowed=new Set(symbols),data=new Map(),served=new Map();let picks=0,rankAt=-Infinity,ranked=[],last=0;
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 function ingest(batch,now){
  if(!Array.isArray(batch)||!Number.isFinite(now))return 0;
  let count=0;
  for(const x of batch){
   if(!allowed.has(x?.s)||x.e!=='24hrMiniTicker'||[x.E,x.c,x.o,x.q].some(v=>v==null||v===''))continue;
   const at=Number(x.E),p=Number(x.c),o=Number(x.o),q=Number(x.q);
   if(![at,p,o,q].every(Number.isFinite)||!(p>0&&o>0&&q>=0)||at>now+1000||now-at>15000)continue;
   const old=data.get(x.s);if(old&&at<=old.at)continue;
   let h=old&&at-old.at<=15000?old.h:[];
   h=h.filter(y=>at-y.at<=90000);if(!h.length||at-h.at(-1).at>=4000)h.push({at,p});
   data.set(x.s,{at,p,o,q,h});last=Math.max(last,at);count++;
  }
  return count;
 }
 function snapshot(now,long=true,short=true){
  if(now-rankAt<5000)return ranked;
  rankAt=now;ranked=[];
  for(const [sym,x] of data){
   if(now-x.at>15000||x.at>now+1000)continue;
   const a=[...x.h].reverse().find(y=>x.at-y.at>=15000&&x.at-y.at<=25000),b=[...x.h].reverse().find(y=>x.at-y.at>=55000&&x.at-y.at<=70000);
   if(!a)continue;
   const m15=100*(x.p/a.p-1),m60=b?100*(x.p/b.p-1):null,d24=100*(x.p/x.o-1),side=Math.sign(m15||m60||d24);
   if(!side||side>0&&!long||side<0&&!short)continue;
   const activity=clamp(Math.abs(m15)*55,0,55)+clamp(Math.abs(m60??0)*18,0,25),liquidity=clamp(Math.log10(Math.max(1,x.q))*3-8,0,17);
   const score=Math.round(clamp(activity+liquidity+(m60!==null&&Math.sign(m60)===side?3:0),0,100));
   ranked.push({sym,score,side,m15,m60,d24,at:x.at});
  }
  ranked.sort((a,b)=>b.score-a.score||a.sym.localeCompare(b.sym));return ranked;
 }
 function pick(queue,now,long,short){
  if(!queue.length)return null;picks++;
  let i=0;if(picks%3!==0){
   const available=new Set(queue),r=snapshot(now,long,short).slice(0,100).find(x=>now-x.at<=15000&&x.score>=20&&available.has(x.sym)&&now-(served.get(x.sym)??-Infinity)>=120000);
   if(r)i=queue.indexOf(r.sym);
  }
  const [sym]=queue.splice(i,1);served.set(sym,now);return sym;
 }
 function info(now,long,short){
  const fresh=[...data.values()].filter(x=>now-x.at<=15000&&x.at<=now+1000).length,rows=snapshot(now,long,short).filter(x=>now-x.at<=15000&&x.at<=now+1000);
  return {fresh,total:allowed.size,ready:rows.length,shortlist:rows.filter(x=>x.score>=20).slice(0,100),last};
 }
 return {ingest,pick,info};
}
export function marketRadarSelfTestR162(){
 const n=1800000000000,E=marketRadarR162(['AAAUSDT','BBBUSDT','CCCUSDT','DDDUSDT']),event=(s,p,t,q=10000000)=>({e:'24hrMiniTicker',s,E:t,c:p,o:100,q});
 E.ingest([event('AAAUSDT',100,n),event('BBBUSDT',100,n),event('CCCUSDT',100,n),event('DDDUSDT',100,n)],n);
 E.ingest([event('AAAUSDT',100.1,n+16000),event('BBBUSDT',102,n+16000)],n+16000);
 const t=n+32000;
 for(let k=4;k<=16;k+=4)E.ingest([event('AAAUSDT',100.1+k*.01,n+16000+k*1000),event('BBBUSDT',102+k*.2,n+16000+k*1000)],n+16000+k*1000);
 const info=E.info(t,true,true);if(info.fresh!==2||info.shortlist[0]?.sym!=='BBBUSDT')throw Error('R162 rank/coverage');
 if(E.ingest([event('AAAUSDT',999,t-1),event('OUTUSDT',100,t),event('AAAUSDT',100,t+9000)],t)!==0)throw Error('R162 stale/unknown/future guard');
 const queue=['CCCUSDT','DDDUSDT','AAAUSDT','BBBUSDT'];
 if(E.pick(queue,t,true,true)!=='BBBUSDT'||E.pick(queue,t,true,true)!=='AAAUSDT'||E.pick(queue,t,true,true)!=='CCCUSDT')throw Error('R162 priority/FIFO');
 if(E.info(t+16000,true,true).fresh!==0||E.info(t+16000,true,true).shortlist.length)throw Error('R162 stale');
 // Queue fallback retains all symbols when there is no radar data.
 const F=marketRadarR162(['AAAUSDT','BBBUSDT']),fifo=['AAAUSDT','BBBUSDT'];if(F.pick(fifo,t,true,true)!=='AAAUSDT'||F.pick(fifo,t,true,true)!=='BBBUSDT')throw Error('R162 offline FIFO');
 return true;
}
export function radarSocketR162(engine,isCurrent){
 let ws=null,retry=0,attempt=0,last=0,opened=0,stopped=false,status='CHỜ RADAR';
 function close(){const w=ws;ws=null;if(w)try{w.close()}catch{}}
 function delay(now){retry=now+Math.min(60000,2000*2**Math.min(attempt++,5));}
 function connect(now){
  if(stopped||!isCurrent()||ws||now<retry)return;
  try{
   const w=new WebSocket('wss://fstream.binance.com/market/ws/!miniTicker@arr');ws=w;opened=now;status='ĐANG KẾT NỐI';
   w.onopen=()=>{if(ws!==w||!isCurrent())return;opened=Date.now();status='CHỜ DỮ LIỆU'};
   w.onmessage=e=>{if(ws!==w||!isCurrent())return;try{const v=JSON.parse(e.data),n=Date.now();if(engine.ingest(Array.isArray(v)?v:v?.data,n)){last=n;attempt=0;status='LIVE'}}catch{}};
   w.onerror=()=>{if(ws===w)status='LỖI WS'};
   w.onclose=()=>{if(ws!==w)return;ws=null;delay(Date.now());status='KẾT NỐI LẠI'};
  }catch{delay(now);status='LỖI KẾT NỐI'}
 }
 function tick(now){if(stopped||!isCurrent())return;if(ws&&now-Math.max(last,opened)>30000){close();delay(now);status='DỮ LIỆU CŨ · KẾT NỐI LẠI'}connect(now)}
 return {tick,stop:()=>{stopped=true;close()},status:()=>status};
}
export function radarPaintR162(p,q,label,radar,status){
 const r=radar?' · RADAR '+radar.fresh+'/'+radar.total+' mã mới · sơ lọc '+radar.ready+' · ưu tiên '+radar.shortlist.length+' · '+status:'';
 if(q.textContent!==label+r)q.textContent=label+r;
 let diag=p.querySelector('[data-radar-r162]');
 if(!diag){diag=document.createElement('details');diag.setAttribute('data-radar-r162','');const title=document.createElement('summary'),pre=document.createElement('pre');title.textContent='R162 · RADAR TOÀN THỊ TRƯỜNG';pre.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;max-height:240px;overflow:auto';diag.append(title,pre);q.after(diag)}
 if(diag.open){const text=radar?['RADAR: '+radar.fresh+'/'+radar.total+' mã có ticker mới','Ưu tiên '+radar.shortlist.length+' mã (tối đa 100); 1/3 lượt FIFO chống bỏ sót.','Điểm radar từ biến động ngắn và thanh khoản 24h; không phải điểm AI / xác suất thắng.',...radar.shortlist.slice(0,25).map(x=>x.sym+' · '+(x.side===1?'TĂNG':'GIẢM')+' · radar '+x.score+'/100 · Δ15s '+x.m15.toFixed(2)+'% · Δ60s '+(x.m60===null?'—':x.m60.toFixed(2)+'%'))].join('\n'):'Chưa khởi động radar.';if(diag.lastElementChild.textContent!==text)diag.lastElementChild.textContent=text}
}
export function applyRadarR162(html){
 marketRadarSelfTestR162();
 const main=html.indexOf('function mainStableR120(st,entries,now,ok){');
 const start=html.lastIndexOf('const MODES=[5,10,20,30], ROTATE=150000',main),end=html.indexOf('return {start,stop,state,frames:BOT07_FRAMES13',main);
 if(main<0||start<0||start>=main||end<=main||html.indexOf('function mainStableR120(st,entries,now,ok){',main+1)>=0)throw Error('R162 MAIN scope: '+[start,main,end].join('/'));
 let m=html.slice(start,end);
 const one=(a,b)=>{if(m.split(a).length!==2)throw Error('R162 MAIN anchor '+a.slice(0,100)+' '+(m.split(a).length-1));m=m.replace(a,()=>b)};
 one('let maxActive=10;','let maxActive=20;');
 m=m.replaceAll('main07R2capacity','main07R162capacity');
 one('const sent=new Map(),mainMemoryR120=new Map();',marketRadarR162.toString()+'\n'+radarSocketR162.toString()+'\n'+radarPaintR162.toString()+'\nlet radarR162=null,radarWSR162=null;\nconst sent=new Map(),mainMemoryR120=new Map();');
 one('function stop(){running=false;session++;','function stop(){radarWSR162?.stop();radarWSR162=null;radarR162=null;running=false;session++;');
 one('queue=[...all];','queue=[...all];radarR162=marketRadarR162(all);radarWSR162=radarSocketR162(radarR162,()=>running&&session===id);radarWSR162.tick(Date.now());');
 one('const sym=queue.shift();if(!slots.some(x=>x.sym===sym))','const sym=radarR162?.pick(queue,Date.now(),!!cfg.long?.length,!!cfg.short?.length)||queue.shift();if(sym&&!slots.some(x=>x.sym===sym))');
 one('const now=Date.now();refill();for(const st of [...slots])','const now=Date.now();radarWSR162?.tick(now);refill();for(const st of [...slots])');
 one('now-st.firstComplete>=ROTATE&&!st.busy','now-st.firstComplete>=(st.alerts.size||st.planEligibleR4||st.readyR3?ROTATE:60000)&&!st.busy');
 one('if(q.textContent!==label)q.textContent=label;','radarPaintR162(p,q,label,radarR162?.info(Date.now(),!!cfg?.long?.length,!!cfg?.short?.length),radarWSR162?.status()||"CHỜ");');
 m=m.replace('BOT CHÍNH · R12.1 · ENGINE 07 R11.9','BOT CHÍNH · R162 · RADAR + AI FIRST');
 return html.slice(0,start)+m+html.slice(end);
}
