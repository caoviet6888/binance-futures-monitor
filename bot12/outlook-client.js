;(()=>{
 const el=id=>document.getElementById(id),pick=el('pick6'),grid=el('grid6'),audit=el('audit6'),trace=el('trace6')
 const add=(root,tag,t,style='')=>{const e=document.createElement(tag);e.textContent=t;e.className=style;root.append(e);return e}
 const date=t=>new Date(t).toLocaleString('vi-VN',{timeZone:'Asia/Seoul',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'})
 let data,chosen8="ALL",keep8=true
 function render8(){
  const box=el('bench8'),v=data.review
  box.replaceChildren()
  if(!v)return
  const count=v.expected-v.gaps.length
  const health=add(box,'details','')
  add(health,'summary','Dữ liệu đủ '+count+'/'+v.expected+' kỳ đã qua'+(v.gaps.length?' · Thiếu '+v.gaps.length+' kỳ':''))
  add(health,'small','Tối đa 24 giờ gần nhất từ khi có dữ liệu, theo giờ Hàn Quốc. Mỗi kỳ cần ba mã, bản tin và dự báo.','mute')
  for(const gap of v.gaps)add(health,'p',date(gap.slot*3600000)+' · Thiếu '+gap.missing.join(', '))
  const area=add(box,'details','')
  area.open=keep8
  area.ontoggle=()=>{if(area.isConnected)keep8=area.open}
  add(area,'summary','AI so với CHIEF · 30 ngày')
  const pick8=add(area,'select','')
  pick8.setAttribute?.('aria-label','Mã so sánh')
  for(const k of Object.keys(v.paired))add(pick8,'option',k==='ALL'?'Tất cả':k.slice(0,-4)).value=k
  pick8.value=chosen8
  const body=add(area,'div','')
  function update8(){
   body.replaceChildren()
   const stats=v.paired[chosen8],board=add(body,'div','','six')
   for(const label of ['Khung','AI','CHIEF','Ngang','Mẫu'])add(board,'b',label)
   stats.forEach((m,i)=>{
    add(board,'b',data.horizons[i]+'H')
    for(const val of [m.ai,m.chief,m.flat])add(board,'span',m.n?val+'/'+m.n:'—')
    add(board,'b',String(m.n))
   })
   add(body,'small','Số đúng / số đã chấm trên cùng kỳ, giá gốc và biên. CHIEF dùng điểm lúc quét cho cả bốn khung. Cột Ngang giả định giá luôn đi ngang.','mute')
   const total=field=>stats.reduce((n,m)=>n+m[field],0)
   add(body,'p','Trong '+total('disagree')+' lần khác hướng, chỉ AI đúng '+total('aiOnly')+' lần, chỉ CHIEF đúng '+total('chiefOnly')+' lần, cả hai sai '+(total('disagree')-total('aiOnly')-total('chiefOnly'))+' lần.')
   const t=stats[0]
   add(body,'p',t.trialN?'Kiểm chứng 1H với trọng số đề xuất đạt '+t.trialHits+'/'+t.trialN+', CHIEF gốc đạt '+t.originalHits+'/'+t.trialN+'.':'Chưa có mẫu đã chấm cho bộ trọng số mới.')
   if(stats.some(m=>m.n<60))add(body,'small','Còn khung dưới 60 mẫu. Các kỳ có thể chồng lấn, chưa đủ để kết luận phương pháp nào tốt hơn.','mute')
  }
  pick8.onchange=()=>{chosen8=pick8.value;update8()};update8()
  const dir=d=>['giảm','đi ngang','tăng'][d+1]
  if(v.misses.length){
   const errors=add(box,'details','')
   add(errors,'summary','Dự báo AI sai gần đây')
   for(const x of v.misses)add(errors,'p',date(x.at)+' · '+x.sym.slice(0,-4)+' '+x.h+'H · AI '+dir(x.ai)+', CHIEF '+dir(x.chief)+'. Thực tế '+dir(x.truth)+' ('+x.pct.toFixed(2)+'%).')
  }
 }
 function render(){
  render8();grid.replaceChildren();audit.replaceChildren()
  const r=data.recent[pick.selectedIndex]
  if(!r){trace.textContent='Chưa có kỳ dự báo. Bot chỉ kiểm chứng từ khi lưu dự báo đầu tiên.';return}
  const memory=data.memory.find(x=>x.slot===r.slot)
  trace.textContent=(data.now-r.created>5400000?'Kỳ cũ · ':'')+'Giờ Hàn Quốc · Mốc giá '+date(r.anchor)+' · '+(memory?.title||'')
  const head=root=>{const box=add(root,'div','','six');for(const h of ['Mã',...data.horizons.map(h=>h+'H')])add(box,'b',h);return box}
  const main=head(grid),scores=head(audit)
  let missing=0,waiting=0
  for(const [k,x] of Object.entries(r.detail)){
   const name=k.slice(0,-4)
   add(main,'b',name);add(scores,'b',name)
   x.results.forEach((v,i)=>{
    const d=x.d[i],cell=add(main,'b',['Giảm','Ngang','Tăng'][d+1],['dn6','flat6','up6'][d+1])
    add(cell,'small',v.status==='waiting'?'Chờ':v.status==='missing'?'Thiếu':(v.status==='hit'?'✓ ':'✗ ')+v.pct.toFixed(2)+'%')
    const a=data.tally[k][i],stat=add(scores,'b',a.n?Math.round(100*a.hit/a.n)+'%':'—')
    add(stat,'small',a.hit+'/'+a.n);missing+=a.missing;waiting+=a.waiting
   })
   const p=add(grid,'p','');add(p,'b',name+' · '+(x.base??'chờ giá gốc')+'  ');p.append(x.why)
  }
  add(grid,'small','✓ Đúng · ✗ Sai · % là biến động thực tế từ giá gốc.','mute')
  if(memory?.events.length){
   const box=add(grid,'details','');add(box,'summary','Tin liên quan lúc dự báo')
   for(const e of memory.events){const a=add(add(box,'p',''),'a',e.fact);a.href=e.url;a.target='_blank';a.rel='noopener noreferrer'}
  }
  add(audit,'p','Số đúng / số đã chấm · Đang chờ '+waiting+' · Thiếu nến '+missing)
  add(audit,'h3','Đề xuất thử nghiệm · chưa áp dụng')
  const names=['Xu hướng','Tin tức','Giao dịch lớn','Vĩ mô','Phái sinh','Tâm lý']
  data.factors.forEach((f,i)=>add(audit,'p',names[i]+' · '+f.hit+'/'+f.n+' đúng · '+data.rates[i]+'% → '+data.suggested[i].toFixed(1)+'%'+(f.n<60?' · Chờ đủ 60 mẫu':'')))
  add(audit,'small','Chấm hướng từng tín hiệu có độ lớn từ 0,2 theo biến động 1H. Đề xuất chuyển tối đa 2 điểm % mỗi thành phần từ nhóm đúng ≤40% sang nhóm ≥60% khi cả hai có đủ mẫu. Các mã có thể cùng chịu một tin.','mute')
 }
 async function load(){
  try{
   const resp=await fetch('/forecast',{cache:'no-store'})
   if(!resp.ok)throw Error()
   const selected=pick.selectedIndex>0?pick.value:null
   data=await resp.json();pick.replaceChildren()
   for(const r of data.recent)add(pick,'option',date(r.created)).value=r.slot
   if(selected&&data.recent.some(r=>String(r.slot)===selected))pick.value=selected
   pick.hidden=data.recent.length<2;render()
  }catch{trace.textContent='Chưa tải được dự báo mới. Bấm Cập nhật để thử lại.'}
 }
 pick.onchange=render;el('refresh').addEventListener('click',load)
 load();setInterval(()=>{if(!document.hidden&&el('auto').checked)load()},300000)
})()
