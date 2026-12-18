let reports=[],briefIndex=0
function showBrief(){
 const report=reports[briefIndex],body=$('aiBody')
 body.replaceChildren()
 if(!report){put('aiTime','Chưa có bản tin AI đã xác minh. Các bảng dữ liệu bên dưới vẫn cập nhật riêng.');return}
 const tag=(parent,name,str,cls)=>{const node=document.createElement(name);if(str)node.textContent=str;if(cls)node.className=cls;parent.append(node);return node}
 const section=(parent,title,value)=>{tag(parent,'h4',title);tag(parent,'p',value)}
 const age=Date.now()-report.observed>90*60000
 put('aiTime',(briefIndex?'Bản lưu · ':age?'Dữ liệu quá 90 phút · ':'')+'Quan sát '+date(report.observed)+' · Tổng hợp '+date(report.created)+' · Giờ thiết bị')
 $('aiTime').className=age?'yellow':'mute'
 tag(body,'h3',report.title);tag(body,'p',report.summary)
 const box=tag(body,'div','','cardsAI')
 for(const sym of ['BTCUSDT','ETHUSDT','SOLUSDT']){
 const rec=report.scans.find(x=>x.sym===sym)
 const card=tag(box,'article')
 tag(card,'b',sym.slice(0,-4)+' · CHIEF '+(rec.score===null?'thiếu mẫu':rec.score+'/100'))
 tag(card,'p',report.assets[sym]);tag(card,'small','Điểm lúc '+date(rec.stamp))}
 section(body,'Dòng tiền & mã nổi bật',report.discovery)
 section(body,'Vàng, dầu, chứng khoán Mỹ và USD',report.global)
 const review=tag(body,'div','','reviewAI');section(review,'Điều có thể làm thay đổi nhận định',report.counter)
 section(body,'Theo dõi tiếp',report.watch)
 const panel=tag(body,'details');panel.open=true
 tag(panel,'summary','Tin đã đối chiếu · '+report.events.length+' nguồn')
 if(!report.events.length)tag(panel,'p','Chưa có tin mới đủ căn cứ.')
 for(const event of report.events){
 const item=tag(panel,'article')
 tag(item,'small',event.date+' · '+event.kind)
 tag(item,'p',event.fact)
 tag(item,'div','AI nhận định — '+event.impact,'mute')
 const a=tag(item,'a',event.source+' ↗');a.href=event.url;a.target='_blank';a.rel='noopener noreferrer'
 draw7(item,event,tag)
 }
 tag(body,'p',report.limits,'mute')
 tag(body,'small','AI tổng hợp theo kỳ. Điểm CHIEF bên dưới cập nhật riêng, có thể khác điểm tại lúc viết. Bản tin không đặt lệnh.')
}
async function readBrief(){
 load7()
 try{
 const data=await get('/brief',18000),sel=$('aiSelect')
 const old=briefIndex?reports[briefIndex]?.slot:null
 const prev=reports[briefIndex]
 reports=data.reports;briefIndex=Math.max(0,reports.findIndex(x=>x.slot===old))
 sel.replaceChildren(...reports.map((r,i)=>new Option((i?'':'Mới nhất · ')+date(r.created),String(i))))
 sel.selectedIndex=briefIndex;sel.hidden=reports.length<2
 if(!prev||prev.created!==reports[briefIndex]?.created)showBrief()
 else{put('aiTime',(briefIndex?'Bản lưu · ':Date.now()-prev.observed>5400000?'Dữ liệu quá 90 phút · ':'')+'Quan sát '+date(prev.observed)+' · Tổng hợp '+date(prev.created)+' · Giờ thiết bị');$('aiTime').className=Date.now()-prev.observed>5400000?'yellow':'mute'}
 }catch{put('aiTime','Chưa tải được bản tin mới. '+(reports.length?'Bản đang xem được tạo lúc '+date(reports[briefIndex].created):''));$('aiTime').className='yellow'}
}
