/* V43: independent mobile navigation and pattern overlay */
(function install(){
 const key='pattern43', cache=new Map();let owner=null,cursor=0,box,btn,selected=null,signature='',lastPaint=0;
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
  if(item.hit>=0)node('circle',{cx:X(item.hit),cy:Y(a[item.hit].c),r:4,stroke:'#fff',fill:'#f7ca68'});
  wrap.append(svg);const b=el('button','Mở biểu đồ chính · '+item.symbol+' '+item.tf);b.type='button';b.onclick=()=>window.openRadarChart233?.(item.symbol,item.tf);wrap.append(b);return wrap;
 }
 function mount(host){
  box=el('section');box.id='pattern43Panel';box.className='panel';box.hidden=true;box.setAttribute('data-hide217','');
  box.innerHTML='<h2>📐 AUTO CHART PATTERNS · V43 BETA</h2><small>Quét tự động theo phiên RADAR hiện tại, chỉ nến đã đóng. Điểm cấu trúc 0–99 (không phải xác suất thắng). Pivot/TP/SL là mức dự phóng; không đặt lệnh.</small><div class="p43filters"><label>Chiều<select data-p="dir"><option value="">LONG + SHORT</option><option value="1">LONG</option><option value="-1">SHORT</option></select></label><label>Trạng thái<select data-p="state"><option value="">Tất cả</option><option value="FORMING">Đang hình thành</option><option value="BREAKOUT">Đã xác nhận Breakout</option></select></label><label>Khung<select data-p="tf"><option value="">Tất cả khung đã quét</option>'+['1m','3m','5m','15m','30m','1h','2h','4h','6h','8h','12h','1d','1w','1M'].map(x=>'<option>'+x+'</option>').join('')+'</select></label><label>Điểm tối thiểu<select data-p="score"><option>65</option><option>70</option><option>75</option><option>80</option><option>85</option><option>90</option></select></label><label>Mẫu hình<input data-p="name" placeholder="VCP, Darvas, Spring…"></label><label>Mã<input data-p="symbol" placeholder="BTC, ETH…"></label></div><div class="p43actions"><button data-p="scan">Về RADAR để chọn nhóm/khung</button><button data-p="refresh">Tính lại</button></div><small data-p="stat"></small><div data-p="rows"></div><div data-p="more"></div>';
  host.append(box);btn=el('button','📐 MẪU HÌNH · 0');btn.id='pattern43Btn';btn.type='button';btn.onclick=()=>{window.radarTab217(key);sync(host);paint(true)};host.querySelector('nav').append(btn);
  box.querySelector('[data-p=scan]').onclick=()=>window.radarTab217('scan');
  box.querySelector('[data-p=refresh]').onclick=()=>{cache.clear();cursor=0;signature='';tick()};
  box.oninput=()=>paint(true);box.onchange=()=>paint(true);
  const style=el('style');style.textContent='#pattern43Panel[hidden],#pattern43Panel[data-hide217]{display:none!important}#pattern43Panel .p43filters{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:10px 0}#pattern43Panel .p43filters label{min-width:0;font-size:12px}#pattern43Panel .p43filters input,#pattern43Panel .p43filters select{display:block;width:100%;min-width:0;box-sizing:border-box}#pattern43Panel article{border:1px solid #415570;border-radius:8px;margin:8px 0;padding:9px;background:#152033}#pattern43Panel .p43head,#pattern43Panel .p43prices,#pattern43Panel .p43actions{display:flex;flex-wrap:wrap;gap:7px;justify-content:space-between;align-items:center}#pattern43Panel .p43prices span{font-size:12px;font-variant-numeric:tabular-nums}#pattern43Panel .p43plot svg{width:100%;display:block;background:#0c1420;margin-top:8px}#pattern43Panel .p43plot button{margin-top:4px}';document.head.append(style);
 }
 function sync(host){const on=host.dataset.active241===key;box.hidden=!on;box.toggleAttribute('data-hide217',!on);btn.classList.toggle('active217',on)}
 const get=k=>box.querySelector('[data-p='+k+']');
 function paint(force=false){
  if(!box||box.hidden)return;const filters=['dir','state','tf','score','name','symbol'].map(k=>get(k).value);
  const [dir,state,tf,score,name,symbol]=filters,now=now110(),s=owner;
  let all=[];for(const [k,c] of cache){if(!s?.allowed?.has(k))continue;const r=s.data.get(k);if(!validSeries16(r,k.split('|')[1],now)||+r.filter(x=>+x[6]<now).at(-1)?.[0]!==c.stamp)continue;all.push(...c.result.rows.map(v=>({...v,symbol:k.split('|')[0],tf:k.split('|')[1],k,id:k+'|'+v.label+'|'+v.d})))}
  all=all.filter(x=>(!dir||x.d===+dir)&&(!state||x.state===state)&&(!tf||x.tf===tf)&&x.score>=+score&&x.label.toLowerCase().includes(name.trim().toLowerCase())&&x.symbol.includes(symbol.trim().toUpperCase())).sort((a,b)=>(b.state==='BREAKOUT')-(a.state==='BREAKOUT')||b.score-a.score);
  get('stat').textContent=(s?'Đã xử lý '+cache.size+'/'+s.allowed.size+' mã × khung · '+all.length+' kết quả phù hợp':'Chưa có phiên quét. Về RADAR, chọn nhóm và khung rồi Quét ngay.')+' · Breakout: đóng vượt pivot + 0,12 ATR, RVOL ≥1,15×.';
  const sig=JSON.stringify([filters,selected,all.slice(0,100).map(x=>[x.id,x.last,x.score,x.state,x.pivot])]);if(!force&&sig===signature)return;signature=sig;const list=get('rows');list.replaceChildren();
  for(const x of all.slice(0,100)){
   const card=el('article'),head=el('div');head.className='p43head';const title=el('strong',x.symbol+' · '+x.tf+' · '+(x.d===1?'LONG':'SHORT'));title.style.color=x.d===1?'#34d399':'#fb7185';head.append(title,el('b',x.score+'/99'));card.append(head,el('div',x.label),el('small',x.state==='BREAKOUT'?'ĐÃ XÁC NHẬN BREAKOUT · RVOL '+x.rv.toFixed(2)+'×':'ĐANG HÌNH THÀNH · Chờ xác nhận'));
   const prices=el('div');prices.className='p43prices';for(const [l,v] of [['Pivot',x.pivot],['TP',x.target],['SL',x.sl],['R:R',x.rr.toFixed(2)]])prices.append(el('span',l+' '+(typeof v==='number'?fmt(v):v)));card.append(prices);
   const b=el('button',selected===x.id?'Ẩn mẫu hình':'Xem mẫu hình & đường giá');b.type='button';b.onclick=()=>{selected=selected===x.id?null:x.id;paint(true)};card.append(b);
   if(selected===x.id)card.append(chart(x,cache.get(x.k).result.a));list.append(card);
  }
  if(!all.length)list.append(el('p','Chưa có mẫu hình đạt điều kiện lọc.'));
  get('more').textContent=all.length>100?'Hiển thị 100 kết quả tốt nhất; lọc theo mã hoặc mẫu hình để xem thêm.':'';
 }
 function tick(){
  const host=document.getElementById('radarStandalone20');if(!host?.dataset.nav219||!window.radarTab217||!window.patternRadar43)return;if(!box)mount(host);sync(host);
  const s=session16;if(s!==owner){owner=s;cache.clear();cursor=0;selected=null;signature=''}
  if(document.hidden)return;
  if(s&&current16(s)){
   const keys=[...s.allowed],now=now110(),count=Math.min(24,keys.length);
   for(let j=0;j<count;j++){const k=keys[cursor++%keys.length],r=s.data.get(k),tf=k.split('|')[1];if(!validSeries16(r,tf,now)){cache.delete(k);continue}const stamp=+r.filter(x=>+x[6]<now).at(-1)?.[0];if(!Number.isFinite(stamp)||cache.get(k)?.stamp===stamp)continue;cache.set(k,{stamp,result:window.patternRadar43(r,now)})}
   for(const k of cache.keys())if(!s.allowed.has(k))cache.delete(k);
  }
  if(Date.now()-lastPaint>=1500){lastPaint=Date.now();let total=0;for(const c of cache.values())total+=c.result.rows.length;btn.textContent='📐 MẪU HÌNH · '+total;paint()}
 }
 const go=()=>{try{tick()}catch(e){console.warn('Pattern43',e);if(box)get('stat').textContent='Radar mẫu hình gặp lỗi: '+e.message}};go();setInterval(go,850);
})();
