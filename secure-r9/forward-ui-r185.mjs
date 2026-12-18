import {forwardEngineR185,forwardTestsR185} from './forward-paper-r185.mjs';
export function forwardBrowserR185(make){
 const key='viet-forward-paper-r185.v1';let saved={};try{saved=JSON.parse(localStorage.getItem(key)||'{}')}catch{}
 const engine=make(saved),s=engine.s;let panel=null,dirty=false,lastPaint=0;const sockets=new Map(),retry=new Map(),pending=new Map();
 function save(){try{localStorage.setItem(key,JSON.stringify(s));dirty=false;return true}catch{s.enabled=false;s.error='Không lưu được sổ PAPER; đã dừng nhận lệnh mới';return false}}
 function record(source,sym,p,q,now){const receive=['bot02','bot03','bot04','bot05','bot06'].includes(source)?engine.market:engine.record;if(receive(source,sym,p,q,now)){dirty=true;save();const r=s.records.at(-1);if(r?.protection==='PENDING'){try{r.analysisRequestedAt=now;window.vietChartR147?.ensure(sym,r.tf,now,1,false,true)}catch{}}return true}return false}
 function tick(sym,p,t){const now=Date.now();if(engine.tick(sym,p,t,now)){dirty=true;save()}for(const r of s.records){if(r.sym!==sym||r.state!=='OPEN'||r.protection!=='PENDING')continue;try{const brain=window.vietSuperBrainR138?.snapshot(sym,r.tf,now);if(engine.protect(r.id,brain,p,t,now))save();else if(now-(r.analysisRequestedAt||0)>=3000){r.analysisRequestedAt=now;window.vietChartR147?.ensure(sym,r.tf,now,1,false,true);}}catch{}}if(!s.enabled||!Number.isFinite(t)||now-t>5000||t>now+1000)return;for(const [id,x] of pending){if(x.sym!==sym||t<x.received)continue;pending.delete(id);if(now<=x.expires)record(x.source,sym,x.plan,{sym,price:p,at:t},now);}}
 function sync(){
  const now=Date.now();for(const [id,x] of pending)if(now>x.expires||!s.enabled)pending.delete(id);const wanted=new Set([...s.records.filter(engine.active).map(r=>r.sym),...Array.from(pending.values(),x=>x.sym)]);
  for(const [sym,ws] of sockets)if(!wanted.has(sym)){sockets.delete(sym);ws.close()}
  for(const sym of wanted){if(sockets.size>=100)break;if(sockets.has(sym)||now<(retry.get(sym)||0))continue;
   try{const ws=new WebSocket('wss://fstream.binance.com/market/ws/'+sym.toLowerCase()+'@aggTrade');sockets.set(sym,ws);
    ws.onmessage=e=>{if(sockets.get(sym)!==ws)return;try{const d=JSON.parse(e.data);if(d.s===sym&&d.e==='aggTrade')tick(sym,+d.p,+d.T)}catch{}};
    ws.onclose=()=>{if(sockets.get(sym)===ws){sockets.delete(sym);retry.set(sym,Date.now()+5000)}};ws.onerror=()=>ws.close();
   }catch{retry.set(sym,now+5000)}
  }
 }
 function full(source,sym,plans,q,now){
  for(const p of Array.isArray(plans)?plans:[]){
   if(!p||source==='bot10'&&(p.provisional||!['FAST','SWING'].includes(p.method)||!Number.isSafeInteger(p.pivot)||!Number.isSafeInteger(p.previousPivot)||p.pivot<=p.previousPivot)||!Number.isFinite(p.netRR)||p.netRR<1.5||!Number.isFinite(p.tp1)||p.side*(p.tp1-p.entry)<=0)continue;
   const id=source==='bot10'?[p.method,p.pivot,p.previousPivot].join(':'):p.lifeR18||[p.entry,p.sl,p.tp1].join(':');
   record(source,sym,{...p,id},q,now);
  }
 }
 function queue(source,sym,plan,now){if(!s.enabled||pending.size>=300||!Number.isFinite(now)||Math.abs(Date.now()-now)>5000||!plan?.id)return;const id=[source,sym,plan.tf,plan.side,plan.id].join('|');if(s.records.some(r=>r.id===id)||pending.has(id))return;pending.set(id,{source,sym,plan,received:now,expires:now+30000})}
 window.vietForwardR185={enabled:()=>s.enabled,record,full,queue,pause10:()=>{if(engine.cancelSource('bot10',Date.now()))save()},stats:()=>engine.stats()};
 const money=n=>Number(n).toFixed(2);
 function mount(){
  const host=document.getElementById('autoTradeR1');if(!host||!host.querySelector('[data-trade-panel-r182]'))return;
  if(!panel){
   panel=document.createElement('section');panel.id='vietForwardR185Panel';panel.style.cssText='border:1px solid #5aa99c;border-radius:8px;padding:8px;margin:8px 0;background:#182a2b;color:#e1f5ef';
   panel.innerHTML='<details data-fwd186-fold open><summary>R187 · TRADE KIỂM CHỨNG · 10 NGUỒN</summary><p>PAPER x1 · mỗi BOT tài khoản ảo riêng · không tiền thật. 02–06 khớp PAPER ngay theo giá mới nhất + trượt giá, AI bổ sung TP/SL sau khớp; chờ tối đa 30 giây, bảo vệ khẩn cấp khi giá đi ngược 1%. 09 dùng mốc cấu trúc + RR; 01/07/10 và BRAIN giữ TP nguồn. BRAIN chờ tick giá mới. Không trùng ID, không chặn trùng mã/khung.</p><label>Vốn ảo mỗi BOT <input data-fwd186-cap type="number" min="10000" max="100000000" style="width:120px"></label> <label>Vị thế mỗi lệnh <input data-fwd186-notional type="number" min="10" max="100000" style="width:90px"></label> <label>RR <input data-fwd186-rr type="number" min="1" max="5" step=".1" style="width:65px"></label><div><button data-fwd186-config>LƯU VỐN</button><button data-fwd186-on>BẬT KIỂM CHỨNG</button><button data-fwd186-off>DỪNG NHẬN</button><button data-fwd186-export>XUẤT JSON</button></div><small data-fwd186-state></small><pre data-fwd186-stats style="white-space:pre-wrap"></pre><details><summary>Chi tiết lệnh mới nhất</summary><pre data-fwd186-list style="white-space:pre-wrap;max-height:320px;overflow:auto"></pre></details></details>';
   const q=x=>panel.querySelector(x),fold=q('[data-fwd186-fold]');try{fold.open=localStorage.getItem('vietForwardFoldR186')!=='0'}catch{}
   fold.addEventListener('toggle',()=>{try{localStorage.setItem('vietForwardFoldR186',fold.open?'1':'0')}catch{}});
   q('[data-fwd186-cap]').value=s.initial;q('[data-fwd186-notional]').value=s.notional;q('[data-fwd186-rr]').value=s.rr;
   q('[data-fwd186-config]').onclick=()=>{s.error='';if(!engine.configure({initial:+q('[data-fwd186-cap]').value,notional:+q('[data-fwd186-notional]').value,rr:+q('[data-fwd186-rr]').value,feeBps:s.feeBps,slipBps:s.slipBps}))s.error='Dừng, hoàn tất lệnh và nhập cấu hình hợp lệ';save();paint()};
   q('[data-fwd186-on]').onclick=()=>{s.error='';if(s.records.length>=3000)s.error='Sổ đã đầy';else s.enabled=true;save();paint()};
   q('[data-fwd186-off]').onclick=()=>{s.enabled=false;save();paint()};
   q('[data-fwd186-export]').onclick=()=>{const u=URL.createObjectURL(new Blob([JSON.stringify({mode:'R185_FORWARD_PAPER_X1',...s,stats:engine.stats()},null,2)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='R185-paper.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};
  }
  const body=host.querySelector('[data-trade-panel-r182]');if(body&&panel.parentNode!==body)body.prepend(panel);
 }
 function paint(){mount();if(!panel||!panel.isConnected)return;
  const q=x=>panel.querySelector(x),fold=q('[data-fwd186-fold]'),outer=panel.closest('[data-trade-panel-r182]');
  if(outer?.hidden||!fold?.open||document.hidden||window.vrUiScrollingR110?.())return;
  const active=s.records.filter(engine.active),unmonitored=new Set(active.filter(r=>sockets.get(r.sym)?.readyState!==1).map(r=>r.sym)).size;
  const put=(selector,value)=>{const el=q(selector);if(el&&el.textContent!==value)el.textContent=value};
  put('[data-fwd186-state]',(s.enabled?'ĐANG NHẬN':'ĐÃ DỪNG NHẬN')+' · '+s.records.length+'/3000 tín hiệu · '+pending.size+' chờ giá BRAIN · '+active.filter(r=>r.protection==='PENDING').length+' chờ AI TP/SL · '+sockets.size+' luồng giá · '+unmonitored+' mã chưa có WS · '+(s.error||''));
  const on=q('[data-fwd186-on]'),off=q('[data-fwd186-off]');on.dataset.atrState=s.enabled?'on':'idle';off.dataset.atrState=s.enabled?'idle':'off';on.disabled=s.enabled;off.disabled=!s.enabled;on.setAttribute('aria-pressed',String(s.enabled));off.setAttribute('aria-pressed',String(!s.enabled));
  put('[data-fwd186-stats]',engine.stats().map(r=>r.source.toUpperCase()+' · nhận '+r.signals+' · chờ '+r.wait+' · mở '+r.open+' · đóng '+r.closed+' · khác '+r.other+'\nPnL đóng '+money(r.net)+' USDT · vốn còn '+money(r.available)+' · thắng '+(r.closed?(r.wins/r.closed*100).toFixed(1)+'%':'—')).join('\n\n'));
  if(q('[data-fwd186-list]').closest('details').open)put('[data-fwd186-list]',s.records.slice(-50).reverse().map(r=>r.source+' '+r.sym+' '+r.tf+' '+(r.side===1?'LONG':'SHORT')+' '+r.state+'\nE '+r.entry+' Khớp '+(r.fill??'—')+' SL '+(r.sl??'CHỜ AI')+' TP '+(r.tp??'CHỜ AI')+' · '+(r.protection??'')+' · '+r.method+' · '+(r.reason||'')+' · PnL '+money(r.net)+'\n'+new Date(r.created).toLocaleString()).join('\n\n'));
 }
 setInterval(()=>{if(engine.expire(Date.now()))save();sync();if(Date.now()-lastPaint>=2000&&!document.hidden){lastPaint=Date.now();paint()}},1000);
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',paint,{once:true});else paint();
}
export function applyForwardR185(html){
 const one=(a,b)=>{if(html.split(a).length!==2)throw Error('R185 anchor '+a.slice(0,100)+' count '+(html.split(a).length-1));html=html.replace(a,()=>b)};
 // Real source review, not Telegram delivery. Preserve the original decision and entry/SL.
 const anchor="return {...v,ok:false,entryReady,referenceOnly:true,life:ended?'ENDED':life,reason,plan:record?.plan||plan,preview:record?null:preview,locked:!!record";
 one(anchor,"try{if(entryReady&&record?.plan&&q&&window.vietForwardR185?.enabled()&&ctx.ok&&v.ready&&Number.isFinite(q.at)){const source=z.boll266?'bot06':crossingOwner262(z.kind)==='smartmacd'?'bot04':crossingOwner262(z.kind)==='smartema'?'bot05':null;const owner=z.boll266?'boll':crossingOwner262(z.kind);if(source&&active&&botMask249.has(owner)&&dirTFAllowedR44(owner,z.side,z.tf)&&route274(owner,z.sym,z.tf)&&!v.conflict182&&v.coverage>=65&&v.score>=(window.vietThresholdR173?.(owner)??75))window.vietForwardR185.record(source,z.sym,{...record.plan,tf:z.tf,side:z.side,id:String(z.pivot),signalAt:z.detectedAt,expires:expiry,score:v.score},{sym:z.sym,price:q.p,at:q.at},now)}}catch(err){console.warn('R185 PAPER reference',err)}\n "+anchor);
 // Existing review may be gated by Telegram when panels are folded. Bounded independent review.
 one("function earlyWarningR178(now){\n  if(!active||!q('vr234tg').checked", "function earlyWarningR178(now){\n  try{if(active&&window.vietForwardR185?.enabled()&&now-(window.vietForwardReviewAt185||0)>=1000){window.vietForwardReviewAt185=now;const a=[...crossHits248.values()].filter(z=>z.early177&&z.valid252&&now-z.detectedAt<Math.min(2*span239(z.tf),1800000));const start=(window.vietForwardCursor185||0)%Math.max(1,a.length);for(let i=0;i<Math.min(16,a.length);i++){const z=a[(start+i)%a.length],id=z.boll266?'boll':crossingOwner262(z.kind);if(botMask249.has(id)&&dirTFAllowedR44(id,z.side,z.tf)&&route274(id,z.sym,z.tf))reviewR181(z,now)}window.vietForwardCursor185=start+16}}catch(e){console.warn('R185 PAPER review',e)}\n  if(!active||!q('vr234tg').checked");
 one("function feed(source,sym,plans,live,now,meta){","function feed(source,sym,plans,live,now,meta){\n  try{if(source==='bot07'&&meta?.active)window.vietForwardR185?.full('bot07',sym,plans,live,now)}catch(e){console.warn('R185 BOT07',e)}");
 one("function feed10(sym,tf,plans,live,now){","function feed10(sym,tf,plans,live,now){try{window.vietForwardR185?.full('bot10',sym,plans,live,now)}catch(e){console.warn('R185 BOT10',e)}");
 one("function pauseSource10(){for(const v of inbox.values())","function pauseSource10(){window.vietForwardR185?.pause10();for(const v of inbox.values())");
 const js='('+forwardBrowserR185.toString()+')('+forwardEngineR185.toString()+');';new Function(js);
 return html+'<script id="vietForwardR185Script">'+js+'</script>';
}

export function applyForwardSourcesR186(html){
 const one=(a,b)=>{if(html.split(a).length!==2)throw Error('R186 anchor '+a.slice(0,100)+' count '+(html.split(a).length-1));html=html.replace(a,()=>b)};
 // MAIN: only the original confirmed, quality-passing plans; do not gate on Telegram.
 one("st.plansR4=activeEntriesR120.length;","try{if(ok&&live&&window.vietForwardR185?.enabled())window.vietForwardR185.full('bot01',st.sym,activeEntriesR120.filter(e=>e.qualityR161?.ok),{sym:st.sym,price:live.price,at:live.at},now)}catch(e){console.warn('R186 MAIN',e)}st.plansR4=activeEntriesR120.length;");
 // BOT02/03: hook the existing native locked entry dispatch, before the analysis gate.
 const anchor="if(map[owner]&&(z.owners251||[z.kind.toLowerCase()]).includes(owner)&&dirAllowed267(owner,z.side)&&route274(owner,z.sym,z.tf))window.vietDecisionR141?.ingest";
 one(anchor,"if(['macd','ema'].includes(owner)&&(z.owners251||[z.kind.toLowerCase()]).includes(owner)&&dirAllowed267(owner,z.side)&&route274(owner,z.sym,z.tf)&&botMask249.has(owner))window.vietForwardR185?.record(owner==='macd'?'bot02':'bot03',z.sym,{tf:z.tf,side:z.side,entry:z.entry,sl:z.sl,tp1:z.targets239?.[0]?.p,id:crossIdentity248(z),signalAt:z.lockedAt},{sym:z.sym,price:quote.p,at:quote.at},now);"+anchor);
 // BOT09: only native confirmed direction. Experimental stop across the source level with 0.1% buffer.
 const mark="return {side:dir>0?'LONG':'SHORT',reason:outside?'Hai nến qua mốc, dòng tiền và cấu trúc đồng thuận':'Phản ứng lấy lại/từ chối mốc, dòng tiền và cấu trúc đồng thuận'};";
 one(mark,"try{if(typeof window!=='undefined'&&window.vietForwardR185?.enabled()){const sl=level*(1-dir*.001);if(dir*(r.price-sl)>0)window.vietForwardR185.record('bot09',r.sym,{id:[event,level,z.at].join(':'),tf,side:dir,entry:r.price,sl,signalAt:now,methodLabel:'LEVEL_BUFFER_0.1%_RR_TEST'},{sym:r.sym,price:r.price,at:r.quoteAt},now)}}catch(e){console.warn('R186 BOT09',e)}"+mark);
 // BRAIN: final KEEP/ADJUST only, with parent identity. Actual subsequent quote required.
 const finish="const sig=E.signature(r),last=sentLanes.get(lane);count(source,'reviewed');";
 one(finish,"try{if(!a.approach&&['KEEP','ADJUST'].includes(r.status)&&r.revised&&window.vietForwardR185?.enabled()){const p=r.revised;window.vietForwardR185.queue('brain',sym,{id:source+'|'+a.id,tf:a.tf,side:a.side,entry:p.entry,sl:p.sl,tp1:p.targets?.[0],parentSource:source,parentId:a.id,signalAt:now,methodLabel:'BRAIN_'+r.status},now)}}catch(e){console.warn('R186 BRAIN',e)}"+finish);
 return html;
}
