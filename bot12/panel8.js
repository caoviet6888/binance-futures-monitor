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
