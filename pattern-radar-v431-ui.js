/* V43: independent mobile navigation and pattern overlay */
(function install(){
 const key='pattern43', cache=new Map();let owner=null,cursor=0,box,btn,navButtons=[],mode='long',selected=null,signature='',lastPaint=0;
 const el=(tag,txt)=>{let e=document.createElement(tag);if(txt!=null)e.textContent=txt;return e};
 const fmt=x=>Number.isFinite(x)?Number(x.toPrecision(8)).toString():'—';
 function chart(item,a){
  const wrap=el('div');wrap.className='p43plot';const start=Math.max(0,item.start-4),end=a.length-1,vals=a.slice(start).flatMap(x=>[x.h,x.l]);vals.push(item.pivot,item.target,item.sl,...item.lines.flatMap(x=>[x.v,x.w]));
  const low=Math.min(...vals),high=Math.max(...vals),pad=(high-low)*.08||1;
  const X=i=>18+(i-start)*490/Math.max(1,end-start),Y=v=>12+(high+pad-v)*230/(high-low+2*pad);
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 610 260');svg.setAttribute('role','img');svg.setAttribute('aria-label',item.label+' – nến đóng, đường mẫu hình và mức giá dự phóng');
  const node=(tag,attrs,txt)=>{const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(txt)e.textContent=txt;svg.append(e);return e};
  for(let j=0;j<5;j++){const v=low+(high-low)*j/4;node('line',{x1:18,x2:508,y1:Y(v),y2:Y(v),stroke:'#34435a','stroke-width':.5});node('text',{x:513,y:Y(v)+3,fill:'#a9b9cd','font-size':9},fmt(v))}
  for(let i=start;i<=end;i++){const o=a[i],color=o.c>=o.o?'#34d399':'#fb7185',w=Math.max(1,Math.min(6,350/(end-start+1)));node('line',{x1:X(i),x2:X(i),y1:Y(o.h),y2:Y(o.l),stroke:color,'stroke-width':1});node('rect',{x:X(i)-w/2,y:Math.min(Y(o.o),Y(o.c)),width:w,height:Math.max(1,Math.abs(Y(o.o)-Y(o.c))),fill:color})}
  for(const l of item.lines)node('line',{x1:X(l.i),x2:X(l.j),y1:Y(l.v),y2:Y(l.w),stroke:'#f7ca68','stroke-width':1.7});
  for(const [label,v,c] of [['Pivot',item.pivot,'#e6eaf2'],['TP',item.target,'#34d399'],['SL',item.sl,'#fb7185']]){node('line',{x1:X(Math.max(start,item.end-2)),x2:508,y1:Y(v),y2:Y(v),stroke:c,'stroke-width':1,'stroke-dasharray':'4 4'});node('text',{x:513,y:Y(v)-4,fill:c,'font-size':10},label+' '+fmt(v))}
  if(item.retest>=0)node('circle',{cx:X(item.retest),cy:Y(a[item.retest].c),r:4,stroke:'#fff',fill:'#34d399'});
  if(item.hit>=0)node('circle',{cx:X(item.hit),cy:Y(a[item.hit].c),r:4,stroke:'#fff',fill:'#f7ca68'});
  wrap.append(svg);const b=el('button','Mở biểu đồ chính · '+item.symbol+' '+item.tf);b.type='button';b.onclick=()=>window.openRadarChart233?.(item.symbol,item.tf);wrap.append(b);return wrap;
 }
 function mount(host){
  box=el('section');box.id='pattern43Panel';box.className='panel';box.hidden=true;box.setAttribute('data-hide217','');
  box.innerHTML='<h2>📐 AUTO CHART PATTERNS · V43.1 QUALITY PRO</h2><small>Quét tự động theo phiên RADAR hiện tại, chỉ nến đã đóng. Điểm cấu trúc 0–99 (không phải xác suất thắng). Pivot/TP/SL là mức dự phóng; không đặt lệnh.</small><div class="p43filters"><label>Chiều<select data-p="dir"><option value="">LONG + SHORT</option><option value="1">LONG</option><option value="-1">SHORT</option></select></label><label>Trạng thái<select data-p="state"><option value="">Tất cả</option><option value="FORMING">Đang hình thành</option><option value="READY">Hoàn thiện · chờ phá vỡ</option><option value="BREAKOUT">Đã xác nhận Breakout</option><option value="RETEST">Retest xác nhận</option></select></label><label>Khung<select data-p="tf"><option value="">Tất cả khung đã quét</option>'+['1m','3m','5m','15m','30m','1h','2h','4h','6h','8h','12h','1d','1w','1M'].map(x=>'<option>'+x+'</option>').join('')+'</select></label><label>Điểm tối thiểu<select data-p="score"><option>55</option><option>60</option><option selected>65</option><option>70</option><option>75</option><option>80</option><option>85</option><option>90</option></select></label><label>Quy mô<select data-p="scale"><option value="">Tất cả</option><option>NHỎ</option><option>VỪA</option><option>LỚN</option></select></label><label>R:R tối thiểu<select data-p="rr"><option value="0">Không lọc</option><option>1</option><option>1.5</option><option>2</option><option>3</option></select></label><label>Mẫu hình<input data-p="name" placeholder="VCP, Darvas, Spring…"></label><label>Mã<input data-p="symbol" placeholder="BTC, ETH…"></label></div><div class="p43actions"><button data-p="scan">Về RADAR để chọn nhóm/khung</button><button data-p="refresh">Tính lại</button></div><small data-p="stat"></small><div data-p="rows"></div><div data-p="more"></div>';
  host.append(box);for(const [m,label,color,id] of [['long','MẪU HÌNH LONG','#4de1a7','pattern43Btn'],['short','MẪU HÌNH SHORT','#ff858c','pattern43ShortBtn'],['breakout','PATTERN BREAKOUT','#f5c451','pattern43BreakBtn']]){const b=el('button',label+' · 0');b.id=id;b.type='button';b.style.color=color;if(m==='breakout')b.style.gridColumn='1 / -1';b.onclick=()=>{mode=m;get('dir').value=m==='long'?'1':m==='short'?'-1':'';get('state').value='';window.radarTab217(key);sync(host);paint(true)};host.querySelector('nav').append(b);navButtons.push({m,label,b});if(m==='long')btn=b}get('dir').value='1';
  box.querySelector('[data-p=scan]').onclick=()=>window.radarTab217('scan');
  box.querySelector('[data-p=refresh]').onclick=()=>{cache.clear();cursor=0;signature='';tick()};
  box.oninput=()=>paint(true);box.onchange=()=>paint(true);
  const style=el('style');style.textContent='#pattern43Panel[hidden],#pattern43Panel[data-hide217]{display:none!important}#pattern43Panel .p43filters{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:10px 0}#pattern43Panel .p43filters label{min-width:0;font-size:12px}#pattern43Panel .p43filters input,#pattern43Panel .p43filters select{display:block;width:100%;min-width:0;box-sizing:border-box}#pattern43Panel article{border:1px solid #415570;border-radius:8px;margin:8px 0;padding:9px;background:#152033}#pattern43Panel .p43head,#pattern43Panel .p43prices,#pattern43Panel .p43actions{display:flex;flex-wrap:wrap;gap:7px;justify-content:space-between;align-items:center}#pattern43Panel .p43prices span{font-size:12px;font-variant-numeric:tabular-nums}#pattern43Panel .p43plot svg{width:100%;display:block;background:#0c1420;margin-top:8px}#pattern43Panel .p43plot button{margin-top:4px}';document.head.append(style);
 }
 function sync(host){const on=host.dataset.active241===key;box.hidden=!on;box.toggleAttribute('data-hide217',!on);for(const x of navButtons)x.b.classList.toggle('active217',on&&mode===x.m)}
 const get=k=>box.querySelector('[data-p='+k+']');
 function paint(force=false){
  if(!box||box.hidden)return;const filters=['dir','state','tf','score','name','symbol','scale','rr'].map(k=>get(k).value);
  const [dir,state,tf,score,name,symbol,scale,rr]=filters,now=now110(),s=owner;
  let all=[];for(const [k,c] of cache){if(!s?.allowed?.has(k))continue;const r=s.data.get(k);if(!validSeries16(r,k.split('|')[1],now)||+r.filter(x=>+x[6]<now).at(-1)?.[0]!==c.stamp)continue;all.push(...c.result.rows.map(v=>({...v,symbol:k.split('|')[0],tf:k.split('|')[1],k,id:k+'|'+v.label+'|'+v.d})))}
  all=all.filter(x=>(mode!=='breakout'||x.state==='BREAKOUT'||x.state==='RETEST')&&(!scale||x.scale===scale)&&x.rr>=+rr&&(!dir||x.d===+dir)&&(!state||x.state===state)&&(!tf||x.tf===tf)&&x.score>=+score&&x.label.toLowerCase().includes(name.trim().toLowerCase())&&x.symbol.includes(symbol.trim().toUpperCase())).sort((a,b)=>({FORMING:0,READY:1,BREAKOUT:2,RETEST:3}[b.state]-{FORMING:0,READY:1,BREAKOUT:2,RETEST:3}[a.state])||b.score-a.score);
  get('stat').textContent=(s?'Đã xử lý '+cache.size+'/'+s.allowed.size+' mã × khung · '+all.length+' kết quả phù hợp':'Chưa có phiên quét. Về RADAR, chọn nhóm và khung rồi Quét ngay.')+' · Breakout: đóng vượt 0,18 ATR, RVOL ≥1,30×, thân nến cùng chiều; không tính nến chưa đóng.';
  const sig=JSON.stringify([mode,filters,selected,all.slice(0,100).map(x=>[x.id,x.last,x.score,x.state,x.pivot])]);if(!force&&sig===signature)return;signature=sig;const list=get('rows');list.replaceChildren();
  for(const x of all.slice(0,100)){
   const card=el('article'),head=el('div');head.className='p43head';const title=el('strong',x.symbol+' · '+x.tf+' · '+(x.d===1?'LONG':'SHORT'));title.style.color=x.d===1?'#34d399':'#fb7185';head.append(title,el('b',x.score+'/99'));card.append(head,el('div',x.label),el('small',({FORMING:'ĐANG HÌNH THÀNH',READY:'HOÀN THIỆN · CHỜ BREAKOUT',BREAKOUT:'ĐÃ XÁC NHẬN BREAKOUT',RETEST:'RETEST XÁC NHẬN'}[x.state])+(x.hit>=0?' · RVOL '+x.rv.toFixed(2)+'×':'')),el('small','Quy mô '+x.scale+' · '+x.span+' nến · '+x.touches+' swing/điểm chạm'));
   const prices=el('div');prices.className='p43prices';for(const [l,v] of [['Pivot',x.pivot],['TP',x.target],['SL',x.sl],['R:R',x.rr.toFixed(2)]])prices.append(el('span',l+' '+(typeof v==='number'?fmt(v):v)));card.append(prices);const audit=el('details');audit.append(el('summary','Chi tiết 7 tiêu chí chấm điểm'));for(const [i,l] of ['Hình học /25','Điểm chạm /20','Xu hướng trước /15','Khối lượng /15','Co hẹp /10','Breakout /10','Hoàn thiện /5'].entries())audit.append(el('div',l+': '+x.parts[i]));card.append(audit);
   const b=el('button',selected===x.id?'Ẩn mẫu hình':'Xem mẫu hình & đường giá');b.type='button';b.onclick=()=>{selected=selected===x.id?null:x.id;paint(true)};card.append(b);
   if(selected===x.id)card.append(chart(x,cache.get(x.k).result.a));list.append(card);
  }
  if(!all.length)list.append(el('p','Chưa có mẫu hình đạt điều kiện lọc.'));
  get('more').textContent=all.length>100?'Hiển thị 100 kết quả tốt nhất; lọc theo mã hoặc mẫu hình để xem thêm.':'';
 }
 function tick(){
  const host=document.getElementById('radarStandalone20');if(!host?.dataset.nav219||!window.radarTab217||!window.patternRadar431)return;if(!box)mount(host);sync(host);
  const s=session16;if(s!==owner){owner=s;cache.clear();cursor=0;selected=null;signature=''}
  if(document.hidden)return;
  if(s&&current16(s)){
   const keys=[...s.allowed],now=now110(),count=Math.min(24,keys.length);
   for(let j=0;j<count;j++){const k=keys[cursor++%keys.length],r=s.data.get(k),tf=k.split('|')[1];if(!validSeries16(r,tf,now)){cache.delete(k);continue}const stamp=+r.filter(x=>+x[6]<now).at(-1)?.[0];if(!Number.isFinite(stamp)||cache.get(k)?.stamp===stamp)continue;cache.set(k,{stamp,result:window.patternRadar431(r,now)})}
   for(const k of cache.keys())if(!s.allowed.has(k))cache.delete(k);
  }
  if(Date.now()-lastPaint>=1500){lastPaint=Date.now();const counts={long:0,short:0,breakout:0},now=now110(),s=owner,minScore=+get('score').value;for(const [k,c] of cache){const r=s?.data.get(k);if(!s?.allowed.has(k)||!validSeries16(r,k.split('|')[1],now)||+r.filter(x=>+x[6]<now).at(-1)?.[0]!==c.stamp)continue;for(const x of c.result.rows){if(x.score<minScore)continue;counts[x.d===1?'long':'short']++;if(x.state==='BREAKOUT'||x.state==='RETEST')counts.breakout++}}for(const x of navButtons)x.b.textContent=x.label+' · '+counts[x.m];paint()}
 }
 const go=()=>{try{tick()}catch(e){console.warn('Pattern43',e);if(box)get('stat').textContent='Radar mẫu hình gặp lỗi: '+e.message}};go();setInterval(go,850);
})();
