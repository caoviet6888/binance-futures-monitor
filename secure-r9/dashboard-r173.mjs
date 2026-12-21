export function thresholdR173(id){
 if(!['macd','ema','smartmacd','smartema','boll'].includes(id))return 65;
 const def=['smartmacd','smartema','boll'].includes(id)?75:65;try{const n=Number(localStorage.getItem('vietAIThresholdR173:'+id)||def);return Number.isFinite(n)&&n>=50&&n<=90&&n%5===0?n:def}catch{return def}
}

export function auxSnapshotR173(id){
 const now=Date.now(),on=active&&requested274.has(id)&&botMask249.has(id),u=botUniverse274.get(id),threshold=window.vietThresholdR173(id),sides={};
 const native=[],warnings=[];
 for(const z of crossHits248.values()){
  if(!z.owners251?.includes(id)||!route274(id,z.sym,z.tf)||!dirTFAllowedR44(id,z.side,z.tf))continue;
  try{const life=crossStatus248(z,quotes.get(z.sym),now,span239(z.tf));if(life.done)continue;
   const ai=triReviewR166(z,now);native.push({...z,ai166:ai,status165:life.label+(ai?' · '+ai.reason:'')});
  }catch(e){warnings.push(String(e?.message||e));native.push({...z,status165:'LỖI AI · '+String(e?.message||e),ai166:{score:null,coverage:0,ok:false,plan:null,reason:'LỖI AI'}})}
 }
 const waves=window.vietWaveR164?.list?.()||[];
 for(const side of [1,-1]){
  const direction=side===1?'long':'short',frames=chosenSideFramesR44[id]?.[direction]||[],enabled=dirAllowed267(id,side,chosenDirs267),running=on&&enabled&&!!activeSideFramesR44[id]?.[direction]?.length;
  const symbols=new Set(),fresh=new Set(),fallback=new Set(),bollStages={};let jobs=0;
  if(running)for(const item of cache.values()){
   const x=item?.value;if(!x?.sym||!x?.tf||!item.selected252||!route274(id,x.sym,x.tf)||!dirTFAllowedR44(id,side,x.tf)||!Array.isArray(item.closed252)||!item.closed252.length)continue;
   symbols.add(x.sym);jobs++;const nativeQ=quotes.get(x.sym),qv=['smartmacd','smartema','boll'].includes(id)?triQuoteR176(x.sym,now,nativeQ):nativeQ;if(qv&&Number.isFinite(qv.at)&&now-qv.at<=5000&&qv.at<=now+1000){fresh.add(x.sym);if(qv.source==='RADAR_TICKER')fallback.add(x.sym)}if(id==='boll'){const a=bollAuditMapR176.get(x.sym+' '+x.tf),reason=a&&now-a.now<=60000?(!a.side||a.side===side?a.reason:'HƯỚNG CÒN LẠI'):'CHƯA CÓ MẪU LIVE MỚI';bollStages[reason]=(bollStages[reason]||0)+1;}
  }
  const list=running?crossRowsR165(native,waves,id,side,now,(i,s,t,d)=>route274(i,s,t)&&dirTFAllowedR44(i,d,t)):[];
  const reasons={};let pass=0,scored=0;
  for(const row of list){
   const n=native.find(x=>x.sym===row.sym&&x.tf===row.tf&&x.side===side),w=waves.find(x=>x.sym===row.sym&&x.tf===row.tf&&x.side===side&&x.owners?.includes(id.toUpperCase()));
   const isWave=(id==='macd'||id==='ema')&&w?.plan&&row.entry===w.plan.entry;
   const score=isWave?w.score:n?.ai166?.score;
   if(Number.isFinite(score))scored++;
   if(isWave){row.blocked=!window.vietWaveR164?.eligible(w,quotes.get(w.sym),now,threshold);if(row.blocked)row.status+=' · '+(w.score<threshold?'AI DƯỚI '+threshold:'CHƯA ĐẠT ĐIỀU KIỆN LIVE');}
   else if(id==='macd'||id==='ema'){row.blocked=true;row.status+=' · TÍN HIỆU GỐC CHƯA QUA AI';}
   else if(n?.ai166){row.blocked=!(n.ai166.referenceOnly?n.ai166.entryReady:n.ai166.ok)||!n.valid252;if(!n.valid252)row.status+=' · CHỈ BÁO CHƯA HỢP LỆ';}
   else row.blocked=true;
   if(n?.early177){row.band180=n.early177.band180;row.wave180=n.early177.wave180;row.arc181=n.early177.arc181;row.context=n.ai166?.context||[];row.referenceOnly=!!n.ai166?.referenceOnly;}if(n?.ai166?.preview){const p=n.ai166.preview;row.preview=p;row.locked=n.ai166.locked;row.lower=n.ai166.lower||[];row.quoteSource=n.ai166.quoteSource;row.quoteAge=n.ai166.quoteAge;}if(!row.blocked)pass++;else{const why=isWave?(w.score<threshold?'AI DƯỚI '+threshold:'CHƯA ĐẠT ĐIỀU KIỆN LIVE'):n?.ai166?.reason||'CHƯA CÓ KỊCH BẢN AI';reasons[why]=(reasons[why]||0)+1}
  }
  sides[direction]={enabled,running,frames,loaded:symbols.size,covered:[...(u||[])].filter(s=>covered.has(s)).length,fresh:fresh.size,fallback:fallback.size,bollStages,jobs,raw:list.length,scored,pass,reasons,rows:list.slice(0,30)};
 }
 const stat=tgAuxStats4911.get(id)||{},waiting=[...pending.values()].filter(a=>botForType249(a.type)===id).length;
 return {id,now,threshold,on,core:coreSnapshotR179(id),early:earlyStatsR178.get(id)||{sent:0,error:0},phase:on?String(phase249):'TẮT',universe:u?.size??0,sides,warning:warnings[0]||'',telegram:{enabled:q('vr234tg').checked&&alertPrefs249.has(id),keyValid:validRelayKey(),waiting,sent:stat.sent||0,error:stat.error||0,drop:stat.drop||0,dup:stat.dup||0},radar:['smartmacd','smartema','boll'].includes(id)&&triRadarEngineR166?(()=>{const r=triRadarEngineR166.info(now,true,true);return {fresh:r.fresh,total:r.total,shortlist:r.shortlist.filter(x=>u?.has(x.sym)).length,status:triRadarSocketR166?.status()||'CHỜ'}})():null};
}

export async function auxTestR173(id){
 if(!['smartmacd','smartema','boll'].includes(id))throw Error('BOT không hợp lệ');
 if(alertBusy||bot07RelayBusy18)throw Error('Relay đang bận');
 alertBusy=true;try{return await sendRelay('test:'+id+':'+Date.now()+':'+Math.random().toString(36).slice(2,8),'KIỂM TRA TELEGRAM R182 · '+id+' · không phải tín hiệu giao dịch')}finally{alertBusy=false}
}

export function paintResultsR173(){
 const names={'02':['macd','MACD CROSS'],'03':['ema','EMA CROSS'],'04':['smartmacd','MACD GIAO CẮT'],'05':['smartema','EMA GIAO CẮT'],'06':['boll','BOLL 20/2.2']},root=document.getElementById('vr249controls');if(!root)return;
 const bridge=window.vietAuxResultsR173,price=v=>Number.isFinite(v)?String(Number(v.toPrecision(8))):'—';
 for(const [num,[id,name]] of Object.entries(names)){
  const cell=root.querySelector('.vr267botCell[data-bot-r46="'+num+'"]');if(!cell)continue;
  let panel=cell.querySelector('[data-results-r171="'+id+'"]');if(!panel)continue;
  const body=panel.lastElementChild;if(body.hidden)continue;
  let shell=body.querySelector('[data-r173-shell]');if(!shell){
   body.replaceChildren();shell=document.createElement('div');shell.dataset.r173Shell='1';
   const config=document.createElement('label');config.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:8px;margin:8px 0';config.textContent='Ngưỡng điểm AI';
   const select=document.createElement('select');select.style.cssText='min-width:90px;font-size:16px';for(let n=50;n<=90;n+=5){const o=document.createElement('option');o.value=String(n);o.textContent=n+'/100';select.append(o)}select.value=String(window.vietThresholdR173?.(id)??65);select.onchange=()=>{try{localStorage.setItem('vietAIThresholdR173:'+id,select.value)}catch{}paintResultsR173()};config.append(select);
   const pre=document.createElement('pre');pre.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;font:12px/1.55 system-ui';shell.append(config,pre);
   if(['smartmacd','smartema','boll'].includes(id)){const btn=document.createElement('button');btn.type='button';btn.style.cssText='width:100%;min-height:44px';btn.textContent='TEST TELEGRAM BOT '+num;btn.onclick=async()=>{btn.disabled=true;try{if(!window.vietAuxResultsR173)throw Error('Chưa kết nối bộ quét');const ack=await window.vietAuxResultsR173.test(id);btn.textContent=(ack?.duplicate?'TRÙNG':ack?.message_id?'ACK '+ack.message_id:'Relay phản hồi OK')+' · TEST BOT '+num}catch(e){btn.textContent='LỖI: '+String(e?.message||e)}finally{btn.disabled=false}};shell.append(btn);const early=document.createElement('button');early.type='button';early.style.cssText='width:100%;min-height:40px;margin:4px 0';const paintEarly=()=>{let on=true;try{on=localStorage.getItem('vietEarlyTG178:'+id)!=='0'}catch{}early.textContent='TG CẢNH BÁO SỚM: '+(on?'BẬT':'TẮT');early.style.background=on?'#235b42':'#442d35';};early.onclick=()=>{try{const k='vietEarlyTG178:'+id;localStorage.setItem(k,localStorage.getItem(k)==='0'?'1':'0')}catch{}paintEarly()};paintEarly();shell.append(early)}
   for(const side of ['long','short']){const d=document.createElement('details');d.open=true;d.dataset.r173Lane=side;const summary=document.createElement('summary');summary.style.color=side==='long'?'#4de1a7':'#ff858c';const p=document.createElement('pre');p.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;max-height:340px;overflow:auto;font:12px/1.5 system-ui';d.append(summary,p);shell.append(d)}
   body.append(shell);
  }
  const pre=shell.children[1];if(!bridge){pre.textContent='CHƯA KẾT NỐI DỮ LIỆU BỘ QUÉT';continue}
  try{
   const s=bridge.snapshot(id),t=s.telegram,r=s.radar;
   const line=['BOT '+num+' · '+(s.on?'ĐANG HOẠT ĐỘNG · '+s.phase:'TẮT')+' · nhóm '+s.universe+' mã','AI ≥'+s.threshold+(['smartmacd','smartema','boll'].includes(id)?' · ENTRY/SL · TP không bắt buộc':' · RR ròng ≥1,5')+' · dữ liệu ≥65%','TG cảnh báo sớm: gửi '+(s.early?.sent||0)+' · Entry tham chiếu '+(s.early?.entry||0)+' · hủy '+(s.early?.cancel||0)+' · lỗi '+(s.early?.error||0),s.core?'R182 cầu nến '+(s.core.bridge?'OK':'CHƯA NỐI')+' · giữ '+s.core.retained+' · tải khung nhỏ '+s.core.lowerPending:'',s.core?.scan?'Lô '+s.core.scan.cap+' mã / '+s.core.scan.jobs+' việc · '+(s.core.scan.ms/1000).toFixed(1)+'s · lỗi API/scan '+s.core.scan.error:'',s.core&&Object.keys(s.core.stages).length?'Chẩn đoán detector: '+Object.entries(s.core.stages).map(([k,v])=>k+' '+v).join(' | '):'',...(s.core?.errors||[]).slice(0,3).map(e=>'Lỗi engine '+e.where+' ('+e.count+'): '+e.last),'Telegram '+(t.enabled?'BẬT':'TẮT')+' · key '+(t.keyValid?'hợp lệ định dạng':'chưa hợp lệ')+' · chờ '+t.waiting+' · gửi '+t.sent+' · lỗi '+t.error+' · bỏ '+t.drop+' · trùng '+t.dup,r?'Radar '+r.status+' · ticker mới '+r.fresh+'/'+r.total+' (nhóm gộp) · ưu tiên '+r.shortlist:'Radar riêng: chưa có dữ liệu',s.warning?'Lỗi phân tích: '+s.warning:'','Cập nhật '+new Date(s.now).toLocaleTimeString()].filter(Boolean).join('\n');
   if(pre.textContent!==line)pre.textContent=line;
   for(const side of ['long','short']){const d=shell.querySelector('[data-r173-lane="'+side+'"]'),x=s.sides[side];const title=side.toUpperCase()+' · '+(x.running?'ĐANG QUÉT':x.enabled?'CHỜ KHUNG / KHỞI CHẠY':'TẮT')+' · '+x.raw+' ứng viên / '+x.pass+' đạt';if(d.firstElementChild.textContent!==title)d.firstElementChild.textContent=title;if(!d.open)continue;const text=['Khung: '+(x.frames.join(' / ')||'chưa chọn'),'Đã quét trong vòng hiện tại '+x.covered+'/'+s.universe,'Mã có nến trong cache '+x.loaded+'/'+s.universe+' · giá LIVE '+x.fresh+' (Radar dự phòng '+x.fallback+') · cặp mã/khung '+x.jobs,'Đã có điểm AI '+x.scored+' · đạt '+x.pass,...(Object.keys(x.bollStages).length?['BOLL từng cặp mã/khung: '+Object.entries(x.bollStages).map(([k,v])=>k+' '+v).join(' | ')]:[]),'Lý do chặn: '+(Object.entries(x.reasons).map(([k,v])=>k+' '+v).join(' | ')||'—'),...x.rows.map(z=>'\n'+z.sym+' · '+z.tf.toUpperCase()+' · '+z.source+'\n'+(z.referenceOnly?(z.blocked?'ENTRY CHƯA HIỆU LỰC / DỰ KIẾN ':'ENTRY XÁC NHẬN '):'ENTRY ')+price(z.entry)+' | SL '+price(z.sl)+(z.referenceOnly?'\nENTRY THAM CHIẾU · không TP/RR':'\nTP1 '+price(z.targets[0])+' | TP2 '+price(z.targets[1])+' | TP3 '+price(z.targets[2])+'\nRR '+(Number.isFinite(z.rr)?'1:'+z.rr.toFixed(2):'—'))+' · '+z.status+(z.blocked?' · CHƯA ĐẠT':' · ĐẠT')+(z.arc181?'\nVòng lớn '+z.arc181.depth.toFixed(2)+' ATR / tối thiểu '+z.arc181.need.toFixed(2)+(id==='smartema'?' · Độ tách cực đại '+z.arc181.peakPct.toFixed(3)+'%':' · '+z.arc181.bars+' nến · giao cắt '+z.arc181.crosses)+' · thu hẹp '+(z.arc181.recovery*100).toFixed(0)+'%':'')+(z.context?.length?'\nKhung lớn: '+z.context.map(k=>k.tf+' '+(k.loaded?(k.conflict?'NGƯỢC':k.ok?'ĐẠT':'YẾU'):'CHỜ')).join(' / '):'')+(z.wave180?'\nSóng '+z.wave180.stage+' · cách gốc '+z.wave180.dist.toFixed(2)+' ATR / '+z.wave180.pct.toFixed(2)+'% · '+z.wave180.bars+' nến':'')+(z.band180&&id==='boll'?'\nBOLL '+z.band180.phase+' · BW '+z.band180.width.toFixed(3)+'% · mở '+z.band180.speed.toFixed(2)+'% · gia tốc '+z.band180.accel.toFixed(2)+' · nến '+z.band180.age+'\nBW 1/2/3/5/10: '+[1,2,3,5,10].map(k=>z.band180.comp[k].toFixed(1)+'%').join(' / '):'')+(z.preview?'\n'+(z.locked?'KỊCH BẢN ĐÃ KHÓA':'VÙNG HỒI THAM KHẢO · CHƯA DUYỆT')+' '+z.preview.zone.map(price).join(' – ')+' | SL tham khảo '+price(z.preview.sl)+' | TP cấu trúc '+(z.preview.targets.map(price).join(' / ')||'chưa có')+'\nKhung nhỏ: '+(z.lower.map(k=>k.tf+(k.ready?' ✓':k.loaded?' có nến':' chờ')).join(' / ')||'—')+' · giá '+z.quoteSource+(Number.isFinite(z.quoteAge)?' '+Math.round(z.quoteAge/1000)+'s':''):''))].join('\n');if(d.lastElementChild.textContent!==text)d.lastElementChild.textContent=text;}
  }catch(e){pre.textContent='LỖI KẾT NỐI BẢNG: '+String(e?.message||e)}
 }
}

export function applyDashboardR173(html){
 const one=(a,b)=>{if(html.split(a).length!==2)throw Error('R173 anchor '+a.slice(0,80)+' '+(html.split(a).length-1));html=html.replace(a,()=>b)};
 const source=[auxSnapshotR173,auxTestR173].map(f=>f.toString()).join('\n')+'\nwindow.vietAuxResultsR173=Object.freeze({snapshot:auxSnapshotR173,test:auxTestR173});\n';
 one('function crossLaneR165(prefix,key,side){',source+'function crossLaneR165(prefix,key,side){');
 // Retire competing legacy painter; independent DOM mount and explicit bridge are the sole render path.
 one('function crossPanelR165(){','function crossPanelR165(){return;}\nfunction crossPanelLegacyR173(){');
 const script='window.vietThresholdR173='+thresholdR173.toString()+';('+paintResultsR173.toString()+')();setInterval('+paintResultsR173.toString()+',2000);';
 new Function(script);return html+'<script id="vietDashboardR173">'+script+'</script>';
}