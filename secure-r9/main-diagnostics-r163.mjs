// R163: observe actual MAIN gates; adjust only Telegram threshold, never scanner or SOS.
export function normalizeThresholdR163(value){
 const n=Number(value);return Number.isInteger(n)&&n>=50&&n<=90&&n%5===0?n:75;
}
export function mainDiagRowR163(e,x,price,ready,eligible,now){
 const v=e.aiR156||{},q=e.qualityR161||{},fresh=Number.isFinite(v.score)&&Number.isFinite(v.brainAt)&&v.brainAt<=now+1000&&now-v.brainAt<=120000&&v.coverage>=50;
 const distance=Number.isFinite(x?.atr)&&x.atr>0&&Number.isFinite(price)&&Number.isFinite(e.entry)?Math.abs(price-e.entry)/x.atr:null;
 return {score:fresh?v.score:null,code:q.code||'STRUCTURE',distance,rr:Number.isFinite(e.netRR)?e.netRR:null,ready:!!ready,eligible:!!eligible};
}
export function summarizeMainR163(snapshots,threshold,now){
 const s={total:0,scored:0,missing:0,above:0,highest:null,bands:[0,0,0,0],structure:0,score:0,reversal:0,gateMissing:0,pass:0,far:0,rr:0,plan:0,entry:0,waitOther:0,rawRR:0,rawOther:0,slots:0};
 for(const x of snapshots||[]){
  if(!x||!Number.isFinite(x.at)||now-x.at>5000||x.at>now+1000||x.threshold!==threshold)continue;s.slots++;s.rawRR+=x.rawRR||0;s.rawOther+=x.rawOther||0;
  for(const r of x.rows||[]){
   s.total++;
   if(Number.isFinite(r.score)){s.scored++;s.highest=s.highest===null?r.score:Math.max(s.highest,r.score);if(r.score>=threshold)s.above++;s.bands[r.score<55?0:r.score<65?1:r.score<75?2:3]++;}else s.missing++;
   if(r.code==='PASS')s.pass++;else if(r.code==='MISSING')s.gateMissing++;else if(r.code==='SCORE')s.score++;else if(r.code==='REVERSAL')s.reversal++;else s.structure++;
   if(r.distance!==null&&r.distance>1)s.far++;
   if(r.rr===null||r.rr<1.5)s.rr++;
   if(r.code==='PASS'&&r.ready)s.entry++;
   if(r.code==='PASS'&&!r.ready&&r.eligible)s.plan++;
   if(r.code==='PASS'&&!r.ready&&!r.eligible)s.waitOther++;
  }
 }
 return s;
}
export function paintMainDiagR163(p,slots,threshold,change){
 let d=p.querySelector('[data-quality-r163]');
 if(!d){d=document.createElement('details');d.setAttribute('data-quality-r163','');d.open=true;const summary=document.createElement('summary');summary.textContent='R163 · CHẨN ĐOÁN CHẤT LƯỢNG TELEGRAM';const label=document.createElement('label');label.textContent='Ngưỡng AI gửi Telegram ';const sel=document.createElement('select');sel.setAttribute('aria-label','Ngưỡng AI BOT chính');for(let n=50;n<=90;n+=5){const o=document.createElement('option');o.value=String(n);o.textContent=n+'/100';sel.append(o)}sel.value=String(threshold);sel.onchange=()=>change(Number(sel.value));label.append(sel);const reset=document.createElement('button');reset.type='button';reset.textContent='MẶC ĐỊNH 75';reset.onclick=()=>{change(75);sel.value='75'};const pre=document.createElement('pre');pre.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;font:12px/1.5 system-ui';d.append(summary,label,reset,pre);const anchor=p.querySelector('[data-radar-r162]')||p.querySelector('[data-state]');if(anchor)anchor.after(d);else p.prepend(d)}
 const sel=d.querySelector('select');if(sel.value!==String(threshold))sel.value=String(threshold);
 if(!d.open)return;
 const s=summarizeMainR163(slots.map(st=>st.diagR163),threshold,Date.now());
 const lines=['LIVE · '+s.slots+'/'+slots.length+' mã có chẩn đoán mới (≤5s) · '+s.total+' kịch bản','Điểm cao nhất: '+(s.highest===null?'—':s.highest+'/100')+' · đạt ngưỡng '+threshold+': '+s.above+' · thiếu AI: '+s.missing,
 'Phân bố điểm: <55: '+s.bands[0]+' | 55–64: '+s.bands[1]+' | 65–74: '+s.bands[2]+' | ≥75: '+s.bands[3],
 'Cổng loại đầu tiên (không trùng): thiếu AI '+s.gateMissing+' · dưới ngưỡng '+s.score+' · cấu trúc '+s.structure+' · đảo chiều '+s.reversal+' · qua cổng '+s.pass,
 'Chỉ số bổ sung (có thể trùng): Entry xa >1 ATR '+s.far+' · RR <1.5 / thiếu RR '+s.rr,
 'Ứng viên chưa tạo được kịch bản: RR / biên '+s.rawRR+' · lý do khác '+s.rawOther+' (theo khung/hướng, không cộng vào kịch bản)',
 'Qua cổng: chờ Entry đủ điều kiện '+s.plan+' · phản ứng Entry '+s.entry+' · chờ điều kiện khác '+s.waitOther,
 'Số đủ điều kiện chưa phải số đã gửi; công tắc, hàng đợi và xác thực Relay vẫn áp dụng. Điểm AI không phải xác suất thắng.'];
 const text=lines.join('\n');if(d.lastElementChild.textContent!==text)d.lastElementChild.textContent=text;
}
export function mainDiagSelfTestR163(){
 const now=1800000000000,v={score:70,brainAt:now,coverage:75},x={atr:2},e={entry:100,netRR:2,aiR156:v,qualityR161:{code:'SCORE'}};
 const r=mainDiagRowR163(e,x,103,false,false,now),m=mainDiagRowR163({...e,aiR156:{score:null},qualityR161:{code:'MISSING'}},x,100,false,false,now),pass=mainDiagRowR163({...e,qualityR161:{code:'PASS'}},x,100,false,true,now);
 const s=summarizeMainR163([{at:now,threshold:65,rows:[r,m,pass],rawRR:2},{at:now-6000,threshold:65,rows:[pass]},{at:now,threshold:75,rows:[pass]}],65,now);
 if(s.total!==3||s.highest!==70||s.above!==2||s.missing!==1||s.far!==1||s.rawRR!==2||s.plan!==1||s.score!==1||s.slots!==1)throw Error('R163 diagnostics');
 if(normalizeThresholdR163(null)!==75||normalizeThresholdR163(49)!==75||normalizeThresholdR163(65)!==65||normalizeThresholdR163(77)!==75)throw Error('R163 settings');
 return true;
}
export function applyMainDiagR163(html){
 mainDiagSelfTestR163();
 const mid=html.indexOf('function mainStableR120(st,entries,now,ok){'),start=html.lastIndexOf('const MODES=[5,10,20,30], ROTATE=150000',mid),end=html.indexOf('return {start,stop,state,frames:BOT07_FRAMES13',mid);
 if(mid<0||start<0||end<=mid)throw Error('R163 MAIN scope');
 let m=html.slice(start,end);
 const one=(a,b)=>{if(m.split(a).length!==2)throw Error('R163 MAIN anchor '+a.slice(0,100)+' '+(m.split(a).length-1));m=m.replace(a,()=>b)};
 const helper=[normalizeThresholdR163,mainDiagRowR163,summarizeMainR163,paintMainDiagR163].map(f=>f.toString()).join('\n')+'\nlet thresholdR163=75;try{thresholdR163=normalizeThresholdR163(localStorage.getItem("vietMainThresholdR163"))}catch{} function setThresholdR163(n){const next=normalizeThresholdR163(n);if(next===thresholdR163)return;thresholdR163=next;try{localStorage.setItem("vietMainThresholdR163",String(next))}catch{}for(const st of slots){st.diagR163=null;st.validR3=new Set();st.validAtR3=0;for(const [id,a] of st.alerts)if(a.kind!=="sos")st.alerts.delete(id);}}';
 one('let radarR162=null,radarWSR162=null;',helper+'\nlet radarR162=null,radarWSR162=null;');
 one('row.qualityR161=mainAlertQualityR161(row,x,v,now);','row.qualityR161=mainAlertQualityR161(row,x,v,now,thresholdR163);');
 one('valid=new Set(),aiFirstR156=mainPreScanR156(st,now);','valid=new Set(),diagR163={at:now,threshold:thresholdR163,rows:[],rawRR:0,rawOther:0},aiFirstR156=mainPreScanR156(st,now);st.diagR163=diagR163;');
 one('const p=result.plan;if(!p)continue;','const p=result.plan;if(!p){if(/RR RÒNG < 1\\.5/.test(result.why||""))diagR163.rawRR++;else diagR163.rawOther++;continue;}');
 one('if(e.qualityR161.ok&&!ready&&planEligibleR4(e,x,live.price,now,st.sym))','diagR163.rows.push(mainDiagRowR163(e,x,live.price,ready,planEligibleR4(e,x,live.price,now,st.sym),now));if(e.qualityR161.ok&&!ready&&planEligibleR4(e,x,live.price,now,st.sym))');
 one('radarPaintR162(p,q,label,radarR162?.info(Date.now(),!!cfg?.long?.length,!!cfg?.short?.length),radarWSR162?.status()||"CHỜ");','radarPaintR162(p,q,label,radarR162?.info(Date.now(),!!cfg?.long?.length,!!cfg?.short?.length),radarWSR162?.status()||"CHỜ");paintMainDiagR163(p,slots,thresholdR163,setThresholdR163);');
 one('BOT CHÍNH · R162 · RADAR + AI FIRST','BOT CHÍNH · R163 · RADAR + QUALITY');
 m=m.replaceAll('TELEGRAM R161 · ','TELEGRAM R163 · ');
 return html.slice(0,start)+m+html.slice(end);
}
