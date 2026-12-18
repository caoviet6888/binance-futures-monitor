let reaction7={events:[]}
function draw7(item,event,tag){
 const d=reaction7.events.find(x=>x.url===event.url)
 const fmt=t=>new Date(t).toLocaleString('vi-VN',{timeZone:'Asia/Seoul',hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit'})
 if(!d?.at){tag(item,'p',!reaction7.stamp?'Chưa tải được dữ liệu phản ứng giá.':'Chưa xác minh giờ đăng. Không gán biến động cho bài này.','mute');return}
 const box=tag(item,'div','','impact7')
 tag(box,'b','Phản ứng giá · '+fmt(d.at)+' KST · '+d.source)
 tag(box,'p',(d.broad.startsWith('Chưa')?d.broad:d.broad+' sau 1 giờ')+(d.nearby?' · Có '+d.nearby+' bài khác trong vòng ±1 giờ.':''))
 const grid=tag(box,'div','','ig7')
 for(const label of ['Mã','Trước 1h','Sau 15p','Sau 1h','Sau 4h'])tag(grid,'b',label)
 for(const [k,x] of Object.entries(d.readings)){
  tag(grid,'b',k.slice(0,-4))
  for(const [v,end] of [[x.pre,d.before],[x.short,d.after+900000],[x.post,d.after+3600000],[x.long,d.after+14400000]]){
   tag(grid,'span',Number.isFinite(v)?(v>0?'+':'')+v.toFixed(2)+'%':end>d.stamp?'Chờ':'—',v>0?'rise7':v<0?'fall7':'')
  }
 }
 for(const [k,x] of Object.entries(d.readings))if(x.sequence)tag(box,'div',k.slice(0,-4)+' · '+x.sequence+(x.multiple!==null?' · '+x.multiple.toFixed(1)+'× mức thường lệ':''))
 const btc=d.readings.BTCUSDT
 if(Number.isFinite(btc.pre)&&Number.isFinite(btc.post)){
  const why=Math.abs(btc.pre)>=.15&&btc.pre*btc.post>0?'BTC đã đi cùng hướng trước khi bài đăng. Cần kiểm tra tin xuất hiện sớm hơn.':Math.abs(btc.pre)>=.15&&btc.pre*btc.post<0?'BTC đảo chiều sau giờ đăng. Cần đối chiếu với dòng tiền và các tin cùng lúc.':'Chỉ riêng thời điểm đăng chưa giải thích được biến động BTC.'
  tag(box,'p',why+(d.broad.startsWith('Cả')?' Cả ba mã cùng hướng cũng phù hợp với một biến động chung của thị trường.':''))
 }
 tag(box,'small','M5 đến '+fmt(d.stamp)+' KST · Loại nến chứa thời điểm đăng nếu tin nằm giữa nến. Mức thường lệ là trung vị biên độ tuyệt đối của 12 giờ trước cửa sổ đo. Dấu — là thiếu giá. Giờ đăng có thể muộn hơn sự kiện.','mute')
}
async function load7(){
 try{reaction7=await get('/impact',20000)}catch{reaction7={events:[]}}
 if(reports[briefIndex]){
  const old=$('aiBody').querySelector('details')?.open
  showBrief()
  const fresh=$('aiBody').querySelector('details')
  if(fresh&&old!==undefined)fresh.open=old
 }
}
