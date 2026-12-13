// V4.9.11: transport only. No changes to trading filters, M1 radar, auth or saved settings.
export function tgPriceOK4911(body, live, sym, now){
 if(!live||live.sym!==sym||!Number.isFinite(live.at)||now-live.at>20000||live.at>now+1000||!(live.price>0))return false;
 const p=String(body),side=/🟢 LONG\b/.test(p)?1:/🔴 SHORT\b/.test(p)?-1:0;
 const read=k=>Number(p.match(new RegExp('^'+k+':\\s*[🟡🟢🔴]\\s*([0-9][0-9.eE+-]*)','mu'))?.[1]);
 const entry=read('ENTRY'),tp=read('TP1'),sl=read('SL');
 return !!(side&&[entry,tp,sl].every(v=>Number.isFinite(v)&&v>0)&&side*(tp-entry)>0&&side*(entry-sl)>0&&side*(tp-live.price)>0&&side*(live.price-sl)>0);
}
export function applyTelegram4911(html){
 const one=(a,b)=>{const n=html.split(a).length-1;if(n!==1)throw Error('Telegram 4911 marker '+a.slice(0,100)+' count '+n);html=html.replace(a,()=>b)};
 const all=(a,b,n)=>{if(html.split(a).length-1!==n)throw Error('Telegram 4911 count '+a.slice(0,80));html=html.replaceAll(a,()=>b)};
 const helper=tgPriceOK4911.toString()+'\n';
 one('function pickR124(st,now){',helper+'function pickR124(st,now){');
 one("fresh=now-(st.validAtR124||0)<=5000&&['loading','reading'].includes(st.phase)","fresh=now-(st.validAtR124||0)<=20000&&['loading','reading'].includes(st.phase)");
 one("if(!fresh||!valid.has(id)||a.kind==='plan'","if(!fresh||!valid.has(id)||!tgPriceOK4911(a.body,st.priceLive,st.p.symbol.value,now)||a.kind==='plan'");
 one("if(st.sending18||testBusy07)return;if(!tgOn18(st))","if(st.sending18||testBusy07)return;if(!tgOn18(st))");
 one("if(!sosOnly&&!['loading','reading'].includes(st.phase)){for(const [id,a] of st.alerts18)if(a.kind!=='sos'||!sosMonitorR123(st))st.alerts18.delete(id);return}","if(!sosOnly&&!['loading','reading'].includes(st.phase))return");
 one("if(now-a.at>120000||!tgSelected07(st,a.kind==='sos'?'sos':'trade')){st.alerts18.delete(id);continue}","if(now-a.at>120000||!tgSelected07(st,a.kind==='sos'?'sos':'trade')){st.alerts18.delete(id);st.drop4911=(st.drop4911||0)+1;continue}");
 one("filter(([,a])=>!sosOnly||a.kind==='sos').sort((a,b)=>rank(b[1])-rank(a[1]))","filter(([id,a])=>a.kind==='sos'||!sosOnly&&now-(st.validAtR124||0)<=20000&&valid.has(id)&&tgPriceOK4911(a.body,st.priceLive,st.p.symbol.value,now)).sort((a,b)=>rank(b[1])-rank(a[1]))");
 one("if(!tgSelected07(st,kind==='sos'?'sos':'trade')||st.alerts18.has(id)||st.lastAlert18.has(id))return;st.alerts18.set(id,{body,kind,at:now});if(st.alerts18.size>20)st.alerts18.delete(st.alerts18.keys().next().value)","if(!tgSelected07(st,kind==='sos'?'sos':'trade')||st.lastAlert18.has(id))return;const prior=st.alerts18.get(id);if(prior){prior.body=body;return}st.alerts18.set(id,{body,kind,at:now});if(st.alerts18.size>80){st.alerts18.delete(st.alerts18.keys().next().value);st.drop4911=(st.drop4911||0)+1}");
 one("if(active&&planToggle07.checked&&tgSelected07(st)){for(const p of candidates07","let lifeBlocked4911=0;if(active&&planToggle07.checked&&tgSelected07(st)){for(const p of candidates07");
 one("offer18(st,c.id,p.msg.replace('\\n',' · BOT 07 · CHỜ ENTRY · CHƯA XÁC NHẬN\\nĐANG ĐƯỢC BỘ LỌC XÁC NHẬN · chỉ là kế hoạch, chờ phản ứng tại Entry; không đuổi giá.\\n'+(c.note?c.note+'\\n':'')),'plan',now)}}}","offer18(st,c.id,p.msg.replace('\\n',' · BOT 07 · CHỜ ENTRY · CHƯA XÁC NHẬN\\nĐANG ĐƯỢC BỘ LỌC XÁC NHẬN · chỉ là kế hoạch, chờ phản ứng tại Entry; không đuổi giá.\\n'+(c.note?c.note+'\\n':'')),'plan',now)}else lifeBlocked4911++}}");
 one("eligible:candidates07.length,confirmed:confirmed07,queued:st.alerts18.size","eligible:candidates07.length,confirmed:confirmed07,queued:st.alerts18.size,lifeBlocked:lifeBlocked4911");
 one("+' · lỗi '+(st.err07||0)+(st.lastTgR124?","+' · lọc '+(q.eligible||0)+' · vòng đời '+(q.lifeBlocked||0)+' · bỏ '+(st.drop4911||0)+' · lỗi '+(st.err07||0)+(st.lastTgR124?");
 // MAIN: keep latest approved plan body, retain queue on short scan pauses, revalidate live price at dispatch.
 one("function offer(st,id,body,kind,now){if(!mainKindR45(kind)||sent.has(id)||st.alerts.has(id))return;st.alerts.set(id,{body,kind,at:now});if(st.alerts.size>20){","function offer(st,id,body,kind,now){if(!mainKindR45(kind)||sent.has(id))return;const old=st.alerts.get(id);if(old){old.body=body;return}st.alerts.set(id,{body,kind,at:now});if(st.alerts.size>80){");
 one("async function flush(st,valid,now,id){",helper+"async function flush(st,valid,now,id){");
 one("st.validAtR3&&now-st.validAtR3<=3000).sort","st.validAtR3&&now-st.validAtR3<=20000&&tgPriceOK4911(a.body,st.priceLive,st.sym,now)).sort");
 one("const fresh=st=>st.validAtR3&&now-st.validAtR3<=3000;","const fresh=st=>st.validAtR3&&now-st.validAtR3<=20000;");
 one("now-st.sampleAt18<5000:fresh(st)))","now-st.sampleAt18<5000:fresh(st)&&tgPriceOK4911(a.body,st.priceLive,st.sym,now)))");
 one("||ready.find(st=>[...st.alerts.values()].some(a=>a.kind==='entry'))||ready[0]","||ready[0]");
 // Auxiliary bots: clear only truly invalid signals; stale quote waits/rotates rather than silently deleting.
 one("async function flushAlerts(){if(!mainTradeGateR45())","const tgAuxStats4911=new Map(),tgAuxLast4911={bot:null};\nfunction auxStat4911(type,key){const b=botForType249(type),s=tgAuxStats4911.get(b)||{queued:0,sent:0,dup:0,drop:0,error:0};s[key]++;tgAuxStats4911.set(b,s)}\nfunction auxDiag4911(){return ['macd','ema','smartmacd','smartema','boll'].map((b,i)=>{const s=tgAuxStats4911.get(b)||{};return 'BOT 0'+(i+2)+' '+(alertPrefs249.has(b)?'BẬT':'TẮT')+' · lọc '+(s.queued||0)+' · chờ '+[...pending.values()].filter(a=>botForType249(a.type)===b).length+' · gửi '+(s.sent||0)+' · trùng '+(s.dup||0)+' · bỏ '+(s.drop||0)+' · lỗi '+(s.error||0)}).join('\\n')}\nasync function flushAlerts(){if(!mainTradeGateR45())");
 one("pending.set(id,{text:body.slice(0,3500),at:Date.now(),type,","auxStat4911(type,'queued');pending.set(id,{text:body.slice(0,3500),at:Date.now(),type,");
 one("const [id,item]=pending.entries().next().value;if(!allowedAlert249","const [id,item]=[...pending].find(([,a])=>botForType249(a.type)!==tgAuxLast4911.bot)||pending.entries().next().value;tgAuxLast4911.bot=botForType249(item.type);const discard=()=>{auxStat4911(item.type,'drop');pending.delete(id)};const wait=()=>{pending.delete(id);pending.set(id,item)};if(!allowedAlert249");
 const f0=html.indexOf('async function flushAlerts(){'),f1=html.indexOf('function collectAlerts()',f0);
 if(f0<0||f1<0)throw Error('aux scope');
 let aux=html.slice(f0,f1);
 aux=aux.replaceAll('return void pending.delete(id)','return void discard()').replace("if(wasSent237(id)){pending.delete(id);return}","if(wasSent237(id)){auxStat4911(item.type,'dup');pending.delete(id);return}").replace("pending.delete(id);as.textContent='Bỏ thông báo quá 10 phút'","discard();as.textContent='Bỏ thông báo quá 10 phút'").replace("if(!z||z.pivot!==item.event||z.side!==item.side||crossAlertType249(z,botMask249,alertPrefs249)!==item.type||!crossEligible249(z,quote,now,span239(z.tf)))return void discard()","if(!z||z.pivot!==item.event||z.side!==item.side||crossAlertType249(z,botMask249,alertPrefs249)!==item.type)return void discard();const cq=z.boll266?bollQuote266(z,quote):quote;if(!cq||now-cq.at>5000||cq.at>now+1000)return void wait();if(!crossEligible249(z,quote,now,span239(z.tf)))return void discard()").replace("if(!same||!qFresh)return void discard();","if(!same)return void discard();if(!qFresh)return void wait();").replace("await sendRelay(id,item.text);rememberAlert(id);","const ack=await sendRelay(id,item.text);auxStat4911(item.type,ack.duplicate?'dup':'sent');rememberAlert(id);").replace("catch(err){alertRetry++;","catch(err){auxStat4911(item.type,'error');wait();alertRetry++;");
 if(!aux.includes("auxStat4911(item.type,ack.duplicate?'dup':'sent')")||!aux.includes("return void wait()"))throw Error('aux patch missing');
 html=html.slice(0,f0)+aux+html.slice(f1);
 one("function collectAlerts(){if(!active||(!q('vr234tg').checked&&!q('vr234pc').checked))return;","function collectAlerts(){let diag=document.getElementById('tgAuxDiag4911');if(!diag){diag=document.createElement('pre');diag.id='tgAuxDiag4911';diag.style.cssText='white-space:pre-wrap;font-size:11px;margin:4px 0';as.after(diag)}const txt=auxDiag4911();if(diag.textContent!==txt)diag.textContent=txt;if(!active||(!q('vr234tg').checked&&!q('vr234pc').checked))return;");
 html=html.replaceAll('V4.9.10 RADAR SAFE','V4.9.11 TELEGRAM FULL FIX').replaceAll('V4.9.10 · nhật ký khởi chạy','V4.9.11 · nhật ký khởi chạy');
 return html;
}
