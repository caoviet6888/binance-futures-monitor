;(()=>{
 const el=id=>document.getElementById(id),pick=el('pick6'),grid=el('grid6'),audit=el('audit6'),trace=el('trace6')
 const add=(root,tag,t,style='')=>{const e=document.createElement(tag);e.textContent=t;e.className=style;root.append(e);return e}
 const date=t=>new Date(t).toLocaleString('vi-VN',{timeZone:'Asia/Seoul',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'})
 let data
 function render(){
  grid.replaceChildren();audit.replaceChildren()
  const r=data.recent[pick.selectedIndex]
  if(!r){trace.textContent='Chưa có kỳ dự báo V6. Bot chỉ kiểm chứng từ khi lưu dự báo đầu tiên.';return}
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
