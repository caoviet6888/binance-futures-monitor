export function crossLaneR165(prefix,key,side){return prefix+'|'+key+'|'+(side===1?'LONG':'SHORT')}

export function crossRowsR165(native,waves,id,side,now,allowed){
 const rows=new Map();
 for(const z of native){if(z.side!==side||!z.owners251?.includes(id)||!allowed(id,z.sym,z.tf,side))continue;
  rows.set(z.sym+'|'+z.tf,{sym:z.sym,tf:z.tf,side,entry:z.ai166?.plan?.entry??(z.ai166?null:z.entry),sl:z.ai166?.plan?.sl??(z.ai166?null:z.sl),targets:z.ai166?(z.ai166.plan?.targets||[]):(z.targets239||[]).map(t=>t.p),status:z.status165||'THEO DÕI',at:z.detectedAt||z.t||0,source:z.ai166?'AI '+(z.ai166.score??'—')+'/100 · DL '+z.ai166.coverage+'%'+(z.ai166.plan?' · '+(z.ai166.life==='NONE'?'PHƯƠNG ÁN CHƯA DUYỆT':z.ai166.plan.mode)+(z.ai166.plan.stopSource?' · SL '+z.ai166.plan.stopSource:''):' · CHƯA KHÓA GIÁ'):'GỐC',rr:z.ai166?z.ai166.rr:z.targets239?.[0]?.rr,blocked:z.ai166?!z.ai166.ok:z.blocked239});
 }
 if(id==='macd'||id==='ema')for(const w of waves){if(w.side!==side||!w.owners.includes(id.toUpperCase())||w.state!=='ACTIVE'||now>=w.expires||now-w.seen>15000||!allowed(id,w.sym,w.tf,side))continue;
  const key=w.sym+'|'+w.tf,old=rows.get(key);
  if(!w.plan&&old)continue;
  rows.set(key,{sym:w.sym,tf:w.tf,side,entry:w.plan?.entry,sl:w.plan?.sl,targets:w.plan?.targets||[],status:w.status165||'GĐ '+w.stage+' · '+(w.plan?'CHỜ XÁC NHẬN':'CHƯA ĐỦ ENTRY/TP/SL'),at:w.created,source:'AI '+w.score+'/100 · DL '+w.coverage+'%',rr:w.plan?.rr,blocked:!w.plan||w.score<65||w.coverage<65});
 }
 return [...rows.values()].sort((a,b)=>b.at-a.at);
}

export function resultPanelR171(cell,id,name){
 let panel=cell.querySelector('[data-results-r171="'+id+'"]');if(panel)return panel;
 const key='vietResultsOpenR171:'+id;
 panel=document.createElement('section');panel.dataset.resultsR171=id;panel.style.cssText='margin-top:8px;min-width:0;max-width:100%;box-sizing:border-box';
 const toggle=document.createElement('button');toggle.type='button';toggle.style.cssText='width:100%;padding:8px;border:1px solid #486379;border-radius:7px;font-weight:700;white-space:normal';
 const body=document.createElement('div');body.dataset.resultBodyR171=id;body.style.cssText='min-width:0;max-width:100%';
 let open=false;try{open=localStorage.getItem(key)==='1'}catch{}
 function paint(){body.hidden=!open;body.style.display=open?'':'none';toggle.setAttribute('aria-expanded',String(open));toggle.textContent=(open?'▼ ĐÓNG':'▶ MỞ')+' BẢNG KẾT QUẢ · '+name;}
 toggle.onclick=e=>{e.preventDefault();e.stopPropagation();open=!open;try{localStorage.setItem(key,open?'1':'0')}catch{}paint();if(open)try{crossPanelR165()}catch(e){body.textContent='Lỗi hiển thị: '+String(e?.message||e)}};
 panel.append(toggle,body);cell.append(panel);paint();return panel;
}
export function resultTableR171(list,rows,price){
 const text=JSON.stringify(rows.slice(0,30).map(z=>[z.sym,z.tf,z.entry,z.sl,z.targets,z.source,z.status,z.rr,z.blocked]));if(list.dataset.signatureR171===text)return;
 list.dataset.signatureR171=text;list.replaceChildren();
 const table=document.createElement('table');table.style.cssText='width:100%;border-collapse:collapse;table-layout:fixed;font-size:12px;overflow-wrap:anywhere';
 for(const z of rows.slice(0,30)){
  const head=document.createElement('tr'),cell=document.createElement('th');cell.colSpan=2;cell.style.cssText='text-align:left;padding:7px 3px;color:#dceef8;border-top:1px solid #405367';cell.textContent=z.sym+' · '+z.tf.toUpperCase();head.append(cell);table.append(head);
  for(const pair of [['ENTRY',price(z.entry)],['SL',price(z.sl)],['TP1',price(z.targets[0])],['TP2',price(z.targets[1])],['TP3',price(z.targets[2])],['RR',Number.isFinite(z.rr)?'1:'+z.rr.toFixed(2):'—'],['AI / nguồn',z.source],['Trạng thái',z.status+(z.blocked?' · CHƯA ĐẠT LỌC':'')]]){
   const tr=document.createElement('tr');for(const [i,v] of pair.entries()){const td=document.createElement('td');td.textContent=v;td.style.cssText='padding:3px;border-bottom:1px solid #2c3b48;vertical-align:top;'+(i===0?'width:32%;color:#a9bdcb':'color:#e3eef5');tr.append(td)}table.append(tr);
  }
 }
 list.append(table);if(rows.length>30){const note=document.createElement('small');note.textContent='Hiển thị 30/'+rows.length;list.append(note)}
}
export function crossPanelR165(){
 if(document.hidden||typeof botButtons249==='undefined')return;
 for(const id of ['macd','ema','smartmacd','smartema','boll']){const cell=botButtons249.get(id)?.closest('.vr267botCell');if(cell)resultPanelR171(cell,id,botDefs249.find(x=>x[0]===id)?.[1]||id)}
 if(typeof runUI274==='undefined')return;
 const now=Date.now(),ids=['macd','ema','smartmacd','smartema','boll'],allowed=(id,sym,tf,side)=>active&&requested274.has(id)&&dirTFAllowedR44(id,side,tf)&&route274(id,sym,tf);
 const native=[];for(const z of crossHits248.values())try{
  if(!owner251(z))continue;const life=crossStatus248(z,quotes.get(z.sym),now,span239(z.tf));if(life.done)continue;const ai=typeof triReviewR166==='function'?triReviewR166(z,now):null;native.push({...z,ai166:ai,status165:life.label+(ai?' · '+ai.reason:'')});
 }catch(e){console.warn('R172 candidate',e)}
 const waves=window.vietWaveR164?.list?.()||[],price=v=>Number.isFinite(v)?fmt(v):'—';
 for(const id of ids){
  const cell=botButtons249.get(id)?.closest('.vr267botCell');if(!cell)continue;
  const panel=resultPanelR171(cell,id,botDefs249.find(x=>x[0]===id)?.[1]||id),body=panel.lastElementChild;
  if(body.hidden)continue;
  for(const side of [1,-1]){
   const name=side===1?'LONG':'SHORT',key=id+'-'+name;
   let d=body.querySelector('[data-lane-r165="'+key+'"]');
   if(!d){d=document.createElement('details');d.dataset.laneR165=key;d.open=true;d.style.cssText='border:1px solid #405367;border-radius:8px;padding:6px;margin-top:6px;min-width:0';const h=document.createElement('summary'),button=document.createElement('button'),list=document.createElement('div');h.style.color=side===1?'#4de1a7':'#ff858c';button.type='button';button.style.cssText='width:100%;padding:6px;margin:4px 0';button.onclick=()=>{const next=directionToggle267(chosenDirs267,id,side);setDirs267(next);if(active&&requested274.has(id)){botDirs267={...botDirs267,[id]:next[id]};for(const [k,z] of crossHits248)if(z.owners251?.includes(id)&&!dirAllowed267(id,z.side))crossHits248.delete(k);for(const [k,x] of pending)if(botForType249(x.type)===id&&!dirAllowed267(id,x.side))pending.delete(k);for(const item of cache.values()){delete item.lastQuote252;delete item.lastEma265b;delete item.lastBoll266}if(!next[id])stopBot274(id)}else if(next[id])startBot274(id);};list.style.cssText='max-height:330px;overflow:auto;overflow-wrap:anywhere;font:12px/1.5 system-ui';d.append(h,button,list);body.append(d);}
   const on=dirAllowed267(id,side,chosenDirs267),configured=!!chosenSideFramesR44[id]?.[side===1?'long':'short']?.length,live=active&&requested274.has(id)&&botMask249.has(id)&&dirAllowed267(id,side)&&!!activeSideFramesR44[id]?.[side===1?'long':'short']?.length,ready=live&&botUniverse274.has(id),rows=live?crossRowsR165(native,waves,id,side,now,allowed):[];
   const [h,button,list]=d.children,label=name+' · '+(ready?'ĐANG QUÉT':live?'ĐANG KHỞI CHẠY':on?(configured?'ĐÃ CHỌN · CHƯA CHẠY':'CHỜ CHỌN KHUNG'):'TẮT')+' · '+rows.length+' kịch bản';
   if(h.textContent!==label)h.textContent=label;button.textContent=on?'TẮT '+name:'BẬT '+name;button.setAttribute('aria-pressed',String(on));button.style.background=on?(side===1?'#126344':'#8b292e'):'#242a34';
   if(!d.open)continue;
   if(rows.length){resultTableR171(list,rows,price);}else{delete list.dataset.signatureR171;const txt=live?'Chưa có kịch bản đủ dữ liệu.':on&&!configured?'Chưa chọn khung cho chiều này; chiều còn lại vẫn có thể chạy.':'Bật chiều và khởi chạy bot.';if(list.textContent!==txt)list.textContent=txt;}
  }
 }
}

export function splitEmaR165(key,item,id){
 if(!active||id!==epoch||!item?.closed252||!item.selected252)return;
 const now=Date.now(),{sym,tf,atr,trend}=item.value;
 if(!botMask249.has('ema')||!route274('ema',sym,tf)){for(const side of [1,-1])crossHits248.delete(crossLaneR165('EMA',key,side));return}
 const snap=emaLive265b.get(key);if(!snap){count256('EMA',emaNative265b.has(tf)?'Chờ OHLC LIVE thật':'Khung tổng hợp chưa có râu LIVE');return}
 if(item.lastEma265b===snap.at&&now-snap.at<=5000)return;item.lastEma265b=snap.at;
 const result=emaPreSignal265b(item.closed252,snap,now,atr);for(const reason of result.audit)count256('EMA',reason);
 let changed=false;
 for(const side of [1,-1]){
  const ck=crossLaneR165('EMA',key,side);if(!dirTFAllowedR44('ema',side,tf)){changed=crossHits248.delete(ck)||changed;continue}
  const candidate=result.out.find(z=>z.side===side);if(candidate){const z={...candidate,sym,tf,trend},identity=seenKey253(z);
  if(!crossSeen253.has(identity)){const locked=buildLocked251({...z,detectedAt:now},z.entryQuote265b,now);if(Number.isFinite(locked.entry)){remember253(identity);locks251.set(ck,locked);crossHits248.set(ck,locked);count256('EMA','Tín hiệu mới');changed=true}}}
  const locked=crossHits248.get(ck),qv=result.q||quotes.get(sym);if(locked&&crossStatus248(locked,qv,now,span239(tf)).done){crossRetired248.add(crossIdentity248(locked));crossHits248.delete(ck);changed=true}
 }
 if(changed){scheduleLiveRender252(id);try{collectAlerts()}catch(e){console.warn(e)}}
}

export function splitBollR165(key,item,id){
 if(!active||id!==epoch||!item?.selected252||!item.closed252||!botMask249.has('boll')||!route274('boll',item.value.sym,item.value.tf))return;
 const snap=emaLive265b.get(key);if(!snap||item.lastBoll266===snap.at)return;item.lastBoll266=snap.at;
 const {sym,tf,atr,trend}=item.value,now=Date.now(),candidate=bollSignal266(item.closed252,snap,now,atr);let changed=false;
 for(const side of [1,-1]){
  const ck=crossLaneR165('BOLL',key,side),old=crossHits248.get(ck);
  if(!dirTFAllowedR44('boll',side,tf)){changed=crossHits248.delete(ck)||changed;continue}
  if(old&&snap.at>=old.quoteAt&&now-snap.at<=5000&&Number.isFinite(+snap.bar[4])&&+snap.bar[4]>0){old.bollQuote266={p:+snap.bar[4],at:snap.at};if(crossStatus248(old,quotes.get(sym),now,span239(tf)).done){crossRetired248.add(crossIdentity248(old));crossHits248.delete(ck);changed=true}}
  if(!crossHits248.has(ck)&&candidate?.side===side){const z={...candidate,sym,tf,trend},identity=seenKey253(z);if(!crossSeen253.has(identity)&&!crossRetired248.has(crossIdentity248(z))){remember253(identity);locks251.set(ck,z);crossHits248.set(ck,z);changed=true}}
 }
 if(changed){scheduleLiveRender252(id);try{collectAlerts()}catch(e){console.warn('BOLL alert',e)}}
}

export function splitLoopR165(key,item,id,smart,m,e,out,found262,qv,now,sym,tf,trend,mask273){
 let changed=false;
 for(const kind of ['MACD','EMA'])for(const side of [1,-1]){
  const owner=crossingOwner262(kind),sk=crossLaneR165('SMART-'+kind,key,side),on262=smart&&mask273.has(owner)&&dirTFAllowedR44(owner,side,tf);
  if(on262){const z=found262.find(x=>x.kind===kind&&x.side===side);if(z){const fresh={...z,trend};if(!crossRetired248.has(crossIdentity248(fresh))){locks251.set(sk,fresh);crossHits248.set(sk,fresh);changed=true}}const locked=crossHits248.get(sk);if(locked&&crossStatus248(locked,qv,now,span239(tf)).done){crossRetired248.add(crossIdentity248(locked));crossHits248.delete(sk);changed=true}}
  else changed=crossHits248.delete(sk)||changed;
  if(kind==='EMA')continue;
  const ck=crossLaneR165(kind,key,side),on=m&&dirTFAllowedR44('macd',side,tf);
  if(!on){changed=crossHits248.delete(ck)||changed;continue}
  const c=out.find(z=>z.kind===kind&&z.cross253&&z.side===side);
  if(c){const candidate={...c,sym,tf,trend},identity=seenKey253(candidate);if(!crossSeen253.has(identity)){remember253(identity);const z=buildLocked251({...candidate,detectedAt:now},qv,now);locks251.set(ck,z);crossHits248.set(ck,z);count256(kind,'Tín hiệu mới');changed=true}}
  const locked=crossHits248.get(ck);if(locked&&crossStatus248(locked,qv,now,span239(tf)).done){crossRetired248.add(crossIdentity248(locked));crossHits248.delete(ck);changed=true}
 }
 return changed;
}

export function splitSelfTestR165(){
 const key='BTCUSDT 15m',m=new Map(),now=1800000000000;
 for(const id of ['MACD','EMA','SMART-MACD','SMART-EMA','BOLL'])for(const side of [1,-1])m.set(crossLaneR165(id,key,side),side);
 if(m.size!==10||m.get(crossLaneR165('BOLL',key,-1))!==-1)throw Error('R165 side collision');
 const base={sym:'BTCUSDT',tf:'15m',entry:100,sl:98,targets239:[{p:104,rr:2}],owners251:['macd'],side:1};
 const native=[base,{...base,side:-1,sl:102,targets239:[{p:96,rr:2}]},{...base,owners251:['boll']}],allowed=()=>true;
 if(crossRowsR165(native,[],'macd',1,now,allowed)[0].sl!==98||crossRowsR165(native,[],'macd',-1,now,allowed)[0].sl!==102||crossRowsR165(native,[],'boll',1,now,allowed).length!==1||crossRowsR165(native,[],'ema',1,now,allowed).length)throw Error('R165 row routing');
 const w={...base,state:'ACTIVE',expires:now+60000,seen:now,owners:['MACD','EMA'],plan:{entry:101,sl:98,targets:[107],rr:2},score:70,coverage:90};
 if(crossRowsR165(native,[w],'macd',1,now,allowed)[0].entry!==101||crossRowsR165(native,[w],'ema',1,now,allowed)[0].targets[0]!==107||crossRowsR165(native,[w],'macd',-1,now,allowed)[0].entry!==100)throw Error('R165 wave display');
 return true;
}

export function applySplitR165(html){
 splitSelfTestR165();
 const one=(a,b)=>{if(html.split(a).length!==2)throw Error('R165 anchor '+a.slice(0,100)+' '+(html.split(a).length-1));html=html.replace(a,()=>b)};
 const helpers=[crossLaneR165,crossRowsR165,resultPanelR171,resultTableR171,crossPanelR165,splitLoopR165].map(f=>f.toString()).join('\n');
 one('function hitKey253(z){return (z.cross253?\'\':\'SMART-\')+z.kind+\'|\'+z.sym+\' \'+z.tf}',helpers+'\nfunction hitKey253(z){return crossLaneR165((z.cross253?"":"SMART-")+z.kind,z.sym+" "+z.tf,z.side)}');
 const i=html.indexOf('function evalEma265b(key,item,id){'),j=html.indexOf('function evalBoll266(key,item,id){',i),k=html.indexOf('function waveCrossR164(',j),end=k>=0?k:html.indexOf('function evaluateLive252(key,item,id){',j);
 if(i<0||j<=i||end<=j)throw Error('R165 native evaluator scope');
 html=html.slice(0,i)+splitEmaR165.toString().replace('function splitEmaR165','function evalEma265b')+'\n'+splitBollR165.toString().replace('function splitBollR165','function evalBoll266')+'\n'+html.slice(end);
 const a=html.indexOf(" for(const kind of ['MACD','EMA']){\n  const sk='SMART-'+kind+'|'+key"),b=html.indexOf('\n if(changed){scheduleLiveRender252(id);',a);
 if(a<0||b<=a)throw Error('R165 cross evaluator scope');
 html=html.slice(0,a)+' changed=splitLoopR165(key,item,id,smart,m,e,out,found262,qv,now,sym,tf,trend,mask273)||changed;'+html.slice(b);
 one("crossHits248.get((item.type.startsWith('cross-smart-')?'SMART-':'')+kind+'|'+key)","crossHits248.get(crossLaneR165((item.type.startsWith('cross-smart-')?'SMART-':'')+kind,key,item.side))");
 one("for(const prefix of ['MACD|','EMA|','SMART-MACD|','SMART-EMA|','BOLL|'])crossHits248.delete(prefix+key)","for(const prefix of ['MACD','EMA','SMART-MACD','SMART-EMA','BOLL'])for(const side of [1,-1])crossHits248.delete(crossLaneR165(prefix,key,side))");
 one("for(const prefix of ['MACD|','EMA|','SMART-MACD|','SMART-EMA|','BOLL|'])crossHits248.delete(prefix+j.sym+' '+j.tf)","for(const prefix of ['MACD','EMA','SMART-MACD','SMART-EMA','BOLL'])for(const side of [1,-1])crossHits248.delete(crossLaneR165(prefix,j.sym+' '+j.tf,side))");
 one("function paint249(){","function paint249(){try{crossPanelR165()}catch(e){console.warn('R165 panel',e)};");
 return html;
}
