export function triRouteR169(type){return typeof type==='string'&&/^cross-(?:smart-macd|smart-ema|boll)-/.test(type)}

export function triGateR169(type,mainGate){return triRouteR169(type)||mainGate}

export function triDispatchR169(review,valid){if(!valid||!review||review.life==='ENDED')return 'DROP';if(!review.ok)return 'WAIT';return ['NEAR','WAIT_ENTRY'].includes(review.life)?'SEND':'WAIT'}

export function triSelfTestR169(){
 for(const t of ['cross-smart-macd-crossed','cross-smart-ema-crossed','cross-boll-open'])if(!triGateR169(t,false))throw Error('R169 independent Telegram');
 if(triGateR169('cross-macd-near',false)||!triGateR169('cross-macd-near',true))throw Error('R169 existing gate');
 for(const life of ['NEAR','WAIT_ENTRY'])if(triDispatchR169({ok:true,life},true)!=='SEND')throw Error('R169 send');
 if(triDispatchR169({ok:false,life:'STALE'},true)!=='WAIT'||triDispatchR169({ok:false,life:'ENDED'},true)!=='DROP'||triDispatchR169({ok:true,life:'NEAR'},false)!=='DROP')throw Error('R169 queue');
 return true
}

export function triTelegramDiagR169(now){
 const ids=['smartmacd','smartema','boll'],stats=new Map(ids.map(id=>[id,{raw:0,ok:0,why:new Map()}]));
 for(const z of crossHits248.values()){
  const id=z.crossing262?crossingOwner262(z.kind):z.boll266?'boll':null,s=stats.get(id);if(!s||!owner251(z))continue;s.raw++;
  const r=triReviewR166(z,now);if(r?.ok&&z.valid252)s.ok++;else{const k=!z.valid252?'CHỈ BÁO MẤT HIỆU LỰC':r?.reason||'THIẾU AI';s.why.set(k,(s.why.get(k)||0)+1)}
 }
 let el=document.getElementById('triTelegramDiagR169');if(!el){el=document.createElement('pre');el.id='triTelegramDiagR169';el.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;font-size:11px';document.getElementById('tgAuxDiag4911')?.after(el)}
 if(el.isConnected){for(const [id,name,owner] of [['BOT04','MACD GIAO CẮT','smartmacd'],['BOT05','EMA GIAO CẮT','smartema'],['BOT06','BOLL','boll']]){const host=botButtons249.get(owner)?.parentElement;if(!host||host.querySelector('[data-test-r171]'))continue;const box=document.createElement('div');box.setAttribute('data-test-r171',id);box.style.cssText='display:grid;gap:4px;margin:6px 0';const btn=document.createElement('button');btn.type='button';btn.textContent='TEST TELEGRAM '+id+' '+name;btn.onclick=async()=>{if(alertBusy||bot07RelayBusy18){btn.textContent=id+' · Relay đang bận · bấm lại';return}btn.disabled=true;alertBusy=true;try{const ack=await sendRelay('test:'+id+':'+Date.now()+':'+Math.random().toString(36).slice(2,8),'KIỂM TRA TELEGRAM R171 · '+id+' '+name+'\nTin kiểm tra đường gửi, không phải tín hiệu giao dịch.');btn.textContent=id+(ack.duplicate?' · TRÙNG':' · ACK '+(ack.message_id??'OK'));}catch(e){btn.textContent=id+' · LỖI: '+String(e?.message||e)}finally{alertBusy=false;btn.disabled=false;}};box.append(btn);host.append(box)}}
 const status=!q('vr234tg').checked?'TELEGRAM TỔNG TẮT':!validRelayKey()?'KEY CHƯA HỢP LỆ':'TELEGRAM TỔNG BẬT · chờ ACK thực';
 const lines=['R171 · KIỂM TOÁN BOT 04/05/06 · '+status,'Không phụ thuộc công tắc Telegram BOT chính.'];
 for(const [i,id] of ids.entries()){
  const s=stats.get(id),t=tgAuxStats4911.get(id)||{},pendingN=[...pending.values()].filter(a=>botForType249(a.type)===id).length;
  lines.push('BOT 0'+(i+4)+' '+(alertPrefs249.has(id)?'BẬT TG':'TẮT TG')+' · ứng viên '+s.raw+' · đạt '+s.ok+' · hàng đợi '+pendingN+' · gửi '+(t.sent||0)+' · lỗi '+(t.error||0));
  if(s.why.size)lines.push([...s.why].map(([k,n])=>k+': '+n).join(' | '));
 }
 const text=lines.join('\n');if(el.textContent!==text)el.textContent=text;
}

export function applyTriTelegramR169(html){
 triSelfTestR169();
 const one=(a,b)=>{if(html.split(a).length!==2)throw Error('R169 anchor '+a.slice(0,90)+' '+(html.split(a).length-1));html=html.replace(a,()=>b)};
 const js=[triRouteR169,triGateR169,triDispatchR169,triTelegramDiagR169].map(f=>f.toString()).join('\n');
 one('function triPlanR166(z){',js+'\nfunction triPlanR166(z){');
 one('q(\'vr234tg\').checked&&mainTradeGateR45()&&!wasSent237(id)','q(\'vr234tg\').checked&&triGateR169(type,mainTradeGateR45())&&!wasSent237(id)');
 one('async function flushAlerts(){if(!mainTradeGateR45()){pending.clear();return}','async function flushAlerts(){if(!mainTradeGateR45())for(const [k,a] of pending)if(!triRouteR169(a.type))pending.delete(k);');
 one('const review=triReviewR166(z,now);if(review&&!review.ok)return false;','const review=triReviewR166(z,now);if(review)return z.valid252&&review.ok;');
 // The earlier transport patch may have run before the direction split; match the exact stable eligibility suffix.
 const a=html.indexOf('async function flushAlerts(){'),b=html.indexOf('function collectAlerts()',a);
 if(a<0||b<=a)throw Error('R169 dispatch scope');
 let f=html.slice(a,b);
 const marker='if(!crossEligible249(z,quote,now,span239(z.tf)))return void discard()';
 if(f.split(marker).length!==2)throw Error('R169 dispatch eligibility anchor');
 f=f.replace(marker,()=>`if(triRouteR169(item.type)){const verdict=triDispatchR169(triReviewR166(z,now),!!z.valid252);if(verdict==='DROP')return void discard();if(verdict==='WAIT')return void wait()}else ${marker}`);
 html=html.slice(0,a)+f+html.slice(b);
 one("const txt=auxDiag4911();if(diag.textContent!==txt)diag.textContent=txt;","const txt=auxDiag4911();if(diag.textContent!==txt)diag.textContent=txt;try{triTelegramDiagR169(Date.now())}catch(e){console.warn('R169 diag',e)}");
 one('title="R168 · "+title+" · "+p.mode;','title="R170 · "+title+" · "+(review.life==="WAIT_ENTRY"?"CHỜ ENTRY":p.mode);');
 return html;
}
