import {confluence28} from './confluence28.mjs'
import {flow27} from './flow27.mjs'
import {wave26} from './wave26.mjs'
import {quality25} from './quality25.mjs'
import {turn23} from './turn23.mjs'
import {sequence22} from './sequence22.mjs'
import {wave21} from './wave21.mjs'
import {forecast20} from './forecast20.mjs'
import {memory19} from './memory19.mjs'
import {pivot18} from './pivot18.mjs'
import {structure17} from './structure17.mjs'
import {replay16} from './replay16.mjs'
import {consensus14} from './consensus14.mjs'
import {wave14} from './wave14.mjs'
import {parallel14} from './parallel14.mjs'
import {geometry14} from './geometry14.mjs'
import {watch14,decide14} from './watch14.mjs'
import {refs14} from './refs14.mjs'
import {select14} from './select14.mjs'
import {master14,panel14} from './master14.mjs'
export function engine81(){
const frames=['1m','3m','5m','15m','1h','4h','6h','8h','12h','1d'],coins=['BTC','ETH','XAU'],avg=a=>a.reduce((s,v)=>s+v,0)/a.length,sg=Math.sign,abs=Math.abs,clip=x=>Math.max(-1,Math.min(1,x)),dir=d=>d>0?'LONG':d<0?'SHORT':'CHỜ'
function study(a){
 const rows=[],E={},ribbon=[5,7,9,15,20,50],smooth=(k,x,n,b=2/(n+1))=>E[k]=(E[k]??x)*(1-b)+x*b
 let top,bot,st=-1,sum=0,vol=0,day,ob,hi=[],lo=[],dx=0
 for(let i=0;i<a.length;i++){
 let [t,o,h,l,c,v,T,b]=a[i],p=rows.at(-1),pc=p?.c??c,u=c-pc,day0=Math.floor(t/86400000)
 if(day!==day0){sum=vol=0;day=day0}
 sum+=v*(h+l+c)/3;vol+=v
 let vw=vol?sum/vol:c,ema=ribbon.map(n=>smooth(n,c,n)),[e5,e7,e9,e15,e20,e50]=ema
 let tr=Math.max(h-l,abs(h-pc),abs(l-pc)),atr=smooth('tr',tr,14,1/14)||c*1e-8,band=3*smooth('st',tr,10,.1),mid=(h+l)/2
 top=top==null||pc>top?mid+band:Math.min(top,mid+band)
 bot=bot==null||pc<bot?mid-band:Math.max(bot,mid-band)
 st=st<0&&c>top?1:st>0&&c<bot?-1:st
 let gain=smooth('g',Math.max(u,0),14,1/14),loss=smooth('l',Math.max(-u,0),14,1/14),r=gain+loss?100*gain/(gain+loss):50
 let m=smooth(12,c,12)-smooth(26,c,26),f=smooth(8,c,8)-smooth(17,c,17),hist=m-smooth('s',m,9),fast=f-smooth('q',f,9)
 let w=rows.slice(-20),cs=w.slice(-19).map(x=>x.c).concat(c),ma=avg(cs),sd=Math.sqrt(avg(cs.map(x=>(x-ma)**2))),rv=v/(avg(w.map(x=>x.v))||1),delta=v?2*b/v-1:0
 let H=Math.max(...w.map(x=>x.h),h*0),L=Math.min(...w.map(x=>x.l),Infinity),bos=i<20?0:c>H?1:c<L?-1:0,sweep=i<20?0:+(l<L&&c>L)-+(h>H&&c<H)
 if(ob&&(ob.d>0?c<ob.l:c>ob.h))ob=null
 let touch=ob&&i-ob.i<=30&&l<=ob.h&&h>=ob.l?ob.d:0
 const tested=touch?ob:null
 if(bos){let z=w.slice().reverse().find(x=>(x.c-x.o)*bos<0);if(z)ob={t:z.t,d:bos,h:z.h,l:z.l,i}}
 let gap=i<2?0:l>rows[i-2].h?1:h<rows[i-2].l?-1:0
 let fan=ema.every((x,j)=>!j||x<ema[j-1])?1:ema.every((x,j)=>!j||x>ema[j-1])?-1:0
 let plus=h-(p?.h??h),minus=(p?.l??l)-l,up=smooth('up',plus>minus&&plus>0?plus:0,14,1/14),dn=smooth('dn',minus>plus&&minus>0?minus:0,14,1/14)
 dx=smooth('dx',100*abs(up-dn)/(up+dn||1),14,1/14)
 let group=w.slice(-13),max=Math.max(h,...group.map(x=>x.h)),min=Math.min(l,...group.map(x=>x.l)),raw=100*(c-min)/(max-min||1),k=avg([raw,...group.slice(-2).map(x=>x.raw)]),d=avg([k,...group.slice(-2).map(x=>x.k)])
 let cv=delta*v,flow=w.slice(-9).reduce((s,x)=>s+x.cv,cv)/(w.slice(-9).reduce((s,x)=>s+x.v,v)||1)
 if(i>=5){
 let z=rows[i-2],g=w.slice(-4)
 if(z.h>h&&g.every(x=>x===z||x.h<z.h))hi.push(z)
 if(z.l<l&&g.every(x=>x===z||x.l>z.l))lo.push(z)
 }
 function div(list,s,key){
 let [x,y]=list.slice(-2),q=s>0?'l':'h'
 return y&&i-y.i<=6&&s*(y[q]-x[q])<0&&s*(y[key]-x[key])>0?s:0
 }
 let divergence=key=>div(lo,1,key)+div(hi,-1,key)
 function broken(list,s){
 let [x,y]=list.slice(-2),q=s>0?'h':'l'
 if(!y||i-y.i>24||s*(y[q]-x[q])>=0||s*(y.r-x.r)>=0)return 0
 let line=(key,j)=>y[key]+(j-y.i)*(y[key]-x[key])/(y.i-x.i)
 return s*(c-line(q,i))>0&&s*(r-line('r',i))>0&&s*(pc-line(q,i-1))<=0&&s*(p.r-line('r',i-1))<=0?s:0
 }
 let dbl=broken(hi,1)+broken(lo,-1),cross=p&&sg(e5-e20)!==sg(p.e5-p.e20)?sg(e5-e20):0
 let wick=(Math.min(o,c)-l-h+Math.max(o,c))/(h-l||1),eng=p&&u*(p.c-p.o)<0&&abs(c-o)>abs(p.c-p.o)&&sg(u)*(c-p.o)>0&&sg(u)*(o-p.c)<=0?sg(u):0
 let bias=sg(e20-e50)===st?st:0
 let X=[fan,st,cross===st?cross:0,(e5-e20)/atr,(e9-e15)/atr,(e7-e20)/atr,(e9-ma)/atr,(e20-(rows[i-4]?.e20??e20))/atr,(c-ma)/(2*sd||1),(c-vw)/(2*atr),(r-50)/35,m/atr,hist*3/atr,fast*3/atr,(hist-(p?.hist??0))*6/atr,rv-1,delta*2,flow*3,bos,sweep,touch,gap,wick,eng,divergence('r'),divergence('m'),dbl,dx/50,sg(up-dn)*(dx>25), (k-d)/20,(c-o)/atr].map(clip)
 rows.push({ob:bos?ob:null,tested,i,t,T,o,h,l,c,v,cv,flow,rv,ema,e5,e20,atr,ma,r,m,hist,fast,raw,k,d,dx,fan,bias,st,bos,touch,sweep,dbl,X})
 }
 return rows
}
// Simulate entry only at next open. A stop takes precedence on an ambiguous bar.
function paper(R,i,s){
 let e=R[i+1].o,risk=1.5*R[i].atr,sl=e-s*risk,tp=e+2*s*risk
 for(let j=i+1;j<=i+6;j++){
 let {o,h,l,c}=R[j],exit=s*(o-sl)<=0?o:s*(o-tp)>=0?tp:s>0?l<=sl?sl:h>=tp?tp:null:h>=sl?sl:l<=tp?tp:null
 if(exit!==null||j===i+6){exit??=c;return s*(exit-e)/risk-.0006*(e+exit)/risk}
 }
}
function model(a){
 let R=study(a),n=R.length
 for(let i=80;i<n-6;i++)R[i].pnl=[paper(R,i,1),paper(R,i,-1)]
 function predict(i){
 let near=[]
 for(let j=80;j<=i-6;j++){
 let y=R[j].X,dist=0
 for(let k=0;k<y.length;k++)dist+=(R[i].X[k]-y[k])**2
 near.push([dist,j])
 }
 near.sort((a,b)=>a[0]-b[0])
 let pool=[]
 for(let [,j] of near){if(pool.every(k=>abs(k-j)>=6))pool.push(j);if(pool.length===20)break}
 let [long,short]=[0,1].map(k=>avg(pool.map(j=>R[j].pnl[k]))),z=R[i],s=long>short?1:-1
 let reason=Math.max(long,short)<.1?'Lợi thế mẫu dưới 0,10R':z.bias!==s?'EMA 20/50 và Supertrend chưa cùng hướng dự kiến':s*z.flow<=0?'Dòng tiền 10 nến chưa xác nhận':s*z.hist<0&&s*z.fast<0?'Cả hai MACD ngược hướng':'Đủ điều kiện mô phỏng'
 return {s:reason.startsWith('Đủ')?s:0,long,short,reason,pool}
 }
 let log=[]
 for(let i=240;i<n-6;i+=6){let {s}=predict(i);log.push([R[i].T,s,s?R[i].pnl[s>0?0:1]:0,R[i+1].o,R[i].atr])}
 return {R,log,...predict(n-1)}
}
 // A cached snapshot taken while the bar was open has the same scheduled end.
 // Only use a cached series that already includes the following interval.
 function hasSuccessor(raw,start,step){
  const next=Math.floor(start/step)*step,last=raw?.at(-1)
  return +last?.[0]===next&&+last?.[6]===next+step-1&&+raw.at(-2)?.[6]===next-1
 }
 return {frames,coins,dir,model,study,hasSuccessor}
}
import {swing29} from './swing29.mjs'
function radar81(make,match,bank,master,panel,selectLive,refs,watch,decide,geometry,parallel,wave,consensus,replay,structure,pivot,memory,forecastFactory,waves,sequence,turn,entries,scenarioFactory,flowFactory,joinFactory,swingFactory){
 const {frames,coins,dir,model,study,hasSuccessor}=make(), host=document.createElement('div')
 host.id='vietBot14Radar81'
 host.style.cssText='grid-column:1/-1;width:100%;min-width:0'
 const root=host.attachShadow({mode:'open'}),$=id=>root.getElementById(id)
 root.innerHTML=`<style>
 section{padding:10px;border-radius:14px;border:1px solid #365771;background:#101d2c;color:#edf5ff;font:14px/1.55 system-ui;overflow-wrap:anywhere}
 summary{cursor:pointer;font-size:16px;font-weight:750;color:#8fe5d1}
 button{cursor:pointer;background:#213349;border:1px solid #425770;border-radius:9px;padding:8px 11px;color:inherit;font:600 14px system-ui;min-height:42px}
 button:disabled{opacity:.55}button[aria-pressed=true],#start{background:#83dfcc;color:#09232c}
 nav{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}
 #msg,.zero{color:#ffd185}.up{color:#83dfcc}.down{color:#ffa6a5}
 #rows{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(126px,100%),1fr));gap:6px}
 #rows button{display:flex;justify-content:space-between;background:#18283c;color:white}
 #rows [aria-pressed=true]{border-color:#83dfcc;box-shadow:inset 0 0 0 1px #83dfcc}
 p{margin:9px 0;color:#bfd1e8}#chart{color:#8fe5d1}strong{color:white}
 #watchRows>div{display:grid;grid-template-columns:1fr 1fr 1fr;gap:5px;margin:5px 0}
 #watchRows button{padding:5px;font-size:13px}
 #watchRows button:nth-child(3)[aria-pressed=true]{background:#ff96a9;color:#35101d}
 #watchList article{white-space:pre-line;background:#091624;margin:8px 0;padding:10px;border-radius:10px}
 #watchList button{margin-top:7px;color:#8fe5d1}
 section.compact23 .compare21{display:none!important}
 #entries24>div{white-space:pre-line;background:#081625;margin:9px 0;padding:10px;border-radius:9px;border-left:3px solid #70dfc8}
 #entries24>div[data-side="2"]{border-color:#ff96a9}
 #entries24 small{display:block;color:#bed1e5;margin:6px 0}
 #entries24 button{margin:5px 0;font-size:13px}
 #entries24>div,#entries24>div *{font-size:13px!important;line-height:1.45!important;overflow-wrap:anywhere}
 #entries24>div{padding:8px;margin:6px 0;font-variant-numeric:tabular-nums}
 #entries24>div>b{font-size:14px!important}
 #entries24 summary{padding:5px 0;cursor:pointer}
 #entries24 details{white-space:normal}
 #entries24 details>div{white-space:pre-line}
 #archive24{margin-top:12px}
 #total23{color:#92f0d9;font-weight:700;margin:8px 0;white-space:pre-line}
 section.compact22 .old14{display:none!important}
 #total22{white-space:pre-line;color:#e4f7ff;border-left:3px solid #6cdbc0;padding-left:9px;margin:8px 0}
 #audit22{white-space:pre-line}
 #plot22{background:#83dfcc;color:#09232c}
 #total21{margin-top:12px;padding-top:8px;border-top:1px solid #365771}
 </style>
 <section class="compact22 compact23"><strong>AI đa khung · BTC / ETH / XAU</strong>
 <p>Binance USDⓈ-M · LIVE từng khung khi mở tab · Đối chiếu nến đóng mỗi phút.</p>
 <nav class="old14"><button id="csv" disabled>CSV V8.1</button><button id="logcsv">CSV V10</button></nav>
 <p id="msg" role="status">Chưa bật quét</p>
 <nav id="coins"></nav><strong>Hướng theo dõi · LIVE</strong>
 <p id="watchNote"></p>
 <div id="swing29" style="white-space:pre-line;color:#a2f1dc;font-weight:650;font-size:14px;line-height:1.55"></div>
 <details><summary>V29 · Sóng tiếp diễn và điều kiện gửi</summary>
 <p>Mỗi hướng hiện một khung ưu tiên. Telegram theo từng khung đã chọn. Chỉ theo dõi khi tab chạy. Các mốc dự kiến có thể đổi đến khi khóa vùng. Xem V28 bên dưới để đối chiếu.</p>
 <p>Áp dụng nguyên tắc Wyckoff về xu hướng nhiều cấp và cung cầu. D1 và H4 phải cùng hướng theo EMA20 và biến động 20 nến. H1 không ngược hướng. Sóng có pivot xác nhận và biên độ từ 2 ATR. Bộ nhận dạng trên nến LIVE có thể đổi trước khi đóng.</p>
 <p>Lọc theo mẫu cùng hướng, ít nhất 10 lần khảo sát, 3 lần chạm và 1 lần bật 1 ATR trong 6 nến. Đây là thống kê vùng hồi, chưa đo tỷ lệ thắng V29. SL ngoài vùng và pivot gần theo V28. TP1 và TP2 theo cản, TP3 theo cản H4 hoặc D1 tiếp theo nếu có. R/R tại Entry đến TP2 từ 1,5 sau phí giả định 0,06% mỗi chiều, chưa tính trượt giá và funding.</p>
 <p>Xác nhận cần V27 phá cấu trúc sau phản ứng, nến đóng M15 và M5 cùng hướng, Δ ba nến M3 và M1 thuận chiều, giá còn trong vùng. Chỉ ghi nhận TP/SL sau khi giá quan sát chạm Entry. Đóng tab sẽ ngừng theo dõi. Mô phỏng, không đặt lệnh.</p></details>
 <div id="groups28" style="white-space:pre-line;color:#ffdb93;font-size:13px;line-height:1.45"></div>
 <div id="entries24"></div>
 <details><summary>V28 · Quy tắc và kiểm định</summary>
 <p>Vàng là phần giao của các vùng cùng hướng trên ít nhất hai khung đã chọn. Vùng đã vượt hoặc bị hủy không tham gia. Ưu tiên xác nhận đạt lọc, sau đó số khung, phản ứng và ưu tiên V27. Đường liền xanh hoặc hồng là Entry của khung. Cam là SL, nét đứt là TP. Hội tụ không tự xác nhận đảo chiều.</p>
 <p>Thiếu biên độ dùng đáy LONG hoặc đỉnh SHORT 20 nến ±0,15 ATR để quan sát. Δ và RVOL đo ba nến phụ đã đóng so với 20 nến trước, dùng khung chính nếu thiếu. Lực ngược mạnh khi Δ ngược hướng trên 8% và RVOL từ 1.</p>
 <p>SL ngoài vùng và cực trị trong 1 ATR thêm 0,35 ATR. TP theo hai cản xác nhận gần nhất, ghi rõ khi phải ước tính. R/R đến TP2 trừ phí giả định 0,06% mỗi chiều, chưa tính trượt giá và funding. Chờ khi R/R dưới 1,5, thiếu cản hoặc lực ngược mạnh.</p>
 <p>Kiểm định độc lập lấy mẫu cách 6 nến, dựng lại vùng từ nến đã đóng tại mỗi mốc có đủ lịch sử của các khung cùng hướng. LIVE giữ vùng V27 tối đa 6 nến, kết quả có thể khác. Chạm tính trên số lần lập vùng. Sau chạm, đếm sự kiện đầu tiên trong thời hạn còn lại gồm đóng xuyên biên hoặc đóng bật 1 ATR từ tâm. Dưới 30 mẫu chỉ ghi số đếm. Đây không phải tỷ lệ thắng.</p>
 </details>
 <details><summary>Đối chiếu hội tụ V25.1</summary><div id="overlap25" style="white-space:pre-line;color:#ffdb93"></div></details>
 <details><summary>V27 · Điều kiện xác nhận</summary>
 <p>Ba vùng lấy từ V26, giữ tối đa 6 nến khung chính. Đường vàng là vùng ưu tiên, xám là vùng đã vượt lúc lập. Giá xuyên gốc sóng sẽ hủy. Vùng ưu tiên xét xác nhận, phản ứng, chạm rồi đến điểm lịch sử V26. Cần 30 mẫu hoặc có phản ứng. ★ chỉ để theo dõi.</p>
 <p>Δ là chênh lệch mua và bán chủ động trên tổng khối lượng nến phụ đã đóng. Nghi hấp thụ khi RVOL từ 1,2 lần trung bình 20 nến, Δ ngược hướng và giá đóng hồi trên 60% biên nến. Quét rồi lấy lại cực trị 8 nến hoặc cùng lúc phân kỳ CVD và MACD so với cực trị ấy cũng được tính là phản ứng.</p>
 <p>Sau phản ứng, chờ nến phụ tiếp theo hoặc muộn hơn đóng vượt biên 3 nến trước với thân nến và Δ thuận hướng. M1 tự xác nhận. Kiểm định từng vùng dùng nến cùng khung thay cho khung phụ, lấy mẫu cách 6 nến, dừng khi đóng qua gốc. Bật tính từ tâm vùng đến giá đóng sau khi chạm. Các sự kiện có thể trùng nhau và không phải tỷ lệ thắng.</p>
 </details>
 <details><summary>V26 · Giá LIVE và ba vùng hồi</summary>
 <p>Giá USDT mới nhất của mã được dùng chung cho các khung. Mỗi khung tính lại vùng khi nến đóng. Mũi tên chỉ khoảng cách từ giá tới tâm vùng. Quá 6 giây không có giá mới sẽ dừng hiển thị LIVE.</p>
 <p>Ba mức hồi 38,2%, 61,8%, 78,6% của nhịp từ cực trị đến đỉnh hoặc đáy tiếp theo. Nếu thiếu cực trị xác nhận, dùng biên 40 nến đến giá đóng. Nửa độ rộng vùng tối đa 0,15 ATR và 6% nhịp.</p>
 <p>Trên tối đa 498 nến, so các nhịp cùng chiều biến động 14 nến, mỗi lần cách 6 nến. Chỉ đếm vùng chưa bị vượt lúc lập dự phóng. Theo dõi 6 nến hoặc đến khi thủng gốc sóng. Bật khi nến đóng cách tâm ít nhất 1 ATR theo hướng đã chọn sau khi chạm, kể cả nến chạm.</p>
 <p>★ là vùng tham khảo có điểm cao nhất khi đủ 30 mẫu, tính bằng tỷ lệ chạm rồi bật trên tổng mẫu cộng 2 điểm phần trăm mỗi dấu hiệu cấu trúc. Nến phụ thuận khi chạm vùng, giá và dòng tiền cùng chiều, khối lượng đạt trung bình 20 nến. Các tỷ lệ lịch sử không phải tỷ lệ thắng. Mô phỏng và nút vẽ V25.1 vẫn độc lập.</p>
 </details>
 <details><summary>V25.1 · Cách tìm Entry</summary>
 Bật LONG để tìm đáy, SHORT để tìm đỉnh. Bật cả hai sẽ theo dõi hai vùng độc lập. Tắt một hướng sẽ xóa kế hoạch đang theo dõi của hướng đó. Các khung nhỏ chỉ hỗ trợ xác nhận và không tự bật Entry.
 <p>Mỗi khung so sánh biến động 3 và 14 nến cùng dòng tiền 5 nến. Lấy tối đa 40 mẫu gần nhất theo độ tương đồng, tối thiểu 24. Trong 6 nến sau mỗi mẫu, đo độ giảm sâu nhất cho LONG hoặc mức tăng cao nhất cho SHORT theo ATR. Hiển thị khoảng 25–75% và trung vị quy đổi từ giá lúc lập kế hoạch. Đây là thống kê lịch sử, không đảm bảo đảo chiều. Chọn cực trị hoặc biên 20 nến gần trung vị, chờ nếu vùng không giao khoảng dự phóng. Khi thiếu mẫu dùng cấu trúc như V25. Khi thiếu vùng, ước tính theo ATR để quan sát. Vùng rộng ±0,2 ATR. Đợi giá chạm rồi nến hỗ trợ đóng trong vùng, giá và dòng tiền cùng hướng, R/R ròng từ 1,5. M1 dùng nến M1. Đợi tối đa 6 nến của khung đã chọn.</p>
 <p>SL ngoài vùng và cụm cực trị gần Entry thêm 0,35 ATR. TP1 và TP2 là hai cản đối diện cách nhau trên 0,2 ATR. TP1 chỉ để theo dõi. Khi thiếu cản, mốc ATR chỉ để tham khảo.</p>
 <p>C khi thiếu cấu trúc hoặc R/R ròng dưới 1,5. A khi đủ điều kiện, có cực trị xác nhận, khung phụ gần vùng và giao vùng cùng hướng. B là các trường hợp còn lại đủ điều kiện. Đây là phân loại theo quy tắc, không phải xác suất thắng. Hội tụ không thay thế Entry riêng.</p>
 <p>Mô phỏng thoát tại SL, TP2 hoặc sau 10 nến. Phí 0,06% mỗi chiều, chưa tính trượt giá và funding. LIVE chỉ nhận giá quan sát trong tab, có thể bỏ sót biến động. Thuận nếu cùng chiều thay đổi giá 20 nến. Tắt quét, đổi hướng hoặc tải lại trang sẽ bỏ kế hoạch đang chạy. Kết quả đã kết thúc lưu trên thiết bị.</p>
 <p>Mở kiểm định để so sánh cực trị và biên 20 trên tối đa 10.000 nến đã tải. Mỗi phương pháp chạy tuần tự, khớp giả định tại giá đóng trong vùng khi nến và dòng tiền cùng hướng. Chạm cả hai mốc trong một nến sau khớp tính SL trước. Kết quả khác LIVE do không dùng nến khung nhỏ.</p>
 </details>
 <div id="watchRows"></div>
 <details id="archive24"><summary>Đối chiếu V23 và các bản cũ</summary>
 <p>Các bản cũ có thể phân tích cả hai hướng. V25.1 chỉ sử dụng hướng anh chọn.</p>
 <div id="total23"></div>
 <details><summary>V23 · Cách dò đỉnh và đáy</summary>
 Mỗi khung xét riêng khi giá ở gần biên 5 nến và đã đi ít nhất 0,65 ATR. So 5–20 nến, EMA20, MACD 12/26/9, khối lượng, thay đổi CVD, quét biên và dấu hiệu hấp thụ. Dùng nhóm rộng hơn nếu thiếu 30 mẫu. Vùng giả định là khoảng giữa phân vị 25% và 75% của độ đi ngược đến cực trị, Entry ở trung vị. Đây là dự báo trên nến đóng, cập nhật mỗi nến.
 <p>Để chấm kết quả, tìm cực trị mới ở nến phát hiện hoặc 3 nến kế. Trong tối đa 16 nến, giá phải giữ cực trị ít nhất 2 nến, hồi 1,5 ATR và đóng qua biên đối diện của 5 nến trước. Nếu chỉ hồi ít nhất 0,75 ATR trước khi thủng cực trị thì xếp hồi ngắn. Các trường hợp còn lại xếp tiếp diễn.</p>
 <p>Học 75% đầu. Cảnh báo khi tần suất đảo chiều của nhóm có ít nhất 8 lần đảo chiều và vượt mức nền học thêm một sai số chuẩn ước tính. Mẫu có thể chồng lấn. Kiểm tra 25% cuối, so với toàn bộ trường hợp đủ mẫu. Báo trước tính riêng khi cực trị nằm ở nến sau.</p>
 <p>Mô phỏng độc lập từng khung, thử cả hai hướng trước khi lọc LIVE. Đợi chạm Entry tối đa 3 nến. SL ngoài vùng 0,55 ATR. TP1 tham khảo, TP2 gấp 2,5 lần khoảng cách SL. Ưu tiên SL, bỏ TP cùng nến khớp. Thời hạn 5–16 nến theo phân vị 75% thời gian đảo chiều. Phí 0,06% mỗi chiều, chưa tính trượt giá và funding. Cần R/R từ 1,5, 30 lệnh kiểm tra và 10 cùng nhóm với R ròng dương, tỷ lệ đúng vượt nền. Không đặt lệnh.</p>
 </details>
 <div id="total22"></div>
 <button id="plot22" disabled>Vẽ V22 · M5</button>
 <details><summary>V22 · Kiểm định và quy tắc</summary><p id="audit22"></p>
 Dùng nến đã đóng M5, M15, H1, H4. Hướng 3 nến gần nhất trên H4 và H1 xác định sóng chính, M15 và M5 xác định nhịp gần. Ghép nhóm theo hai hướng này và dòng tiền M5, bỏ yếu tố dòng tiền khi thiếu 30 mẫu. So phía chạm ±0,75 ATR trước và giá đóng sau 24 nến M5 so với gốc (ngưỡng ±0,35 ATR). Đường vàng nối các mốc giả định, khoảng cách ngang minh họa. Hồi và bật tính trước khi đạt 1,5 ATR, bỏ nến chạm. Mẫu học có thể chồng lấn.
 <p>75% đầu học mỗi 3 nến, 25% cuối kiểm tra mỗi 24 nến. Thử 4 khoảng hồi, ưu tiên R ròng và phạt mức đi ngược. Mô phỏng tính tất cả vùng, thống kê riêng khi ít nhất 2 khung có cực trị 6 nến gần điểm dự kiến. SL cách Entry 1,5 ATR, TP2 cách 3,75 ATR. Bot chờ tối đa 8 nến để M5 đóng trong vùng cùng chiều dòng tiền. TP1 tham khảo, thoát TP2 hoặc SL hoặc nến 24, cùng nến tính SL trước. Phí giả định 0,06% mỗi chiều, chưa tính trượt giá và funding. Thống kê trước bộ lọc LIVE. Xác nhận cần R/R ≥ 1,5, ít nhất 30 lệnh kiểm tra, 10 hội tụ cùng nhóm và kết quả ròng dương. Chỉ mô phỏng.</p></details>
 <button id="toggle21" aria-expanded="false">Hiện V21</button>
 <button id="older22" aria-expanded="false">Hiện V20 trở xuống</button>
 
 <div class="compare21"><div id="total21" style="white-space:pre-line;color:#ffdb8e;font-weight:bold"></div>
 <button id="plot21">Vẽ V21 tổng hợp</button>
 <details><summary>V21 · Đọc kết quả mô phỏng</summary>
 H1 ưu tiên dự báo 10 nến. Khi tắt H1, dùng khung được ghi trên tiêu đề. H4 lọc cấu trúc, M15 lọc hướng, M5 hoặc khung nhỏ hơn xác nhận phản ứng nếu bật. M1/M3 kiểm tra dòng tiền. Nút từng khung xem độc lập. Đường đứt mô tả giả định, nhánh cam tới mức hủy. Mục tiêu là mức trung bình của nhóm tăng hoặc giảm chiếm nhiều mẫu nhất, khác với TP. Kịch bản cập nhật khi nến chính đóng hoặc lịch sử thay đổi. Chỉ theo dõi chạm khi mở tab.
 <br>Học 75% đầu, kiểm tra 25% cuối mỗi 10 nến theo từng khung. Phân lớp ±0,35 ATR. So hai cụm 10 nến, động lượng 3 nến, CVD 5 nến, phá biên và dấu hiệu hấp thụ. Nếu thiếu 30 mẫu thì giảm số đặc trưng. Chênh lệch dưới 10 điểm phần trăm giữa hai nhóm đầu sẽ chặn xác nhận.
 <br>So 3 mức hồi và 2 khoảng SL theo ATR. Mô phỏng riêng từng khung giả định khớp trong 5 nến, ưu tiên SL, bỏ TP cùng nến khớp, thoát tại TP2 hoặc hết 10 nến. TP1 tham khảo. Phí 0,06% mỗi chiều, chưa tính trượt giá và funding. Kết quả này chưa bao gồm xác nhận LIVE hay bộ lọc đa khung. Xác nhận cần 30 lệnh kiểm tra, 10 cùng nhóm, R ròng dương cả hai và R/R từ 1,5. Không đặt lệnh.
 </details>
 </div><div class="old14"><div id="total20" style="font-weight:bold;white-space:pre-line;color:#ffdb8e"></div>
 <button id="plot20">Vẽ V20</button>
 <details><summary>V20 · Dự báo và cách kiểm tra</summary>
 Dùng nến đóng. Ưu tiên H1 cho hướng, H4 lọc ngược, M15 định độ rộng vùng, M5 xác nhận sau chạm, M1/M3 xét lực mua bán nếu bật. Nếu không chọn H1 sẽ dùng khung khác đang bật. Khi không có khung kích hoạt nhỏ hơn, cần giá LIVE chạm rồi vượt lại Entry. Mức hồi là phân vị 25% hoặc 50% của độ hồi lớn nhất trước khi đi được 1 ATR, tính cả nến đạt mốc. Nét đứt là giả định, nhánh đỏ tới SL là kịch bản hủy. Theo dõi chạm khi tab đang chạy. Chỉ mô phỏng.
 <br>75% đầu học theo biến động 20 và 5 nến cùng chiều dòng tiền 5 nến. Dự báo bằng trung vị, ngưỡng ±0,35 ATR. So hai mức hồi, SL 1 hoặc 1,5 ATR, TP2 bằng 2 hoặc 2,5 lần rủi ro giá. TP1 chỉ để theo dõi. 25% cuối kiểm tra riêng từng khung mỗi 10 nến, không gồm bộ lọc đa khung. Giả định khớp Entry trong 5 nến, ưu tiên SL, bỏ TP cùng nến khớp, thoát muộn nhất nến 10. Phí 0,06% mỗi chiều, chưa tính trượt giá và funding. Cần ít nhất 30 giao dịch kiểm tra và 10 cùng trạng thái, cả hai có R ròng dương. Thống kê không đảm bảo kết quả LIVE.
 </details><label><input type="checkbox" id="touch19"> Hiện điểm chạm C trên V19</label>
 <div id="total19" style="font-weight:bold"></div><details><summary>V19 · Ghi nhớ và phát lại</summary><p>Để tab mở. Tải lần lượt theo mã và khung đã chọn, mặc định 10.000 nến, có thể tăng đến 50.000 nếu nguồn và bộ nhớ cho phép. Chỉ tính nến đã đóng. Mỗi hướng giữ vùng cực trị 12 nến đến 6 nến tiếp theo, chờ chạm, phản ứng, đổi lực và đóng vượt nến đổi lực.</p><p>Học theo nhóm nến có cùng hướng, kiểu quét, râu, khối lượng và Δ. Khi có ít nhất 12 ví dụ, bỏ qua nhóm có dưới 10% đạt chuẩn. Phát lại dùng 75% đầu để học và khóa thống kê khi xét 25% sau. Kết quả phát lại cập nhật khi tải xong mỗi mức. Nhật ký từ khi bật tính cả nến được bù sau gián đoạn. Mô phỏng hai hướng riêng. Nút chọn lọc hướng hiển thị và tổng hợp, số liệu thống kê gồm cả hai hướng.</p><p>C là chạm vùng, L/S là xác nhận, +/− là kết quả, ~ là phát lại. B đánh dấu lúc biết đã bỏ lỡ sau 5 nến, nét tím nối về cực trị. Tiêu chí là đỉnh hoặc đáy có hai nến mỗi bên, giá đi thuận ít nhất 1 ATR sau 5 nến, chưa có mô phỏng cùng chiều. SL ngoài cực trị 0,18 ATR, TP 2,5R. R/R ròng tối thiểu 1,5, phí 0,06% mỗi chiều, chưa tính trượt giá và funding. Tối đa 6 nến, nếu chạm cả hai trong nến thì ưu tiên SL trừ khi mở cửa vượt ngưỡng. Không đặt lệnh.</p></details><div id="total18" style="font-weight:bold"></div><details><summary>V18 · Cách học và mô phỏng</summary><p>Chạy 5 phương pháp riêng. Vùng ±0,2 ATR quanh đáy và đỉnh 12 nến là vùng theo dõi. Chấm vàng chờ xác nhận, tím chỉ quét hoặc nghi hấp thụ. Kiểm tra nến đã đóng, sau đó đợi giá và Histogram LIVE thuận hướng. SL cách cực trị nến tín hiệu 0,18 ATR. TP1 đánh dấu 1R, chỉ tính thoát ở TP2, SL hoặc sau tối đa 6 nến. TP2 tối đa 3R, R/R ròng tối thiểu 1,5 với phí 0,06% mỗi chiều, chưa gồm trượt giá và funding.</p><p>Học riêng từng mã và khung từ 75% nến đầu. Mẫu đạt nếu có đỉnh/đáy với hai nến mỗi bên và giá đóng sau 5 nến đi đúng hướng ít nhất 1 ATR. Kiểm tra 25% cuối với ngưỡng 4/12 mẫu tương tự. Các cửa sổ có thể chồng lấn. Số mẫu dùng đối chiếu và chọn hiển thị khi có nhiều mô phỏng cùng hướng. Tổng hợp cần M5 kích hoạt nếu được chọn, nếu không dùng khung nhỏ nhất có mô phỏng. Các khung đã chọn khác cần cùng hướng. Không đặt lệnh.</p></details><div id="total17" style="font-weight:bold"></div><b id="overall"></b><details><summary>V17 · Quy tắc mô phỏng</summary><p>HH/HL là đỉnh và đáy cao hơn, LH/LL là đỉnh và đáy thấp hơn. BOS là phá theo xu hướng, CHoCH là phá ngược. So đỉnh đáy với hai nến mỗi bên. Đường đứt là giả định. Hai mức hủy dành cho kịch bản phá biên. Bot còn xét quét và thu hồi biên có dấu hiệu hấp thụ. Δ là chênh lệch khối lượng mua bán chủ động của nến đã đóng.</p><p>Cần EMA20, MACD và hướng đã bật. SL ngoài nến xác nhận 0,15 ATR. TP theo đỉnh đáy hoặc vùng cản phía trước, tối đa 2,5R. R/R tối thiểu 1,5 sau phí giả định 0,06% mỗi chiều, chưa tính trượt giá và funding. Kết thúc sau tối đa 6 nến. V17 chạy riêng, chỉ tổng hợp khi mọi khung đã chọn đồng hướng. Không đặt lệnh.</p></details><details><summary>V15 · Học và đối chiếu</summary><p>Chỉ tổng hợp khi các khung đã chọn cùng hướng và đủ LIVE. Từng khung mô phỏng riêng. Điểm tối đa theo thứ tự V12 / V13 / V14 / Δ / khung khác là 15 / 25 / 30 / 20 / 10. Cần 65 điểm, hơn phía kia 15 và Δ 15s, 1p, 5p cùng chiều. SL theo V14 đã khóa hoặc 1,5 ATR. TP ở biên hoặc đỉnh đáy gần nhất. R/R ròng ≥ 1,5 với phí giả định 0,06% mỗi chiều, chưa gồm trượt giá và funding.</p><p>Gắn nhãn theo cách anh đọc 24 nến gồm nến đang chạy. Mỗi nến lưu một nhãn, bấm lại để sửa. Tối đa 600 mẫu trên trình duyệt. So khớp hình nến, RSI và MACD theo cùng mã và khung. Cần 4 trong 5 mẫu gần nhất đồng ý. Kết quả học chỉ để đối chiếu. Thống kê sớm nhất so các tín hiệu cùng chiều trong 3 nến, ít nhất hai phiên bản đã có kết quả, tính lần vào sớm nhất đạt TP có lãi sau phí.</p><button id="export15">Xuất mẫu đã dạy</button></details><details><summary>V14 · Tìm chân sóng thử nghiệm</summary><p>Chọn hướng và khung bên dưới. Vùng dự kiến giữ đến hết 3 nến tính cả nến phát hiện. Cảnh báo sớm cần Δ 5, 15 và 30 giây. Khóa mô phỏng khi Δ 1 phút xác nhận, Histogram quay lại và giá trong vùng. Δ 3 hoặc 5 phút ngược từ 5% sẽ chặn khi có dữ liệu. Dấu — là chưa đủ mẫu. Hủy ngoài cực trị 0,2 ATR, TP 2R theo giá khóa. Theo dõi 6 nến và tính phí như V12. Chỉ chạy trong tab đang mở.</p></details>
 <details><summary>V13 · Cách chấm điểm thử nghiệm</summary><p>Chấm riêng LONG và SHORT. Cấu trúc 25 · dòng tiền 25 · EMA 15 · MACD 15 · RSI 10 · khối lượng, OB và FVG 10. Cần 65/100, hơn hướng kia ít nhất 15 điểm, giá vượt biên và V6 xác nhận. Điểm không phải xác suất. Biên đối diện vô hiệu kịch bản đang chờ. SL và TP sau khóa theo ATR như V12. Chọn nhóm LIVE chứa mã cần xét và giữ tab mở ít nhất 5 phút.</p></details></div><div id="watchList"></div>
 <div class="old14"><p>Chọn một hoặc cả hai hướng từng khung. Bấm lại để bỏ. Kết luận có thể ngược hướng chọn. V190 · EMA20 xanh dương, nét đứt hướng tới biên là kịch bản giả định. Khóa mức mô phỏng khi xác nhận · SL 1,5 ATR · TP 2R.</p>
 <details><summary>Kết quả theo mẫu · V12</summary><p id="track12" style="white-space:pre-line"></p><small>20 / 50 / 100 / 200 nến. Điểm khớp từ 70/100, không phải xác suất. Nến đầu chỉ xét giá quan sát sau khi khóa và giá đóng. Từ nến sau ưu tiên SL nếu cả hai mức cùng chạm trong nến đã đóng. Tối đa 6 nến, phí giả định 0,06% mỗi chiều. Trọng số theo tối đa 60 kết quả cùng mẫu trên từng mã và khung, bắt đầu sau 10 kết quả. Lưu trên thiết bị.</small></details>
 </div><div class="old14"><article id="legacy" style="background:#0b1625;padding:10px;border-radius:10px;white-space:pre-line"><b>V12 · M5 LIVE · Mô phỏng</b><br><b id="verdict"></b><p id="why"></p><details><summary>Trọng số và nhật ký V10</summary><p id="factors"></p><p id="history10"></p><small>Điểm có dấu, ngưỡng ±3,5. Entry ở giá mở M5 kế sau tín hiệu. SL 1,5 ATR, TP 3 ATR. Tối đa 6 nến, ưu tiên SL nếu chạm cả hai. Phí giả định 0,06% mỗi chiều. Khởi tạo hình giá, nến, chỉ báo và cấu trúc từ lịch sử M5. Ưu tiên nhật ký sau 10 kết quả có phiếu, tối đa 60 mẫu mỗi yếu tố. Lưu 300 tín hiệu mỗi mã trên trình duyệt. Chỉ ghi mới khi bật quét.</small></details></article><p>Tham khảo · Nến đóng V8.1</p><p id="mtf"></p><div id="rows"></div>
 <nav><button id="chart"></button></nav><p id="info"></p><p id="learn"></p><details><summary>Kho mẫu ảnh · thử nghiệm</summary><p id="index"></p></details></div></details></section>`
 const shared=new Map(),ticks=new Map()
 let live
 function mount(){
  const v6=document.getElementById('vietBot14')
  if(!v6||live===v6)return
  live=v6
  v6.addEventListener('m5live',({detail:d})=>{
   const c=d.s.slice(0,-4)
   if(run&&coins.includes(c)&&Number.isFinite(d.E)&&d.E<=Date.now()+1000&&d.E>(ticks.get(c)?.E||0))ticks.set(c,d)
  })
  v6.addEventListener('tape10',e=>{if(run){controller.receive(e.detail);watcher.tape(e.detail)}})
  v6.querySelector('[data-ws]').before(host)
  const toggle=$('toggle21')
  toggle.onclick=()=>{
   const hide=toggle.closest('section').classList.toggle('compact23')
   toggle.textContent=hide?'Hiện V21':'Ẩn V21'
   toggle.setAttribute('aria-expanded',String(!hide))
  }
  const older=$('older22')
  function expand(show){
   older.closest('section').classList.toggle('compact22',!show)
   older.setAttribute('aria-expanded',String(show))
   older.textContent=(show?'Ẩn':'Hiện')+' V20 trở xuống'
   for(const el of v6.querySelectorAll('[data-ws],[data-old14]'))el.hidden=!show
  }
  expand(false)
  older.onclick=()=>expand(older.getAttribute('aria-expanded')!=='true')
  v6.addEventListener('begin14',()=>{if(!run)scan(run={})})
  v6.addEventListener('end14',stop)
  v6.addEventListener('bars14',({detail:{s,tf,raw}})=>{
   if(coins.includes(s.slice(0,-4))&&frames.includes(tf))shared.set(s+tf,raw)
  })
 }

 const cache=new Map(),result=new Map(),label=f=>f.at(-1).toUpperCase()+f.slice(0,-1)
 const tag=s=>'<b class="'+(s>0?'up':s<0?'down':'zero')+'">'+dir(s)+'</b>'
 const fmt=n=>n.toFixed(2),time=t=>new Date(t).toLocaleString('vi-VN')
 let coin='BTC',tf='5m',run=null,timer,request
 function buttons(id,keys,select){
  for(const k of keys){
   const b=document.createElement('button')
   b.onclick=()=>{select(k);render()}
   $(id).append(b)
  }
 }
 buttons('coins',coins,k=>coin=k);buttons('rows',frames,k=>tf=k)
 function openChart(f,mode=12){
  watcher.show(coin+f,mode)
  if(!window.r148IndependentViewer?.open(coin+'USDT',f))$('info').textContent='V190 chưa sẵn sàng. Thử lại sau.'
 }
 const scenario26=scenarioFactory()
 const watcher=watch({swing:swingFactory(),join28:joinFactory(scenario26),scenario:scenario26,flow27:flowFactory(scenario26),ticks,entry:entries(),turn:turn(),seq:sequence(),waves:waves(),forecast:forecastFactory(),history19:memory(),finder:pivot(),wy:structure(),review:replay(),judge:consensus(),early:wave(),lab:parallel(),geo:geometry(bank),frames,coins,$,result,label,dir,decide,chosen:()=>coin,running:()=>!!run,select:f=>{tf=f;render()},open:openChart,
  read:(R,d,now,f)=>selectLive(R,d,now,study,refs,match,bank,f)})
 const controller=panel(master,coins,result,$,()=>!!run,(c,R,now)=>selectLive(R,ticks.get(c),now,study,refs,match,bank),watcher.enabled)
 setInterval(()=>{if(run){watcher.update();controller.update(coin)}},1200)
 function render(){
  watcher.update()
  controller.update(coin,true)
  const list=frames.map(f=>result.get(coin+f)),base=list[2]?.s,ready=list.slice(2,6).every(x=>x?.R)
  $('mtf').innerHTML='M5 + M15/H1/H4 · '+(ready?tag(base&&list.slice(3,6).every(x=>x.R.at(-1).bias===base)?base:0):'Chưa đủ dữ liệu')
  coins.forEach((c,i)=>{const b=$('coins').children[i];b.textContent=c;b.setAttribute('aria-pressed',c===coin)})
  frames.forEach((f,i)=>{
   const b=$('rows').children[i],m=list[i]
   b.setAttribute('aria-pressed',f===tf)
   b.innerHTML=label(f)+(m?.R?tag(m.s):m?'Lỗi':'—')
  })
  $('chart').textContent='Mở V190 · '+coin+'USDT · '+label(tf)
  const m=result.get(coin+tf)
  $('learn').textContent=m?.lesson||''
  if(!m?.R){$('info').textContent=m?.error||'Chưa có dữ liệu cho khung này.';return}
  const z=m.R.at(-1),tr=m.log.filter(x=>x[1])
  $('info').innerHTML=tag(m.s)+' · '+m.reason+'<br>'+m.source+' · Đóng '+time(z.T+1)+' · Giá '+z.c+
   '<br>20 mẫu tương tự · LONG '+fmt(m.long)+'R · SHORT '+fmt(m.short)+'R'+
   '<br>RSI '+fmt(z.r)+' · ADX '+fmt(z.dx)+' · RVOL '+fmt(z.rv)+'× · Delta 10 nến '+fmt(100*z.flow)+'%'+
   '<br>EMA 5 / 20 · '+fmt(z.e5)+' / '+fmt(z.e20)+' · Dải EMA '+(z.fan>0?'tăng':z.fan<0?'giảm':'đan xen')+
   '<br>Histogram 8/17/9 và 12/26/9 · '+fmt(z.fast)+' / '+fmt(z.hist)+
   (m.s?'<br>Mô phỏng theo giá đóng · SL '+fmt(z.c-m.s*1.5*z.atr)+' · TP '+fmt(z.c+m.s*3*z.atr):'')+
   '<br>Kiểm thử quá khứ · '+m.log.length+' lần xét · '+tr.length+' lệnh · '+tr.filter(x=>x[2]>0).length+' lãi · '+fmt(tr.reduce((s,x)=>s+x[2],0))+'R'
 }
 $('chart').onclick=()=>openChart(tf)
 function normalize(raw,start,step){
  const a=raw.filter(x=>x[6]<start).slice(-498).map(x=>[0,1,2,3,4,5,6,9].map(j=>+x[j]))
  if(a.length<300||a.at(-1)[6]!==Math.floor(start/step)*step-1||a.some((x,i)=>!x.every(Number.isFinite)||x[6]-x[0]+1!==step||i&&x[0]!==a[i-1][6]+1))throw Error('Nến thiếu, cũ hoặc gián đoạn')
  return a
 }
 async function read(c,f,start){
  const step=+f.slice(0,-1)*({m:60000,h:3600000,d:86400000}[f.at(-1)]),symbol=c+'USDT',old=cache.get(c+f)
  for(const p of window.panes176?.()||[]){
   if(p.active43!==symbol||p.tf?.value!==f||!p.canvas?.isConnected||!hasSuccessor(p.data,start,step))continue
   try{
    const a=normalize(p.data,start,step)
    if(a.length===498)return {...model(a),source:'V190'}
   }catch{}
  }
  if(hasSuccessor(shared.get(symbol+f),start,step)){
   try{const a=normalize(shared.get(symbol+f),start,step)
    if(a.length===498)return {...model(a),source:'Dữ liệu LIVE đã đóng'}
   }catch{}
  }
  if(old&&old.R.at(-1).T===Math.floor(start/step)*step-1)return old
  const ac=request=new AbortController(),timeout=setTimeout(()=>ac.abort(),12000)
  try{
   const res=await fetch('https://fapi.binance.com/fapi/v1/klines?symbol='+symbol+'&interval='+f+'&limit=499',{cache:'no-store',credentials:'omit',signal:ac.signal})
   if(!res.ok)throw Error('HTTP '+res.status)
   const raw=await res.json()
   if(!hasSuccessor(raw,start,step))throw Error('Chờ Binance xác nhận nến mới')
   return {...model(normalize(raw,start,step)),source:'Binance Futures'}
  }finally{clearTimeout(timeout);if(request===ac)request=null}
 }
 function stop(){
  run=null;watcher.stop();clearTimeout(timer);request?.abort();shared.clear();ticks.clear();controller.reset();controller.update(coin,true)
  $('msg').textContent='Đã dừng · Kết quả giữ nguyên tại thời điểm quét'
 }
 async function scan(token){
  const start=Date.now()
  if(token.busy||token!==run)return
  token.busy=true;clearTimeout(timer);render()
  let ok=0
  const failed=[],pending=[]
  for(const f of [...frames.slice(2,6),...frames.slice(0,2),...frames.slice(6)])for(const c of coins){
   if(run!==token)return
   const step=parseInt(f)*({m:60000,h:3600000,d:86400000}[f.at(-1)])
   if(result.get(c+f)?.R?.at(-1).T===Math.floor(start/step)*step-1){ok++;continue}
   $('msg').textContent='Đang quét '+c+' '+label(f)+' · '+result.size+'/30'
   try{
    const m=await read(c,f,start)
    if(run!==token)return
    m.lesson??=match(m.R,bank,m.hits=[]);if(f==="5m")m.prior??=master().seed(m.R,match,bank);cache.set(c+f,m);result.set(c+f,m);ok++
   }catch(e){
    if(run!==token)return
    if(e.message==='Chờ Binance xác nhận nến mới')pending.push(c+' '+label(f))
    else failed.push(c+' '+label(f)+' '+String(e.message).slice(0,48))
    result.set(c+f,{error:String(e.message)})
    if(/^HTTP (418|429)$/.test(e.message)){live.querySelector('[data-stop]').click();render();$('msg').textContent='Đã dừng do Binance giới hạn truy cập · '+e.message;return}
   }
   render();await new Promise(r=>setTimeout(r,100))
  }
  if(run!==token)return
  const wait=pending.length&&!failed.length&&Date.now()%60000<12000?3:15
  $('msg').textContent=time(start)+' · '+ok+'/30 khung có dữ liệu · '+failed.length+' lỗi · Đồng bộ theo phút'+(pending.length?' · Chờ nến mới '+pending.join(', '):'')+(ok<30?' · Thử lại sau '+wait+' giây':'')+(failed.length?' · '+failed.join(' / '):'')
  $('csv').disabled=!ok
  token.busy=false
  timer=setTimeout(()=>scan(token),Math.max(1100,Math.min(ok<30?wait*1000:61000,Math.floor(start/60000)*60000+61500-Date.now())))
 }
 document.addEventListener('visibilitychange',()=>{if(run&&!document.hidden)scan(run)})
 $('index').textContent=refs.groups.flatMap(g=>g[1]).length+' ảnh phân nhóm thủ công · '+refs.paths.length+' đường giá bổ sung. '+refs.groups.map(([n,ids])=>n+' ('+ids.join(', ')+')').join(' · ')+' / '+bank.map((g,i)=>['Đường giá','Chỉ báo','Nến'][i]+' ('+g.length+') · '+[...new Set(g.map(x=>x[0]))].join(', ')).join(' / ')+'. So khớp hình dạng, không dự báo xác suất. Chỉ tham khảo, không gửi lệnh hay Telegram.'
 document.addEventListener('sync14',mount);mount();setInterval(mount,1000)
 $('logcsv').onclick=()=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([controller.csv()],{type:'text/csv'}))
  a.download='BOT14_V10.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
 $('csv').onclick=()=>{
  const out=['symbol,interval,utc,side,R,entry,SL,TP']
  for(const c of coins)for(const f of frames)for(const [t,s,r,e,a] of result.get(c+f)?.log||[])
   out.push([c+'USDT',f,new Date(t+1).toISOString(),s?dir(s):'WAIT',r,s?e:'',s?e-s*1.5*a:'',s?e+s*3*a:''].join(','))
  const l=document.createElement('a');l.href=URL.createObjectURL(new Blob([out.join('\n')],{type:'text/csv'}));l.download='BOT14_V81.csv';l.click();setTimeout(()=>URL.revokeObjectURL(l.href),2000)
 }
 render()
}
export function installRadar81(html){
 const script='('+radar81.toString()+')('+engine81.toString()+','+match9.toString()+','+JSON.stringify(bank9)+','+master14.toString()+','+panel14.toString()+','+select14.toString()+','+JSON.stringify(refs14)+','+watch14.toString()+','+decide14.toString()+','+geometry14.toString()+','+parallel14.toString()+','+wave14.toString()+','+consensus14.toString()+','+replay16.toString()+','+structure17.toString()+','+pivot18.toString()+','+memory19.toString()+','+forecast20.toString()+','+wave21.toString()+','+sequence22.toString()+','+turn23.toString()+','+quality25.toString()+','+wave26.toString()+','+flow27.toString()+','+confluence28.toString()+','+swing29.toString()+');'
 new Function(script)
 const start=html.indexOf('function createR148Viewer('),marker='p.geom42={a,dx,top,bottom,lo,hi,right};'
 const at=html.indexOf(marker,start)
 if(start<0||at<0)throw Error('V190 watch overlay hook missing')
 html=html.slice(0,at+marker.length)+'window.paintWatch14?.(g,p,y);'+html.slice(at+marker.length)
 return html+'<script id="radar14v81">'+script+'</script>'
}

export const bank9=[[["Tam giác tăng", 2126, [0, 22, 45, 61, 47, 26, 32, 56, 60, 47, 55, 62, 65, 86, 89, 100]], ["Hai đỉnh", 2126, [13, 34, 54, 75, 89, 94, 81, 61, 67, 85, 100, 92, 66, 42, 22, 0]], ["Cờ giảm", 2126, [99, 100, 79, 48, 30, 50, 66, 63, 47, 29, 30, 45, 35, 25, 17, 0]], ["Nêm tăng", 2126, [10, 31, 54, 50, 47, 73, 77, 69, 79, 91, 100, 92, 69, 41, 19, 0]], ["Vai đầu vai", 2126, [28, 56, 59, 36, 21, 48, 78, 100, 100, 71, 40, 37, 64, 64, 38, 0]], ["Tam giác cân ↑", 2126, [92, 46, 0, 4, 45, 73, 62, 51, 36, 29, 35, 33, 35, 52, 78, 100]], ["Nêm giảm", 2126, [96, 70, 44, 35, 51, 67, 47, 24, 36, 32, 9, 0, 13, 43, 68, 100]], ["Tam giác giảm", 2126, [100, 84, 42, 29, 50, 76, 74, 56, 37, 47, 45, 33, 34, 23, 14, 0]], ["Cờ tăng", 2126, [0, 41, 80, 100, 85, 74, 68, 90, 90, 71, 48, 52, 64, 56, 74, 99]], ["Tam giác cân ↓", 2126, [100, 75, 47, 58, 84, 91, 73, 61, 68, 81, 81, 71, 54, 37, 17, 0]], ["Hai đáy", 2126, [100, 78, 46, 15, 30, 55, 64, 50, 25, 0, 5, 24, 47, 67, 78, 93]], ["Tam giác tăng", 2130, [0, 26, 40, 50, 31, 13, 26, 49, 44, 50, 55, 58, 55, 61, 86, 100]], ["Tam giác giảm", 2130, [100, 100, 80, 63, 46, 66, 73, 60, 76, 58, 51, 49, 47, 28, 5, 0]], ["Cờ tăng", 2130, [0, 22, 47, 69, 77, 66, 55, 58, 47, 38, 37, 27, 20, 38, 67, 100]], ["Cờ giảm", 2130, [96, 100, 64, 16, 9, 24, 31, 41, 58, 57, 73, 83, 74, 32, 0, 11]], ["Cốc tay cầm", 2130, [100, 78, 52, 25, 12, 0, 6, 13, 34, 43, 65, 91, 94, 83, 65, 49]], ["Vai đầu vai", 2130, [17, 57, 73, 61, 27, 40, 83, 100, 87, 56, 24, 65, 73, 69, 33, 0]], ["Hai đỉnh", 2130, [7, 34, 59, 88, 100, 89, 55, 38, 57, 90, 94, 76, 52, 43, 30, 0]], ["Đáy tròn", 2130, [97, 70, 55, 35, 22, 13, 5, 0, 3, 4, 18, 35, 45, 60, 82, 100]], ["Tam giác tăng", 2151, [0, 12, 33, 51, 55, 48, 33, 36, 53, 51, 50, 57, 58, 62, 81, 100]], ["Tam giác giảm", 2151, [100, 79, 55, 53, 58, 62, 48, 49, 47, 41, 43, 46, 41, 28, 12, 0]], ["Hai đáy", 2151, [96, 72, 48, 19, 9, 24, 37, 24, 6, 0, 3, 18, 29, 46, 71, 100]], ["Hai đỉnh", 2151, [5, 31, 61, 84, 99, 94, 78, 75, 91, 100, 96, 79, 58, 43, 19, 0]], ["Nêm giảm", 2151, [29, 57, 74, 51, 49, 45, 38, 22, 22, 9, 9, 1, 0, 25, 67, 100]], ["Nêm tăng", 2151, [100, 70, 40, 19, 26, 48, 53, 46, 58, 65, 68, 73, 70, 41, 18, 0]], ["Ba đáy", 2151, [91, 59, 28, 8, 30, 28, 2, 0, 23, 28, 7, 1, 19, 43, 70, 100]], ["Ba đỉnh", 2151, [11, 59, 94, 100, 85, 75, 97, 95, 74, 78, 98, 97, 76, 58, 25, 0]], ["Cờ tăng", 2151, [0, 24, 48, 62, 56, 52, 53, 44, 30, 38, 30, 16, 26, 43, 68, 100]], ["Cờ giảm", 2151, [100, 90, 67, 54, 69, 70, 63, 78, 72, 72, 84, 78, 61, 38, 19, 0]], ["Vai đầu vai ngược", 2151, [94, 68, 41, 35, 43, 20, 0, 3, 25, 41, 39, 30, 34, 54, 73, 100]], ["Vai đầu vai", 2151, [2, 23, 53, 73, 76, 68, 74, 89, 100, 82, 68, 76, 64, 45, 23, 0]], ["Tam giác cân ↓", 2151, [100, 81, 56, 35, 49, 72, 82, 80, 59, 63, 67, 67, 55, 34, 13, 0]], ["Nêm giảm", 2151, [86, 62, 40, 46, 35, 25, 31, 23, 11, 19, 4, 0, 20, 52, 75, 100]], ["Nêm tăng", 2151, [0, 35, 55, 63, 54, 63, 83, 80, 88, 90, 99, 100, 87, 61, 36, 13]], ["Cốc tay cầm", 2149, [42, 76, 78, 51, 34, 11, 4, 0, 14, 30, 62, 68, 64, 81, 100, 62]], ["Cốc tay cầm", 2149, [19, 96, 64, 15, 71, 60, 5, 12, 60, 24, 0, 50, 87, 55, 54, 100]], ["Cốc ngược", 2149, [100, 50, 1, 0, 54, 76, 57, 41, 39, 14, 20, 56, 79, 67, 9, 49]], ["Cốc ngược", 2149, [92, 72, 38, 50, 81, 100, 96, 65, 11, 67, 44, 43, 67, 52, 28, 0]], ["Hộp ↑", 2149, [0, 16, 46, 75, 64, 37, 57, 71, 48, 36, 68, 58, 35, 68, 100, 47]], ["Hộp ↑", 2149, [85, 56, 0, 13, 56, 87, 81, 42, 41, 86, 67, 47, 33, 67, 66, 100]], ["Hộp ↓", 2149, [41, 67, 93, 100, 72, 94, 100, 78, 95, 90, 87, 96, 65, 30, 0, 87]], ["Hộp ↓", 2149, [100, 86, 70, 94, 79, 58, 81, 96, 70, 60, 85, 98, 66, 49, 24, 0]], ["Hai đỉnh", 2152, [0, 32, 64, 99, 100, 85, 30, 15, 37, 52, 69, 65, 90, 83, 46, 3]], ["Hai đáy", 2152, [88, 63, 35, 0, 3, 8, 55, 70, 52, 37, 34, 7, 17, 48, 77, 100]], ["Cờ tăng", 2152, [0, 5, 14, 73, 100, 82, 80, 90, 82, 84, 65, 45, 52, 54, 31, 73]], ["Cờ giảm", 2152, [100, 87, 71, 10, 4, 23, 13, 0, 14, 24, 49, 51, 33, 63, 51, 6]], ["Vùng cầu", 2152, [0, 10, 9, 55, 81, 79, 100, 94, 57, 66, 65, 54, 65, 36, 25, 70]], ["Vùng cung", 2152, [100, 79, 95, 68, 35, 20, 6, 0, 41, 27, 35, 41, 47, 65, 75, 40]], ["Phá và thử lại ↑", 2138, [24, 34, 38, 44, 62, 61, 33, 0, 5, 17, 29, 53, 60, 73, 79, 100]], ["Phá và thử lại ↓", 2138, [64, 85, 97, 100, 83, 69, 51, 70, 69, 47, 37, 53, 59, 44, 16, 0]], ["Phá và thử lại ↑", 2138, [45, 91, 100, 72, 43, 25, 25, 49, 41, 6, 13, 0, 22, 33, 49, 85]], ["Tam giác tăng", 2138, [5, 47, 44, 22, 0, 22, 36, 43, 22, 18, 32, 36, 51, 61, 88, 100]], ["Phá và thử lại ↑", 2138, [12, 0, 1, 0, 17, 17, 42, 62, 53, 47, 41, 45, 65, 80, 86, 100]], ["Phá và thử lại ↑", 2138, [3, 17, 35, 33, 14, 0, 26, 34, 29, 57, 72, 60, 52, 54, 76, 100]], ["Phá và thử lại ↓", 2138, [88, 76, 88, 96, 100, 84, 74, 68, 76, 53, 34, 34, 13, 6, 0, 4]], ["Phá và thử lại ↓", 2138, [99, 79, 83, 85, 95, 100, 87, 94, 85, 64, 49, 52, 55, 42, 21, 0]], ["Hồi ↑", 2138, [0, 22, 29, 42, 52, 72, 64, 45, 74, 74, 83, 88, 98, 92, 100, 97]], ["Hồi ↑", 2138, [0, 11, 28, 27, 40, 58, 65, 72, 68, 56, 38, 38, 42, 67, 86, 100]], ["Hồi ↓", 2138, [100, 94, 86, 73, 60, 70, 77, 72, 66, 49, 49, 51, 52, 39, 3, 0]], ["Hồi ↓", 2138, [100, 91, 84, 66, 51, 64, 74, 72, 82, 84, 68, 52, 34, 15, 0, 5]], ["Vai đầu vai ngược", 2134, [93, 79, 68, 38, 11, 21, 38, 24, 0, 15, 35, 23, 10, 39, 77, 100]], ["Vai đầu vai", 2134, [17, 44, 60, 82, 70, 61, 77, 100, 87, 69, 61, 75, 88, 60, 28, 0]], ["Xu hướng giảm", 2139, [100, 81, 88, 97, 89, 61, 49, 60, 63, 39, 26, 7, 17, 37, 20, 0]], ["Xu hướng giảm", 2139, [100, 100, 91, 82, 67, 45, 27, 9, 0, 1, 19, 14, 36, 50, 36, 8]], ["Xu hướng giảm", 2139, [78, 75, 73, 96, 100, 73, 48, 49, 49, 52, 20, 8, 17, 0, 39, 13]], ["Xu hướng giảm", 2139, [100, 87, 80, 86, 84, 66, 48, 53, 53, 22, 28, 27, 30, 8, 0, 0]], ["Cờ giảm", 2139, [90, 92, 92, 100, 94, 70, 47, 35, 12, 0, 9, 25, 26, 32, 51, 24]], ["Xu hướng giảm", 2139, [96, 79, 81, 100, 94, 79, 77, 86, 77, 66, 56, 54, 35, 11, 0, 1]], ["Xu hướng giảm", 2139, [100, 73, 59, 64, 32, 8, 21, 29, 20, 14, 1, 25, 35, 13, 9, 0]], ["Xu hướng giảm", 2139, [0, 100, 88, 76, 73, 72, 62, 40, 38, 28, 12, 21, 22, 17, 18, 6]], ["Xu hướng giảm", 2139, [100, 100, 88, 76, 63, 66, 77, 68, 60, 38, 18, 12, 6, 12, 20, 0]]], [["MACD · đáy tới đỉnh", 2114, [47, 41, 34, 21, 8, 0, 3, 14, 30, 50, 67, 85, 96, 100, 95, 85], "m"], ["MACD · hai đỉnh", 2113, [44, 65, 84, 99, 100, 89, 59, 28, 6, 0, 10, 26, 43, 57, 63, 62], "m"], ["RSI · phá xu hướng", 2106, [44, 33, 18, 40, 49, 74, 78, 57, 89, 100, 89, 98, 67, 35, 6, 0], "r"], ["RSI · quá mua", 2105, [64, 71, 97, 84, 67, 73, 99, 96, 93, 100, 77, 71, 62, 35, 4, 0], "r"], ["RSI · đáy nâng", 2105, [40, 1, 0, 35, 64, 86, 83, 77, 75, 57, 52, 48, 34, 45, 88, 100], "r"], ["RSI · đỉnh hạ", 2105, [83, 100, 92, 77, 38, 28, 30, 29, 42, 54, 61, 67, 76, 54, 27, 0], "r"], ["EMA 20 · tăng", 2110, [0, 6, 13, 20, 27, 33, 38, 45, 51, 58, 65, 73, 80, 87, 93, 100], "e20"], ["EMA 20 · giảm", 2110, [100, 96, 91, 85, 81, 76, 72, 67, 63, 59, 54, 46, 35, 23, 12, 0], "e20"]], [["Nhấn chìm tăng", 2123, [62, 74, 17, 30, 14, 100, 0, 86]], ["Nhấn chìm giảm", 2123, [33, 73, 21, 61, 87, 100, 0, 14]], ["Búa", 2123, [77, 100, 0, 100]], ["Sao băng", 2123, [36, 100, 0, 16]], ["Sao mai", 2123, [84, 100, 18, 32, 11, 38, 0, 26, 33, 99, 20, 86]], ["Sao hôm", 2123, [28, 83, 15, 72, 91, 100, 67, 79, 73, 85, 0, 18]], ["Ba lính trắng", 2123, [0, 46, 0, 34, 23, 72, 14, 60, 50, 100, 39, 87]], ["Ba quạ đen", 2123, [90, 100, 46, 56, 67, 77, 22, 33, 46, 56, 0, 12]]]]
export function match9(R,bank,hits=[]){
 const z=R.at(-1),p=R.at(-2),notes=[]
 const norm=a=>{const l=Math.min(...a),d=Math.max(...a)-l;return a.map(x=>100*(x-l)/(d||1))}
 const distance=(a,b)=>Math.sqrt(a.reduce((s,v,j)=>s+(v-b[j])**2,0)/a.length)
 function path(key,n){
  const w=R.slice(-n)
  return norm(Array.from({length:16},(_,i)=>{
   const part=w.slice(i*n/16,(i+1)*n/16)
   return part.reduce((s,x)=>s+(key?x[key]:(x.o+x.c)/2),0)/part.length
  }))
 }
 for(const [i,g] of bank.entries()){
  let best=i===2?11:13,hit=''
  const memo={}
  for(const [name,id,target,key] of g){
   for(const n of i===2?[target.length/4]:[16,32,48]){
    const a=memo[(key||'')+n]??=i===2?norm(R.slice(-n).flatMap(x=>[x.o,x.h,x.l,x.c])):path(key,n)
    const d=distance(a,target)
    if(d<best){best=d;hit=name+' (ảnh '+id+', '+n+' nến)'}
   }
  }
  hits[i]=hit;if(hit)notes.push(hit)
 }
 const flags=[],mark=(test,label)=>{if(test)flags.push(label)}
 const body=Math.abs(z.c-z.o),range=z.h-z.l,hi=z.h-Math.max(z.o,z.c),lo=Math.min(z.o,z.c)-z.l
 if(body<=range*.08&&range>0)flags.push(lo>.8*range?'Doji chuồn chuồn':hi>.8*range?'Doji bia mộ':'Doji')
 mark(z.h<p.h&&z.l>p.l,'Inside bar')
 mark(Math.max(z.o,z.c)<Math.max(p.o,p.c)&&Math.min(z.o,z.c)>Math.min(p.o,p.c)&&((z.o-z.c)*(p.o-p.c)<0),'Harami')
 for(const [i,label] of [[2,'EMA 5/20 + Supertrend'],[18,'BOS 20'],[19,'Quét thanh khoản'],[20,'Thử lại OB'],[21,'FVG'],[23,'Nhấn chìm'],[24,'Phân kỳ RSI'],[25,'Phân kỳ MACD'],[26,'Giá + RSI phá đường xu hướng']])
  mark(z.X[i],label+(z.X[i]>0?' ↑':' ↓'))
 const w=R.slice(-20),sd=Math.sqrt(w.reduce((s,x)=>s+(x.c-z.ma)**2,0)/20)
 let pos=0,neg=0
 for(const x of w.slice(-14)){
  const y=R[x.i-1],v=x.h+x.l+x.c,u=y.h+y.l+y.c
  if(v>u)pos+=v*x.v
  if(v<u)neg+=v*x.v
 }
 const mfi=pos+neg?Math.round(100*pos/(pos+neg)):'—'
 mark(z.l<=z.ma-2*sd,'Chạm BB dưới');mark(z.h>=z.ma+2*sd,'Chạm BB trên')
 mark(z.r>=70||z.r<=30,z.r>=70?'RSI ≥70':'RSI ≤30')
 mark(z.hist*p.hist<0,'MACD cắt Signal');mark(z.m*p.m<0,'MACD qua 0')
 mark((z.k-z.d)*(p.k-p.d)<0&&z.dx>25,'Stochastic giao cắt + ADX >25')
 const H=Math.max(...w.map(x=>x.h)),L=Math.min(...w.map(x=>x.l)),ratio=(z.c-L)/(H-L)
 mark(z.bias&&((z.bias>0?1-ratio:ratio)>=.5&&(z.bias>0?1-ratio:ratio)<=.618),'Hồi 50–61,8% biên 20 nến')
 return 'Mẫu ảnh gần nhất · '+(notes.join(' / ')||'Chưa đủ gần')+'. Đối chiếu theo quy tắc · MFI '+mfi+' · Stoch '+z.k.toFixed(1)+' / '+z.d.toFixed(1)+' · VWAP ngày '+(z.X[9]>0?'dưới giá':z.X[9]<0?'trên giá':'bằng giá')+(flags.length?' · '+flags.join(' · '):'')
}
